# 在 4060 上使用 tenant-sandbox v0.5.0

使用租户工作台（tenant-workbench）查看本租户的流水线、运行容器自省并核对用量。服务仅监听 `127.0.0.1`，与命令行共用 4060 上的 Docker Engine、文件锁和账本。运行账号需要有 Docker 操作权限。实测环境为 Python 3.12 和 cgroup v2。参见 [v0.5.0 实测回执](receipts/4060-v05.json)、[v0.4.0 实测回执](receipts/4060-v04.json)和 [v0.3.0 实测回执](receipts/4060-v03.json)。

## 使用租户工作台

1. 在 4060 上[启动服务](#启动服务)，用同一台机器上的浏览器打开 `http://127.0.0.1:<port>/`。将 `<port>` 替换为启动时返回的端口。
2. 输入租户令牌，点击**登录**。可直接输入令牌或粘贴 `Bearer <token>`。服务端根据令牌确定租户。浏览器仅在当前页面内存中保存令牌。点击**退出登录**或重新加载页面即可清除会话。
3. 在**流水线图谱**中选择工位，查看**节点提示词**。点击**技能包**查看流水线的 `doc-check` 和当前工位的引用情况。点击**查看原文**读取完整内容。
4. 点击**运行容器自省**。自省完成后，页面显示运行 ID，按容器返回的清单更新图谱，并显示结算后的配额和账单。达到次数或时长上限时，页面显示 429、熔断原因和当前账单。
5. 在**实时配额**中查看已用次数和时长。在**账单 JSON**中查看累计用量和剩余额度。页面可见且未执行自省时，每 3 秒读取一次账单。点击**刷新**可立即更新。

租户共用公开的 `agent-maker` 流水线和 3 份工位提示词。沙箱按当前租户生成独立的技能文件。登录时，宿主机使用校验过的 AIP Boot 读取该租户的输入并生成清单，读取后删除临时目录，不启动容器、不计次。运行时，容器使用同一组输入重新生成清单。页面仅加载本站的 [workbench.html](workbench.html) 和 [workbench.js](workbench.js)。

宿主机和容器的输入目录不同，节点 `Config` 和 `manifest_sha256` 可能不同。核对阅读内容时，请比较图谱的节点及连线、工位提示词和技能包。核对运行记录时，请使用容器返回的 `manifest_sha256`。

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

## 启动服务

在 4060 上执行以下命令。示例为三个租户分别生成临时令牌，使用系统分配的端口。也可以通过 `--port` 指定空闲的本地测试端口（1024 至 65535）。请勿占用线上端口。

```sh
cd /srv/office/tenant-sandbox
TENANT_A_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_B_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_C_TOKEN=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
TENANT_A_TOKEN="$TENANT_A_TOKEN" TENANT_B_TOKEN="$TENANT_B_TOKEN" TENANT_C_TOKEN="$TENANT_C_TOKEN" python3 -B tenant_api.py --port 0 &
api_pid=$!
```

启动成功后，标准输出返回 `version`、`host` 和 `port`。令牌缺失、格式错误或重复时，服务启动失败。每个租户只使用自己的令牌。令牌由服务启动时读取，修改后需重启服务。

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

不同租户的请求可并发执行。同一租户的命令持有该租户的文件锁，直至结算和清理完成。`run-inspect` 检查本租户配额，启动一个容器，运行固定示例 `agent-maker` 的自省，结算用量并清理本次容器、卷和示例目录。每次成功启动计一次，重复提交会重新计算用量。查询配额和账单不增加用量。已通过 `up` 启动容器时，请先执行 `down`。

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
| 429 | 次数或时长已用尽。返回 `error`、`reason`、本租户的 `bill` 和 `exit_code: 4`。服务继续运行 |
| 500 | 沙箱命令执行失败。请检查服务标准错误输出 |

命令行退出码为 `0` 表示成功，`1` 表示运行失败，`2` 表示启动参数或令牌配置错误，`4` 表示配额已用尽。HTTP 429 对应 `tenant_ctl.py run-inspect` 的退出码 4。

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

将 `tenant-a` 替换为 `tenant-b` 或 `tenant-c` 即可管理其他租户。`up` 构建镜像并按镜像 ID 启动容器。同名容器或数据卷已存在时，创建失败。`inspect` 输出完整的 `aip-inspect/v1` 清单。`down` 结算时长并按运行 ID 清理资源。容器自动退出后，仍需执行 `down`。

## 设置租户配额和导出账单

每个租户默认最多启动 100 次，累计运行 36,000 秒。宿主机管理员可在容器清理后使用 `limit` 修改任一上限。参数为非负整数，设置为 0 会拒绝启动。调整上限保留已用额度。以下命令设置默认上限，并将当前账单导出为 JSON。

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
| `/app/aip` | 按 SHA-256 校验的公开示例 agent-maker 的 aip.yaml、3 个工位的 AGENTS.md 和按本租户渲染的 skills/doc-check/SKILL.md | 只读 |
| `/output` | 本租户的 Docker 命名卷，使用 tmpfs，限额 64 MiB | 读写，容器停止时清空 |
| `/tmp` | 独立 tmpfs，限额 16 MiB | 读写，容器停止时清空 |

脚本从 `/srv/office/workspaces/agi-factory-v2/agent-maker/` 读取指定文件，校验本目录的 [doc-check.md](doc-check.md) 后将其中的 `{{tenant}}` 替换为租户 ID。工具、示例和技能模板的 SHA-256 见 [tenant_ctl.py](tenant_ctl.py)。版本变化时须核对发布原件并更新摘要。构建只向 Docker 发送 [Dockerfile](Dockerfile)。

每个容器最多使用 0.5 个 CPU、256 MiB 内存和 64 个进程。启动时读取 `cpu.max`、`memory.max` 和 `pids.max`，配置不符时清理本次资源。运行 ID、配额、清单摘要和销毁记录保存在宿主机 `~/.local/state/office-tenant-sandbox/quota.jsonl`。

## 适用范围

原型使用 4060 现有的 Docker 守护进程。三个容器分别使用 UID 41001、41002 和 41003，根文件系统只读，禁用外部网络，移除全部 Linux capabilities。容器不挂载宿主机工作区、HOME 或 Docker 套接字。仅用于固定公开示例的自省。账单只统计用量。未配置每租户独立的 Rootless Docker 守护进程、长期输出存储或金额结算，未接入线上认证或内部自省接口。
