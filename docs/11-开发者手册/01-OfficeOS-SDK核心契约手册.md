# Book 1 · OfficeOS SDK 与宿主契约完全指南
开发一个接收文本、执行任务并提供结果下载的 AIP，您只需实现一个 Go 函数并将它传给 `aipkit.Config.Run`。如果任务还需要调用计算服务、读取知识条目或保存文件，请在创建应用时传入对应的宿主接口。

| 开发任务 | 阅读章节 | 示例 |
| --- | --- | --- |
| 确定应用和宿主的职责 | 第 1 章 | 从提交文本到读取结果 |
| 调用宿主服务 | 第 2 章 | 执行、授权、通信、检索、版本切换和文件写入 |
| 创建 HTTP 应用 | 第 3 章 | 统计文本行数、恢复工作记录 |
| 接入门户或自定义页面 | 第 4 章 | 检查安装包、发布访问事件、渲染页面 |
| 构建应用并排查错误 | 第 5 章 | 从表单提交到下载 JSON，再核对已安装应用 |
## 第 1 章 · OfficeOS 平台架构与四层心智模型
### 应用、框架、服务和宿主契约
宿主是为应用提供运行环境和服务的程序。契约规定调用方可以传入的参数、可以依赖的结果，以及发生错误时实现必须保留的状态。下图从下往上读。箭头表示上一层使用的能力，各模块可单独导入。
```text
应用              文本统计、应用目录巡检、工作记录、批量计算文本摘要
                   ↑ 注册 Run 和 Load            ↑ 传入页面数据
框架              aipkit · HTTP、启动自检         uikit · HTML 文档和组件
                   ↑ 传入宿主服务                 ↑ 由应用或宿主注册路由
运行与服务        计算和存储实现  │  bus · 事件  fhs · 目录  gateway · 校验  portal · 只读门户
                   ↑ 实现所需的方法集             ↑ 门户只依赖 Catalog 和 Publisher
宿主契约          compute   identity   ipc   knowledge   lifecycle   storage
```
例如，用户提交三行文本，应用去掉重复项并计算摘要。应用决定如何判重，SDK 负责读取请求体和保存最近一次成功结果。如果计算由宿主执行，应用把文本流传给 `compute.Runner`。宿主可以在进程内完成计算，也可以调用其他执行端。两种实现都要在输出成功后才能返回 `nil`。
### 选择依赖和替换实现
| 模块路径和源码版本 | 直接提供的能力 | 调用方负责的工作 |
| --- | --- | --- |
| `agi.local/office-contract` · `f12e5b8` | 六个包的接口、数据类型和授权申请校验函数 | 按需提供实例，定义目标、资源和数据格式 |
| `agi.local/office-v6-proto` · `5ad0170` | 进程内总线、七目录、已安装应用校验、只读门户 | 提供可信目录和公钥，另行安装并启动应用 |
| `agi.local/office-v6-sdk` · `660fd4c` | `aipkit` 和三个示例应用 | 实现业务逻辑，声明写入需求，选择持久化方式 |
| `agi.local/office-v6-uikit` · `0bc4682` | Go 渲染函数、内嵌资源和文本统计示例 | 提供数据、处理请求、保存状态并核实验签结果 |

Go 按方法集判断接口是否匹配。`*bus.Bus` 同时满足 `ipc.Bus` 和 `portal.Publisher`。只发布事件的门户可以依赖后者。若替换总线，还要核对队列容量、取消和重放行为，编译器只能检查方法签名。

`aipkit.Paths.Work` 是目录名，`storage.Volume` 是一组方法。要让应用使用卷，请在创建回调时传入卷或挂载器。SDK 不会根据目录名创建宿主服务，也不会自动签发身份或注册门户。
### 一次请求的生命周期
1. **启动。** `aipkit.New` 检查配置、解析路径、执行自检、调用可选的 `Load`，最后注册路由。任一步失败都不会返回可用的服务实例。
2. **提交。** 浏览器向应用的 `/run` 提交表单，程序可向 `/api/run` 提交 JSON。SDK 检查只读限制、请求大小和输入格式，再等待执行锁。
3. **执行。** 取得锁后检查请求上下文。`Run` 成功且结果可以编码为 JSON 时，服务才替换内存中的结果。执行期间仍可读取上一次成功结果。
4. **查看。** 直接访问应用可提交和下载。门户根据安装记录读取应用页面。门户中的“运行”标签发起 GET，不会触发任务。
5. **停止。** 进程退出后内存结果丢失。需要恢复时，由应用保存业务数据，再由 `Load` 读取。
> **注意**　四个模块的 `go.mod` 均声明 `go 1.25.0`。本书使用独立模块的导入路径。第 5 章给出完整的 `go.mod`。每个 Go 代码块都是一个完整源文件，`package main` 可构建为程序，其他包由调用方传入服务实例。示例中的业务函数名只在示例内定义。
## 第 2 章 · office-contract 六大宿主契约逐包深潜
表中的签名按包内声明书写。跨包使用时需要加上包名，例如 `identity.Right`。`ctx` 携带取消信号和截止时间，调用下一层时继续传递。除非另有说明，先检查 `error`，再使用其余返回值。

六个包共定义 20 个导出接口，直接声明 28 个方法，加上 `Volume` 从 `fs.FS` 继承的 `Open` 共 29 个。第 4 章的 `portal` 另有 2 个导出接口和 3 个方法。

六个包均未声明导出的错误常量或错误变量。下文列出的 `fs.ErrPermission` 等值来自标准库。使用 `errors.Is` 判断包装后的错误。对契约未指定的错误，保留原始原因交给调用方处理。
### 2.1 compute · 同步执行计算任务
导入 `agi.local/office-contract/compute`。源码位于 `compute/compute.go`。

一项任务可能已经写出第一行，随后才发生错误。调用方若直接把输出连到 HTTP 响应，便可能提前发送成功状态。对大小可控的结果，先写入缓冲区，在任务成功后一次性返回。

| 接口 | 方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Runner` | `Run(ctx context.Context, target string, in io.Reader, out io.Writer) error` | 宿主解释目标名 `target`，从 `in` 读取并写入 `out`。执行与输出均成功才返回 `nil`。调用方持有两个流，执行端须接收取消信号 |
```go
package tasks

import (
    "bytes"
    "context"
    "strings"

    "agi.local/office-contract/compute"
)

func Execute(ctx context.Context, r compute.Runner, target, text string) (string, error) {
    in := strings.NewReader(text)
    var out bytes.Buffer
    if err := r.Run(ctx, target, in, &out); err != nil {
        return "", err
    }
    return out.String(), nil
}

func Bind(r compute.Runner, target string) func(context.Context, string) (string, error) {
    return func(ctx context.Context, text string) (string, error) {
        return Execute(ctx, r, target, text)
    }
}
```
1. `r` 和 `target` 由宿主配置。`strings.NewReader` 把字符串转换为可顺序读取的输入流。
2. `out` 的零值可以直接使用。传入 `&out`，执行端调用 `Write` 时会修改同一个缓冲区。
3. `Run` 返回错误时丢弃局部输出。成功后调用 `String` 取出完整文本。二进制结果应按双方约定的格式处理。
4. `Bind` 返回一个保留执行器和目标名的函数。宿主在启动时调用 `run := tasks.Bind(runner, target)`，处理每次请求时再传入本次的 `ctx` 和文本。这样，请求结束不会影响下一次调用的上下文。
> **警告**　中断后缓冲区有内容也不能判定成功。使用固定目标或已授权的目标映射，避免把任意表单值交给执行端。外部写入可能已经发生，重试前先核实执行状态。
### 2.2 identity · 签发身份并检查权限
导入 `agi.local/office-contract/identity`。源码位于 `identity/identity.go`。

申请时具备的权限在执行前可能已被撤销。宿主在派生时限制权限范围，在每次操作和提交前重新核对。独立运行时，可以直接注入服务。受管运行时，系统持有签发器，骨架持有主身份，节点仅取得主体引用。

| 类型或接口 | 声明或方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Subject` | `type Subject string` | 引用已绑定的主体。自行把用户名转为此类型不产生授权 |
| `Right` | `Action string`、`Resource string` | 一项操作和实际资源组成一项权限，二者都要匹配 |
| `Issuer` | `Issue(ctx context.Context, graphID string) (Root, error)` | 按图签发。相同 `graphID` 重复或并发签发共用唯一有效主身份 |
| `Root` | `Subject() Subject` | 取得主身份的主体引用，无错误返回值 |
| `Root` | `Derive(ctx context.Context, nodeID string, rights []Right) (Subject, error)` | 区分节点作用域和调用，保存申请副本。任一项越界返回空主体和 `fs.ErrPermission`。空集无权，子身份不能再派生 |
| `Authorizer` | `Check(ctx context.Context, subject Subject, right Right) error` | 取原授权与当前主、父权限的交集。空、伪造、过期、越界或已撤权的引用返回 `fs.ErrPermission`。后续扩权不追溯 |
| `Credentials` | `Lookup(ctx context.Context, subject Subject, name string) ([]byte, error)` | 按主体和名称读取凭据字节。失败时停止使用返回值，契约未指定缺失凭据的错误值 |
| `Auditor` | `Record(ctx context.Context, subject Subject, right Right, result error) error` | `result` 是受审操作的结果，返回值表示记录操作自身的错误 |
| 包函数 | `ValidateRights(request []Right, allows func(Right) bool) ([]Right, error)` | 逐项调用策略函数。非空申请且策略为 `nil` 或任一项被拒绝时返回 `nil, fs.ErrPermission`。全通过则复制申请。空申请可配空策略 |
```go
package tasks

import (
    "context"
    "errors"

    "agi.local/office-contract/identity"
)

func ReadCredential(ctx context.Context, root identity.Root, auth identity.Authorizer,
    vault identity.Credentials, audit identity.Auditor, node, name string) ([]byte, error) {
    right := identity.Right{Action: "read", Resource: name}
    sub, err := root.Derive(ctx, node, []identity.Right{right})
    if err != nil {
        return nil, err
    }
    var data []byte
    err = auth.Check(ctx, sub, right)
    if err == nil {
        data, err = vault.Lookup(ctx, sub, name)
    }
    if e := errors.Join(err, audit.Record(ctx, sub, right, err)); e != nil {
        return nil, e
    }
    return data, nil
}
```
1. 示例约定 `read` 表示读取，`name` 是宿主确认的资源名。函数在持有 `Root` 的骨架内调用。系统先用 `Issue` 取得该对象。
2. `Derive` 只申请本次读取所需的一项权限。失败时没有可用的子身份，立即返回。
3. `Check` 通过后才调用 `Lookup`。读取和审计使用同一主体、同一资源，审计记录中不包含凭据内容。
4. `Record` 收到权限检查或读取结果。示例用 `errors.Join` 保留两类错误，并选择在审计失败时不返回凭据。
> **注意**　`ValidateRights` 只能检查申请。若操作包括准备和提交，提交前还需对最终资源调用 `Check`。不要把凭据作为 `Run` 结果返回，SDK 会向其他访问者提供最近的结果。
### 2.3 ipc · 调用服务、同步数据和订阅事件
导入 `agi.local/office-contract/ipc`。源码位于 `ipc/ipc.go`。

需要取得处理结果时使用请求和响应。只需通知其他组件时使用事件。前者把处理结果交给调用方，后者允许总线在接收事件后立即返回。传输格式和服务名由调用双方约定。

| 类型或接口 | 声明或方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Handler` | `type Handler func(ctx context.Context, request []byte) ([]byte, error)` | 处理请求字节并返回响应或错误。独立服务可匿名访问，受管入口须在调用前核对来访者权限 |
| `Caller` | `Call(ctx context.Context, service string, request []byte) ([]byte, error)` | 按服务名提交请求并等待响应。失败时检查返回的错误 |
| `Server` | `Serve(ctx context.Context, service string, handle Handler) error` | 注册处理函数，在服务期间阻塞，返回时撤销本次注册 |
| `Syncer` | `Sync(ctx context.Context, source, destination string) error` | 从源同步到目标。受管模式分别检查源端读权限和目标端写权限 |
| `Bus` | `Publish(ctx context.Context, topic string, data []byte) error` | 向主题发布字节，成功只表示总线已接收 |
| `Bus` | `Subscribe(ctx context.Context, topic string, receive func([]byte) error) error` | 订阅指定主题。取消或回调返回错误时结束订阅 |
```go
package tasks

import (
    "bytes"
    "context"

    "agi.local/office-contract/ipc"
)

func Request(ctx context.Context, c ipc.Caller, service string, body []byte) ([]byte, error) {
    reply, err := c.Call(ctx, service, body)
    if err != nil {
        return nil, err
    }
    return bytes.Clone(reply), nil
}

func Receive(ctx context.Context, b ipc.Bus, topic string, dst chan<- []byte) error {
    return b.Subscribe(ctx, topic, func(data []byte) error {
        select {
        case dst <- bytes.Clone(data):
            return nil
        case <-ctx.Done():
            return ctx.Err()
        }
    })
}
```
1. `Request` 调用已注册的服务。只在成功分支复制响应，调用方可保留副本。
2. `Receive` 接收一个只写通道。`Subscribe` 持续等待事件，闭包可以访问外层的 `ctx` 和 `dst`。
3. `bytes.Clone` 使接收方在回调返回后仍可使用数据。通道暂时无法写入时，取消分支可解除等待。
4. 发送成功返回 `nil` 以继续订阅。取消时返回 `ctx.Err()`，外层将订阅结果交给调用方。通道所有者应等订阅退出后再关闭通道。
> **警告**　不要在同一执行流程中先阻塞调用 `Serve`，再调用 `Call`。服务应独立运行并在完成注册后接收请求。发布事件也不能替代服务返回的处理结果。
### 2.4 knowledge · 按空间和键访问条目
导入 `agi.local/office-contract/knowledge`。源码位于 `knowledge/knowledge.go`。

空间限定查找范围，键标识一条记录。已知键时可以直接读取，只有按内容查找才需要检索服务。分开定义接口后，简单的键值存储也能独立使用。

| 接口 | 方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Store` | `Put(ctx context.Context, space, key string, value []byte) error` | 保存字节，允许覆盖和空内容。存储端隔离传入的切片 |
| `Store` | `Get(ctx context.Context, space, key string) ([]byte, error)` | 返回隔离的内容副本。缺少键时返回 `fs.ErrNotExist` |
| `Searcher` | `Search(ctx context.Context, space, query string) ([]string, error)` | 返回当前空间内可见的键。无匹配时返回空结果和 `nil`，未规定顺序和查询语法 |
```go
package tasks

import (
    "context"
    "errors"
    "io/fs"

    "agi.local/office-contract/knowledge"
)

func FindEntries(ctx context.Context, index knowledge.Searcher, store knowledge.Store,
    space, query string) (map[string][]byte, error) {
    keys, err := index.Search(ctx, space, query)
    if err != nil {
        return nil, err
    }
    entries := make(map[string][]byte, len(keys))
    for _, key := range keys {
        value, err := store.Get(ctx, space, key)
        if errors.Is(err, fs.ErrNotExist) {
            continue
        }
        if err != nil {
            return nil, err
        }
        entries[key] = value
    }
    return entries, nil
}
```
1. `Search` 只返回键。两个接口使用同一个 `space`，宿主还要保证检索与读取采用相同的访问范围。
2. `make` 预分配映射。零个匹配项时循环不执行，函数返回空映射。
3. 条目可能在检索后消失。示例跳过已不存在的键，遇到其他错误则停止。要求结果完整的应用可直接返回缺键错误。
4. 读取成功即保存该值。用 `value, ok := entries[key]` 中的 `ok` 区分空内容和缺少键。
> **注意**　`len(value) == 0` 不能判断记录缺失。先读再写也不能防止并发覆盖，`Put` 没有版本条件参数。
### 2.5 lifecycle · 登记、激活和启动应用
导入 `agi.local/office-contract/lifecycle`。源码位于 `lifecycle/lifecycle.go`。

同一应用可以登记多个版本。登记决定能取到的包，激活决定当前版本，启动决定运行状态。因此，`Register` 和 `Activate` 使用版本信息，`Start` 和 `Stop` 只接收应用 ID。

| 类型或接口 | 字段或方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Release` | `AppID string`、`Version string` | 两个字段共同标识版本 |
| `Usage` | `Name string`、`Value float64`、`Unit string` | 指标名称、数值和单位。比较前核对单位 |
| `Builder` | `Pack(ctx context.Context, src fs.FS, dst io.Writer) error` | 从文件系统读取源文件并将包写到输出流。错误时停止后续登记 |
| `Registry` | `Register(ctx context.Context, release Release, src io.Reader) error` | 读取包并登记版本，不自动激活。同版本异内容返回 `fs.ErrExist` |
| `Registry` | `Open(ctx context.Context, release Release) (io.ReadCloser, error)` | 打开已登记的包。成功后由调用方关闭返回的流 |
| `Manager` | `Activate(ctx context.Context, release Release) error` | 切换到指定版本。切换失败保留原版 |
| `Manager` | `Start(ctx context.Context, appID string) error` | 启动应用。已启动时返回成功 |
| `Manager` | `Stop(ctx context.Context, appID string) error` | 停止应用。已停止时返回成功 |
| `Manager` | `Current(ctx context.Context, appID string) (release Release, running bool, err error)` | 同时查询当前版本和运行状态。`err` 非空时先处理错误 |
| `Snapshots` | `Snapshot(ctx context.Context, appID string) (string, error)` | 为指定应用创建快照，返回快照 ID |
| `Snapshots` | `Restore(ctx context.Context, appID, snapshotID string) error` | 用同一应用的快照恢复版本和状态，不撤销外部调用或共享知识变更 |
| `Monitor` | `Usage(ctx context.Context, appID string) ([]Usage, error)` | 查询应用用量，按指标读取结果。未规定采样间隔和指标名称 |
```go
package tasks

import (
    "context"
    "fmt"
    "io"

    "agi.local/office-contract/lifecycle"
)

func Install(ctx context.Context, reg lifecycle.Registry, mgr lifecycle.Manager,
    want lifecycle.Release, pkg io.Reader) error {
    if err := reg.Register(ctx, want, pkg); err != nil {
        return fmt.Errorf("登记版本失败: %w", err)
    }
    if err := mgr.Activate(ctx, want); err != nil {
        return fmt.Errorf("激活版本失败: %w", err)
    }
    if err := mgr.Start(ctx, want.AppID); err != nil {
        return fmt.Errorf("启动应用失败: %w", err)
    }
    got, running, err := mgr.Current(ctx, want.AppID)
    if err != nil {
        return err
    }
    if got != want || !running {
        return fmt.Errorf("当前版本 %v，运行状态 %t", got, running)
    }
    return nil
}
```
1. 调用方传入已准备的包流。`Register` 失败时用 `%w` 保留原因，外层仍可用 `errors.Is(err, fs.ErrExist)` 判断版本冲突。
2. `Activate` 成功后再启动。`Start` 的参数取自 `want.AppID`，不传版本字符串。
3. `Current` 返回三个值。先判断查询是否成功，再同时比较两个版本字段和运行标志。这是查询时刻的状态。
> **警告**　激活失败会保留原版。若激活成功后启动失败，契约没有承诺自动切回旧版。需要恢复时，切换前保存快照 ID 和应用 ID，恢复后再次查询 `Current`。管理接口仅交给有权变更应用的调用方。
### 2.6 storage · 挂载卷并原子写入文件
导入 `agi.local/office-contract/storage`。源码位于 `storage/storage.go`。

挂载名选择可访问的目录，卷内路径标识其中的文件。把两者分开，应用便无需了解宿主磁盘布局。`Volume` 嵌入标准库 `fs.FS`，可直接使用 `fs.ReadFile` 等函数。

| 类型或接口 | 字段或方法签名 | 参数、返回值和限制 |
| --- | --- | --- |
| `Location` | `Mount string`、`Path string` | 挂载名和卷内路径，可分别传给 `Mount` 和 `Open` |
| `Mounter` | `Mount(ctx context.Context, name string) (Volume, error)` | 按逻辑名取得卷。挂载失败时不使用返回值 |
| `Volume` 嵌入 `fs.FS` | `Open(name string) (fs.File, error)` | 打开卷内文件，没有 `ctx` 参数。直接打开成功后由调用方关闭 |
| `Volume` | `WriteAtomic(ctx context.Context, name string, src io.Reader) error` | 成功表示单文件已持久化。提交前失败保留旧版，不关闭 `src`。不能原子提交时返回 `errors.ErrUnsupported` |
| `Index` | `Find(ctx context.Context, query string) ([]Location, error)` | 只返回可见位置。索引结果不能替代打开文件时的权限检查 |
```go
package tasks

import (
    "bytes"
    "context"
    "io/fs"

    "agi.local/office-contract/storage"
)

func Save(ctx context.Context, m storage.Mounter, loc storage.Location, data []byte) error {
    if !fs.ValidPath(loc.Path) || loc.Path == "." {
        return fs.ErrInvalid
    }
    v, err := m.Mount(ctx, loc.Mount)
    if err != nil {
        return err
    }
    return v.WriteAtomic(ctx, loc.Path, bytes.NewReader(data))
}
```
1. `loc.Path` 使用 `reports/latest.json` 这样的相对路径。`fs.ValidPath` 允许表示根目录的 `.`，示例写入普通文件，因此额外排除它。
2. `Mount` 按宿主分配的逻辑名取得卷。卷实现仍须检查路径，在解析链接后确认目标位于挂载范围内。
3. `bytes.NewReader` 提供输入流。函数直接返回写入错误，调用方可以识别不支持原子提交的宿主。
> **警告**　收到 `errors.ErrUnsupported` 后直接截断旧文件会丢失原子写入保证。应把错误返回调用方。多个文件分别写入成功，也不能据此推断它们属于同一事务。
## 第 3 章 · office-v6-sdk 应用开发套件指南
### 3.1 使用 aipkit 创建应用
导入 `agi.local/office-v6-sdk/aipkit`。以下程序统计非空行数。保存为第 5 章中 `line-count/main.go`。输入 `alpha`、空行、`beta` 时，预期结果为 `{"lines":2}`。
```go
package main

import (
    "context"
    "fmt"
    "strings"

    "agi.local/office-v6-sdk/aipkit"
)

func count(ctx context.Context, _ aipkit.Paths, input string) (any, error) {
    n := 0
    for _, line := range strings.Split(input, "\n") {
        if err := ctx.Err(); err != nil {
            return nil, err
        }
        if strings.TrimSpace(line) != "" {
            n++
        }
    }
    if n == 0 {
        return nil, fmt.Errorf("%w，请输入至少一行文本", aipkit.ErrInput)
    }
    return map[string]int{"lines": n}, nil
}

func main() {
    aipkit.Main(aipkit.Config{
        ID: "line-count", Version: "1.0.0", Title: "统计非空行",
        Hint: "空行不计入总数。", Sample: "alpha\n\nbeta", Run: count,
    })
}
```
1. `count` 的参数顺序由 `Config.Run` 定义。示例不访问目录，用 `_` 接收 `Paths`，仍保留该参数。
2. `Split` 按换行符分隔。每次循环先检查取消，再用 `TrimSpace` 排除空行及只含空白字符的行。
3. `n == 0` 时用 `%w` 包装 `ErrInput`。SDK 将整条错误消息交给访问者，消息中只写可公开的输入提示。
4. 返回映射后由 SDK 进行 JSON 编码。若先把 JSON 转成字符串再返回，调用方会收到带引号和转义符的字符串。
5. `Run: count` 传递函数本身。`Main` 处理命令行和监听，收到 POST 请求后才调用 `count`。
6. 接入第 2.1 节的执行器时，在持有 `run` 的作用域内把配置项换为 `Run: func(ctx context.Context, _ aipkit.Paths, text string) (any, error) { return run(ctx, text) }`。外层函数补齐路径参数，并将字符串结果作为 `any` 返回。
### 3.2 配置和服务 API
| 类型 | 字段、常量或变量 | 用途和默认值 |
| --- | --- | --- |
| `Config` | `ID, Version, Title, Hint, Sample string` | 应用 ID、版本、标题、输入提示和预填内容。标题为空时使用 ID，`--version` 对空版本显示 `dev` |
| `Config` | `Root, PublicKey string` | 根目录和工厂公钥文件路径。`--root`、`--pub` 可以覆盖 |
| `Config` | `MaxBody int64`、`Writes bool` | 请求体字节上限，零使用默认值，负值报错。写入 `Work` 或 `KB` 时设置 `Writes: true` |
| `Config` | `Run func(context.Context, Paths, string) (any, error)` | 必填。接收请求上下文、路径和输入。返回值须可编码为 JSON |
| `Config` | `Load func(Paths) (any, error)` | 可选。启动时恢复结果。无数据返回 `nil, nil`。读取或编码错误阻止启动 |
| `Server` | 无导出字段 | 每个实例串行执行任务，共享最近一次成功的 JSON。使用 `New` 构造 |
| `Stamp` | `SHA256 string` | 原始钢印文件的完整 SHA-256 十六进制摘要。签名数据由 `ReadStamp` 填充 |
| 包常量 | `const DefaultMaxBody = 1 << 20` | 1 MiB，包含 JSON 或表单编码开销 |
| 包变量 | `var ErrInput = errors.New("输入无效")` | 可公开的输入错误。使用 `errors.Is` 识别 |

| 源码 | 函数或方法签名 | 返回值、错误和使用条件 |
| --- | --- | --- |
| `serve.go` | `Main(c Config)` | 默认监听 `127.0.0.1:8080`。`--listen` 只接受回环地址。启动错误通过 `log.Fatal` 退出 |
| `server.go` | `New(c Config) (*Server, error)` | 验证配置和自检后恢复结果。已有 HTTP 服务可以直接挂载返回的处理器 |
| `server.go` | `(s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request)` | 写入响应并设置 `no-store` 和 `nosniff`。错误通过 HTTP 状态和正文返回 |
| `serve.go` | `(s *Server) Serve(ctx context.Context, ln net.Listener) error` | 接管监听器。读头、读取和空闲超时分别为 5、15、60 秒。取消后最多等待 10 秒，关闭失败时合并错误 |
| `paths.go` | `Resolve(root, id string) (Paths, error)` | 只解析路径。ID、根目录、环境变量或目录检查失败时返回错误 |
| `jsonl.go` | `ReadJSONL[T any](path string) ([]T, error)` | 按行解码到 `T`。文件不存在返回 `nil, nil`，解码失败返回从 1 开始的行号 |
| `jsonl.go` | `AppendJSONL(path string, item any) error` | 编码新记录，创建父目录，校验并复制旧行，追加一行，同步、关闭临时文件后替换。任一步失败返回错误 |
| `stamp.go` | `ReadStamp(path string) (Stamp, error)` | 读取不超过 8 MiB 的普通文件。压缩空白后须与重新编码的 `factory-stamp/v1` 一致。此步不验签 |
| `stamp.go` | `(s Stamp) Verify(id string, pub ed25519.PublicKey) error` | 用独立取得的 32 字节原始公钥核对公钥标识、签名、应用 ID、出厂信息和六项检查。失败返回具体原因 |

`--version` 在 `New` 前退出。`--check` 在 `New` 成功后要求有钢印指纹，输出指纹后退出。正常服务接收中断或 `SIGTERM` 时开始关闭。自行使用 `Serve` 时由调用方决定监听范围。
### 3.3 解析 Paths 并执行自检
应用 ID 须匹配 `^[a-z0-9][a-z0-9_-]{0,62}$`，通过 `filepath.IsLocal` 检查，且不能使用 `con`、`prn`、`aux`、`nul`、`com1` 至 `com9`、`lpt1` 至 `lpt9`。

| `Paths` 字段 | 默认位置或来源 | 解析规则 |
| --- | --- | --- |
| `Root string` | 显式根目录 → `OFFICE_OS_ROOT` → 从安装运行目录推导 → 当前目录下的 `.office-os` | 使用首个非空值。要求绝对路径，不能使用文件系统根目录 |
| `Bin, Etc string` | `bin/aip-<id>`、`etc/apps/<id>.json` | 安装入口与配置文件，均相对于 `Root` |
| `Sys, Stamp string` | `sys/aips/<id>`、其下的 `factory-stamp.json` | 应用安装目录和钢印文件 |
| `KB, Work string` | `kb/aips/<id>`、`work/aips/<id>` | `AIP_KB_DIR` 可覆盖知识目录。持久业务数据放在 `Work` |
| `Run, Tmp string` | `var/run/aips/<id>`、`tmp/aips/<id>` | 运行目录优先取 `AIP_RUN_DIR`，其次 `DEBUGKIT_STATE_DIR`。仅指定运行目录时才使用 `TMPDIR` 覆盖临时目录 |
| `ReadOnly bool` | `AIP_READ_ONLY` | 空值为假，非空按 `strconv.ParseBool` 解析。非法值导致启动失败 |

1. `Resolve` 检查根和 `Sys`、`Work`、`KB`、`Run`、`Tmp`。目录须在根内，已有路径分量须为目录。安装运行目录形如 `<root>/var/run/aips/<id>` 时，根和 ID 必须一致。
2. 公钥文件优先取 `Config.PublicKey`，其次 `AIP_FACTORY_PUB`，最后为 `<root>/etc/factory.pub`。只有钢印不存在、未显式指定公钥、未识别为安装运行目录且 `Sys` 不存在时，才允许本地未验签启动。
3. `Stamp.Verify` 检查非空的工厂信息和运行编号、RFC 3339 时间、32 字节规格摘要及非空的 `portal-mount.json` 摘要。六项检查须依次为 `W1_spec`、`W3_build`、`W3_review_1_2`、`W3_review_3`、`W4_test_green`、`W5_pilot_verify`，状态均为 `pass`。
4. `New` 的自检还计算当前可执行文件的摘要，与钢印中的 `bin/<id>` 比较。`Stamp.Verify` 单独调用时不检查当前程序。完整安装包由第 4 章的 `gateway.Verify` 校验。
### 3.4 提交输入并读取结果
| 请求 | 参数和成功响应 | 失败条件 |
| --- | --- | --- |
| `GET /`、`GET /healthz` | 根路径返回 303 到 `/input`。健康检查返回 `status`、`app_id`、`verified`、`stamp_sha256` | `verified: false` 表示本地未验签，健康检查不重新校验安装目录 |
| `GET /input`、`GET /run`、`GET /output` | 返回 `aero.html` 渲染的页面。无结果时显示提示 | 页面生成失败返回 500 |
| `POST /run` | 表单类型 `application/x-www-form-urlencoded`，`input` 恰好出现一次。成功返回 303 到 `/run` | 表单解析失败或字段缺失、重复返回 400 |
| `POST /api/run` 或 `POST /run` | `application/json`，如 `{"input":"abc"}`。成功返回 200 和业务 JSON | 未知字段、缺少字符串、`null` 或额外 JSON 值返回 400。媒体类型不支持返回 415 |
| `GET /api/report`、`GET /api/export` | 返回完整 JSON。后者附带下载文件名 `<id>.json` | 首次成功或恢复前返回 404 |
> **注意**　`Writes && ReadOnly` 时服务在读取请求体前返回 403。超过 `MaxBody` 返回 413。`ErrInput` 返回 400，其他执行或编码错误返回 500 并记录日志。预览超过 128 KiB 或缩进后超过 256 KiB 时改用原始 JSON，最多取 128 KiB 并保留完整 UTF-8 字符。
### 3.5 对照 examples 选择数据处理方式
| 示例目录和声明端口 | 从输入到输出 | 修改时注意 |
| --- | --- | --- |
| `examples/readonly-probe` · 18081 | `probe` 返回系统平台和 CPU 数量，按 `sys kb work run tmp` 白名单读取各目录的直接条目数 | 目录不存在时只显示提示。未知名称返回 `ErrInput`，不拼接用户路径 |
| `examples/stateful-ledger` · 18082 | `record` 读取 `ledger.jsonl`，追加 UTC 时间和文本，返回全部记录。`restore` 在启动时读取同一文件 | `Writes: true`，挂载声明中 `read_only: false`。无记录时返回空接口 `nil`，避免把带类型的空切片编码成 `null` |
| `examples/batch-pipeline` · 18083 | `process` 逐行检查取消，去除首尾空白，跳过空行和重复项，保留首次出现的行号并计算 SHA-256 | 输入 `abc\n\nabc\n中文` 时保留第 1、4 行。与巡检示例一样声明只读，退出后不恢复结果 |
> **警告**　`AppendJSONL` 每次重写整个文件，互斥锁只覆盖同一进程内的单次读或写。一个小型账本由一个服务进程维护。直接调用文件函数不会检查 `Paths.ReadOnly`。业务写入成功后即使结果编码失败，文件也不会随内存结果回退。
## 第 4 章 · office-v6-proto 与 office-v6-uikit 服务与展示层接入
### 4.1 bus · 发布进程内事件
导入 `agi.local/office-v6-proto/bus`。`bus/bus.go` 为每个订阅者分配独立队列。先检查全部队列，再复制消息入队，避免一次发布只送达部分队列。

| 类型、函数或方法 | 行为和错误 |
| --- | --- |
| `Bus`、`New(capacity int) *Bus` | 结构体无导出字段。每个订阅者的容量至少为 1。使用构造函数初始化主题表 |
| `(b *Bus) Publish(ctx context.Context, topic string, data []byte) error` | 无订阅者也可成功，不重放。任一队列已满返回 `ErrBusy`，本次全部不入队。取消可返回 `ctx.Err()` |
| `(b *Bus) Count(topic string) int` | 返回该主题当前的订阅数，无订阅返回 0。不能保证下一次发布时订阅仍存在 |
| `(b *Bus) Subscribe(ctx context.Context, topic string, receive func([]byte) error) error` | 在锁外串行调用回调。回调报错或上下文取消时移除订阅并返回相应错误。取消需等待正在执行的回调返回 |
| `ErrInvalid`、`ErrBusy` | 导出错误变量。前者表示空主题或空回调，后者表示订阅队列已满。使用 `errors.Is` 区分 |
```go
package host

import (
    "context"
    "log"

    "agi.local/office-contract/ipc"
    "agi.local/office-v6-proto/bus"
)

func Events() ipc.Bus { return bus.New(64) }

func Watch(ctx context.Context, events ipc.Bus) error {
    return events.Subscribe(ctx, "portal.view", func(data []byte) error {
        log.Print(string(data))
        return nil
    })
}
```
1. `Events` 返回接口类型。编译器在返回语句处检查 `*bus.Bus` 是否满足 `ipc.Bus`。64 是每个订阅者可排队的消息数。
2. 把同一实例传给 `Watch` 和 `portal.New`。`Watch` 会阻塞，宿主应在独立的 goroutine 中调用它并处理返回的错误。
3. 回调写入访问日志后返回 `nil` 继续订阅。若门户和订阅者各自调用 `Events()`，两个实例之间不会传递消息。
> **注意**　`portal.view` 适合记录页面访问。进程退出、订阅尚未建立或队列已满均可能导致观察者收不到消息，不能用事件数确认业务完成次数。
### 4.2 fhs · 打开 OfficeOS 专用目录
导入 `agi.local/office-v6-proto/fhs`。`fhs/root.go` 只接受 `bin`、`etc`、`sys`、`kb`、`work`、`var`、`tmp` 七个一级目录。根目录的父目录应由可信的运维方管理。

| 函数签名 | 参数、返回值和限制 |
| --- | --- |
| `Open(dir string, initialize bool) (*os.Root, error)` | 要求专用绝对路径，拒绝文件系统根、额外一级项及非目录项。`true` 创建缺少的根和一级目录，`false` 仅打开已有布局。成功后由调用方关闭 |
| `Sub(r *os.Root, name string) (*os.Root, error)` | 打开已有子目录。首段须为七目录之一，路径须满足 `fs.ValidPath` 且不含反斜杠或冒号。格式错误返回 `fs.ErrInvalid`。逐段检查目录，拒绝链接别名。返回的子根需单独关闭 |
```go
package host

import (
    "crypto/ed25519"

    "agi.local/office-v6-proto/fhs"
    "agi.local/office-v6-proto/gateway"
)

func Inspect(dir string, pub ed25519.PublicKey, id string) (gateway.App, error) {
    root, err := fhs.Open(dir, false)
    if err != nil {
        return gateway.App{}, err
    }
    defer root.Close()
    pkg, err := fhs.Sub(root, "sys/aips/"+id)
    if err != nil {
        return gateway.App{}, err
    }
    defer pkg.Close()
    return gateway.Verify(pkg, pub, id)
}
```
1. `dir` 指向含七目录的根。检查已有安装时传入 `false`，目录缺失即返回错误。
2. `id` 使用宿主已核对的应用 ID。`Sub` 将打开范围缩小到 `sys/aips/<id>`。两个 `defer` 按相反顺序关闭子根和根。
3. `Verify` 从子根读取 `factory-stamp.json`。若把七目录根直接传入，查找位置就会出错。需要确认应用已登记时使用 `Catalog.Lookup`。
### 4.3 gateway · 校验安装包并查询已登记的应用
导入 `agi.local/office-v6-proto/gateway`。`gateway/verify.go` 校验解包后的文件，`gateway/catalog.go` 把校验结果与安装账本和门户登记信息逐项比较。

| 结构体 | 导出字段 | 含义 |
| --- | --- | --- |
| `Gate` | `Name string`、`Status string` | 出厂检查名称和状态，顺序见第 3 章 |
| `Service` | `Port int`、`Health string`、`Args []string`、`ReadOnly bool` | 服务端口、健康检查路径、启动参数和只读声明。端口范围 1 至 65535 |
| `Pages` | `Input, Run, Output string` | 三个应用路由。各路径以及服务存在时的健康路径须以 `/` 开头、合法且互不重复 |
| `Mount` | `ID, Version, Path string`、`Pages Pages`、`Service *Service` | 应用、版本、挂载入口、页面和可选服务。`Path` 为 `/production/<id>` |
| `App` | 嵌入 `Mount`，另有 `Name, Run, Digest string` | 应用名、工厂运行编号、原始钢印摘要。`App.Run` 与 SDK 的业务回调含义不同 |
| `Catalog`、`List` | `Catalog` 无导出字段。`List` 含 `Items []App`、`Partial bool` | 应用目录及一次查询的结果。`Partial` 为真表示列表不完整 |

| 函数、方法或错误变量 | 参数、返回值和限制 |
| --- | --- |
| `New(root *os.Root, key ed25519.PublicKey) (*Catalog, error)` | 传入七目录根和原始公钥。空根或公钥长度错误返回 `ErrInvalid`。复制公钥，继续使用调用方持有的根 |
| `Verify(r *os.Root, pub ed25519.PublicKey, id string) (App, error)` | 传入单个应用的包目录。返回已校验的应用信息，失败返回文件错误或 `ErrInvalid` 等错误 |
| `(a App) Backend() string` | 已声明服务时返回 `http://127.0.0.1:<port>`，否则返回空字符串。该方法不发起连接 |
| `(c *Catalog) Lookup(id string) (App, error)` | 按 ID 读账本，校验安装包、门户证明和索引，再确认该登记未变。未登记返回 `ErrUnknown` |
| `(c *Catalog) List() (List, error)` | 按 ID 排序。存在孤立文件或单项校验失败时可返回 `Partial: true` 和空错误。最终重读失败或账本变化时返回空列表、`Partial: true` 和 `ErrTransaction` |
| `ErrInvalid`、`ErrUnknown`、`ErrTransaction` | 分别表示证明或参数无效、应用未登记、安装进行中或需要恢复。部分错误包含检查项名称，使用 `errors.Is` 判断 |

#### 校验顺序

1. 读取 `var/lib/installed-aips.json`，上限 16 MiB。缺少账本时按空登记处理。发现 `var/lib/.aip-transaction` 或无法确认其不存在时，暂停查询。
2. 校验 `sys/aips/<id>` 下的钢印及 `aip.json`，每个文件上限 8 MiB。检查 `aip-pkg/v1`、本机 `GOOS/GOARCH`、`bin/` 入口、版本、路由、签名和摘要。
3. 核对文件清单和实际内容。包总大小上限 512 MiB，`files` 至多 9,998 项。除钢印和清单外，只允许 `portal-mount.json` 及 `bin/`、`assets/` 内符合要求的文件。拒绝链接、大小写冲突的文件和名为 `factory.key` 的文件。
4. 比较账本中的 ID、版本、挂载路径和钢印摘要，`portal_url` 必须为空。检查 `etc/portal-mounts.d/<id>/` 下的钢印和挂载证明，以及同级索引 `etc/portal-mounts.d/<id>.json`。
> **警告**　该版网关直接比较原始字节与结构体编码结果。SDK 允许钢印缩进并支持可选的 `mounted_skills`，此版网关的钢印结构没有该字段。SDK 自检通过后仍可能出现 `ErrInvalid`。请核对签发格式和网关版本，保留原始签名文件。
### 4.4 portal · 挂载只读门户
导入 `agi.local/office-v6-proto/portal`。`portal/server.go` 只要求目录能够查询、事件服务能够发布。`portal/page.html` 负责显示数据。

| 接口或函数 | 签名 | 用途 |
| --- | --- | --- |
| `Publisher` | `Publish(context.Context, string, []byte) error` | 按上下文、主题和数据发布事件。发布失败只记录日志 |
| `Catalog` | `List() (gateway.List, error)` | 获取列表和完整性标志。查询错误对应 HTTP 503 |
| `Catalog` | `Lookup(string) (gateway.App, error)` | 输入应用 ID。未知应用返回 404，事务冲突返回 503，其他校验失败返回 403 |
| 包函数 | `New(c Catalog, events Publisher) http.Handler` | 传入可用的目录和发布器。返回 HTTP 处理器，监听和停止由宿主负责 |
```go
package host

import (
    "crypto/ed25519"
    "net/http"
    "os"

    "agi.local/office-v6-proto/gateway"
    "agi.local/office-v6-proto/portal"
)

func Portal(root *os.Root, key ed25519.PublicKey, events portal.Publisher) (http.Handler, error) {
    catalog, err := gateway.New(root, key)
    if err != nil {
        return nil, err
    }
    return portal.New(catalog, events), nil
}
```
1. `root` 由 `fhs.Open` 打开。`gateway.New` 保存根引用。只有在 HTTP 服务停止后才能关闭它。
2. 构造失败时返回错误。成功时把 `*gateway.Catalog` 和第 4.1 节的总线传给 `portal.New`。宿主把处理器交给 `http.Server`。
3. 完整入口见 `cmd/office-v6/main.go`。它默认监听 `127.0.0.1:18609`，订阅 `portal.view`，收到退出信号后最多等待 10 秒。

| GET 请求 | 处理方式 |
| --- | --- |
| `/admin`、`/production` | 显示已校验应用。管理站额外显示工厂运行编号和钢印摘要 |
| `/api/v1/production/mounts` | 返回 `items`、`partial`。每项仅含 `app_id`、`name`、`version`、`mount_path` 和 `portal_mount`，不公开服务参数 |
| `/production/{id}` | 校验后返回 307，跳转到 `/production/apps/{id}/input`。保留非空 `batch` |
| `/production/apps/{id}/{tab}` | `tab` 仅接受 `input`、`run`、`output`。无服务时显示声明，有服务时读取对应签名路由。渲染前发布含 `app_id`、`tab`、`stamp_sha256` 的 `portal.view` |
> **注意**　门户只向回环地址发起 GET，仅转交 `batch`，不转交来访者的请求头或 Cookie。上游须在 5 秒内返回 200，正文不超过 2 MiB，类型为 `text/*` 或 `application/json`。不跟随重定向。HTML 使用 `iframe sandbox srcdoc` 显示，门户禁止表单提交。其他内容以文本显示。
### 4.5 uikit · 渲染输入、运行和输出页面
使用 `ui "agi.local/office-v6-uikit"` 导入根包。`web` 存放内嵌资源，`cmd/aip` 是可执行示例。`aipkit` 默认使用自己的 `aero.html`。需要替换其中一页时，可在外层路由中注册更具体的处理函数。

| 类型 | 字段或取值 | 页面行为 |
| --- | --- | --- |
| `Routes` | `Input, Run, Output string` | 默认 `/input`、`/run`、`/output`。使用自定义前缀时同时配置三项，并在服务端注册对应路由 |
| `Shell` | `Title, Description, AdminURL, PortalURL string`、`Admin bool`、`Routes Routes`、`Apps []PortalCard`、`Quota *QuotaGauge`、`Stamp *StampBadge` | 标题默认“生产总站”，总站默认 `/production`。`Admin` 标记当前站点，无权限检查功能 |
| `PortalCard` | `Name, Href string`、`Current bool` | 显示应用名和链接，标记当前应用。无效链接显示为禁用 |
| `QuotaGauge` | `Label, Unit string`、`Used, Limit int64` | 显示用量。上限不大于零时显示“未设置上限” |
| `Verification`、`StampBadge` | `Verification` 底层类型 `uint8`，`Unverified=0`、`Verified=1`、`Invalid=2`。徽标含 `SHA256 string`、`State Verification` | 验证状态由调用方提供。已取得 `App.Digest` 时直接填入 `SHA256` |
| `Field` | `Name, Label, Hint, Value, Placeholder string`、`Multiline, Required bool`、`MaxLength int` | 字段名、标签、说明、当前值和占位文本。多行使用 `textarea`。长度为正才输出 `maxlength` |
| `InputPage` | 嵌入 `Shell`，含 `Fields []Field`、`Action, Submit, Error string` | 表单默认 POST 到 `Routes.Run`。`Submit` 指定按钮文字，`Error` 用于显示输入错误 |
| `StepState`、`Step` | `StepState` 底层类型 `string`，`Waiting="waiting"`、`Running="running"`、`Done="done"`、`Failed="failed"`。步骤含 `Name string`、`State StepState` | 按切片顺序显示步骤名称和状态 |
| `RunPage` | 嵌入 `Shell`，含 `Status string`、`Progress int`、`Steps []Step`、`Ready bool` | 进度显示范围 0 至 100。`Ready` 决定显示“查看输出”或“刷新状态” |
| `OutputPage` | 嵌入 `Shell`，含 `Result, DownloadURL string` | 结果按纯文本显示。传入合法的站内下载地址后显示下载链接 |

| `uikit.go` 函数或方法签名 | 返回值和限制 |
| --- | --- |
| `NewStampBadge(raw []byte, state Verification) StampBadge` | 对含签名的原始钢印字节计算摘要。空输入返回零值。不会执行验签 |
| `(s StampBadge) Fingerprint() string` | 64 位十六进制摘要返回前 16 位小写字符，格式错误返回空串 |
| `(s StampBadge) Status() string` | 依次判断未提供钢印、摘要格式错误和验证状态。未知状态显示“未验证” |
| `(s StepState) Label() string` | 返回“运行中”“已完成”“失败”或默认的“等待中” |
| `RenderShell(w io.Writer, s Shell) error` | 写入完整站点页面，无应用和其他内容时可显示空列表 |
| `RenderInputPage(w io.Writer, p InputPage) error` | 写入完整输入页，包含表单和重置按钮 |
| `RenderRunPage(w io.Writer, p RunPage) error` | 写入完整运行页。由应用提供进度数据 |
| `RenderOutputPage(w io.Writer, p OutputPage) error` | 写入完整输出页。结果为空时显示“暂无输出结果” |
| `RenderStyles(w io.Writer) error` | 向页面头部写入内嵌的 `style` 元素。自行组合组件时调用一次 |
| `RenderPortalCard(w io.Writer, c PortalCard) error` | 写入单个应用入口 |
| `RenderQuotaGauge(w io.Writer, q QuotaGauge) error` | 写入用量组件 |
| `RenderStampBadge(w io.Writer, s StampBadge) error` | 写入钢印指纹和状态。所有 `Render` 函数都返回模板执行或写入错误 |
```go
package pages

import (
    "bytes"
    "net/http"

    "agi.local/office-v6-sdk/aipkit"
    ui "agi.local/office-v6-uikit"
)

func WithInput(app *aipkit.Server) http.Handler {
    mux := http.NewServeMux()
    mux.Handle("/", app)
    mux.HandleFunc("GET /input", func(w http.ResponseWriter, r *http.Request) {
        page := ui.InputPage{
            Shell: ui.Shell{Title: "统计非空行"},
            Fields: []ui.Field{{Name: "input", Label: "待统计文本", Multiline: true, Required: true}},
        }
        var body bytes.Buffer
        if err := ui.RenderInputPage(&body, page); err != nil {
            http.Error(w, "页面加载失败", 500)
            return
        }
        w.Header().Set("Content-Type", "text/html; charset=utf-8")
        w.Header().Set("Cache-Control", "no-store")
        w.Write(body.Bytes())
    })
    return mux
}
```
1. `app` 来自 `aipkit.New`。外层 `ServeMux` 只替换 `GET /input`，其余请求仍交给 SDK。把返回值用作 HTTP 服务的 `Handler`。
2. `Name: "input"` 与 SDK 表单字段一致。省略 `Action` 后，表单提交到 `/run`。此例适用于第 3 章的只读计算，写入型应用还需在自定义页面显示只读状态。
3. 先向 `bytes.Buffer` 渲染，失败时仍可发送 500。成功后再设置响应头和写入正文，避免只发送半个页面。

`web/layout.html` 组合导航、卡片和页脚，依次载入 `production.css` 和 `aip.css`。`favicon.svg` 以内嵌图标提供。`pages.html` 定义三页控件。`aip.js` 在剪贴板可用时显示复制按钮，复制失败时聚焦结果并提示手动复制。
> **注意**　链接和表单地址应以单个 `/` 开头，不能包含反斜杠、控制字符或外部主机。显式传入无效的 `Action` 会禁用提交按钮。只读门户的标签路径不接受 POST。

在 `office-v6-uikit` 根目录执行 `go run ./cmd/aip -addr 127.0.0.1:18084` 可查看独立示例。该示例提交字段 `text`，把 CRLF 转为 LF，按 Unicode 码点统计，最多 10,000 个字符。`aip-counts` 会话 Cookie 只保存三个计数。`/result.txt` 提供下载。`-stamp` 仅显示指纹和“未验证”。
## 第 5 章 · 端到端串联实战与常见错误排查手册（Troubleshooting）
### 5.1 配置本地模块并构建应用
将应用目录 `line-count` 与四个源码仓库放在同一父目录下。把第 3.1 节完整程序保存为 `main.go`。以下 `go.mod` 同时适用于本书各示例。只使用 SDK 时可保留对应的一组 `require` 和 `replace`。
```go.mod
module example.com/line-count
go 1.25.0
require (
    agi.local/office-contract v0.0.0
    agi.local/office-v6-sdk v0.0.0
    agi.local/office-v6-proto v0.0.0
    agi.local/office-v6-uikit v0.0.0
)

replace agi.local/office-contract => ../office-contract
replace agi.local/office-v6-sdk => ../office-v6-sdk
replace agi.local/office-v6-proto => ../office-v6-proto
replace agi.local/office-v6-uikit => ../office-v6-uikit
```
`require` 声明依赖，`v0.0.0` 在此作为本地开发版本。`replace` 右侧相对于当前 `go.mod`，指向包含目标 `go.mod` 的模块根目录。多个示例放在同一模块时，按包名分别放入 `tasks/`、`host/`、`pages/`，每个代码块单独保存为一个 Go 文件。

在 `line-count` 目录中执行以下 PowerShell 命令。使用未占用的本机端口，源码运行时使用第 3.3 节所述本地开发配置。
```powershell
go version
go build -o line-count.exe .
.\line-count.exe --listen=127.0.0.1:18085
```
### 5.2 提交文本并核对输出
打开 `http://127.0.0.1:18085/input`，保留预填内容，选择**开始运行**。在运行页选择**查看输出**，再选择**下载 JSON**。也可在另一个 PowerShell 窗口直接调用接口。
```powershell
$base = 'http://127.0.0.1:18085'
Invoke-RestMethod -Uri "$base/healthz"
Invoke-RestMethod -Uri "$base/api/run" -Method Post -ContentType 'application/json' -Body '{"input":"alpha\n\nbeta"}'
Invoke-RestMethod -Uri "$base/api/report"
Invoke-WebRequest -Uri "$base/api/export" -OutFile .\line-count.json
Get-Content -Encoding UTF8 .\line-count.json
```
预期 `app_id` 为 `line-count`，下载内容为 `{"lines":2}`。再提交只含空白的文本时，预期返回 400。其间无其他成功请求时，`/api/report` 仍返回上次的两行统计。按 Ctrl+C 退出。该应用没有配置 `Load`，重新启动后首次运行前查询结果会返回 404。
### 5.3 核对已安装应用的门户入口
`examples/batch-pipeline/portal-mount.json` 提供工厂输入示例。以下为统计应用对应的声明，端口与第 5.1 节一致。
```json
{
  "app_id": "line-count", "name": "统计非空行", "version": "1.0.0",
  "portal_mount": {"input": "/input", "run": "/run", "output": "/output"},
  "service": {"port": 18085, "health_path": "/healthz", "args": [], "read_only": true}
}
```
1. 上述文件描述应用配置。工厂签发并由安装器登记后，包内挂载证明还包含 `mount_path`。直接运行源码或复制 JSON 文件不会产生有效登记。
2. 在 PowerShell 中，将 `$root`、`$pub` 和 `$exe` 分别设为专用根、可信公钥文件和已安装入口程序的绝对路径。执行 `& $exe --root "$root" --pub "$pub" --check`。记录输出的钢印摘要。另行启动已安装服务时，`--listen` 端口应与声明一致。
3. 在 `office-v6-proto` 下，用现有专用根和可信公钥执行 `go run ./cmd/office-v6 -root "$root" -pub "$pub" -check`。检查 `items` 中的 ID、版本和 `stamp_sha256`，确认 `partial` 为假。该命令不启动应用。
4. 去掉 `-check` 启动门户。访问 `http://127.0.0.1:18609/production/line-count`，确认跳转到 `/production/apps/line-count/input`。从应用直连地址提交后，在门户的输出页核对统计结果。`batch` 只用于传递查询参数，SDK 的结果仍由整个实例共享。
### 5.4 根据错误现象排查问题
| 现象 | 原因 | 处理方法 |
| --- | --- | --- |
| `go.mod requires go >= 1.25.0` | 当前工具链版本低 | 用 `go version` 核对当前终端使用的 Go 版本，选择 1.25.0 或更高版本 |
| `no required module provides package` | 缺少依赖或导入路径与模块名不一致 | 对照目标 `go.mod` 的 `module` 行补全 `require`。导入 SDK 时加 `/aipkit`，导入 UI 时使用模块根 |
| `replacement directory ... does not exist` | `replace` 相对路径或目录层级错误 | 从应用 `go.mod` 所在目录解析右侧路径。`go env GOWORK` 可查看实际工作区配置 |
| `does not implement` 或 `cannot use` | 方法参数、返回类型或接收者不匹配 | 对照第 2 章逐项检查。使用 `bus.New` 返回的指针。`Volume.Open` 只有文件名参数 |
| `请检查 Run 和 MaxBody 参数` | 未设置业务回调或上限为负 | 传递函数值，使用零值恢复默认上限 |
| `OfficeOS 根目录与 AIP_RUN_DIR 不一致` | 启动配置的根或应用 ID 与安装运行目录不一致 | 对照 `--root`、`OFFICE_OS_ROOT`、`AIP_RUN_DIR` 和 `DEBUGKIT_STATE_DIR` 核对真实安装路径 |
| `unexpected root entry` | 专用根含多余的一级项或同名文件 | 指向已有的七目录根，保留原目录内容。`-init` 只用于初始化专用根 |
| `工厂公钥不匹配` 或程序摘要不一致 | 公钥不是对应的原始 32 字节，或运行程序与签发版本不同 | 核实公钥来源、钢印和已安装入口。不要用重新编译的程序替代签发制品 |
| POST 返回 400 或 415 | 字段名、编码或提交路径不匹配 | JSON 使用 `{"input":"abc"}`。表单向应用 `/run` 提交一个 `input` 字段 |
| POST 返回 403 或 413 | 写入型应用以只读方式运行，或编码后的请求体过大 | 核对写入授权和 `Writes` 配置。按实际编码字节数分批提交 |
| POST 返回 500，下载仍为旧结果 | 回调失败或返回值无法编码 | 查应用日志，核对返回类型和已发生的写入，再决定是否重试 |
| `JSONL 第 N 行无效` | 旧文件中存在损坏的 JSON 行 | 保留原件，按行核对并从有效记录恢复。缺少末尾换行本身不会导致此错误 |
| `subscriber queue full` | 至少一个订阅者积压 | 检查阻塞回调，缩短处理时间。确认事件仍有时效后再重试发布 |
| 列表为 200 但 `partial: true` | 孤立文件、单项证明不一致或目录不可读 | 使用 `Lookup` 定位具体登记，核对安装包、挂载证明、索引和账本。不能凭空列表断定没有安装应用 |
| 门户返回 404、403 或 503 | 路由或 ID 未登记、校验失败、安装事务进行中或账本读取失败 | 检查标签名和 `-check` 输出。保留事务标记，通过安装器核对恢复记录 |
| 门户返回 502 | 上游未启动、端口不符、超时、重定向、类型或大小超限 | 直连声明的三个 GET 路由，核对 200、响应类型和正文大小。仅检查 `/healthz` 不足以确认页面可读 |
| 门户能看页面但无法提交，或显示空统计 | 只读门户不代理 POST，不转交用户 Cookie | 直连应用提交和下载。依赖 Cookie 的 `cmd/aip` 统计结果只在原浏览器会话中可见 |
### 相关文档
[开发站总览](00-README-开发站总览.md) · [DebugKit](02-DebugKit内核与探针开发手册.md) · [AIP Boot](03-AIP-Boot框架开发者手册.md) · [快速上手](04-快速上手-5分钟搭建第一个AIP.md) · [提示词](05-提示词架构与编写方法论.md) · [前端实时框架](06-AIP前端实时框架架构边界.md)

## 第 6 章 · aip-inspect/v1 自省清单与大屏透明注册契约

AIP 注册时须提供 `aip-inspect/v1` 自省清单。开发站根据同一份清单展示流水线、子图、工位提示词和技能包。打开[流水线图谱](#pipeline)，默认显示政令 AIP（`zhengling-aip`）。

### 注册 AIP

1. 将 AIP 目录放在 AIP Boot 仓库的 `aipboot/examples/` 下。目录中须包含 `aip.yaml`、引用的工作流和工位文件。
2. 在 AIP Boot 仓库根目录执行以下命令，将自省清单保存在 AIP 目录中。将 `<id>` 替换为实际的目录名。

```sh
aipboot inspect aipboot/examples/<id> --out aipboot/examples/<id>/inspect.json
```

3. 在 OfficeOS 仓库根目录执行 `python -X utf8 dev-portal/sync.py`。同步脚本自动发现 `aipboot/examples/*/inspect.json`，校验摘要和原文，按清单中的 `id` 合并并发布。新增 AIP 无需修改前端代码。修改配置、提示词或技能包后，请重新导出并同步。

开发站在同步成功后显示新版本。导出的 `content` 会在公网完整展示。发布前请确认文件可公开阅读。

### 自省清单

单个 AIP 的清单为 UTF-8 JSON 对象。顶层字段如下。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `schema_version` | string | 固定为 `aip-inspect/v1` |
| `id` | string | AIP 的唯一标识，与 `revision.GraphID` 一致 |
| `version` | string | AIP 版本。未指定时为空字符串 |
| `entry` | string | 入口阶段 ID |
| `manifest_sha256` | string | 排除该字段后对规范化 JSON 计算的 SHA-256，使用 64 位十六进制字符串 |
| `revision` | object | 与 `aipboot graph` 一致的完整图结构，包含 `GraphID`、`Root`、`Graphs` 和 `Bindings` |
| `stations` | array | 主图和子图的工位信息，包含提示词全文和关联技能包路径 |
| `skills` | array | 全局和工位技能包的完整列表。没有技能包时为 `[]` |

### 获取流水线和工位文件

- [inspects.json](https://dev.cnalzsy.top/inspects.json) 以 AIP ID 为键，值为上述自省清单。选择 AIP 后，页面从 `revision.Root` 开始遍历 `revision.Graphs`，遇到子图时按节点的 `Target` 继续展开。
- [graphs.json](https://dev.cnalzsy.top/graphs.json) 保留原有接口。同一 ID 对应的值等于清单中的 `revision`，已有图谱客户端可继续使用。
- 点击工位后，页面读取 `stations[].prompts`，并按 `skill_paths` 与 `skills[].path` 关联技能包。点击**全部技能包**可查看未被当前工位引用的技能包。

例如，政令 AIP 的 `decree` 工位关联 `commercial-contract-drafting` 和 `strategy`。点击**原文**可查看文件全文。点击**复制原文**可复制 `content`，与当前阅读模式无关。文件信息显示相对路径、字节数和 SHA-256 的前 12 位。完整摘要见清单。
