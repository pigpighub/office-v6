# OfficeOS v6 运维与基准测试

`office-v6` 在一个进程中提供首页、管理站、生产总站、AIP 注册接口和文件服务。服务只监听 `127.0.0.1`。本文适用于 Windows AMD64 和 Linux AMD64。运行程序无需安装 Go 或数据库。

- [初始化并启动服务](#初始化并启动服务)
- [从 v5 迁移](#从-v5-迁移)
- [检查服务状态](#检查服务状态)
- [备份与恢复](#备份与恢复)
- [查看基准测试结果](#查看基准测试结果)
- [运行测试](#运行测试)

## 初始化并启动服务

使用服务账号执行命令。准备与系统架构相符的程序、通过独立渠道核对过的 32 字节 Ed25519 原始公钥，以及父目录可信的专用绝对路径。将程序、公钥和日志放在根目录之外，或放在相应的子目录中。根目录下只能有下表中的七个目录。

以下示例使用 PowerShell 7，路径以本次 Windows 交付为例。Linux 下使用 `office-v6-linux-amd64` 和 Linux 绝对路径，参数相同。

```powershell
$bin = "$PWD\dist\n37\office-v6-windows-amd64.exe"
$root = 'G:\OfficeOS\v6'
$pub = "$PWD\.local\factory.pub"
Get-FileHash -Algorithm SHA256 -LiteralPath $bin, $pub
& $bin -root $root -init
if ($LASTEXITCODE) { throw '初始化失败' }
```

**首次导入 v5 数据时，请先完成[迁移](#从-v5-迁移)。** 启动服务或执行 `list` 等管理命令会创建 `var/lib/control`，之后无法向该目录导入。

### FHS 目录权限

`-init` 为根目录和七个一级目录请求 `0750` 权限。Linux 实际权限受 umask 影响，已有目录保留原权限。服务账号需要读、写和进入目录的权限。Windows 按 ACL 检查列目录、创建文件、创建子目录和遍历权限。运行时还需能重命名、删除本账号写入的文件。

| 目录 | Linux 创建模式 | Windows 服务账号建议权限 | 用途和备份范围 |
| --- | --- | --- | --- |
| `bin` | `0750` | 修改 | 存放程序。保留版本和摘要 |
| `etc` | `0750` | 修改 | 直通配置、密钥、注册摘要和本机挂载索引。与 `sys` 同步备份 |
| `sys` | `0750` | 修改 | `assets`、本机安装包 `aips` 和钢印材料 `proofs` |
| `kb` | `0750` | 修改 | 知识库。按实际内容备份 |
| `work` | `0750` | 修改 | 工作文件和 `live` 下的公开成果。只将可公开的内容放入 `live` |
| `var` | `0750` | 修改 | 备份 `lib`、流量快照和所需日志。`cache` 可重新生成 |
| `tmp` | `0750` | 修改 | 解包和注册临时文件。不要在装卸期间清理 |

`stage` 从 `tmp` 向 `sys/proofs` 发布验证材料，注册接口从 `tmp` 向 `etc/registrations` 发布摘要。这三个目录需支持跨目录重命名，建议放在同一文件系统。不要使用符号链接替代目录。

### 启动参数

```powershell
# 新账期且确认此前用量为零时使用 0。重启时填写本账期累计字节数。
$used = 0
& $bin serve -root $root -pub $pub -port 18609 -used $used
```

从标准输出读取实际地址。默认访问 [首页](http://127.0.0.1:18609/)、[管理站](http://127.0.0.1:18609/admin) 和 [生产总站](http://127.0.0.1:18609/production)。后台运行时使用无窗口的进程管理器，分别记录标准输出和标准错误。停止前暂停写入，保存当前流量用量。发送 Ctrl+C 或 SIGTERM，等待服务退出。正常关闭最多等待请求处理 10 秒，并清理本次缓存目录。

| 命令或参数 | 默认值 | 说明 |
| --- | --- | --- |
| `serve` | 默认子命令 | 启动服务。读请求头超时 5 秒，写超时 30 秒，空闲连接超时 60 秒 |
| `-root` | 无 | 专用根目录的绝对路径 |
| `-init` | 关闭 | 创建缺少的目录后退出。不能与 `-check` 同用 |
| `-pub` | 无 | `serve`、`stage`、`-check` 和 `doctor` 所用的工厂公钥路径 |
| `-port` | `18609` | 取值为 0 至 65535。0 表示由系统分配端口 |
| `-used` | `0` | 本账期已用字节数。服务启动时读取一次，不自动从诊断快照恢复 |
| `-exit-on-eof` | 关闭 | 标准输入关闭时停止服务。仅在父进程保持输入管道打开时启用 |
| `-check` | 关闭 | 验证并输出挂牌清单后退出。清单不完整时退出码非零 |
| `stage -package` | 无 | 校验并暂存 `.aip.tar.gz`，输出注册 JSON，不执行包内程序 |
| `ticket -asset` | 无 | 按清单中的完整 URL 路径签发有效期 300 秒的读票 |
| `doctor --json` | 表格 | 输出机器可读的检查结果。`--quota-file` 指定流量快照 |
| `migrate-check`、`migrate` | 无 | `--manifest` 指定迁移清单。仅 `migrate` 还需要 `--root` |

## 从 v5 迁移

以下清单用于正式割接。本次压测只读取已导出的 N03 清单，未切换线上入口。

1. **确定迁移范围。** 记录 v5 的入口、启动参数、程序版本、流量用量和最后写入时间。备份原数据、配置和发布文件。确认有可用的恢复路径。迁移工具只处理清单内的管理记录，知识库、工作文件、AIP、直通资源和密钥需单独核对。
2. **核对清单。** 使用 `migrate-check` 预检。正式导出前暂停 v5 写入，记录最终清单的 SHA-256。若预检后数据发生变化，重新导出并预检最终清单。
3. **导入新根目录。** 完成 `-init` 后，确认 `var/lib/control` 不存在。运行以下命令。若目录已存在，保留原目录，核实其来源。需要重新导入时使用新的专用根目录。

```powershell
$manifest = $env:N03_MANIFEST
$preview = & $bin migrate-check --manifest $manifest
if ($LASTEXITCODE) { throw '清单校验失败' }
$preview | ConvertFrom-Json
if (Test-Path -LiteralPath "$root\var\lib\control") { throw '目标账本已存在' }
$result = & $bin migrate --root $root --manifest $manifest
if ($LASTEXITCODE) { throw '导入失败' }
if (($result -join '') -cne ($preview -join '')) { throw '导入报告与预检结果不一致' }
```

4. **核对分区和摘要。** 总数应等于导入、归档、待复核三项之和，`verified` 应等于 `total`。逐项比对源文件、各分区和报告的摘要。程序在 `var/lib` 下回读临时文件并重放事件，校验通过才重命名为 `control`。本次 [N03 报告](../N03-report.json) 的数值仅适用于该清单。

   | 文件 | N03 结果 |
   | --- | --- |
   | `events.jsonl` | 导入 20 条。系统维护 6、底座研发 8、重点设计 1、新 AIP 研发 5 |
   | `archive.json` | 归档原文 137 条 |
   | `quarantine.json` | 待复核原文 31 条 |
   | `report.json` | 188 条全部校验，含分区及报告摘要 |

5. **验证 v6。** 配置流量基数、公钥和装卸令牌，启动 v6。检查 `GET /v6/items`、三站页面、缓存和各应用钢印，运行 `doctor --json`。核对业务所需的文件与 AIP 服务。跨机挂牌只展示签名声明，无法代替应用进程的运行检查。
6. **切换入口。** 保持 v5 停写。将调用方切换到已核对的 v6 地址，确认读写结果后开放 v6 写入。记录时间、版本、清单摘要与首条新增事件。保留原 v5 数据和入口配置。
7. **回退。** 出现账本、钢印或业务差异时停止 v6 写入并备份现场。若尚无新增写入，恢复原入口后核对 v5 数据再恢复写入。若 v6 已接收写入，先逐条核对切换后的新增、修改和删除，完成回补并复核后再恢复 v5 写入。`rollback` 仅用于撤销指定归档批次，当前版本不提供自动反向迁移。

## 检查服务状态

在另一个终端使用相同的路径变量。`doctor` 只读检查，不启动服务，不取得账本写锁。只执行了 `-init` 时，缓存目录或账本可能还未创建。

```powershell
$url = 'http://127.0.0.1:18609'
Invoke-RestMethod "$url/api/v1/production/mounts"
Invoke-RestMethod "$url/api/v1/quota"
& $bin doctor --json --root $root --pub $pub --quota-file "$root\var\sg-outbound-quota.json"
$LASTEXITCODE
```

检查 `status` 和 `checks`。`PASS` 和仅有 `WARN` 时退出码均为 0，出现 `FAIL` 时退出码为 1。未显式指定快照时使用 `OFFICE_SG_QUOTA_FILE`。诊断结果含每项的 `name`、`status`、`detail` 及已验证应用的 `stamp_sha256`。

| 现象 | 处理方法 |
| --- | --- |
| 启动失败 | 核对监听地址、端口、目录权限、公钥和账本写锁。每个根目录只启动一个写进程 |
| `root` 或 `fhs/*` 失败 | 使用服务账号检查多余条目、目录类型和实际权限。`-init` 不修复已有权限 |
| `ledger` 失败 | 暂停写入并保留完整账本和快照。检查事件序号、摘要及重放结果。写入期间的异常先在停写后复查 |
| `partial=true` 或 `aip/*` 失败 | 对照应用 ID 检查公钥、注册摘要、验证材料和本机安装账本。使用原包重新验签，禁止手工修改摘要 |
| `quota` 告警或失败 | 核对 `Used` 字节数或 `used_gb`、文件修改时间和可选 `updated_at`。文件缺失、超过 15 分钟或超前 5 分钟以上会告警，格式错误或负值会失败 |
| `cache` 告警 | 检查 `var/cache` 磁盘占用及剩余空间。超过 5 GiB 或可用空间无法补足至 5 GiB 时告警。该项不统计进程内存 |
| HTTP 429 | 核对账期和剩余流量。默认限额为 10,000,000,000,000 字节。达到 80%、90%、100% 时输出日志 |

### 注册和注销 AIP

启动服务前，在服务端和装卸端配置相同的 `AIP_PORTAL_TOKEN`。使用与服务相同的公钥执行 `stage`。以下示例中的 `$pkg` 为原包路径。

```powershell
$body = & $bin stage -root $root -pub $pub -package $pkg
if ($LASTEXITCODE) { throw '验签失败' }
$app = $body | ConvertFrom-Json
$mount = "$url/api/v1/production/apps/$($app.app_id)/mount"
$headers = @{
  Authorization = "Bearer $env:AIP_PORTAL_TOKEN"
  'X-AIP-Stamp-SHA256' = $app.stamp_sha256
}
Invoke-RestMethod -Method Post -Uri $mount -Headers $headers -Body $body -ContentType 'application/json; charset=utf-8'
Invoke-RestMethod "$url/api/v1/production/mounts"
```

注册成功返回 200。核对 `partial=false`、应用 ID 和钢印摘要。需要注销时运行 `Invoke-WebRequest -Method Delete -Uri $mount -Headers $headers`，不传正文。返回 204 后重新查询，确认目标已移除。注销保留 `sys/proofs` 下的验证材料。

401 表示令牌未配置或不匹配。403 时检查应用 ID、摘要、签名与暂存材料。409 时核对同名本机安装或旧版本摘要。更换版本时先用旧摘要注销，再用新摘要注册。503 时检查文件读写和目录状态。

### 检查缓存和流量

- `/live/` 默认读取 `work/live/index.html`。未发布首页时显示内置页面。普通 GET 首次返回 `X-Office-Cache: miss`，再次访问返回 `hit`。带查询参数、Cookie、授权头或 JSON 路径的请求会绕过缓存。默认有效期 2 小时，文件变更时使用新版本路径。
- 缓存总容量 5 GiB，包含磁盘正文和内存副本，默认内存副本上限 64 MiB。公开文件、缓存命中和回源按响应正文字节计量。直通、管理接口和站点页面不计入。
- `/asset/<sha256>/<app>/<file>` 按 `etc/direct.json` 和 `sys/assets` 提供资源。`etc/direct.enabled` 为普通文件时启用直通，移除后回源。两条路径均校验票据。客户端传入 `Origin` 和 `Authorization: Bearer <ticket>`。签发端和服务端共用至少 32 字节的 `OFFICEOS_DIRECT_ROUTE_KEY`，未配置时使用或生成 `etc/direct.key`。

## 备份与恢复

1. 停止业务写入，记录 `/api/v1/quota` 的 `Used`。服务运行期间可用 `POST /v6/snapshot` 保存管理快照。确认退出后，再复制数据文件。
2. 将同一时点的 `var/lib`、`etc`、`sys`、`kb` 和 `work` 备份到根目录之外，保留程序、配置、公钥摘要、流量基数和原始清单。保留文件权限并核对备份摘要。快照不能替代完整的 `events.jsonl`。
3. 恢复前保留当前目录。使用同一组备份恢复账本及快照，核对钢印和应用版本。重启时传入核对后的 `-used`。确认自检、清单、管理记录和页面均正常后再开放写入。
4. 服务运行时通过 `/v6/items` 查询记录。离线维护时运行 `office-v6 help` 查看 `list`、`get`、`snapshot`、`archive`、`batch` 和 `rollback` 等命令。管理命令会打开账本，不能与服务共享写锁。

## 查看基准测试结果

2026 年 12 月 30 日，提交 `15f5ab4` 的 Windows 和 Linux 程序各完成 4 组测试。每组同时发起 1,000 个请求，8,000 个请求均成功。测试使用 Go 1.27.5，程序使用 `CGO_ENABLED=0` 构建。两台主机均有其他任务运行，数据仅用于本次回环测试的版本对比。

### 请求耗时

每组使用 1,000 个独立客户端，全部就绪后同时放行。`/`、`/admin`、`/production`、`/live/` 和 `/api/v1/production/mounts` 各 200 次。新连接包含建连时间。复用连接先访问 `/api/v1/quota`，最多同时预建 16 条连接，计时阶段不限制并发。两种方式均预热 `/live/`，预热请求不计入样本。

耗时从各客户端开始请求到读完并校验响应为止。要求 HTTP 200、页面标题和结束标记正确、缓存命中、清单完整且 ID 和钢印摘要相符。将 1,000 个耗时升序排列，取第 500、950、990 个值。每行均为一次实测，单位为毫秒。

| 主机 | 连接 | 挂牌数 | P50 | P95 | P99 | 错误数 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2060 Windows | 新建 | 0 | 337.85 | 499.67 | 514.12 | 0 |
| 2060 Windows | 复用 | 0 | 152.98 | 299.21 | 324.97 | 0 |
| 2060 Windows | 复用 | 1 | 5,822.68 | 7,993.88 | 8,017.88 | 0 |
| 2060 Windows | 复用 | 2 | 7,691.15 | 20,040.13 | 20,142.17 | 0 |
| 4060 Linux | 新建 | 0 | 250.66 | 309.95 | 312.56 | 0 |
| 4060 Linux | 复用 | 0 | 100.12 | 175.42 | 186.62 | 0 |
| 4060 Linux | 复用 | 1 | 1,328.35 | 2,413.79 | 2,523.65 | 0 |
| 4060 Linux | 复用 | 9 | 9,136.81 | 13,908.86 | 14,103.45 | 0 |

两端单款均为 `sys-compute-aip`。Windows 另挂 `hello-aip`，Linux 全量使用 N30 的 9 款原包。三站和挂牌接口每次调用 [Catalog.List](../gateway/registry.go) 复验已注册包。评估容量时应使用实际包数、大小和主机负载。4060 同一版本另一次 9 款挂牌实测的 P99 达 24.55 秒。排查超时时需同时查看服务端 30 秒写超时和客户端超时配置。空清单结果不能用于估算多应用生产响应时间。

Windows 原版 `74750a3` 同时新建 1,000 条连接时有 756 次连接被拒绝。当前版本首次调用 [Winsock listen](https://learn.microsoft.com/en-us/windows/win32/api/winsock2/nf-winsock2-listen) 时指定 `SOMAXCONN_HINT(2048)`，仍只绑定 IPv4 回环地址。该值是等待接受的连接队列提示值。Linux 沿用系统默认队列。

### 挂牌和注销

每轮并发注册全部应用，查询并核对完整清单，再并发注销全部应用并查询空清单。注册返回 200，注销返回 204。下表只统计连续 50 轮，单独的响应时间测试不计入注册和注销次数。

| 主机 | 每轮应用数 | 注册次数 | 注销次数 | 最终挂牌数 | 挂牌时自检 | 注销后自检 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2060 | 2 | 100 | 100 | 0 | 15/15 | 13/13 |
| 4060 | 9 | 450 | 450 | 0 | 22/22 | 13/13 |

两端每轮结束时 `partial=false`。`doctor --json` 使用当前进程 `/api/v1/quota` 的输出，检查了 N03 导入的 20 条事件和钢印。未连接线上流量探针，未启动 AIP 包内业务程序。

### 内存和 Goroutine

下表只统计 `serve` 进程，单位为 MiB。Windows 读取工作集和峰值工作集，Linux 读取 `/proc/<pid>/status` 的 `VmRSS` 和 `VmHWM`。启动值在收到监听地址时读取，峰值取本次采样中的最高记录。每 10 轮注销后读取一次当前值。

| 主机 | 启动 | 峰值 | 第 10 轮 | 第 20 轮 | 第 30 轮 | 第 40 轮 | 第 50 轮 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2060 | 10.46 | 121.70 | 56.24 | 53.04 | 52.61 | 52.30 | 51.80 |
| 4060 | 9.88 | 112.50 | 28.11 | 29.23 | 26.00 | 28.91 | 26.55 |

[进程内测试](../cmd/office-v6/stress_test.go) 在同一 Go 进程中运行客户端和服务端，使用同一把临时密钥为两款测试应用签名。两批各 1,000 个请求完成后，连续执行 50 轮装卸。每 10 轮执行两次 GC 并读取 `HeapAlloc`。关闭所有连接、监听器、缓存和账本后，最多等待 5 秒，再次读取 `runtime.NumGoroutine()`。

| 运行环境 | Goroutine 前后 | 压测前堆 / B | 第 10 轮 / B | 第 50 轮 / B | 清理后堆 / B |
| --- | --- | ---: | ---: | ---: | ---: |
| Windows，启用竞态检测 | 2 → 2 | 547,560 | 7,898,072 | 7,883,816 | 7,699,448 |
| Linux，未启用竞态检测 | 2 → 2 | 591,704 | 3,670,256 | 3,670,256 | 3,487,064 |

两端 Goroutine 增量均为 0，符合不超过 2 的要求。压测后堆占用仍高于启动值。第 10 至 50 轮未见持续增长。为识别明显的堆增长，测试另设 4 MiB 的回归阈值，比较第 50 轮与第 10 轮的差值。该阈值只用于测试。两端各在同一进程内连续复测 3 次，6 次 Goroutine 增量均为 0。有限轮次无法排除更小或更慢的内存泄漏。

### Go 基准测试

`BenchmarkMixedHTTP` 使用 `RunParallel` 访问空清单下的五个路径，包括客户端、回环 HTTP、服务端和响应校验。`ns/op` 表示总耗时除以操作数，`B/op` 表示每次操作分配的字节数。两项均不能替代请求耗时分位数或常驻内存。

| 主机及 CPU | 基准 | ns/op | B/op | allocs/op |
| --- | --- | ---: | ---: | ---: |
| 2060 i7-10750H | MixedHTTP-12 | 413,162 | 82,546 | 457 |
| 4060 i5-12600KF | MixedHTTP-16 | 227,090 | 83,034 | 375 |
| 2060 | Verify | 2,467 | 760 | 15 |
| 2060 | Reject/401 | 4,780 | 1,897 | 29 |
| 2060 | Reject/416 | 78,801 | 4,235 | 60 |
| 2060 | Hit/4096 | 6,070 | 4,548 | 15 |
| 2060 | Hit/524288 | 469,431 | 33,623 | 18 |
| 2060 | JSONBypass | 416.8 | 18 | 2 |
| 2060 | Account | 46.75 | 0 | 0 |
| 2060 | TenTBAlerts | 202.0 | 152 | 5 |
| 2060 | Route | 40,550 | 272 | 2 |

## 运行测试

使用 Go 1.25 或更高版本。Windows 竞态检测使用 GCC 14.2.0。为 5 GiB 缓存测试预留临时空间。Linux 本次在测试会话中使用 `ulimit -n 8192`，为客户端和服务端的并发连接预留文件描述符。

```sh
go list -m all
go vet ./...
go test -race -count=1 ./...
go test -race -v -count=1 -run '^TestStress$' ./cmd/office-v6
go test -bench=. -benchmem ./...
```

PowerShell 请写成 `go test '-bench=.' -benchmem ./...`，避免拆分参数。2060 全量测试通过 15 个包，`go list -m all` 只输出 `agi.local/office-v6`。4060 使用同一提交编译的 Linux 测试程序执行 `TestLoopbackListener`、`TestStress` 和 `BenchmarkMixedHTTP`。

### 使用交付程序和工厂原包复测

[二进制测试](../cmd/office-v6/stress_binary_test.go) 使用动态端口启动指定程序，自动初始化、迁移、暂存、压测、自检和关闭。请提供绝对路径，至少选择两个 ID 不同且由同一工厂签名的原包。Windows 以分号分隔路径，Linux 以冒号分隔。未设置 `N37_BINARY` 时跳过该项，默认 `TestStress` 仍完整运行。

```powershell
$env:N37_BINARY = $bin
$env:N20_PUB = $pub
$env:N03_MANIFEST = 'G:\exports\N03-manifest.json'
$env:N37_PACKAGES = 'G:\packages\sys-compute-aip.aip.tar.gz;G:\packages\hello-aip.aip.tar.gz'
go test -count=1 -v -run '^TestStressBinary$' ./cmd/office-v6
```

示例中的清单和包路径请替换为实际位置。自行构建时，在仓库根目录执行 `go build -trimpath -ldflags="-s -w" -o <输出路径> ./cmd/office-v6`，构建环境使用 `CGO_ENABLED=0`。运行竞态检测前恢复 `CGO_ENABLED=1`。
