# 标准 Linux（+ 可选 CUDA 算力层）开发机从零建机规范（V1）

- **版本**：V1.0（2026-12-21 设计草案）
- **适用范围**：全网所有 Linux 标准开发机——**一套规范 + 一个 `--with-cuda` 开关通吃无卡云服务器与有卡本地算力机**：
  - **新加坡（`oci-sg-arm`，ARM64，无 GPU，48 GiB 根盘当前可用 31.3 GiB）**：执行标准 Linux 底座（`--no-cuda`），**严禁安装重型大包（Vivado/Android NDK/大模型），仅承担轻量开发（占 ~1.5–2 GB），始终守住剩余盘 ≥ 20 GiB 生产安全红线**；
  - **4060 工作站（重装 Ubuntu 24.04 LTS x86_64 + RTX 4060 8 GB，4 盘合计 1.9 TB）**：执行标准 Linux 底座 + **CUDA 算力层**（`--with-cuda`），按需承载重型编译、打包、Android、Vivado 与 GPU 算力；
  - **未来任何新加入的 Linux / GPU 开发机**：一条幂等一键建机脚本，千兆网络 10 分钟一键入列。

---

## 一、分层架构（四层积木，零全局污染）

### 第 1 层：统一操作系统与目录大骨架
- **操作系统**：统一 **Ubuntu 24.04 LTS**（全网 Linux 版本、内核特性、`systemd` 与 apt 源 100% 一致）。
- **唯一体系根**：`OFFICE_ROOT=/opt/office-system`（严格对齐 V1 统一大骨架）：
  ```text
  /opt/office-system/
  ├── 秘书处/   生产研发现场/   生产研发部/   资源管理局/   灵感研究部/   监察处/   公共接入标准/   .agents/
  └── .local/                    # 0700 私有隔离区（Git 与探针永不触碰）
      ├── 凭证/                  # 唯一凭据注册位（由 secret pull 自动同步）
      └── node-agent/            # 探针状态、缓存与日志
  ```
- **统一存储策略（4060 格式化装机专用）**：不再切碎成 C/D/E/F 四个盘，采用 **LVM 合并为统一大存储池**（单一根 `/` 或小根 + 统一大 `/opt`/`/home` 池），彻底消除“系统盘爆满、数据盘闲置”的碎片浪费。
- **重型工具链隔离根**：`/opt/toolchains/`（Android SDK/NDK）与 `/opt/Xilinx/`（Vivado/Vitis），绝不污染系统 `/usr`。

### 第 2 层：极简现代通用开发栈（彻底告别笨重 Conda 与多版本混乱）
- **Python 生态**：只装 **`uv`**（极速单二进制管理多版本 Python 与项目隔离环境，按 `pyproject.toml` 秒级复现，彻底淘汰 35 GB 的旧 Conda）。
- **Node / 前端生态**：独立 **Node 24 LTS** + `corepack`（`pnpm`）；在新加坡这类已有生产 Node 18 的主机上，开发用 Node 24 独立安装在 `/home/ubuntu/.local/opt/node24`，与生产零冲突。
- **系统与编译底座**：`git`、`gh`（GitHub CLI）、`Go`（最新稳定版）、`Rust (rustup)`、`build-essential`、`cmake`、`ninja-build`、`ccache`、`pkg-config`、`jq`、`ripgrep`。
- **重度 Rust 工具链（4060 核心主力）**：`rustup`（`stable` + 按需 `nightly`）+ `clippy` + `rustfmt` + `rust-analyzer` + **`sccache`（编译缓存加速）** + **`mold`（极速链接器）** + `cargo-nextest` + 预装交叉编译目标（`aarch64-unknown-linux-gnu`、`x86_64-pc-windows-gnu`、`aarch64-linux-android`）。
- **FPGA / Vivado 开发环境（4060 必装项）**：安装 **AMD/Xilinx Vivado 2024.2 Linux 原生版**至 `/opt/Xilinx/`，执行官方 USB JTAG `install_drivers` udev 规则脚本确保板卡直连烧录。
- **轻量内核级隔离虚拟机（按需启用，平时 0 内存占用）**：安装 Ubuntu 原生 **KVM + QEMU + libvirt**（性能远超 VMware、零授权费），需要隔离环境时随时起轻量虚拟机。
- **容器隔离底座**：**Docker Engine + Docker Compose v2**——凡是依赖怪异、版本冲突的编译环境或第三方服务一律进容器，宿主机永远保持出厂般干净。

### 第 3 层：可选 NVIDIA CUDA 算力层（`--with-cuda`，专供 4060 与未来 GPU 机）
- **核心原则：“宿主机只装一套干净驱动，CUDA 版本靠容器与 `uv` 隔离”**，绝不在宿主机装 3 套 CUDA 互相打架：
  1. **宿主机驱动**：安装 Ubuntu 官方 LTS NVIDIA 驱动（`nvidia-driver-570-open` 或当前推荐稳定版），`nvidia-smi` 直接可用；
  2. **容器直通（关键！）**：安装 **NVIDIA Container Toolkit** 并接入 Docker，任意 PyTorch / ComfyUI / MOSS / vLLM 容器通过 `--gpus all` 原生满速调用 4060，完全不污染宿主机；
  3. **宿主机轻量开发**：Python AI 项目直接用 `uv` 拉自带 CUDA runtime wheel 的 PyTorch；仅当确需编译原生 CUDA C++（`nvcc`）时，再按需在 `/usr/local/cuda` 装一套最新稳定 CUDA Toolkit；
  4. **4060 业务与防空转边界**：自媒体 MOSS / ComfyUI 迁入 Linux 原生目录或 Docker 容器独立运行；`office-node-agent` 开启 `gpu_idle_check: true`，超过 30 分钟无登记高显存/高算力占用自动向云端总办告警。

### 第 4 层：AI 执行与云端总办闭环层（全网 100% 一致，可一键安装）
1. **全新干净 Codex CLI（严格限定执行级 MCP 权限）**：
   - 官方最新单版本安装，配置统一多模型路由（免费模型 / 超低价 DeepSeek / GPT）；
   - **MCP 严格分权红线**：Codex 是执行器，**严禁挂载任何管理级 MCP**（不得授予 `admin-governance` 权限，无法看到或调用 `admin_*`、`secretary_wakeup`、`dev_fleet_status`、`dev_index_query`）；仅挂载**生产级 / 执行级 MCP**（共用知识库、Flow、AI Studio、NotebookLM、ModelScope 及项目所需工程工具 MCP）。管理级 MCP 仅保留给总控型 Agent（网页端 ChatGPT/Claude/Gemini、Antigravity 秘书、或未来深度定制的 OpenCode 管理端）。
2. **确定性回流机械外壳**：套在 Codex 命令行外部——接云端总办已发布任务书 → 一行命令直调并发团队执行 → 进程退出后确定性校验约定汇报文件是否存在 → 缺失自动续接催补 → 存在即放行。
3. **系统级 `office-node-agent` 服务（`systemd` + `inotify`）**：
   - 资源硬顶：`MemoryMax=80M`、`CPUQuota=10%`、`Nice=15`；
   - 文件落盘 **3–10 秒**内自动更新云端大索引并回传管理/汇报原文至新加坡云端总办；
   - 通过 `office-node-agent secret pull` 一键把新加坡内置密钥库中的获权凭据同步至 `.local/凭证/`。
4. **网络、国内镜像源优先与 2060 中转防断网固化**：
   - **国内镜像源优先铁律（零浪费海外代理流量）**：Ubuntu 24.04 ISO 与 `apt` 源优先走清华 TUNA / 中科大 USTC / 阿里云国内直连镜像；Go 用 `GOPROXY=https://goproxy.cn,direct`；Rust 用 `rsproxy.cn`；Python `uv` 用清华 PyPI 镜像；Node 用 `npmmirror`；Docker 用国内可用加速源；**仅对国内确无镜像的少量海外包（如官方 Codex / GitHub Release）才经 2060 v2rayN TUN/代理转发**；
   - 仅认 `office-ssh-main` 唯一公钥 + EasyTier 私有组网（`systemd` 自启）；
   - **4060 专属防失联网络固化（`netplan` 按原生网口 MAC 地址绑定）**：4060 原生有线网口直连 2060 的 USB 网卡（`192.168.11.168/24` ↔ 2060 `192.168.11.55/24`），在 Ubuntu `autoinstall` / `/etc/netplan/01-office-4060.yaml` 中**必须按物理 MAC 地址精确绑定静态 IP `192.168.11.168/24`、指向 2060 中转的默认路由与 DNS**（防止 Linux 网卡名 `eno1`/`enp3s0` 变化导致装完失联），并预先核对 2060 侧 NAT/路由中转与代理出口畅通。

---

## 二、一键化建机脚本蓝图（`bootstrap-linux-dev.sh`）

将上述四层沉淀为一份幂等安装脚本（置于 `工程/公共基础设施/scripts/bootstrap-linux-dev.sh`），支持两条标准命令：

```bash
# 1. 新加坡标准 Linux 开发机（无 GPU，零干扰现役生产）
./bootstrap-linux-dev.sh --node-id oci-sg-arm --no-cuda

# 2. 4060 标准 Linux CUDA 开发机（含 NVIDIA 驱动 + Container Toolkit + 4060 巡检）
./bootstrap-linux-dev.sh --node-id linux-4060 --with-cuda
```

## 三、验收标准（装完即验，缺一不可）
1. **系统与工具链**：`uv`、`node -v`（v24+）、`go version`、`rustc --version`、`docker info` 均正常；带 `--with-cuda` 节点额外实测 `nvidia-smi` 与 `docker run --rm --gpus all nvidia/cuda:12.6.0-base-ubuntu24.04 nvidia-smi` 双通。
2. **闭环实测**：`office-node-agent.service` 为 `active`（内存 < 50 MB）且在新加坡云端 `dev_fleet_status` 显示 `online`；`secret pull` 成功；新 Codex 经 `https://mcp.cnalzsy.top/hub/mcp` 完成一次真实任务 → 机械外壳校验汇报存在 → `inotify` 10 秒内回传云端总办。
