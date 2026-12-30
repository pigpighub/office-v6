# AIP-Boot框架开发者手册

AIP Boot 使用与 Spring Boot 类似的装配方式。应用声明流程并提供执行器，框架读取配置、注册组件、编译运行图并安装到 DebugKit。导入路径为 `agi.local/debugkit/aipboot`。下文对应 `debugkit-wt-aipboot/aipboot` 的本地源码。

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

`station` 相对于应用根目录。每个工位必须有普通文件 `AGENTS.md`。执行器从 `AgentRequest.AgentsMD` 读取指令，从 `Skills` 取得 `skills/*` 匹配的路径。框架生成临时工作目录和 `task.md`。在执行期间将报告写入 `ReportPath`，返回前完成文件操作。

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

设计书将 `aip.yaml` 视为主函数，`workflows/dev.yaml` 等文件视为子函数，由父阶段通过 `use` 引用。当前 `spec.go` 的 `StageSpec` 只有内联 `Subgraph *PipelineSpec` 用于嵌套，解码器拒绝未知字段。将子文件的流程正文缩进放入 `subgraph` 下，可在子流程中继续嵌套。每层使用自己的入口和阶段 ID。工位路径始终从应用根目录解析。`compile.go` 的 `childSpec` 提取子流程，`build` 递归编译。配置文件只使用缩进映射、列表和标量。

## 配置阶段路由

| 需求 | 配置方法 |
| --- | --- |
| 串行 | 用 `next` 指向下一阶段，最后一个阶段省略该字段 |
| 并行 | 使用 `mode: parallel` 和 `branches`。分支由框架汇合，分支内部省略 `next`、`on_pass` 和 `on_rework` |
| 动态拆分 | 使用 `mode: fanout`，由前一阶段输出 JSON 数组，例如 `["x","y","z"]`。每个元素对应一次处理，参考 `boot_test.go` 的 `TestFanout` |
| 返工 | 用 `on_pass` 指定通过路径，`on_rework` 指回能再次到达本阶段的工位，同时设置正整数 `max_rework`。超限时 `Run` 返回 `aipboot.ErrTrip` |
| 超时 | 使用 `timeout: 30s` 等正时长，执行器应响应上下文取消 |

`next` 与 `on_pass` 互斥。普通前向路径禁止成环。`done` 为保留结束标识。并行和子图阶段在内部工位设置生命周期。

## 选择 Agent 小周期

`aipboot.Open(dir, runner, opts)` 要求提供 `AgentRunner`。`Run(context.Context, AgentRequest) error` 负责实际执行。`app.Run(ctx, input)` 接收字节串并返回输出字节串和错误。需要访问内核时调用 `app.Runtime()`。

- `direct` 调用执行器一次，向下游传递 `TaskBrief.Content`。适用于执行操作后继续传递原任务。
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

## 运行零 Token 测试

在 Linux 的 `debugkit-wt-aipboot` 根目录执行 `go test -mod=readonly ./aipboot -v`。`TestSerial` 使用报告文件名验证输入传递。`TestMissing` 验证漏写后的重试。`TestReview` 验证审查驳回和修改。`TestDirectAndCustom` 检查执行器调用次数和自定义输出。

在自己的应用中注入[快速上手示例](04-快速上手-5分钟搭建第一个AIP.md)的文件执行器。启用判定时也要注入本地 `JudgeRunner`。测试时同时检查返回错误和最终输出，确保模拟审查报告与业务报告分别写入各自的路径。
