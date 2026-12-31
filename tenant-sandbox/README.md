# 在 4060 上使用 tenant-sandbox v0.2.0

在 4060 的 `/srv/office/tenant-sandbox/` 下，使用 Python 3、Docker Engine 和 cgroup v2 运行以下命令。脚本使用本机 Docker 守护进程。运行账号需要有 Docker 操作权限。

```sh
cd /srv/office/tenant-sandbox
python3 tenant_ctl.py verify
```

命令同时启动 `tenant-a` 和 `tenant-b`，分别向各自的 `/output/owner` 和随机命名的文件写入标记。两个容器各执行一次 `aipboot-v0.8 inspect /app/aip`。脚本核对清单、挂载点和 cgroup 限额，确认两个容器只能读取自己的标记。验证完成后，脚本删除本次容器、数据卷和示例目录，并将 JSON 输出到标准输出。参见 [4060 实测回执](receipts/4060.json)。

## 单独管理租户

```sh
python3 tenant_ctl.py up tenant-a
python3 tenant_ctl.py inspect tenant-a
python3 tenant_ctl.py down tenant-a
```

将 `tenant-a` 替换为 `tenant-b` 即可管理另一个租户。`up` 构建镜像并按镜像 ID 启动容器。同名容器或数据卷已存在时，创建失败。`inspect` 输出完整的 `aip-inspect/v1` 清单。`down` 结算时长并按运行 ID 清理资源。容器自动退出后，仍需执行 `down`。

## 设置租户配额和导出账单

每个租户默认最多启动 100 次，累计运行 36,000 秒。宿主机管理员可在容器清理后使用 `limit` 修改任一上限。参数为非负整数，设置为 0 会拒绝启动。调整上限保留已用额度。以下命令设置默认上限，并将当前账单导出为 JSON。

```sh
python3 tenant_ctl.py limit tenant-a --max-runs 100 --max-seconds 36000
python3 tenant_ctl.py bill tenant-a > tenant-a.json
python3 tenant_ctl.py bill tenant-b > tenant-b.json
```

| 账单字段 | 说明 |
| --- | --- |
| `limits.max_runs`、`limits.max_seconds` | 累计启动次数和运行时长上限 |
| `runs`、`total_seconds` | Docker 已启动的次数和累计秒数，含当前运行 |
| `remaining_runs`、`remaining_seconds` | 剩余次数和秒数，最低为 0 |
| `active_run`、`settled_us` | 待结算的运行 ID 和已结算的累计微秒数 |
| `imported_runs`、`imported_us` | 已计入累计用量的旧版次数和估算时长（微秒） |

`up` 和 `verify` 在构建镜像、创建容器和卷之前检查配额。达到任一上限时，命令向标准错误输出包含 `reason` 和账单的 JSON，**退出码为 4**。`max_runs` 表示次数用尽，`max_seconds` 表示时长用尽。拒绝启动不增加用量。双租户验证先检查双方，通过后各计一次。单次运行的 `sleep` 时长取 1,800 秒和剩余秒数中的较小值。账单使用 Docker 的 `StartedAt` 和 `FinishedAt`，包含启动和退出开销，实际时长可能略超设置值。

每个租户的账本保存在宿主机 `~/.local/state/office-tenant-sandbox/<租户>/ledger.json`。控制程序持有文件锁时检查配额并原子替换账本。首次升级按旧版 `quota.jsonl` 中配对的 `started` 和 `destroyed` 时间估算历史用量。备份和恢复时同时保留账本和事件日志。

[4060 实测回执](receipts/4060.json)中的 `bills` 为双租户验证后的账单。`quota_checks` 记录单独调整 `tenant-b` 上限后的实际命令结果，包括次数用尽、时长用尽和 `tenant-a` 继续自省。`final_bills` 为恢复原上限后的账单。`cleanup` 列出最终剩余的容器和卷。

## 挂载目录和资源限制

| 容器路径 | 内容 | 权限 |
| --- | --- | --- |
| `/usr/local/bin/aipboot-v0.8` | 4060 的 `/srv/office/workspaces/agi-factory/bin/aipboot-v0.8` | 只读 |
| `/app/aip` | 按 SHA-256 校验的公开示例 agent-maker 的 aip.yaml 和 3 个工位的 AGENTS.md | 只读 |
| `/output` | 本租户的 Docker 命名卷，使用 tmpfs，限额 64 MiB | 读写，容器停止时清空 |
| `/tmp` | 独立 tmpfs，限额 16 MiB | 读写，容器停止时清空 |

脚本从 `/srv/office/workspaces/agi-factory-v2/agent-maker/` 读取指定文件。工具和示例的 SHA-256 见 [tenant_ctl.py](tenant_ctl.py)。版本变化时须核对发布原件并更新摘要。构建只向 Docker 发送 [Dockerfile](Dockerfile)。

每个容器最多使用 0.5 个 CPU、256 MiB 内存和 64 个进程。启动时读取 `cpu.max`、`memory.max` 和 `pids.max`，配置不符时清理本次资源。运行 ID、配额、清单摘要和销毁记录保存在宿主机 `~/.local/state/office-tenant-sandbox/quota.jsonl`。

## 适用范围

原型使用 4060 现有的 Docker 守护进程。两个容器分别使用 UID 41001 和 41002，根文件系统只读，禁用外部网络，移除全部 Linux capabilities。容器不挂载宿主机工作区、HOME 或 Docker 套接字。仅用于固定公开示例的自省。账单只统计用量。未配置每租户独立的 Rootless Docker 守护进程、长期输出存储或金额结算，未接入线上认证或内部自省接口。
