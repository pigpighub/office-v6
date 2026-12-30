---
name: office-hall-infra-ops
description: 办公厅秘书专属基础设施运维与红线行动指南：涵盖节点永久定位（新加坡主力/硅谷首尔纯备份）、2060 Windows TUN+EasyTier 网络禁区、无带外物理机（4060）重装五条铁律、4060 八槽规范与探针/邮箱/凭证库入口。凡办公厅秘书安排主机维护、云端总办、4060 开发机或凭据操作时启用。
---

# 办公厅秘书专属运维与红线行动指南

本技能仅收录办公厅独有的基础设施硬边界与现役入口；全秘书处通用方法直接复用 [secretary-decision-and-delivery](../../../.agents/skills/secretary-decision-and-delivery/SKILL.md) 与 [supervise-codex-execution](../../../.agents/skills/supervise-codex-execution/SKILL.md)。

## 一、节点永久定位与职责边界
- **新加坡总办（`oci-sg-arm` / `office-sg-arm-01`）**：唯一主力云端总办（`https://mcp.cnalzsy.top/admin/mcp`、`/usr/local/bin/office-mail` 三邮全通、唯一公网中继与下载分发节点）；业务源代码 `[development]` 只走 Git 不留新加坡，管理文件 `[management]` 常驻新加坡。
- **硅谷与首尔**：纯粹备份机，不再规划新主力功能；香港节点已退出。
- **4060（`office-4060` / `192.168.11.168`）**：标准 Ubuntu 24.04.5 CUDA 开发机，严格遵守 `/srv/office/{registry,toolchains,stacks,models,workspaces,vaults,vms,caches}` 八槽规范与 `4060标准Linux生产开发环境必读手册.md`。
- **按责边界**：办公厅只管全体系运转机制与公共基础设施；中煤/RK3576、自媒体内容生产与生图业务工作流、气泡/水声/密度计业务当场反驳转回对应秘书；`private-network` V2 改造按用户指示由用户单独维护，不抢跑。

## 二、两条不可触碰的硬件血泪红线
1. **Windows 宿主机（2060）TUN + EasyTier 网络禁区**：
   - 运行 `singbox_tun` + EasyTier 的 Windows 宿主机，**严禁启用 `New-NetNat`、`IPEnableRouter=1`、主网卡 `Forwarding=Enabled` 或 Windows ICS**（曾 23 秒致全网 DNS 瘫痪且重启不消失）。
   - 子机中转一律走纯应用层代理 + 窄源地址白名单防火墙，大流量海外下载严禁走付费代理（优先物理口直连绑定或云端直传）。
2. **无带外（无 IPMI/BMC）物理机远程重装五条铁律**：
   - 必须由高智商主力模型（`gpt-6.2-sol`）操刀，不做低效本地虚机预演；
   - Live 会话 `early-commands` 必须优先注入 SSH 公钥保证全程可控；
   - 同盘清盘安装内核参数必须带 `toram`；
   - `identity.password` 严禁写 `"!"`（会锁账户拒公钥）；
   - 必须内置失败自动回退重启兜底，且**装机（系统起+SSH通）与建机（并行装环境）严格解耦**。

## 三、现役常用入口与凭据落盘
- **本机永久明文凭证库**：`G:\MyPrograms\personal\CentralControl\.local\凭证\`（索引见 `索引.md`，邮箱客户端授权码在 `邮箱客户端授权码.md`）；新授权/密码/`.lic` 一律永久明文落盘此处并更新索引，公共 Git 仓回执严禁回显明文。
- **新加坡三邮收码**：`ssh oci-sg-arm '/usr/local/bin/office-mail list --account qq --limit 10'`（支持 `qq`、`163`、`syuct`，QQ 邮箱聚合多平台验证码）。
- **新加坡非无头真实浏览器自助通道**：新加坡 `oci-sg-arm` 已具备 `/usr/bin/google-chrome` + `xvfb-run`，遇本机或无头 Chrome 被站点风控/登录页不渲染时，直接走新加坡非无头真实 Chrome + 本机 `office-mail` 自动收码完成注册与免费许可签发（执行后清理临时 profile）。
- **4060 Vivado 2026.2 免费 Basic 年度许可**：已绑定有线网口 Host ID `D843AE8E71B5`（有效至 `2027-12-23`），永久备份于 `G:\MyPrograms\personal\CentralControl\.local\凭证\vivado-2026.2-4060-basic.lic`，4060 实机落盘 `/srv/office/vaults/vivado/vivado-2026.2-4060-basic.lic`（`600`）并链接 `~/.XilinxLicense/`，`/etc/profile.d/office-vivado.sh` 已配 `XILINXD_LICENSE_FILE`。
- **4060 探针服务上限与中继**：`office-node-agent.service` 保持 `TasksMax=512` / `MemoryHigh=768M` / `MemoryMax=2G`，中继复用上游 TLS 连接且回环超时 45 秒；替换二进制必须同步更新 `/opt/office-node-agent/SHA256SUMS.txt` 并跑 `sha256sum -c`。
