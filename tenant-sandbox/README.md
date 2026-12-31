# 在 4060 上使用 tenant-sandbox v0.7.0

部署、日常检查、故障处理和恢复步骤请参见[多租户托管底座运维与安全边界手册](OPS.md)。沙箱空闲时，在 4060 的 `/srv/office/tenant-sandbox` 目录下执行 `python3 -B health_check.py`。退出码为 0 表示检查通过。参见 [4060 自检回执](receipts/4060-health.json)。

管理员可以使用 `tenant_ctl.py` 管理和迁移租户，使用 `tenant_reaper.py` 回收超时容器。租户使用工作台或 HTTP API 查看自己的 AIP 自省清单、运行自省和查询账单。服务只监听 `127.0.0.1`。参见 [v0.7.0 回收和迁移回执](receipts/4060-v07.json)和 [v0.6.0 租户管理回执](receipts/4060-v06.json)。

## 回收超时容器

在 4060 上使用与控制程序相同的账号执行以下命令。默认扫描一次。指定 `--interval 60` 时，程序在前台运行，每次扫描结束后等待 60 秒再扫描。按 Ctrl+C 退出。默认未启用定时任务。

```sh
cd /srv/office/tenant-sandbox
python3 -B tenant_reaper.py
python3 -B tenant_reaper.py --interval 60
```

回收器只处理带有 `office.tenant.sandbox=1` 标签的容器。从 Docker 的 `StartedAt` 开始计算，超过 `office.tenant-sandbox.lifetime-us` 指定的微秒数后，回收仍在运行或已退出的容器。未设置时限标签时，默认值为 1,800 秒。时限必须大于 0 且不超过 1,800 秒。旧版本启动的无此沙箱标签的容器仍需使用 `down` 清理。

回收前再次核对完整容器 ID、启动时间、名称和标签。对于带运行 ID 的容器，回收器还会核对账本和输出卷，按 `down` 的方式结算并删除本次运行资源。租户锁被占用时跳过本次回收。对于只有沙箱标签、没有运行 ID 的超时容器，仅强制删除该容器，保留卷。请勿给其他容器添加此标签。

命令返回 `reaped`、`skipped` 和 `errors`。单次扫描出现错误时，退出码为 1。可在 `~/.local/state/office-tenant-sandbox/quota.jsonl` 中按容器 ID 查询 `reap_requested`、`reaped` 和 `reap_failed` 事件。

## 导出租户并恢复到新租户

使用管理员账号执行以下命令。示例将已注册 AIP 的 `tenant-e` 恢复为 `tenant-e-restored`。导出和恢复均保留原租户。如有未结算的运行，请先执行 `down`。

```sh
cd /srv/office/tenant-sandbox
python3 -B tenant_ctl.py tenant-export tenant-e --out "$HOME/tenant-e.tar.gz"
sha256sum "$HOME/tenant-e.tar.gz"
python3 -B tenant_ctl.py tenant-restore "$HOME/tenant-e.tar.gz" --as tenant-e-restored
python3 -B tenant_ctl.py bill tenant-e-restored
python3 -B tenant_ctl.py catalog tenant-e-restored
python3 -B tenant_ctl.py run-inspect tenant-e-restored
```

1. 导出时，指定沙箱状态目录以外的新文件。命令返回整包的 `sha256`。传输完成后，将 `sha256sum` 的结果与导出时的值进行比较。请仅恢复来源可信且校验一致的备份。
2. 恢复时，指定未使用的新租户 ID。程序校验包内的 `sha256.json` 和文件列表，重新分配 UID，创建独立的 `office-aip-{id}` 工作卷并签发新令牌。请妥善保存返回的 `token`。恢复操作不启动容器、不计费。
3. 使用 `bill` 检查配额、累计次数和已结算微秒数。使用 `catalog` 查看已注册的清单。执行 `run-inspect` 会启动容器并增加一次用量，请在核对历史账单后执行。

备份包含 `config.json`、`ledger.json` 和本租户的 `history.jsonl`。已注册 AIP 时，还包含 `catalog.json` 和 `workspace/` 下当前版本的全部目录和文件。历史事件保留原租户名和运行 ID，恢复后保存在新租户目录的 `history.jsonl` 中。新事件继续写入宿主机的 `quota.jsonl`，再次导出时合并。备份中不含令牌、令牌摘要、工作卷归属标识或临时输出卷。

仅支持管理员创建且未吊销的租户。压缩包及解压后的 tar 文件均不得超过 64 MiB。AIP 大小、文件数和目录层级限制与注册时相同。拒绝包含符号链接、硬链接、特殊文件、重复路径、绝对成员路径或 `..` 分量的归档。导出和恢复均不会覆盖已有文件或租户。

## 创建租户并注册 AIP

在 4060 上使用有 Docker 操作权限的同一账号执行以下命令。实测环境为 Python 3.12、Docker Engine 29.10.2 和 cgroup v2。Docker 需要支持 `volume-subpath`。

```sh
cd /srv/office/tenant-sandbox
python3 -B tenant_ctl.py tenant-create tenant-d --max-runs 10 --max-seconds 600
python3 -B tenant_ctl.py tenant-register-aip tenant-d /srv/office/workspaces/agi-factory-v2/factory-v2
python3 -B tenant_api.py --port 0
```

1. 创建租户时，指定累计启动次数和运行秒数上限。两个参数均为非负整数。租户 ID 以小写字母开头，可包含小写字母、数字和连字符，最多 63 个字符。`lock`、`lifecycle` 和示例租户 `tenant-a`、`tenant-b`、`tenant-c` 为保留名称。重复开户不会重置账单。
2. 从开户结果中获取 `token`。命令同时返回租户 ID、独立的 UID 和工作卷名称。令牌由 32 个随机字节生成，仅在创建或轮换时返回一次。请勿将输出写入日志或回执。宿主机的 `~/.local/state/office-tenant-sandbox/tenants.json` 只保存令牌摘要、UID 和卷归属标识。
3. 注册时，指定包含 `aip.yaml` 或 `aip.json` 的本地目录。仅选择准备提供给该租户的文件。管理员可指定绝对路径或相对路径。路径不得包含 `..` 分量或反斜杠。源路径逐级打开，禁止符号链接。目录内拒绝符号链接、硬链接文件和特殊文件。不得导入沙箱状态目录。单次导入最多 1,024 个文件及子目录，子目录最多 32 层，文件总大小不超过 16 MiB。
4. 注册命令将文件复制到本租户工作卷的新目录，按配额启动容器，运行 `aipboot-v0.8 inspect /app/aip`。成功后，返回 `run_id`、`inspect` 和 `bill`。只有自省和结算成功后才更新 `catalog.json` 并替换旧版本。源目录的后续修改不会影响已注册版本。启动容器后自省失败仍计费，导入阶段拒绝的请求不计次。
5. 启动服务后，使用返回的端口[打开工作台](#使用租户工作台)。服务运行期间可以在另一终端开户、注册、轮换和吊销，无需重启。首次注册前可查询身份、配额和账单，读取清单和运行自省返回 HTTP 409。

## 轮换令牌和吊销租户

在 4060 的沙箱目录中执行以下命令。管理员命令仅限本机 CLI，HTTP API 不提供管理接口。

```sh
python3 -B tenant_ctl.py token-rotate tenant-d
python3 -B tenant_ctl.py tenant-revoke tenant-d
```

轮换完成后，旧令牌立即失效，返回 HTTP 401。使用新令牌重新登录。轮换不会改变配额、用量或 AIP。服务按请求读取令牌摘要，执行租户命令前在文件锁内再次校验。

吊销时，控制程序等待正在执行的命令结束，停用令牌，结算和清理通过 `up` 启动的容器。吊销后，原令牌访问 `/me` 及全部租户接口均返回 HTTP 401。其他租户访问该租户的接口返回 HTTP 403。管理员无法重新启动该租户的容器、注册 AIP 或轮换令牌，仍可使用 `bill` 查看账单。吊销保留租户记录、账本和工作卷。回执中的 `tenant-d` 为本次实测创建，核验后已单独清理。

## 使用租户工作台

1. 在 4060 上启动服务，用同一台机器上的浏览器打开 `http://127.0.0.1:<port>/`。将 `<port>` 替换为启动时返回的端口。
2. 输入租户令牌，点击**登录**。可直接输入令牌或粘贴 `Bearer <token>`。服务端根据令牌确定租户。浏览器仅在当前页面内存中保存令牌。点击**退出登录**或重新加载页面即可清除会话。
3. 在**流水线图谱**中选择工位，查看**节点提示词**。有子图时，按清单顺序显示图 ID 和工位 ID。点击**技能包**查看技能文件和当前工位的引用情况。有多个文件时可从下拉列表选择。点击**查看原文**读取完整内容。
4. 点击**运行容器自省**。自省完成后，页面显示运行 ID，按容器返回的清单更新图谱，并显示结算后的配额和账单。达到次数或时长上限时，页面显示 429、熔断原因和当前账单。
5. 在**实时配额**中查看已用次数和时长。在**账单 JSON**中查看累计用量和剩余额度。页面可见且未执行自省时，每 3 秒读取一次账单。点击**刷新**可立即更新。

新租户登录时直接读取注册成功的容器自省清单，不启动容器、不计次。运行自省时，容器只读挂载相同版本的 AIP。工作台仅加载本站的 [workbench.html](workbench.html) 和 [workbench.js](workbench.js)。

三个示例租户仍使用公开的 `agent-maker` 和按租户生成的 `doc-check`。仅示例租户在宿主机上生成预览。预览和容器的输入目录不同，节点 `Config` 和 `manifest_sha256` 可能不同。核对运行记录时，请使用容器返回的摘要。参见 [v0.5.0 回执](receipts/4060-v05.json)、[v0.4.0 回执](receipts/4060-v04.json)和 [v0.3.0 回执](receipts/4060-v03.json)。

## 验证多租户生命周期

在 4060 上确认三个租户均空闲，且没有其他程序使用沙箱。每个租户至少需要剩余 2 次和 10 秒配额。执行以下命令，复验程序会自行启动和停止回环服务。

```sh
cd /srv/office/tenant-sandbox
python3 -B verify_lifecycle.py
```

执行成功后，程序退出码为 0，标准输出返回 JSON，`result` 为 `PASS`。执行失败时程序返回非零退出码，错误信息写入标准错误输出。每个租户实际启动两次，保留累计用量和事件记录。复验期间请勿修改租户上限。

| 字段 | 验证内容 |
| --- | --- |
| `cross_tenant` | 每个租户用自己的令牌访问其他两个租户的配额、账单和自省接口，18 次请求均返回 403 |
| `last_slot` | 将每个租户的剩余次数设为 1，并发提交 6 次自省请求。每个租户各收到一次 200 和一次 429，拒绝原因是 `max_runs` |
| `seconds_denied` | 恢复原次数上限，将时长上限设为 0。三个租户均收到 429，拒绝原因是 `max_seconds`。两类拒绝均返回退出码 4，不增加用量 |
| `after_restore`、`overlap` | 恢复原上限后，三个租户再次并发自省。两轮均按 Docker 启停时间核对三个容器同时运行的时长。另记录三条 `docker exec` 命令的重叠时间，单位为微秒 |
| `events`、`final_bills`、`final_quota` | 按运行 ID 核对启动、自省、结算和销毁事件。账单与配额接口、宿主机账本一致，`active_run` 为空 |
| `cleanup` | 核对沙箱容器、卷、运行目录、服务和控制进程、已记录的进程 ID 和监听端口。保留镜像、账本、日志和锁文件 |

复验程序在退出时恢复原上限。主机断电或进程被强制终止时，可从 `quota.jsonl` 核对上次配额及运行 ID。使用 `down` 结算仍存在的租户容器，使用 `limit` 恢复原上限。

## 启用三个示例租户

在 4060 上执行以下命令。示例为三个租户分别生成临时令牌，使用系统分配的端口。也可以通过 `--port` 指定空闲的本地测试端口（1024 至 65535）。请勿占用线上端口。

```sh
cd /srv/office/tenant-sandbox
TENANT_A_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_B_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_C_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_A_TOKEN="$TENANT_A_TOKEN" TENANT_B_TOKEN="$TENANT_B_TOKEN" TENANT_C_TOKEN="$TENANT_C_TOKEN" python3 -B tenant_api.py --port 0 &
api_pid=$!
```

启动成功后，标准输出返回 `version`、`host` 和 `port`。省略全部三个环境变量时仅启用管理员创建的租户。示例令牌只设置一部分、格式错误或重复时，服务启动失败。示例令牌由服务启动时读取，修改后需重启服务。

## 调用 API

先调用 `/me`，将 `{id}` 替换为返回的租户 ID。以下接口除健康检查外，均需在请求头中设置 `Authorization: Bearer <token>`。无需传入查询参数和请求体。请求成功时返回 HTTP 200 和 JSON 数据。

| 请求方法 | 请求路径 | 响应参数 |
| --- | --- | --- |
| GET | `/health` | `status` 为 `ok`，`version` 为服务版本。仅检查 HTTP 服务 |
| GET | `/me` | `tenant` 为令牌所属租户 |
| GET | `/tenants/{id}/catalog` | `tenant` 和 `inspect`。自省清单包含图谱、工位提示词和技能包 |
| GET | `/tenants/{id}/quota` | `tenant`、`limits`、`runs`、`total_seconds`、`remaining_runs`、`remaining_seconds` |
| POST | `/tenants/{id}/run-inspect` | `tenant`、`run_id`、`inspect` 和结算后的 `bill`。其中 `inspect` 为本次运行生成的完整 `aip-inspect/v1` 清单 |
| GET | `/tenants/{id}/bill` | 当前租户的完整账单，与 `tenant_ctl.py bill` 输出的字段一致 |

不同租户的自省请求可并发执行。同一租户的命令持有该租户的文件锁，直至结算和清理完成。`run-inspect` 检查本租户配额，启动一个容器，读取本租户的 AIP，结算用量并清理本次容器和输出卷。每次成功启动计一次，重复提交会重新计算用量。查询配额和账单不增加用量。已通过 `up` 启动容器时，请先执行 `down`。

### 请求示例

在同一终端中，将 `<port>` 替换为启动时返回的端口。以下示例使用租户 A 的令牌。

```sh
base='http://127.0.0.1:<port>'
tenant_a_request() {
  printf 'Authorization: Bearer %s\n' "$TENANT_A_TOKEN" | curl -fsS -H @- "$@"
}
curl -fsS "$base/health"
tenant_a_request "$base/me"
tenant_a_request "$base/tenants/tenant-a/catalog"
tenant_a_request "$base/tenants/tenant-a/quota"
tenant_a_request -X POST "$base/tenants/tenant-a/run-inspect"
tenant_a_request "$base/tenants/tenant-a/bill" -o tenant-a.json
```

使用完毕后，执行以下命令停止服务。服务收到 SIGTERM 或 SIGINT 后，等待当前请求处理完毕再退出。

```sh
kill -TERM "$api_pid"
wait "$api_pid"
unset TENANT_A_TOKEN TENANT_B_TOKEN TENANT_C_TOKEN
```

### HTTP 状态码和退出码

| HTTP 状态码 | 说明 |
| --- | --- |
| 400 | 租户接口收到非空请求体或不支持的传输编码 |
| 401 | 未提供有效的 Bearer 令牌，或重复设置 Authorization 请求头 |
| 403 | 令牌所属租户与路径中的租户不一致。仅返回 `{"error":"Forbidden"}`，不读取目标租户账本或执行自省 |
| 404、405 | 路径不存在，或 GET、POST 与接口要求不符 |
| 409 | 租户尚未注册 AIP |
| 429 | 次数或时长已用尽。返回 `error`、`reason`、本租户的 `bill` 和 `exit_code: 4`。服务继续运行 |
| 500 | 沙箱命令执行失败。请检查服务标准错误输出 |

命令行退出码为 `0` 表示成功，`1` 表示运行失败，`2` 表示参数或令牌配置错误，`3` 表示令牌失效或租户已吊销，`4` 表示配额已用尽，`5` 表示尚未注册 AIP。

## 验证三个租户的文件隔离

```sh
cd /srv/office/tenant-sandbox
python3 tenant_ctl.py verify
```

命令依次启动 `tenant-a`、`tenant-b` 和 `tenant-c`，分别向各自的 `/output/owner` 和随机命名的文件写入标记。三个容器各执行一次 `aipboot-v0.8 inspect /app/aip`。脚本核对清单、挂载点和 cgroup 限额，确认每个容器只能读取自己的标记。验证完成后，脚本删除本次容器、数据卷和示例目录，并将 JSON 输出到标准输出。旧版双租户结果参见 [v0.2.0 实测回执](receipts/4060.json)。

## 单独管理租户

```sh
python3 tenant_ctl.py up tenant-a
python3 tenant_ctl.py inspect tenant-a
python3 tenant_ctl.py down tenant-a
```

如需在一次命令中完成启动、自省、结算和清理，可直接执行 `python3 tenant_ctl.py run-inspect tenant-a`。

将 `tenant-a` 替换为 `tenant-b` 或 `tenant-c` 即可管理其他租户。`up` 构建镜像并按镜像 ID 启动容器。同名容器或数据卷已存在时，创建失败。`inspect` 输出完整的 `aip-inspect/v1` 清单。`down` 结算时长并按运行 ID 清理资源。容器自动退出后，可等待回收器处理，也可以执行 `down`。

## 设置租户配额和导出账单

示例租户默认最多启动 100 次，累计运行 36,000 秒。新租户使用开户时指定的上限。宿主机管理员可在容器清理后使用 `limit` 修改任一上限。参数为非负整数，设置为 0 会拒绝启动。调整上限保留已用额度。以下命令设置默认上限，并将当前账单导出为 JSON。

```sh
python3 tenant_ctl.py limit tenant-a --max-runs 100 --max-seconds 36000
python3 tenant_ctl.py bill tenant-a > tenant-a.json
python3 tenant_ctl.py bill tenant-b > tenant-b.json
python3 tenant_ctl.py bill tenant-c > tenant-c.json
```

| 账单字段 | 说明 |
| --- | --- |
| `limits.max_runs`、`limits.max_seconds` | 累计启动次数和运行时长上限 |
| `runs`、`total_seconds` | Docker 已启动的次数和累计秒数，含当前运行 |
| `remaining_runs`、`remaining_seconds` | 剩余次数和秒数，最低为 0 |
| `active_run`、`settled_us` | 待结算的运行 ID 和已结算的累计微秒数 |
| `imported_runs`、`imported_us` | 已计入累计用量的旧版次数和估算时长（微秒） |

`up`、`run-inspect` 和 `verify` 在构建镜像、创建容器和卷之前检查配额。达到任一上限时，命令向标准错误输出包含 `reason` 和账单的 JSON，**退出码为 4**。`max_runs` 表示次数用尽，`max_seconds` 表示时长用尽。拒绝启动不增加用量。`verify` 先锁定并检查三个租户，通过后各计一次。单次运行的 `sleep` 时长取 1,800 秒和剩余秒数中的较小值。账单使用 Docker 的 `StartedAt` 和 `FinishedAt`，包含启动和退出开销，实际时长可能略超设置值。

每个租户的账本保存在宿主机 `~/.local/state/office-tenant-sandbox/<租户>/ledger.json`。控制程序持有文件锁时检查配额并原子替换账本。首次升级按旧版 `quota.jsonl` 中配对的 `started` 和 `destroyed` 时间估算历史用量。备份和恢复时同时保留账本和事件日志。

[v0.2.0 实测回执](receipts/4060.json)中的 `bills` 为双租户验证后的账单。`quota_checks` 记录单独调整 `tenant-b` 上限后的实际命令结果，包括次数用尽、时长用尽和 `tenant-a` 继续自省。`final_bills` 为恢复原上限后的账单。`cleanup` 列出最终剩余的容器和卷。

## 挂载目录和资源限制

| 容器路径 | 内容 | 权限 |
| --- | --- | --- |
| `/usr/local/bin/aipboot-v0.8` | 4060 的 `/srv/office/workspaces/agi-factory/bin/aipboot-v0.8` | 只读 |
| `/app/aip` | 新租户的 `office-aip-{id}` 命名卷中本次自省对应的子目录，或示例租户的固定输入 | 只读 |
| `/output` | 本租户的 Docker 命名卷，使用 tmpfs，限额 64 MiB | 读写，容器停止时清空 |
| `/tmp` | 独立 tmpfs，限额 16 MiB | 读写，容器停止时清空 |

工作卷使用 Docker local 驱动，绑定到 `~/.local/state/office-tenant-sandbox/{id}/workspace`。备份时同时保留注册表、租户目录和事件日志。示例租户从 `/srv/office/workspaces/agi-factory-v2/agent-maker/` 读取指定文件，校验本目录的 [doc-check.md](doc-check.md) 后将其中的 `{{tenant}}` 替换为租户 ID。工具、示例和技能模板的 SHA-256 见 [tenant_ctl.py](tenant_ctl.py)。构建只向 Docker 发送 [Dockerfile](Dockerfile)。

每个容器最多使用 0.5 个 CPU、256 MiB 内存和 64 个进程。启动时读取 `cpu.max`、`memory.max` 和 `pids.max`，配置不符时清理本次资源。运行 ID、配额、清单摘要和销毁记录保存在宿主机 `~/.local/state/office-tenant-sandbox/quota.jsonl`。

## 适用范围

沙箱使用 4060 现有的 Docker 守护进程。三个示例租户分别使用 UID 41001、41002 和 41003，新租户从 41004 起分配。根文件系统只读，禁用外部网络，移除全部 Linux capabilities。容器不挂载宿主机 HOME、原始导入目录或 Docker 套接字。自省只编译流水线并读取提示词和技能，不运行工位或导入目录中的脚本。账单只统计用量。未配置每租户独立的 Rootless Docker 守护进程、长期输出存储或金额结算，未接入线上认证或内部自省接口。
