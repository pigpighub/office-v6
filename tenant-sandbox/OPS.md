# 多租户托管底座运维与安全边界手册

本文适用于 4060 上的 tenant-sandbox v0.7.0。管理员在宿主机上管理租户、配额、工作卷和备份。租户使用本机工作台或 HTTP API 查看自己的清单、运行自省和查询账单。自省仅编译 AIP、读取提示词和技能文件，不执行工位、导入目录中的脚本或生产任务。

## 检查运行环境

在 4060 上使用部署账号执行以下命令。检查前等待租户运行结束。无需启动 HTTP 服务。

```sh
cd /srv/office/tenant-sandbox
python3 -B health_check.py
```

命令向标准输出写入一份 JSON。全部通过时，`result` 为 `PASS`，退出码为 `0`。检查失败、资源占用或无法获取锁时，`result` 为 `FAIL`，退出码为 `1`。时间使用 UTC。参见 [4060 自检回执](receipts/4060-health.json)。

| 检查项 | 通过条件 |
| --- | --- |
| `docker` | 当前账号可读取 Docker 服务端版本，cgroup 版本为 2 |
| `sdk` | 宿主机 SDK 为指定路径下的可执行文件，路径不经过符号链接。容器内外的 SHA-256 均与 `tenant_ctl.BOOT_HASH` 一致，容器挂载表中目标路径包含 `ro` |
| `idle` | 沙箱标签、运行标签、自检标签和沙箱镜像对应的容器均为 0，包括已停止的容器。带运行标签的输出卷为 0。保留租户工作卷 |
| `ledgers` | 至少有一份账本。当前租户与账本目录一致，无待结算运行。配额及用量为非负整数，启动、结算以及旧版导入的次数和微秒数与事件记录一致 |

脚本使用本地镜像启动一个无网络、只读、退出后自动删除的临时容器，读取 SDK 摘要和 `/proc/self/mountinfo`。不拉取镜像、不挂载租户数据、不消耗配额。检查容器和账本时尝试获取宿主机的排他锁。锁被占用时返回 `checks.lock`。脚本不回收业务容器，不修改账本，也不检查 HTTP 可用性。正常使用 `up` 的租户同样会使空闲检查失败。

如需保存回执，请在沙箱目录下执行以下命令。文件名包含 UTC 时间，子 Shell 保留自检退出码。

```sh
(
  umask 077
  mkdir -p receipts
  python3 -B health_check.py > "receipts/4060-health-$(date -u +%Y%m%dT%H%M%SZ).json"
)
```

## 部署服务

### 前提条件

- 4060 实测环境为 Ubuntu 24.04、Python 3.12.3、Docker Engine 29.10.2 和 cgroup v2。使用 Python 标准库。Docker 需支持 BuildKit、`volume-subpath`、local 卷和 tmpfs。
- 使用具备本机 Docker 操作权限的同一账号部署和运行。确认 Docker 上下文指向本机。切换账号或使用 `sudo` 运行控制程序会改变状态目录。
- 准备 [Dockerfile](Dockerfile) 指定摘要的 Ubuntu 24.04 基础镜像和下表中的 SDK。首次构建需要本机已有基础镜像或能访问对应镜像仓库。仅在使用示例租户时需要 `/srv/office/workspaces/agi-factory-v2/agent-maker` 和 `doc-check.md`。

| 位置 | 内容 |
| --- | --- |
| `/srv/office/tenant-sandbox` | 程序、Dockerfile、工作台、文档和回执 |
| `/srv/office/workspaces/agi-factory/bin/aipboot-v0.8` | SDK 可执行文件，SHA-256 为 `d560b5a727e9c4455305dfac4ce88707c7fc4ecf7122b665eff893895465b3f5` |
| `~/.local/state/office-tenant-sandbox` | 注册表 `tenants.json`、宿主机事件日志 `quota.jsonl`、锁和租户目录 |
| 状态目录下的 `<id>/` | 账本 `ledger.json`、清单 `catalog.json`、工作目录 `workspace/` 和异名恢复时导入的 `history.jsonl` |

### 安装程序

1. 首次部署时，在 4060 的本仓库 `tenant-sandbox` 源码目录下执行以下命令。升级前请先按[升级和回退](#升级和回退)保留原版本。目标目录的上级目录需允许部署账号写入。

   ```sh
   set -e
   umask 077
   target=/srv/office/tenant-sandbox
   install -d -m 700 "$target" "$target/receipts"
   install -m 600 Dockerfile tenant_ctl.py tenant_api.py tenant_backup.py tenant_reaper.py \
     health_check.py verify_lifecycle.py workbench.html workbench.js doc-check.md README.md OPS.md "$target/"
   cd "$target"
   python3 -B tenant_ctl.py --version
   docker info --format '{{.ServerVersion}} {{.CgroupVersion}}'
   sha256sum /srv/office/workspaces/agi-factory/bin/aipboot-v0.8
   docker build --provenance=false -t office-tenant-sandbox:v0.8 - < Dockerfile
   ```

   镜像标签 `v0.8` 对应 SDK 版本。控制程序返回 `v0.7.0`。构建上下文仅包含 Dockerfile。

2. 首次使用时，按下一节创建实际租户。开户后即有账本和锁文件。已有租户时直接执行自检。请勿通过重新开户或删除日志修复缺失的账本。
3. 在沙箱目录执行 `python3 -B tenant_api.py --port 0`。服务在前台运行，启动结果包含 `version`、`host` 和实际分配的 `port`。也可指定 1024 至 65535 内的空闲端口。
4. 在同一台主机上访问 `http://127.0.0.1:<port>/health`。返回 HTTP 200、`status: ok` 和版本号表示 HTTP 服务可用。在浏览器中打开 `http://127.0.0.1:<port>/`，使用租户令牌登录。按 Ctrl+C 或向该服务进程发送 SIGTERM，等待当前请求结束后退出。

## 管理租户

以下命令均在 4060 的 `/srv/office/tenant-sandbox` 目录下执行。示例使用 `team-a`，请替换为实际租户 ID。ID 以小写字母开头，最多 63 个字符，可包含小写字母、数字和连字符。`lock`、`lifecycle` 和 `tenant-a` 至 `tenant-c` 为保留名称。

### 创建租户和注册 AIP

```sh
python3 -B tenant_ctl.py tenant-create team-a --max-runs 10 --max-seconds 600
python3 -B tenant_ctl.py tenant-register-aip team-a /srv/office/workspaces/agi-factory-v2/factory-v2
python3 -B tenant_ctl.py catalog team-a
python3 -B tenant_ctl.py bill team-a
```

1. 开户结果包含租户 ID、UID、工作卷和一次性显示的 `token`。将令牌交给对应租户。禁止将含令牌的输出写入日志、回执或版本库。宿主机只保存令牌摘要。
2. 仅注册允许该租户读取的 AIP。源目录应包含 `aip.yaml` 或 `aip.json`。最多 1,024 个文件和子目录，子目录最多 32 层，文件合计不超过 16 MiB。禁止导入状态目录、符号链接、硬链接文件、特殊文件和含 `..` 分量或反斜杠的路径。
3. 注册时将文件复制到租户工作卷的新目录。容器自省和结算成功后更新清单，再移除旧版本。重新注册前请保留需要恢复的版本。修改源目录不会更新已注册的文件。

### 轮换令牌和吊销租户

| 操作 | 命令 | 执行结果 |
| --- | --- | --- |
| 轮换令牌 | `python3 -B tenant_ctl.py token-rotate team-a` | 旧令牌失效，返回新令牌，保留原用量、配额和清单 |
| 吊销租户 | `python3 -B tenant_ctl.py tenant-revoke team-a` | 停用令牌，结算并清理当前运行。保留注册记录、账本和工作卷。不能再轮换令牌、启动、注册或导出 |

需要迁移时先完成导出，再吊销。令牌泄露时立即轮换或吊销，并确认旧令牌访问 `GET /me` 返回 401。服务按请求读取注册表，管理员无需重启服务。示例租户通过环境变量启用，停用时清除三个示例令牌并重启服务。参见[启用三个示例租户](README.md#启用三个示例租户)。

### 运行自省和调整配额

- 执行 `python3 -B tenant_ctl.py run-inspect team-a` 完成启动、自省、结算和清理。需要分步操作时，依次执行 `up team-a`、`inspect team-a` 和 `down team-a`，各命令使用相同的 `python3 -B tenant_ctl.py` 前缀。
- 注册和运行自省在容器成功启动后各计一次。启动后自省失败仍计次，查询账单、读取清单或配额拒绝不计次。重复提交会产生新用量。使用 `bill` 核对 `runs`、`settled_us` 和 `active_run` 后再决定是否重试。
- 租户空闲时执行 `python3 -B tenant_ctl.py limit team-a --max-runs 20 --max-seconds 1200`。可仅修改一项。上限为非负整数，设为 0 可阻止后续启动。修改上限保留已用额度。运行时长按 Docker 启停时间计算，含启停开销，可能略超上限。
- 旧版用量按成对的 `started` 和 `destroyed` 估算，已计入累计值。自检按运行 ID 核对新版 `started` 和 `settled`，有 Docker 起止时间时复算时长。恢复租户合并导入的历史记录和本次开户后的事件，同一笔用量只计一次。

## 回收超时容器

执行 `python3 -B tenant_reaper.py` 扫描一次。持续运行时使用 `python3 -B tenant_reaper.py --interval 60`，每次扫描结束后等待 60 秒。默认未安装计划任务。单次扫描返回 `reaped`、`skipped` 和 `errors`，出现错误时退出码为 1。

回收器仅处理带 `office.tenant.sandbox=1` 标签、状态为运行中或已退出的超时容器。从 Docker 的 `StartedAt` 起算，时限取 `office.tenant-sandbox.lifetime-us`，单位为微秒，最大值和缺省值均为 1,800 秒。请勿给其他容器添加此标签。

回收前重新核对完整容器 ID、启动时间、名称和标签。有运行 ID 时还需核对账本和输出卷，再结算和清理。租户锁忙时跳过。仅带沙箱标签且无运行 ID 的超时容器只删除容器，保留卷。旧版无沙箱标签的容器需用 `down` 处理。按容器 ID 在 `quota.jsonl` 查看 `reap_requested`、`reaped` 或 `reap_failed`。

## 备份和恢复

仅支持由管理员创建且未吊销的租户。导出前确认没有正在执行的命令，必要时通过 `down` 结算。以下示例将 `team-a` 恢复到未使用的 `team-a-restored`。

```sh
umask 077
python3 -B tenant_ctl.py tenant-export team-a --out "$HOME/team-a.tar.gz"
sha256sum "$HOME/team-a.tar.gz"
```

将归档保存在状态目录外的新文件中。通过可信渠道保留导出命令返回的整包 SHA-256。传输后核对摘要和来源，匹配后执行以下命令。

```sh
python3 -B tenant_ctl.py tenant-restore "$HOME/team-a.tar.gz" --as team-a-restored
python3 -B tenant_ctl.py bill team-a-restored
python3 -B tenant_ctl.py catalog team-a-restored
python3 -B health_check.py
```

恢复时校验成员清单和 `sha256.json`，为新租户分配 UID、工作卷和新令牌。原租户保留。先核对历史用量、配额和已注册的清单摘要。未注册 AIP 时可跳过 `catalog`。恢复不计费，另行运行 `run-inspect` 会计费。

归档包含配置、账本和历史事件。已注册 AIP 时还包含清单和当前工作目录，可能含内部正文。禁止公开分发。归档不含令牌、令牌摘要、卷归属标识及临时输出。压缩包和解压后的 tar 均不得超过 64 MiB。拒绝绝对路径、目录穿越、重复成员、链接和特殊文件。摘要只能核对内容，不能证明来源或业务可恢复性。

## 升级和回退

1. 暂停新请求，停止 API 和持续运行的回收器，等待命令结束。对尚未结算的租户执行 `down`。记录程序版本、SDK 摘要、镜像 ID、租户账单和清单摘要。
2. 在状态目录以外保留原程序目录、SDK 和整个状态目录的同一时点备份。记录 `office-aip-<id>` 的 Docker 卷配置，保留原权限和归属。注册表和备份只允许管理员访问。单租户导出不能代替整机备份。
3. 安装新版本，重新构建镜像。运行自检并核对账单，启动 API 后检查 `/health`、`/me` 和已注册租户的清单。
4. 回退时先停用新版本。确认账本和注册表格式兼容后，恢复原程序、SDK 和镜像，保留当前业务数据。若状态损坏，先保留现场，再按同一时点的备份恢复注册表、租户目录、事件日志和卷映射。核对备份后新增的用量及令牌变更，防止重复结算或已吊销令牌重新生效。完成步骤 3 的检查后再开放访问。

## 安全边界

| 对象 | 权限和限制 |
| --- | --- |
| 管理员 | 开户、注册、轮换、吊销、调整配额和迁移仅通过宿主机 CLI 操作。宿主机账号、Docker 守护进程及能管理 Docker 的人员属于受信任范围 |
| HTTP 服务 | 只监听 `127.0.0.1`。工作台静态文件和 `GET /health` 可匿名读取。其余租户接口按单个 Bearer 令牌识别租户，路径中的 ID 必须匹配。未接入公网认证和内部生产站自省接口 |
| 容器 | 示例 UID 为 41001 至 41003，新租户从 41004 起分配。根文件系统只读，网络模式为 `none`，移除全部 capabilities，启用 `no-new-privileges`。不挂载宿主机 HOME、Docker 套接字或原始导入目录 |
| 只读输入 | SDK 挂载至 `/usr/local/bin/aipboot-v0.8`。租户工作卷 `office-aip-<id>` 绑定到本租户的 `workspace/`，仅将本次版本子目录只读挂载到 `/app/aip` |
| 临时写入 | `/output` 使用 64 MiB 的 tmpfs 命名卷 `office-sandbox-<id>`，`/tmp` 使用 16 MiB 的 tmpfs。停止后不保留输出 |
| 资源和计量 | 每个容器最多 0.5 个 CPU、256 MiB 内存和 64 个进程。启动时读取 cgroup 核对限制。租户共享宿主机内核和 Docker 守护进程，未提供每租户独立的 Rootless Docker、长期输出存储或金额结算 |

## 排查常见问题

| 现象 | 处理方法 |
| --- | --- |
| `docker` 或 `sdk` 失败 | 用部署账号执行 `docker info`、`docker image inspect office-tenant-sandbox:v0.8` 和前述 `sha256sum`。核对本机上下文、镜像、文件执行权限和实际挂载路径。摘要不符时恢复对应版本 |
| `lock` 或 `idle` 失败 | 等待正在运行的命令结束。执行下方只读查询，核对运行 ID 和账单。按需使用 `down` 或回收器，禁止批量删除容器和卷 |
| `ledgers` 失败 | 核对部署账号、注册表、`active_run`、`quota.jsonl` 和恢复历史。若容器丢失或事件不成对，保留账本、日志和卷，暂停该租户的启动操作，按备份核对。不要清零用量 |
| HTTP 401 或 403 | 检查是否仅提供一个有效令牌，以 `GET /me` 返回的租户 ID 访问对应路径 |
| HTTP 409 或 429 | 409 表示尚未注册 AIP。429 时核对 `reason`、账单和配额。CLI 配额拒绝的退出码为 4 |
| HTTP 500 | 查看 API 标准错误输出，按运行 ID 核对事件和容器状态，再决定是否重试 |

```sh
docker ps -a --filter label=office.tenant.sandbox=1
docker ps -a --filter label=office.tenant-sandbox.run
docker ps -a --filter label=office.tenant-sandbox.health
docker ps -a --filter ancestor=office-tenant-sandbox:v0.8
docker volume ls --filter label=office.tenant-sandbox.run
```

完整接口及返回值请参见[调用 API](README.md#调用-api)。回收和迁移记录请参见 [v0.7.0 实测回执](receipts/4060-v07.json)。
