// AIP（智件）单应用标准架构图
// 真实拓扑：左（自然人 + 前端体）— 中（竖直唯一接口脊柱）— 右（OS 沙箱壳包裹后端 Pod）+ 顶部活体基因与生态进化闭环
window.AIP_META = {
  title: "AIP（智件）单应用标准架构图",
  subtitle: "左前端人机面 — 竖直接口脊柱 — 右后端 Pod 沙箱壳 + 顶部基因进化回环 · 点击容器折叠/展开，单击方块看细则",
  updatedAt: "2026-12-29 00:41",
  timeline: [
    { step: 1, date: "左翼", name: "自然人 + 五端漂移 + AIP 前端体", status: "done" },
    { step: 2, date: "竖脊柱", name: "唯一 MCP + 六大应用接口 + SDK 生命周期", status: "done" },
    { step: 3, date: "右翼沙箱", name: "后端 Pod（机械骨架 × 多 AI 正向冲刷 × 存储/原地成果）", status: "done" },
    { step: 4, date: "顶部闭环", name: "活体基因宪法 ↔ DebugKit 门禁 ↔ 母体分化/去分化", status: "active" }
  ]
};

window.AIP_GRAPH = {
  groups: [
    // ======================== 顶部闭环：活体基因宪法 + 外部生态（DebugKit & 母体） ========================
    {
      id: "A_GENOME",
      zone: "main",
      title: "活体基因与自描述宪法（/etc + /sys · 运行态锁死 ro，进化态受控升版留 20 快照）",
      subtitle: "既约束右侧 Pod 运行边界，又承接右侧知识沉淀做双态受控进化（扩权必主人审批）",
      x: 276, y: 36, w: 780, h: 120,
      bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
      dashed: false
    },
    {
      id: "A_ECO",
      zone: "main",
      title: "外部生态闭环（DebugKit 进化门禁 & 母体分化 ↔ 去分化）",
      subtitle: "自动索引 aip.arch.json · 母体向下分化特化 AIP，实战经验向上去分化反哺母体",
      x: 1096, y: 36, w: 568, h: 120,
      bg: "#ecfdf5", border: "#6ee7b7", headerBg: "#d1fae5", titleColor: "#065f46",
      dashed: false
    },

    // ======================== 左翼：AIP 前端体 ========================
    {
      id: "A_FRONT",
      zone: "main",
      title: "AIP 前端体（专攻复杂人机交流）",
      subtitle: "前端五层 + 状态锚点 + Context OS + 只读视觉面，绝不碰后端执行细节",
      x: 276, y: 214, w: 356, h: 732,
      bg: "#fdf2f8", border: "#f9a8d4", headerBg: "#fce7f3", titleColor: "#be185d",
      dashed: false
    },
    {
      id: "A_FE_UI",
      parent: "A_FRONT",
      zone: "main",
      title: "人类视觉与机械呈现面（只读/审批）",
      subtitle: "左聊右看看板 / 成果展台 / 本地机械 UI，无旁路派单权",
      x: 294, y: 734, w: 320, h: 192,
      bg: "#ffffff", border: "#38bdf8", headerBg: "#e0f2fe", titleColor: "#0369a1",
      dashed: true
    },

    // ======================== 中央竖脊柱：唯一控制与信息接口（SDK） ========================
    {
      id: "A_SPINE",
      zone: "main",
      title: "唯一控制与信息接口脊柱（SDK）",
      subtitle: "前后端硬边界 · 统一 MCP + 六大一等公民对象接口 + 七阶段生命周期",
      x: 684, y: 214, w: 244, h: 732,
      bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
      dashed: false
    },

    // ======================== 右翼：OS 沙箱护栏壳包裹的后端 Pod 智舱 ========================
    {
      id: "A_POD",
      zone: "main",
      title: "AIP 后端 Pod 智舱（外壳即 OS 沙箱护栏：1 主身份 ↔ N 分用户 · 四条实用边界 · 1% 破防 · 四档同步）",
      subtitle: "锁死核心与他应用 / 本应用三区 rwx / 宿主工具链与 GPU 放行 / 外部目录默认只读",
      x: 980, y: 214, w: 684, h: 732,
      bg: "#f0fdf4", border: "#86efac", headerBg: "#dcfce7", titleColor: "#15803d",
      dashed: false
    },
    {
      id: "A_ENGINE",
      parent: "A_POD",
      zone: "main",
      title: "核心生产发动机（粗糙机械骨架 × 多 AI 正向冲刷降噪 × 钝器工具 × 受控委派）",
      subtitle: "用极简确定性轨道收束大模型随机性 · 98–99% 正向冲刷 · 权限只减不增",
      x: 1006, y: 266, w: 632, h: 312,
      bg: "#ffffff", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#166534",
      dashed: true
    },
    {
      id: "A_STORAGE",
      parent: "A_POD",
      zone: "main",
      title: "专属存储、活记忆与原地成果空间（AIOS-FHS 七目录切片）",
      subtitle: "工作区/AWBS 交叠写 + 二分挂载 + 专属知识域(四档流向) + 原地成果服务(/live/)",
      x: 1006, y: 606, w: 632, h: 316,
      bg: "#f0fdfa", border: "#5eead4", headerBg: "#ccfbf1", titleColor: "#0f766e",
      dashed: true
    }
  ],

  nodes: [
    // --- 极左：自然人 & 五端宿主漂移（裸立在左翼外侧）---
    {
      id: "AH_USER", group: null,
      x: 56, y: 344, w: 176, h: 120,
      title: "自然人\n（认知锚点 / 2FA）",
      desc: "一账号=同一数字大脑，注意力最稀缺；只做方向拍板、纠偏反训练、审批与体验验收",
      accent: "#2563eb"
    },
    {
      id: "AH_DRIFT", group: null,
      x: 56, y: 540, w: 176, h: 132,
      title: "五端宿主漂移\n（换端不换身份）",
      desc: "Codex / Claude Code / Antigravity / OpenCode / Web-MCP，经 app_bootstrap 拉起同一逻辑主身份",
      accent: "#0284c7"
    },

    // --- 顶部：活体基因 ---
    {
      id: "AG_MAN", group: "A_GENOME",
      x: 298, y: 80, w: 228, h: 58,
      title: "app.yaml 声明清单",
      desc: "元数据、app_kind、目录槽位、挂载、最小权限策略、进化与四档同步唯一声明源",
      accent: "#b45309"
    },
    {
      id: "AG_ARCH", group: "A_GENOME",
      x: 548, y: 80, w: 236, h: 58,
      title: "aip.arch.json 本体",
      desc: "显式映射三层范式、子模块挂载与运行端点；凡变更必过自洽校验，禁止零散补丁漂移",
      accent: "#065f46"
    },
    {
      id: "AG_BLUE", group: "A_GENOME",
      x: 806, y: 80, w: 228, h: 58,
      title: "活体蓝图与认知定义",
      desc: "living_blueprint（成长×生长×重组）+ AGENTS.md + SKILL.md（双态受控升版/回滚）",
      accent: "#d97706"
    },

    // --- 顶部右侧：外部生态 ---
    {
      id: "AE_DK", group: "A_ECO",
      x: 1118, y: 80, w: 248, h: 58,
      title: "DebugKit 自索引与门禁",
      desc: "架构不是画的是索引出来的 · 校验三层可追溯、无孤岛、自洽",
      accent: "#059669"
    },
    {
      id: "AE_MAT", group: "A_ECO",
      x: 1388, y: 80, w: 254, h: 58,
      title: "母体分化 ↔ 生产去分化",
      desc: "os_developer / app_developer 向下分化特化 AIP；实战经验向上去分化抽离反哺母体（卖标不泄本）",
      accent: "#15803d"
    },

    // --- 左翼：AIP 前端体 ---
    { id: "AF_1",   group: "A_FRONT", x: 300, y: 266, w: 308, h: 58, title: "F1 意图接驳与降噪", desc: "吸收碎片语音、情绪与跳脱灵感，联立上下文与现实状态", accent: "#be185d" },
    { id: "AF_2",   group: "A_FRONT", x: 300, y: 342, w: 308, h: 58, title: "F2 反训练与双向校准", desc: "发现盲区直接反驳对齐，严格拆开讨论、查询与授权执行", accent: "#db2777" },
    { id: "AF_ANC", group: "A_FRONT", x: 300, y: 418, w: 308, h: 58, title: "状态锚点（议题 / 决定 / 位置）", desc: "插问进度秒回原讨论位，纠正一次永久生效，旧回执绝不覆盖新决定", accent: "#be185d" },
    { id: "AF_4",   group: "A_FRONT", x: 300, y: 494, w: 308, h: 58, title: "F4 任务编译层（6 项硬契约）", desc: "原话锚点 / 唯一输入 / 交付契约 / 保护红线卡 / 真机验收 / 禁做清单", accent: "#9d174d" },
    { id: "AF_5",   group: "A_FRONT", x: 300, y: 570, w: 308, h: 58, title: "F5 30 秒汇报降维与守门", desc: "把海量日志压成 3 句首屏（结论/依据/影响），严控打扰频次", accent: "#e11d48" },
    { id: "AF_CTX", group: "A_FRONT", x: 300, y: 646, w: 308, h: 58, title: "Context OS（AGENTS + 6 树）", desc: "含两条第一性原理硬门禁：人话透视律 + 外部成熟资源优先律", accent: "#9d174d" },
    // 视觉面子框
    { id: "AU_BOARD", group: "A_FE_UI", x: 310, y: 780, w: 288, h: 54, title: "左聊右看协同看板 & 双向待办", desc: "稀缺协助卡(ai_to_human) / 正办 / 心愿单(human_to_ai P0-P4 禁裸填) / 暂存池", accent: "#0284c7" },
    { id: "AU_SHOW",  group: "A_FE_UI", x: 310, y: 850, w: 140, h: 58, title: "专属成果站", desc: "/apps/<id> + /live/ 实时穿透展示", accent: "#0369a1" },
    { id: "AU_MECH",  group: "A_FE_UI", x: 458, y: 850, w: 140, h: 58, title: "本地机械 UI", desc: "纯渲染与按键播放，需决策回前端秘书", accent: "#0891b2" },

    // --- 中央竖脊柱：MCP + 六大应用级接口 + SDK 生命周期 ---
    { id: "SP_MCP",  group: "A_SPINE", x: 704, y: 266, w: 204, h: 86, title: "唯一控制总闸\n统一 MCP", desc: "前后端唯一硬边界 · 100% 鉴权与审计 · 宽进严核心（清剿 7 大 AI-Native 病毒）", accent: "#7c3aed", highlight: true },
    { id: "SP_I1",   group: "A_SPINE", x: 704, y: 374, w: 204, h: 50, title: "① 决定与锚点接口", desc: "带版本决定、纠正与阅读锚点", accent: "#6d28d9" },
    { id: "SP_I2",   group: "A_SPINE", x: 704, y: 438, w: 204, h: 50, title: "② 契约与租约接口", desc: "任务书、写集边界、超时与 ogt_", accent: "#6d28d9" },
    { id: "SP_I3",   group: "A_SPINE", x: 704, y: 502, w: 204, h: 50, title: "③ 事实与原件接口", desc: "Changeset、回执与三元组原件位置", accent: "#6d28d9" },
    { id: "SP_I4",   group: "A_SPINE", x: 704, y: 566, w: 204, h: 50, title: "④ 自描述与进化接口", desc: "*.arch.json 与 DebugKit 门禁", accent: "#059669" },
    { id: "SP_I5",   group: "A_SPINE", x: 704, y: 630, w: 204, h: 50, title: "⑤ 知识与正向冲刷", desc: "四档流向经验、偏好与正例养料", accent: "#5b21b6" },
    { id: "SP_I6",   group: "A_SPINE", x: 704, y: 694, w: 204, h: 50, title: "⑥ 注意力阀门接口", desc: "稀缺协助卡 / 审批池 / 30s 人话", accent: "#be185d" },
    { id: "SP_LIFE", group: "A_SPINE", x: 704, y: 766, w: 204, h: 156, title: "SDK 七阶段生命周期\n& 七大原语", desc: "onInstall → onBootstrap → onTaskEnter → onStepRun → onDeliver → onEvolve → onRollback\nAppManifest / Lifecycle / SurfaceKit / FlowKit / MemoryKit / TrustKit / CoachKit", accent: "#1e40af" },

    // --- 右翼：核心生产发动机 ---
    { id: "AE_SKEL", group: "A_ENGINE", x: 1030, y: 314, w: 278, h: 100, title: "粗糙机械骨架\n（领域本质轨道）", desc: "状态机、固定目录槽位、原子回执、确定性脚本门禁 · 把大模型随机性收束进确定性结构", accent: "#15803d" },
    { id: "AE_LOOP", group: "A_ENGINE", x: 1336, y: 314, w: 278, h: 100, title: "多 AI 内循环降噪\n（98–99% 正向冲刷）", desc: "常态 0.01x 巡航 + 攻坚 6.3 异构分位协作 · 大量正例持续冲刷，仅 1–2% 反例精准排除", accent: "#16a34a" },
    { id: "AE_TOOL", group: "A_ENGINE", x: 1030, y: 446, w: 278, h: 106, title: "钝器工具层 +\n外部运行器适配", desc: "宽进严核心脏活封装 · Codex/豆包/Claude/OpenCode/Docker · 宿主机工具链与 GPU 默认可用", accent: "#0f766e" },
    { id: "AE_SUB",  group: "A_ENGINE", x: 1336, y: 446, w: 278, h: 106, title: "受控子智能体委派\n（双轨权限衰减）", desc: "P_child ⊆ P_parent · 严禁透传 oga_，只发 ≤2h ogt_ 短令牌 · OS 分用户与看门狗超时回收", accent: "#0d9488" },

    // --- 右翼：专属存储与交付 ---
    { id: "AS_WORK",  group: "A_STORAGE", x: 1030, y: 656, w: 278, h: 106, title: "专属工作区 +\nAWBS 交叠写", desc: "/work/<app> 完全 rwx + /tmp/<app> 自动重定向 · View 封签投影 + Changeset 验签仲裁", accent: "#0f766e" },
    { id: "AS_MOUNT", group: "A_STORAGE", x: 1336, y: 656, w: 278, h: 106, title: "外部资产挂载二分法", desc: "base_pack(只读基础包 ro) vs app_data(自有生产库显式 rw) · GB 级大资产走 manifest_only 索引", accent: "#0891b2" },
    { id: "AS_KB",    group: "A_STORAGE", x: 1030, y: 790, w: 278, h: 106, title: "专属知识域\n（/kb/ns/<app>）", desc: "FTS5 + 可选向量 · 四档流向控权（双向/只入/只出/隔离）· 8h 代谢经 Changeset 写回", accent: "#6d28d9" },
    { id: "AS_OUT",   group: "A_STORAGE", x: 1336, y: 790, w: 278, h: 106, title: "正式交付与\n原地成果服务", desc: "deliverables/ + 节点本地服务(/live/ 穿透) · 必填三元组(host/path/live_url) · 私有封存走 2FA", accent: "#166534" }
  ],

  edges: [
    // 极左自然人/漂移 <-> 左翼前端体
    { id: "ea-u-f",    from: "AH_USER",  to: "AF_1",     fromPort: "right",  toPort: "left", bidirectional: true, color: "#be185d", width: 2.4, label: "对话/纠偏", waypoints: [{ x: 254, y: 404 }, { x: 254, y: 295 }] },
    { id: "ea-u-ui",   from: "AH_USER",  to: "AU_BOARD", fromPort: "left",   toPort: "left", color: "#0284c7", label: "看成果/审批", waypoints: [{ x: 26, y: 404 }, { x: 26, y: 807 }], labelPos: { x: 26, y: 610 } },
    { id: "ea-dr-ctx", from: "AH_DRIFT", to: "AF_CTX",   fromPort: "right",  toPort: "left", dashed: true, color: "#0284c7", label: "拉起", waypoints: [{ x: 254, y: 606 }, { x: 254, y: 675 }] },

    // 左翼内部流
    { id: "ea-f1-f2",  from: "AF_1",     to: "AF_2",     fromPort: "bottom", toPort: "top",  color: "#be185d", label: "" },
    { id: "ea-f2-anc", from: "AF_2",     to: "AF_ANC",   fromPort: "bottom", toPort: "top",  bidirectional: true, color: "#db2777", label: "" },
    { id: "ea-anc-f4", from: "AF_ANC",   to: "AF_4",     fromPort: "bottom", toPort: "top",  color: "#9d174d", label: "" },

    // 左翼 <-> 竖脊柱
    { id: "ea-f4-mcp", from: "AF_4",     to: "SP_MCP",   fromPort: "right",  toPort: "left", color: "#7c3aed", width: 2.6, label: "编译派单", waypoints: [{ x: 658, y: 523 }, { x: 658, y: 309 }], labelPos: { x: 658, y: 416 } },
    { id: "ea-i6-f5",  from: "SP_I6",    to: "AF_5",     fromPort: "left",   toPort: "right",dashed: true, color: "#e11d48", label: "回执/稀缺卡", waypoints: [{ x: 658, y: 719 }, { x: 658, y: 599 }], labelPos: { x: 658, y: 660 } },

    // 竖脊柱 <-> 右翼后端 Pod
    { id: "ea-mcp-sk", from: "SP_MCP",   to: "AE_SKEL",  fromPort: "right",  toPort: "left", color: "#15803d", width: 2.6, label: "机械派发", waypoints: [{ x: 954, y: 309 }, { x: 954, y: 364 }] },
    { id: "ea-wk-i3",  from: "AS_WORK",  to: "SP_I3",    fromPort: "left",   toPort: "right",color: "#7c3aed", width: 2.4, label: "Changeset", waypoints: [{ x: 954, y: 709 }, { x: 954, y: 527 }], labelPos: { x: 954, y: 618 } },
    { id: "ea-kb-i5",  from: "AS_KB",    to: "SP_I5",    fromPort: "left",   toPort: "right",bidirectional: true, dashed: true, color: "#5b21b6", label: "知识流", waypoints: [{ x: 954, y: 843 }, { x: 954, y: 655 }], labelPos: { x: 954, y: 780 } },

    // 右翼内部
    { id: "ea-sk-lp",  from: "AE_SKEL",  to: "AE_LOOP",  fromPort: "right",  toPort: "left", bidirectional: true, color: "#16a34a", label: "降噪" },
    { id: "ea-sk-tl",  from: "AE_SKEL",  to: "AE_TOOL",  fromPort: "bottom", toPort: "top",  color: "#0f766e", label: "" },
    { id: "ea-lp-sub", from: "AE_LOOP",  to: "AE_SUB",   fromPort: "bottom", toPort: "top",  color: "#0d9488", label: "委派" },
    { id: "ea-tl-wk",  from: "AE_TOOL",  to: "AS_WORK",  fromPort: "bottom", toPort: "top",  bidirectional: true, color: "#0f766e", label: "沙箱读写" },
    { id: "ea-sub-out",from: "AE_SUB",   to: "AS_OUT",   fromPort: "bottom", toPort: "top",  color: "#166534", label: "交付", waypoints: [{ x: 1626, y: 552 }, { x: 1626, y: 843 }] },

    // 顶部基因约束与生态闭环
    { id: "ea-man-sk", from: "AG_MAN",   to: "AE_SKEL",  fromPort: "bottom", toPort: "top",  dashed: true, color: "#b45309", label: "约束权限与边界", waypoints: [{ x: 412, y: 184 }, { x: 1169, y: 184 }], labelPos: { x: 800, y: 184 } },
    { id: "ea-ar-dk",  from: "AG_ARCH",  to: "AE_DK",    fromPort: "top",    toPort: "top",  bidirectional: true, color: "#059669", label: "自索引与门禁", waypoints: [{ x: 666, y: 18 }, { x: 1242, y: 18 }], labelPos: { x: 954, y: 18 } },
    { id: "ea-dk-mat", from: "AE_DK",    to: "AE_MAT",   fromPort: "right",  toPort: "left", bidirectional: true, color: "#15803d", label: "收敛" },

    // 两大外圈回流闭环（彻底消灭底部第四段！）
    {
      id: "ea-kb-evo", from: "AS_KB", to: "AG_BLUE", fromPort: "bottom", toPort: "bottom",
      dashed: true, color: "#d97706", width: 2.4, label: "经验沉淀 → 双态受控进化（app_evolve 升版/回滚）",
      waypoints: [{ x: 1169, y: 974 }, { x: 1716, y: 974 }, { x: 1716, y: 184 }, { x: 920, y: 184 }],
      labelPos: { x: 1716, y: 570 }
    },
    {
      id: "ea-out-show", from: "AS_OUT", to: "AU_SHOW", fromPort: "bottom", toPort: "bottom",
      color: "#166534", width: 2.6, label: "正式成品 & /live/ 穿透直达展台",
      waypoints: [{ x: 1475, y: 1012 }, { x: 380, y: 1012 }],
      labelPos: { x: 928, y: 1012 }
    }
  ]
};
