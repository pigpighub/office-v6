// OfficeOS 底座架构图（V19 对齐终版 · 通用接口层与参考实现彻底分离 · Go 核心路线）
// 结构：上（任意 AIP 骨架与 DebugKit） → 中（6 大通用系统级接口与挂载点） → 下（OfficeOS 当前参考实现插件，一一对应挂载） → 底（物理宿主群）
window.ARCH_META = {
  title: "OfficeOS 底座架构图（通用系统接口 × 参考实现分离版 · Go 统一核心）",
  subtitle: "严格对齐 V19 定稿：中层只定 6 大通用系统级接口与挂载点，下层挂载我们当前的 OfficeOS 参考实现插件 · 后续核心统一使用 Go 编写",
  updatedAt: "2026-12-29 12:58"
};

window.ARCH_GRAPH = {
  groups: [
    // ======================== 顶层：上层承载（任意 AIP 骨架 + DebugKit） ========================
    {
      id: "O_UPPER", organic: true, dashed: true,
      title: "上层承载：任意 AIP 骨架计算图 & DebugKit（仅通过下方 6 大通用系统级接口交互）",
      subtitle: "上层不感知具体底座插件实现 · 包含第一个标杆母体 AIP「AGI 工厂（造机器的机器）」",
      x: 40, y: 24, w: 1680, h: 112,
      bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
    },

    // ======================== 中层核心：6 大通用系统级接口与挂载点（不变契约 · Go 接口层） ========================
    {
      id: "O_IFACE", organic: true, dashed: false,
      title: "★ OfficeOS 通用内核契约 · 6 大系统级接口与挂载点（纯接口层 · 不绑具体策略 · Go 核心）",
      subtitle: "类比 POSIX / Android HAL：任何实现（从极简裸奔到高安全治理）均可按接口挂载，互不污染",
      x: 40, y: 196, w: 1680, h: 176,
      bg: "#0f172a", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
    },

    // ======================== 下层插件区：我们当前的 OfficeOS 参考实现（一一对应挂在 6 大接口之下） ========================
    {
      id: "O_REF", organic: true, dashed: true,
      title: "我们的参考实现插件层（OfficeOS 现役 5.8.x 能力与渐进 Go 重构目标 · 均可按需替换）",
      subtitle: "以下均为我们针对自身场景挂载的参考实现，不构成通用底座的强制限制 · 点击标题可一键折叠收起",
      x: 40, y: 444, w: 1680, h: 256,
      bg: "#1e1b4b", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c4b5fd"
    },

    // ======================== 最底层：物理宿主与运行土壤 ========================
    {
      id: "O_HW", organic: true, dashed: false,
      title: "物理承载与多 OS 宿主土壤（原有环境不动 · 极小锁死区）",
      subtitle: "Windows (2060) / Linux x64 (4060) / Linux ARM64 (新加坡主力 · 硅谷&首尔纯备份 · 香橙派) / 移动端平板",
      x: 40, y: 762, w: 1680, h: 108,
      bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#94a3b8"
    }
  ],

  nodes: [
    // --- 顶层：上层 AIP 与 DebugKit ---
    { id: "OU_DK",  group: "O_UPPER", shape: "pill",    x: 72,   y: 64, w: 380, h: 54, title: "DebugKit（整图可视化 / 固定组件 / 约束与快照）", desc: "作用于整张骨架计算图，后续使用 Go 实现核心引擎", accent: "#0f766e", highlight: true },
    { id: "OU_FAC", group: "O_UPPER", shape: "ellipse", x: 492,  y: 58, w: 420, h: 64, title: "★ 第一标杆 AIP：AGI 工厂（造机器的机器）", desc: "把派单、并发、三轨审查、验收回流固化成自动化骨架计算图，先实现 AIP 的 AGI", accent: "#7c3aed", highlight: true },
    { id: "OU_AIP", group: "O_UPPER", shape: "pill",    x: 952,  y: 64, w: 360, h: 54, title: "任意业务 AIP（独立计算图 · 自由拓扑）", desc: "主身份给整图，内部自派子身份；个别节点按需向下调用 6 大接口", accent: "#15803d" },
    { id: "OU_SDK", group: "O_UPPER", shape: "pill",    x: 1352, y: 64, w: 336, h: 54, title: "通用 Go SDK（由工厂实战派生固化）", desc: "基于 6 大系统接口与 V19 定义自然派生，避免拍脑袋空造", accent: "#2563eb" },

    // --- 中层核心：6 大通用系统级接口与挂载点（6 列严格对齐下方参考实现！） ---
    { id: "IF_1", group: "O_IFACE", shape: "pill", x: 64,   y: 244, w: 256, h: 104, title: "① 身份与权限接口\nIdentity & Auth", desc: "向整张骨架签发唯一主身份；提供子身份派生校验、凭据与审计挂载点", accent: "#d97706", highlight: true },
    { id: "IF_2", group: "O_IFACE", shape: "pill", x: 338,  y: 244, w: 256, h: 104, title: "② 存储与目录挂载点\nStorage & FS", desc: "标准隔离目录挂载点、原子持久化读写与全局文件索引挂载点", accent: "#0f766e", highlight: true },
    { id: "IF_3", group: "O_IFACE", shape: "pill", x: 612,  y: 244, w: 256, h: 104, title: "③ 记忆与知识挂载点\nMemory & KB", desc: "跨任务/跨应用共享知识存取与检索接口，流向与整理策略完全可插拔", accent: "#6d28d9", highlight: true },
    { id: "IF_4", group: "O_IFACE", shape: "pill", x: 886,  y: 244, w: 256, h: 104, title: "④ 调度、算力与工具接口\nRuntime & Compute", desc: "进程/沙箱调度、模型路由调用、底层确定性工具与外部资源挂载点", accent: "#dc2626", highlight: true },
    { id: "IF_5", group: "O_IFACE", shape: "pill", x: 1160, y: 244, w: 256, h: 104, title: "⑤ 网络与通信接口\nNetwork & IPC", desc: "对外服务暴露、跨机同步、跨 AIP 调用与统一事件总线接口", accent: "#0284c7", highlight: true },
    { id: "IF_6", group: "O_IFACE", shape: "pill", x: 1434, y: 244, w: 262, h: 104, title: "⑥ 包管理与生命周期接口\nPackage & Lifecycle", desc: "应用打包注册、启停控制、版本切换、快照回滚与资源监控挂载点", accent: "#475569", highlight: true },

    // --- 下层插件区：我们当前的 OfficeOS 参考实现（严格与上方 6 列垂直一一对应！） ---
    // 列 1：身份与权限参考实现
    { id: "RF_1A", group: "O_REF", shape: "pill", x: 64,   y: 492, w: 256, h: 86, title: "1对N 身份绑定 & 2FA\n（Casdoor · oga_ / ogt_）", desc: "1 逻辑主身份 ↔ N 宿主机受限分用户；支持 1% 破防审批状态机", accent: "#d97706" },
    { id: "RF_1B", group: "O_REF", shape: "pill", x: 64,   y: 594, w: 256, h: 82, title: "TrustMesh 密钥库\n& 异机 WORM 审计", desc: "存密免二验、取密锁 2FA；关键变更异机不可篡改留存", accent: "#b45309" },

    // 列 2：存储与目录参考实现
    { id: "RF_2A", group: "O_REF", shape: "pill", x: 338,  y: 492, w: 256, h: 86, title: "AIOS-FHS 七目录沙箱\n& AWBS 双层防覆盖", desc: "OSGuard 硬隔离 /work·/kb·/tmp·/sys；View 投影 + Changeset 验签", accent: "#0f766e" },
    { id: "RF_2B", group: "O_REF", shape: "pill", x: 338,  y: 594, w: 256, h: 82, title: "USN / inotify 实时索引\n（5–10s 增量 · ≤50MB）", desc: "内核事件流实时感知变动，结构化 + 向量双层检索", accent: "#0d9488" },

    // 列 3：记忆与知识参考实现
    { id: "RF_3A", group: "O_REF", shape: "pill", x: 612,  y: 492, w: 256, h: 86, title: "标准知识总线 /kb\n（FTS5 + 向量 · 三 SPI）", desc: "global + ns/<app> 统一 Schema；Ingest / Recall / Metabolize", accent: "#6d28d9" },
    { id: "RF_3B", group: "O_REF", shape: "pill", x: 612,  y: 594, w: 256, h: 82, title: "四档防泄露流向\n& 快热 0.01x / 慢冷 8h", desc: "日常入库检索零阻塞，周期批量浓缩去重回流", accent: "#5b21b6" },

    // 列 4：调度、算力与工具参考实现
    { id: "RF_4A", group: "O_REF", shape: "pill", x: 886,  y: 492, w: 256, h: 86, title: "单租约调度 & Watchdog\n& Pod 配额回收", desc: "超时逼停交底、进程树回收、cgroup v2 / Job Object 限额", accent: "#dc2626" },
    { id: "RF_4B", group: "O_REF", shape: "pill", x: 886,  y: 594, w: 256, h: 82, title: "4060 模型池 & 公共弹药库\n& 共用 MCP 一次托管", desc: "双档模型路由 + Flow/Colab/NotebookLM 等外接资源与共用工具", accent: "#b91c1c" },

    // 列 5：网络与通信参考实现
    { id: "RF_5A", group: "O_REF", shape: "pill", x: 1160, y: 492, w: 256, h: 86, title: "唯一 MCP 总闸 (/admin/mcp)\n& 成果隧道 (/live/)", desc: "大体积成品原地驻留通过隧道暴露；支持四档跨机同步", accent: "#0284c7" },
    { id: "RF_5B", group: "O_REF", shape: "pill", x: 1160, y: 594, w: 256, h: 82, title: "三层互联承载网\n（直连 → EasyTier → CF）", desc: "直连/IPv6 优先，EasyTier 组网次之，Cloudflare 公网托底", accent: "#0369a1" },

    // 列 6：包管理与生命周期参考实现
    { id: "RF_6A", group: "O_REF", shape: "pill", x: 1434, y: 492, w: 262, h: 86, title: "签名 AIP 注册表\n& 三摘要审批 / 20 快照", desc: "app_register 签收注册，app_evolve 受控升版与一键回滚", accent: "#475569" },
    { id: "RF_6B", group: "O_REF", shape: "pill", x: 1434, y: 594, w: 262, h: 82, title: "updater OTA 逐机签收\n& 资源管理局防膨胀", desc: "逐机健康验活与回退；4060 防空转、磁盘暴涨巡检与异地备份", accent: "#334155" },

    // --- 最底层：物理宿主群 ---
    { id: "HW_1", group: "O_HW", shape: "pill", x: 64,   y: 804, w: 388, h: 48, title: "云端总办：新加坡主力（唯一真相）｜硅谷/首尔纯备份", desc: "永久节点定位：主力常驻新加坡，异地每日加密备份", accent: "#38bdf8" },
    { id: "HW_2", group: "O_HW", shape: "pill", x: 484,  y: 804, w: 388, h: 48, title: "重算力与本机宿主：4060 (Linux) / 2060 (Windows)", desc: "极小锁死区 OfficeNode，装应用零提权，不碰宿主机原有环境", accent: "#4ade80" },
    { id: "HW_3", group: "O_HW", shape: "pill", x: 904,  y: 804, w: 388, h: 48, title: "边缘与移动端：香橙派 ARM64 / 华为与 T70 平板", desc: "统一按宿主机/轻观测端接入，全网无缝漂移", accent: "#a78bfa" },
    { id: "HW_4", group: "O_HW", shape: "pill", x: 1324, y: 804, w: 372, h: 48, title: "核心工程技术栈：统一 Go 编写（Python 仅作外部执行器）", desc: "后续新写核心底座、DebugKit 与 AGI 工厂引擎全部采用 Go", accent: "#0ea5e9", highlight: true }
  ],

  edges: [
    // 上层承载 <-> 6 大通用接口
    { id: "eo-u1", from: "OU_DK",  to: "IF_2", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "图与快照存储" },
    { id: "eo-u2", from: "OU_FAC", to: "IF_1", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#d97706", width: 2.4, label: "领主身份/派子权" },
    { id: "eo-u3", from: "OU_FAC", to: "IF_4", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#dc2626", width: 2.6, label: "并发派单与调度" },
    { id: "eo-u4", from: "OU_AIP", to: "IF_3", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.2, label: "按需接记忆/知识" },
    { id: "eo-u5", from: "OU_AIP", to: "IF_5", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0284c7", width: 2.4, label: "输入输出与通信" },
    { id: "eo-u6", from: "OU_SDK", to: "IF_6", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#475569", width: 2.2, label: "生命周期与包管理" },

    // 6 大通用接口 <-> 6 列参考实现插件（垂直一一对应挂载！）
    { id: "eo-m1", from: "IF_1", to: "RF_1A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#d97706", width: 2.4, label: "挂载实现" },
    { id: "eo-m2", from: "IF_2", to: "RF_2A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#0f766e", width: 2.4, label: "挂载实现" },
    { id: "eo-m3", from: "IF_3", to: "RF_3A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#6d28d9", width: 2.4, label: "挂载实现" },
    { id: "eo-m4", from: "IF_4", to: "RF_4A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#dc2626", width: 2.4, label: "挂载实现" },
    { id: "eo-m5", from: "IF_5", to: "RF_5A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#0284c7", width: 2.4, label: "挂载实现" },
    { id: "eo-m6", from: "IF_6", to: "RF_6A", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#475569", width: 2.4, label: "挂载实现" },

    // 参考实现层 -> 物理宿主群
    { id: "eo-h1", from: "RF_1B", to: "HW_1", fromPort: "bottom", toPort: "top", curve: true, color: "#94a3b8", width: 1.8, label: "" },
    { id: "eo-h2", from: "RF_2B", to: "HW_2", fromPort: "bottom", toPort: "top", curve: true, color: "#94a3b8", width: 1.8, label: "" },
    { id: "eo-h3", from: "RF_4B", to: "HW_2", fromPort: "bottom", toPort: "top", curve: true, color: "#94a3b8", width: 1.8, label: "" },
    { id: "eo-h4", from: "RF_5B", to: "HW_3", fromPort: "bottom", toPort: "top", curve: true, color: "#94a3b8", width: 1.8, label: "" },
    { id: "eo-h5", from: "RF_6B", to: "HW_4", fromPort: "bottom", toPort: "top", curve: true, color: "#94a3b8", width: 1.8, label: "" }
  ]
};
