# AIP Boot 后端流水线框架参考手册（v0.8）

AIP Boot 从 `aip.yaml` 加载流水线，将工位、子流程和返工条件编译为 DebugKit `Revision`。应用提供工位指令和执行器。每次运行接收一份任务书，返回末端输出或错误。

AIP Boot v0.8 对应源码提交 `d84c142`。使用 `inspect` 导出 `aip-inspect/v1` 自省清单。Go 包路径为 `agi.local/debugkit/aipboot`。首次使用请参阅[实战上手教程](04-快速上手-5分钟搭建第一个AIP.md)。

| 使用场景 | 参考章节 |
| --- | --- |
| 查询配置项和错误信息 | [配置文件](#配置文件) · [阶段配置](#阶段配置) · [路由校验](#路由校验) |
| 配置并行任务或复用子流程 | [执行模式](#执行模式) · [跨文件调用](#跨文件调用) |
| 确认传给下游的内容 | [生命周期](#生命周期) · [裁决格式](#裁决格式) |
| 运行命令并分析日志 | [命令行工具](#命令行工具) · [日志和退出码](#日志和退出码) |
| 追踪一次运行 | [编译和安装](#编译和安装) · [产物隔离](#产物隔离) · [取消和超时](#取消和超时) · [结果和失败现场](#结果和失败现场) |
| 在 Go 中接入执行器 | [Go 接口](#go-接口) · [自定义生命周期](#自定义生命周期) |

## 配置文件

`LoadSpec(dir)` 将应用目录转换为绝对路径。仅在 `aip.yaml` 不存在时读取 `aip.json`。主文件存在但内容错误时，加载器直接返回错误。文件名不决定语法。去掉首尾空白后以 `{` 开头的内容按 JSON 对象解码，其余内容先由 `parseYAML` 转换为 JSON。

```yaml
id: review
version: "0.8"
entry: draft
stages:
  - id: draft
    station: stations/draft
    report: draft.md
    keep_artifacts: true
    next: qa
  - id: qa
    station: stations/qa
    report: decision.json
    on_pass: done
    on_rework: draft
    max_rework: 1
```

在应用目录下分别创建 `stations/draft/AGENTS.md` 和 `stations/qa/AGENTS.md`。本例中，`qa` 通过时返回 `decision.json` 的内容。第一次退回时，`draft` 收到整份裁决，第二次退回时运行失败。

### 根配置

每个独立文件对应一个 `PipelineSpec`。下表中的错误信息保留源码格式符，`%s` 表示字符串，`%q` 表示带引号的值。加载器遇到错误即返回，多个条件同时不满足时只显示先触发的一项。各表按预期类型填写，JSON 的 `null` 解码到非指针标量时会保留原值，首次赋值时通常为 Go 零值。

| 名称 | 类型 | 必填或默认值 | 取值和校验规则 | 错误信息 |
| --- | --- | --- | --- | --- |
| `id` | string | 文件必填 | 去掉首尾空白后须非空。主文件原值作为 `GraphID`。内联 `subgraph` 不单独检查此项 | `pipeline id required` |
| `version` | string | `""` | 任意字符串。自省清单的 `version` 使用此值，不选择引擎版本，也不写入图 ID | 类型不匹配时返回 JSON 解码错误 |
| `entry` | string | 是 | 必须精确匹配本层阶段 ID。内联子图也须指定 | `invalid entry %q` |
| `stages` | StageSpec[] | 是 | 至少包含入口阶段。按数组顺序分配子图编号，执行顺序由路由决定 | 缺失或为空时返回 `invalid entry %q`，重复项见下表 |

### YAML 语法

- 使用空格缩进。同一层对齐，子项缩进大于父项。支持映射、`-` 序列和 `- id: draft` 简写。行首或空格后的 `#` 在引号外开始注释。
- 单引号内用 `''` 表示一个单引号。双引号字符串、以 `[` 开头的行内数组和小写 `true`、`false` 按 JSON 解析。能由 `strconv.Atoi` 解析的值按整数处理。其余标量按字符串处理。纯数字 ID 和版本请加引号。
- 使用缩进映射编写对象。行内 `{id: a}`、块文本、锚点、别名和多文档分隔符没有通用 YAML 语义。`report:` 后不写值会要求下一层内容。要省略字段，请删除该行。
- `json.Decoder.DisallowUnknownFields` 拒绝未知字段。字段匹配遵循 Go JSON 解码规则，建议使用下表拼写。YAML 映射检查同名键，直接输入的 JSON 配置未启用裁决专用的重复键检查。

| 错误信息 | 触发条件 |
| --- | --- |
| `invalid YAML: %s` | 引号未闭合或含制表符 |
| `invalid YAML key: %s` | 键为空、重复、缺少冒号或同层混用序列和映射 |
| `missing value: %s` | 空值后没有缩进子项 |
| `invalid YAML nesting` | 没有可解析的行，或 `block` 递归深度超过 128，根从 0 开始 |
| `unexpected indentation: %s` | 根块结束后仍有未消费的行 |
| `json: unknown field "…"`、`json: cannot unmarshal …` | 字段未定义或类型错误。非法 JSON 标量也会返回解码器错误 |
| `unexpected trailing data` | 读完第一个对象后再次解码未得到 EOF |

## 阶段配置

`stages[]` 和 `branches[]` 使用同一类型 `StageSpec`。下表列出全部 16 个外部字段。`resolvedStation` 是内部路径，不接受配置。

| 名称 | 类型 | 必填或默认值 | 取值和校验规则 | 错误信息或处理方式 |
| --- | --- | --- | --- | --- |
| `id` | string | 是 | 非空、非全空白、同层唯一。不能是 `done`，不能以 `$` 开头 | `invalid or duplicate stage %q` |
| `mode` | string | `""`，按 `single` 执行 | `single`、`parallel`、`fanout`、`subgraph`。配置 `use` 后按子图处理 | `%s: unknown mode %q` |
| `use` | string | `""` | 从当前文件引用独立流程。与内联子图、工位和非空分支互斥 | `%s: invalid use %q`，路径错误见[跨文件调用](#跨文件调用) |
| `station` | string | 工位必填 | `single`、`fanout` 使用本地相对目录。目录下的 `AGENTS.md` 必须为普通文件 | `%s: invalid station or report`、系统路径错误或 `%s: expected file` |
| `lifecycle` | string | 工位默认 `report_signoff` | 也可填 `direct` 或 Go 注册的名称。容器阶段须留空 | `%s: lifecycle requires a station`、`%s: unknown lifecycle %q` |
| `report` | string | `""` | `report_signoff` 必填。`direct` 有返工且未启用 Judge 时必填。路径限制见下文 | `%s: invalid report %q`、`%s: invalid station or report` |
| `timeout` | string | `""`，不增加时限 | 非空时须为 `time.ParseDuration` 可解析的正时长，如 `750ms`、`1m30s`。容器只校验格式 | `%s: invalid timeout` |
| `judge` | bool | `false` | 在签核或带返工的 `direct` 中启用外部裁决。须提供 Judge 实例 | `%s: judge required` |
| `keep_artifacts` | bool | `false` | 通过后归档。工位 ID 必须是本地单个路径分量且不为 `.`。声明的报告必须归档 | `invalid artifact stage %q`、`missing archived report %q` |
| `self_review` | bool | `false` | 接受布尔值。两个内置生命周期均不读取该开关 | `report_signoff` 仍自审，`direct` 仍跳过。类型错误由解码器返回 |
| `next` | string | `""` | 正向目标为本层 ID 或 `done`。与 `on_pass` 互斥 | `%s: inconsistent routing`、`%s: unknown target %q` |
| `on_pass` | string | `""` | `next` 为空时采用。两者均为空时输出到本图边界 | 同 `next` |
| `on_rework` | string | `""` | 本层可形成回路的阶段 ID。与正数 `max_rework` 成对出现 | 见[路由校验](#路由校验) |
| `max_rework` | int | `0` | 非负。正数表示允许回退的次数，不含首次执行 | `%s: inconsistent routing`。`fanout` 另有限制 |
| `subgraph` | PipelineSpec | 默认 nil | `mode: subgraph` 且不使用 `use` 时必填。递归验证入口和阶段 | `%s: missing branches or subgraph` |
| `branches` | StageSpec[] | 默认 nil | `mode: parallel` 时至少一个分支。分支顶层必须直接汇合 | `%s: missing branches or subgraph`、`%s: branch must return to join` |

### 路径限制

`station` 和非空 `report` 通过 `filepath.IsLocal` 检查。`cleanReport` 用 `filepath.Clean` 规范化路径。报告路径相对于工位工作目录，不能为 `.`，首个分量不能是 `task.md` 或 `.aipboot`。启用归档时还排除根下的 `.git`。例如，`out/../task.md` 会被拒绝，`out/task.md` 可以使用。

框架先创建报告的父目录。签核前检查工作目录以下的各级父目录，读取时用 `Lstat` 检查普通文件。父目录越界、父目录为符号链接、报告为符号链接或目录时，可分别看到 `report outside workspace %q`、`invalid report directory %q`、`expected regular report %q`。未进入报告流程的 `direct` 不执行这套签核检查。

## 执行模式

| 模式 | 配置和执行方式 | 下游输入 |
| --- | --- | --- |
| `single` | 一个工位处理一次输入，生命周期决定执行器调用次数 | 任务书、报告或自定义输出 |
| `parallel` | 编译期声明分支。每个分支接收相同输入，`$join` 等待本轮成员 | 单个引用保留原始字节，多个引用按成员顺序汇总为 JSON 字符串数组 |
| `fanout` | 运行时根据输入项数并发调用同一工位，不生成固定分支节点 | 始终为按任务顺序排列的 JSON 字符串数组，包括只有一项时 |
| `subgraph` | 调用内联流程或 `use` 指向的独立文件。输入进入子图入口 | 子图正常输出沿父阶段正向路由继续。熔断通过 `trip` 向上传递 |

容器阶段指 `parallel` 和 `subgraph`。容器本身不调用工位，不会将 `station`、`report`、`judge`、`self_review`、`keep_artifacts`、`timeout` 传给子工位。除明确的互斥校验外，加载器不会拒绝所有多余字段。例如，仅填写 `branches` 不会自动选择 `parallel`，仅填写内联 `subgraph` 也不会自动切换模式。请显式填写 `mode`。

### 并行分支

下面的 `review` 是一个阶段。`style` 直接返回，`facts` 在内联子图中顺序执行两个工位。分支需要多步处理或内部返工时，将路由写入子图内部。

```yaml
id: parallel-review
entry: review
stages:
  - id: review
    mode: parallel
    branches:
      - id: style
        station: stations/style
        report: style.md
      - id: facts
        mode: subgraph
        subgraph:
          entry: extract
          stages:
            - id: extract
              station: stations/extract
              report: claims.md
              next: verify
            - id: verify
              station: stations/verify
              report: facts.md
    next: edit
  - id: edit
    station: stations/edit
    report: final.md
```

### 动态分发

`fanout` 先尝试解码 JSON 数组，再尝试解码包含 `tasks` 数组的对象。下面两种输入均生成两个工作目录。

```json
["编写接口说明",{"file":"main.go","language":"Go"}]
```

```json
{"tasks":["编写接口说明",{"file":"main.go","language":"Go"}]}
```

1. 字符串去掉 JSON 引号并解码转义。对象、数字、数组和布尔值保留 JSON 字节。单项 `null` 解码到字符串时得到空任务。框架不检查每项的业务格式。
2. 每项启动一个 goroutine，共享阶段上下文。没有 YAML 并发上限。启动期间发现取消时，先等待已启动任务结束。单项业务出错不会主动取消其他项。
3. 全部返回后按输入下标检查错误。首个错误为 `task %d: …`，下标从 0 开始。归档前缀从 `branch-0001-` 开始。全部成功后才汇总输出和文件引用。

无法解码时返回 `stage=%s parse upstream task report: …`。空数组、`null`、缺少 `tasks` 或值为空时返回 `empty task list`。业务报告即使是 JSON 对象，也会作为字符串进入汇总数组。下游如需访问对象字段，应先解析数组，再解析各项。

## 跨文件调用

`use` 将独立文件展开为嵌套流程。调用方保留自己的阶段 ID 和后继。被调用文件定义本层 `id`、`entry`、`stages`。例如，调用方写 `use: workflows/build.yaml`，该文件中的 `use: prepare.yaml` 指向 `workflows/prepare.yaml`。

1. `resolveUses` 以当前文件解析符号链接后的目录为基准。`use` 拒绝绝对路径和带卷名的路径，允许相对路径中的 `..`。按指定文件名读取，不补扩展名。
2. `mode` 只能省略、留空或设为 `subgraph`。`station` 必须为空，`subgraph` 必须为 nil，`branches` 长度必须为 0。加载成功后写入 `Mode` 和 `Subgraph`。
3. 加载器递归处理引用文件、内联子图和分支。内联内容沿用所属文件目录。每条活动调用链按 `EvalSymlinks` 后的真实路径检测回环。不同分支可以调用同一文件。YAML 的深度限制与跨文件检测相互独立。
4. 对本地 `station`，先检查当前文件旁的目录。路径存在就固定使用，缺少 `AGENTS.md` 时直接报错。只有本地路径不存在才回退到应用根目录，不逐级搜索调用方。其他访问错误直接返回。
5. 子文件错误逐层包装为 `%s use %s: …`。循环示例为 `build use workflows/build.yaml: again use ../aip.yaml: use cycle: /app/aip.yaml -> /app/workflows/build.yaml -> /app/aip.yaml`。

## 路由校验

正向边使用 `next` 或 `on_pass`。返工边仅在工位返回 `Rework: true` 且没有执行错误时生效。`on_pass` 本身不会启用 JSON 裁决。

| 错误信息 | 触发条件和处理方法 |
| --- | --- |
| `%s: inconsistent routing` | 同时填写两个正向目标，计数为负，或 `on_rework` 与正数 `max_rework` 未成对配置 |
| `%s: unknown target %q` | 目标不在本层。`done` 只用于正常结束，禁止 `on_rework: done` |
| `%s: cycle requires on_rework` | 从任一阶段沿正向边重复到达同一阶段。将回边改为显式返工边 |
| `%s: on_rework does not form a loop` | 从返工目标沿正向边走到结束仍未回到裁决工位。允许直接指向自身 |
| `%s: direct on_rework requires report or judge` | `direct` 配置返工时，至少指定 `report` 或启用 `judge` |
| `%s: fanout does not support on_rework or max_rework` | `fanout` 上存在返工目标或非零计数。可在汇总后的单独工位裁决 |
| `%s: branch must return to join` | 直接分支填写了 `next`、`on_pass` 或 `on_rework`，包括显式 `done`。将汇合后的目标写到 `parallel` 阶段 |
| `%s: place feedback inside subgraph` | 编译时发现返工边从容器发出。允许普通工位退回容器，例如 `check → build` |
| `%s: unsupported rework` | 运行时生命周期要求返工，但没有返工边或当前工位使用 `fanout` |

## 生命周期

每次进入普通工位或启动一个 `fanout` 分支时，框架创建工作目录，写入 `task.md`，构造 `AgentRequest`，再调用生命周期函数。下表中“发布”指调用 `ReportPublisher.PublishReport`。CLI 将报告复制到 `report-*/`。下游输入由 `StageOutcome.Output` 决定，与报告副本分开处理。

### direct 行为真值表

`direct` 只调用一次业务执行器，跳过自审。执行器返回错误时立即失败。表中“有返工”均要求有效的 `on_rework` 和 `max_rework`。

| 返工 | report | judge | 执行器成功后的条件 | 输出和路由 | 发布 |
| --- | --- | --- | --- | --- | --- |
| 无 | 无 | 任意 | 不读取报告，不调用 Judge | 原任务书 → 正向 | 否 |
| 无 | 有 | 任意 | 文件缺失、空白、任意内容均不参与裁决 | 原任务书 → 正向，归档限制见下文 | 否 |
| 有 | 无 | false | 配置无效 | 加载失败 | 否 |
| 有 | 无 | true | Judge 读取原任务书并通过 | 原任务书 → 正向 | 否 |
| 有 | 无 | true | Judge 驳回 | `Reason` 字节 → 返工 | 否 |
| 有 | 有 | 任意 | 文件缺失或仅含空白 | `retries exhausted`，不补写 | 否 |
| 有 | 有 | false | JSON 损坏、`pass` 缺失、重复或类型错误 | `invalid routing report`，立即失败 | 否 |
| 有 | 有 | false | `pass: false` | 整份报告 → 返工 | 否 |
| 有 | 有 | false | `pass: true` | 整份报告 → 正向 | 是 |
| 有 | 有 | true | Judge 读取非空报告并通过，忽略报告内的 `pass` | 整份报告 → 正向 | 是 |
| 有 | 有 | true | Judge 驳回 | 仅 `Reason` → 返工，直接返回 | 否 |
| 有 | 任意 | true | Judge 调用失败或 CLI 裁决无效 | 立即失败 | 否 |

无返工时，`keep_artifacts: true` 仍会在生命周期返回后检查归档。若声明了 `report` 却未归档该文件，工位失败。此时空的普通文件可被复制，没有非空签核检查。有返工并指定报告时，`direct` 调用 `runReport`，将本次 `MaxRetries` 设为 0。除 Judge 直接驳回等提前返回路径外，返回报告前还会复读并比较原文。

### report_signoff 行为真值表

`report_signoff` 先生成报告，再按配置进行业务裁决，随后自审，最后复读原件。`self_review: false` 不会关闭自审。表中“重写”指在同一工作目录重新调用业务执行器，达到上限后返回错误。“返工”指从返工边向另一轮工位投递内容。

| 条件 | 无返工、无 Judge | 有返工、无 Judge | 无返工、有 Judge | 有返工、有 Judge |
| --- | --- | --- | --- | --- |
| 执行器非零退出或返回错误 | 立即失败 | 立即失败 | 立即失败 | 立即失败 |
| 执行器成功，报告缺失、空或全空白 | 补写 | 补写 | 补写，不调用 Judge | 补写，不调用 Judge |
| 读取报告发生非缺失类错误 | 立即失败 | 立即失败 | 立即失败 | 立即失败 |
| 非空业务报告为纯文本或损坏的 JSON | 进入自审 | 解析失败 | 交 Judge | 交 Judge |
| 业务报告缺少 `pass`、值非布尔、重复或写成 `Pass` | 进入自审 | 解析失败 | 交 Judge | 交 Judge |
| 业务报告 `pass: false` | 进入自审，不据此退回 | 暂定返工，仍自审 | 交 Judge | 交 Judge |
| 业务报告 `pass: true` | 进入自审 | 暂定通过，仍自审 | 交 Judge | 交 Judge |
| Judge 调用错误或裁决无法解析 | 不调用 | 不调用 | 立即失败 | 立即失败 |
| Judge 驳回 | 不调用 | 不调用 | 移走原稿，重写，跳过本次自审 | 仅原因 → 返工，跳过自审和复读 |
| Judge 通过 | 不调用 | 不调用 | 进入自审 | 进入自审，业务报告中的 `pass` 不参与路由 |
| 自审进程失败、`review.json` 缺失或无效、重复 `pass` | 立即失败 | 立即失败 | 立即失败 | 立即失败 |
| 自审 `pass: false` | 重写 | 重写，暂定返工不生效 | 重写 | 重写 |
| 自审通过，原件消失或改变 | 失败 | 失败 | 失败 | 失败 |
| 自审通过，原件一致 | 发布报告并正向传递 | 业务通过则发布并正向传递，业务退回则将整份报告送回且不发布 | 发布报告并正向传递 | 发布报告并正向传递 |
| 需再次补写或重写，次数已用完 | 失败 | 失败，不走返工边 | 失败 | 失败，不走返工边 |

例如，质检业务报告为 `{"pass":false,"reason":"缺少换算过程"}`，自审结论为 `{"pass":true}`。配置返工且未启用 Judge 时，框架将质检报告全文传给作者。自审确认的是质检报告符合工位职责，业务裁决仍然是退回。

### 重写次数和现场文件

`Options.MaxRetries` 为 0 时，`Open` 将它设为 2，即最多 3 次业务调用。每次进入自审再调用一次执行器，最多共 6 次。Judge 调用不计入执行器调用次数。每次图上返工创建新的工作目录和重写预算。CLI 没有调整 `MaxRetries` 的选项。

| 时机 | 文件处理 | 下一步 |
| --- | --- | --- |
| 每次业务调用前，指定报告已存在 | 移到 `.aipboot/previous-*/report` | 避免复用旧报告 |
| 报告缺失或空白 | 记录 `missing report: …` 或 `missing or empty report %q` | `ExtraPrompt` 要求写入完整报告 |
| 无返工边且 Judge 驳回 | 移到 `.aipboot/rejected-N`，N 为从 1 开始的业务尝试序号 | 附重写要求和 Judge 原因 |
| 自审驳回 | 同样移到 `rejected-N` | 附 `DefaultSelfReviewFixPrompt`、原因和原报告全文 |
| 重写用尽 | 返回 `%s: retries exhausted: …`，保留最后一次失败原因 | 原因为驳回时包含 `rejected: %s` |
| 自审通过后复读内容不同 | `%s: report changed during signoff` | 失败，不发布 |
| 发布回调或归档失败 | 返回对应错误 | 已生成的报告副本可能仍存在 |

`inspect` 在业务目录的 `.aipboot/inspect-*/` 下创建独立工作目录。`task.md` 保存原任务快照，`.aipboot/candidate.md` 保存本次报告副本。`ReviewSource` 指向副本，`ForkFrom` 指向原工位目录，`ReportPath` 指向自审目录的 `review.json`。自审请求沿用工位指令、技能路径和上游文件，替换 `ExtraPrompt`，要求按本岗职责审查。执行器应读取原目录的交付文件，仅在自审目录写裁决。

## 裁决格式

路由判定使用 `parseDecision(data, false)`。自审和 CLI Judge 使用 `ParseVerdict`，还会解析 `reason`。Go 的 `JudgeRunner` 直接返回 `Verdict`。文件名后缀不决定解析方式。

| 输入 | 处理结果 |
| --- | --- |
| `{"pass":true,"reason":"符合要求","draft":"…"}` | 通过。额外字段可保留在业务报告中 |
| `{"pass":false}` | 合法驳回。原因默认空字符串，Judge 返工时可能传递空内容 |
| 截断的 JSON、Markdown 代码围栏、先写日志再写 JSON、连续两个对象 | `invalid decision JSON` |
| `[]`、`null`、`true`、字符串 | `decision object required` |
| `{}`、`{"pass":null}`、`{"pass":"true"}`、`{"pass":1}` | `boolean pass required` |
| `{"pass":true,"pass":false}`、`{"Pass":true}`、`{"pass":true,"PASS":true}` | `duplicate or ambiguous pass`，仅允许一个全小写顶层键 |
| `{"pass":true,"reason":7}` | 业务路由忽略 `reason`。自审和 CLI Judge 返回字符串解码错误 |

`reason` 按大小写不敏感匹配，建议只写一次并使用字符串。`null` 不改变现有字符串值，重复字符串以后读到的为准。嵌套对象里的 `pass` 不能替代顶层字段。业务路由解析失败时，外层错误为 `%s: invalid routing report: …`。

## 命令行工具

以下命令使用 Linux 和 `/bin/sh`。`<aip-dir>` 是应用目录。`check`、`graph` 只接收这一个位置参数，二者均通过 `aipboot.Check` 安装运行图，不启动工位。

```text
aipboot check <aip-dir>
aipboot graph <aip-dir>
aipboot inspect <aip-dir> [--out <path>]
aipboot run <aip-dir> --input FILE --work DIR --cmd TEMPLATE [--judge-cmd CMD]
```

| 命令 | 标准输出 | 使用说明 |
| --- | --- | --- |
| `check` | `<GraphID> OK nodes=<总节点数> subgraphs=<子图数>` | 统计全部图，含辅助节点。子图数为图数减 1 |
| `graph` | 编码为单行 JSON 的 `Revision`，末尾换行 | 含 `Graphs`、`Bindings` 等。`Config` 为材料引用，不直接内嵌工位指令 |
| `inspect` | `aip-inspect/v1` JSON，使用 `--out` 时写入文件 | 编译运行图并读取提示词和技能包，不启动工位 |
| `run` | 每次工位调用的日志、已发布报告路径、最终结果路径 | 使用给定任务、执行器和可选 Judge 创建应用并运行一次 |

**检查范围。** `check` 和 `graph` 使用空 `Options`，不能注入 Judge 或自定义生命周期。需要 Judge 的配置会返回 `judge required`，即使 `run --judge-cmd` 能正常启动。自定义生命周期请在注册它的 Go 应用里调用 `Open`。检查通过不表示脚本、模型或输入文件可用。

### run 参数

| 参数 | 类型 | 必填或默认值 | 说明 |
| --- | --- | --- | --- |
| `<aip-dir>` | 目录路径 | 是，紧跟 `run` | 传给 `Open`，相对路径以启动 CLI 的目录为准 |
| `--input` | 文件路径 | 是，默认空 | `os.ReadFile` 一次读入原始字节。`-` 按文件名处理 |
| `--work` | 目录路径 | 是，默认空 | 转绝对路径并用 `MkdirAll` 创建缺失目录，权限参数 `0700`。可复用已有目录，建议每单单独指定 |
| `--cmd` | Shell 脚本字符串 | 是，去空白后非空 | 每次业务调用和自审均执行。工作目录为本次 `WorkDir`。标准输入为完整上下文 |
| `--judge-cmd` | Shell 脚本字符串 | 默认 `""`，不注册 | 非空时注册。仅在工位启用并进入 Judge 分支时调用。使用 CLI 启动目录，不替换占位符 |
| `-h`、`--help` | 标志 | 可选，放在 `run <aip-dir>` 后 | Go `flag` 输出帮助并返回 `flag: help requested`，当前主程序以 1 退出 |

字符串参数支持单横线、双横线及 `--name=value` 写法。无其他位置参数。缺少必填选项或有多余位置参数时返回 `run requires --input FILE --work DIR --cmd TEMPLATE`。子命令错误或位置参数不足时显示 `usage: aipboot …`。`run` 先读输入、创建输出目录，再加载应用，配置失败也可能留下空目录。

### 命令模板

CLI 先将下表中的占位符换成 Shell 位置参数，再用 `/bin/sh -ec` 执行脚本，`$0` 为 `aipboot`。请用单引号将整个模板传给 CLI，在模板内用双引号括住各个路径。占位符仅适用于 `--cmd`。

| 占位符 | Shell 参数 | 值 |
| --- | --- | --- |
| `{input}` | `$1` | `WorkDir/.aipboot/station-input.md`，与执行器标准输入内容相同 |
| `{task}` | `$2` | `WorkDir/task.md`，仅含当前任务书 |
| `{report}` | `$3` | 指定报告绝对路径，自审时为 `review.json`，未配置报告时为空字符串 |
| `{station}` | `$4` | 工位目录绝对路径，含 `AGENTS.md` |
| `{skills}` | `$5` | 工位下的 `skills` 目录路径，即使目录不存在也会传入 |

**没有 `{work}` 占位符。** 未知标记保留原文。用 `"$PWD"` 取得本次业务或自审目录。需要 `--work` 根目录时，调用方可自行导出绝对路径变量。`ForkFrom`、`ReviewSource`、`Artifacts` 从上下文读取。

```bash
export RUN_ROOT="$(mktemp -d)"
aipboot run ./review --input ./order.md --work "$RUN_ROOT" \
  --cmd 'bash "{station}/run.sh" "{task}" "{report}" "$PWD"' \
  --judge-cmd 'python3 ./judge.py'
```

此示例要求各工位提供 `run.sh`，CLI 启动目录提供 `judge.py`。若使用本文开头的 `review` 配置，请先在 `qa` 阶段增加 `judge: true`。仅传入 `--judge-cmd` 不会启用工位裁决。

Judge 通过 `/bin/sh -ec` 单独执行脚本。标准输入为业务报告，只有带返工且没有报告的 `direct` 传入原任务书。标准输出只写一份裁决 JSON，诊断写标准错误。业务驳回应退出 0 并返回 `{"pass":false,"reason":"具体原因"}`。非零退出表示执行失败。

`ExecAgentRunner` 按顺序写入 `# AGENTS.md` 正文、`## Skills` 目录和 `skills/*` 路径、`## TaskBrief` 路径和正文、`## ReportPath`、`## ForkFrom`、`## ExtraPrompt`。自审附四个路径，分别指向原任务快照、待审报告、原工位目录和结论文件。有上游文件时，末尾追加 `## Upstream artifacts` 和每行一个 `- 绝对路径`。框架不自动展开技能正文。

### 环境变量

CLI 没有通过环境变量替代必填选项的逻辑。以下变量分别由运行环境、执行器和示例脚本使用。

| 名称 | 来源和作用域 | 说明 |
| --- | --- | --- |
| `PATH` | 进程环境 | 用于查找命令。CLI 固定调用 `/bin/sh`，模板再查找 `bash`、`python3` 等 |
| `PWD` | 工位 Shell | 当前工作目录。Judge 默认继承 CLI 启动目录 |
| `TMPDIR` | Linux 临时目录 | 影响 `os.TempDir()`。工位子进程可能被分配短目录，Judge 不经过此替换 |
| `AIPBOOT` | 两个示例的 `run.sh` | 指定要调用的二进制路径。框架本身不读取 |
| `AIP_RUN` | `factory-v2/run_station_v02.sh` | 从工作目录推导订单根目录，供 `assemble.py` 和提示词使用 |
| `AIP_TIMES` | `factory-v2/run.sh` | 默认由脚本设为 `<work>.times`。直接调用工位脚本且未设置时写 `$PWD/.aipboot/times` |
| `GOWORK`、`GOFLAGS` | `assemble.py` | 运行构建和验证命令时分别覆盖为 `off` 和空字符串 |

## 日志和退出码

```text
station=<工位目录> elapsed=<耗时> workspace=<本次工作目录> error=<nil>
report=<运行根目录>/report-<随机值>/<报告文件名>
result=<运行根目录>/result-<随机值>.md
```

`station=` 每次执行器返回后打印一次，失败时 `error` 为实际错误。耗时采用 Go 时长格式。并发调用按日志写入顺序出现。自审目录包含 `.aipboot/inspect-`。`error=<nil>` 只表示此次执行器返回成功，后续的解析、归档或结果发布仍可能失败。Judge 不产生这行日志。

工位进程的标准输出和标准错误先写入 `.agent-log-*/`。进程结束后目录改名为 `.aipboot/process-000001/`，后续调用取下一个空编号。目录含 `stdout`、`stderr`，取得进程状态后另写 `exit`。自审目录单独编号。Judge 标准错误直接发往 CLI 标准错误。

```text
run=<运行ID> failed_dir=<根目录>/failed: stage=<阶段> station="<目录>" phase=inspect call=2 report="<路径>" files=["…"] exit_code=1 stderr_last="…": <原因>
```

- `phase` 为末次调用的 `run` 或 `inspect`。`call` 是当前工作目录对应生命周期内的执行器调用总数，包含自审，不含 Judge。`files` 只列末次工作目录顶层。`report` 和 `workspace` 记录移动前路径。
- `exit_code` 和 `stderr_last` 来自该目录按文件名排序的最后一组进程日志。每个文件最多取末尾 4096 字节，去除首尾空白，标准错误再取最后一行。文件缺失时值可为空。Judge 错误时此处仍可能显示业务执行器退出码 0。
- 调用前、启动前和图级错误可能只有部分字段。`fanout` 出错还会带 `task <下标>`。日志为文本，路径可能包含空格，不宜按空格固定切列。

| 状态 | 退出码和判断依据 |
| --- | --- |
| CLI 正常完成 | 0。`run` 可从 `result=` 获取路径，业务结论需按末端报告协议读取 |
| `inspect` 参数错误或返回 `ErrInvalidSpec` | 退出 2。其他子命令的用法错误退出 1 |
| 其他加载、安装、执行、裁决、熔断、发布或清理错误 | `main` 将错误写到标准错误并退出 1。不会原样转发工位子进程退出码 |
| 工位进程 | `exit` 记录进程退出码，信号终止可能为 -1，未启动成功可能没有该文件。非零退出不会自动触发业务返工 |
| 结果已写入但打印路径失败 | 退出 1，错误为 `result published at %s; print path: …`。先检查该文件再决定是否重跑 |

## 编译和安装

`LoadSpec`、`Compile`、`Check` 和 `Open` 的检查范围不同。程序自行构造 `PipelineSpec` 时，单独调用 `Compile` 不会加载文件、展开 `use`、填充生命周期默认值、检查 `AGENTS.md` 或注册 Judge。

| 入口 | 操作 | 返回值 |
| --- | --- | --- |
| `LoadSpec(dir)` | 加载文件、递归解析引用、设置默认值、检查目录和路由 | `PipelineSpec` |
| `Compile(spec, store)` | 检查存储和流程 ID，再执行 `validate(p, "")` 和 `build`。存储为空或 ID 为空时返回 `store and pipeline id required` | `contract.Revision`，未安装 |
| `Open(dir, runner, opts)` | 加载配置，检查执行器、重写次数、生命周期和 Judge，打开 DebugKit，注册 `aipboot@1`，使用 `rt.Materials()` 编译并调用 `rt.Install` | `*App` |
| `Inspect(dir)` | 读取应用目录并编译图，收集工位文件和技能，计算清单摘要 | `*Manifest` |
| `Check(dir)` | 沿 `Open` 的内部路径使用 `ExecAgentRunner{}` 和默认选项，安装后返回图 | `contract.Revision` |
| `app.Run(ctx, input)` | 写入输入材料，从 `in` 启动运行，等待并解析输出，发布结果，处理工作目录 | `[]byte, error` |
| `app.Runtime()` | 获取应用使用的 DebugKit 实例 | `debugkit.Runtime` |

### Revision 结构

1. `GraphID` 取主流程 ID，`Root` 固定为 `main`。`Graphs` 保存各图的节点、边和循环，`Bindings` 将逻辑端口映射到图内端点。常规入口为 `in → entry.in`，没有后继的阶段将 `out` 暴露给本图。
2. 普通工位和 `fanout` 均生成 `Kind: "go"`、`Target: "aipboot@1"` 的原生节点。`stationConfig` 保存阶段规格、图键和已解析工位路径。JSON 写入材料库，`Node.Config` 保存引用。`factory.New` 读取配置并恢复路径。
3. `parallel` 和 `subgraph` 生成 `Kind: "graph"` 的嵌套节点。目标键为 `<父图键>.<阶段从零开始的下标>`，例如 `main.0`。同一文件被调用两次会生成不同图键。子图的 `trip` 输出逐层接到父图边界。
4. 每张图内的边按添加顺序从 `e0` 编号。静态并行图以 `$fork.in` 为入口，向每个分支各接一条边。`$join.Sources` 将分发边映射到允许的返回边。`JoinAll` 按本轮成员顺序组装已收到的引用，`$join.out` 暴露给父图。
5. 带返工的原生节点增加 `rework` 端口和一条携带 `Loop` 的反馈边。`Loop.ID` 为裁决工位 ID，`Limit = uint64(max_rework) + 1`，`Trip` 指向 `$trip.<id>.in`。辅助节点的 `out` 接到图的 `trip` 输出。

例如，`factory-v2` 的主图有 `build`、`check`、`qa`、`$trip.check`、`$trip.qa` 五个节点。`main.0` 有 `foreman` 和 `worker` 两个节点。启动三路 worker 不改变 `check` 输出中的 7 个节点。

### 运行和熔断

`App.Run` 将输入写入材料库，用随机 `RequestID` 和 `GraphID` 启动运行。启动锁保护 `Start` 和按运行 ID 登记归档的过程，防止先启动的工位查不到本轮目录。每次调用进入前检查运行状态，再登记活动工位。

DebugKit 按 `Scope`、`Loop` 和分支 `Path` 关联反馈记录。每次沿反馈边返回时失败数加 1。低于 `Limit` 时进入下一轮，达到上限时改投 `Trip`。例如，`max_rework: 2` 允许两次退回，第三次触发熔断。`App.Run` 在等待结束并确认无上下文或运行错误后检查 `out["trip"]`。存在熔断材料时返回 `aipboot.ErrTrip`（`max_rework exceeded`），不调用最终发布回调。调用方可用 `errors.Is(err, aipboot.ErrTrip)` 判断包装后的错误。

## 产物隔离

`TaskBrief.Content` 传递业务内容，`AgentRequest.Artifacts` 传递当前输入关联的归档文件绝对路径。下游应按清单读取文件。扫描整个 `artifacts/` 会同时读到历史版本。

### 归档文件

配置 `keep_artifacts: true` 后，生命周期无错误、上下文检查通过且无需返工时，`archive.save` 将工作目录中的普通文件复制到 `artifacts/<阶段ID>/<随机值>/`。`fanout` 使用 `branch-0001-<随机值>` 等目录。每次执行单独建目录。

- 保留相对路径，跳过工作目录根下的 `task.md`、`.git` 和 `.aipboot`，跳过符号链接等非普通文件。文件权限参数为 `0600` 加源文件所有者执行位，目录权限参数为 `0700`。
- 配置了 `report` 时，其规范化路径必须出现在归档清单中。复制失败或缺少报告时尝试删除本次不完整目录，返回 `archive %s: …`。没有文件且未要求报告时删除空目录。
- 报告发布先于归档。单个分支成功归档后，其他分支仍可能失败。已保存的副本和归档不会因整次运行失败自动回滚。

### 引用和代际替换

| 时机 | 处理方式 | 可观察结果 |
| --- | --- | --- |
| 工位接收输入 | 每次运行拥有独立 `archive.outputs`。`resolve` 将引用还原为正文引用和文件清单，按绝对路径去重 | 相同路径只列一次。`collect` 对单个引用返回原始字节，多个引用编码为字符串数组，零个引用编码为 `null` |
| 普通工位开始返工 | 先把当前输入的文件路径传入 `AgentRequest` | 作者可以读取自己的上一版归档 |
| 工位输出 | 先移除输入中 `Graph` 和 `Stage` 同时匹配当前工位的全部旧引用，再追加本次产物 | 同名但分属不同子图的工位互不替换。旧文件仍留在磁盘上 |
| `fanout` 再次执行 | 以整个工位为单位替换，不逐个更新分支 | 上轮三项、本轮两项时，下游不再收到第三项旧文件 |
| 静态并行图重新进入 | `$fork` 分发前统一过滤本图和以 `图键.` 开头的后代图文件，保留外部文件和正文 | 兄弟分支不会把另一分支的上一版文件带回汇合点 |
| 发布材料引用 | 无文件时直接输出正文引用。有文件时将随机 `Execution`、`Port`、`Body`、`Artifacts` 写成清单并登记 | 两个分支即使正文相同，也能分别解析各自文件。下游收到正文，不会把清单 JSON 当成任务书 |

`factory-v2` 的 `build` 是普通子图，内部使用 `fanout`。本例更新 worker 文件依靠工位整批替换。只有 `mode: parallel` 才会生成执行预先过滤的 `$fork`。

## 取消和超时

| 范围 | 生效条件 | 行为 |
| --- | --- | --- |
| 工位 | 配置了 `timeout` | `operator.Run` 在收集输入后创建限时上下文，覆盖本次工作、重写、自审及 Judge。`fanout` 的各项共享同一时限 |
| 单次外部调用 | `req.Timeout > 0` | `ExecAgentRunner` 再派生限时上下文，不能延长父级截止时间。自定义代码需响应 `ctx.Done()` |
| CLI | 收到中断信号或 `SIGTERM` | `signal.NotifyContext` 取消运行。`processContext` 将信号上下文和调度器提供的上下文关联到 Agent 及 Judge |
| 命令 | `ProcessCommand` | 基于 `exec.CommandContext`，设置 `WaitDelay = 3 * time.Second`。Linux 以 `Setpgid: true` 建进程组，取消时对负 PID 发送 `SIGKILL`。非 Linux 使用 Go 默认取消行为 |
| 整次运行 | `rt.Wait` 返回后 | 停止接收工位，取消运行上下文，等待活动工位退出，最长 5 秒 |

`WaitDelay` 限制取消后进程迟迟不退出或进程退出后管道未关闭造成的等待。Linux 取消时立即向该进程组发信号，3 秒并非发送信号前的宽限期。另建进程组的后代不在此组内。5 秒是应用等待活动工位退出的独立时限。

### 短临时目录

当 `os.TempDir()` 的路径长度超过 40 **字节**或路径不是绝对路径时，`ExecAgentRunner` 在 `/tmp` 创建 `aip-*` 短目录，只为本次工位子进程覆盖 `TMPDIR`，给 Linux 套接字文件名留出空间。绝对路径恰好 40 字节不触发替换。该处理不改变 `WorkDir` 和 `--work`。

创建失败时不启动命令。调用结束后删除短目录，清理错误以 `cleanup TMPDIR %s: …` 与原错误合并。脚本若需要原始订单路径，请显式传入或使用独立环境变量。仓库中的 `agent-maker` 依赖继承的 `TMPDIR/order.md`，使用方法见[教程](04-快速上手-5分钟搭建第一个AIP.md)。

## 结果和失败现场

| 路径 | 创建时机 | 保留条件 |
| --- | --- | --- |
| `aip-*/` | 每次工位或分支执行前 | 成功清理，通常在失败时移到 `failed/` |
| `report-*/<报告基本文件名>` | CLI 的 `PublishReport` 写入通过的报告 | 独立保存。仅保留报告路径最后一段，权限参数 `0600` |
| `artifacts/<id>/…` | 工位启用归档且无需返工 | 各代独立保存 |
| `.result-*`、`result-*.md` | 成功收集整图输出后由 CLI 的 `PublishResult` 处理 | 同目录写临时文件、关闭、`os.Rename` 原子发布，返回时尝试移除临时名 |
| `failed/<阶段基本名>-attempt-N/` | 已登记的工作区在运行失败后逐个移动 | 包括之前成功的工位和分支。N 从 1 开始找空位，不等于内部重写次数 |

结果文件保留原始字节，扩展名固定为 `.md`，内容可以是 JSON。Linux 同目录重命名使读者看到完整文件。实现没有调用 `fsync`。CLI 在发布后清理工作区，`App.Run` 成功返回后才打印 `result=`。

- 输入入库或 `Start` 失败时还未进入统一清理流程。没有工作区时，报错中的 `failed_dir` 也可能尚未创建。
- 运行、收集或最终发布失败时，`finish(true)` 尝试保留本轮所有工作区。创建失败目录或移动失败时检查 `retained=<原路径>`。清理中途失败会停止继续处理，不保证每个目录都已移动。
- 发布成功后清理出错时仍可能返回错误，结果文件可能已存在。不要只根据文件存在判断整次运行成功。
- 5 秒后仍有活动工位时返回 `run=%s: workers still active after 5s; workspaces retained in place`。跳过 `finish`，原地保留工作区。后台等待活动工位退出后只删除运行登记。

## Go 接口

`Open(dir string, runner AgentRunner, opts Options) (*App, error)` 要求非空执行器。`AgentRunner.Run(context.Context, AgentRequest) error` 执行业务和自审。可选接口 `ReportPublisher.PublishReport(AgentRequest, []byte) error` 接收通过的报告副本。并行调用时，共享执行器及回调应能并发使用。

| Options 字段 | 类型 | 默认值和用法 |
| --- | --- | --- |
| `RunDir` | string | 空时首次申请工作区在系统临时目录创建 `aip-run-*`。成功且无归档时移除自建根目录。非空时转换为绝对路径，Go 调用方应预先创建目录 |
| `PublishResult` | `func([]byte) error` | nil 时只返回结果。回调失败进入失败清理 |
| `Lifecycles` | `map[string]Lifecycle` | 复制注册表后写入内置的 `direct` 和 `report_signoff`，同名自定义函数会被覆盖 |
| `Judge` | `JudgeRunner` | 默认 nil。`Judge(context.Context, []byte) (Verdict, error)` 返回 `Pass bool` 和 `Reason string` |
| `MaxRetries` | int | 0 采用两次重写，正数指定重写上限。负数或 nil 执行器返回 `invalid runner or retries` |
| `RuntimeOptions` | `debugkit.Options` | 原样传给 `debugkit.Open` |

`ExecAgentRunner{Command: []string{…}}` 的首项为程序名，其余为独立参数。仅替换参数中的五个路径标记，不自动调用 Shell。空命令使用 `codex exec --skip-git-repo-check --sandbox workspace-write -`。CLI 的 `--cmd` 始终必填，不使用此默认值。

### AgentRequest 字段

| 字段 | Go 类型 | 内容 |
| --- | --- | --- |
| `StationDir`、`AgentsMD` | string | 工位路径和指令原文 |
| `Skills`、`Artifacts` | []string | `skills/*` 匹配路径、上游归档绝对路径 |
| `TaskBrief` | `TaskBrief` | `Path string` 指向任务文件，`Content []byte` 保存当前任务字节 |
| `Input` | []byte | 当前输入。自审使用原任务内容副本 |
| `WorkDir`、`ReportPath` | string | 当前工作目录、报告绝对路径或空字符串 |
| `Timeout` | `time.Duration` | 工位配置时长，未配置为 0 |
| `ForkFrom`、`ReviewSource` | string | 自审时分别为原工作目录和待审副本路径 |
| `ExtraPrompt` | string | 补写、整改或自审指令，初次业务调用为空 |

## 自定义生命周期

`Lifecycle` 的签名为 `func(context.Context, StationEnv) (StageOutcome, error)`。`StationEnv` 提供 `Stage StageSpec`、`Request AgentRequest`、`Runner AgentRunner`、`Judge JudgeRunner`、`MaxRetries int`。函数自行决定是否调用执行器、Judge、报告发布和重写逻辑。返回后，框架仍检查上下文、返工条件并按配置归档。

以下示例将上游裁决解析为 `Verdict`。通过时传递原文，驳回时只将原因传回作者。使用 `env.Request.Input` 可直接处理材料，无需创建额外进程。`Open` 仍需有效执行器，供其他工位调用。

```go
package pipeline

import (
    "context"

    "agi.local/debugkit/aipboot"
)

func route(ctx context.Context, env aipboot.StationEnv) (aipboot.StageOutcome, error) {
    if err := ctx.Err(); err != nil {
        return aipboot.StageOutcome{}, err
    }
    v, err := aipboot.ParseVerdict(env.Request.Input)
    if err != nil {
        return aipboot.StageOutcome{}, err
    }
    if !v.Pass {
        return aipboot.StageOutcome{Output: []byte(v.Reason), Rework: true}, nil
    }
    return aipboot.StageOutcome{Output: env.Request.Input}, nil
}

func Open(dir string, runner aipboot.AgentRunner) (*aipboot.App, error) {
    return aipboot.Open(dir, runner, aipboot.Options{
        Lifecycles: map[string]aipboot.Lifecycle{"route": route},
    })
}
```

将以下内容保存为应用的 `aip.yaml`。两个工位均需提供 `AGENTS.md`。`author` 的业务报告应包含布尔值 `pass` 和驳回原因。`route` 不写报告，不启用归档。由上面的 Go 入口打开应用，随后调用 `app.Run(ctx, input)`。

```yaml
id: custom-routing
entry: author
stages:
  - id: author
    station: stations/author
    report: proposal.json
    next: decide
  - id: decide
    station: stations/decide
    lifecycle: route
    on_pass: done
    on_rework: author
    max_rework: 1
```

若自定义工位需要外部工具，可调用 `env.Runner.Run(ctx, env.Request)`，在函数返回前完成文件操作。只返回 `Output` 不会自动生成 `report-*/` 副本。未注册 `route` 的 CLI 会报告 `unknown lifecycle "route"`。

## 源码索引

以下路径相对于 `debugkit-wt-aipboot` 根目录。

| 文件 | 入口和职责 |
| --- | --- |
| `aipboot/spec.go` | `LoadSpec`、`loadFile`、`resolveUses`、`defaults`、`cleanReport`、`validate`、`parseYAML` |
| `aipboot/compile.go` | `childSpec`、`Compile`、`build` 生成节点、端口、边和循环 |
| `aipboot/boot.go` | `Open`、`Check`、`checkCycles`、`App.Run` 负责注册、安装、等待和清理 |
| `aipboot/runner.go` | `operator.Run`、`fanout`、`work`、`direct`、`runReport`、`inspect`、`parseDecision`、`stationTrace.describe` |
| `aipboot/artifacts.go` | `resolve`、`workspace`、`save`、`finish` 管理每次运行的文件 |
| `aipboot/exec_runner.go`、`aipboot/process_linux.go`、`aipboot/process_other.go` | 输入、短路径、日志、进程组和等待时限 |
| `cmd/aipboot/main.go` | `cli`、`run`、`judge.Judge`、`runner.PublishReport`、`publishResult` |
| `contract/graph.go`、`internal/engine/routing.go` | 图结构、成员汇合、反馈计数和熔断投递 |

## aip-inspect/v1 自省清单

使用 AIP Boot v0.8 的 `aipboot inspect` 命令导出流水线拓扑、工位提示词和技能包。命令读取配置并编译图，不启动工位。

### 导出自省清单

```text
aipboot inspect <aip-dir> [--out <path>]
```

| 参数 | 是否必填 | 说明 |
| --- | --- | --- |
| `<aip-dir>` | 是 | AIP 根目录，例如 `aipboot/examples/factory-v2` |
| `--out <path>` | 否 | 将 UTF-8 JSON 写入指定文件。省略时输出到标准输出 |

在解压并编译 SDK 后，进入源码包根目录执行以下命令。

```sh
bin/aipboot inspect aipboot/examples/factory-v2 --out factory-v2.inspect.json
```

命令成功时退出码为 `0`。运行或文件读写失败时返回 `1`。参数错误或返回 `ErrInvalidSpec` 时退出码为 `2`。

### 返回结果

JSON 顶层包含 `schema_version`（固定为 `aip-inspect/v1`）、`id`、`version`、`entry`、`manifest_sha256`、`revision`、`stations` 和 `skills`。其中 `revision` 与 `aipboot graph` 的输出结构一致。计算 `manifest_sha256` 时，移除该字段，递归按键排序，保留数组顺序，对无缩进、无尾换行的 UTF-8 JSON 计算 SHA-256。

#### 工位信息

`stations` 按阶段声明顺序列出工位。遇到 `use`、内嵌子图或并行分支时递归展开。图容器和编译器生成的控制节点没有独立的提示词。

| 字段 | 说明 |
| --- | --- |
| `graph_id`、`stage_id` | 所属工作流 ID 和阶段 ID。匿名子图使用编译后的图键 |
| `station_dir` | 相对于 AIP 根目录的工位路径 |
| `lifecycle`、`report`、`timeout` | 生命周期、报告路径和超时时间 |
| `max_rework` | 允许的返工次数。例如 `regression` 配置为 `2`，第 3 次失败时进入超限节点 |
| `prompts` | 工位目录下的 Markdown 文件。`AGENTS.md` 排在首位，其余文件按相对路径排序 |
| `skill_paths` | 工位自有技能包和 `AGENTS.md` 中按名称或相对路径引用的全局技能包路径 |

例如，政令 AIP 的 `archive` 阶段引用 `workflows/archive.yaml`。主图节点的 `Target` 为 `main.3`，子图工位的 `graph_id` 为 `publish-decision`，`stage_id` 为 `archive`。读取子图时，使用 `Target` 查找 `revision.Graphs` 中的图，按展开顺序匹配工位。

#### 提示词和技能包

`prompts[]` 和 `skills[]` 均包含 `name`、`path`、`bytes`、`sha256` 和 `content`。路径相对于 AIP 根目录，使用 `/` 分隔。字节数和摘要按原始文件计算，`content` 保留完整 UTF-8 文本及换行。

| 技能包路径 | `scope` | `owner_stage` |
| --- | --- | --- |
| `skills/**/SKILL.md` | `global` | 空字符串 |
| `<station_dir>/.agents/skills/**/SKILL.md`、`<station_dir>/skills/**/SKILL.md` | `station` | 所属阶段 ID |

### 在开发站查看

公开开发站只同步已登记的政令 AIP、`agent-maker` 和 `factory-v2`。导出清单不会自动注册或发布应用。

同步后，[流水线图谱](#pipeline) 读取以 AIP ID 为键的 `inspects.json`。选择工位可查看提示词和关联技能包，选择**全部技能包**可查看当前 AIP 的全部技能包。同步脚本同时将各清单的 `revision` 写入 `graphs.json`。
