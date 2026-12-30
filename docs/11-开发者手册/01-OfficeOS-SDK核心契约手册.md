# OfficeOS-SDK核心契约手册

开发 HTTP 应用时，从 `aipkit.Main` 开始。实现宿主时，按以下六类接口提供服务。需要执行多工位任务时，在 `Config.Run` 回调中调用 `app.Run(ctx, []byte(input))`，将结果转换为可序列化的响应。

## 使用宿主提供的接口

下表以 `ctx` 表示 `context.Context`。调用方从宿主取得接口实例，检查每次调用返回的错误。包路径与 `office-contract` 的目录对应。

| 导入路径 | 类型和调用示例 | 使用条件 |
| --- | --- | --- |
| `agi.local/office-contract/compute` | `Runner`，`err := runner.Run(ctx, target, in, out)` | 输入为 `io.Reader`，输出为 `io.Writer`，由宿主解释目标名称 |
| `agi.local/office-contract/identity` | `Issuer`，`root, err := issuer.Issue(ctx, graphID)` | 用 `root.Derive(ctx, nodeID, rights)` 派生节点身份，按 `Authorizer.Check` 检查权限 |
| `agi.local/office-contract/ipc` | `Caller`，`reply, err := caller.Call(ctx, service, request)` | 请求和响应均为字节串。发布订阅使用 `Bus` |
| `agi.local/office-contract/knowledge` | `Store`，`err := store.Put(ctx, space, key, value)` | 按空间和键读写字节串，全文查询需要 `Searcher` |
| `agi.local/office-contract/lifecycle` | `Manager`，`err := manager.Activate(ctx, release)` | 激活 `Release` 后按应用 ID 调用 `manager.Start(ctx, appID)` |
| `agi.local/office-contract/storage` | `Mounter`，`vol, err := mounter.Mount(ctx, name)` | 挂载成功后调用 `vol.WriteAtomic(ctx, name, src)`，传入卷内文件名和 `io.Reader` |

## 创建 HTTP 应用

本地模块 `office-v6-sdk`（提交 `660fd4c`）提供应用入口。导入 `agi.local/office-v6-sdk/aipkit`。以下入口取自 `office-v6-sdk/examples/readonly-probe/main.go`，与该文件的 `probe` 函数一起使用。

```go
func main() {
    aipkit.Main(aipkit.Config{
        ID: "readonly-probe", Version: "1.0.0", Title: "应用目录巡检",
        Hint: "输入目录名，用空格分隔。巡检结果显示各目录下的文件和子目录总数。留空仅查看系统信息。",
        Sample: "sys kb work run tmp", Run: probe,
    })
}
```

`Config.Run` 的类型为 `func(context.Context, Paths, string) (any, error)`。通过 `Paths` 访问目录。输入错误可包装 `aipkit.ErrInput`。单个 `Server` 同时执行一个任务，页面和下载接口共享最近成功的 JSON 结果。默认请求体上限为 1 MiB。

需要写入 `work` 或 `kb` 时设置 `Writes: true`，并检查 `Paths.ReadOnly`。参考 `examples/stateful-ledger` 的状态恢复和 `examples/batch-pipeline` 的批处理入口。追加记录使用 `aipkit.AppendJSONL(path, item)`，读取时指定记录类型，例如 `aipkit.ReadJSONL[map[string]any](path)`。

## 接入 OfficeOS 服务

以下路径对应独立模块 `office-v6-proto`。在 `office-v6` 主仓中使用 `agi.local/office-v6` 作为模块前缀，例如 `agi.local/office-v6/fhs`。以下调用位于宿主启动代码中。按表中路径导入同名包。每一步成功后再使用返回值。

| 导入路径 | 调用 | 用途 |
| --- | --- | --- |
| `agi.local/office-v6-proto/fhs` | `root, err := fhs.Open(dir, false)` | 打开已有的专用绝对路径，使用完调用 `root.Close()`。传入 `true` 可初始化缺失目录 |
| `agi.local/office-v6-proto/gateway` | `catalog, err := gateway.New(root, key)` | 传入 `*os.Root` 和 Ed25519 公钥。用 `catalog.Lookup(id)` 查询应用 |
| `agi.local/office-v6-proto/bus` | `events := bus.New(16)` | 使用 `events.Publish(ctx, topic, data)` 发布消息，用 `Subscribe` 接收消息 |
| `agi.local/office-v6-proto/portal` | `handler := portal.New(catalog, events)` | 将返回的 `http.Handler` 挂载到 HTTP 服务 |

`gateway.Verify(root, key, id)` 用于校验应用。目录初始化和公钥配置由宿主负责。源码中的目录包拼写为 `fhs`。

## 渲染页面

在主仓中使用 `agi.local/office-v6/uikit`。使用独立模块时，将 `agi.local/office-v6-uikit` 导入为 `ui`。在持有 `io.Writer` 和 `ui.InputPage` 的处理函数中调用 `err := ui.RenderInputPage(w, page)`。执行页使用 `ui.RenderRunPage` 和 `ui.RunPage`，结果页使用 `ui.RenderOutputPage` 和 `ui.OutputPage`。

`office-v6-uikit/web/layout.html` 组合样式，`web/pages.html` 定义页面模板。完整的输入、执行和结果页示例位于 `office-v6-uikit/cmd/aip/main.go`。在该模块根目录运行 `go run ./cmd/aip`。

## 相关文档

[开发站总览](00-README-开发站总览.md) · [① DebugKit](02-DebugKit内核与探针开发手册.md) · [② AIP Boot](03-AIP-Boot框架开发者手册.md) · [快速上手](04-快速上手-5分钟搭建第一个AIP.md) · [④ 提示词](05-提示词架构与编写方法论.md) · [③ 前端实时框架（规划中）](06-AIP前端实时框架架构边界.md)
