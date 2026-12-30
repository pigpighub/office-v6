# AIP-Boot框架开发者手册

AIP Boot 使用与 Spring Boot 类似的装配方式。应用声明流程并提供执行器，框架读取配置、注册组件、编译运行图并安装到 DebugKit。导入路径为 `agi.local/debugkit/aipboot`。下文对应 `debugkit-wt-aipboot/aipboot` 的 AIP Boot v0.7 源码（提交 `c8a2e0b`）。

## AIP Boot v0.7 运行行为

| 场景 | 处理方式 |
| --- | --- |
| 并行子图返工 | 启动并行分支前，框架统一移除上一轮的阶段产物引用。返工完成后，框架用本轮产物替换整个阶段的产物。即使本轮减少了分支，下游也不会收到已移除分支的旧产物。 |
| 取消运行 | 框架停止接收新工位任务，向在途工位发送取消信号，并同步等待工位退出。等待超过 5 秒时，框架返回包含运行 ID 的错误，并在原位置保留工作区。 |
| 解析判定结果 | 自审和返工判定使用同一解析逻辑。`pass` 必须使用小写且只能出现一次，值为布尔值 `true` 或 `false`。重复的 `pass` 或 `Pass`、`PASS` 等别名会导致解析失败。 |
| 设置短临时目录 | 如果 `os.TempDir()` 返回的路径超过 40 字节或为相对路径，ExecAgentRunner 会在 `/tmp` 下创建短目录供子进程使用。创建失败时直接返回错误。清理失败时返回目录路径和清理错误，并保留原执行错误。 |
| 保存 CLI 最终结果 | 清理工作区前，CLI 在 `--work` 目录中写入并关闭临时文件 `.result-*`，再通过 `os.Rename` 原子发布为 `result-*.md`。发布失败时按运行失败处理。成功后，从标准输出的 `result=` 获取文件路径。 |

## 在 4060 上远程开发和测试

在终端执行 `ssh 4060`。下文命令使用 Ubuntu、Bash 和 Go 1.25 或更高版本。

## 设置应用目录和临时目录

从 [开发站总览](00-README-开发站总览.md)选择手册。首次创建应用时，请参阅[快速上手](04-快速上手-5分钟搭建第一个AIP.md)。

从 v0.5 开始，`Open` 在加载配置前将应用目录转换为绝对路径。即使使用 `Open(".", runner, opts)`，执行器切换到工作目录后仍可通过绝对路径访问工位。

当 `os.TempDir()` 返回的路径长度超过 40 字节或为相对路径时，`ExecAgentRunner` 为本次子进程创建 `/tmp/aip-*`，将子进程的 `TMPDIR` 设置为该目录，调用结束后清理。这样可为 Linux 套接字文件名预留空间。使用脚本读取订单时，请通过参数传入订单路径，避免依赖子进程继承原始 `TMPDIR`。

## 排查运行失败问题

运行失败时，框架自动将本次运行中各工位的工作目录保留到 `<run_dir>/failed/<stage-id>-attempt-<n>/`，包括已成功的工位。编号从 1 开始，已有同名目录时使用下一个可用编号。运行成功后，框架清理临时工作目录。

1. 根据报错中的 `station`（工位目录）、`stage`（阶段 ID）、`phase`（执行环节）和 `call`（调用次数）定位失败的操作。
2. 对照 `report`（执行时的报告路径）和 `files`（文件清单），在保留目录中检查任务和报告。例如，排查 `factory-v2` 的 `foreman` 阶段时，在 `failed/foreman-attempt-1/` 中查看首次保留的 `task.md` 和工位生成的 `tasks.json`。
3. 查看 `exit_code`（退出码）和 `stderr_last`（标准错误输出的末行）。如果保留现场失败，请查看报错中 `retained` 指向的原工作目录。

## 创建应用目录

```text
demo-aip/
  aip.yaml
  stations/
    draft/
      AGENTS.md
      skills/
    edit/
      AGENTS.md
      skills/
  main.go
  go.mod
```

入口文件中的 `station` 相对于应用根目录。每个工位必须有普通文件 `AGENTS.md`。执行器从 `AgentRequest.AgentsMD` 读取指令，从 `Skills` 取得 `skills/*` 匹配的路径。框架生成临时工作目录和 `task.md`。在执行期间将报告写入 `ReportPath`，返回前完成文件操作。

## 从主流程调用子流程

`LoadSpec(dir)` 首先读取 `aip.yaml`，文件缺失时读取 `aip.json`。`id` 标识流程，`entry` 指定首个阶段，`stages` 列出阶段。下面的主流程调用包含两个工位的子流程。目录使用上面的布局。

```yaml
id: demo
entry: write
stages:
  - id: write
    mode: subgraph
    subgraph:
      id: article
      entry: a
      stages:
        - id: a
          station: stations/draft
          report: a.md
          next: b
        - id: b
          station: stations/edit
          report: b.md
```

### 使用 use 引用子函数

以下配置来自 `examples/factory-v2/aip.yaml`。v0.6 将构建、总装检查和验收放在同一张运行图中。`run.sh` 调用一次 `aipboot run`。框架根据 `assembly.json` 和 `acceptance.json` 的裁决结果执行 `check → build` 或 `qa → build`。两条返工边分别计数。

```yaml
id: factory-v2
entry: build
stages:
  - id: build
    use: workflows/parallel-build.yaml
    next: check
  - id: check
    station: stations/check
    lifecycle: direct
    report: assembly.json
    on_pass: qa
    on_rework: build
    max_rework: 1
  - id: qa
    station: stations/qa
    lifecycle: report_signoff
    report: acceptance.json
    on_pass: done
    on_rework: build
    max_rework: 1
```

将以下内容保存到 `workflows/parallel-build.yaml`。foreman 输出任务列表，worker 为每项任务分别生成报告。

```yaml
id: parallel-build
entry: foreman
stages:
  - id: foreman
    station: stations/foreman
    lifecycle: report_signoff
    report: tasks.json
    next: worker
  - id: worker
    mode: fanout
    keep_artifacts: true
    station: stations/worker
    report: product.md
```

`LoadSpec` 相对于当前配置文件解析 `use`。例如，在 `workflows/parallel-build.yaml` 中继续调用同目录的子函数时，填写 `use: prepare.yaml`，并在该目录创建包含 `id`、`entry` 和 `stages` 的 prepare.yaml。例如，子文件声明 `station: stations/worker` 时，优先使用 `workflows/stations/worker`。该路径不存在时，回退到入口目录下的 `stations/worker`。如果前者存在但缺少 `AGENTS.md`，配置校验失败。

- 使用相对路径。省略 `mode` 或设置为 `subgraph`。同一阶段不能同时配置 `station`、`branches` 或内联 `subgraph`。
- 加载器递归解析子文件、内联子流程和分支，将引用展开为 `subgraph`，再由 `build` 递归编译。
- 加载器解析符号链接后检查当前调用链。直接引用自身或通过其他文件回到当前链中的文件时，加载失败并返回 `use cycle` 和调用路径。不同分支可复用同一文件。

## 配置阶段路由

| 需求 | 配置方法 |
| --- | --- |
| 串行 | 用 `next` 指向下一阶段，最后一个阶段省略该字段 |
| 并行 | 使用 `mode: parallel` 和 `branches`。分支由框架汇合，分支内部省略 `next`、`on_pass` 和 `on_rework` |
| 动态拆分 | 使用 `mode: fanout`，由前一阶段输出 JSON 数组，例如 `["x","y","z"]`。每个元素对应一次处理。
| 返工 | 用 `on_pass` 指定通过路径，`on_rework` 指回能再次到达本阶段的工位，同时设置正整数 `max_rework`。超限时 `Run` 返回 `aipboot.ErrTrip` |
| 超时 | 使用 `timeout: 30s` 等正时长，执行器应响应上下文取消 |

`next` 与 `on_pass` 互斥。普通前向路径禁止成环。`done` 为保留结束标识。并行和子图阶段在内部工位设置生命周期。

配置 `on_rework` 时，不能使用 `mode: fanout` 。未启用 Judge 时，业务报告必须包含布尔字段 `pass`。例如，`{"pass":false}` 表示返工，`{"pass":true}` 表示通过。JSON 格式错误、字段缺失、值为 `null` 或字符串时，阶段执行失败。启用 Judge 后，框架读取 Judge 返回的布尔字段 `pass`。

## 选择 Agent 小周期

`aipboot.Open(dir, runner, opts)` 要求提供 `AgentRunner`。`Run(context.Context, AgentRequest) error` 负责实际执行。`app.Run(ctx, input)` 接收字节串并返回输出字节串和错误。需要访问内核时调用 `app.Runtime()`。

- `direct` 调用执行器一次，跳过自审。未配置 `on_rework` 时，向下游传递 `TaskBrief.Content`。
- `report_signoff` 为默认值。设置 `report` 为本地相对文件名，避开 `task.md`。框架读取非空报告，在启用 `judge: true` 时调用 `Options.Judge`，随后发起独立审查。审查请求的 `ForkFrom` 指向原工作目录，执行器向新的 `ReportPath` 写入 `{"pass":true}` 或 `{"pass":false,"reason":"缺少依据"}`。当前实现直接调用 `inspect`，省略 `self_review` 仍会审查。
- 自定义周期通过 `Options.Lifecycles` 注册，再在工位设置 `lifecycle: custom`。内置名称由框架保留。下例在任务末尾追加感叹号，直接生成输出。代码放在已导入 `context`、`os`、`path/filepath` 和 `aipboot` 且持有 `runner` 的函数中。

```go
custom := func(ctx context.Context, env aipboot.StationEnv) (aipboot.StageOutcome, error) {
    data, err := os.ReadFile(filepath.Join(env.Request.WorkDir, "task.md"))
    return aipboot.StageOutcome{Output: append(data, '!')}, err
}
app, err := aipboot.Open(".", runner, aipboot.Options{
    Lifecycles: map[string]aipboot.Lifecycle{"custom": custom},
})
```

`MaxRetries` 为零时允许两次重写。空报告会触发补写，审查失败时执行器从 `ExtraPrompt` 取得修改意见。阶段内部重写次数和流程的 `max_rework` 分别计数。

## 配置工位产物和自审范围

在需要保留产物的工位设置 `keep_artifacts: true`。例如，`factory-v2/workflows/parallel-build.yaml` 为并行执行的 `worker` 工位启用了自动归档。

工位通过且无需返工后，框架将工作目录中的普通文件复制到运行目录的 `artifacts/<工位 ID>/` 下。每次执行使用独立的子目录。归档时跳过根目录中的 `task.md`、`.git` 和 `.aipboot`。下游执行器通过 `AgentRequest.Artifacts` 获取当前输入对应的上游归档文件的绝对路径。`ExecAgentRunner` 将路径列在输入文件的 `Upstream artifacts` 部分。

框架按执行实例和输出端口关联报告和产物。即使并行工位输出的报告内容相同，下游也只接收当前输入对应的文件。驳回的草稿不进入正式归档，也不发布为正式报告。

从 v0.5 开始，框架按图 ID 和阶段 ID 组成的工位键整批替换归档。返工时，作者可读取上一版文件。重新交付后，下游的 `AgentRequest.Artifacts` 只包含该工位本轮的文件。即使本轮 `fanout` 分支减少，已取消分支的旧文件也不会传给下游。旧稿留在磁盘上备查。下游应使用上游文件清单，避免扫描整个归档目录。

根目录中的 `.git` 为文件时，框架跳过该文件并继续遍历同级文件。对于需要归档的报告，框架检查归档清单是否包含指定的报告路径。报告缺失时，框架删除本次不完整的归档并返回错误。

### 配置报告路径

将 `report` 设置为工作目录内的相对文件路径，例如 `output/result.md`。路径清理后不得指向当前目录、`task.md`、`.aipboot` 或后两者的子路径。启用归档时还须避开根目录的 `.git` 及其子路径。报告必须是普通文件。框架在签核时再次读取报告，内容发生变化时返回错误。

### 使用 Fork 自审

框架在独立的自审目录中保存原任务快照 `task.md`（`TaskBrief.Path`）。通过 `ReviewSource` 读取待审报告副本（.aipboot/candidate.md），通过 `ForkFrom` 查看原工位实际交付目录。仅将审查结论写入自审目录的 `review.json`（`ReportPath`）。

`report_signoff` 发起自审时，框架将本工位的 `AGENTS.md` 原文附加到审查提示词中。审查仅依据本工位规定的职责和交付物。例如，拆单工位负责提交任务清单，审查时不得要求该工位提交下游开发工位负责的源码。

### 保存 direct 工位的报告

从 v0.6 开始，确定性工位可在 `direct` 中配置 `on_rework`。框架只裁决一次，跳过工位内部重写。

- 配置 `report` 时，工位必须写入非空报告。默认按报告中的布尔字段 `pass` 路由。通过时将报告传给下游，返工时将报告传给返工目标。设置 `judge: true` 后，由 `Options.Judge` 裁决报告，驳回时返回裁决原因。
- 省略 `report` 时，设置 `judge: true` 并提供 `Options.Judge`。执行器成功返回后，Judge 读取原任务书。通过时传递原任务书，驳回时将原因传给返工目标。

未配置 `on_rework` 时，可在 `lifecycle: direct` 所在工位设置 `report: result.md`。执行器成功写入 `ReportPath` 后，如需长期保存，请在执行器返回前将报告复制到工作目录外。未生成报告时，工位仍可成功完成。下游始终收到原任务书内容。

## 使用 ExecAgentRunner 调用命令行工具

将 `aipboot.ExecAgentRunner{}` 作为 `aipboot.Open` 的第二个参数。默认命令为 `codex exec --skip-git-repo-check --sandbox workspace-write -`。运行前安装并登录 Codex CLI。

执行器在 `WorkDir` 下创建 `.aipboot/station-input.md`，依次写入工位路径和 AGENTS.md 正文、skills 目录和技能路径列表、任务路径和正文、ReportPath、ForkFrom 和 ExtraPrompt。命令在该工作目录运行，标准输入接收相同内容。命令须将结果写入指定的报告文件。

自定义命令时，将程序名和各参数分别写入 `Command`。例如，以下命令将上下文复制到报告文件，适用于检查文件传递。

```go
runner := aipboot.ExecAgentRunner{Command: []string{"cp", "{input}", "{report}"}}
```

参数中的 `{input}`、`{task}`、`{report}`、`{station}` 和 `{skills}` 分别替换为上下文文件、任务文件、报告文件、工位目录和技能目录的路径。程序名不参与替换。

Agent 和命令行 Judge 统一使用 `ProcessCommand`，设置 `WaitDelay = 3 * time.Second`，限制上下文取消后的进程等待时间和进程退出后的管道等待时间。当 `req.Timeout > 0` 时，执行器为本次调用设置超时。父上下文取消或超时后，Linux 使用 SIGKILL 终止命令所在的进程组，其他平台使用 Go 默认的命令取消行为。执行器返回上下文错误。

## 在 4060 上试用应用

0.x 阶段以开发者手册为活契约。接口、配置或运行行为发生变化时，同步更新手册和对应的提交号。在 4060 上使用实际任务和工位执行器运行应用，核对下游输入、归档文件和最终报告。

## 使用 aipboot 命令行工具

按[快速上手](04-快速上手-5分钟搭建第一个AIP.md)准备源码。以下命令适用于 4060 上的 Ubuntu。使用 DebugKit 提交 `36699ee` 和同级目录中的 office-contract。在 DebugKit 根目录执行 `go build -o /tmp/aipboot ./cmd/aipboot`，再执行 `export PATH="/tmp:$PATH"`。

### 检查配置并导出图谱

`aipboot check <aip-dir>` 和 `aipboot graph <aip-dir>` 只接收应用目录，优先读取 `aip.yaml`，缺失时读取 `aip.json`。v0.5 的 `check` 和 `graph` 通过 `aipboot.Check` 与 `run` 共用配置加载、编译和运行图安装逻辑。三条命令均检查跨文件循环引用和阶段路由循环，只有 `run` 执行任务。检查结果包括所有图的节点总数和子图数。导出命令将完整的 DebugKit 图写入标准输出。

```bash
aipboot check aipboot/examples/agent-maker
# agent-maker OK nodes=4 subgraphs=0
aipboot check aipboot/examples/factory-v2
# factory-v2 OK nodes=7 subgraphs=1
aipboot graph aipboot/examples/agent-maker > agent-maker.json
head -c 55 agent-maker.json
```

输出示例

```text
{"GraphID":"agent-maker","Root":"main","Graphs":{"main"
```

在[开发站](https://dev.cnalzsy.top/#pipeline)选择 agent-maker 查看返工路径。最多返工 2 次，第 3 次触发 `$trip.qa`。选择 factory-v2 查看 `build` 引用的 `main.0` 和两条返回 `build` 的返工边。

### 运行应用

```bash
aipboot run <aip-dir> --input FILE --work DIR --cmd TEMPLATE [--judge-cmd CMD]
```

| 参数 | 说明 |
| --- | --- |
| `--input` | 必填。指定任务文件。 |
| `--work` | 必填。指定输出目录。工具自动创建目录，保存报告副本和最终结果。 |
| `--cmd` | 必填。通过 /bin/sh -ec 执行。用双引号括住路径占位符。{input}、{task}、{report}、{station}、{skills} 分别表示工位输入、任务文件、报告文件、工位目录和技能目录。 |
| `--judge-cmd` | 可选。例如 `--judge-cmd './judge.sh'`。评审程序从标准输入读取报告，向标准输出写入 JSON，例如 `{"pass":false,"reason":"缺少附件"}`。pass 必须为布尔值。 |

在新建的空目录中执行以下示例。示例将同一份 JSON 复制到业务报告和 review.json，验证文件传递。实际使用时，执行器应根据工位任务生成相应的报告。

```bash
mkdir -p demo/stations/{draft,edit}
cd demo || exit 1
echo draft > stations/draft/AGENTS.md
echo edit > stations/edit/AGENTS.md
cat > aip.yaml <<'EOF'
id: demo
entry: a
stages:
  - id: a
    station: stations/draft
    report: a.md
    next: b
  - id: b
    station: stations/edit
    report: b.md
EOF
echo '{"pass":true}' > brief.md
aipboot run . --input brief.md --work out --cmd 'cp "{task}" "{report}"'
```

输出示例（仅列出报告和结果路径）

```text
report=/tmp/demo/out/report-3061122661/a.md
report=/tmp/demo/out/report-398164780/b.md
result=/tmp/demo/out/result-1749500181.md
```

## 在 4060 上使用 agent-maker 创建 Agent

4060 使用 AIP Boot v0.5 创建“技术文档一致性审查 Agent”，耗时 10 分 8 秒。独立质检首次打回，作者修订后通过复核和出厂抽查。

### 准备订单和执行器

在提交 `36699ee` 的 DebugKit 根目录执行以下命令。请先配置可调用的 `doubao` CLI，并确认当前账号可使用 `station.sh` 指定的模型。示例自带的 `order.md` 要求对照 CLI 手册和配置参考中的默认值、单位和版本，提供冲突和证据不足两类示例。

```bash
export AIPBOOT=/tmp/aipboot-v0.5
go build -o "$AIPBOOT" ./cmd/aipboot
maker=aipboot/examples/agent-maker
"$AIPBOOT" check "$maker"
"$AIPBOOT" graph "$maker" > agent-maker.json
out=$(mktemp -d /tmp/maker.XXXXXXXX)
bash "$maker/run.sh" "$maker/order.md" "$out/run"
```

`run.sh` 的第一个参数为订单文件，第二个参数为尚未创建的运行目录。脚本复制订单并调用 `aipboot run`。每个工位通过 `station.sh` 从标准输入读取工位指令和任务，将结果写入指定的报告路径。

### 配置质检和返工

示例的 `aip.yaml` 如下。

```yaml
id: agent-maker
entry: author
stages:
  - id: author
    station: stations/author
    report: agent.md
    keep_artifacts: true
    next: qa
  - id: qa
    station: stations/qa
    report: qa.json
    on_pass: spot-check
    on_rework: author
    max_rework: 2
  - id: spot-check
    station: stations/spot-check
    report: release.md
    keep_artifacts: true
```

1. `author` 在 `AGENTS.md` 中引用 `skills/doc-check/SKILL.md`，将主文全文写入 `agent.md`。初稿只包含作者自选的示例。
2. `qa` 独立设计跨版本、单位不同的边界样本，在 `qa.json` 中设置 `pass: false`，通过 `reason` 给出样本和修改位置，通过 `draft` 传回两份文件的全文。`on_rework` 将任务退回 `author`。
3. `author` 在技能文件中补充样本、单位换算过程和结论，重新提交两份文件。`qa` 复算一致后写入布尔值 `true`（`pass` 字段）。`on_pass` 将任务转到 `spot-check`。
4. `spot-check` 根据通过质检的 `draft` 还原两份文件，检查跨版本默认值是否引发误报，将样本、步骤和结论写入 `release.md`。缺件或出现误报时，抽查工位以非零状态退出。

### 查看交付文件

```bash
find "$out/run/artifacts/spot-check" -type f
cat "$out/run"/result-*.md
```

从 `spot-check` 归档中取得 `AGENTS.md` 和 `skills/doc-check/SKILL.md`，保留相对目录结构。对照 `release.md` 核对样本与换算结论。编写工位指令时，请参阅[提示词架构与编写方法论](05-提示词架构与编写方法论.md)。

## 相关文档

[开发站总览](00-README-开发站总览.md) · [① SDK](01-OfficeOS-SDK核心契约手册.md) · [① DebugKit](02-DebugKit内核与探针开发手册.md) · [快速上手](04-快速上手-5分钟搭建第一个AIP.md) · [④ 提示词](05-提示词架构与编写方法论.md) · [③ 前端实时框架（规划中）](06-AIP前端实时框架架构边界.md)
