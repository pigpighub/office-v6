# 在 4060 上运行两个租户容器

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

将 `tenant-a` 替换为 `tenant-b` 即可管理另一个租户。`up` 构建镜像并按镜像 ID 启动容器。同名容器或数据卷已存在时，创建失败。`inspect` 输出完整的 `aip-inspect/v1` 清单。`down` 按运行 ID 清理资源。手动启动的容器运行 30 分钟后退出，仍需执行 `down` 释放容器和卷名。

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

原型使用 4060 现有的 Docker 守护进程。两个容器分别使用 UID 41001 和 41002，根文件系统只读，禁用外部网络，移除全部 Linux capabilities。容器不挂载宿主机工作区、HOME 或 Docker 套接字。仅用于固定公开示例的自省。未配置每租户独立的 Rootless Docker 守护进程、长期存储和计费，未接入线上认证或内部自省接口。
