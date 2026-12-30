// OfficeOS SDK 派生架构图
// 核心关系：OfficeOS（系统底座）× AIP（物种定义）→ 派生出 OfficeOS SDK（开发者/母体只填 3 样领域血肉，其余由 SDK 映射到系统底座）
window.SDK_META = {
  title: "OfficeOS SDK 派生架构图（系统是底座 · AIP 是定义 · SDK 是派生）",
  subtitle: "左：AIP 开发者/母体只填 3 样领域血肉 — 中：SDK 四大派生支柱 — 右：OfficeOS 系统底座能力 · 点击容器折叠/展开，单击方块看细则",
  updatedAt: "2026-12-29 09:26",
  timeline: [
    { step: 1, date: "左·领域输入", name: "开发者 / 母体只填 3 样领域血肉", status: "done" },
    { step: 2, date: "中·SDK派生", name: "声明本体 / 前端交互 / 后端 Pod / 孵化进化 四大支柱", status: "active" },
    { step: 3, date: "右·系统底座", name: "经唯一 MCP 与系统接口承接 OfficeOS 底座能力", status: "done" }
  ]
};

window.SDK_GRAPH = {
  groups: [
    // ======================== 左侧：AIP 物种定义要求开发者/母体填写的 3 样领域血肉 ========================
    {
      id: "S_INPUT",
      zone: "main",
      title: "AIP 领域血肉（开发者 / 母体只需写这 3 样）",
      subtitle: "凡是通用调度、沙箱、权限、同步、索引、成果穿透全由底座与 SDK 托底，应用绝不重造轮子",
      x: 56, y: 120, w: 312, h: 740,
      bg: "#fdf2f8", border: "#f9a8d4", headerBg: "#fce7f3", titleColor: "#be185d",
      dashed: false
    },

    // ======================== 中央：OfficeOS SDK 四大派生支柱 ========================
    {
      id: "S_SDK",
      zone: "main",
      title: "OfficeOS SDK 派生框架（把系统底座能力按 AIP 物种定义投影为标准槽位与接口）",
      subtitle: "控制反转（系统按生命周期调应用）· 宽进严核心（反病毒）· 声明先于执行",
      x: 424, y: 36, w: 856, h: 912,
      bg: "#eff6ff", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
      dashed: false
    },
    {
      id: "S_DECL",
      parent: "S_SDK",
      zone: "main",
      title: "支柱一 · 声明、本体与生命周期（Declaration & Lifecycle）",
      subtitle: "不跑代码即知边界 · 系统按七阶段钩子控制反转调用应用",
      x: 452, y: 88, w: 800, h: 162,
      bg: "#ffffff", border: "#93c5fd", headerBg: "#dbeafe", titleColor: "#1e40af",
      dashed: true
    },
    {
      id: "S_FE",
      parent: "S_SDK",
      zone: "main",
      title: "支柱二 · 前端人机交互派生套（FrontendKit / SurfaceKit）",
      subtitle: "封装状态锚点、任务编译、30s 汇报守门、稀缺协助卡与五端宿主漂移",
      x: 452, y: 274, w: 800, h: 186,
      bg: "#ffffff", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#9d174d",
      dashed: true
    },
    {
      id: "S_BE",
      parent: "S_SDK",
      zone: "main",
      title: "支柱三 · 后端 Pod 运行派生套（FlowKit / MemoryKit / TrustKit）",
      subtitle: "封装机械骨架编排、多 AI 正向冲刷去噪、AWBS 原子写、双轨委派与原地成果注册",
      x: 452, y: 484, w: 800, h: 224,
      bg: "#ffffff", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#15803d",
      dashed: true
    },
    {
      id: "S_COACH",
      parent: "S_SDK",
      zone: "main",
      title: "支柱四 · 孵化培育与进化派生套（CoachKit & Evolution SDK）",
      subtitle: "最小胚胎体细胞 + 五阶培育机 + 第一性原理门禁 + 受控升版与母体分化/去分化",
      x: 452, y: 732, w: 800, h: 192,
      bg: "#ffffff", border: "#c084fc", headerBg: "#f3e8ff", titleColor: "#6b21a8",
      dashed: true
    },

    // ======================== 右侧：OfficeOS 系统底座能力（被 SDK 映射承接） ========================
    {
      id: "S_BASE",
      zone: "main",
      title: "OfficeOS 系统底座（底座提供 · SDK 派生承接）",
      subtitle: "应用零代码白嫖：身份 / 唯一 MCP / 调度回收 / OS 沙箱 / 模型池 / 知识总线 / 成果隧道 / DebugKit",
      x: 1336, y: 36, w: 348, h: 912,
      bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
      dashed: false
    }
  ],

  nodes: [
    // --- 左侧：3 样领域血肉 ---
    {
      id: "SI_SOUL", group: "S_INPUT",
      x: 80, y: 190, w: 264, h: 156,
      title: "① 领域反训练与\n第一性原理（魂）",
      desc: "人类架构师对本领域本质的拆解：输入层级、反驳判据、验收标准、98–99% 正向冲刷正例与细分品类选择",
      accent: "#be185d"
    },
    {
      id: "SI_BONE", group: "S_INPUT",
      x: 80, y: 408, w: 264, h: 156,
      title: "② 领域粗糙机械骨架\n与钝器工具（骨）",
      desc: "本领域独有的状态机轨道、固定文件槽位、确定性校验脚本与专业脏活工具（如 3D 解剖/网文分镜/PCB 网表）",
      accent: "#15803d"
    },
    {
      id: "SI_FLESH", group: "S_INPUT",
      x: 80, y: 626, w: 264, h: 156,
      title: "③ 领域活体蓝图、\n知识与细分基底（肉）",
      desc: "随实战生长的子蓝图树、专属经验偏好、细分品类基底组合（历史/都市/雕塑/解剖等）与挂载素材声明",
      accent: "#9a3412"
    },

    // --- 支柱一：声明、本体与生命周期 ---
    {
      id: "SD_MAN", group: "S_DECL",
      x: 476, y: 136, w: 234, h: 92,
      title: "AppManifest 声明编译器",
      desc: "app.yaml → 自动编译最小权限策略、FHS 目录槽位、二分挂载与四档同步（杜绝手搓宽表）",
      accent: "#1d4ed8"
    },
    {
      id: "SD_ARCH", group: "S_DECL",
      x: 734, y: 136, w: 234, h: 92,
      title: "ArchOntology 本体校验器",
      desc: "aip.arch.json 生成与本地校验，确保三层范式可追溯、无孤岛，直通 DebugKit 进化门禁",
      accent: "#059669"
    },
    {
      id: "SD_LIFE", group: "S_DECL",
      x: 992, y: 136, w: 236, h: 92,
      title: "Lifecycle 七阶段钩子",
      desc: "onInstall → onBootstrap → onTaskEnter → onStepRun → onDeliver → onEvolve → onRollback",
      accent: "#2563eb"
    },

    // --- 支柱二：前端交互派生套 ---
    {
      id: "SF_ANC", group: "S_FE",
      x: 476, y: 322, w: 234, h: 114,
      title: "Intent & 状态锚点引擎",
      desc: "议题/决定版本/阅读位置/反例持久化与防覆盖（app+user+topic），插问进度秒回原位",
      accent: "#be185d"
    },
    {
      id: "SF_COMP", group: "S_FE",
      x: 734, y: 322, w: 234, h: 114,
      title: "TaskCompiler 任务编译器",
      desc: "拆开讨论/查询/授权执行，编译 6 项硬契约（原话锚点/输入/交付/保护卡/验收/禁做）并生成幂等派单",
      accent: "#9d174d"
    },
    {
      id: "SF_SURF", group: "S_FE",
      x: 992, y: 322, w: 236, h: 114,
      title: "SurfaceKit & 五端漂移",
      desc: "左聊右看看板组件 + 30s 三句首屏检查 + requestHumanHelp() 稀缺卡 + 五端宿主配置导出",
      accent: "#e11d48"
    },

    // --- 支柱三：后端 Pod 派生套 ---
    {
      id: "SB_FLOW", group: "S_BE",
      x: 476, y: 530, w: 234, h: 72,
      title: "FlowKit 骨架与多 AI 编排",
      desc: "顺序/并发扇出/DAG/98-99% 正向冲刷内循环，免手写轮询、重试、锁与崩溃恢复",
      accent: "#15803d"
    },
    {
      id: "SB_MEM", group: "S_BE",
      x: 734, y: 530, w: 234, h: 72,
      title: "MemoryKit 原件与知识",
      desc: "AWBS View/Changeset 原子防覆盖写 + /kb 四档流向检索与回流 + 应用级原子快照回滚",
      accent: "#0f766e"
    },
    {
      id: "SB_TRUST", group: "S_BE",
      x: 992, y: 530, w: 236, h: 72,
      title: "TrustKit 凭据与双轨委派",
      desc: "shared_ops 零感读 + 高危限时租约 + 子任务 ogt_ 短令牌自动衰减与吊销 + 沙箱边界自省",
      accent: "#0d9488"
    },
    {
      id: "SB_DELIV", group: "S_BE",
      x: 476, y: 618, w: 364, h: 70,
      title: "DeliverableKit 原地成果与人话叠加",
      desc: "自动登记 A/B/C 三类成品、必填三元组原件位置(host/path/live_url) 与 human_summary 解说",
      accent: "#166534"
    },
    {
      id: "SB_MCP", group: "S_BE",
      x: 864, y: 618, w: 364, h: 70,
      title: "MCPClient 唯一系统调用客户端",
      desc: "封装 6 大应用级信息接口（宽进严核心、幂等键、结构化错误与审计透传），禁旁路直连",
      accent: "#7c3aed", highlight: true
    },

    // --- 支柱四：孵化培育与进化派生套 ---
    {
      id: "SC_EMB", group: "S_COACH",
      x: 476, y: 780, w: 234, h: 120,
      title: "Embryo 最小胚胎体细胞",
      desc: "Embryo Prompt v1 + 4 槽最小骨架（活体蓝图/任务原件/状态锚点/保护红线卡），零包袱启步",
      accent: "#7e22ce"
    },
    {
      id: "SC_COACH", group: "S_COACH",
      x: 734, y: 780, w: 234, h: 120,
      title: "CoachKit 五阶培育与门禁",
      desc: "脚本负责人→任务编译员→锚点管家→心流前端→独立秘书 + 人话透视/外部资源优先硬门禁 + 盲测打分",
      accent: "#6b21a8"
    },
    {
      id: "SC_EVO", group: "S_COACH",
      x: 992, y: 780, w: 236, h: 120,
      title: "Evolution 分化/去分化引擎",
      desc: "app_evolve 受控升版(留20快照) + 0.01x 并行基底赛马 + 母体向下分化 & 经验向上去分化抽离",
      accent: "#581c87"
    },

    // --- 右侧：OfficeOS 系统底座能力 ---
    { id: "OS_MCP",   group: "S_BASE", x: 1360, y: 92,  w: 300, h: 86, title: "唯一 MCP 总闸 & 1对N 身份", desc: "统一鉴权、2FA、长期子身份 oga_ 与任务短令牌 ogt_", accent: "#7c3aed", highlight: true },
    { id: "OS_SCHED", group: "S_BASE", x: 1360, y: 198, w: 300, h: 86, title: "多机调度、超时回收与 Pod 配额", desc: "单租约派发、Watchdog、OnFault、审批池分流与 cgroup/Job 配额", accent: "#dc2626" },
    { id: "OS_GUARD", group: "S_BASE", x: 1360, y: 304, w: 300, h: 86, title: "OSGuard 沙箱、1% 破防与 WORM", desc: "四条实用边界、零二次提权动态分用户、离线复锁与异机不可篡改审计", accent: "#b45309" },
    { id: "OS_MODEL", group: "S_BASE", x: 1360, y: 410, w: 300, h: 86, title: "统一模型路由 & 4060 额度池", desc: "常态 0.01x / 攻坚 6.3 双档路由、预算预留结算、一账号一容器", accent: "#0284c7" },
    { id: "OS_KB",    group: "S_BASE", x: 1360, y: 516, w: 300, h: 86, title: "标准知识总线 /kb & 实时大索引", desc: "FTS5+向量、四档流向、8h 代谢 + USN/inotify 5-10s 实时索引", accent: "#5b21b6" },
    { id: "OS_LIVE",  group: "S_BASE", x: 1360, y: 622, w: 300, h: 86, title: "成果隧道 /live/ 与右屏观测台", desc: "SSH 点对点端口映射、双向待办看板、私有封存 2FA、云盘单向导出", accent: "#15803d" },
    { id: "OS_DK",    group: "S_BASE", x: 1360, y: 728, w: 300, h: 86, title: "DebugKit 自举索引与进化门禁", desc: "实时聚合 *.arch.json 生成三层分形图 + 架构自洽硬门禁", accent: "#065f46" },
    { id: "OS_INFRA", group: "S_BASE", x: 1360, y: 834, w: 300, h: 86, title: "全端物理承载与公共弹药库", desc: "新加坡主力/硅谷首尔备份、EasyTier/CF、TrustMesh 密钥、资源防膨胀", accent: "#334155" }
  ],

  edges: [
    // 左（3 样领域血肉） -> 中（SDK 对应槽位）
    { id: "es-in-1", from: "SI_SOUL",  to: "SF_ANC",   fromPort: "right", toPort: "left", color: "#be185d", width: 2.4, label: "注入魂", waypoints: [{ x: 396, y: 268 }, { x: 396, y: 379 }] },
    { id: "es-in-2", from: "SI_BONE",  to: "SB_FLOW",  fromPort: "right", toPort: "left", color: "#15803d", width: 2.4, label: "注入骨", waypoints: [{ x: 396, y: 486 }, { x: 396, y: 566 }] },
    { id: "es-in-3", from: "SI_FLESH", to: "SC_EMB",   fromPort: "right", toPort: "left", color: "#9a3412", width: 2.4, label: "注入肉", waypoints: [{ x: 396, y: 704 }, { x: 396, y: 840 }] },
    { id: "es-in-4", from: "SI_FLESH", to: "SD_MAN",   fromPort: "top",   toPort: "left", dashed: true, color: "#1d4ed8", label: "声明", waypoints: [{ x: 212, y: 60 }, { x: 396, y: 60 }, { x: 396, y: 182 }] },

    // SDK 内部支柱衔接
    { id: "es-d-1",  from: "SD_MAN",   to: "SD_ARCH",  fromPort: "right",  toPort: "left", color: "#059669", label: "" },
    { id: "es-d-2",  from: "SD_ARCH",  to: "SD_LIFE",  fromPort: "right",  toPort: "left", color: "#2563eb", label: "" },
    { id: "es-f-1",  from: "SF_ANC",   to: "SF_COMP",  fromPort: "right",  toPort: "left", color: "#9d174d", label: "" },
    { id: "es-f-2",  from: "SF_COMP",  to: "SF_SURF",  fromPort: "right",  toPort: "left", bidirectional: true, color: "#e11d48", label: "" },
    { id: "es-b-1",  from: "SB_FLOW",  to: "SB_MEM",   fromPort: "right",  toPort: "left", bidirectional: true, color: "#0f766e", label: "" },
    { id: "es-b-2",  from: "SB_MEM",   to: "SB_TRUST", fromPort: "right",  toPort: "left", color: "#0d9488", label: "" },
    { id: "es-c-1",  from: "SC_EMB",   to: "SC_COACH", fromPort: "right",  toPort: "left", color: "#6b21a8", label: "" },
    { id: "es-c-2",  from: "SC_COACH", to: "SC_EVO",   fromPort: "right",  toPort: "left", color: "#581c87", label: "" },

    // 中（SDK 四支柱） <-> 右（OfficeOS 系统底座）
    { id: "es-r-1", from: "SD_LIFE",  to: "OS_MCP",   fromPort: "right", toPort: "left", bidirectional: true, color: "#7c3aed", width: 2.4, label: "控制反转", waypoints: [{ x: 1308, y: 182 }, { x: 1308, y: 135 }] },
    { id: "es-r-2", from: "SF_SURF",  to: "OS_LIVE",  fromPort: "right", toPort: "left", bidirectional: true, color: "#0284c7", label: "看板/展台", waypoints: [{ x: 1296, y: 379 }, { x: 1296, y: 665 }] },
    { id: "es-r-3", from: "SB_TRUST", to: "OS_GUARD", fromPort: "right", toPort: "left", dashed: true, color: "#b45309", label: "沙箱/租约", waypoints: [{ x: 1308, y: 566 }, { x: 1308, y: 347 }] },
    { id: "es-r-4", from: "SB_MCP",   to: "OS_SCHED", fromPort: "right", toPort: "left", bidirectional: true, color: "#dc2626", width: 2.4, label: "派单/模型", waypoints: [{ x: 1320, y: 653 }, { x: 1320, y: 241 }] },
    { id: "es-r-5", from: "SC_EVO",   to: "OS_DK",    fromPort: "right", toPort: "left", bidirectional: true, color: "#065f46", width: 2.2, label: "进化门禁", waypoints: [{ x: 1308, y: 840 }, { x: 1308, y: 771 }] }
  ]
};
