# AIP Boot v0.8 SDK

使用 Go 1.25.0 或更高版本在 Linux 上编译命令行工具。源码包包含 AIP Boot、DebugKit 独立运行所需的图引擎和契约，以及 `agent-maker` 和 `factory-v2` 两个示例。源码版本为 `d84c142`。编译只依赖 Go 标准库。

## 编译和运行

在解压后的目录中执行以下命令。

```bash
GOWORK=off GOPROXY=off go build -o bin/aipboot ./cmd/aipboot
export AIPBOOT="$PWD/bin/aipboot"
for id in agent-maker factory-v2; do
  dir="aipboot/examples/$id"
  "$AIPBOOT" check "$dir"
  "$AIPBOOT" graph "$dir" > "$id.graph.json"
  "$AIPBOOT" inspect "$dir" --out "$id.inspect.json"
done
```

这三条命令均不会启动工位。示例的 `run.sh` 需要另外配置模型命令 `doubao`。并行总装还使用 Python 3 和 Go。运行前请检查工位脚本和输入。

## 命令行接口

| 命令 | 功能 |
| --- | --- |
| `check <dir>` | 读取 `aip.yaml`，编译并安装运行图，输出节点总数和子图数 |
| `graph <dir>` | 输出 JSON 格式的 `Revision`，从 `Root` 进入 `Graphs`，按子图节点的 `Target` 展开 |
| `inspect <dir> [--out <path>]` | 导出 `aip-inspect/v1` 自省清单。未指定输出文件时写入标准输出 |
| `run <dir> --input FILE --work DIR --cmd TEMPLATE [--judge-cmd CMD]` | 通过 Shell 调用执行器。模板支持 `{input}`、`{task}`、`{report}`、`{station}` 和 `{skills}` |

成功时返回 0。`inspect` 参数错误或返回 `ErrInvalidSpec` 时退出码为 2，其他错误为 1。导出文件包含提示词和技能包全文，请在分享前检查内容。

## 自省清单

- `schema_version` 固定为 `aip-inspect/v1`。`id` 与 `revision.GraphID` 一致。`version` 是应用版本，未设置时为空字符串。`entry` 是入口阶段。
- `revision` 为编译后的图。相同目录和配置下可与 `graph` 输出对照。更换目录后，工位绝对路径可能改变配置引用及清单摘要。
- `stations` 按展开顺序列出工位。`prompts` 首项为工位的 `AGENTS.md`，`skill_paths` 引用 `skills` 中的文件。按原始 UTF-8 字节核对 `content`、`bytes` 和 `sha256`。
- 计算 `manifest_sha256` 时移除该字段，递归按键排序，保留数组顺序，将对象编码为无缩进、无尾换行且不转义 HTML 的 UTF-8 JSON，再计算 SHA-256。源码包的校验文件单独校验整个 tar.gz。

## Go 接口

导入 `agi.local/debugkit/aipboot`。使用 `Check(dir)` 获取运行图，使用 `Inspect(dir)` 获取清单。使用 `Open(dir, runner, opts)` 创建应用后，调用 `App.Run(ctx, input)` 执行任务。

独立版默认使用内存存储和本地节点绑定。包内 `runtime/` 提供编译和调度所需的实现。未包含宿主服务、持久化驱动和模型客户端。需要宿主能力时自行提供 `RuntimeOptions.Binder`。
