# OfficeOS v6

[运维与基准测试](docs/v6-operations-and-benchmark.md)涵盖 FHS 目录权限、v5 割接与回退、1,000 个并发请求的耗时、内存占用和 Goroutine 检查结果。

`office-v6` 在同一个进程中提供首页、管理站、生产总站、注册接口、管理账本和文件服务。程序只监听 `127.0.0.1`，页面及样式已编译到可执行文件中。运行时无需安装 Go、数据库或 Web 服务器。

## 启动服务

使用独立的绝对路径作为根目录。`-init` 创建 `bin`、`etc`、`sys`、`kb`、`work`、`var` 和 `tmp`。`-pub` 指向通过独立渠道获取的 32 字节 Ed25519 工厂公钥。

以下示例在仓库根目录使用 PowerShell 运行。示例使用 4060 的工厂公钥及原包，`N03_MANIFEST` 指向 v5 清单。首次迁移须在启动服务或使用管理命令创建账本之前完成。使用空账本时可以跳过迁移。

```powershell
$bin = "$PWD\dist\office-v6-windows-amd64.exe"
$root = "$PWD\.local\office"
$pub = "$PWD\.local\factory.pub"
$pkg = "$PWD\.local\hello-aip.aip.tar.gz"
& $bin -root $root -init
& $bin migrate-check --manifest $env:N03_MANIFEST
& $bin migrate --root $root --manifest $env:N03_MANIFEST
& $bin serve -root $root -pub $pub -port 18609
```

访问 [首页](http://127.0.0.1:18609/)、[管理站](http://127.0.0.1:18609/admin) 或 [生产总站](http://127.0.0.1:18609/production)。按 Ctrl+C 关闭服务。使用 `-port 0` 时，程序将实际地址写入标准输出。指定 `-exit-on-eof` 后，关闭标准输入也会停止服务并清理缓存。

## 检查运行环境

使用运行服务的账号执行 `doctor`。您可以在服务运行期间检查根目录。命令不启动服务，不申请账本写锁，也不创建或修复文件。仅执行 `-init` 后，首次启动服务前，缓存目录和管理账本可能还不存在。此时对应检查项返回 `FAIL`。

```powershell
& $bin doctor --root $root --pub $pub --quota-file "$root\var\sg-outbound-quota.json"
& $bin doctor --root $root --pub $pub --json
$LASTEXITCODE
```

`--quota-file` 默认为 `OFFICE_SG_QUOTA_FILE` 指定的路径。默认输出表格。指定 `--json` 后，标准输出包含总体状态 `status` 和检查结果数组 `checks`。每项包含 `name`、`status` 和 `detail`。通过验证的 AIP 还包含 `stamp_sha256`。任一项为 `FAIL` 时退出码为 1。全部通过或仅有 `WARN` 时退出码为 0。

| 检查项 | 检查内容 |
| --- | --- |
| `root`、`fhs/<目录名>` | 检查根目录下是否有其他文件或目录，逐个检查七个目录的读取、写入和访问权限。 |
| `pub` | 读取 32 字节的 Ed25519 原始公钥并显示 SHA-256。请与工厂公钥摘要核对。 |
| `cache` | 检查 `var/cache` 权限，统计磁盘文件大小。超过 5 GiB，或剩余空间不足以写满 5 GiB 时返回 `WARN`。不统计进程内存。 |
| `quota` | 读取 10 TB 流量快照中的 `used_gb` 或 `/api/v1/quota` 返回的 `Used`。检查文件修改时间和快照中的 `updated_at`（如有）。时间早于当前时间 15 分钟以上、快于当前时间 5 分钟以上或文件缺失时返回 `WARN`。无法解析或用量无效时返回 `FAIL`。 |
| `ledger` | 从头重放 `var/lib/control/events.jsonl`，检查序号、摘要和事件。存在 `snapshot.json` 时，按快照记录的字节数重放并核对快照，再检查后续事件。 |
| `aips`、`aip/<app_id>` | 复验本机安装记录和跨机注册记录的钢印签名、摘要和包内文件。清单不完整或验证失败时返回 `FAIL`。注销后保留的验证材料不计入挂牌数量。 |

## 迁移 v5 数据

`migrate-check` 只读取清单。`migrate` 校验清单，在 `var/lib` 下写入临时目录，逐文件回读并重放账本。校验通过后，将整个目录重命名为 `control`。目标目录已存在时拒绝导入，原文件保持不变。

| 文件 | 内容 |
| --- | --- |
| `events.jsonl` | 系统维护、底座研发、重点设计和新 AIP 研发的创建事件，包含原文 |
| `archive.json` | 按清单顺序封存的原文字符串数组 |
| `quarantine.json` | 需要复核的原文字符串数组 |
| `report.json` | 各类记录数、校验数及 SHA-256 |

服务运行时，使用 `GET /v6/items` 查询记录。`POST /v6/items`、`PATCH /v6/items/{id}`、`POST /v6/items/{id}/transition` 和 `DELETE /v6/items/{id}` 分别用于创建、更新、更改状态和删除。`POST /v6/batches` 批量归档，`POST /v6/batches/{id}/rollback` 恢复该批记录，`POST /v6/snapshot` 保存快照。服务停止后可运行 `office-v6 help` 查看管理命令。恢复前备份整个 `var/lib/control`，使用同一次备份的账本和快照，或使用完整账本重建索引。

## 注册和注销 AIP

在启动服务前为服务进程和装卸端设置相同的 `AIP_PORTAL_TOKEN`。未设置时，注册和注销请求返回 401。`stage` 校验原包、签名、六项工厂检查、页面声明和各文件摘要，将验证材料保存到 `sys/proofs/<app_id>/<stamp_sha256>`。此命令不执行包内程序。

在另一个 PowerShell 窗口使用相同的路径变量和装卸令牌运行以下命令。

```powershell
$body = & $bin stage -root $root -pub $pub -package $pkg
if ($LASTEXITCODE) { throw 'AIP 校验失败' }
$proof = $body | ConvertFrom-Json
$url = "http://127.0.0.1:18609/api/v1/production/apps/$($proof.app_id)/mount"
$headers = @{
    Authorization = "Bearer $env:AIP_PORTAL_TOKEN"
    'X-AIP-Stamp-SHA256' = $proof.stamp_sha256
}
Invoke-RestMethod -Uri $url -Method Post -Headers $headers -ContentType 'application/json; charset=utf-8' -Body $body
& $bin -root $root -pub $pub -check
Invoke-WebRequest -Uri $url -Method Delete -Headers $headers
```

注册成功返回 200。生产总站显示应用、版本和钢印指纹，展开**查看验证信息**可查看完整摘要。注销返回 204，保留包的验证材料。`GET /api/v1/production/mounts` 返回已注册应用列表及 `partial`。`partial=true` 表示清单不完整。

从其他节点取得的包只展示签名声明。系统不会在本机启动跨平台程序，也不会将远端回环端口当成本机服务。原型的本机安装账本和证明仍由 `gateway.Verify` 按本机架构复验。

## 配置缓存和流量配额

- `/live/` 提供 `work/live` 下的公开文件。目录首页为 `index.html`，未发布根首页时显示内置页面。缓存上限为 5 GiB，包含内存副本和磁盘正文。默认有效期为 2 小时。使用版本化路径发布变更。`X-Office-Cache` 返回 `miss`、`hit` 或 `bypass`。
- `/asset/<sha256>/<app>/<file>` 读取 `sys/assets` 下的清单文件。默认清单包含 `office/office.svg`。自定义清单使用 `etc/direct.json`，字段为 `App`、`Version`、`Origin` 和 `Files`。`Files` 将相对文件名映射到小写 SHA-256。文件在服务运行期间保持不变。
- `office-v6 ticket -root ROOT -asset PATH` 为清单中的完整 URL 路径签发 300 秒读票。客户端设置 `Authorization: Bearer <ticket>` 和 `Origin`。来源默认为启动时输出的地址。签发端和服务端共用 `OFFICEOS_DIRECT_ROUTE_KEY` 的原始字节，最短 32 字节。未设置时自动生成 `etc/direct.key`。不得将票据写入 URL 或日志。
- `etc/direct.enabled` 为普通文件时启用直通，移除后回源。JSON 文件始终回源。两条路径都验证 HMAC。`GET /api/v1/quota` 返回本账期用量，默认上限为 10,000,000,000,000 字节。公开文件、缓存命中和回源按响应正文计费。直通、管理接口和站点页面不计费。重启时通过 `-used` 传入账期已用字节数，默认从 0 开始。

## 构建和运行测试

使用 Go 1.25 或更高版本。发布构建使用 `CGO_ENABLED=0`。竞态检测使用 `CGO_ENABLED=1`，Windows 需要 MinGW-w64 GCC。完整 LRU 用例写入 5 GiB 加 1 MiB。设置以下四个环境变量后，Windows 竞态测试同时调用交付的 Windows 程序完成真实回环检查。

```powershell
$env:N03_MANIFEST = 'G:\MyPrograms\办公体系\秘书处\办公厅秘书\汇报\夜间总攻20261230\N03-manifest.json'
$env:N20_PACKAGE = $pkg
$env:N20_PUB = $pub
$env:N20_BINARY = $bin
$env:CGO_ENABLED = '0'
go build -trimpath -ldflags="-s -w" -o $bin ./cmd/office-v6
$env:CGO_ENABLED = '1'
go list -m all
go vet ./...
go test -race -count=1 ./...
go test -count=1 -v -run '^TestN20$' ./cmd/office-v6
```

### 使用 4060 上的安装器注册和注销应用

在 Windows 上设置上述四个环境变量后，指定 4060 的 SSH 别名。测试使用 SSH 回环转发连接本次启动的 v6 进程。4060 使用 `/srv/office/workspaces/agi-factory/debugkit-v072` 中的 `go run ./cmd/aip-installer`、同一工厂的 `keys/factory.pub` 和 `deliveries/v0.6.0/release/hello-aip.aip.tar.gz`。未设置 `N34_SSH` 时不运行跨机步骤。

```powershell
$env:N34_SSH = '4060'
go test -race -count=1 -v -run '^TestN20$' ./cmd/office-v6
```

注册返回 200，注销返回 204。测试对比挂牌接口和 `doctor --json` 的应用数量和钢印摘要。测试只改动本次 `stage` 生成的钢印文件中的一个字节，确认退出码为 1 后恢复文件并重新验证。原包保持不变。

## 源码版本

| 组件 | 上游提交 | 本仓库目录 |
| --- | --- | --- |
| 内核骨架与总闸 | `office-v6-proto@5ad0170` | `fhs`、`gateway`、`bus`、`portal`、`cmd/office-v6` |
| 网络内核 | `office-v6-netkernel@db3141c` | `netkernel` |
| Aero 组件库 | `office-v6-uikit@0bc4682` | `uikit` |
| 管理控制面 | `office-v6-control@303a0d0` | `control`、`internal/v6ctl` |

上游网络和界面示例只参与测试。`cmd/office-v6` 是唯一可执行入口。
