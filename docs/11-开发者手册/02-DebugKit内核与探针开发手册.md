# Book 2 · DebugKit 计算图内核与探针调试权威指南

本文介绍如何使用 `agi.local/debugkit` 装配计算图，使用 `agi.local/debugkit/contract` 定义节点、订阅事件并在提交前更改配置。示例适用于 Linux，使用 Go 1.25 或更高版本。文中的实现说明对应 DebugKit `1e931c7`。

使用 AIP Boot v0.8 SDK 时，源码包提供独立运行所需的图编译、调度和内存存储。下文涉及的宿主服务、`Options.Runner` 和持久化后端属于完整的 DebugKit。查看编译结果和工位文件请参阅 [`aip-inspect/v1` 自省清单](01-OfficeOS-SDK核心契约手册.md#自省清单)。

[计算图概览](#overview) · [数据模型](#model) · [运行时](#runtime) · [调试](#debug) · [完整示例](#examples) · [错误码](#errors)

## 第 1 章 · DebugKit 定位与计算图第一性原理 <a id="overview"></a>

一份输入要同时交给两个节点处理。两个节点完成的时间可能不同，汇总节点需要按指定顺序读取两份结果。如果其中一个节点没有返回材料，汇总节点还需要区分“已返回空列表”和“仍在等待”。这三个要求分别决定了图中边、成员和投递的含义。

**计算图**描述数据可以到达的节点。**运行**固定一份图版本和一次入口请求。**活动**记录节点处理一组输入的过程。同一个节点可以在一次运行中产生多个活动，例如返工时再次收到材料。

```mermaid
flowchart LR
    App[应用] -->|Register| Reg[Registry]
    App -->|Install| V[Versions]
    Reg -->|解析组件| C[Compiler]
    C -->|校验图| V
    App -->|Start / Apply| E[调度器]
    V -->|固定 Revision| E
    E -->|Bind| B[Binder]
    B -->|Bound| E
    E -->|Call| N[Operator / AgentHost]
    N -->|Result| E
    E -->|提交运行根| S[Store]
    App <-->|Put / Get| M[Materials]
    M <--> S
    S -->|已提交的事件和视图| D[Watch / View / History]
    D --> App
```

图 1. 组件注册、版本管理、节点调用与探针共用的运行记录。`Materials` 只提供材料读写，应用通过 `Control` 操作运行。

### 从一次投递跟踪到一次提交

1. **投递输入。** 入口把逻辑端口展开为目标端点。每条实际走过的边产生一条到达记录。到达记录包含来源、批次、分叉路径和目标端口的材料列表。
2. **领取输入。** 调度器为满足汇聚条件的输入创建执行机会。领取时固定输入、实例状态和配置，分配活动 ID。两个独立的机会可以同时执行。
3. **暂存结果。** 算子返回 `Result` 后，调度器保存草稿。此时可以检查输出，还可以放弃本次尝试。下游尚未收到这批输出。
4. **提交结果。** 调度器把批次、状态更新、外部操作意图和下游投递写入同一个新运行根。存储核对旧代次后才替换根。提交失败时丢弃本次待启动的任务。
5. **结束活动。** 最终提交和活动结束各有一个事件。提交后即使源活动暂停，下游也能领取输入。所有活动和需要等待的外部操作处理完毕后，运行才结束。

探针读取的每条事件都来自已经写入存储的运行记录。`staged` 事件可见，表示草稿已经保存。只有 `commit` 事件才能证明该批输出已经发布。这一区别决定了调试时应在何处暂停。

## 第 2 章 · 核心数据模型与严格语义 <a id="model"></a>

### 2.1 材料引用和端口

`Ref` 的底层类型为 `string`。同一份材料可以交给多个节点。写入时存储保留字节副本，读取时调用方获得可修改的副本。修改后需要再次调用 `Put` 才能发布新材料。默认内存存储按内容生成引用，相同内容可复用同一引用。自定义存储可以使用其他格式。

`Ports` 的类型为 `map[string][]Ref`。先使用 `refs, ok := ports["out"]` 判断键是否存在，再读取 `len(refs)`。假设 `out` 连接一条普通边，下表给出了该边的投递次数。

| 表达式 | `ok` | 投递次数 | 下游收到的内容 |
|---|---|---|---|
| `c.Ports{}` | false | 0 | 该边没有到达记录。 |
| `c.Ports{"out": {}}` | true | 1 | 目标键存在，材料数为 0。可满足一次成员返回。 |
| `c.Ports{"out": {empty}}`，`empty` 来自 `Put(ctx, nil)` | true | 1 | 一份可读取的零字节材料。 |
| `c.Ports{"out": {a, b}}` | true | 1 | 两份材料，顺序为 `a`、`b`。 |
| `c.Ports{"out": {""}}` | true | 1 | 一个空引用。默认存储的 `Get(ctx, "")` 返回 `fs.ErrInvalid`。 |

`StartRequest.Input == ""` 时，调度器仍然构造带入口键的空列表。只接受一份材料的算子应检查长度。转发可选端口时，应先判断键是否存在，直接写 `out["out"] = in["in"]` 会把缺键改为一次空投递。跨调用保留映射、切片和路径时需要复制可变数据。

### 2.2 图版本、节点和边的字段

下表的类型均来自 `contract`。示例使用 `c` 作为包别名，`GraphID` 用于选择应用入口，`Root` 用于选择该版本内首先执行的图。

| 类型和字段 | Go 类型 | 说明与限制 |
|---|---|---|
| `Revision.GraphID` | `string` | 非空图标识。同一入口的父版本和目标版本必须属于同一图。 |
| `Revision.Root` | `string` | 根图 ID。在 `Graphs` 和 `Bindings` 中都必须存在。 |
| `Revision.Graphs` | `map[string]Graph` | 包含根图及子图。每个键等于对应的 `Graph.ID`。子图调用不能递归。 |
| `Revision.Bindings` | `map[string]Boundary` | 每张图都需要一个边界，不能为未知图添加边界。 |
| `Revision.Assets` | `map[string]Ref` | 定义键、授权键和挂载键对应的材料。保存版本时读取全部条目。 |
| `Revision.Constraints` | `Ref` | 附加约束。留空时跳过附加检查。非空时需要 `CheckConstraints` 和可读取的规则材料。 |
| `Graph.ID`、`Nodes` | `string`、`[]Node` | 图 ID 非空，至少包含一个节点。 |
| `Graph.Edges`、`Loops` | `[]Edge`、`[]Loop` | 边按声明顺序参与路由。循环定义由反馈边引用。单节点图可省略两项。 |
| `Node.ID` | `string` | 图内非空且唯一。多个节点可以使用同一工厂。 |
| `Node.Kind`、`Target` | `Kind`、`string` | `Native`（`go`）使用完整组件键，如 `upper@1`。`Agent`（`agent`）使用 `Assets` 定义键。`Nested`（`graph`）使用子图 ID。 |
| `Node.Inputs`、`Outputs` | `[]string` | 每个方向的名称非空且不重复。子图节点的两组端口分别与子图边界的键完全对应。 |
| `Node.Config` | `Ref` | 可选配置材料。工厂实现 `ConfigChecker` 时，空配置也会传给 `Check`。 |
| `Node.Grants`、`Mounts` | `[]string` | 按键声明授权及挂载。编译时检查键和资产，调用时由 `Binder` 核对权限。 |
| `Node.Join` | `string` | 空串等同 `JoinEach`（`each`）。`JoinAll`（`all`）等待本次选中的成员。 |
| `Node.Sources` | `map[string][]string` | 键为分叉边 ID，值为该成员允许使用的返回边 ID 列表。`all` 必填，`each` 必须为空。 |
| `Endpoint.Node`、`Port` | `string` | 当前图的节点 ID 和端口名。方向由端点所在字段确定。 |
| `Edge.ID`、`From`、`To` | `string`、`Endpoint`、`Endpoint` | 边 ID 在图内非空且唯一，从已声明的输出连到输入。平行边用不同 ID。 |
| `Edge.Loop` | `string` | 空串表示普通边。非空时引用本图的循环 ID，且该边必须位于环上。 |
| `Loop.ID`、`Limit`、`Trip` | `string`、`uint64`、`Endpoint` | 循环 ID 在图内非空且唯一。上限必须大于 0。熔断目标为本图的输入端点。 |
| `Boundary.Inputs` | `map[string][]Endpoint` | 外部入口名到内部输入。映射列表不能为空，同一入口不能重复指定同一端点。 |
| `Boundary.Outputs` | `map[string][]Endpoint` | 外部出口名到内部输出。按匹配端点追加材料。允许图不提供外部输出。 |
| `Boundary.Early` | `[]string` | 允许子图提前交付的逻辑出口名。必须来自 `Outputs`，不能重复。 |

### 2.3 分叉和汇聚

设 `split.out` 依次连到 `L`、`R` 两条边。左、右节点分别通过 `LJ`、`RJ` 返回。将 `join.Sources` 设为 `map[string][]string{"L": {"LJ"}, "R": {"RJ"}}`。调度器在投递前按路由顺序保存成员，再按成员收集结果。

| 场景 | `JoinEach` | `JoinAll` |
|---|---|---|
| 右侧先返回，左侧稍后返回 | 产生两个执行机会。 | 右侧先登记。两侧到齐后产生一个机会，同口材料仍按左、右排列。 |
| 已选中的左侧返回空列表 | 左侧触发一次空输入。 | 左侧已到达，合并时贡献 0 份材料。 |
| 已选中的左侧省略返回键 | 左侧不触发调用。 | 左侧已无活动能返回时，报告 `ErrJoinIncomplete`。 |
| 两个分叉口中只输出了一个 | 只处理实际投递。 | 只等选中的成员。若两条边共用同一输出口，返回该口会同时选中两条边。 |

`Branch{Scope, ForkID, Member, Round}` 记录一层实际分叉。`Delivery{From, Edge, Batch, Path, Input}` 记录来源地址、边 ID、输出批次、由外到内的路径及目标输入。入口边按 `entry/入口名/序号` 区分，批次为 0。普通输出从批次 1 开始。

返回时沿路径从内向外匹配作用域、汇聚节点、分叉 ID 和轮次，再核对成员及返回边。内层汇聚完成后移除已汇聚的路径层。两个成员可共用返回边，但同一成员不能返回两次。直接返工缺少原分叉路径时，必须能唯一确定成员。

编译器检查每条入边是否有成员、每个返回边是否可达，以及从入口到汇聚点的路径是否漏列成员。把 `LJ` 当作 `L` 的节点名，或仅列出先返回的成员，都会破坏映射。完整示例见第 5.2 节。

### 2.4 回流次数和熔断出口

算子需要返工时，应成功返回包含反馈端口的 `Result`。算子返回非空 `error` 会使运行失败，调度器不会沿反馈边重试。普通边自身不能构成环，所有 `Trip` 出口加入图后也不能绕回对应循环。

计数按 `Scope + Loop.ID + 完整 Path` 分开。每次走反馈边都先将 `Failures` 加 1，再与 `Limit` 比较。以 `Limit = 3` 为例，连续返回同一反馈口时的结果如下。

| 当前轮次 | `Failures` | `Rework` | `commit.Reason` | 接收端点 |
|---|---|---|---|---|
| 1 | 1 | 1 | `feedback` | `Edge.To`，下一轮为 2。 |
| 2 | 2 | 2 | `feedback` | `Edge.To`，下一轮为 3。 |
| 3 | 3 | 2 | `trip` | 只向 `Loop.Trip` 交付这批失败材料。 |

`Limit = 1` 时第一次就熔断。触发熔断时，`route` 直接返回，不再发送该次结果的其他普通路由或边界输出。需要向外报告熔断时，将接收节点的输出映射到边界。相同计数范围内的重复轮次、倒退轮次或熔断后再次反馈会触发 `ErrBatchConflict`。

### 2.5 子图提前交付

例如，子图先输出 `preview`，随后生成 `report`。将 `preview` 加入子图的 `Early`。子图还有活动未结束时，父活动检查到 `preview` 已存在，就按独立批次暂存并提交。该批次结束后，父活动递增 `Batch` 并回到 `Waiting`。

子图结束时，调度器从最终输出中删除已经提前交付的键。若父活动首次读取结果时子图已经结束，两个键一起进入最终批次。需要多次更新预览时，应设计不同的出口或活动。`Early` 对每个键只提前交付一次，根图的 `Wait` 仍等待运行终态。

## 第 3 章 · 运行时装配与生命周期（Open / Install / Start / Wait / Release） <a id="runtime"></a>

### 3.1 选择装配方式

独立应用调用 `debugkit.NewMemory()` 即可注册本地算子。托管应用调用 `debugkit.Open`，由宿主提供 `Binder`。以下为 `debugkit.Options` 的全部字段。

| 字段 | 类型 | 默认值及设置条件 |
|---|---|---|
| `Managed` | `bool` | 默认 `false`。设为 `true` 时，缺少 `Binder` 会立即返回 `errors.ErrUnsupported`。 |
| `Binder` | `contract.Binder` | 只要提供此项，调用期能力就由它提供。绑定失败不会回退到本地实现。 |
| `Runner` | `compute.Runner` | 未指定 `Binder` 和 `Agents` 时，可由它构造本地智能体宿主。 |
| `Agents` | `contract.AgentHost` | 本地智能体宿主，优先于 `Runner`。默认适配器按 `Call.Version` 加载 `Assets[Target]` 后调用。 |
| `Store` | `contract.Store` | 默认内存存储。自定义存储需要另外支持请求去重和释放接口，见下表。 |
| `Registry` | `contract.Registry` | 默认创建注册表。安装时在这里解析本地组件。自定义绑定还要为调用提供可解析相同目标的注册表。 |
| `CheckConstraints` | `func(context.Context, contract.Revision) error` | 仅当版本指定约束时调用。引擎在启动时还会读取约束 JSON。 |

约束中的 `Exclusive` 按图指定互斥出口组，作用于一次图实例。`Required` 按图列出必须投递的边。`CloseOnTrip` 将 `图ID/循环ID` 映射到 `图ID/汇聚节点ID`，限定熔断时关闭的汇聚点。未指定目标时，调度器沿分叉路径关闭匹配的未完成汇聚。

### 3.2 debugkit API 参考

下表和后续接口表省略 `ctx` 的类型 `context.Context`。未标明类型的 `run`、`id`、`key`、`graphID` 均为 `string`。`Ref` 等未加包名前缀的类型来自 `contract`。

| 函数或接口方法 | 返回值 | 说明 |
|---|---|---|
| `NewMemory()`、`Open(options Options)` | `Runtime`、`(Runtime, error)` | `NewMemory` 调用 `Open(Options{})`，装配错误会引发 panic。`Assembler` 声明这两个同名方法。 |
| `RunTwoNode(ctx, input string, a, b func(string) string)` | `(string, error)` | 新建内存图，依次执行 A、B。函数不能为 nil。每个节点只接收一份材料，最终 `result` 必须恰有一份。 |
| `Runtime.Register(key string, factory Factory)` | `error` | 注册完整键。变更已注册组件时使用新键并更新图版本。 |
| `Runtime.Install(ctx, rev Revision)` | `error` | 依次调用 `Head`、`Save`、`Switch`。保存成功且切换失败时，旧入口仍有效。 |
| `Runtime.Materials()`、`Runtime.Control()` | `Materials`、`Control` | 分别返回运行存储的材料接口和调度器的控制接口。 |
| `Materials.Put(ctx, data []byte)`、`Materials.Get(ctx, ref Ref)` | `(Ref, error)`、`([]byte, error)` | 写入和读取不可变材料，不提供根提交方法。 |
| `Runtime.Wait(ctx, run)` | `(Ports, error)` | 等待终态，成功时读取根图逻辑出口。运行失败时恢复已记录的错误类别。 |
| `Runtime.Release(ctx, run)` | `error` | 委托给存储的 `ReleaseRun(context.Context, string) error`。默认实现只接受 `finished` 和 `failed`。 |
| `Versioned.Versions()` | `Versions` | `Versioned` 嵌入 `Runtime`。当前实现可通过 `rt.(debugkit.Versioned)` 取得版本目录。 |
| `BindingSwitcher.SwitchBindings(ctx, graphID string, expect uint64, target Ref, next Binder)` | `error` | 接口约定按入口代次同步切换版本和宿主绑定，仅影响新运行。当前 `Open` 返回的具体类型未实现此方法。 |

### 3.3 运行生命周期

```mermaid
stateDiagram-v2
    [*] --> Opened: Open / NewMemory
    Opened --> Opened: Register
    Opened --> Installed: Install 成功
    Installed --> Installed: 新版本安装或回滚
    Installed --> Running: Start 创建运行根
    Running --> Running: 投递、领取、暂停、继续、提交
    Running --> Running: 取消 Watch 或 Wait
    Running --> Finished: 活动结束且无待处理项
    Running --> Failed: 执行失败并记录错误
    Finished --> Finished: Wait 读取输出
    Failed --> Failed: Wait 读取错误
    Finished --> Released: Release
    Failed --> Released: Release
    Released --> [*]
```

图 2. 从安装入口到释放一次运行。`Opened`、`Installed` 和 `Released` 表示应用操作的结果。存储中的运行状态为 `running`、`finished` 或 `failed`。图入口可供多个运行共用。

`Start` 成功表示已创建运行或命中原请求，节点可能仍在执行。空 `RequestID` 每次创建新运行，非空时同图、同键、同参数返回原运行 ID。默认存储先按图和 `RequestID` 查找请求，再检查入口代次并创建根。入口被并发切换时，`Start` 重读入口。`Wait` 取消后可用新的上下文再次等待。暂停时应通过另一个调用处理断点，否则等待可能超时。

`Release` 在默认存储中一并删除运行根和该运行的请求去重键。再次使用相同请求键可能创建新运行。释放前请保存仍需使用的事件和输出。释放不会逐项删除共享材料，内存实例退出后数据也不会持久保留。

### 3.4 contract 组件、存储和授权接口

| 接口方法 | 返回值 | 调用条件与结果 |
|---|---|---|
| `Registry.Register(key string, factory Factory)`、`Registry.Resolve(key)` | `error`、`(Factory, error)` | 默认注册表拒绝空白键和空工厂。注册、安装和实际调用使用完整键。 |
| `Compiler.Check(ctx, rev Revision)` | `error` | 校验图、边界、目标、分叉、反馈、资产及约束，错误中包含字段路径。检查期间不创建算子。 |
| `ConfigChecker.Check(config Ref)`、`Factory.New(config Ref)` | `error`、`(Operator, error)` | 前者为工厂可选的配置检查，后者在本地节点执行时创建算子。 |
| `Operator.Run(ctx, call Call)`、`AgentHost.Invoke(ctx, definition Ref, call Call)` | `(Result, error)` | 本地算子或智能体执行一次调用。引擎先把 `Ref(n.Target)` 交给绑定的宿主，定义键由适配器解析。 |
| `Binder.Bind(ctx, at Address, node Node)` | `(Bound, error)` | 按本次调用绑定能力。子图进入前同样检查绑定，外部发送和查询时重新绑定。 |
| `Store.Put(ctx, data []byte)`、`Store.Get(ctx, ref Ref)` | `(Ref, error)`、`([]byte, error)` | 与 `Materials` 相同的字节读写约定。 |
| `Store.Read(ctx, key)` | `(Ref, uint64, error)` | 根不存在时返回空引用和代次 0。入口键为 `graphs/<id>`，运行键为 `runs/<run>`。 |
| `Store.Commit(ctx, key string, expect uint64, root Ref)` | `error` | 当前代次等于预期值且新根可读时替换根，代次加 1。 |
| `StartStore.CreateRun(ctx, graphID string, headGen uint64, requestID string, request Ref, run string, root Ref)` | `(string, error)` | 嵌入 `Store`，原子检查请求和入口并创建运行。仅有 `Store` 时，普通启动须省略请求键，不能使用 `ForkRun`。 |
| `Sender.SendOnce(ctx, effect Effect)`、`Resolver.Lookup(ctx, effect Effect)` | `(Evidence, error)` | 前者发送一次，后者只查询原操作。 |

`Services` 将 `Store`、`Compiler`、`Versions` 和 `Binder` 交给调度器。`Bound` 中的 `Subject` 用于追溯，`Registry` 和 `Agents` 用于执行，`Sender` 和 `Resolver` 用于外部操作。默认独立绑定拒绝非空 `Grants`。托管绑定应按完整地址检查主身份、父级和节点权限，越权应返回 `fs.ErrPermission`，每次操作前复核。`Managed` 本身只检查是否提供了绑定器。

`Call` 的 `At`、`Version`、`Config`、`Input`、`Path`、`State` 分别给出地址、版本、配置、输入、路径和领取时的状态。`Subject` 不能用作授权凭据。`OperationKey` 首次为 `运行ID/活动ID`，同次技术重试保持不变，显式重跑会追加尝试号。

`Result.Output` 决定路由，非空 `State` 按实例状态代次更新。`Result.Receipt` 随草稿保存，提交事件的 `Receipt` 则指向引擎生成的批次回执。`Effects` 与输出一同提交。需要外部操作时，先返回意图，避免在可以放弃的草稿阶段直接发送。

`Effect` 用 `Key` 标识操作，`Target`、`Site`、`Request`、`Binding` 描述目标、位置、请求和绑定。`Commitment` 记录 `Effect`、`At`、`Batch`、`Status`、`Sender`、`SendID` 和 `Evidence`。证据包含 `Status`、`Receipt`、`Result`。同键必须对应完全相同的操作。

| 状态常量 | 说明 |
|---|---|
| `EffectDraft`、`EffectQueued`、`EffectSending` | 草稿、已排队、发送中。只有确认从排队改为发送中的发送者才能调用 `SendOnce`。 |
| `EffectAccepted`、`EffectSucceeded`、`EffectFailed`、`EffectBlocked` | 已接收、已成功、已失败、已阻止。当前实现未提供发送器时记为 `blocked`。 |
| `EffectUnknown`、`EffectNotSent` | 超时或证据不足时保留未知。只有确证未发生 I/O 且原发送者已失去发送能力，才能判定未发送。当前发送路径将 `not_sent` 归为 `unknown`，不会自动重发。 |

调度器等待 `queued` 和 `sending`。`Wait` 成功不能证明外部操作全部成功，应按操作键检查 `effect` 事件及证据。

### 3.5 入口切换和运行迁移

假设入口在第 7 代指向 A。`Switch(ctx, graphID, 7, B)` 成功后，第 8 代指向 B。回滚使用 `Switch(ctx, graphID, 8, A)`，入口变为第 9 代。仍持有第 7 代的调用者即使看到版本又是 A，也不能覆盖第 9 代。需要同时更换宿主时，先检查 `sw, ok := rt.(debugkit.BindingSwitcher)` 的 `ok`。普通 `Switch` 只切换图版本。

| 接口方法 | 返回值 | 说明 |
|---|---|---|
| `Versions.Save(ctx, rev Revision, parent Ref)`、`Versions.Load(ctx, id Ref)` | `(Ref, error)`、`(Revision, error)` | 保存整图和依赖摘要，或按引用加载图。单独保存不会改变入口。 |
| `Versions.Diff(ctx, from, to Ref)` | `([]Change, error)` | 按 `Path` 排序。`Before`、`After` 为字段 JSON 引用，缺失一侧为空。对象顺序单独比较。 |
| `Versions.Head(ctx, graphID)`、`Versions.Switch(ctx, graphID string, expect uint64, target Ref)` | `(Ref, uint64, error)`、`error` | 读取入口版本和代次，或校验代次及目标依赖后切换。 |
| `VersionControl.SwitchOnce(ctx, id, graphID string, expect uint64, target Ref)` | `(SwitchResult, error)` | 按图和命令 ID 去重。回执记录 `ID`、`From`、`To`、`Generation`。同参重试返回原回执。 |
| `VersionControl.Snapshot(ctx, run)` | `(Snapshot, error)` | 从同一读视图取得运行根和代次，保存快照引用。 |
| `VersionControl.PlanMigration(ctx, run string, target Ref)` | `(Plan, error)` | 校验快照、版本差异、活动、状态和外部操作，生成迁移计划。 |
| `VersionControl.Migrate(ctx, plan Plan)` | `(Snapshot, error)` | 复核计划和运行根，只迁移指定运行。相同计划成功后重试返回该次迁移的快照。 |

`VersionControl` 嵌入 `Versions`。先用 `v, ok := rt.(debugkit.Versioned)` 检查运行时。成功后再用 `vc, ok := v.Versions().(c.VersionControl)` 检查版本目录。`Snapshot` 的 `Schema`、`GraphID`、`Run` 标识格式与运行，`TimeNS` 取最后一条事件的时间，`Root`、`Assets`、`Checkpoints` 是材料引用。当前捕获方法未填充 `Subject`。

| 快照字段 | 变化条件 |
|---|---|
| `HeadGenAtStart` | 创建运行时读取的入口代次，此后固定。 |
| `RootGen`、`Seq` | 每次提交运行根，前者加 1。每生成一条事件，后者加 1。一次根提交可以包含多条事件。 |
| `Bound.Revision`、`Bound.Epoch` | 运行绑定的版本与迁移代次。初始代次为 1，迁移成功后加 1。 |
| `Owner` | 执行权代次，初始为 1。恢复接管或迁移会递增。旧执行者不能继续提交。 |

`Plan` 包含 `ID`、`Run`、`Base`、`Target`、`Diff`、`Reason`、`Moves`。每个 `Move` 记录 `Kind`、`Source`、`Disposition`、`Target`、`Before`、`After`、`Converter` 和 `Evidence`。当前实现只生成 `keep`，不执行状态转换。

运行必须仍在进行，至少有一个暂停点，且没有派生版本或分支运行来源。活动仅允许领取前暂停、最终提交后暂停或已结束。外部操作仅允许成功、失败或已阻止。根图、边界、资产、约束和循环需兼容。尚无领取、汇聚、反馈和约束时可增加下游连接。已有状态的实例不能直接更换配置。迁移后使用 `migrated_pause` 事件中的新序号和执行权恢复。

## 第 4 章 · 探针、事件流与调试控制面（Watch / Breakpoint / DebugControl） <a id="debug"></a>

### 4.1 订阅运行事件

| 接口方法 | 返回值 | 用法 |
|---|---|---|
| `Control.Start(ctx, req StartRequest)` | `(string, error)` | `GraphID` 和 `Entry` 为必填字符串。可选字段为 `Input Ref`、`RequestID string`、`BreakBefore []string`、`Breakpoints []Breakpoint`。断点在入口投递前安装。 |
| `Control.View(ctx, run)` | `(Ref, uint64, error)` | 返回当前运行视图的 JSON 引用和同一视图的序号。用 `Materials.Get` 读取。 |
| `Control.Watch(ctx, run string, after uint64)` | `(<-chan Event, error)` | 先回放 `Seq > after` 的事件，再订阅新事件。从 0 开始可读到启动时已命中的断点。 |
| `Control.Apply(ctx, cmd Command)` | `(Event, error)` | 执行一次命令并返回回执。相同运行内同 ID、同参数重试返回原事件。 |

首次接入正在运行的图时，先处理 `View` 中 `Activities` 的当前暂停状态，再从返回的 `seq` 续读。只调用 `Watch(ctx, run, seq)` 会跳过快照中已有的暂停。处理完每条事件后保存运行 ID 和序号。通道关闭也可能由取消订阅或读取失败引起，请使用 `Wait` 或 `View` 确认终态。

### 4.2 Event 字段

| 字段 | 类型 | 读取方法 |
|---|---|---|
| `Seq`、`Kind` | `uint64`、`string` | 运行内序号从 1 开始。典型事件依次为 `start → ready → take → invoke → staged → commit → end → finished`，并行活动可以交错。 |
| `At` | `Address` | `Run`、`Scope`、`Node`、`Activation` 为字符串，`Attempt` 为尝试号。根作用域使用根图 ID，子作用域追加父活动 ID。领取前活动 ID 为空、尝试号为 0，领取后首次尝试为 1。 |
| `Instance`、`Opportunity` | `string` | 实例为 `Scope/Node`。每次就绪分配执行机会，用于区分同一节点尚未领取的多组输入。 |
| `Status`、`Reason` | `string` | 通常为运行状态和原因。`failed` 带错误文本，反馈提交标记 `feedback` 或 `trip`，`effect` 使用操作状态和操作键。 |
| `TimeNS`、`StartedNS`、`ActiveNS` | `int64` | 事件时间、领取或重跑开始时间及两者之差，单位为纳秒。差值包含中途暂停时间，不能作为 CPU 用时。 |
| `Version`、`Config` | `Ref` | 事件关联的版本和节点配置。使用派生配置时，`Version` 可与 `Bound.Revision` 不同。 |
| `In`、`Out` | `Ref` | `start.In` 直接指向输入材料。活动的 `In` 指向序列化的 `Ports`，`commit.Out` 指向输出 `Ports`。读取正文还需按端口引用再次调用 `Get`。 |
| `Detail`、`Receipt` | `Ref` | `staged.Detail` 为 `Result` 草稿，`replace.Detail` 为派生版本，`rerun.Detail` 为旧草稿。`commit.Receipt` 为批次回执，`effect.Receipt` 为外部证据。 |
| `Rework`、`Failures`、`Path` | `uint64`、`uint64`、`[]Branch` | 实际返工次数、失败次数和分叉路径。一次提交有多个反馈决定时，事件只记录第一项，完整记录见视图 `Feedback`。 |
| `Bound`、`Owner` | `Binding`、`uint64` | 当前运行绑定和执行权。恢复时连同地址、目标序号组成 `Guard`。 |
| `Phase`、`Pause` | `Phase`、`BoundaryPoint` | 活动执行阶段及暂停位置。空暂停值表示此事件没有记录暂停。运行级事件可无活动阶段。 |
| `Batch`、`CommitSeq`、`EndSeq` | `uint64` | 输出批次、提交序号、结束序号。提前批次的提交事件有提交序号，父活动的最终提交序号仍为 0。 |

### 4.3 设置断点和单步执行

```mermaid
stateDiagram-v2
    [*] --> Ready: ready / BreakBeforeTake
    Ready --> Running: take / BreakBefore
    Running --> Waiting: 进入子图
    Waiting --> Staged: 提前或最终返回
    Running --> Staged: staged / BreakBeforeCommit 或 BreakAfter
    Staged --> Running: Rerun 放弃旧尝试
    Staged --> Committed: commit / BreakAfterCommit
    Committed --> Waiting: 提前批次收尾
    Committed --> Finished: end
    Running --> Aborted: 调用失败
    Finished --> [*]
    Aborted --> [*]
```

图 3. 单个活动的执行阶段。断点在进入相应阶段时生效。暂停期间 `Phase` 保持不变，`Pause` 记录边界。运行仍可调度其他活动。

| `Command.Action` | `Breakpoint.Point` 或 `Event.Pause` | 命中时可检查的内容 | 此处执行 `Step` 的结果 |
|---|---|---|---|
| `BreakBeforeTake`（`break.before_take`） | `BeforeTake`（`before_take`） | `Ready`，已知输入和机会，尚未领取。 | 领取并推进到提交前。另设执行前断点时先停在该处。 |
| `BreakBefore`（`break.before`） | `LegacyBeforeRun`（`legacy_before_run`） | `Running`，已领取，算子尚未执行。`StartRequest.BreakBefore` 接收节点名列表。 | 执行到提交前。进入子图时，子图新机会可停在领取前。 |
| `BreakBeforeCommit`（`break.before_commit`） | `BeforeCommit`（`before_commit`） | `Staged`，可读取草稿，下游还未收到该批次。 | 提交并停在 `AfterCommit`。 |
| `BreakAfter`（`break.after`） | `BeforeCommit`（`before_commit`） | 兼容命令，含义与上一行相同。 | 提交并停在 `AfterCommit`。 |
| `BreakAfterCommit`（`break.after_commit`） | `AfterCommit`（`after_commit`） | `Committed`，结果已发布，源活动尚未结束。 | 只完成本批收尾，最终批次写入 `end`。 |

`Breakpoint` 用 `At`、`Instance`、`Opportunity`、`Batch` 限定范围，空字符串或 0 表示不限。`At.Node` 可匹配节点名或完整实例名。领取前指定非空 `Activation` 会错过断点。启动时填 `Point: c.BeforeCommit`。运行中可用 `c.Command{ID: "stop-1", Action: c.BreakBeforeCommit, At: c.Address{Run: run, Node: "check"}}` 添加规则。边界已经越过时不能补停。

`Command` 的 `ID` 和 `At.Run` 必填。`Action` 指定操作，`At`、`Instance`、`Opportunity` 和 `Batch` 限定目标。`Expected` 比较目标活动最后一次变更的序号，不能用其他活动推进后的全局序号替代。`Step`、`Continue`、`Replace`、`Rerun` 要唯一匹配一个暂停目标。`Expected == 0` 省略序号检查，仍要求唯一匹配。

1. **继续或清除。** `Continue` 从当前边界继续。`Clear` 按地址、实例、机会和批次删除匹配的后续规则，不区分边界类型，也不解除当前暂停。要停止反复命中，先清除规则，再继续当前活动。
2. **替换配置。** 将新配置写入 `Materials`，把非空引用放入 `Command.Value`。`Replace` 保存本次运行的派生版本，保留当前暂停。已领取的配置和已生成的草稿不会自动更新。已有子作用域或已提交时不能替换。
3. **重跑草稿。** 在提交前使用 `Replace` 返回的最新事件构造 `Rerun`。要求有草稿、无子作用域、尚未提交且实例状态代次未变。旧尝试记为 `Aborted`，保留输入和活动 ID，尝试号加 1，新草稿再次暂停。直接 `Continue` 会提交原草稿。

`Activity` 通过 `At`、`Bound`、`Instance`、`Opportunity`、`Path` 定位活动。`Seq`、`Phase`、`Pause`、`Batch` 记录当前位置。`Input` 是端口引用，`Taken` 指向已领取的到达编号，`Watermark` 记录领取时的到达总数。`StateBefore`、`Config`、`Draft`、`Cursor` 分别用于原状态、配置、草稿和游标。最终提交记录 `FinalReceipt` 和 `CommitSeq`，结束时另记 `EndSeq`。

| `ActivityRules` 方法 | 返回值 | 接口约定 |
|---|---|---|
| `Recovery(a Activity)` | `Action` | 恢复判断可返回 `Noop`、`Hold`、`OfferExisting`、`ResolveOriginal`、`ValidateDraft`、`FinishOnly`、`JournalInconsistent`。 |
| `CheckPublish(a Activity, live Binding, owner uint64, g Guard)` | `error` | 检查活动与当前绑定、执行权和目标序号。 |
| `Finish(a Activity, receipt Ref, nextSeq uint64)` | `(Activity, error)` | 最终提交后仅收尾，不重复发布。这三个方法属于规则接口，`Control` 不直接提供。 |

### 4.4 读取历史、比较版本和恢复运行

使用 `dbg, ok := rt.Control().(c.DebugControl)` 检查扩展接口。`DebugControl` 嵌入 `Control`。需要快照时调用第 3.5 节的 `vc.Snapshot(ctx, run)`，不能将 `View` 返回的引用直接当作 `Snapshot`。

| 方法 | 返回值 | 适用场景与限制 |
|---|---|---|
| `History(ctx, run string, throughSeq uint64)` | `(Ref, error)` | 读取截至指定序号的事件、批次、发送、到达及领取记录，包含该序号。0 代表当前末尾。可用 `Materials.Get` 读取 JSON。 |
| `Compare(ctx, base Snapshot, target Ref, budget uint64)` | `(Ref, error)` | 从尚未提交的活动出发，对两个版本分别按预算遍历边。查看 `Before` 和 `After` 的 `Reachable`、`Remaining`、`Missing`。预算为 0 时不展开节点，不执行算子。 |
| `Resume(ctx, id string, guard Guard)` | `(Event, error)` | 用暂停事件构造 `c.Guard{At: e.At, Bound: e.Bound, Owner: e.Owner, Expected: e.Seq}`，核对后继续原活动。ID 不能与 `Apply` 共用。 |
| `ForkRun(ctx, id string, base Snapshot, at Address, target, policy Ref)` | `(string, error)` | 以快照中唯一匹配的活动为起点，在同图目标版本创建关联运行。复用其输入和执行前状态，所选活动所属图成为新入口。原运行不变。 |

已提交的结果需要重算时使用 `ForkRun`。空策略禁止新发外部操作。智能体或声明授权、挂载的节点需匹配原图、节点、版本、配置、原状态和输入，才能复用已提交结果。外部操作还需匹配成功证据。缺少回执时会收到 `missing_receipt` 暂停事件。策略材料中的 `AllowExternal` 允许新操作并为键添加新运行 ID，`InheritFeedback` 控制是否继承匹配路径的反馈记录和轮次。

## 第 5 章 · 三阶段完整实战（入门 → 并行汇聚 → 返工与断点接管） <a id="examples"></a>

使用相邻的 `debugkit` 和 `office-contract` 源码目录。`debugkit/go.mod` 已将 `agi.local/office-contract` 指向 `../office-contract`。每次将一个完整代码块保存为两个模块目录之外的 `main.go`，在 Linux 的 `debugkit` 目录运行 `GOWORK=off go run -mod=readonly /绝对路径/main.go`。三个程序独立运行，行号均从 `package main` 算起，包含空行。当前 `internal/office` 使用 Linux 系统调用，Windows 原生构建不适用。

### 5.1 单节点与不可变材料

```go
package main

import (
	"bytes"
	"context"
	"fmt"
	"io/fs"
	"time"

	"agi.local/debugkit"
	c "agi.local/debugkit/contract"
)

type upper struct{ m debugkit.Materials }

func (u upper) New(c.Ref) (c.Operator, error) { return u, nil }

func (u upper) Run(ctx context.Context, call c.Call) (c.Result, error) {
	refs := call.Input["in"]
	if len(refs) != 1 {
		return c.Result{}, fs.ErrInvalid
	}
	b, err := u.m.Get(ctx, refs[0])
	if err != nil {
		return c.Result{}, err
	}
	r, err := u.m.Put(ctx, bytes.ToUpper(b))
	if err != nil {
		return c.Result{}, err
	}
	return c.Result{Output: c.Ports{"out": {r}}}, nil
}

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	rt := debugkit.NewMemory()
	m := rt.Materials()
	check(rt.Register("upper@1", upper{m}))
	n := c.Node{ID: "x", Kind: c.Native, Target: "upper@1",
		Inputs: []string{"in"}, Outputs: []string{"out"}}
	g := c.Graph{ID: "main", Nodes: []c.Node{n}}
	b := c.Boundary{
		Inputs:  map[string][]c.Endpoint{"request": {{Node: "x", Port: "in"}}},
		Outputs: map[string][]c.Endpoint{"result": {{Node: "x", Port: "out"}}},
	}
	check(rt.Install(ctx, c.Revision{GraphID: "case", Root: g.ID,
		Graphs: map[string]c.Graph{g.ID: g}, Bindings: map[string]c.Boundary{g.ID: b}}))

	buf := []byte("go")
	input, err := m.Put(ctx, buf)
	check(err)
	buf[0] = 'X'
	run, err := rt.Control().Start(ctx, c.StartRequest{
		GraphID: "case", Entry: "request", Input: input, RequestID: "case-1"})
	check(err)
	out, err := rt.Wait(ctx, run)
	check(err)
	if len(out["result"]) != 1 {
		panic("expected one result")
	}
	before, err := m.Get(ctx, input)
	check(err)
	after, err := m.Get(ctx, out["result"][0])
	check(err)
	fmt.Printf("%s -> %s (buffer %s)\n", before, after, buf)
	check(rt.Release(ctx, run))
}
```

运行结果为 `go -> GO (buffer Xo)`。输出同时展示了原材料、新材料和调用方修改后的缓冲区。

| 行号 | 代码说明 |
|---|---|
| 1–16 | 导入字节处理和运行时包。`upper` 只持有材料接口。`New` 返回接收者的副本，工厂与算子使用同一类型。 |
| 18–26 | `Run` 读取 `in`，先检查材料数再取下标 0。读取失败时把错误返回给调度器。 |
| 27–32 | `bytes.ToUpper` 转换内容，`Put` 得到新引用。`out` 只携带该引用。 |
| 34–45 | `check` 在示例出错时终止程序。创建有超时的上下文，注册 `upper@1`，让工厂使用当前运行时的存储。 |
| 46–54 | `Target` 对应注册键。`request` 映射到 `x.in`，`x.out` 映射到 `result`。安装入口为 `case`，根图为 `main`。 |
| 56–64 | 先保存 `go`，再把缓冲区改成 `Xo`。`Start` 只传已保存的引用，`Wait` 返回逻辑出口。 |
| 65–74 | 检查结果数量，分别按两个引用读出内容。打印后释放运行。若算子读到了调用方修改的缓冲区，结果就会变成 `XO`。 |

### 5.2 分叉并行与 JoinAll 汇聚

```go
package main

import (
	"context"
	"fmt"
	"io/fs"
	"time"

	"agi.local/debugkit"
	c "agi.local/debugkit/contract"
)

type branch struct{ m debugkit.Materials }

func (b branch) New(c.Ref) (c.Operator, error) { return b, nil }

func (b branch) Run(ctx context.Context, call c.Call) (c.Result, error) {
	in := call.Input["in"]
	switch call.At.Node {
	case "left", "right":
		if len(in) != 1 {
			return c.Result{}, fs.ErrInvalid
		}
		raw, err := b.m.Get(ctx, in[0])
		if err != nil {
			return c.Result{}, err
		}
		ref, err := b.m.Put(ctx, []byte(call.At.Node+"="+string(raw)))
		if err != nil {
			return c.Result{}, err
		}
		in = []c.Ref{ref}
	case "join":
		if len(in) != 2 {
			return c.Result{}, fs.ErrInvalid
		}
	}
	return c.Result{Output: c.Ports{"out": in}}, nil
}

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	rt := debugkit.NewMemory()
	m := rt.Materials()
	check(rt.Register("branch@1", branch{m}))
	node := func(id string) c.Node {
		return c.Node{ID: id, Kind: c.Native, Target: "branch@1",
			Inputs: []string{"in"}, Outputs: []string{"out"}, Join: c.JoinEach}
	}
	edge := func(id, src, dst string) c.Edge {
		return c.Edge{ID: id, From: c.Endpoint{Node: src, Port: "out"},
			To: c.Endpoint{Node: dst, Port: "in"}}
	}
	join := node("join")
	join.Join = c.JoinAll
	join.Sources = map[string][]string{"L": {"LJ"}, "R": {"RJ"}}
	g := c.Graph{ID: "main", Nodes: []c.Node{node("split"), node("left"), node("right"), join},
		Edges: []c.Edge{
			edge("L", "split", "left"), edge("R", "split", "right"),
			edge("LJ", "left", "join"), edge("RJ", "right", "join"),
		}}
	b := c.Boundary{
		Inputs:  map[string][]c.Endpoint{"request": {{Node: "split", Port: "in"}}},
		Outputs: map[string][]c.Endpoint{"result": {{Node: "join", Port: "out"}}},
	}
	check(rt.Install(ctx, c.Revision{GraphID: "parallel", Root: g.ID,
		Graphs: map[string]c.Graph{g.ID: g}, Bindings: map[string]c.Boundary{g.ID: b}}))
	input, err := m.Put(ctx, []byte("Go"))
	check(err)
	run, err := rt.Control().Start(ctx, c.StartRequest{GraphID: "parallel", Entry: "request", Input: input})
	check(err)
	out, err := rt.Wait(ctx, run)
	check(err)
	if len(out["result"]) != 2 {
		panic("expected both branches")
	}
	for _, ref := range out["result"] {
		raw, err := m.Get(ctx, ref)
		check(err)
		fmt.Println(string(raw))
	}
	check(rt.Release(ctx, run))
}
```

运行结果依次为 `left=Go` 和 `right=Go`。两个分支可独立执行。输出顺序由第 66 行确定，不能据此推断分支的完成时间。

| 行号 | 代码说明 |
|---|---|
| 1–19 | `branch` 同时实现工厂和算子。四个节点共用注册键，`call.At.Node` 区分各自职责。 |
| 20–32 | 左右分支各读取同一份输入，写入带节点名的新材料。局部变量 `in` 改为只含新引用的列表。 |
| 33–39 | `join` 要求同一个输入口收到两份材料。`split` 没有专用分支，直接转发。两者都只返回一次 `out`。 |
| 41–56 | 初始化上下文和注册表。`node` 给普通节点设置 `JoinEach`，因此每组到达都能独立运行。 |
| 57–63 | `edge` 连接 `src.out` 与 `dst.in`。仅把 `join` 改成 `JoinAll`，再将分叉边分别映射到返回边。 |
| 64–74 | `L` 和 `R` 同源，`LJ` 和 `RJ` 同目标。只有 `join.out` 映射到 `result`，两个分支不会直接向应用返回。 |
| 75–90 | 投递一次，等待后按列表顺序读取两份材料。交换第 66 行两条分叉边的顺序会交换输出顺序。只交换返回边的声明顺序不会改变结果。 |

### 5.3 Loop 回流、Watch 事件流和断点接管

程序对同一张图发起两个请求。`edit` 在第二轮提交前替换配置并重跑，`limit` 让第二轮失败材料进入人工复核节点。二者使用相同的安装版本。

```go
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"agi.local/debugkit"
	c "agi.local/debugkit/contract"
)

type gate struct{ approved c.Ref }

func (g gate) New(c.Ref) (c.Operator, error) { return g, nil }

func (g gate) Run(_ context.Context, call c.Call) (c.Result, error) {
	port := "retry"
	if call.At.Node == "review" {
		port = "manual"
	} else if call.Config == g.approved {
		port = "ok"
	}
	return c.Result{Output: c.Ports{port: call.Input["in"]}}, nil
}

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	rt := debugkit.NewMemory()
	m, ctl := rt.Materials(), rt.Control()
	approved, err := m.Put(ctx, []byte("approved"))
	check(err)
	check(rt.Register("gate@1", gate{approved}))
	entry := c.Endpoint{Node: "check", Port: "in"}
	g := c.Graph{ID: "main", Nodes: []c.Node{
		{ID: "check", Kind: c.Native, Target: "gate@1", Inputs: []string{"in"}, Outputs: []string{"retry", "ok"}},
		{ID: "review", Kind: c.Native, Target: "gate@1", Inputs: []string{"in"}, Outputs: []string{"manual"}},
	}, Edges: []c.Edge{
		{ID: "back", From: c.Endpoint{Node: "check", Port: "retry"}, To: entry, Loop: "fix"},
	}, Loops: []c.Loop{
		{ID: "fix", Limit: 2, Trip: c.Endpoint{Node: "review", Port: "in"}},
	}}
	b := c.Boundary{
		Inputs: map[string][]c.Endpoint{"request": {entry}},
		Outputs: map[string][]c.Endpoint{
			"pass": {{Node: "check", Port: "ok"}},
			"hold": {{Node: "review", Port: "manual"}},
		},
	}
	check(rt.Install(ctx, c.Revision{GraphID: "audit", Root: g.ID,
		Graphs: map[string]c.Graph{g.ID: g}, Bindings: map[string]c.Boundary{g.ID: b}}))
	for _, id := range []string{"edit", "limit"} {
		input, err := m.Put(ctx, []byte(id))
		check(err)
		run, err := ctl.Start(ctx, c.StartRequest{GraphID: "audit", Entry: "request", Input: input,
			RequestID: id, Breakpoints: []c.Breakpoint{{At: c.Address{Node: "check"}, Point: c.BeforeCommit}}})
		check(err)
		events, err := ctl.Watch(ctx, run, 0)
		check(err)
		apply := func(e c.Event, action string, value c.Ref) c.Event {
			reply, err := ctl.Apply(ctx, c.Command{ID: fmt.Sprintf("%s-%d", action, e.Seq),
				Action: action, At: e.At, Expected: e.Seq, Value: value})
			check(err)
			return reply
		}
		var failures uint64
		for e := range events {
			switch {
			case e.Kind == "staged" && e.Pause == c.BeforeCommit:
				raw, err := m.Get(ctx, e.Detail)
				check(err)
				var draft c.Result
				check(json.Unmarshal(raw, &draft))
				_, retry := draft.Output["retry"]
				if id == "edit" && failures == 1 && retry && e.At.Attempt == 1 {
					changed := apply(e, c.Replace, approved)
					apply(changed, c.Rerun, "")
				} else {
					apply(e, c.Step, "")
				}
			case e.Kind == "commit" && e.Pause == c.AfterCommit:
				if e.Reason != "" {
					failures = e.Failures
					fmt.Println(id, e.Reason, failures, e.Rework)
				}
				apply(e, c.Continue, "")
			}
		}
		out, err := rt.Wait(ctx, run)
		check(err)
		fmt.Println(id, "pass", len(out["pass"]), "hold", len(out["hold"]))
		check(rt.Release(ctx, run))
	}
}
```

```text
edit feedback 1 1
edit pass 1 hold 0
limit feedback 1 1
limit trip 2 1
limit pass 0 hold 1
```

| 行号 | 代码说明 |
|---|---|
| 1–16 | 引入 JSON 解码器以读取草稿。`gate` 保存通过审核所需的配置引用。 |
| 17–25 | 默认返回 `retry`。复核节点只输出 `manual`，配置匹配的检查节点只输出 `ok`。三个出口都沿用原输入引用。 |
| 27–40 | 创建运行时，保存 `approved` 材料，再注册工厂。此时检查节点的 `Config` 仍为空。 |
| 41–49 | `back` 从 `check.retry` 返回 `check.in`，循环上限为 2。第二次反馈改投 `review.in`。 |
| 50–58 | `pass` 和 `hold` 分别绑定通过与复核结果。`retry` 留在图内，两个请求共用一次安装。 |
| 59–66 | 每个请求使用独立的请求键和输入。只在 `check` 的提交前暂停。从序号 0 订阅，避免遗漏先于 `Watch` 发生的暂停。 |
| 67–73 | 用动作和事件序号组成命令 ID，复制目标地址和序号。返回回执供下一条命令使用。每次运行独立统计反馈。 |
| 74–81 | 只处理 `staged` 且处于提交前暂停的事件。解码 `Detail`，按键是否存在判断草稿是否要求返工。 |
| 82–84 | `edit` 已提交一次反馈，第二轮首次尝试仍要求返工。`Replace` 更新目标序号，`Rerun` 使用新回执。旧草稿被放弃，不增加失败次数。 |
| 85–88 | 其他草稿执行 `Step`，提交后停在 `AfterCommit`。事件流还会回放 `replace`，按 `Kind` 过滤可避免重复处理同一暂停。 |
| 89–95 | 只从带原因的提交事件读取 `Failures` 和 `Rework`。`Continue` 让源活动收尾。`limit` 的第二次提交记录 `trip 2 1`。 |
| 96–101 | 通道结束后调用 `Wait` 核对运行结果，打印两个逻辑出口的材料数并释放运行。`limit` 仍走复核路径，说明 `edit` 的配置未切换公共入口。 |

## 第 6 章 · 错误常量全量参考与故障排查手册 <a id="errors"></a>

`contract/errors.go` 定义了 22 个错误变量。使用 `errors.Is(err, c.ErrComponentMissing)` 等方式判断。安装错误通常带字段路径，异步执行错误应同时检查 `Wait`、`failed.Reason` 和 `View`。不要按整段错误文本匹配。

| 错误变量和错误码 | 触发条件 | 排查和处理 |
|---|---|---|
| `ErrDuplicateComponent` / `duplicate_component` | 默认注册表已经包含该完整键。 | 检查重复初始化。升级组件使用新版本键。 |
| `ErrComponentMissing` / `component_missing` | `Resolve` 找不到非空键、编译时返回空工厂、运行作用域找不到节点，或本地智能体适配器无法解析定义。 | 核对 `Target`、安装与调用注册表、活动版本和 `Assets`。安装时缺少智能体定义键属于 `fs.ErrInvalid`。 |
| `ErrJoinIncomplete` / `join_incomplete` | 必选边未投递、已选成员再无活动能返回、结束时仍缺成员，或直接返工无法唯一确定允许的成员。 | 对照 `Joins.Members`、`Received`、`Sources` 及 `Required`。合法的空结果须保留返回端口键。 |
| `ErrDeliveryConflict` / `delivery_conflict` | 投递键相同而内容不同，或汇聚时成员不在集合内、返回边不允许、成员重复返回。`RunTwoNode` 的最终结果数不为 1 也返回此错。 | 对照来源地址、边、批次、路径及材料列表。 |
| `ErrCursorExpired` / `cursor_expired` | 当前 `Watch.after` 或 `History.throughSeq` 大于运行末尾序号。契约也将归档后无法续读归为此错。 | 先核对运行 ID，再从 `View` 重建游标。已释放的默认运行根返回 `fs.ErrNotExist`。 |
| `ErrStaleTarget` / `stale_target` | 目标序号已变、暂停命令匹配多个活动、指定序号无匹配目标，或分支运行找不到唯一地址。 | 重读活动的 `At`、`Opportunity`、`Batch` 和 `Seq`。改参时使用新命令 ID。 |
| `ErrBoundaryUnknown` / `boundary_unknown` | 启动断点的 `Point` 不在四个已知边界中，或继续时遇到未知暂停值。 | 使用 `BeforeCommit` 等边界值。未知命令动作返回 `errors.ErrUnsupported`。 |
| `ErrBoundaryPassed` / `boundary_passed` | 运行已终止、目标已越过边界、未指定序号且无暂停目标、替换或重跑不满足边界条件。 | 启动前设置断点。已提交结果在关联新运行中重算。 |
| `ErrCommandConflict` / `command_conflict` | `Apply` 或 `Resume` 复用 ID 但参数不同，二者共用 ID，或同图 `SwitchOnce` 复用 ID 且目标或预期代次不同。 | 重试时保留完整原命令，不同操作分配新 ID。 |
| `ErrRequestConflict` / `request_conflict` | 同图请求键对应不同请求摘要，或操作键为空、同键对应不同 `Effect`。 | 检查入口、输入、断点和分支请求 ID。断点列表的顺序及 nil 与空列表也会影响摘要。 |
| `ErrGenerationConflict` / `generation_conflict` | 存储根实际代次不等于 `expect`，默认存储也拒绝最大 `uint64` 代次。 | 重读同一个根及其代次。调度器可重试日志事务，不能据此重复调用外部操作。 |
| `ErrHeadChanged` / `head_changed` | 切换时入口代次不符或提交冲突。默认 `CreateRun` 发现入口代次为 0 或已变化。 | 重新读取 `Head` 并核对目标。`Start` 会重读入口，`Install` 可直接返回此错。 |
| `ErrTopologyConflict` / `topology_conflict` | 版本跨图、依赖摘要变化、发布或恢复绑定不符、运行约束引用无效、互斥出口冲突，或分支目标缺少原输入口。 | 对照 `GraphID`、`Bound`、`Diff`、配置和资产内容、约束及目标端口。 |
| `ErrMigrationBlocked` / `migration_blocked` | 运行、活动、外部操作或图差异不符合第 3.5 节的可迁移条件。 | 读取错误原因和 `Plan.Reason`，核对未决操作和暂停点。 |
| `ErrJournalInconsistent` / `journal_inconsistent` | 运行根、分页摘要、序号、领取记录、提交回执或索引互相矛盾，或存储对象不能按预期解码。 | 保留根和检查点，核对批次与事件。不要用当前拓扑补造历史记录。 |
| `ErrCheckpointIncompatible` / `checkpoint_incompatible` | 等待活动缺少子作用域，或恢复时发现未暂停的运行中活动已经越过待调用标记，无法确认执行结果。 | 检查 `Child`、`PendingCall` 和 `invoke` 事件。核实原调用结果后再决定是否新建运行。 |
| `ErrPlanStale` / `plan_stale` | 快照身份与根不符，计划 ID 缺失、保存内容与提交内容不同，或迁移前运行根已变化。 | 重新获取快照并生成计划，不修改已保存的计划。 |
| `ErrStateConflict` / `state_conflict` | 发布非空状态或重跑时，实例当前状态代次与领取时不同。 | 按 `Instance` 查找并发写入，核对 `StateBefore` 和状态代次。 |
| `ErrOwnerLost` / `owner_lost` | 提交者或 `Resume` 提供的执行权代次与当前运行不符。 | 停止旧执行者，读取最新 `Owner` 和暂停记录。 |
| `ErrNotPublishable` / `not_publishable` | 发布时阶段不是 `Staged`、仍有暂停、没有草稿或已有最终提交。 | 核对 `Phase`、`Pause`、`Draft` 和 `CommitSeq`。使用控制命令解除暂停。 |
| `ErrBatchConflict` / `batch_conflict` | 相同作用域、活动 ID 和批次对应不同尝试、草稿、绑定、配置或输入，或相同反馈路径重复计数、轮次倒退、熔断后再反馈。 | 对照 `Batches` 和 `Feedback`，区分批次、尝试号与轮次。 |
| `ErrNotFinishable` / `not_finishable` | 内部收尾时活动未处于 `Committed`、仍暂停或已有结束序号。默认存储释放未终止的运行也返回此错。 | 提交后暂停先执行 `Continue`。确认运行达到 `finished` 或 `failed` 后再释放。 |

`fs.ErrInvalid` 表示参数、配置或图结构无效，`fs.ErrPermission` 表示权限不足，`fs.ErrNotExist` 表示引用或根不存在，`errors.ErrUnsupported` 表示所选能力未提供。`context.Canceled` 和 `context.DeadlineExceeded` 出现在等待端时，先查 `View` 确认运行状态，避免重复启动。

**源码索引**　装配入口见 `debugkit.go`、`runtime.go`、`text.go`。公开类型见 `contract/`。图校验见 `internal/graph/`。调度、计数和断点分别见 `internal/engine/schedule.go`、`routing.go`、`control.go`、`attempt.go`。历史、分支与迁移见同目录的 `debug.go`、`migration.go`。存储和版本切换见 `internal/journal/store.go`、`internal/versions/versions.go`。

[开发站总览](00-README-开发站总览.md) · [SDK](01-OfficeOS-SDK核心契约手册.md) · [AIP Boot](03-AIP-Boot框架开发者手册.md) · [快速上手](04-快速上手-5分钟搭建第一个AIP.md) · [提示词](05-提示词架构与编写方法论.md) · [前端实时框架（规划中）](06-AIP前端实时框架架构边界.md)
