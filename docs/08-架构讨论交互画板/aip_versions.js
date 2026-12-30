// AIP 架构演进版本库（V1, V2, V3... 持续迭代，支持随时切回旧版对照）
window.AIP_VERSIONS = [
  {
    version: "V1",
    label: "V1 · 初版（含旧细节混杂，留档对照）",
    meta: window.AIP_META,
    graph: window.AIP_GRAPH
  },
  {
    version: "V2",
    label: "V2 · 纯净同粒度 AIP 核心定义架构",
    meta: {
      title: "AIP（智件）核心定义架构 · V2",
      subtitle: "最高公理：万物皆 AIP（业务 / 母体 / 办公厅 / DebugKit 全是 AIP → 自己能写自己），系统只服务于 AIP · 严格同粒度，零系统/SDK 杂项混入",
      updatedAt: "2026-12-29 09:33"
    },
    graph: {
      groups: [
        // 顶部：本体、基因与双态进化闭环
        {
          id: "V2_GENOME",
          zone: "main",
          title: "本体边界 × 自描述基因 × 双态受控进化",
          subtitle: "唯一逻辑主身份（跨端跨机不变）· 架构靠索引自描述 · 运行态锁死只读，进化态留快照可回滚，扩权必人批",
          x: 260, y: 36, w: 860, h: 124,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: false
        },
        // 顶部右侧：双属性生态演化（自己能写自己）
        {
          id: "V2_ECO",
          zone: "main",
          title: "双属性生态演化（万物皆 AIP · 自己能写自己）",
          subtitle: "母体 AIP 向下分化特化 AIP · 生产 AIP 经验向上去分化反哺母体 · 严守卖标不泄本",
          x: 1160, y: 36, w: 500, h: 124,
          bg: "#ecfdf5", border: "#6ee7b7", headerBg: "#d1fae5", titleColor: "#065f46",
          dashed: false
        },

        // 左翼：对人面（前端）
        {
          id: "V2_FRONT",
          zone: "main",
          title: "对人面（前端 · 专攻复杂人机交流）",
          subtitle: "前端智能体 + 只读人类展示面 · 绝不写后端执行细节，展示面绝不旁路直控后端",
          x: 260, y: 218, w: 344, h: 472,
          bg: "#fdf2f8", border: "#f9a8d4", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: false
        },

        // 中央竖门：唯一受控硬边界
        {
          id: "V2_GATE",
          zone: "main",
          title: "唯一受控硬边界",
          subtitle: "前端不碰后端执行，后端不碰人类裸输入",
          x: 656, y: 218, w: 196, h: 472,
          bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
          dashed: false
        },

        // 右翼：对机器面（后端）
        {
          id: "V2_BACK",
          zone: "main",
          title: "对机器面（后端 · 专攻把随机性收束为稳定系统性产出）",
          subtitle: "粗糙机械骨架与细分基底 × 同构后端智能体群（98–99% 正向冲刷）× 专属空间与产出",
          x: 904, y: 218, w: 756, h: 472,
          bg: "#f0fdf4", border: "#86efac", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: false
        },

        // 底部可折叠微观钻取：同构智能体（Agent）统一内部结构（默认折叠，绝不污染 AIP 同级视图）
        {
          id: "V2_AGENT_MICRO",
          zone: "flow",
          collapsed: true,
          title: "下一级钻取 · 同构智能体（Agent）统一内部结构（前端智能体与后端智能体共用同一套骨架）",
          subtitle: "两者不是不同物种，内部都是同一套微观结构，只是在 AIP 里所处位置、面对对象与权限不同",
          x: 260, y: 760, w: 1400, h: 150,
          bg: "#eff6ff", border: "#93c5fd", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: true
        }
      ],

      nodes: [
        // 极左外部锚点：自然人
        {
          id: "V2_HUMAN", group: null,
          x: 48, y: 382, w: 164, h: 136,
          title: "自然人\n（认知锚点）",
          desc: "唯一最终决策者 · 共享同一人的审美、底线与全局偏好 · 注意力最稀缺",
          accent: "#2563eb"
        },

        // 顶部：本体、基因与双态进化
        {
          id: "V2_ID", group: "V2_GENOME",
          x: 282, y: 82, w: 244, h: 60,
          title: "唯一逻辑主身份与边界",
          desc: "1 主身份跨端跨机不变 · 默认与其他 AIP 互不可见 · 专属工作区与知识域",
          accent: "#b45309"
        },
        {
          id: "V2_GENE", group: "V2_GENOME",
          x: 548, y: 82, w: 274, h: 60,
          title: "自描述基因 & 活体蓝图",
          desc: "声明清单 + 架构本体（架构靠索引呈现）+ 活体蓝图（成长 × 生长 × 重组）",
          accent: "#d97706"
        },
        {
          id: "V2_EVO", group: "V2_GENOME",
          x: 844, y: 82, w: 254, h: 60,
          title: "双态受控进化与自洽门禁",
          desc: "运行态锁死只读 → 进化态受控升版留快照可回滚 → 扩权必人批 + 变更必过自洽门禁",
          accent: "#ea580c"
        },

        // 顶部右侧：双属性生态
        {
          id: "V2_MAT", group: "V2_ECO",
          x: 1182, y: 82, w: 214, h: 60,
          title: "母体 AIP（Matrix）",
          desc: "推演细分品类方法论、并行搜索最优基底、携带最小胚胎向下分化",
          accent: "#065f46"
        },
        {
          id: "V2_PROD", group: "V2_ECO",
          x: 1426, y: 82, w: 212, h: 60,
          title: "生产 AIP（Production）",
          desc: "面向具体细分品类交付系统性产出，实战经验向上去分化抽离反哺母体",
          accent: "#15803d"
        },

        // 左翼：对人面（同粒度 2 大块）
        {
          id: "V2_FE_AG", group: "V2_FRONT",
          x: 288, y: 292, w: 288, h: 156,
          title: "前端智能体\n（同构 Agent · 对人特化）",
          desc: "接驳意图、反训练校准、守住状态锚点、编译正式任务、30 秒汇报守门（点开底部可看智能体内部统一结构）",
          accent: "#be185d"
        },
        {
          id: "V2_FE_UI", group: "V2_FRONT",
          x: 288, y: 496, w: 288, h: 152,
          title: "只读人类展示面\n（看成果 / 批复 / 机械 UI）",
          desc: "给人看成品、待办、协助卡与审批，绝不绕过前端智能体直控后端",
          accent: "#0284c7"
        },

        // 中央竖门
        {
          id: "V2_MCP", group: "V2_GATE",
          x: 676, y: 318, w: 156, h: 128,
          title: "唯一受控入口\n（单口标准门）",
          desc: "所有前后端控制指令、授权核验与审计唯一通道，杜绝旁路",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "V2_ATTN", group: "V2_GATE",
          x: 676, y: 500, w: 156, h: 124,
          title: "回执与人类\n注意力阀门",
          desc: "只把真证据、真成果与必须人类拍板的稀缺卡送回对人面",
          accent: "#be185d"
        },

        // 右翼：对机器面（同粒度 3 大块）
        {
          id: "V2_SKEL", group: "V2_BACK",
          x: 934, y: 288, w: 332, h: 162,
          title: "粗糙机械骨架 & 细分基底\n（确定性轨道 + 钝器工具）",
          desc: "第一性原理拆解出的极简稳定轨道与槽位 · 产出方向/品类变则基底必换 · 宽进严核心反对保守限制",
          accent: "#15803d"
        },
        {
          id: "V2_BE_AG", group: "V2_BACK",
          x: 1306, y: 288, w: 326, h: 162,
          title: "后端专业智能体群\n（同构 Agent · 正向冲刷）",
          desc: "在机械骨架内多路协作降噪：98–99% 正向冲刷归束 + 1–2% 精准反例 · 向下委派权限只减不增",
          accent: "#0f766e"
        },
        {
          id: "V2_SPACE", group: "V2_BACK",
          x: 934, y: 496, w: 698, h: 152,
          title: "专属空间、活记忆与系统性产出\n（工作区 / 声明式挂载 / 专属知识域 / 原地成品交付）",
          desc: "默认与其他 AIP 隔离 · 知识域按四档流向控权沉淀经验 · 交付完整系统性成品而非零散碎片",
          accent: "#0d9488"
        },

        // 底部可折叠微观钻取：同构 Agent 统一内部结构
        { id: "MA_1", group: "V2_AGENT_MICRO", x: 284,  y: 812, w: 244, h: 74, title: "① 角色认知与技能边界", desc: "明确职责、红线与领域方法论", accent: "#1d4ed8" },
        { id: "MA_2", group: "V2_AGENT_MICRO", x: 558,  y: 812, w: 244, h: 74, title: "② 状态锚点与工作记忆", desc: "保留当前对象、已定决策与已纠正前提", accent: "#2563eb" },
        { id: "MA_3", group: "V2_AGENT_MICRO", x: 832,  y: 812, w: 264, h: 74, title: "③ 正向冲刷推理循环", desc: "98–99% 正向目标冲刷 + 1–2% 反例排除", accent: "#0284c7" },
        { id: "MA_4", group: "V2_AGENT_MICRO", x: 1126, y: 812, w: 244, h: 74, title: "④ 受控动作与工具出口", desc: "经唯一授权门调用工具或产出事实变更", accent: "#7c3aed" },
        { id: "MA_5", group: "V2_AGENT_MICRO", x: 1400, y: 812, w: 236, h: 74, title: "⑤ 权限只减不增约束", desc: "子权限严格为父子集，临时短权用完即毁", accent: "#0f766e" }
      ],

      edges: [
        // 自然人 <-> 对人面
        { id: "v2-h-ag", from: "V2_HUMAN", to: "V2_FE_AG", fromPort: "right", toPort: "left", bidirectional: true, color: "#be185d", width: 2.4, label: "对话 / 反训练", waypoints: [{ x: 234, y: 450 }, { x: 234, y: 370 }] },
        { id: "v2-h-ui", from: "V2_HUMAN", to: "V2_FE_UI", fromPort: "right", toPort: "left", color: "#0284c7", label: "看成果 / 审批", waypoints: [{ x: 234, y: 450 }, { x: 234, y: 572 }] },

        // 对人面内部
        { id: "v2-ag-ui", from: "V2_FE_AG", to: "V2_FE_UI", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#e11d48", label: "30s 汇报 / 锚点" },

        // 对人面 <-> 唯一硬边界 <-> 对机器面
        { id: "v2-fe-mcp", from: "V2_FE_AG", to: "V2_MCP",   fromPort: "right", toPort: "left", color: "#7c3aed", width: 2.6, label: "编译任务" },
        { id: "v2-mcp-sk", from: "V2_MCP",   to: "V2_SKEL",  fromPort: "right", toPort: "left", color: "#15803d", width: 2.6, label: "受控派发" },
        { id: "v2-sp-at",  from: "V2_SPACE", to: "V2_ATTN",  fromPort: "left",  toPort: "right",color: "#be185d", width: 2.4, label: "回执 / 真卡点" },
        { id: "v2-at-fe",  from: "V2_ATTN",  to: "V2_FE_AG", fromPort: "left",  toPort: "right",dashed: true, color: "#be185d", label: "降维呈现", waypoints: [{ x: 630, y: 562 }, { x: 630, y: 416 }] },

        // 对机器面内部
        { id: "v2-sk-ag",  from: "V2_SKEL",  to: "V2_BE_AG", fromPort: "right",  toPort: "left", bidirectional: true, color: "#0f766e", label: "轨道内降噪" },
        { id: "v2-sk-sp",  from: "V2_SKEL",  to: "V2_SPACE", fromPort: "bottom", toPort: "top",  bidirectional: true, color: "#15803d", label: "读写 / 交付", toX: 1100 },
        { id: "v2-ag-sp",  from: "V2_BE_AG", to: "V2_SPACE", fromPort: "bottom", toPort: "top",  bidirectional: true, color: "#0d9488", label: "经验沉淀", toX: 1469 },

        // 顶部基因约束 + 生态分化闭环
        { id: "v2-id-sk",  from: "V2_ID",    to: "V2_SKEL",  fromPort: "bottom", toPort: "top",  dashed: true, color: "#b45309", label: "约束边界与权限", waypoints: [{ x: 404, y: 186 }, { x: 1100, y: 186 }], labelPos: { x: 754, y: 186 } },
        { id: "v2-ge-ev",  from: "V2_GENE",  to: "V2_EVO",   fromPort: "right",  toPort: "left", bidirectional: true, color: "#ea580c", label: "" },
        { id: "v2-ev-mt",  from: "V2_EVO",   to: "V2_MAT",   fromPort: "right",  toPort: "left", dashed: true, color: "#065f46", label: "自洽门禁" },
        { id: "v2-mt-pr",  from: "V2_MAT",   to: "V2_PROD",  fromPort: "right",  toPort: "left", bidirectional: true, color: "#15803d", width: 2.2, label: "分化↔去分化" },

        // 外圈双回流：知识沉淀 -> 双态受控进化；系统性成品 -> 只读人类展示面
        {
          id: "v2-sp-evo", from: "V2_SPACE", to: "V2_EVO", fromPort: "right", toPort: "bottom",
          dashed: true, color: "#ea580c", width: 2.4, label: "经验沉淀触发受控进化",
          waypoints: [{ x: 1712, y: 572 }, { x: 1712, y: 186 }, { x: 971, y: 186 }],
          labelPos: { x: 1712, y: 380 }
        },
        {
          id: "v2-sp-ui", from: "V2_SPACE", to: "V2_FE_UI", fromPort: "bottom", toPort: "bottom",
          color: "#15803d", width: 2.6, label: "系统性成品直达人类展示面",
          waypoints: [{ x: 1283, y: 724 }, { x: 432, y: 724 }],
          labelPos: { x: 856, y: 724 }
        },

        // 底部同构 Agent 内部串联
        { id: "v2-ma-1", from: "MA_1", to: "MA_2", fromPort: "right", toPort: "left", color: "#2563eb", label: "" },
        { id: "v2-ma-2", from: "MA_2", to: "MA_3", fromPort: "right", toPort: "left", color: "#0284c7", label: "" },
        { id: "v2-ma-3", from: "MA_3", to: "MA_4", fromPort: "right", toPort: "left", color: "#7c3aed", label: "" },
        { id: "v2-ma-4", from: "MA_4", to: "MA_5", fromPort: "right", toPort: "left", dashed: true, color: "#0f766e", label: "" }
      ]
    }
  },
  {
    version: "V3",
    label: "V3 · 去掉硬边界怪框，基因与演化彻底融入本体，细致且讲系统",
    meta: {
      title: "AIP（智件）完整系统架构 · V3",
      subtitle: "取消抽象中框（MCP 归入后端入口、注意力守门归入前端）；自描述基因与演化彻底融入本体；细致完整、按子系统可折叠钻取",
      updatedAt: "2026-12-29 09:38"
    },
    graph: {
      groups: [
        // 左翼：对人面（前端交互与注意力守门系统）
        {
          id: "V3_FRONT",
          zone: "main",
          title: "对人面 · 前端交互与注意力守门系统（专攻复杂人机交流）",
          subtitle: "前端智能体（含注意力守门与任务编译）+ 只读人类视觉面，绝不写后端执行细节",
          x: 244, y: 36, w: 484, h: 904,
          bg: "#fdf2f8", border: "#f9a8d4", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: false
        },
        {
          id: "V3_FE_AG",
          parent: "V3_FRONT",
          zone: "main",
          title: "前端智能体（同构 Agent · 对人特化）",
          subtitle: "意图接驳 → 反训练校准 ↔ 状态锚点 → 任务编译 → 注意力守门（30s 首屏 + 稀缺卡）",
          x: 268, y: 84, w: 436, h: 556,
          bg: "#ffffff", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#9d174d",
          dashed: true
        },
        {
          id: "V3_FE_UI",
          parent: "V3_FRONT",
          zone: "main",
          title: "人类视觉与机械呈现面（只读 / 审批，禁旁路派单）",
          subtitle: "左聊右看双向待办 / 专属成果站 / 本地机械 UI",
          x: 268, y: 664, w: 436, h: 252,
          bg: "#ffffff", border: "#38bdf8", headerBg: "#e0f2fe", titleColor: "#0369a1",
          dashed: true
        },

        // 右上：基因、自描述与双态演化中枢（彻底融入 AIP 本体！）
        {
          id: "V3_GENOME",
          zone: "main",
          title: "基因、自描述与双态演化中枢（统管前后两端边界与持续成长）",
          subtitle: "唯一逻辑主身份 · 声明清单 · aip.arch.json · 活体蓝图 · 双态受控进化 · DebugKit 门禁 · 母体分化↔去分化",
          x: 780, y: 36, w: 960, h: 232,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: false
        },

        // 右中：对机器面 · 生产发动机与受控执行体
        {
          id: "V3_ENGINE",
          zone: "main",
          title: "对机器面 · 生产发动机与受控执行体（把随机性收束进确定性轨道）",
          subtitle: "统一 MCP 入口鉴权 → 细分品类基底 → 粗糙机械骨架 ↔ 后端同构智能体群（98–99% 正向冲刷）→ 钝器/委派/看护",
          x: 780, y: 312, w: 960, h: 336,
          bg: "#f0fdf4", border: "#86efac", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: false
        },

        // 右下：专属空间、双层可信存储与原地交付
        {
          id: "V3_SPACE",
          zone: "main",
          title: "专属空间、双层可信存储与原地交付（默认与其他 AIP 物理隔离）",
          subtitle: "工作区 + AWBS 交叠写 + 二分挂载 + 专属知识域（四档流向/8h 代谢）+ 原地成品服务 + OS 四条边界与 1% 破防",
          x: 780, y: 690, w: 960, h: 250,
          bg: "#f0fdfa", border: "#5eead4", headerBg: "#ccfbf1", titleColor: "#0f766e",
          dashed: false
        }
      ],

      nodes: [
        // 极左外部锚点
        {
          id: "V3_HUMAN", group: null,
          x: 36, y: 260, w: 168, h: 128,
          title: "自然人\n（认知锚点 / 2FA）",
          desc: "唯一最终决策者 · 共享同一人的审美、底线与全局偏好 · 注意力最稀缺",
          accent: "#2563eb"
        },
        {
          id: "V3_DRIFT", group: null,
          x: 36, y: 460, w: 168, h: 132,
          title: "五端宿主漂移\n（换端不换身份）",
          desc: "Codex / Claude Code / Antigravity / OpenCode / Web-MCP，经 app_bootstrap 拉起同一逻辑主身份",
          accent: "#0284c7"
        },

        // 左翼 · 前端智能体内部（细致完整）
        { id: "V3_F1",   group: "V3_FE_AG", x: 292, y: 132, w: 388, h: 60, title: "意图接驳与降噪", desc: "吸收碎片语音、情绪与跳脱灵感，联立上下文与现实状态", accent: "#be185d" },
        { id: "V3_F2",   group: "V3_FE_AG", x: 292, y: 210, w: 388, h: 60, title: "反训练与双向校准", desc: "发现盲区直接反驳对齐，严格拆开讨论、查询与授权执行", accent: "#db2777" },
        { id: "V3_F3",   group: "V3_FE_AG", x: 292, y: 288, w: 388, h: 60, title: "状态锚点（议题 / 决定版本 / 阅读位置）", desc: "插问进度秒回原讨论位，纠正一次永久生效，旧回执绝不覆盖新决定", accent: "#be185d" },
        { id: "V3_F4",   group: "V3_FE_AG", x: 292, y: 366, w: 388, h: 64, title: "任务编译器（6 项硬契约 + 保护红线卡）", desc: "原话锚点 / 唯一输入 / 交付契约 / 保护红线锁定卡 / 真机验收 / 禁做清单", accent: "#9d174d" },
        { id: "V3_F5",   group: "V3_FE_AG", x: 292, y: 448, w: 388, h: 74, title: "人类注意力守门（30s 首屏 + 稀缺协助卡）", desc: "把海量回执压成 3 句人话首屏（结论/依据/影响）；仅 user_only 且无替代时才发稀缺协助卡", accent: "#e11d48" },
        { id: "V3_FCTX", group: "V3_FE_AG", x: 292, y: 540, w: 388, h: 78, title: "前端 Context OS（AGENTS + 6 树 + 双门禁）", desc: "热层 AGENTS + 温层 6 棵常青树 + 领域技能 · 人话透视律 + 外部成熟资源优先律", accent: "#9d174d" },

        // 左翼 · 人类视觉呈现面
        { id: "V3_UI_BOARD", group: "V3_FE_UI", x: 292, y: 712, w: 388, h: 82, title: "左聊右看协同看板 & 双向待办（禁裸填）", desc: "需我协助(ai_to_human) / 正办 / 心愿单(human_to_ai P0-P4) / 暂存池 / 审批池", accent: "#0284c7" },
        { id: "V3_UI_SHOW",  group: "V3_FE_UI", x: 292, y: 814, w: 186, h: 78, title: "专属成果站\n（/apps + /live/）", desc: "活体蓝图 / 正式成品 / 执行回执 / 2FA 私有封存", accent: "#0369a1" },
        { id: "V3_UI_MECH",  group: "V3_FE_UI", x: 494, y: 814, w: 186, h: 78, title: "本地机械 UI\n（渲染 / 播放）", desc: "纯本地交互，需 AI 决策回前端智能体", accent: "#0891b2" },

        // 右上 · 基因、自描述与双态演化中枢
        { id: "V3_ID",   group: "V3_GENOME", x: 804,  y: 84,  w: 212, h: 70, title: "唯一逻辑主身份", desc: "1 逻辑主身份 ↔ N 宿主机受限分用户，跨端跨机不变", accent: "#b45309" },
        { id: "V3_MAN",  group: "V3_GENOME", x: 1038, y: 84,  w: 212, h: 70, title: "声明清单 app.yaml", desc: "app_kind、目录槽位、挂载、最小权限、四档同步唯一声明", accent: "#d97706" },
        { id: "V3_ARCH", group: "V3_GENOME", x: 1272, y: 84,  w: 214, h: 70, title: "自描述 aip.arch.json", desc: "显式映射三层范式、子模块挂载与运行端点，架构靠索引呈现", accent: "#065f46" },
        { id: "V3_BLUE", group: "V3_GENOME", x: 1508, y: 84,  w: 208, h: 70, title: "活体蓝图与认知定义", desc: "living_blueprint（成长×生长×重组）+ AGENTS/SKILL", accent: "#ea580c" },
        { id: "V3_EVO",  group: "V3_GENOME", x: 804,  y: 174, w: 300, h: 72, title: "双态受控进化（app_evolve / 回滚）", desc: "运行态锁死 ro → 进化态免扰升版留 20 快照 → 扩权必主人审批", accent: "#ea580c" },
        { id: "V3_GATE", group: "V3_GENOME", x: 1126, y: 174, w: 280, h: 72, title: "DebugKit 自洽门禁", desc: "变更必过三层可追溯、无孤岛、自洽校验，禁零散补丁漂移", accent: "#059669" },
        { id: "V3_MAT",  group: "V3_GENOME", x: 1428, y: 174, w: 288, h: 72, title: "母体分化 ↔ 生产去分化", desc: "母体向下分化出特化 AIP（0.01x 并行基底搜索）；经验向上去分化反哺母体", accent: "#15803d" },

        // 右中 · 生产发动机与受控执行体（MCP 入口直接作为后端大门！）
        { id: "V3_ENTRY", group: "V3_ENGINE", x: 804,  y: 364, w: 206, h: 120, title: "统一 MCP 入口\n与鉴权审计", desc: "后端唯一受控大门 · 100% 鉴权审计 · 宽进严核心（清剿 7 大病毒）", accent: "#7c3aed", highlight: true },
        { id: "V3_BASIS", group: "V3_ENGINE", x: 1036, y: 364, w: 214, h: 120, title: "细分品类基底选择", desc: "系统性产出倒逼基底与前置骨架（3D 雕塑/解剖/装配；历史/都市/探案/爽文）", accent: "#0f766e" },
        { id: "V3_SKEL",  group: "V3_ENGINE", x: 1276, y: 364, w: 206, h: 120, title: "粗糙机械骨架", desc: "状态机、固定目录槽位、原子回执、确定性门禁 · 收束大模型随机性", accent: "#15803d" },
        { id: "V3_BE_AG", group: "V3_ENGINE", x: 1508, y: 364, w: 208, h: 120, title: "后端专业智能体群\n（98–99% 正向冲刷）", desc: "与前端同构的 Agent · 常态 0.01x / 攻坚 6.3 协作 · 1–2% 反例精准排除", accent: "#16a34a" },
        { id: "V3_TOOL",  group: "V3_ENGINE", x: 804,  y: 516, w: 294, h: 108, title: "钝器工具层 + 外部运行器适配", desc: "宽进严核心脏活封装 · Codex/豆包/Claude/OpenCode/Docker · 复用宿主工具链与 GPU", accent: "#0f766e" },
        { id: "V3_DELEG", group: "V3_ENGINE", x: 1124, y: 516, w: 288, h: 108, title: "受控子委派（双轨权限衰减）", desc: "P_child ⊆ P_parent · 严禁透传 oga_，只发 ≤2h ogt_ 短令牌 · OS 分用户硬隔离", accent: "#0d9488" },
        { id: "V3_WATCH", group: "V3_ENGINE", x: 1438, y: 516, w: 278, h: 108, title: "运行看护与异常自愈（Watchdog）", desc: "软超时逼停交《情况/阶段成果说明》· 硬超时回收进程树 · OnFault 自愈插槽", accent: "#dc2626" },

        // 右下 · 专属空间、双层可信存储与原地交付
        { id: "V3_WORK",  group: "V3_SPACE", x: 804,  y: 740, w: 290, h: 78, title: "专属工作区 & 临时区", desc: "/work/<app> rwx · /tmp/<app> 自动重定向 TEMP/CACHE", accent: "#0f766e" },
        { id: "V3_AWBS",  group: "V3_SPACE", x: 1120, y: 740, w: 294, h: 78, title: "AWBS 双层可信存储", desc: "View 封签投影 + Changeset 验签仲裁(readonly_violation/stale_base) + clean-rebuild", accent: "#0d9488" },
        { id: "V3_MOUNT", group: "V3_SPACE", x: 1440, y: 740, w: 276, h: 78, title: "外部资产二分挂载", desc: "base_pack(只读 ro) vs app_data(自有可写 rw) · GB 级大资产走 manifest_only", accent: "#0891b2" },
        { id: "V3_KB",    group: "V3_SPACE", x: 804,  y: 838, w: 290, h: 80, title: "专属知识域（/kb/ns/<app>）", desc: "FTS5+可选向量 · 四档流向控权 · 快热 0.01x 入库 / 慢冷 8h 代谢经 Changeset 写回", accent: "#6d28d9" },
        { id: "V3_OUT",   group: "V3_SPACE", x: 1120, y: 838, w: 294, h: 80, title: "系统性成品 & 原地服务 /live/", desc: "deliverables/ + 节点本地服务端口映射（大件不上传新加坡）· 必填三元组 · 私有封存 2FA", accent: "#166534" },
        { id: "V3_BOUND", group: "V3_SPACE", x: 1440, y: 838, w: 276, h: 80, title: "OS 四条边界 + 1% 破防 + WORM", desc: "锁核心与他应用 / 三区 rwx / 放行工具链 / 外部默认只读 · 1% TOTP 破防离线复锁", accent: "#991b1b" }
      ],

      edges: [
        // 极左 -> 对人面
        { id: "v3-h-f1",  from: "V3_HUMAN", to: "V3_F1",       fromPort: "right", toPort: "left", bidirectional: true, color: "#be185d", width: 2.4, label: "对话/纠偏", waypoints: [{ x: 222, y: 324 }, { x: 222, y: 162 }] },
        { id: "v3-h-ui",  from: "V3_HUMAN", to: "V3_UI_BOARD", fromPort: "left",  toPort: "left", color: "#0284c7", label: "看成果/审批", waypoints: [{ x: 14, y: 324 }, { x: 14, y: 753 }], labelPos: { x: 14, y: 560 } },
        { id: "v3-dr-ct", from: "V3_DRIFT", to: "V3_FCTX",     fromPort: "right", toPort: "left", dashed: true, color: "#0284c7", label: "拉起", waypoints: [{ x: 222, y: 526 }, { x: 222, y: 579 }] },

        // 前端内部串联
        { id: "v3-f1-f2", from: "V3_F1", to: "V3_F2", fromPort: "bottom", toPort: "top", color: "#be185d", label: "" },
        { id: "v3-f2-f3", from: "V3_F2", to: "V3_F3", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#db2777", label: "" },
        { id: "v3-f3-f4", from: "V3_F3", to: "V3_F4", fromPort: "bottom", toPort: "top", color: "#9d174d", label: "" },
        { id: "v3-f5-ui", from: "V3_F5", to: "V3_UI_BOARD", fromPort: "right", toPort: "right", color: "#e11d48", label: "30s 首屏/协助卡", waypoints: [{ x: 716, y: 485 }, { x: 716, y: 753 }], labelPos: { x: 716, y: 636 } },

        // 前端 <-> 后端（取消抽象中框，直连后端统一 MCP 大门！）
        { id: "v3-f4-en", from: "V3_F4",   to: "V3_ENTRY", fromPort: "right", toPort: "left", color: "#7c3aed", width: 2.6, label: "经统一 MCP 派单", waypoints: [{ x: 754, y: 398 }, { x: 754, y: 424 }], labelPos: { x: 754, y: 374 } },
        { id: "v3-aw-f5", from: "V3_AWBS", to: "V3_F5",    fromPort: "top",   toPort: "right",dashed: true, color: "#e11d48", width: 2.2, label: "回执/真卡点", waypoints: [{ x: 1267, y: 668 }, { x: 754, y: 668 }, { x: 754, y: 485 }], labelPos: { x: 754, y: 580 } },

        // 基因中枢内部 & 向下约束
        { id: "v3-g-1",   from: "V3_ID",   to: "V3_MAN",   fromPort: "right",  toPort: "left", color: "#b45309", label: "" },
        { id: "v3-g-2",   from: "V3_MAN",  to: "V3_ARCH",  fromPort: "right",  toPort: "left", color: "#065f46", label: "" },
        { id: "v3-g-3",   from: "V3_ARCH", to: "V3_BLUE",  fromPort: "right",  toPort: "left", color: "#ea580c", label: "" },
        { id: "v3-g-4",   from: "V3_EVO",  to: "V3_GATE",  fromPort: "right",  toPort: "left", bidirectional: true, color: "#059669", label: "自洽校验" },
        { id: "v3-g-5",   from: "V3_GATE", to: "V3_MAT",   fromPort: "right",  toPort: "left", bidirectional: true, color: "#15803d", label: "分化↔去分化" },
        { id: "v3-man-en",from: "V3_MAN",  to: "V3_ENTRY", fromPort: "bottom", toPort: "top",  dashed: true, color: "#b45309", label: "约束权限边界", waypoints: [{ x: 1144, y: 280 }, { x: 907, y: 280 }], labelPos: { x: 1025, y: 280 } },

        // 生产发动机内部
        { id: "v3-e-1",   from: "V3_ENTRY", to: "V3_BASIS", fromPort: "right",  toPort: "left", color: "#7c3aed", label: "鉴权" },
        { id: "v3-e-2",   from: "V3_BASIS", to: "V3_SKEL",  fromPort: "right",  toPort: "left", color: "#0f766e", label: "定基底" },
        { id: "v3-e-3",   from: "V3_SKEL",  to: "V3_BE_AG", fromPort: "right",  toPort: "left", bidirectional: true, color: "#15803d", label: "降噪循环" },
        { id: "v3-e-4",   from: "V3_SKEL",  to: "V3_TOOL",  fromPort: "bottom", toPort: "top",  color: "#0f766e", label: "", waypoints: [{ x: 1379, y: 500 }, { x: 951, y: 500 }] },
        { id: "v3-e-5",   from: "V3_TOOL",  to: "V3_DELEG", fromPort: "right",  toPort: "left", color: "#0d9488", label: "委派" },
        { id: "v3-e-6",   from: "V3_WATCH", to: "V3_DELEG", fromPort: "left",   toPort: "right",dashed: true, color: "#dc2626", label: "超时回收" },

        // 发动机 <-> 存储与交付空间
        { id: "v3-t-wk",  from: "V3_TOOL",  to: "V3_WORK",  fromPort: "bottom", toPort: "top",  bidirectional: true, color: "#0f766e", label: "沙箱读写" },
        { id: "v3-wk-aw", from: "V3_WORK",  to: "V3_AWBS",  fromPort: "right",  toPort: "left", color: "#0d9488", label: "collect" },
        { id: "v3-aw-ou", from: "V3_AWBS",  to: "V3_OUT",   fromPort: "bottom", toPort: "top",  color: "#166534", label: "验签交付" },
        { id: "v3-de-kb", from: "V3_DELEG", to: "V3_KB",    fromPort: "bottom", toPort: "top",  dashed: true, color: "#6d28d9", label: "经验召回/入库", waypoints: [{ x: 1268, y: 670 }, { x: 949, y: 670 }] },

        // 两大外圈回流：知识沉淀 -> 基因双态进化；成品 -> 人类展示面
        {
          id: "v3-kb-evo", from: "V3_KB", to: "V3_EVO", fromPort: "bottom", toPort: "bottom",
          dashed: true, color: "#ea580c", width: 2.4, label: "经验沉淀触发双态受控进化（app_evolve）",
          waypoints: [{ x: 949, y: 970 }, { x: 1786, y: 970 }, { x: 1786, y: 298 }, { x: 954, y: 298 }],
          labelPos: { x: 1786, y: 580 }
        },
        {
          id: "v3-out-show", from: "V3_OUT", to: "V3_UI_SHOW", fromPort: "bottom", toPort: "bottom",
          color: "#166534", width: 2.6, label: "系统性成品 & /live/ 穿透直达人类展台",
          waypoints: [{ x: 1267, y: 1004 }, { x: 385, y: 1004 }],
          labelPos: { x: 826, y: 1004 }
        }
      ]
    }
  },
  {
    version: "V4",
    label: "V4 · 按物理定义重写：去前后端必选、去自描述文件、三分 AIP 身份/Agent/运行器",
    meta: {
      title: "AIP（智件）架构图 · V4（物理定义版）",
      subtitle: "严格对齐已定物理定义：AIP 身份 ≠ Agent ≠ 外部运行器 · 程序骨架非固定且参与自主进化 · 前后端降为按需选配",
      updatedAt: "2026-12-29 09:58"
    },
    graph: {
      groups: [
        // 顶部：AIP 本体归属（唯一身份 × 专属目录）
        {
          id: "V4_ID_DIR",
          zone: "main",
          title: "AIP 本体归属（唯一身份 × 专属目录）",
          subtitle: "归属单一自然人账号 · 全局唯一身份与权限天花板 · 跨机跨端不变 · 专属目录默认与其他 AIP 隔离",
          x: 60, y: 36, w: 1560, h: 120,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: false
        },

        // 中央主域：AIP 核心运行体（程序骨架 × 智能体群）
        {
          id: "V4_CORE",
          zone: "main",
          title: "AIP 核心运行体（确定性程序骨架组织约束概率性智能体协作）",
          subtitle: "不强制拆分前后端 · 持续产出产品或持续提供服务",
          x: 60, y: 204, w: 1120, h: 484,
          bg: "#f0fdf4", border: "#86efac", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: false
        },
        {
          id: "V4_SKEL_BOX",
          parent: "V4_CORE",
          zone: "main",
          title: "程序骨架（确定性，非固定，随目标参与自主进化）",
          subtitle: "把智能体的概率性输出收束到稳定可控的轨道内",
          x: 86, y: 254, w: 492, h: 410,
          bg: "#ffffff", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#166534",
          dashed: true
        },
        {
          id: "V4_AGENT_BOX",
          parent: "V4_CORE",
          zone: "main",
          title: "智能体群（Agent · 逻辑认知与决策单元）",
          subtitle: "挂载于 AIP 身份之下，持权限子集 · 不等于运行器",
          x: 616, y: 254, w: 538, h: 410,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: true
        },

        // 右翼独立域：外部 Agent 运行器 / 驱动器（可随时替换的发动机）
        {
          id: "V4_RUNNERS",
          zone: "main",
          title: "外部 Agent 运行器 / 驱动器（可随时替换）",
          subtitle: "不占有 AIP 身份，不占有 Agent 状态 · 装载运行，随时换端换模型",
          x: 1228, y: 204, w: 392, h: 484,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: true
        },

        // 底部闭环：自主进化与万物皆 AIP
        {
          id: "V4_EVO_BOX",
          zone: "main",
          title: "自主进化闭环（同步改进知识、智能体指令与程序骨架）",
          subtitle: "依据运行记录与反馈 · 留存旧快照并通过检查 · 扩权须经自然人批准 · 万物皆 AIP 实现自己能写自己",
          x: 60, y: 734, w: 1560, h: 164,
          bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
          dashed: false
        }
      ],

      nodes: [
        // 顶部：自然人 / AIP 身份 / 专属目录
        {
          id: "V4_PERSON", group: "V4_ID_DIR",
          x: 84, y: 80, w: 344, h: 58,
          title: "单一自然人账号（归属与扩权批准）",
          desc: "唯一最终授权人，所有 AIP 身份与权限上限均锚定在此账号下",
          accent: "#2563eb"
        },
        {
          id: "V4_AIP_ID", group: "V4_ID_DIR",
          x: 460, y: 80, w: 416, h: 58,
          title: "AIP 唯一身份（标识 + 权限天花板）",
          desc: "一个 AIP 全局只有一个主身份；跨多台设备、多端运行器、换大模型均不变",
          accent: "#d97706", highlight: true
        },
        {
          id: "V4_DIRS", group: "V4_ID_DIR",
          x: 908, y: 80, w: 688, h: 58,
          title: "专属目录（工作目录 / 知识目录 / 临时目录 / 显式外部挂载）",
          desc: "宿主机文件系统中仅对该 AIP 开放读写的独立目录集合，对其他 AIP 默认不可见",
          accent: "#0f766e"
        },

        // 中左：程序骨架
        {
          id: "V4_BASIS", group: "V4_SKEL_BOX",
          x: 110, y: 300, w: 444, h: 66,
          title: "细分品类基底（产出目标决定骨架形态）",
          desc: "产出方向与细分品类改变时，底层基底组合与前置步骤随之改变",
          accent: "#0f766e"
        },
        {
          id: "V4_TRACK", group: "V4_SKEL_BOX",
          x: 110, y: 386, w: 444, h: 72,
          title: "执行步骤、状态流转与文件槽位",
          desc: "确定性程序构成的运行轨道，规范输入范围与输出落点",
          accent: "#15803d"
        },
        {
          id: "V4_TOOL", group: "V4_SKEL_BOX",
          x: 110, y: 478, w: 444, h: 72,
          title: "工具接口与确定性检查规则",
          desc: "封装确定性脏活与校验门禁，宽进严核心，反对无依据保守限制",
          accent: "#16a34a"
        },
        {
          id: "V4_DELIV", group: "V4_SKEL_BOX",
          x: 110, y: 570, w: 444, h: 72,
          title: "持续产出：产品交付 / 持续服务",
          desc: "向外稳定交付完整产品或持续运行的服务能力",
          accent: "#047857"
        },

        // 中右：智能体群（Agent）
        {
          id: "V4_AG_ID", group: "V4_AGENT_BOX",
          x: 640, y: 300, w: 490, h: 66,
          title: "Agent 子身份与权限子集（只减不增）",
          desc: "长期岗位持长期子身份，单次子任务持用完即毁的短期子权，绝不超 AIP 上限",
          accent: "#d97706"
        },
        {
          id: "V4_AG_CTX", group: "V4_AGENT_BOX",
          x: 640, y: 386, w: 490, h: 72,
          title: "角色指令、技能边界与持久化状态",
          desc: "定义该 Agent 扮演什么岗位、守什么红线、记住什么进度与历史反例",
          accent: "#be185d"
        },
        {
          id: "V4_AG_LOOP", group: "V4_AGENT_BOX",
          x: 640, y: 478, w: 490, h: 72,
          title: "概率性推理与正向冲刷降噪",
          desc: "在骨架轨道内循环推理：98–99% 正向目标与正例冲刷归束 + 1–2% 精准反例兜底",
          accent: "#db2777"
        },
        {
          id: "V4_AG_OPT", group: "V4_AGENT_BOX",
          x: 640, y: 570, w: 490, h: 72,
          title: "按需选配形态（可无前端 / 可纯后台 / 可配对人交互）",
          desc: "有无对人交互界面或是否拆前后端均由具体场景选配，非 AIP 必选条件",
          accent: "#9d174d"
        },

        // 右翼：外部 Agent 运行器 / 驱动器
        {
          id: "V4_RN_CLI", group: "V4_RUNNERS",
          x: 1252, y: 274, w: 344, h: 96,
          title: "CLI 运行器\n（Codex / Claude Code / OpenCode / 豆包）",
          desc: "命令行类外部执行引擎，按任务装载 Agent 与受限子身份运行",
          accent: "#1d4ed8"
        },
        {
          id: "V4_RN_IDE", group: "V4_RUNNERS",
          x: 1252, y: 400, w: 344, h: 96,
          title: "IDE 与程序驱动器\n（Antigravity / Python 执行器 / 容器）",
          desc: "桌面集成环境或脚本容器驱动器，随时可换",
          accent: "#2563eb"
        },
        {
          id: "V4_RN_WEB", group: "V4_RUNNERS",
          x: 1252, y: 526, w: 344, h: 96,
          title: "网页端运行器\n（Gemini 网页端 / ChatGPT 网页端）",
          desc: "浏览器远程宿主，接入同一 Agent 身份与状态，不带走资产",
          accent: "#0284c7"
        },

        // 底部：自主进化闭环
        {
          id: "V4_E_IN", group: "V4_EVO_BOX",
          x: 84, y: 786, w: 312, h: 86,
          title: "运行记录、产出质量与外部反馈",
          desc: "驱动自主进化的真实依据",
          accent: "#7c3aed"
        },
        {
          id: "V4_E_SNAP", group: "V4_EVO_BOX",
          x: 428, y: 786, w: 312, h: 86,
          title: "旧版本快照留存 + 结构检查",
          desc: "修改前留快照可随时回滚，修改后通过检查才生效；扩权须经自然人批准",
          accent: "#6d28d9"
        },
        {
          id: "V4_E_ACT", group: "V4_EVO_BOX",
          x: 772, y: 786, w: 356, h: 86,
          title: "同步进化：知识 + 智能体指令 + 程序骨架",
          desc: "程序骨架不是死的，与知识、智能体指令一同在进化闭环中持续改进",
          accent: "#5b21b6"
        },
        {
          id: "V4_E_MAT", group: "V4_EVO_BOX",
          x: 1160, y: 786, w: 436, h: 86,
          title: "万物皆 AIP：母体分化 ↔ 生产去分化",
          desc: "开发系统与孵化应用的工具自身也是 AIP，向下分化特化 AIP、向上抽离反哺母体",
          accent: "#059669"
        }
      ],

      edges: [
        // 顶部归属
        { id: "v4-p-id",  from: "V4_PERSON", to: "V4_AIP_ID", fromPort: "right",  toPort: "left", color: "#2563eb", label: "归属" },
        { id: "v4-id-dr", from: "V4_AIP_ID", to: "V4_DIRS",   fromPort: "right",  toPort: "left", color: "#0f766e", label: "绑定" },

        // 顶部 -> 核心体
        { id: "v4-id-ag", from: "V4_AIP_ID", to: "V4_AG_ID",  fromPort: "bottom", toPort: "top",  dashed: true, color: "#d97706", width: 2.2, label: "授予权限子集", waypoints: [{ x: 668, y: 180 }, { x: 885, y: 180 }], labelPos: { x: 776, y: 180 } },
        { id: "v4-dr-tr", from: "V4_DIRS",   to: "V4_BASIS",  fromPort: "bottom", toPort: "top",  dashed: true, color: "#0f766e", label: "提供专属目录", waypoints: [{ x: 1020, y: 174 }, { x: 332, y: 174 }], labelPos: { x: 460, y: 174 } },

        // 程序骨架内部
        { id: "v4-s1", from: "V4_BASIS", to: "V4_TRACK", fromPort: "bottom", toPort: "top", color: "#0f766e", label: "" },
        { id: "v4-s2", from: "V4_TRACK", to: "V4_TOOL",  fromPort: "bottom", toPort: "top", color: "#15803d", label: "" },
        { id: "v4-s3", from: "V4_TOOL",  to: "V4_DELIV", fromPort: "bottom", toPort: "top", color: "#047857", label: "" },

        // 程序骨架 <-> 智能体群（核心协作）
        { id: "v4-sk-ag1", from: "V4_TRACK", to: "V4_AG_CTX",  fromPort: "right", toPort: "left", bidirectional: true, color: "#15803d", width: 2.4, label: "约束与读写" },
        { id: "v4-sk-ag2", from: "V4_TOOL",  to: "V4_AG_LOOP", fromPort: "right", toPort: "left", bidirectional: true, color: "#be185d", width: 2.4, label: "推理与调用" },

        // 智能体群 <-> 外部运行器（装载驱动，不带走身份与状态）
        { id: "v4-ag-rn", from: "V4_AG_LOOP", to: "V4_RN_IDE", fromPort: "right", toPort: "left", bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动\n(随时换壳)", waypoints: [{ x: 1204, y: 514 }, { x: 1204, y: 448 }], labelPos: { x: 1204, y: 482 } },

        // 核心产出 -> 自主进化闭环
        { id: "v4-dl-ev", from: "V4_DELIV",  to: "V4_E_IN",   fromPort: "bottom", toPort: "top",  color: "#7c3aed", width: 2.4, label: "产出与运行反馈", waypoints: [{ x: 332, y: 710 }, { x: 240, y: 710 }], labelPos: { x: 286, y: 710 } },
        { id: "v4-e1",    from: "V4_E_IN",   to: "V4_E_SNAP", fromPort: "right",  toPort: "left", color: "#6d28d9", label: "" },
        { id: "v4-e2",    from: "V4_E_SNAP", to: "V4_E_ACT",  fromPort: "right",  toPort: "left", color: "#5b21b6", label: "" },
        { id: "v4-e3",    from: "V4_E_ACT",  to: "V4_E_MAT",  fromPort: "right",  toPort: "left", bidirectional: true, color: "#059669", label: "" },

        // 进化回流：改程序骨架 + 改智能体指令；扩权回自然人批准
        {
          id: "v4-ev-core", from: "V4_E_ACT", to: "V4_AG_OPT", fromPort: "top", toPort: "bottom",
          dashed: true, color: "#5b21b6", width: 2.4, label: "进化回写骨架 / 指令 / 知识",
          waypoints: [{ x: 950, y: 710 }, { x: 885, y: 710 }],
          labelPos: { x: 920, y: 710 }
        },
        {
          id: "v4-ev-per", from: "V4_E_SNAP", to: "V4_PERSON", fromPort: "bottom", toPort: "left",
          dashed: true, color: "#dc2626", width: 2, label: "凡扩权须自然人批准",
          waypoints: [{ x: 584, y: 922 }, { x: 22, y: 922 }, { x: 22, y: 109 }],
          labelPos: { x: 22, y: 520 }
        }
      ]
    }
  },
  {
    version: "V5",
    label: "V5 · 完整关系版：显式画出多智能体群、运行器动态装载、目录归属与三条自主进化写回线",
    meta: {
      title: "AIP（智件）完整关系架构图 · V5",
      subtitle: "9 大核心关系全部显式落图：人↔AIP · 身份↔目录/智能体群 · 骨架↔智能体群 · 智能体群↔外部运行器 · 自主进化↔目录/智能体/骨架",
      updatedAt: "2026-12-29 11:42"
    },
    graph: {
      groups: [
        // 整个 AIP 本体大容器（明确边界：目录、骨架、智能体群、自主进化均在 AIP 内部；人与运行器在外部）
        {
          id: "V5_AIP",
          zone: "main",
          title: "单个 AIP（智件）本体边界（由 AIP 唯一身份统管，默认与其他 AIP 物理隔离）",
          subtitle: "内部包含：专属目录 + 确定性程序骨架 + 多角色智能体群 + 自主进化引擎",
          x: 280, y: 36, w: 1124, h: 974,
          bg: "#0f172a", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: false
        },
        // 1. 专属目录（在 AIP 内部顶部，明确拆出 4 个真实目录）
        {
          id: "V5_DIRS",
          parent: "V5_AIP",
          zone: "main",
          title: "专属目录（归本 AIP 独占 · 骨架管目录结构，智能体仅在授权子路径读写）",
          subtitle: "工作目录 / 知识目录 / 临时目录 / 显式外部挂载目录",
          x: 306, y: 86, w: 1072, h: 132,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: true
        },
        // 2. 程序骨架（在 AIP 内部中左）
        {
          id: "V5_SKEL",
          parent: "V5_AIP",
          zone: "main",
          title: "程序骨架（确定性，非固定 · 组织与约束智能体群）",
          subtitle: "细分品类基底 → 步骤与槽位分配 → 工具接口 → 确定性检查与打回回收",
          x: 306, y: 266, w: 468, h: 464,
          bg: "#f0fdf4", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: true
        },
        // 3. 智能体群（在 AIP 内部中右，显式画出多个协作角色！）
        {
          id: "V5_AGENTS",
          parent: "V5_AIP",
          zone: "main",
          title: "智能体群（多角色 Agent 协作 · 权限只减不增）",
          subtitle: "主控/协同 Agent（长期子身份）向下派发短期子权给执行 Agent A/B 与审校 Agent",
          x: 828, y: 266, w: 550, h: 464,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: true
        },
        // 4. 自主进化引擎（在 AIP 内部底部，显式 3 条写回线回连目录/智能体/骨架！）
        {
          id: "V5_EVO",
          parent: "V5_AIP",
          zone: "main",
          title: "自主进化引擎（读反馈与知识 → 留快照校验 → 同步改写知识、智能体指令与程序骨架）",
          subtitle: "凡涉及权限扩大须经自然人批准 · 万物皆 AIP 实现母体分化与去分化",
          x: 306, y: 782, w: 1072, h: 204,
          bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
          dashed: true
        },

        // 外部右翼：Agent 运行器 / 驱动器（物理上在 AIP 外部！）
        {
          id: "V5_RUNNERS",
          zone: "main",
          title: "外部 Agent 运行器 / 驱动器（在 AIP 外部 · 随时可替换的发动机）",
          subtitle: "不占有 AIP 身份与状态 · 临时装载某个 Agent 的指令/状态/子身份执行，结束可销毁换壳",
          x: 1476, y: 266, w: 344, h: 464,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: true
        }
      ],

      nodes: [
        // 外部左侧：自然人 / AIP 唯一身份 / 成品与服务出口
        {
          id: "V5_HUMAN", group: null,
          x: 36, y: 92, w: 186, h: 120,
          title: "自然人\n（拥有者 / 目标 / 扩权批准）",
          desc: "拥有本 AIP 账号归属；下达目标、纠偏反馈、验收成品，并对扩权作最终批准",
          accent: "#2563eb"
        },
        {
          id: "V5_AIP_ID", group: null,
          x: 36, y: 314, w: 186, h: 132,
          title: "AIP 唯一身份\n（全局标识 + 权限天花板）",
          desc: "绑定整片专属目录归属；向下给智能体群派生子身份/子权；跨机跨端跨运行器不变",
          accent: "#d97706", highlight: true
        },
        {
          id: "V5_OUT", group: null,
          x: 36, y: 584, w: 186, h: 120,
          title: "产品交付 &\n持续服务出口",
          desc: "对外持续交付完整产品或稳定运行服务（可按需配展示界面或纯后台服务）",
          accent: "#047857"
        },

        // 1. 专属目录（4 个真实目录）
        { id: "V5_D_WORK", group: "V5_DIRS", x: 328,  y: 132, w: 242, h: 68, title: "工作目录（/work）", desc: "存放任务输入、骨架槽位中间产物与成品", accent: "#0f766e" },
        { id: "V5_D_KB",   group: "V5_DIRS", x: 590,  y: 132, w: 242, h: 68, title: "知识目录（/kb）", desc: "存放经验、偏好、正向冲刷正例与历史版本快照", accent: "#6d28d9" },
        { id: "V5_D_TMP",  group: "V5_DIRS", x: 852,  y: 132, w: 242, h: 68, title: "临时目录（/tmp）", desc: "一次性运行缓存，任务结束自动清理", accent: "#b45309" },
        { id: "V5_D_MNT",  group: "V5_DIRS", x: 1114, y: 132, w: 242, h: 68, title: "外部挂载目录", desc: "显式声明只读素材或自有可写素材库", accent: "#0891b2" },

        // 2. 程序骨架（确定性 4 环节）
        { id: "V5_S_BASIS", group: "V5_SKEL", x: 328, y: 314, w: 424, h: 68, title: "细分品类基底（决定骨架结构）", desc: "随产出方向与细分品类动态适配，非一成不变", accent: "#0f766e" },
        { id: "V5_S_STEP",  group: "V5_SKEL", x: 328, y: 404, w: 424, h: 82, title: "步骤状态机 & 目录槽位分配器", desc: "管理工作目录结构，按步骤触发 Agent 并划定本次允许读写的具体子路径", accent: "#15803d" },
        { id: "V5_S_TOOL",  group: "V5_SKEL", x: 328, y: 508, w: 424, h: 82, title: "确定性工具接口（供 Agent 调用）", desc: "封装确定性脏活与外部能力，宽进严核心", accent: "#16a34a" },
        { id: "V5_S_CHK",   group: "V5_SKEL", x: 328, y: 612, w: 424, h: 94, title: "确定性检查、打回重跑与超时回收", desc: "不合格打回步骤重跑；卡死超时回收；合格放行交付产品或服务", accent: "#047857" },

        // 3. 智能体群（显式 4 个协作 Agent！）
        { id: "V5_AG_MAIN", group: "V5_AGENTS", x: 852,  y: 314, w: 502, h: 74, title: "主控 / 协同 Agent（持长期子身份 · 可选对人交互）", desc: "承接目标与纠偏，按骨架拆解派发；持 AIP 权限子集，严禁把自身长凭证透传给下级", accent: "#be185d" },
        { id: "V5_AG_A",    group: "V5_AGENTS", x: 852,  y: 432, w: 238, h: 112, title: "执行 Agent A\n（持短期子权）", desc: "在授权子路径内专注模块 A 推理生成，用完即吊销子权", accent: "#db2777" },
        { id: "V5_AG_B",    group: "V5_AGENTS", x: 1116, y: 432, w: 238, h: 112, title: "执行 Agent B\n（持短期子权 · 并发）", desc: "与 Agent A 并发协作或分位去噪，权限只减不增", accent: "#e11d48" },
        { id: "V5_AG_REV",  group: "V5_AGENTS", x: 852,  y: 590, w: 502, h: 116, title: "审校 / 降噪 Agent（98–99% 正向冲刷 + 1–2% 反例）", desc: "读取知识目录正例持续冲刷归束产出质量，剔除顽固漂移后交骨架做确定性检查", accent: "#9d174d" },

        // 4. 自主进化引擎
        { id: "V5_E_FEED",  group: "V5_EVO", x: 328,  y: 834, w: 296, h: 128, title: "1. 采集运行记录、\n产出结果与人类反馈", desc: "结合知识目录历史沉淀，定位骨架瓶颈、指令漂移与基底缺口", accent: "#7c3aed" },
        { id: "V5_E_SNAP",  group: "V5_EVO", x: 660,  y: 834, w: 324, h: 128, title: "2. 留旧版本快照 +\n结构检查（扩权送人批）", desc: "在知识/快照区留存可回滚快照；修改后过结构检查；凡扩大权限/目录必送自然人批准", accent: "#6d28d9" },
        { id: "V5_E_WRITE", group: "V5_EVO", x: 1020, y: 834, w: 334, h: 128, title: "3. 三路同步进化写回\n（知识 + 智能体 + 骨架）", desc: "同时更新知识目录、改写智能体指令/正例、演进程序骨架与基底；并支持母体分化/去分化", accent: "#5b21b6" },

        // 外部右翼：3 类外部 Agent 运行器（随时换壳）
        { id: "V5_RN_1", group: "V5_RUNNERS", x: 1500, y: 314, w: 296, h: 106, title: "IDE / 网页端运行器\n（Antigravity / Gemini & ChatGPT 网页）", desc: "临时装载主控/协同 Agent 运行，换端不换身份与状态", accent: "#2563eb" },
        { id: "V5_RN_2", group: "V5_RUNNERS", x: 1500, y: 448, w: 296, h: 106, title: "高推理 CLI 运行器\n（Codex CLI / Claude Code）", desc: "临时装载高难执行 Agent 运行，注入短期子权，结束即销毁", accent: "#1d4ed8" },
        { id: "V5_RN_3", group: "V5_RUNNERS", x: 1500, y: 582, w: 296, h: 106, title: "高并发 / 脚本运行器\n（豆包 CLI / OpenCode / Python 容器）", desc: "大批量并发装载执行与审校 Agent，不占有任何状态与资产", accent: "#0284c7" }
      ],

      edges: [
        // 1. 人 <-> AIP 关系（归属授权 / 下目标与纠偏 / 交付成果 / 扩权批准）
        { id: "v5-h-id",  from: "V5_HUMAN",  to: "V5_AIP_ID", fromPort: "bottom", toPort: "top",   color: "#2563eb", width: 2.2, label: "拥有并授权" },
        { id: "v5-h-ag",  from: "V5_HUMAN",  to: "V5_AG_MAIN",fromPort: "right",  toPort: "top",   bidirectional: true, color: "#be185d", width: 2.2, label: "下目标 / 纠偏反馈", waypoints: [{ x: 254, y: 152 }, { x: 254, y: 244 }, { x: 1103, y: 244 }], labelPos: { x: 640, y: 244 } },
        { id: "v5-out-h", from: "V5_OUT",    to: "V5_HUMAN",  fromPort: "left",   toPort: "left",  color: "#047857", width: 2.2, label: "交付产品/服务", waypoints: [{ x: 12, y: 644 }, { x: 12, y: 152 }], labelPos: { x: 12, y: 400 } },
        { id: "v5-sn-h",  from: "V5_E_SNAP", to: "V5_HUMAN",  fromPort: "bottom", toPort: "left",  dashed: true, color: "#dc2626", width: 2.2, label: "扩权须自然人批准", waypoints: [{ x: 822, y: 1036 }, { x: 12, y: 1036 }, { x: 12, y: 180 }], labelPos: { x: 420, y: 1036 } },

        // 2. AIP 身份 <-> 目录 & 智能体群（锁死目录归属 + 派生子身份）
        { id: "v5-id-dr", from: "V5_AIP_ID", to: "V5_D_WORK", fromPort: "right",  toPort: "left",  color: "#d97706", width: 2.4, label: "锁死目录归属", waypoints: [{ x: 254, y: 356 }, { x: 254, y: 166 }], labelPos: { x: 254, y: 280 } },
        { id: "v5-id-ag", from: "V5_AIP_ID", to: "V5_AG_MAIN",fromPort: "right",  toPort: "left",  dashed: true, color: "#d97706", width: 2.2, label: "派生长期子身份", waypoints: [{ x: 254, y: 396 }, { x: 254, y: 254 }, { x: 800, y: 254 }, { x: 800, y: 351 }], labelPos: { x: 540, y: 254 } },

        // 3. 智能体群内部协作（权限只减不增 + 交审校冲刷）
        { id: "v5-am-a",  from: "V5_AG_MAIN",to: "V5_AG_A",   fromPort: "bottom", toPort: "top",   color: "#be185d", label: "派短期子权", toX: 971 },
        { id: "v5-am-b",  from: "V5_AG_MAIN",to: "V5_AG_B",   fromPort: "bottom", toPort: "top",   color: "#e11d48", label: "并发子权",   toX: 1235 },
        { id: "v5-a-rv",  from: "V5_AG_A",   to: "V5_AG_REV", fromPort: "bottom", toPort: "top",   color: "#9d174d", label: "交初稿",     toX: 971 },
        { id: "v5-b-rv",  from: "V5_AG_B",   to: "V5_AG_REV", fromPort: "bottom", toPort: "top",   color: "#9d174d", label: "交初稿",     toX: 1235 },

        // 4. 目录 <-> 骨架 & 智能体群（骨架管目录结构，智能体仅在授权子路径读写 + 知识召回）
        { id: "v5-dw-st", from: "V5_D_WORK", to: "V5_S_STEP", fromPort: "bottom", toPort: "top",   bidirectional: true, color: "#0f766e", label: "建槽位/管归档", waypoints: [{ x: 449, y: 230 }, { x: 540, y: 230 }], labelPos: { x: 449, y: 230 } },
        { id: "v5-dk-rv", from: "V5_D_KB",   to: "V5_AG_A",   fromPort: "bottom", toPort: "top",   dashed: true, color: "#6d28d9", label: "读知识正例", waypoints: [{ x: 711, y: 230 }, { x: 800, y: 230 }, { x: 800, y: 410 }, { x: 930, y: 410 }], labelPos: { x: 756, y: 230 } },
        { id: "v5-dt-ag", from: "V5_D_TMP",  to: "V5_AG_B",   fromPort: "bottom", toPort: "top",   dashed: true, color: "#b45309", label: "受限读写缓存", waypoints: [{ x: 973, y: 230 }, { x: 1366, y: 230 }, { x: 1366, y: 410 }, { x: 1280, y: 410 }], labelPos: { x: 1180, y: 230 } },

        // 5. 程序骨架 <-> 智能体群（步骤触发分配槽位 / 调确定性工具 / 过检查 / 打回重跑 / 放行交付）
        { id: "v5-st-a",  from: "V5_S_STEP", to: "V5_AG_A",   fromPort: "right",  toPort: "left",  color: "#15803d", width: 2.4, label: "按步触发+划路径", waypoints: [{ x: 798, y: 445 }, { x: 798, y: 468 }] },
        { id: "v5-a-tl",  from: "V5_AG_A",   to: "V5_S_TOOL", fromPort: "left",   toPort: "right", color: "#16a34a", width: 2.2, label: "调骨架工具", waypoints: [{ x: 798, y: 516 }, { x: 798, y: 549 }] },
        { id: "v5-rv-ck", from: "V5_AG_REV", to: "V5_S_CHK",  fromPort: "left",   toPort: "right", color: "#047857", width: 2.4, label: "提交过检查" },
        { id: "v5-ck-st", from: "V5_S_CHK",  to: "V5_S_STEP", fromPort: "left",   toPort: "left",  dashed: true, color: "#dc2626", label: "不合格打回", waypoints: [{ x: 314, y: 659 }, { x: 314, y: 445 }], labelPos: { x: 314, y: 552 } },
        { id: "v5-ck-ou", from: "V5_S_CHK",  to: "V5_OUT",    fromPort: "left",   toPort: "right", color: "#047857", width: 2.6, label: "合格放行交付", waypoints: [{ x: 254, y: 659 }, { x: 254, y: 644 }] },

        // 6. 智能体群 <-> 外部 Agent 运行器（动态装载驱动，随时换壳不留状态）
        { id: "v5-ag-r1", from: "V5_AG_MAIN",to: "V5_RN_1",   fromPort: "right",  toPort: "left",  bidirectional: true, color: "#2563eb", width: 2.2, label: "装载驱动" },
        { id: "v5-ag-r2", from: "V5_AG_B",   to: "V5_RN_2",   fromPort: "right",  toPort: "left",  bidirectional: true, color: "#1d4ed8", width: 2.2, label: "并发装载" },
        { id: "v5-ag-r3", from: "V5_AG_REV", to: "V5_RN_3",   fromPort: "right",  toPort: "left",  bidirectional: true, color: "#0284c7", width: 2.2, label: "廉价装载" },

        // 7. 自主进化闭环（吃记录与知识 -> 快照校验 -> 三条明确写回线：知识目录 + 智能体指令 + 程序骨架！）
        { id: "v5-ck-ef", from: "V5_S_CHK",  to: "V5_E_FEED", fromPort: "bottom", toPort: "top",   color: "#7c3aed", width: 2.4, label: "运行记录与质量" },
        { id: "v5-e1",    from: "V5_E_FEED", to: "V5_E_SNAP", fromPort: "right",  toPort: "left",  color: "#6d28d9", label: "" },
        { id: "v5-e2",    from: "V5_E_SNAP", to: "V5_E_WRITE",fromPort: "right",  toPort: "left",  color: "#5b21b6", label: "通过检查" },
        // 进化写回 ①：改智能体指令与正例
        { id: "v5-ew-ag", from: "V5_E_WRITE",to: "V5_AG_REV", fromPort: "top",    toPort: "bottom",dashed: true, color: "#be185d", width: 2.4, label: "① 改智能体指令/正例", waypoints: [{ x: 1188, y: 756 }, { x: 1103, y: 756 }], labelPos: { x: 1146, y: 756 } },
        // 进化写回 ②：改程序骨架与基底
        { id: "v5-ew-sk", from: "V5_E_WRITE",to: "V5_S_BASIS",fromPort: "top",    toPort: "bottom",dashed: true, color: "#15803d", width: 2.4, label: "② 改程序骨架/基底", waypoints: [{ x: 1080, y: 756 }, { x: 798, y: 756 }, { x: 798, y: 392 }, { x: 540, y: 392 }], labelPos: { x: 920, y: 756 } },
        // 进化写回 ③：沉淀更新知识目录（走外侧右侧干净回流线）
        { id: "v5-ew-kb", from: "V5_E_WRITE",to: "V5_D_KB",   fromPort: "right",  toPort: "top",   dashed: true, color: "#6d28d9", width: 2.4, label: "③ 沉淀更新知识目录与快照", waypoints: [{ x: 1436, y: 898 }, { x: 1436, y: 68 }, { x: 711, y: 68 }], labelPos: { x: 1436, y: 170 } }
      ]
    }
  },
  {
    version: "V6",
    label: "V6 · 彻底重排零交叠：系统底座落底、文件目录贴底、骨架横轨一一挂接智能体群",
    meta: {
      title: "AIP（智件）系统关系架构图 · V6（底座落底重排版）",
      subtitle: "OfficeOS 系统底座落底托起专属目录与身份 · 程序骨架横向四步主轨一一挂接下方智能体群 · 零跨区乱线",
      updatedAt: "2026-12-29 11:46"
    },
    graph: {
      groups: [
        // 单个 AIP 本体（直接坐落在 OfficeOS 系统底座之上！）
        {
          id: "V6_AIP",
          zone: "main",
          title: "单个 AIP（智件）本体（坐落于 OfficeOS 系统底座之上 · 默认与其他 AIP 物理隔离）",
          subtitle: "上：程序骨架横向轨道 → 中：智能体群一一挂在对应步骤槽位 → 下：专属文件目录直接坐落于系统隔离磁盘",
          x: 316, y: 36, w: 1084, h: 680,
          bg: "#0f172a", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: false
        },
        // 1. 程序骨架（横向 4 步主干轨道）
        {
          id: "V6_SKEL",
          parent: "V6_AIP",
          zone: "main",
          title: "程序骨架（确定性横向轨道 · 非固定，参与自主进化）",
          subtitle: "① 定基底接单 → ② 并发生产 → ③ 审校降噪 → ④ 确定性检查（不合格打回 / 合格交付）",
          x: 340, y: 86, w: 1036, h: 162,
          bg: "#f0fdf4", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: true
        },
        // 2. 智能体群（一一对应挂在程序骨架各步骤正下方！）
        {
          id: "V6_AGENTS",
          parent: "V6_AIP",
          zone: "main",
          title: "智能体群 & 骨架工具（一一挂载在上方程序骨架的对应步骤槽位下）",
          subtitle: "骨架定轨道与槽位，智能体群在对应槽位内协作推理（权限只减不增）",
          x: 340, y: 296, w: 1036, h: 196,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: true
        },
        // 3. 专属文件目录（紧贴系统底座之上！）
        {
          id: "V6_DIRS",
          parent: "V6_AIP",
          zone: "main",
          title: "专属文件目录（由下方 OfficeOS 物理锁给本 AIP · 上方智能体与工具垂直按权限读写）",
          subtitle: "工作目录 / 临时目录 / 知识目录 / 显式外部挂载目录",
          x: 340, y: 540, w: 1036, h: 152,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: true
        },

        // 左侧下方：自主进化引擎（紧挨产出、骨架、智能体与目录，就近短线写回！）
        {
          id: "V6_EVO_GRP",
          zone: "main",
          title: "自主进化闭环",
          subtitle: "读反馈 → 留快照校验(扩权人批) → 改骨架/智能体/知识",
          x: 36, y: 590, w: 232, h: 248,
          bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
          dashed: false
        },

        // 右翼独立域：外部 Agent 运行器（紧贴智能体群右侧！）
        {
          id: "V6_RUNNERS",
          zone: "main",
          title: "外部 Agent 运行器 / 驱动器",
          subtitle: "在 AIP 外部 · 随时换壳不留状态",
          x: 1456, y: 296, w: 292, h: 396,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: true
        },

        // 最底部：OfficeOS 系统底座（真正落底托起整台 AIP、身份、文件目录与调度！）
        {
          id: "V6_OS_BASE",
          zone: "main",
          title: "OfficeOS 系统底座（物理托底：身份签发 · 文件目录硬隔离 · 多机调度回收 · 网络与模型路由）",
          subtitle: "系统只为 AIP 提供底层托底服务；文件目录物理归宿在系统隔离沙箱之上",
          x: 36, y: 884, w: 1712, h: 136,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#334155", titleColor: "#38bdf8",
          dashed: false
        }
      ],

      nodes: [
        // 左侧竖列：自然人 / AIP 身份 / 成品出口
        {
          id: "V6_HUMAN", group: null,
          x: 36, y: 56, w: 232, h: 108,
          title: "自然人\n（拥有者 / 目标 / 扩权批准）",
          desc: "拥有账号归属；下达目标、纠偏反馈、验收成品，并对扩权作最终批准",
          accent: "#2563eb"
        },
        {
          id: "V6_AIP_ID", group: null,
          x: 36, y: 224, w: 232, h: 112,
          title: "AIP 唯一身份\n（全局标识 + 权限天花板）",
          desc: "由底座签发并锁死专属目录归属；向下给智能体群派生子权；跨机跨运行器不变",
          accent: "#d97706", highlight: true
        },
        {
          id: "V6_OUT", group: null,
          x: 36, y: 404, w: 232, h: 112,
          title: "产品交付 &\n持续服务出口",
          desc: "对外持续交付产品或持续提供服务（按需选配展示界面或纯后台运行）",
          accent: "#047857"
        },

        // 左侧下方：自主进化 2 步
        {
          id: "V6_E_SNAP", group: "V6_EVO_GRP",
          x: 54, y: 638, w: 196, h: 80,
          title: "1. 采集反馈 +\n留旧快照与检查",
          desc: "汇总运行记录与人工反馈，先留可回滚快照；凡扩权必送自然人批准",
          accent: "#7c3aed"
        },
        {
          id: "V6_E_WRITE", group: "V6_EVO_GRP",
          x: 54, y: 738, w: 196, h: 82,
          title: "2. 三路进化写回\n（骨架 / 智能体 / 知识）",
          desc: "同步演进程序骨架、改写智能体指令与正例、沉淀知识目录",
          accent: "#5b21b6"
        },

        // 1. 程序骨架横向 4 步
        { id: "V6_S1", group: "V6_SKEL", x: 362,  y: 138, w: 222, h: 90, title: "① 定基底与接单\n（划定目录槽位）", desc: "按产出目标选定细分品类基底，初始化工作目录槽位", accent: "#0f766e" },
        { id: "V6_S2", group: "V6_SKEL", x: 616,  y: 138, w: 230, h: 90, title: "② 并发生产轨道\n（分发输入与子路径）", desc: "触发多路执行 Agent 在划定子路径内并行生产", accent: "#15803d" },
        { id: "V6_S3", group: "V6_SKEL", x: 878,  y: 138, w: 222, h: 90, title: "③ 审校降噪轨道\n（聚合初稿）", desc: "把多路产出送入审校 Agent 持续正向冲刷归束", accent: "#16a34a" },
        { id: "V6_S4", group: "V6_SKEL", x: 1132, y: 138, w: 222, h: 90, title: "④ 确定性检查\n（打回重跑 / 放行交付）", desc: "跑确定性校验规则与超时回收；不合格打回重跑，合格放行交付", accent: "#047857" },

        // 2. 智能体群（一一对应挂在程序骨架 4 步正下方！）
        { id: "V6_AG1",  group: "V6_AGENTS", x: 362,  y: 344, w: 222, h: 126, title: "主控 / 协同 Agent\n（长期子身份）", desc: "挂接在步骤①下：承接目标与纠偏，向下方执行 Agent 派发短期子权", accent: "#be185d" },
        { id: "V6_AG2",  group: "V6_AGENTS", x: 616,  y: 344, w: 110, h: 126, title: "执行\nAgent A", desc: "挂接在步骤②下：持短期子权，用完即吊销", accent: "#db2777" },
        { id: "V6_AG3",  group: "V6_AGENTS", x: 736,  y: 344, w: 110, h: 126, title: "执行\nAgent B", desc: "挂接在步骤②下：并发协作，权限只减不增", accent: "#e11d48" },
        { id: "V6_AG4",  group: "V6_AGENTS", x: 878,  y: 344, w: 222, h: 126, title: "审校 / 降噪 Agent\n（98–99% 正向冲刷）", desc: "挂接在步骤③下：读知识正例归束质量 + 1–2% 精准反例兜底", accent: "#9d174d" },
        { id: "V6_TOOL", group: "V6_AGENTS", x: 1132, y: 344, w: 222, h: 126, title: "确定性工具箱\n（宽进严核心）", desc: "挂接在步骤④下：供 Agent 在权限内调用的确定性工具与检查脚本", accent: "#0f766e" },

        // 3. 专属文件目录（紧贴系统底座，垂直对应上方智能体与工具）
        { id: "V6_D_WORK", group: "V6_DIRS", x: 362,  y: 590, w: 222, h: 82, title: "工作目录（/work）", desc: "任务输入、骨架槽位中间产物与成品", accent: "#0f766e" },
        { id: "V6_D_TMP",  group: "V6_DIRS", x: 616,  y: 590, w: 230, h: 82, title: "临时目录（/tmp）", desc: "运行缓存，任务结束自动清理", accent: "#b45309" },
        { id: "V6_D_KB",   group: "V6_DIRS", x: 878,  y: 590, w: 222, h: 82, title: "知识目录（/kb）", desc: "经验、偏好、正例与进化版本快照", accent: "#6d28d9" },
        { id: "V6_D_MNT",  group: "V6_DIRS", x: 1132, y: 590, w: 222, h: 82, title: "显式外部挂载目录", desc: "声明只读基础素材或自有可写素材库", accent: "#0891b2" },

        // 外部右翼：3 类外部 Agent 运行器
        { id: "V6_RN1", group: "V6_RUNNERS", x: 1478, y: 344, w: 248, h: 96, title: "IDE / 网页端运行器\n（Antigravity / Gemini / ChatGPT）", desc: "临时装载主控/协同 Agent 运行，换端不换身份与状态", accent: "#2563eb" },
        { id: "V6_RN2", group: "V6_RUNNERS", x: 1478, y: 462, w: 248, h: 96, title: "高推理 CLI 运行器\n（Codex / Claude Code）", desc: "临时装载高难执行 Agent 运行，注入短期子权，结束即销毁", accent: "#1d4ed8" },
        { id: "V6_RN3", group: "V6_RUNNERS", x: 1478, y: 580, w: 248, h: 96, title: "高并发 / 脚本运行器\n（豆包 / OpenCode / Python）", desc: "大批量并发装载执行与审校 Agent，不占有任何资产与状态", accent: "#0284c7" },

        // 最底部：OfficeOS 系统底座 4 大托底
        { id: "V6_OS_ID",  group: "V6_OS_BASE", x: 60,   y: 932, w: 380, h: 66, title: "身份与权限内核（签发身份 / 审计）", desc: "分配全局唯一 AIP 身份，校验子权衰减与 1% 破防审计", accent: "#d97706" },
        { id: "V6_OS_FS",  group: "V6_OS_BASE", x: 472,  y: 932, w: 420, h: 66, title: "OS 文件系统沙箱（锁死专属目录归属）", desc: "通过 OS 受限分用户把上方 4 个专属目录物理隔离给本 AIP，其他 AIP 不可见", accent: "#0f766e" },
        { id: "V6_OS_SCH", group: "V6_OS_BASE", x: 924,  y: 932, w: 396, h: 66, title: "多机调度、超时回收与资源配额", desc: "按任务把 Agent 装载进外部运行器，负责心跳、超时回收与算力配额", accent: "#dc2626" },
        { id: "V6_OS_NET", group: "V6_OS_BASE", x: 1352, y: 932, w: 372, h: 66, title: "网络穿透、模型路由与全网同步", desc: "提供跨机同步、成果穿透(/live/)与模型算力池供给", accent: "#0284c7" }
      ],

      edges: [
        // 1. 程序骨架横向主干轨道（从左到右 + 顶部打回弧线，零交叉！）
        { id: "v6-s12", from: "V6_S1", to: "V6_S2", fromPort: "right", toPort: "left", color: "#15803d", width: 2.4, label: "" },
        { id: "v6-s23", from: "V6_S2", to: "V6_S3", fromPort: "right", toPort: "left", color: "#16a34a", width: 2.4, label: "" },
        { id: "v6-s34", from: "V6_S3", to: "V6_S4", fromPort: "right", toPort: "left", color: "#047857", width: 2.4, label: "" },
        { id: "v6-s42", from: "V6_S4", to: "V6_S2", fromPort: "top",   toPort: "top",  dashed: true, color: "#dc2626", label: "不合格打回重跑", waypoints: [{ x: 1243, y: 118 }, { x: 731, y: 118 }], labelPos: { x: 988, y: 118 } },

        // 2. 程序骨架 ↔ 智能体群（一一垂直挂接，彻底看清骨架与智能体群的关系！）
        { id: "v6-b1", from: "V6_S1", to: "V6_AG1",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#be185d", width: 2.2, label: "槽位挂接" },
        { id: "v6-b2", from: "V6_S2", to: "V6_AG2",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#db2777", width: 2.0, label: "", fromX: 671 },
        { id: "v6-b3", from: "V6_S2", to: "V6_AG3",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#e11d48", width: 2.0, label: "", fromX: 791 },
        { id: "v6-b4", from: "V6_S3", to: "V6_AG4",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#9d174d", width: 2.2, label: "审校冲刷" },
        { id: "v6-b5", from: "V6_S4", to: "V6_TOOL", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#0f766e", width: 2.2, label: "校验调用" },
        { id: "v6-ag-sub", from: "V6_AG1", to: "V6_AG2", fromPort: "right", toPort: "left", dashed: true, color: "#d97706", label: "派子权" },

        // 3. 智能体群 & 工具 ↔ 专属文件目录（垂直直连各自权限目录，零交叉！）
        { id: "v6-d1", from: "V6_AG1",  to: "V6_D_WORK", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#0f766e", label: "读写槽位" },
        { id: "v6-d2", from: "V6_AG2",  to: "V6_D_TMP",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#b45309", label: "", toX: 671 },
        { id: "v6-d3", from: "V6_AG3",  to: "V6_D_TMP",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#b45309", label: "受限缓存", toX: 791 },
        { id: "v6-d4", from: "V6_AG4",  to: "V6_D_KB",   fromPort: "bottom", toPort: "top", bidirectional: true, color: "#6d28d9", label: "读正例/沉淀" },
        { id: "v6-d5", from: "V6_TOOL", to: "V6_D_MNT",  fromPort: "bottom", toPort: "top", bidirectional: true, color: "#0891b2", label: "挂载读写" },

        // 4. 智能体群 ↔ 外部 Agent 运行器（紧贴右侧装载驱动，换壳不换身份与状态！）
        { id: "v6-rn1", from: "V6_AG4", to: "V6_RN1", fromPort: "right", toPort: "left", bidirectional: true, color: "#2563eb", width: 2.4, label: "装载驱动(换壳不换身份)", waypoints: [{ x: 1114, y: 392 }, { x: 1114, y: 320 }, { x: 1428, y: 320 }, { x: 1428, y: 392 }], labelPos: { x: 1428, y: 320 } },
        { id: "v6-rn2", from: "V6_AG4", to: "V6_RN2", fromPort: "right", toPort: "left", bidirectional: true, color: "#1d4ed8", width: 2.0, label: "", waypoints: [{ x: 1114, y: 392 }, { x: 1114, y: 320 }, { x: 1428, y: 320 }, { x: 1428, y: 510 }] },
        { id: "v6-rn3", from: "V6_AG4", to: "V6_RN3", fromPort: "right", toPort: "left", bidirectional: true, color: "#0284c7", width: 2.0, label: "", waypoints: [{ x: 1114, y: 392 }, { x: 1114, y: 320 }, { x: 1428, y: 320 }, { x: 1428, y: 628 }] },

        // 5. 左侧：人 / 身份 / 交付 / 进化
        { id: "v6-h-id",  from: "V6_HUMAN",  to: "V6_AIP_ID", fromPort: "bottom", toPort: "top",   color: "#2563eb", width: 2.2, label: "拥有授权" },
        { id: "v6-h-s1",  from: "V6_HUMAN",  to: "V6_S1",     fromPort: "right",  toPort: "left",  bidirectional: true, color: "#be185d", width: 2.2, label: "下目标 / 纠偏", waypoints: [{ x: 292, y: 110 }, { x: 292, y: 168 }] },
        { id: "v6-id-ag", from: "V6_AIP_ID", to: "V6_AG1",    fromPort: "right",  toPort: "left",  dashed: true, color: "#d97706", width: 2.2, label: "派生子身份", waypoints: [{ x: 292, y: 280 }, { x: 292, y: 382 }] },
        { id: "v6-s4-ou", from: "V6_S4",     to: "V6_OUT",    fromPort: "top",    toPort: "right", color: "#047857", width: 2.4, label: "合格放行交付", waypoints: [{ x: 1243, y: 18 }, { x: 292, y: 18 }, { x: 292, y: 460 }], labelPos: { x: 760, y: 18 } },
        { id: "v6-ou-ev", from: "V6_OUT",    to: "V6_E_SNAP", fromPort: "bottom", toPort: "top",   color: "#7c3aed", width: 2.2, label: "运行反馈" },
        { id: "v6-ev-hu", from: "V6_E_SNAP", to: "V6_HUMAN",  fromPort: "left",   toPort: "left",  dashed: true, color: "#dc2626", width: 2.2, label: "扩权必经自然人批准", waypoints: [{ x: 12, y: 678 }, { x: 12, y: 110 }], labelPos: { x: 12, y: 390 } },
        { id: "v6-ev-12", from: "V6_E_SNAP", to: "V6_E_WRITE",fromPort: "bottom", toPort: "top",   color: "#6d28d9", label: "" },

        // 6. 自主进化 3 条清晰短写回线（改知识目录 + 改智能体 + 改程序骨架！）
        { id: "v6-ew-kb", from: "V6_E_WRITE", to: "V6_D_KB", fromPort: "right", toPort: "bottom", dashed: true, color: "#6d28d9", width: 2.4, label: "① 写回知识与快照", waypoints: [{ x: 989, y: 779 }], labelPos: { x: 640, y: 779 } },
        { id: "v6-ew-ag", from: "V6_E_WRITE", to: "V6_AG1",  fromPort: "right", toPort: "left",   dashed: true, color: "#be185d", width: 2.2, label: "② 改智能体", waypoints: [{ x: 292, y: 758 }, { x: 292, y: 428 }], labelPos: { x: 292, y: 580 } },
        { id: "v6-ew-sk", from: "V6_E_WRITE", to: "V6_S1",   fromPort: "right", toPort: "left",   dashed: true, color: "#15803d", width: 2.2, label: "③ 改骨架", waypoints: [{ x: 304, y: 748 }, { x: 304, y: 204 }], labelPos: { x: 304, y: 510 } },

        // 7. 最底部 OfficeOS 系统底座向上托起（身份 + 文件目录硬隔离 + 调度运行器！）
        { id: "v6-os-id",  from: "V6_OS_ID",  to: "V6_AIP_ID",  fromPort: "top", toPort: "left",   color: "#d97706", width: 2.2, label: "签发身份", waypoints: [{ x: 24, y: 862 }, { x: 24, y: 280 }], labelPos: { x: 136, y: 862 } },
        { id: "v6-os-fs",  from: "V6_OS_FS",  to: "V6_D_WORK",  fromPort: "top", toPort: "bottom", color: "#0f766e", width: 2.6, label: "物理锁死专属目录归属与隔离", waypoints: [{ x: 682, y: 822 }, { x: 473, y: 822 }], labelPos: { x: 682, y: 848 } },
        { id: "v6-os-sch", from: "V6_OS_SCH", to: "V6_RN3",     fromPort: "top", toPort: "bottom", color: "#dc2626", width: 2.4, label: "调度装载与超时回收", waypoints: [{ x: 1122, y: 848 }, { x: 1602, y: 848 }], labelPos: { x: 1360, y: 848 } }
      ]
    }
  },
  {
    version: "V7",
    label: "V7 · 普适方法论终排：去个案流程与写死角色，骨架/智能体群均升为普适方法论，执行器专供 Agent",
    meta: {
      title: "AIP（智件）普适系统架构图 · V7（方法论终排版）",
      subtitle: "程序骨架 = 普适设计方法论 · 智能体群 = 普适组织方法论 · 外部执行器专供 Agent 装载 · 系统底座落底物理锁目录",
      updatedAt: "2026-12-29 11:52"
    },
    graph: {
      groups: [
        // 中央主域：单个 AIP 本体（坐落于 OfficeOS 系统底座之上）
        {
          id: "V7_AIP",
          zone: "main",
          title: "单个 AIP（智件）本体（由 AIP 唯一身份统管 · 坐落于下方 OfficeOS 系统底座之上）",
          subtitle: "程序骨架普适方法论 × 智能体群普适组织方法论 × 专属文件目录 × 万物皆 AIP 生态接口",
          x: 320, y: 36, w: 1076, h: 796,
          bg: "#0f172a", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: false
        },
        // 1. 程序骨架设计方法论（零个案写死！）
        {
          id: "V7_SKEL",
          parent: "V7_AIP",
          zone: "main",
          title: "程序骨架 · 普适设计方法论（确定性、非固定、随目标参与自主进化）",
          subtitle: "不写死某一条固定业务流程；任何 AIP 均按这 4 条普适原语构造自己的骨架",
          x: 344, y: 86, w: 1028, h: 194,
          bg: "#f0fdf4", border: "#4ade80", headerBg: "#dcfce7", titleColor: "#15803d",
          dashed: true
        },
        // 2. 智能体群组织方法论（零角色写死！）
        {
          id: "V7_AGENTS",
          parent: "V7_AIP",
          zone: "main",
          title: "智能体群（Agent 群）· 普适组织与协作方法论（松耦合挂载于骨架槽位）",
          subtitle: "不写死固定岗位角色；按骨架槽位与任务走向动态成群，权限严格为 AIP 身份子集",
          x: 344, y: 332, w: 1028, h: 194,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#fce7f3", titleColor: "#be185d",
          dashed: true
        },
        // 3. 专属文件目录（紧贴系统底座之上！）
        {
          id: "V7_DIRS",
          parent: "V7_AIP",
          zone: "main",
          title: "专属文件目录（由下方 OfficeOS 沙箱物理锁给本 AIP · 骨架管结构，智能体仅在授权子路径读写）",
          subtitle: "工作目录 / 临时目录 / 知识目录 / 显式外部挂载目录（默认与其他 AIP 物理不可见）",
          x: 344, y: 580, w: 1028, h: 152,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#fef3c7", titleColor: "#b45309",
          dashed: true
        },

        // 左侧下方：自主进化闭环
        {
          id: "V7_EVO_GRP",
          zone: "main",
          title: "自主进化闭环",
          subtitle: "吃反馈与经验 → 留快照校验(扩权人批) → 三路同步进化",
          x: 36, y: 516, w: 228, h: 316,
          bg: "#f5f3ff", border: "#c4b5fd", headerBg: "#ede9fe", titleColor: "#6d28d9",
          dashed: false
        },

        // 右翼独立域：外部 Agent 执行器（严格水平对齐智能体群！纯粹专供 Agent 使用！）
        {
          id: "V7_RUNNERS",
          zone: "main",
          title: "外部 Agent 执行器（专供 Agent 装载）",
          subtitle: "纯算力壳子 · 不占身份与状态，随时换壳销毁",
          x: 1476, y: 332, w: 284, h: 194,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#dbeafe", titleColor: "#1d4ed8",
          dashed: true
        },

        // 最底部：OfficeOS 系统底座（落底托起身份、目录硬隔离与执行器调度！）
        {
          id: "V7_OS_BASE",
          zone: "main",
          title: "OfficeOS 系统底座（纯底层托底 · 不含业务 · 物理托起身份、文件目录隔离与调度）",
          subtitle: "身份与权限内核 · OS 文件系统沙箱 · 多机调度与超时回收 · 网络穿透、同步与模型路由",
          x: 36, y: 882, w: 1724, h: 136,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#334155", titleColor: "#38bdf8",
          dashed: false
        }
      ],

      nodes: [
        // 左侧竖列：自然人 / AIP 身份 / 持续产出
        {
          id: "V7_HUMAN", group: null,
          x: 36, y: 44, w: 228, h: 108,
          title: "自然人\n（拥有者 / 目标 / 扩权批准）",
          desc: "拥有账号归属；下达目标、提供纠偏与偏好反馈、并对权限扩大作最终批准",
          accent: "#2563eb"
        },
        {
          id: "V7_AIP_ID", group: null,
          x: 36, y: 198, w: 228, h: 112,
          title: "AIP 唯一身份\n（全局标识 + 权限天花板）",
          desc: "由底座签发并锁死专属目录归属；向下给智能体群派生子身份/短期子权；跨端跨执行器不变",
          accent: "#d97706", highlight: true
        },
        {
          id: "V7_OUT", group: null,
          x: 36, y: 356, w: 228, h: 112,
          title: "持续产出\n（产品交付 / 持续服务）",
          desc: "对外持续交付系统性产品或持续服务（有无前端界面按场景选配，非必选）",
          accent: "#047857"
        },

        // 左侧下方：自主进化 3 步
        {
          id: "V7_E_IN", group: "V7_EVO_GRP",
          x: 52, y: 564, w: 196, h: 72,
          title: "1. 采集反馈与经验",
          desc: "运行记录 + 人类偏好回流 + 单节点经验 + 跨节点/跨模型经验交叉",
          accent: "#7c3aed"
        },
        {
          id: "V7_E_CHK", group: "V7_EVO_GRP",
          x: 52, y: 652, w: 196, h: 72,
          title: "2. 留旧快照 + 结构检查",
          desc: "修改前留可回滚快照，修改后过结构检查；凡扩大权限/目录必送自然人批准",
          accent: "#6d28d9"
        },
        {
          id: "V7_E_ACT", group: "V7_EVO_GRP",
          x: 52, y: 740, w: 196, h: 74,
          title: "3. 三路同步进化写回",
          desc: "同步改写知识目录、智能体指令/正例、程序骨架（含基底、拓扑与进化循环本身）",
          accent: "#5b21b6"
        },

        // 1. 程序骨架普适设计方法论（4 条原语，零个案写死）
        { id: "V7_SK1", group: "V7_SKEL", x: 366,  y: 138, w: 234, h: 120, title: "① 领域本质拆解\n→ 细分品类基底", desc: "剖析到原子概念，按“系统性产出”与细分品类选择基底；品类变则骨架必变", accent: "#0f766e" },
        { id: "V7_SK2", group: "V7_SKEL", x: 618,  y: 138, w: 234, h: 120, title: "② 粗糙主干轨道\n& 目录槽位规则", desc: "只定义状态流转、输入输出槽位、目录归档与交付回执；不写死微观细节，宽进严核心", accent: "#15803d" },
        { id: "V7_SK3", group: "V7_SKEL", x: 870,  y: 138, w: 234, h: 120, title: "③ 按需选配拓扑形态\n（单线/并发/嵌套/对抗）", desc: "按业务复杂度自由组合：单线顺序 / 流式并发 / 局部嵌套内循环 / 多轨对抗 / 事件驱动", accent: "#16a34a" },
        { id: "V7_SK4", group: "V7_SKEL", x: 1122, y: 138, w: 230, h: 120, title: "④ 信息无失真传播\n& 确定性工具/校验", desc: "节点间传原件指针、高密度摘要与结构化回执；封装确定性工具接口与校验熔断", accent: "#047857" },

        // 2. 智能体群普适组织方法论（4 条原语，零角色写死）
        { id: "V7_AG1", group: "V7_AGENTS", x: 366,  y: 384, w: 234, h: 120, title: "① 单 Agent 不变结构\n（指令/锚点/循环/子权）", desc: "角色指令与技能边界 + 外置持久化状态锚点 + 推理循环 + 权限子集（只减不增）", accent: "#be185d" },
        { id: "V7_AG2", group: "V7_AGENTS", x: 618,  y: 384, w: 234, h: 120, title: "② 按骨架槽位松耦合挂载\n（单点 / 多路 / 嵌套）", desc: "可为单个 Agent，也可按骨架拓扑挂载多个协作 Agent 或局部多 AI 内循环；前后端按需选配", accent: "#db2777" },
        { id: "V7_AG3", group: "V7_AGENTS", x: 870,  y: 384, w: 234, h: 120, title: "③ 走向定模型\n× 异构制衡去噪", desc: "按步骤走向动态匹配不同能力/成本倍率模型；异构交叉审校消除同源盲区", accent: "#e11d48" },
        { id: "V7_AG4", group: "V7_AGENTS", x: 1122, y: 384, w: 230, h: 120, title: "④ 98–99% 正向冲刷\n+ 1–2% 精准反例", desc: "每轮内循环靠大量正向目标与正例归束生成空间，仅对顽固漂移做极克制反例排除", accent: "#9d174d" },

        // 3. 专属文件目录（4 个真实目录）
        { id: "V7_D1", group: "V7_DIRS", x: 366,  y: 630, w: 234, h: 80, title: "工作目录（/work）", desc: "存放骨架槽位、任务输入、中间产物与成品", accent: "#0f766e" },
        { id: "V7_D2", group: "V7_DIRS", x: 618,  y: 630, w: 234, h: 80, title: "临时目录（/tmp）", desc: "一次性运行缓存，任务结束自动清理", accent: "#b45309" },
        { id: "V7_D3", group: "V7_DIRS", x: 870,  y: 630, w: 234, h: 80, title: "知识目录（/kb）", desc: "经验、人类偏好、正向冲刷正例与历史版本快照", accent: "#6d28d9" },
        { id: "V7_D4", group: "V7_DIRS", x: 1122, y: 630, w: 230, h: 80, title: "显式外部挂载目录", desc: "声明只读基础素材或自有可写素材库", accent: "#0891b2" },

        // 4. 万物皆 AIP 生态条（母体分化 ↔ 生产去分化）
        { id: "V7_ECO", group: "V7_AIP", x: 344, y: 752, w: 1028, h: 60, title: "万物皆 AIP（自己能写自己）：母体 AIP 向下分化特化 AIP ↔ 生产 AIP 经验向上去分化反哺母体", desc: "业务应用、孵化工作室、校验工具乃至开发系统本身的机构全部遵循同一套 AIP 定义", accent: "#059669" },

        // 右翼：外部 Agent 执行器（严格专供 Agent 使用！）
        { id: "V7_RN_CLI", group: "V7_RUNNERS", x: 1496, y: 382, w: 244, h: 58, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/OpenCode/Py）", desc: "临时装载 Agent（指令+状态+子权）运行，结束即销毁释放", accent: "#1d4ed8" },
        { id: "V7_RN_WEB", group: "V7_RUNNERS", x: 1496, y: 452, w: 244, h: 58, title: "IDE / 网页端执行器\n（Antigravity / Gemini / ChatGPT）", desc: "人机协同或远程宿主装载，换壳不换 Agent 身份与状态", accent: "#0284c7" },

        // 最底部：OfficeOS 系统底座
        { id: "V7_OS_ID",  group: "V7_OS_BASE", x: 60,   y: 930, w: 384, h: 66, title: "身份与权限内核（签发身份 / 审计）", desc: "分配全局唯一 AIP 身份，校验子权衰减与 1% 破防审计", accent: "#d97706" },
        { id: "V7_OS_FS",  group: "V7_OS_BASE", x: 476,  y: 930, w: 420, h: 66, title: "OS 文件系统沙箱（锁死专属目录归属）", desc: "通过 OS 受限分用户把上方 4 个专属目录物理隔离给本 AIP，其他 AIP 不可见", accent: "#0f766e" },
        { id: "V7_OS_SCH", group: "V7_OS_BASE", x: 928,  y: 930, w: 396, h: 66, title: "多机调度、超时回收与资源配额", desc: "按任务把 Agent 装载进外部执行器，负责心跳、超时回收与算力配额", accent: "#dc2626" },
        { id: "V7_OS_NET", group: "V7_OS_BASE", x: 1356, y: 930, w: 380, h: 66, title: "网络穿透、模型路由与全网同步", desc: "提供跨机同步、成果穿透(/live/)与模型算力池供给", accent: "#0284c7" }
      ],

      edges: [
        // 1. 程序骨架 ↔ 智能体群（松耦合方法论绑定：骨架定轨道与槽位，智能体群按槽位挂载并在轨道内去噪）
        { id: "v7-sk-ag1", from: "V7_SK2", to: "V7_AG2", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#15803d", width: 2.4, label: "槽位松耦合挂载" },
        { id: "v7-sk-ag2", from: "V7_SK4", to: "V7_AG4", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#be185d", width: 2.4, label: "信息无失真传递 / 工具校验" },

        // 2. 智能体群 & 骨架 ↔ 专属文件目录（垂直短线直连，零交叉！）
        { id: "v7-ag-d1", from: "V7_AG1", to: "V7_D1", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#0f766e", label: "授权子路径读写" },
        { id: "v7-ag-d2", from: "V7_AG2", to: "V7_D2", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#b45309", label: "临时缓存" },
        { id: "v7-ag-d3", from: "V7_AG3", to: "V7_D3", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#6d28d9", label: "读正例 / 存经验" },
        { id: "v7-ag-d4", from: "V7_AG4", to: "V7_D4", fromPort: "bottom", toPort: "top", bidirectional: true, color: "#0891b2", label: "声明挂载读写" },

        // 3. 智能体群 ↔ 外部 Agent 执行器（严格水平直连！执行器纯粹只给 Agent 用！）
        { id: "v7-ag-rn1", from: "V7_AG4", to: "V7_RN_CLI", fromPort: "right", toPort: "left", bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动\n(换壳不留状态)", waypoints: [{ x: 1436, y: 411 }], labelPos: { x: 1436, y: 382 } },
        { id: "v7-ag-rn2", from: "V7_AG4", to: "V7_RN_WEB", fromPort: "right", toPort: "left", bidirectional: true, color: "#0284c7", width: 2.2, label: "", waypoints: [{ x: 1436, y: 481 }] },

        // 4. 左侧：自然人 / AIP 身份 / 持续产出 / 自主进化
        { id: "v7-h-id",  from: "V7_HUMAN",  to: "V7_AIP_ID", fromPort: "bottom", toPort: "top",   color: "#2563eb", width: 2.2, label: "拥有授权" },
        { id: "v7-h-sk",  from: "V7_HUMAN",  to: "V7_SK1",    fromPort: "right",  toPort: "left",  bidirectional: true, color: "#be185d", width: 2.2, label: "目标 / 偏好纠偏", waypoints: [{ x: 292, y: 98 }, { x: 292, y: 174 }] },
        { id: "v7-id-ag", from: "V7_AIP_ID", to: "V7_AG1",    fromPort: "right",  toPort: "left",  dashed: true, color: "#d97706", width: 2.2, label: "派生子权(只减不增)", waypoints: [{ x: 292, y: 254 }, { x: 292, y: 422 }] },
        { id: "v7-sk-ou", from: "V7_SK4",    to: "V7_OUT",    fromPort: "top",    toPort: "right", color: "#047857", width: 2.4, label: "系统性产出交付", waypoints: [{ x: 1237, y: 18 }, { x: 282, y: 18 }, { x: 282, y: 412 }], labelPos: { x: 760, y: 18 } },
        { id: "v7-ou-ev", from: "V7_OUT",    to: "V7_E_IN",   fromPort: "bottom", toPort: "top",   color: "#7c3aed", width: 2.2, label: "运行反馈" },
        { id: "v7-ev-hu", from: "V7_E_CHK",  to: "V7_HUMAN",  fromPort: "left",   toPort: "left",  dashed: true, color: "#dc2626", width: 2.2, label: "扩权必经自然人批准", waypoints: [{ x: 12, y: 688 }, { x: 12, y: 98 }], labelPos: { x: 12, y: 390 } },
        { id: "v7-e12",   from: "V7_E_IN",   to: "V7_E_CHK",  fromPort: "bottom", toPort: "top",   color: "#6d28d9", label: "" },
        { id: "v7-e23",   from: "V7_E_CHK",  to: "V7_E_ACT",  fromPort: "bottom", toPort: "top",   color: "#5b21b6", label: "" },

        // 5. 自主进化三条清晰写回线（①知识目录 / ②智能体 / ③程序骨架）
        { id: "v7-ew-kb", from: "V7_E_ACT", to: "V7_D3",  fromPort: "right", toPort: "bottom", dashed: true, color: "#6d28d9", width: 2.2, label: "① 写回知识与快照", waypoints: [{ x: 987, y: 742 }], labelPos: { x: 660, y: 742 } },
        { id: "v7-ew-ag", from: "V7_E_ACT", to: "V7_AG1", fromPort: "right", toPort: "left",   dashed: true, color: "#be185d", width: 2.2, label: "② 改智能体", waypoints: [{ x: 292, y: 777 }, { x: 292, y: 466 }], labelPos: { x: 292, y: 600 } },
        { id: "v7-ew-sk", from: "V7_E_ACT", to: "V7_SK1", fromPort: "right", toPort: "left",   dashed: true, color: "#15803d", width: 2.2, label: "③ 改骨架", waypoints: [{ x: 306, y: 787 }, { x: 306, y: 218 }], labelPos: { x: 306, y: 520 } },

        // 6. 最底部 OfficeOS 系统底座向上托起（身份 + 专属目录物理隔离 + 外部执行器调度！）
        { id: "v7-os-id",  from: "V7_OS_ID",  to: "V7_AIP_ID", fromPort: "top", toPort: "left",   color: "#d97706", width: 2.2, label: "签发身份", waypoints: [{ x: 24, y: 856 }, { x: 24, y: 254 }], labelPos: { x: 130, y: 856 } },
        { id: "v7-os-fs",  from: "V7_OS_FS",  to: "V7_D1",     fromPort: "top", toPort: "bottom", color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁死专属目录归属与隔离", waypoints: [{ x: 686, y: 854 }, { x: 483, y: 854 }], labelPos: { x: 686, y: 854 } },
        { id: "v7-os-sch", from: "V7_OS_SCH", to: "V7_RN_WEB", fromPort: "top", toPort: "bottom", color: "#dc2626", width: 2.4, label: "调度装载与超时回收", waypoints: [{ x: 1126, y: 856 }, { x: 1618, y: 856 }], labelPos: { x: 1410, y: 856 } }
      ]
    }
  },
  {
    version: "V8",
    label: "V8 · 打散方块排版：无嵌套方盒、自然弧形流线与贝塞尔有机拓扑",
    meta: {
      title: "AIP（智件）有机关系拓扑图 · V8（去方块重排版）",
      subtitle: "彻底打散层叠方盒与生硬折线 · 以自然枢纽、胶囊/椭圆/六边形节点与顺滑贝塞尔曲线呈现真实系统关系",
      updatedAt: "2026-12-29 11:56"
    },
    graph: {
      // V8 刻意彻底取消大套小嵌套方盒，让节点按真实引力关系在开放画布上自然排布！
      groups: [],

      nodes: [
        // === 左侧核心引力链：自然人 -> AIP 唯一身份 -> 持续产出 ===
        {
          id: "O_HUMAN", group: null, shape: "ellipse",
          x: 60, y: 120, w: 196, h: 108,
          title: "自然人\n（拥有者 / 扩权批准）",
          desc: "拥有账号归属；下达目标、提供纠偏与偏好反馈、并对权限扩大作最终批准",
          accent: "#2563eb"
        },
        {
          id: "O_ID", group: null, shape: "ellipse",
          x: 52, y: 348, w: 212, h: 116,
          title: "AIP 唯一身份\n（全局标识 + 权限天花板）",
          desc: "由底座签发并锁死专属目录归属；向下给智能体群派生子身份/短期子权；跨端跨执行器不变",
          accent: "#d97706", highlight: true
        },
        {
          id: "O_OUT", group: null, shape: "pill",
          x: 64, y: 584, w: 188, h: 72,
          title: "持续产出\n（产品 / 持续服务）",
          desc: "对外持续交付系统性产品或持续服务（有无前端界面按场景选配）",
          accent: "#047857"
        },

        // === 上弧：程序骨架 · 普适设计方法论（4 个沿上弧展开的胶囊，非死排方块） ===
        {
          id: "O_SK_HUB", group: null, shape: "ellipse",
          x: 676, y: 36, w: 256, h: 86,
          title: "程序骨架方法论\n（确定性 · 非固定）",
          desc: "不写死某条固定流水线；由以下 4 条普适原语构成并随目标进化",
          accent: "#15803d", highlight: true
        },
        {
          id: "O_SK1", group: null, shape: "pill",
          x: 340, y: 158, w: 220, h: 66,
          title: "领域本质拆解 → 细分基底",
          desc: "剖析到原子概念，按系统性产出与细分品类选基底；品类变则骨架必变",
          accent: "#0f766e"
        },
        {
          id: "O_SK2", group: null, shape: "pill",
          x: 588, y: 176, w: 216, h: 66,
          title: "粗糙主干 & 目录槽位",
          desc: "只定义状态流转、输入输出槽位、目录归档与交付回执，宽进严核心",
          accent: "#15803d"
        },
        {
          id: "O_SK3", group: null, shape: "pill",
          x: 832, y: 176, w: 224, h: 66,
          title: "按需选配拓扑形态",
          desc: "单线顺序 / 流式并发 / 局部嵌套内循环 / 多轨对抗 / 事件驱动",
          accent: "#16a34a"
        },
        {
          id: "O_SK4", group: null, shape: "pill",
          x: 1084, y: 158, w: 224, h: 66,
          title: "无失真传播 & 工具校验",
          desc: "节点间传原件指针、高密度摘要与结构化回执；封装确定性工具与校验熔断",
          accent: "#047857"
        },

        // === 中弧：智能体群 · 普适组织方法论（与上弧松耦合呼应） ===
        {
          id: "O_AG_HUB", group: null, shape: "ellipse",
          x: 676, y: 344, w: 256, h: 88,
          title: "智能体群方法论\n（按槽位松耦合挂载）",
          desc: "不写死固定角色；挂载于骨架槽位，持 AIP 权限子集（只减不增）",
          accent: "#be185d", highlight: true
        },
        {
          id: "O_AG1", group: null, shape: "pill",
          x: 356, y: 468, w: 214, h: 64,
          title: "单 Agent 不变结构",
          desc: "角色指令与技能 + 外置持久化状态锚点 + 推理循环 + 权限子集",
          accent: "#be185d"
        },
        {
          id: "O_AG2", group: null, shape: "pill",
          x: 598, y: 486, w: 210, h: 64,
          title: "动态成群与局部嵌套",
          desc: "可单点、可多路并发、可在复杂子流内嵌套多 AI 局部循环",
          accent: "#db2777"
        },
        {
          id: "O_AG3", group: null, shape: "pill",
          x: 836, y: 486, w: 212, h: 64,
          title: "走向定模型 × 异构制衡",
          desc: "按步骤走向动态配不同能力/成本模型，异构交叉审校消除盲区",
          accent: "#e11d48"
        },
        {
          id: "O_AG4", group: null, shape: "pill",
          x: 1076, y: 468, w: 220, h: 64,
          title: "98–99% 正向冲刷 + 1–2% 反例",
          desc: "每轮内循环靠正向目标与正例归束生成空间，仅对顽固漂移做克制反例排除",
          accent: "#9d174d"
        },

        // === 右翼自然弧：外部 Agent 执行器（纯粹专供智能体群！） ===
        {
          id: "O_RN_HUB", group: null, shape: "ellipse",
          x: 1416, y: 344, w: 230, h: 88,
          title: "外部 Agent 执行器\n（纯算力壳 · 专供 Agent）",
          desc: "在 AIP 外部，不占有身份与状态；临时装载 Agent 运行，结束销毁换壳",
          accent: "#1d4ed8", highlight: true
        },
        {
          id: "O_RN1", group: null, shape: "pill",
          x: 1410, y: 214, w: 244, h: 62,
          title: "IDE / 网页端执行器",
          desc: "Antigravity / Gemini 网页端 / ChatGPT 网页端",
          accent: "#0284c7"
        },
        {
          id: "O_RN2", group: null, shape: "pill",
          x: 1410, y: 492, w: 244, h: 62,
          title: "CLI / 脚本执行器",
          desc: "Codex / Claude Code / OpenCode / 豆包 CLI / Python 容器",
          accent: "#2563eb"
        },

        // === 下弧：专属文件目录（紧贴系统底座，由底座物理锁死） ===
        {
          id: "O_D1", group: null, shape: "pill",
          x: 374, y: 654, w: 188, h: 58,
          title: "工作目录 /work",
          desc: "骨架槽位、任务输入、中间产物与成品",
          accent: "#0f766e"
        },
        {
          id: "O_D2", group: null, shape: "pill",
          x: 594, y: 672, w: 188, h: 58,
          title: "临时目录 /tmp",
          desc: "一次性运行缓存，用完自动清理",
          accent: "#b45309"
        },
        {
          id: "O_D3", group: null, shape: "pill",
          x: 814, y: 672, w: 188, h: 58,
          title: "知识目录 /kb",
          desc: "经验、人类偏好、正例与历史版本快照",
          accent: "#6d28d9"
        },
        {
          id: "O_D4", group: null, shape: "pill",
          x: 1034, y: 654, w: 196, h: 58,
          title: "显式外部挂载",
          desc: "声明只读基础素材或自有可写素材库",
          accent: "#0891b2"
        },

        // === 左下自主进化环（真正形成环状闭环，六边形门禁！） ===
        {
          id: "O_EV_IN", group: null, shape: "pill",
          x: 52, y: 724, w: 212, h: 62,
          title: "采集反馈与跨节点经验",
          desc: "运行记录 + 人类偏好回流 + 单点与跨模型经验交叉",
          accent: "#7c3aed"
        },
        {
          id: "O_EV_CHK", group: null, shape: "hex",
          x: 44, y: 834, w: 228, h: 68,
          title: "旧快照 + 结构检查",
          desc: "修改前留快照可回滚，修改后过检查；凡扩权必送自然人批准",
          accent: "#6d28d9"
        },
        {
          id: "O_EV_ACT", group: null, shape: "ellipse",
          x: 332, y: 820, w: 236, h: 90,
          title: "自主进化写回\n（知识 / 智能体 / 骨架）",
          desc: "同步改进知识目录、智能体指令与正例、程序骨架与元循环",
          accent: "#5b21b6", highlight: true
        },
        {
          id: "O_ECO", group: null, shape: "pill",
          x: 1378, y: 674, w: 276, h: 66,
          title: "万物皆 AIP：母体分化 ↔ 生产去分化",
          desc: "系统研发、孵化母体、校验工具全是 AIP，实现自己能写自己",
          accent: "#059669"
        },

        // === 最底柔和底座弧：OfficeOS 系统底座（4 个轻盈胶囊托底） ===
        {
          id: "O_OS1", group: null, shape: "pill",
          x: 624, y: 846, w: 236, h: 60,
          title: "OS 身份与权限内核",
          desc: "签发 AIP 唯一身份、校验子权衰减与审计",
          accent: "#d97706"
        },
        {
          id: "O_OS2", group: null, shape: "pill",
          x: 896, y: 846, w: 244, h: 60,
          title: "OS 文件系统沙箱隔离",
          desc: "通过受限分用户把上方 4 个专属目录物理锁死给本 AIP",
          accent: "#0f766e"
        },
        {
          id: "O_OS3", group: null, shape: "pill",
          x: 1176, y: 846, w: 232, h: 60,
          title: "OS 多机调度与回收",
          desc: "按需把 Agent 装载进外部执行器，负责心跳、超时回收与配额",
          accent: "#dc2626"
        },
        {
          id: "O_OS4", group: null, shape: "pill",
          x: 1444, y: 846, w: 214, h: 60,
          title: "OS 网络与模型路由",
          desc: "提供跨机同步、成果穿透与模型算力池供给",
          accent: "#0284c7"
        }
      ],

      edges: [
        // 1. 左侧自然人 / 身份 / 交付关系（顺滑曲线）
        { id: "o-h-id",   from: "O_HUMAN", to: "O_ID",     fromPort: "bottom", toPort: "top",  curve: true, color: "#2563eb", width: 2.2, label: "拥有授权" },
        { id: "o-h-sk",   from: "O_HUMAN", to: "O_SK_HUB", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.2, label: "目标 / 偏好纠偏", labelPos: { x: 430, y: 92 } },
        { id: "o-id-ag",  from: "O_ID",    to: "O_AG_HUB", fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#d97706", width: 2.4, label: "派生子权（只减不增）", labelPos: { x: 462, y: 382 } },
        { id: "o-id-d1",  from: "O_ID",    to: "O_D1",     fromPort: "bottom", toPort: "left", curve: true, color: "#d97706", width: 2.0, label: "锁死目录归属", labelPos: { x: 280, y: 572 } },
        { id: "o-sk4-ou", from: "O_SK4",   to: "O_OUT",    fromPort: "left",   toPort: "right",curve: true, color: "#047857", width: 2.2, label: "持续产出", ctrl: [{ x: 640, y: 300 }, { x: 340, y: 540 }], labelPos: { x: 312, y: 520 } },

        // 2. 程序骨架枢纽 -> 4 条方法论原语（自然放射弧）
        { id: "o-sk-1", from: "O_SK_HUB", to: "O_SK1", fromPort: "left",   toPort: "top", curve: true, color: "#0f766e", label: "" },
        { id: "o-sk-2", from: "O_SK_HUB", to: "O_SK2", fromPort: "bottom", toPort: "top", curve: true, color: "#15803d", label: "" },
        { id: "o-sk-3", from: "O_SK_HUB", to: "O_SK3", fromPort: "bottom", toPort: "top", curve: true, color: "#16a34a", label: "" },
        { id: "o-sk-4", from: "O_SK_HUB", to: "O_SK4", fromPort: "right",  toPort: "top", curve: true, color: "#047857", label: "" },

        // 3. 程序骨架 ↔ 智能体群（核心松耦合咬合曲线）
        { id: "o-sk-ag", from: "O_SK2", to: "O_AG_HUB", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#15803d", width: 2.6, label: "槽位松耦合挂载", labelPos: { x: 710, y: 292 } },
        { id: "o-sk-ag2",from: "O_SK3", to: "O_AG_HUB", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "轨道约束与降噪", labelPos: { x: 904, y: 292 } },

        // 4. 智能体群枢纽 -> 4 条群组方法论原语（自然放射弧）
        { id: "o-ag-1", from: "O_AG_HUB", to: "O_AG1", fromPort: "left",   toPort: "top", curve: true, color: "#be185d", label: "" },
        { id: "o-ag-2", from: "O_AG_HUB", to: "O_AG2", fromPort: "bottom", toPort: "top", curve: true, color: "#db2777", label: "" },
        { id: "o-ag-3", from: "O_AG_HUB", to: "O_AG3", fromPort: "bottom", toPort: "top", curve: true, color: "#e11d48", label: "" },
        { id: "o-ag-4", from: "O_AG_HUB", to: "O_AG4", fromPort: "right",  toPort: "top", curve: true, color: "#9d174d", label: "" },

        // 5. 智能体群 ↔ 外部执行器（纯粹专供 Agent！顺滑横连 + 上下放射）
        { id: "o-ag-rn",  from: "O_AG_HUB", to: "O_RN_HUB", fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#1d4ed8", width: 2.8, label: "装载驱动（换壳不留状态）", labelPos: { x: 1180, y: 388 } },
        { id: "o-rn-1",   from: "O_RN_HUB", to: "O_RN1",    fromPort: "top",    toPort: "bottom", curve: true, color: "#0284c7", label: "" },
        { id: "o-rn-2",   from: "O_RN_HUB", to: "O_RN2",    fromPort: "bottom", toPort: "top",    curve: true, color: "#2563eb", label: "" },

        // 6. 智能体群 ↔ 专属文件目录（自然向下扇出读写）
        { id: "o-ag-d1", from: "O_AG1", to: "O_D1", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", label: "授权路径" },
        { id: "o-ag-d2", from: "O_AG2", to: "O_D2", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#b45309", label: "缓存" },
        { id: "o-ag-d3", from: "O_AG3", to: "O_D3", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", label: "正例/经验" },
        { id: "o-ag-d4", from: "O_AG4", to: "O_D4", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0891b2", label: "外部挂载" },

        // 7. 自主进化环（真正成环 + 3 条优雅回勾曲线！）
        { id: "o-ou-ev",  from: "O_OUT",    to: "O_EV_IN",  fromPort: "bottom", toPort: "top",  curve: true, color: "#7c3aed", width: 2.2, label: "运行反馈" },
        { id: "o-ev-12",  from: "O_EV_IN",  to: "O_EV_CHK", fromPort: "bottom", toPort: "top",  curve: true, color: "#6d28d9", label: "" },
        { id: "o-ev-23",  from: "O_EV_CHK", to: "O_EV_ACT", fromPort: "right",  toPort: "left", curve: true, color: "#5b21b6", width: 2.2, label: "过检查" },
        { id: "o-ev-hu",  from: "O_EV_CHK", to: "O_HUMAN",  fromPort: "left",   toPort: "left", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "扩权须自然人批准", ctrl: [{ x: -46, y: 740 }, { x: -46, y: 260 }], labelPos: { x: -16, y: 490 } },
        // 三路进化优雅回勾：知识目录 + 智能体群 + 程序骨架
        { id: "o-ew-kb",  from: "O_EV_ACT", to: "O_D3",     fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#6d28d9", width: 2.2, label: "① 写回知识", labelPos: { x: 676, y: 774 } },
        { id: "o-ew-ag",  from: "O_EV_ACT", to: "O_AG1",    fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#be185d", width: 2.2, label: "② 改智能体", ctrl: [{ x: 380, y: 740 }, { x: 340, y: 610 }], labelPos: { x: 344, y: 734 } },
        { id: "o-ew-sk",  from: "O_EV_ACT", to: "O_SK1",    fromPort: "left",   toPort: "left",   curve: true, dashed: true, color: "#15803d", width: 2.2, label: "③ 改骨架", ctrl: [{ x: 280, y: 660 }, { x: 280, y: 310 }], labelPos: { x: 294, y: 264 } },
        { id: "o-ec-kb",  from: "O_D3",     to: "O_ECO",    fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, dashed: true, color: "#059669", label: "分化↔去分化" },

        // 8. 最底部 OfficeOS 系统底座托起（顺滑上托曲线）
        { id: "o-os-id",  from: "O_OS1", to: "O_ID",     fromPort: "top", toPort: "bottom", curve: true, dashed: true, color: "#d97706", width: 2.0, label: "签发身份", ctrl: [{ x: 640, y: 780 }, { x: 220, y: 540 }], labelPos: { x: 540, y: 794 } },
        { id: "o-os-fs",  from: "O_OS2", to: "O_D2",     fromPort: "top", toPort: "bottom", curve: true, color: "#0f766e", width: 2.4, label: "OS 沙箱物理锁目录", labelPos: { x: 866, y: 790 } },
        { id: "o-os-fs2", from: "O_OS2", to: "O_D3",     fromPort: "top", toPort: "bottom", curve: true, color: "#0f766e", width: 2.0, label: "" },
        { id: "o-os-sch", from: "O_OS3", to: "O_RN2",    fromPort: "top", toPort: "bottom", curve: true, color: "#dc2626", width: 2.4, label: "调度装载与超时回收", labelPos: { x: 1380, y: 760 } },
        { id: "o-os-net", from: "O_OS4", to: "O_RN2",    fromPort: "top", toPort: "bottom", curve: true, dashed: true, color: "#0284c7", width: 2.0, label: "模型算力供给", labelPos: { x: 1580, y: 760 } }
      ]
    }
  },
  {
    version: "V9",
    label: "V9 · 解耦有机子系统版：9 大可折叠柔边集群 + 补齐生命周期/外部交互/产出交付/运行循环/自组织进化",
    meta: {
      title: "AIP（智件）解耦子系统有机架构图 · V9",
      subtitle: "保留 V8 有机曲线与胶囊/椭圆/六边形 + 恢复 9 个可独立折叠/展开的解耦子系统集群，补全生命周期、外部交互、产出、循环与自组织进化",
      updatedAt: "2026-12-29 12:02"
    },
    graph: {
      // 9 个解耦的、柔边有机可折叠子系统集群（无大套小死方盒！）
      groups: [
        {
          id: "G9_EXT", organic: true, dashed: true,
          title: "外部交互与触发子系统",
          subtitle: "自然人对话/展示审批/跨 AIP 协作/定时与事件触发（前后端按需选配）",
          x: 36, y: 36, w: 320, h: 274,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },
        {
          id: "G9_LIFE", organic: true, dashed: true,
          title: "身份与完整生命周期子系统",
          subtitle: "唯一身份天花板 · 注册→安装→运行/休眠→进化升版→回滚→注销",
          x: 36, y: 356, w: 320, h: 268,
          bg: "#fffbeb", border: "#fbbf24", headerBg: "#451a03", titleColor: "#fbbf24"
        },
        {
          id: "G9_SKEL", organic: true, dashed: true,
          title: "程序骨架设计方法论子系统",
          subtitle: "确定性、非固定 · 细分基底 + 粗糙槽位 + 按需拓扑 + 无失真传播与校验循环",
          x: 432, y: 36, w: 944, h: 244,
          bg: "#f0fdf4", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },
        {
          id: "G9_AGENT", organic: true, dashed: true,
          title: "智能体群组织方法论子系统",
          subtitle: "松耦合挂于骨架槽位 · 单 Agent 结构 + 局部嵌套内循环 + 异构制衡 + 98–99% 正向冲刷",
          x: 432, y: 344, w: 944, h: 244,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },
        {
          id: "G9_RUN", organic: true, dashed: true,
          title: "外部 Agent 执行器子系统（专供 Agent）",
          subtitle: "位于 AIP 外部的纯算力壳 · 动态装载指令/状态/子权，换壳销毁不留状态",
          x: 1468, y: 344, w: 312, h: 244,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },
        {
          id: "G9_OUT", organic: true, dashed: true,
          title: "产出与交付子系统",
          subtitle: "系统性成品 / 原地活体服务 / 证据回执链 / 私有封存分级可见",
          x: 1468, y: 36, w: 312, h: 244,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },
        {
          id: "G9_EVO", organic: true, dashed: true,
          title: "自组织进化与母体分化子系统",
          subtitle: "四源反馈与交叉经验 → 快照与自洽门禁(扩权人批) → 三路写回(知识/智能体/骨架元循环) + 母体分化↔去分化",
          x: 36, y: 676, w: 604, h: 268,
          bg: "#f5f3ff", border: "#c084fc", headerBg: "#2e1065", titleColor: "#c084fc"
        },
        {
          id: "G9_DIR", organic: true, dashed: true,
          title: "专属文件目录子系统（OS 沙箱物理锁死）",
          subtitle: "工作目录 / 临时目录 / 知识目录 / 显式外部挂载",
          x: 700, y: 676, w: 1080, h: 136,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },
        {
          id: "G9_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底座（纯托底 · 不含业务）",
          subtitle: "身份内核 / OS 文件沙箱 / 多机调度与超时回收 / 网络穿透与模型算力路由",
          x: 700, y: 856, w: 1080, h: 112,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 1. 外部交互与触发子系统
        { id: "N9_HUMAN", group: "G9_EXT", shape: "ellipse", x: 64,  y: 72,  w: 264, h: 64, title: "自然人（目标 / 纠偏 / 扩权批准）", desc: "唯一最终授权人，通过对话或审批介入高杠杆决策", accent: "#2563eb" },
        { id: "N9_UI",    group: "G9_EXT", shape: "pill",    x: 64,  y: 152, w: 264, h: 52, title: "只读展示面 & 双向待办（可选）", desc: "看成品、稀缺协助卡、审批池，不旁路直控后端", accent: "#0284c7" },
        { id: "N9_TRIG",  group: "G9_EXT", shape: "pill",    x: 64,  y: 220, w: 264, h: 62, title: "跨 AIP 调用 / 定时与事件触发", desc: "支持无前端纯后台服务、事件驱动与多 AIP 协同", accent: "#0891b2" },

        // 2. 身份与完整生命周期子系统
        { id: "N9_ID",    group: "G9_LIFE", shape: "ellipse", x: 64, y: 392, w: 264, h: 72, title: "AIP 唯一身份（权限天花板）", desc: "1 主身份跨端跨机不变；向下派生只减不增的子权", accent: "#d97706", highlight: true },
        { id: "N9_LF1",   group: "G9_LIFE", shape: "pill",    x: 64, y: 482, w: 264, h: 50, title: "注册 → 安装 → 运行 / 休眠", desc: "零二次提权动态建分用户，按需拉起与休眠", accent: "#b45309" },
        { id: "N9_LF2",   group: "G9_LIFE", shape: "pill",    x: 64, y: 548, w: 264, h: 52, title: "受控升版 → 快照回滚 → 迁移/注销", desc: "保留旧版本快照随时一键回退，退出吊销全凭据", accent: "#ea580c" },

        // 3. 程序骨架设计方法论子系统（含明确运行循环！）
        { id: "N9_SK1",   group: "G9_SKEL", shape: "pill", x: 460,  y: 78,  w: 214, h: 66, title: "① 本质拆解 → 细分基底", desc: "按系统性产出与细分品类定基底，品类变则骨架必变", accent: "#0f766e" },
        { id: "N9_SK2",   group: "G9_SKEL", shape: "pill", x: 696,  y: 78,  w: 214, h: 66, title: "② 粗糙轨道 & 目录槽位", desc: "只定状态流转、输入输出槽位与交付回执，宽进严核心", accent: "#15803d" },
        { id: "N9_SK3",   group: "G9_SKEL", shape: "pill", x: 932,  y: 78,  w: 214, h: 66, title: "③ 按需选配拓扑形态", desc: "单线 / 流式并发 / 局部嵌套内循环 / 多轨对抗 / 事件驱动", accent: "#16a34a" },
        { id: "N9_SK4",   group: "G9_SKEL", shape: "hex",  x: 1168, y: 76,  w: 184, h: 70, title: "④ 确定性校验\n& 超时熔断", desc: "不合格打回重跑 / 死循环超时回收 / 合格放行交付", accent: "#047857" },
        { id: "N9_LOOP",  group: "G9_SKEL", shape: "pill", x: 540,  y: 184, w: 728, h: 66, title: "骨架运行主循环：触发入轨 → 分配子路径槽位 → 局部去噪迭代 → 校验打回/回收 → 合格出站", desc: "节点间只传原件指针、高密度摘要与结构化回执，防长链失真与上下文污染", accent: "#15803d" },

        // 4. 智能体群组织方法论子系统
        { id: "N9_AG1",   group: "G9_AGENT", shape: "pill", x: 460,  y: 386, w: 214, h: 68, title: "① 单 Agent 不变结构", desc: "角色指令与技能 + 外置持久化状态锚点 + 推理循环 + 权限子集", accent: "#be185d" },
        { id: "N9_AG2",   group: "G9_AGENT", shape: "pill", x: 696,  y: 386, w: 214, h: 68, title: "② 按槽位松耦合挂载", desc: "可单点、多路并发或局部嵌套内循环，绝不写死固定角色", accent: "#db2777" },
        { id: "N9_AG3",   group: "G9_AGENT", shape: "pill", x: 932,  y: 386, w: 214, h: 68, title: "③ 走向定模型 × 异构制衡", desc: "按任务走向动态配强推理/低倍率模型，异构交叉审校去盲区", accent: "#e11d48" },
        { id: "N9_AG4",   group: "G9_AGENT", shape: "pill", x: 1168, y: 386, w: 184, h: 68, title: "④ 98–99% 正向冲刷\n+ 1–2% 反例", desc: "每轮内循环靠正向正例归束，仅用极克制反例剔除顽固漂移", accent: "#9d174d" },
        { id: "N9_AG_SUB",group: "G9_AGENT", shape: "pill", x: 540,  y: 492, w: 728, h: 66, title: "群内协同与双轨委派：长期子身份 → 短期任务子权（只减不增，结束即吊销）", desc: "不透传父长凭证；各 Agent 在骨架划定的子路径内并发协作与交叉去噪", accent: "#be185d" },

        // 5. 外部 Agent 执行器子系统（专供 Agent！）
        { id: "N9_RN1",   group: "G9_RUN", shape: "pill", x: 1496, y: 392, w: 256, h: 72, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/OpenCode/Py）", desc: "临时装载 Agent 运行，结束销毁不留状态", accent: "#1d4ed8" },
        { id: "N9_RN2",   group: "G9_RUN", shape: "pill", x: 1496, y: 486, w: 256, h: 72, title: "IDE / 网页端执行器\n（Antigravity / Gemini / ChatGPT）", desc: "换端换壳不换 Agent 身份与状态", accent: "#0284c7" },

        // 6. 产出与交付子系统
        { id: "N9_OUT1",  group: "G9_OUT", shape: "pill", x: 1496, y: 76,  w: 256, h: 52, title: "系统性成品交付（产品/包/报告）", desc: "完整可体验成品 + 三元组原件定位", accent: "#047857" },
        { id: "N9_OUT2",  group: "G9_OUT", shape: "pill", x: 1496, y: 142, w: 256, h: 52, title: "原地活体服务（/live/ 端口穿透）", desc: "大件与活体服务原地驻留，经穿透直达展示面", accent: "#059669" },
        { id: "N9_OUT3",  group: "G9_OUT", shape: "pill", x: 1496, y: 208, w: 256, h: 52, title: "证据回执链 & 私有封存（2FA）", desc: "可追溯回执与卖标不泄本分级可见保护", accent: "#0f766e" },

        // 7. 自组织进化与母体分化子系统
        { id: "N9_EV1",   group: "G9_EVO", shape: "pill",    x: 62,  y: 720, w: 258, h: 66, title: "1. 四源信号与经验交叉", desc: "运行记录 + 人类偏好 + 单节点经验 + 跨节点/异构模型经验交叉", accent: "#7c3aed" },
        { id: "N9_EV2",   group: "G9_EVO", shape: "hex",     x: 350, y: 718, w: 264, h: 70, title: "2. 旧快照 + 自洽门禁\n（扩权必送自然人批）", desc: "留可回滚快照 + 结构一致性检查 + 扩权审批", accent: "#6d28d9" },
        { id: "N9_EV3",   group: "G9_EVO", shape: "ellipse", x: 62,  y: 822, w: 266, h: 90, title: "3. 三路写回 & 元进化\n（知识 / 智能体 / 骨架）", desc: "同步改进知识目录、智能体指令与正例、程序骨架与进化循环本身", accent: "#5b21b6", highlight: true },
        { id: "N9_EV4",   group: "G9_EVO", shape: "pill",    x: 356, y: 834, w: 258, h: 68, title: "4. 万物皆 AIP：\n母体分化 ↔ 生产去分化", desc: "母体向下分化特化 AIP；实战经验向上抽离反哺母体，自己能写自己", accent: "#059669" },

        // 8. 专属文件目录子系统
        { id: "N9_D1",    group: "G9_DIR", shape: "pill", x: 728,  y: 724, w: 236, h: 62, title: "工作目录 /work", desc: "骨架槽位、任务输入、中间产物与成品", accent: "#0f766e" },
        { id: "N9_D2",    group: "G9_DIR", shape: "pill", x: 988,  y: 724, w: 236, h: 62, title: "临时目录 /tmp", desc: "一次性运行缓存，任务结束自动清理", accent: "#b45309" },
        { id: "N9_D3",    group: "G9_DIR", shape: "pill", x: 1248, y: 724, w: 236, h: 62, title: "知识目录 /kb", desc: "经验、人类偏好、正向正例与进化快照", accent: "#6d28d9" },
        { id: "N9_D4",    group: "G9_DIR", shape: "pill", x: 1508, y: 724, w: 244, h: 62, title: "显式外部挂载", desc: "声明只读基础素材或自有可写素材库", accent: "#0891b2" },

        // 9. OfficeOS 系统底座
        { id: "N9_OS1",   group: "G9_OS", shape: "pill", x: 728,  y: 890, w: 236, h: 56, title: "OS 身份与权限内核", desc: "签发唯一身份、校验子权与审计", accent: "#d97706" },
        { id: "N9_OS2",   group: "G9_OS", shape: "pill", x: 988,  y: 890, w: 236, h: 56, title: "OS 文件沙箱隔离", desc: "物理锁死专属目录给本 AIP 分用户", accent: "#0f766e" },
        { id: "N9_OS3",   group: "G9_OS", shape: "pill", x: 1248, y: 890, w: 236, h: 56, title: "OS 多机调度与回收", desc: "装载外部执行器、心跳、超时回收与配额", accent: "#dc2626" },
        { id: "N9_OS4",   group: "G9_OS", shape: "pill", x: 1508, y: 890, w: 244, h: 56, title: "OS 网络与模型路由", desc: "跨机同步、成果穿透与模型算力供给", accent: "#0284c7" }
      ],

      edges: [
        // 1. 外部交互 -> 骨架 & 身份
        { id: "e9-h-sk",   from: "N9_HUMAN", to: "N9_SK1",   fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#be185d", width: 2.2, label: "目标 / 偏好纠偏" },
        { id: "e9-tr-lp",  from: "N9_TRIG",  to: "N9_LOOP",  fromPort: "right",  toPort: "left",   curve: true, color: "#0891b2", width: 2.0, label: "事件/跨 AIP 触发" },
        { id: "e9-h-id",   from: "N9_HUMAN", to: "N9_ID",    fromPort: "left",   toPort: "left",   curve: true, color: "#2563eb", width: 2.0, label: "授权", ctrl: [{ x: 4, y: 180 }, { x: 4, y: 360 }] },

        // 2. 身份与生命周期 -> 智能体群 & 进化
        { id: "e9-id-ag",  from: "N9_ID",    to: "N9_AG1",   fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#d97706", width: 2.4, label: "派生子权(只减不增)" },
        { id: "e9-lf-ev",  from: "N9_LF2",   to: "N9_EV2",   fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, dashed: true, color: "#ea580c", label: "升版/回滚联动" },

        // 3. 骨架内部循环 & 骨架 ↔ 智能体群松耦合挂载
        { id: "e9-sk-ck",  from: "N9_SK4",   to: "N9_LOOP",  fromPort: "bottom", toPort: "right",  curve: true, dashed: true, color: "#dc2626", label: "不合格打回重跑" },
        { id: "e9-sk-ag1", from: "N9_LOOP",  to: "N9_AG2",   fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#15803d", width: 2.6, label: "槽位松耦合挂载" },
        { id: "e9-sk-ag2", from: "N9_LOOP",  to: "N9_AG3",   fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "轨道内异构降噪" },

        // 4. 骨架合格出站 -> 产出与交付子系统 -> 回流至外部展示面 & 进化信号
        { id: "e9-sk-out", from: "N9_SK4",   to: "N9_OUT1",  fromPort: "right",  toPort: "left",   curve: true, color: "#047857", width: 2.6, label: "合格放行交付" },
        { id: "e9-out-ui", from: "N9_OUT2",  to: "N9_UI",    fromPort: "top",    toPort: "top",    curve: true, dashed: true, color: "#059669", width: 2.0, label: "成品与 /live/ 直达展示面", ctrl: [{ x: 1200, y: -32 }, { x: 460, y: -32 }], labelPos: { x: 880, y: -6 } },

        // 5. 智能体群 ↔ 外部 Agent 执行器（纯粹专供 Agent！）
        { id: "e9-ag-rn1", from: "N9_AG4",   to: "N9_RN1",   fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动(换壳不留状态)" },
        { id: "e9-ag-rn2", from: "N9_AG_SUB",to: "N9_RN2",   fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "动态换端" },

        // 6. 智能体群 ↔ 专属文件目录（自然向下读写）
        { id: "e9-ag-d1",  from: "N9_AG_SUB",to: "N9_D1",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "授权子路径读写" },
        { id: "e9-ag-d2",  from: "N9_AG_SUB",to: "N9_D2",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#b45309", label: "缓存" },
        { id: "e9-ag-d3",  from: "N9_AG_SUB",to: "N9_D3",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#6d28d9", label: "正例/经验" },
        { id: "e9-ag-d4",  from: "N9_AG_SUB",to: "N9_D4",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#0891b2", label: "外部挂载" },

        // 7. 自组织进化子系统闭环（四源采集 -> 快照自洽 -> 三路写回 + 扩权审批 + 母体分化）
        { id: "e9-o3-ev",  from: "N9_OUT3",  to: "N9_EV1",   fromPort: "left",   toPort: "top",    curve: true, dashed: true, color: "#7c3aed", width: 2.0, label: "回执与反馈", ctrl: [{ x: 1410, y: 632 }, { x: 400, y: 632 }], labelPos: { x: 640, y: 632 } },
        { id: "e9-ev-12",  from: "N9_EV1",   to: "N9_EV2",   fromPort: "right",  toPort: "left",   curve: true, color: "#6d28d9", label: "" },
        { id: "e9-ev-23",  from: "N9_EV2",   to: "N9_EV3",   fromPort: "bottom", toPort: "right",  curve: true, color: "#5b21b6", label: "过门禁" },
        { id: "e9-ev-34",  from: "N9_EV3",   to: "N9_EV4",   fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#059669", label: "分化↔去分化" },
        { id: "e9-ev-hu",  from: "N9_EV2",   to: "N9_HUMAN", fromPort: "left",   toPort: "left",   curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "扩权须自然人批准", ctrl: [{ x: -34, y: 740 }, { x: -34, y: 140 }], labelPos: { x: -8, y: 450 } },
        { id: "e9-ew-kb",  from: "N9_EV3",   to: "N9_D3",    fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#6d28d9", width: 2.2, label: "① 写回知识", ctrl: [{ x: 420, y: 988 }, { x: 1366, y: 988 }], labelPos: { x: 640, y: 978 } },
        { id: "e9-ew-ag",  from: "N9_EV3",   to: "N9_AG1",   fromPort: "top",    toPort: "left",   curve: true, dashed: true, color: "#be185d", width: 2.2, label: "② 改智能体", ctrl: [{ x: 392, y: 640 }, { x: 392, y: 480 }], labelPos: { x: 392, y: 580 } },
        { id: "e9-ew-sk",  from: "N9_EV3",   to: "N9_SK1",   fromPort: "top",    toPort: "left",   curve: true, dashed: true, color: "#15803d", width: 2.2, label: "③ 改骨架", ctrl: [{ x: 396, y: 600 }, { x: 396, y: 180 }], labelPos: { x: 396, y: 294 } },

        // 8. OfficeOS 系统底座向上物理托底
        { id: "e9-os-id",  from: "N9_OS1",   to: "N9_ID",    fromPort: "left",   toPort: "bottom", curve: true, dashed: true, color: "#d97706", width: 2.0, label: "签发身份", ctrl: [{ x: 660, y: 840 }, { x: 370, y: 640 }] },
        { id: "e9-os-fs",  from: "N9_OS2",   to: "N9_D2",    fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁目录" },
        { id: "e9-os-sch", from: "N9_OS3",   to: "N9_RN2",   fromPort: "right",  toPort: "bottom", curve: true, color: "#dc2626", width: 2.2, label: "调度装载与回收", ctrl: [{ x: 1624, y: 880 }, { x: 1624, y: 640 }] },
        { id: "e9-os-net", from: "N9_OS4",   to: "N9_RN2",   fromPort: "top",    toPort: "right",  curve: true, dashed: true, color: "#0284c7", width: 2.0, label: "模型与网络托底", ctrl: [{ x: 1812, y: 840 }, { x: 1812, y: 560 }] }
      ]
    }
  },
  {
    version: "V10",
    label: "V10 · 主线驱动版：一条核心主干贯穿全图（槽位→运行→DebugKit映射/显示/约束→自主进化回写槽位），一切挂件围绕主线展开",
    meta: {
      title: "AIP（智件）主线驱动架构图 · V10",
      subtitle: "告别大平面图！中央唯一粗主线贯穿「主干槽位 → 运行校验 → DebugKit 映射/显示/约束 → 自主进化回写槽位与主干」，上下左右全部挂接在主线上",
      updatedAt: "2026-12-29 12:08"
    },
    graph: {
      groups: [
        // === 中央唯一核心主线带（视觉绝对主角！贯穿全图左右！） ===
        {
          id: "G10_MAINLINE", organic: true, dashed: false,
          title: "★ 核心主线：AIP 活体主干 × DebugKit 映射/显示/约束 × 自主进化回写槽位（生命周期即主线状态演进）",
          subtitle: "主干定槽位 → 轨道运行 → DebugKit 实时映射/显示/约束 → 自主进化在约束下改写槽位、智能体与知识 → 留快照可回滚",
          x: 40, y: 316, w: 1740, h: 204,
          bg: "#0f172a", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // === 主线上方左：外部交互与唯一身份（驱动主线入口 + 扩权审批） ===
        {
          id: "G10_EXT", organic: true, dashed: true,
          title: "外部入口与身份（挂主线左端）",
          subtitle: "自然人目标/纠偏/扩权批 · 只读展示 · 跨 AIP/事件触发 · AIP 唯一身份",
          x: 40, y: 36, w: 416, h: 220,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },

        // === 主线上方中：智能体群（直接插接在主线槽位上！） ===
        {
          id: "G10_AGENT", organic: true, dashed: true,
          title: "智能体群方法论（插接于主线槽位）",
          subtitle: "单 Agent 结构 · 松耦合挂载与局部内循环 · 走向定模型×异构制衡 · 98–99% 正向冲刷",
          x: 500, y: 36, w: 596, h: 220,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // === 主线上方右：外部 Agent 执行器（纯算力壳，只接智能体群！） ===
        {
          id: "G10_RUN", organic: true, dashed: true,
          title: "外部 Agent 执行器（专供智能体）",
          subtitle: "纯算力壳 · 不占身份与状态，换壳销毁",
          x: 1140, y: 36, w: 300, h: 220,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // === 主线上方最右：产出与交付（接在主线校验出口，并被 DebugKit 映射展示） ===
        {
          id: "G10_OUT", organic: true, dashed: true,
          title: "产出与交付（接主线出口）",
          subtitle: "系统性成品 / 原地服务 /live/ / 回执与 2FA 封存",
          x: 1480, y: 36, w: 300, h: 220,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // === 主线正下方：专属文件目录（承接主线槽位读写与快照） ===
        {
          id: "G10_DIR", organic: true, dashed: true,
          title: "专属文件目录（承接主线槽位读写、知识沉淀与版本快照）",
          subtitle: "工作目录 /work · 临时目录 /tmp · 知识目录 /kb · 显式外部挂载",
          x: 40, y: 584, w: 1216, h: 126,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // === 主线右下：万物皆 AIP 生态分化（挂接在自主进化末端） ===
        {
          id: "G10_ECO", organic: true, dashed: true,
          title: "万物皆 AIP 生态分化（挂进化末端）",
          subtitle: "母体向下分化特化 AIP ↔ 生产向上去分化反哺母体",
          x: 1300, y: 584, w: 480, h: 126,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // === 最底托底：OfficeOS 系统底座 ===
        {
          id: "G10_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底座（纯底层物理托底 · 签发身份 / 沙箱锁目录 / 多机调度回收 / 模型与网络）",
          subtitle: "系统不含业务，只为上方整条 AIP 主线与目录提供确定性物理托底",
          x: 40, y: 760, w: 1740, h: 112,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // ======================== ★ 中央核心主线 6 大节点（从左到右一气呵成！） ========================
        {
          id: "M_1", group: "G10_MAINLINE", shape: "pill",
          x: 68, y: 374, w: 236, h: 86,
          title: "① 生命周期与基底定型\n（注册 / 细分基底 / 权限边界）",
          desc: "注册→安装→运行/休眠→升版→回滚→注销；按系统性产出与细分品类确定骨架基底",
          accent: "#d97706"
        },
        {
          id: "M_2", group: "G10_MAINLINE", shape: "pill",
          x: 344, y: 374, w: 256, h: 86,
          title: "② 程序骨架主干 & 标准槽位\n（粗糙轨道 / 目录槽 / 拓扑形态）",
          desc: "只定状态轨道、目录槽位与拓扑形态（单线/并发/嵌套/对抗），为上方智能体留出松耦合插槽",
          accent: "#15803d", highlight: true
        },
        {
          id: "M_3", group: "G10_MAINLINE", shape: "pill",
          x: 640, y: 374, w: 248, h: 86,
          title: "③ 槽位运行与信息传播\n（原件指针 / 摘要 / 局部去噪）",
          desc: "智能体在槽位内循环降噪；节点间只传原件指针、高密度摘要与结构化回执，防长链失真",
          accent: "#16a34a"
        },
        {
          id: "M_4", group: "G10_MAINLINE", shape: "hex",
          x: 928, y: 372, w: 212, h: 90,
          title: "④ 确定性校验\n& 超时熔断",
          desc: "不合格打回槽位重跑；卡死超时回收；合格放行送右上方产出交付",
          accent: "#047857"
        },
        {
          id: "M_5", group: "G10_MAINLINE", shape: "ellipse",
          x: 1180, y: 364, w: 268, h: 106,
          title: "⑤ DebugKit 主干中枢\n（实时映射 · 显示 · 结构约束）",
          desc: "直接咬死主干：①把主干槽位与挂接关系实时映射成事实源；②向人显示运行态与产物；③作为硬约束校验任何结构变更（三层可追溯、无孤岛）",
          accent: "#059669", highlight: true
        },
        {
          id: "M_6", group: "G10_MAINLINE", shape: "ellipse",
          x: 1488, y: 364, w: 264, h: 106,
          title: "⑥ 自主进化引擎\n（留快照 · 过约束 · 改写槽位）",
          desc: "吃进运行记录、人类偏好与跨节点经验 → 留旧快照 → 必须通过 DebugKit 约束（扩权送自然人批）→ 回写修改主干槽位、智能体指令与知识目录",
          accent: "#7c3aed", highlight: true
        },

        // ======================== 主线上方挂件 ========================
        // 外部入口与身份
        { id: "X_HUM", group: "G10_EXT", shape: "ellipse", x: 64,  y: 78,  w: 184, h: 72, title: "自然人\n（目标/纠偏/扩权批）", desc: "拥有账号与权限源头，只做高杠杆拍板与纠偏", accent: "#2563eb" },
        { id: "X_ID",  group: "G10_EXT", shape: "pill",    x: 262, y: 82,  w: 172, h: 64, title: "AIP 唯一身份\n（权限天花板）", desc: "1 主身份跨端跨机不变，向下派生只减不增的子权", accent: "#d97706", highlight: true },
        { id: "X_UI",  group: "G10_EXT", shape: "pill",    x: 64,  y: 170, w: 184, h: 62, title: "只读展示面 & 待办", desc: "看 DebugKit 实时图、成品、协助卡（可选）", accent: "#0284c7" },
        { id: "X_TRG", group: "G10_EXT", shape: "pill",    x: 262, y: 170, w: 172, h: 62, title: "跨 AIP / 事件触发", desc: "支持无前端纯后台服务与多 AIP 协同", accent: "#0891b2" },

        // 智能体群方法论（插接于主线 ②③ 槽位！）
        { id: "A_1", group: "G10_AGENT", shape: "pill", x: 524, y: 78,  w: 264, h: 66, title: "① 单 Agent 结构 & 子权衰减", desc: "指令/技能 + 外置状态锚点 + 推理循环 + 短期子权只减不增", accent: "#be185d" },
        { id: "A_2", group: "G10_AGENT", shape: "pill", x: 808, y: 78,  w: 264, h: 66, title: "② 按主干槽位松耦合挂载", desc: "可单点、多路并发或局部嵌套内循环，绝不写死固定角色", accent: "#db2777" },
        { id: "A_3", group: "G10_AGENT", shape: "pill", x: 524, y: 168, w: 264, h: 66, title: "③ 走向定模型 × 异构制衡", desc: "按任务走向动态配强推理/低倍率模型，异构交叉去盲区", accent: "#e11d48" },
        { id: "A_4", group: "G10_AGENT", shape: "pill", x: 808, y: 168, w: 264, h: 66, title: "④ 98–99% 正向冲刷 + 1–2% 反例", desc: "每轮内循环靠正向正例归束，仅对顽固漂移做克制反例排除", accent: "#9d174d" },

        // 外部 Agent 执行器（纯算力壳，只接智能体群！）
        { id: "R_1", group: "G10_RUN", shape: "pill", x: 1164, y: 78,  w: 252, h: 66, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/Py）", desc: "临时装载 Agent 运行，结束即销毁不留状态", accent: "#1d4ed8" },
        { id: "R_2", group: "G10_RUN", shape: "pill", x: 1164, y: 168, w: 252, h: 66, title: "IDE / 网页端执行器\n（Antigravity/Gemini/GPT）", desc: "换端换壳不换 Agent 身份与状态", accent: "#0284c7" },

        // 产出与交付（接在主线 ④ 出口）
        { id: "P_1", group: "G10_OUT", shape: "pill", x: 1504, y: 78,  w: 252, h: 66, title: "系统性成品 & 原地服务 /live/", desc: "完整成品 + 节点原地活体服务端口穿透", accent: "#047857" },
        { id: "P_2", group: "G10_OUT", shape: "pill", x: 1504, y: 168, w: 252, h: 66, title: "证据回执链 & 私有封存(2FA)", desc: "三元组原件定位与卖标不泄本分级保护", accent: "#0f766e" },

        // ======================== 主线下方托底 ========================
        // 专属文件目录
        { id: "D_1", group: "G10_DIR", shape: "pill", x: 68,  y: 626, w: 264, h: 62, title: "工作目录 /work（主干槽位落盘）", desc: "存放任务输入、槽位中间态与成品", accent: "#0f766e" },
        { id: "D_2", group: "G10_DIR", shape: "pill", x: 364, y: 626, w: 264, h: 62, title: "临时目录 /tmp（运行缓存）", desc: "一次性缓存，任务结束自动清理", accent: "#b45309" },
        { id: "D_3", group: "G10_DIR", shape: "pill", x: 660, y: 626, w: 264, h: 62, title: "知识目录 /kb（经验/正例/快照）", desc: "四档流向经验、正例与进化回滚快照", accent: "#6d28d9" },
        { id: "D_4", group: "G10_DIR", shape: "pill", x: 956, y: 626, w: 274, h: 62, title: "显式外部挂载（只读/可写素材）", desc: "按声明挂载的外部基础包或自有素材库", accent: "#0891b2" },

        // 万物皆 AIP 生态分化
        { id: "E_MAT",  group: "G10_ECO", shape: "pill", x: 1326, y: 626, w: 204, h: 62, title: "母体 AIP（向下分化）", desc: "0.01x 并行基底搜索，向下分化特化 AIP", accent: "#065f46" },
        { id: "E_PROD", group: "G10_ECO", shape: "pill", x: 1554, y: 626, w: 202, h: 62, title: "生产 AIP（向上去分化）", desc: "实战通用模块向上抽离反哺母体，自己能写自己", accent: "#15803d" },

        // OfficeOS 系统底座
        { id: "OS_1", group: "G10_OS", shape: "pill", x: 68,   y: 794, w: 392, h: 58, title: "OS 身份与权限内核（签发唯一身份 / 审计）", desc: "签发唯一身份、校验子权衰减与 1% 破防审计", accent: "#d97706" },
        { id: "OS_2", group: "G10_OS", shape: "pill", x: 496,  y: 794, w: 400, h: 58, title: "OS 文件系统沙箱（物理锁死专属目录归属）", desc: "通过受限分用户把上方 4 个目录物理隔离给本 AIP", accent: "#0f766e" },
        { id: "OS_3", group: "G10_OS", shape: "pill", x: 932,  y: 794, w: 400, h: 58, title: "OS 多机调度与超时回收（装载外部执行器）", desc: "负责心跳、超时回收与算力配额", accent: "#dc2626" },
        { id: "OS_4", group: "G10_OS", shape: "pill", x: 1368, y: 794, w: 388, h: 58, title: "OS 网络穿透、全网同步与模型算力路由", desc: "托底跨机同步、成果穿透与模型算力池", accent: "#0284c7" }
      ],

      edges: [
        // ======================== ★ 粗主线流（全图绝对脊梁！） ========================
        { id: "m-12", from: "M_1", to: "M_2", fromPort: "right", toPort: "left", curve: true, color: "#15803d", width: 3.6, label: "定主干" },
        { id: "m-23", from: "M_2", to: "M_3", fromPort: "right", toPort: "left", curve: true, color: "#16a34a", width: 3.6, label: "分槽位" },
        { id: "m-34", from: "M_3", to: "M_4", fromPort: "right", toPort: "left", curve: true, color: "#047857", width: 3.6, label: "交校验" },
        { id: "m-45", from: "M_4", to: "M_5", fromPort: "right", toPort: "left", curve: true, color: "#059669", width: 3.6, label: "实时映射" },
        { id: "m-56", from: "M_5", to: "M_6", fromPort: "right", toPort: "left", curve: true, bidirectional: true, color: "#7c3aed", width: 3.6, label: "约束门禁" },
        // 校验不合格打回主干槽位
        { id: "m-42", from: "M_4", to: "M_2", fromPort: "top", toPort: "top", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "不合格打回重跑", ctrl: [{ x: 980, y: 318 }, { x: 520, y: 318 }], labelPos: { x: 750, y: 332 } },
        // ★ 自主进化闭环主弧：经 DebugKit 约束回写修改主干槽位与基底！（核心闭环！）
        {
          id: "m-62", from: "M_6", to: "M_2", fromPort: "bottom", toPort: "bottom",
          curve: true, color: "#7c3aed", width: 3.2,
          label: "★ 自主进化在 DebugKit 约束下回写修改主干槽位、拓扑与基底（留旧快照可回滚）",
          ctrl: [{ x: 1520, y: 556 }, { x: 560, y: 556 }],
          labelPos: { x: 1040, y: 544 }
        },

        // ======================== 挂在主线上方的四大子系统 ========================
        // 入口与身份 -> 主线起点
        { id: "u-hm-1", from: "X_HUM", to: "M_1", fromPort: "bottom", toPort: "top", curve: true, color: "#2563eb", width: 2.2, label: "目标/纠偏" },
        { id: "u-tr-1", from: "X_TRG", to: "M_1", fromPort: "bottom", toPort: "top", curve: true, color: "#0891b2", label: "触发" },
        { id: "u-id-a", from: "X_ID",  to: "A_1", fromPort: "right",  toPort: "left",curve: true, dashed: true, color: "#d97706", width: 2.2, label: "派生子权" },
        // 智能体群 <-> 主线 ②③ 槽位（直接插接！）
        { id: "u-a-m2", from: "A_3",   to: "M_2", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "插接主干槽位" },
        { id: "u-a-m3", from: "A_4",   to: "M_3", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#db2777", width: 2.6, label: "正向冲刷运行" },
        // 智能体群 <-> 外部执行器（纯专供智能体！）
        { id: "u-a-r1", from: "A_2",   to: "R_1", fromPort: "right",  toPort: "left",curve: true, bidirectional: true, color: "#1d4ed8", width: 2.4, label: "装载驱动" },
        { id: "u-a-r2", from: "A_4",   to: "R_2", fromPort: "right",  toPort: "left",curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "换壳不留状态" },
        // 主线 ④ 校验合格 -> 产出与交付；主线 ⑤ DebugKit 实时显示 -> 展示面
        { id: "u-m4-p", from: "M_4",   to: "P_1", fromPort: "top",    toPort: "bottom", curve: true, color: "#047857", width: 2.6, label: "合格放行交付", ctrl: [{ x: 1120, y: 274 }, { x: 1560, y: 274 }], labelPos: { x: 1380, y: 280 } },
        { id: "u-p2-6", from: "P_2",   to: "M_6", fromPort: "bottom", toPort: "top",    curve: true, dashed: true, color: "#7c3aed", width: 2.2, label: "回执喂入进化" },
        { id: "u-5-ui", from: "M_5",   to: "X_UI",fromPort: "top",    toPort: "top",    curve: true, dashed: true, color: "#059669", width: 2.0, label: "DebugKit 实时视图投影给人类", ctrl: [{ x: 1220, y: -16 }, { x: 240, y: -16 }], labelPos: { x: 740, y: 4 } },
        // 扩权送自然人批准
        { id: "u-6-hm", from: "M_6",   to: "X_HUM",fromPort: "top",   toPort: "top",    curve: true, dashed: true, color: "#dc2626", width: 2.0, label: "扩权须自然人批准", ctrl: [{ x: 1620, y: -38 }, { x: 160, y: -38 }], labelPos: { x: 1160, y: -18 } },

        // ======================== 托在主线下方的目录、生态与底座 ========================
        // 主线槽位 <-> 专属文件目录
        { id: "b-m2-d1", from: "M_2", to: "D_1", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "槽位落盘" },
        { id: "b-m3-d2", from: "M_3", to: "D_2", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#b45309", label: "缓存" },
        { id: "b-m6-d3", from: "M_6", to: "D_3", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.2, label: "快照 / 知识写回", ctrl: [{ x: 1440, y: 568 }, { x: 860, y: 568 }] },
        // 自主进化 <-> 万物皆 AIP 生态分化
        { id: "b-m6-ec", from: "M_6", to: "E_MAT", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#059669", width: 2.2, label: "分化 ↔ 去分化" },
        { id: "b-ec-12", from: "E_MAT", to: "E_PROD", fromPort: "right", toPort: "left", curve: true, bidirectional: true, color: "#15803d", label: "" },

        // 最底部 OfficeOS 系统底座物理托起
        { id: "os-1-id", from: "OS_1", to: "X_ID", fromPort: "left",  toPort: "left",   curve: true, dashed: true, color: "#d97706", width: 2.0, label: "签发身份", ctrl: [{ x: -24, y: 740 }, { x: -24, y: 180 }], labelPos: { x: -4, y: 460 } },
        { id: "os-2-d",  from: "OS_2", to: "D_2",  fromPort: "top",   toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁目录" },
        { id: "os-3-r",  from: "OS_3", to: "R_2",  fromPort: "right", toPort: "right",  curve: true, dashed: true, color: "#dc2626", width: 2.0, label: "调度装载与超时回收", ctrl: [{ x: 1830, y: 740 }, { x: 1830, y: 240 }], labelPos: { x: 1824, y: 480 } }
      ]
    }
  },
  {
    version: "V11",
    label: "V11 · 永动主环版：AIP 永不停歇核心主环 + DebugKit 架顶施控 + 明确人机纠偏入口与产品出口 + 零交叠放射排布",
    meta: {
      title: "AIP（智件）永动主环架构图 · V11",
      subtitle: "AIP 启动即永不停歇（生产态 ⇄ 维护自进化态）· 中央永动主环为绝对中心 · DebugKit 架于主环之上施控 · 零长跨度乱线",
      updatedAt: "2026-12-29 12:14"
    },
    graph: {
      groups: [
        // === 正上方：DebugKit 控制中枢（不在主环上，架于主环之上对主环施加映射/显示/约束控制力！） ===
        {
          id: "G11_DK", organic: true, dashed: true,
          title: "DebugKit 控制中枢（架于主环之上 · 对主环施加实时映射、显示与结构约束）",
          subtitle: "不属于主环生产步骤，但牢牢控制主环结构完整性，防止自主进化碎片漂移",
          x: 472, y: 28, w: 720, h: 118,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // === 正中央绝对主角：AIP 永动核心主环（一旦启动永不停歇！） ===
        {
          id: "G11_RING", organic: true, dashed: false,
          title: "★ AIP 永动核心主环（启动即永不停歇：有排期→生产运转 / 无排期→维护与自进化态）",
          subtitle: "无程序终止或中断点 · 局部异常只重试/换路不中断主环 · 持续生产、持续升级产线",
          x: 452, y: 212, w: 760, h: 416,
          bg: "#0f172a", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // === 正左方：自然人纠偏入口 & 唯一身份（明确入口着落！） ===
        {
          id: "G11_IN", organic: true, dashed: true,
          title: "自然人纠偏入口 & 唯一身份",
          subtitle: "目标/排期 · 纠偏反馈 · 扩权批准 · 跨 AIP/事件触发 · 只读展示",
          x: 36, y: 212, w: 344, h: 416,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },

        // === 右上方：产品与服务出口（明确出口着落！） ===
        {
          id: "G11_OUT", organic: true, dashed: true,
          title: "产品与持续服务出口",
          subtitle: "系统性成品交付 · 原地活体服务 /live/ · 证据回执链 & 2FA 封存",
          x: 1284, y: 28, w: 468, h: 176,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // === 右中方：智能体群方法论（插接主环槽位运转！） ===
        {
          id: "G11_AGENT", organic: true, dashed: true,
          title: "智能体群方法论（插接主环槽位）",
          subtitle: "单 Agent 结构 · 松耦合挂载与局部嵌套 · 走向定模型×异构制衡 · 98–99% 正向冲刷",
          x: 1284, y: 244, w: 468, h: 204,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // === 右下方：外部 Agent 执行器（纯算力壳，只接智能体群！） ===
        {
          id: "G11_RUN", organic: true, dashed: true,
          title: "外部 Agent 执行器（专供智能体）",
          subtitle: "CLI/脚本 + IDE/网页端 · 临时装载驱动，换壳不留状态",
          x: 1284, y: 486, w: 468, h: 142,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // === 正下方：专属文件目录 & 母体分化（直接托住主环底盘） ===
        {
          id: "G11_DIR", organic: true, dashed: true,
          title: "专属文件目录（/work · /tmp · /kb · 外部挂载）& 万物皆 AIP 生态分化",
          subtitle: "承接主环槽位读写、知识正例与版本快照 · 母体向下分化 ↔ 生产向上去分化",
          x: 36, y: 688, w: 1716, h: 112,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // === 最底层：OfficeOS 系统底座 ===
        {
          id: "G11_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底座（纯底层物理托底 · 身份内核 / OS 文件沙箱 / 调度与配额 / 网络与模型路由）",
          subtitle: "系统不含业务，只为上方永动 AIP 主环与目录提供确定性物理托底",
          x: 36, y: 842, w: 1716, h: 106,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // === 正上方：DebugKit 控制中枢 3 大控制力 ===
        { id: "K11_MAP",  group: "G11_DK", shape: "pill", x: 496, y: 72, w: 208, h: 56, title: "① 实时主干映射", desc: "自动索引主环槽位、挂接智能体与运行态为唯一事实源", accent: "#059669" },
        { id: "K11_VIEW", group: "G11_DK", shape: "pill", x: 728, y: 72, w: 208, h: 56, title: "② 实时状态显示", desc: "向自然人投影可钻取的主环实况与各槽位真产物", accent: "#0f766e" },
        { id: "K11_GATE", group: "G11_DK", shape: "hex",  x: 960, y: 70, w: 208, h: 60, title: "③ 进化结构约束", desc: "硬校验自主进化对槽位与骨架的改写（三层可追溯、无孤岛）", accent: "#10b981", highlight: true },

        // === ★ 中央永动核心主环（4 站顺时针大环，永不停歇！） ===
        {
          id: "R11_1", group: "G11_RING", shape: "ellipse",
          x: 484, y: 374, w: 218, h: 96,
          title: "① 态切换与需求承接\n（生产态 ⇄ 维护态）",
          desc: "有排期进入生产运转；无排期/停产自动切入维护与自优化态，程序永不停止",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "R11_2", group: "G11_RING", shape: "pill",
          x: 706, y: 256, w: 256, h: 86,
          title: "② 程序骨架主干 & 标准槽位\n（细分基底 / 粗糙轨道 / 拓扑）",
          desc: "按领域本质与细分品类定基底、建槽位、选拓扑（单线/并发/嵌套/对抗），宽进严核心",
          accent: "#15803d", highlight: true
        },
        {
          id: "R11_3", group: "G11_RING", shape: "ellipse",
          x: 962, y: 374, w: 222, h: 96,
          title: "③ 槽位运转与质量收口\n（局部重跑 · 不中断主环）",
          desc: "智能体群插接槽位正向冲刷降噪；局部异常自动重试/换路；合格成果从右端出站交付",
          accent: "#16a34a", highlight: true
        },
        {
          id: "R11_4", group: "G11_RING", shape: "ellipse",
          x: 698, y: 504, w: 272, h: 96,
          title: "④ 自主进化与产线升级\n（留快照 · 过约束 · 改槽位）",
          desc: "汇总运行回执、跨节点经验与自然人纠偏 → 留快照 → 过 DebugKit 约束 → 持续升级主干槽位、智能体与知识",
          accent: "#7c3aed", highlight: true
        },

        // === 正左方：自然人纠偏入口 & 身份 ===
        { id: "I11_HUM", group: "G11_IN", shape: "ellipse", x: 64, y: 258, w: 288, h: 72, title: "自然人（目标 / 纠偏 / 扩权批准）", desc: "下达排期目标、随时纠偏、并对扩权作最终批准", accent: "#2563eb" },
        { id: "I11_UI",  group: "G11_IN", shape: "pill",    x: 64, y: 348, w: 288, h: 56, title: "只读展示面 & 双向待办（可选）", desc: "接收 DebugKit 实时投影、成品与稀缺协助卡", accent: "#0284c7" },
        { id: "I11_TRG", group: "G11_IN", shape: "pill",    x: 64, y: 422, w: 288, h: 56, title: "跨 AIP 协作 / 定时与事件触发", desc: "支持无前端纯后台永动运行与多 AIP 联动", accent: "#0891b2" },
        { id: "I11_ID",  group: "G11_IN", shape: "pill",    x: 64, y: 498, w: 288, h: 62, title: "AIP 唯一身份（权限天花板 / 派生子权）", desc: "1 主身份跨端跨机不变；向下派生只减不增的子权", accent: "#d97706", highlight: true },
        { id: "I11_LF",  group: "G11_IN", shape: "pill",    x: 64, y: 574, w: 288, h: 40, title: "长期演进态：安装 → 永动运行 ⇄ 维护升级/回滚", desc: "留旧快照随时一键回退，持续演化不中断", accent: "#ea580c" },

        // === 右上方：产品与持续服务出口 ===
        { id: "O11_1", group: "G11_OUT", shape: "pill", x: 1310, y: 70,  w: 204, h: 52, title: "系统性成品交付", desc: "完整可体验成品 + 三元组定位", accent: "#047857" },
        { id: "O11_2", group: "G11_OUT", shape: "pill", x: 1526, y: 70,  w: 204, h: 52, title: "原地活体服务 /live/", desc: "大件与活体服务原地驻留穿透", accent: "#059669" },
        { id: "O11_3", group: "G11_OUT", shape: "pill", x: 1310, y: 136, w: 420, h: 52, title: "证据回执链 & 私有封存（2FA 分级保护）", desc: "回执直接回流主环进化；核心方法论严守卖标不泄本", accent: "#0f766e" },

        // === 右中方：智能体群方法论 ===
        { id: "A11_1", group: "G11_AGENT", shape: "pill", x: 1310, y: 288, w: 204, h: 62, title: "单 Agent 结构 & 子权", desc: "指令/状态锚点/循环/权限子集", accent: "#be185d" },
        { id: "A11_2", group: "G11_AGENT", shape: "pill", x: 1526, y: 288, w: 204, h: 62, title: "槽位松耦合挂载", desc: "单点/并发/局部嵌套内循环", accent: "#db2777" },
        { id: "A11_3", group: "G11_AGENT", shape: "pill", x: 1310, y: 368, w: 204, h: 62, title: "走向定模型×异构制衡", desc: "动态配强推理/低倍率模型", accent: "#e11d48" },
        { id: "A11_4", group: "G11_AGENT", shape: "pill", x: 1526, y: 368, w: 204, h: 62, title: "98–99% 正向冲刷", desc: "正例归束 + 1–2% 精准反例", accent: "#9d174d" },

        // === 右下方：外部 Agent 执行器（纯粹专供智能体！） ===
        { id: "U11_1", group: "G11_RUN", shape: "pill", x: 1310, y: 534, w: 204, h: 72, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/Py）", desc: "临时装载 Agent 运行，结束销毁", accent: "#1d4ed8" },
        { id: "U11_2", group: "G11_RUN", shape: "pill", x: 1526, y: 534, w: 204, h: 72, title: "IDE / 网页端执行器\n（Antigravity/Gemini/GPT）", desc: "换壳换端不换身份与状态", accent: "#0284c7" },

        // === 正下方：专属文件目录 + 万物皆 AIP 分化 ===
        { id: "D11_1", group: "G11_DIR", shape: "pill", x: 64,   y: 728, w: 268, h: 54, title: "工作目录 /work（主干槽位落盘）", desc: "输入、中间态与成品", accent: "#0f766e" },
        { id: "D11_2", group: "G11_DIR", shape: "pill", x: 356,  y: 728, w: 248, h: 54, title: "临时目录 /tmp（缓存清理）", desc: "一次性运行缓存", accent: "#b45309" },
        { id: "D11_3", group: "G11_DIR", shape: "pill", x: 628,  y: 728, w: 288, h: 54, title: "知识目录 /kb（经验/正例/快照）", desc: "四档流向沉淀与回滚快照", accent: "#6d28d9" },
        { id: "D11_4", group: "G11_DIR", shape: "pill", x: 940,  y: 728, w: 268, h: 54, title: "显式外部挂载（只读/可写）", desc: "声明式外部基础包或素材库", accent: "#0891b2" },
        { id: "D11_E", group: "G11_DIR", shape: "pill", x: 1232, y: 728, w: 496, h: 54, title: "万物皆 AIP：母体向下分化特化 AIP ↔ 生产向上去分化反哺母体", desc: "自己能写自己，持续演化生态", accent: "#059669" },

        // === 最底层：OfficeOS 系统底座 ===
        { id: "S11_1", group: "G11_OS", shape: "pill", x: 64,   y: 878, w: 388, h: 54, title: "OS 身份与权限内核（签发唯一身份 / 审计）", desc: "唯一身份签发与 1% 破防审计", accent: "#d97706" },
        { id: "S11_2", group: "G11_OS", shape: "pill", x: 484,  y: 878, w: 396, h: 54, title: "OS 文件系统沙箱（物理锁死专属目录归属）", desc: "通过受限分用户隔离全部专属目录", accent: "#0f766e" },
        { id: "S11_3", group: "G11_OS", shape: "pill", x: 912,  y: 878, w: 396, h: 54, title: "OS 多机调度与算力配额（装载外部执行器）", desc: "心跳巡检、局部异常回收与资源配额", accent: "#dc2626" },
        { id: "S11_4", group: "G11_OS", shape: "pill", x: 1340, y: 878, w: 388, h: 54, title: "OS 网络穿透、全网同步与模型算力路由", desc: "跨机四档同步、/live/ 穿透与模型池", accent: "#0284c7" }
      ],

      edges: [
        // ======================== ★ 中央永动核心主环（4 条顺时针粗曲线，肉眼一眼看穿永动！） ========================
        { id: "r11-12", from: "R11_1", to: "R11_2", fromPort: "top",    toPort: "left",   curve: true, color: "#15803d", width: 4.0, label: "入轨定槽" },
        { id: "r11-23", from: "R11_2", to: "R11_3", fromPort: "right",  toPort: "top",    curve: true, color: "#16a34a", width: 4.0, label: "槽位运转" },
        { id: "r11-34", from: "R11_3", to: "R11_4", fromPort: "bottom", toPort: "right",  curve: true, color: "#7c3aed", width: 4.0, label: "运行回流" },
        { id: "r11-41", from: "R11_4", to: "R11_1", fromPort: "left",   toPort: "bottom", curve: true, color: "#38bdf8", width: 4.0, label: "升级续跑（永不停歇）" },
        // 环内短闭环：自主进化直接改写上方程序骨架槽位
        { id: "r11-42", from: "R11_4", to: "R11_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#a855f7", width: 2.6, label: "改写主干槽位与基底" },

        // ======================== DebugKit 架在主环正上方施控（3 条短直控线！） ========================
        { id: "k11-map",  from: "R11_2",    to: "K11_MAP",  fromPort: "top",    toPort: "bottom", curve: true, color: "#059669", width: 2.4, label: "实时映射" },
        { id: "k11-view", from: "K11_VIEW", to: "I11_UI",   fromPort: "left",   toPort: "top",    curve: true, dashed: true, color: "#0f766e", width: 2.2, label: "实时投影显示", ctrl: [{ x: 340, y: 98 }, { x: 208, y: 170 }] },
        { id: "k11-gate", from: "K11_GATE", to: "R11_4",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#10b981", width: 2.6, label: "结构约束门禁", ctrl: [{ x: 1064, y: 200 }, { x: 896, y: 420 }], labelPos: { x: 966, y: 196 } },

        // ======================== 左侧：自然人纠偏入口 & 身份（明确着落到主环！） ========================
        { id: "i11-h-1",  from: "I11_HUM", to: "R11_1", fromPort: "right", toPort: "left",   curve: true, color: "#2563eb", width: 2.6, label: "目标 / 排期" },
        { id: "i11-t-1",  from: "I11_TRG", to: "R11_1", fromPort: "right", toPort: "left",   curve: true, color: "#0891b2", width: 2.0, label: "事件触发" },
        { id: "i11-h-4",  from: "I11_HUM", to: "R11_4", fromPort: "left",  toPort: "left",   curve: true, bidirectional: true, dashed: true, color: "#dc2626", width: 2.4, label: "自然人纠偏 & 扩权批准", ctrl: [{ x: -18, y: 380 }, { x: 120, y: 660 }], labelPos: { x: 24, y: 650 } },
        { id: "i11-id-1", from: "I11_ID",  to: "R11_1", fromPort: "right", toPort: "bottom", curve: true, dashed: true, color: "#d97706", width: 2.0, label: "权限天花板" },

        // ======================== 右侧：产品出口 + 智能体群 + 外部执行器（短线零交叠！） ========================
        { id: "o11-out",  from: "R11_3", to: "O11_1", fromPort: "right",  toPort: "left",   curve: true, color: "#047857", width: 2.8, label: "合格出站交付", ctrl: [{ x: 1244, y: 340 }, { x: 1244, y: 120 }], labelPos: { x: 1244, y: 192 } },
        { id: "o11-fb",   from: "O11_3", to: "R11_4", fromPort: "bottom", toPort: "right",  curve: true, dashed: true, color: "#7c3aed", width: 2.0, label: "回执反馈", ctrl: [{ x: 1252, y: 224 }, { x: 1252, y: 560 }], labelPos: { x: 1248, y: 500 } },
        { id: "a11-plug", from: "R11_3", to: "A11_1", fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "插接槽位运转" },
        { id: "a11-run",  from: "A11_3", to: "U11_1", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动(换壳不留状态)" },

        // ======================== 下方：专属目录 & 底座托起（垂直短线，零乱交叉！） ========================
        { id: "d11-1",   from: "R11_1", to: "D11_1", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "槽位读写" },
        { id: "d11-3",   from: "R11_4", to: "D11_3", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.4, label: "知识与快照" },
        { id: "d11-eco", from: "R11_4", to: "D11_E", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, dashed: true, color: "#059669", width: 2.2, label: "分化↔去分化" },
        { id: "s11-fs",  from: "S11_2", to: "D11_3", fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁目录" },
        { id: "s11-sch", from: "S11_3", to: "U11_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "调度装载与配额", ctrl: [{ x: 1110, y: 820 }, { x: 1776, y: 820 }] }
      ]
    }
  },
  {
    version: "V12",
    label: "V12 · 普适出入口版：不绑死自然人（抽离纯净程序入口/出口）+ 剥离身份与入口交叠",
    meta: {
      title: "AIP（智件）永动主环架构图 · V12（普适出入口版）",
      subtitle: "AIP 不限制是否给人用：左=纯净程序入口(调用方不限)，右=纯净程序出口(消费方不限)，身份归位底座边界彻底消交叠",
      updatedAt: "2026-12-29 12:18"
    },
    graph: {
      groups: [
        // 正上方：DebugKit 控制中枢（架于主环之上施控）
        {
          id: "G12_DK", organic: true, dashed: true,
          title: "DebugKit 控制中枢（架于主环之上 · 实时映射 / 状态显示 / 进化结构约束）",
          subtitle: "不在主环生产步骤上，但牢牢控制主环槽位与结构自洽",
          x: 472, y: 28, w: 720, h: 118,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 正中央绝对主角：AIP 永动核心主环
        {
          id: "G12_RING", organic: true, dashed: false,
          title: "★ AIP 永动核心主环（启动即永不停歇：生产态 ⇄ 维护与自进化态）",
          subtitle: "无终止中断点 · 局部异常仅重试/换路 · 持续运转并持续升级产线本身",
          x: 452, y: 212, w: 760, h: 416,
          bg: "#0f172a", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 正左方：纯净程序入口（不限制调用方：可为人、其他 AIP、定时或外部事件！）
        {
          id: "G12_IN", organic: true, dashed: true,
          title: "程序入口（调用方不限：人 / 其他 AIP / 事件 / 定时）",
          subtitle: "不预设是否给人用，按具体 AIP 自由设计入口形态 · 彻底与身份剥离",
          x: 36, y: 212, w: 344, h: 416,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },

        // 右上方：纯净程序出口（消费方不限：人 / 其他 AIP / 外部系统！）
        {
          id: "G12_OUT", organic: true, dashed: true,
          title: "程序出口（消费方不限：人 / 其他 AIP / 外部系统）",
          subtitle: "产品交付 · 持续服务接口 · 运行回执与分级可见保护",
          x: 1284, y: 28, w: 468, h: 176,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 右中方：智能体群方法论
        {
          id: "G12_AGENT", organic: true, dashed: true,
          title: "智能体群方法论（插接主环槽位）",
          subtitle: "单 Agent 结构 · 松耦合挂载与局部嵌套 · 走向定模型×异构制衡 · 98–99% 正向冲刷",
          x: 1284, y: 244, w: 468, h: 204,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 右下方：外部 Agent 执行器（纯算力壳，专供智能体！）
        {
          id: "G12_RUN", organic: true, dashed: true,
          title: "外部 Agent 执行器（专供智能体装载）",
          subtitle: "CLI/脚本 + IDE/网页端 · 临时装载驱动，换壳不留状态",
          x: 1284, y: 486, w: 468, h: 142,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 正下方：身份边界 × 专属文件目录 × 万物皆 AIP 分化（身份彻底归位底座边界，零交叠！）
        {
          id: "G12_DIR", organic: true, dashed: true,
          title: "AIP 唯一身份（权限天花板）× 专属文件目录 × 万物皆 AIP 生态分化",
          subtitle: "唯一身份锁死专属目录归属并向下派生子权 · 母体向下分化 ↔ 生产向上去分化",
          x: 36, y: 688, w: 1716, h: 112,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // 最底层：OfficeOS 系统底座
        {
          id: "G12_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底座（纯底层物理托底 · 身份内核 / OS 文件沙箱 / 多机调度 / 网络与模型路由）",
          subtitle: "系统不含业务，只为上方永动 AIP 主环、身份与专属目录提供确定性物理托底",
          x: 36, y: 842, w: 1716, h: 106,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 正上方：DebugKit 3 大控制力
        { id: "K12_MAP",  group: "G12_DK", shape: "pill", x: 496, y: 72, w: 208, h: 56, title: "① 实时主干映射", desc: "自动索引主环槽位、挂接智能体与运行态为唯一事实源", accent: "#059669" },
        { id: "K12_VIEW", group: "G12_DK", shape: "pill", x: 728, y: 72, w: 208, h: 56, title: "② 运行态投影输出", desc: "向外部观测面投影可钻取的主环实况与各槽位产物", accent: "#0f766e" },
        { id: "K12_GATE", group: "G12_DK", shape: "hex",  x: 960, y: 70, w: 208, h: 60, title: "③ 进化结构约束", desc: "硬校验自主进化对槽位与骨架的改写（三层可追溯、无孤岛）", accent: "#10b981", highlight: true },

        // ★ 中央永动核心主环（4 站顺时针大环）
        {
          id: "R12_1", group: "G12_RING", shape: "ellipse",
          x: 484, y: 374, w: 218, h: 96,
          title: "① 态切换与输入承接\n（生产态 ⇄ 维护态）",
          desc: "有任务/排期进入生产运转；无排期自动切入维护与自进化态，永不停止",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "R12_2", group: "G12_RING", shape: "pill",
          x: 706, y: 256, w: 256, h: 86,
          title: "② 程序骨架主干 & 标准槽位\n（细分基底 / 粗糙轨道 / 拓扑）",
          desc: "按领域本质与细分品类定基底、建槽位、选拓扑（单线/并发/嵌套/对抗），宽进严核心",
          accent: "#15803d", highlight: true
        },
        {
          id: "R12_3", group: "G12_RING", shape: "ellipse",
          x: 962, y: 374, w: 222, h: 96,
          title: "③ 槽位运转与质量收口\n（局部重跑 · 不中断主环）",
          desc: "智能体群插接槽位正向冲刷降噪；局部异常重试/换路；合格成果从右端出口输出",
          accent: "#16a34a", highlight: true
        },
        {
          id: "R12_4", group: "G12_RING", shape: "ellipse",
          x: 698, y: 504, w: 272, h: 96,
          title: "④ 自主进化与产线升级\n（留快照 · 过约束 · 改槽位）",
          desc: "汇总运行回执、跨节点经验与外部反馈 → 留旧快照 → 过 DebugKit 约束 → 持续升级主干槽位、智能体与知识",
          accent: "#7c3aed", highlight: true
        },

        // 正左方：纯净程序入口（不绑人、不混身份！）
        { id: "I12_REQ",  group: "G12_IN", shape: "pill", x: 64, y: 270, w: 288, h: 74, title: "① 任务与触发入口\n（外部请求 / 排期 / 事件 / 定时）", desc: "调用方不限（可以是人、其他 AIP、定时调度或外部事件流）", accent: "#2563eb" },
        { id: "I12_FB",   group: "G12_IN", shape: "pill", x: 64, y: 372, w: 288, h: 74, title: "② 反馈与纠偏入口\n（外部纠偏 / 评测信号 / 状态查询）", desc: "接收来自人、下游 AIP 或客观测试的纠偏与偏好信号（可按需配展示面）", accent: "#0284c7" },
        { id: "I12_AUTH", group: "G12_IN", shape: "hex",  x: 64, y: 474, w: 288, h: 74, title: "③ 扩权与越界审批入口\n（仅触及权限上限时触发）", desc: "常规运行与非扩权进化全自动；仅当需扩大权限/目录范围时向授权主体请求批准", accent: "#dc2626" },
        { id: "I12_OPT",  group: "G12_IN", shape: "pill", x: 64, y: 566, w: 288, h: 42, title: "入口形态自由选配：可带人机界面，也可纯无头运行", desc: "不限制任何开发者的交互设计", accent: "#0891b2" },

        // 右上方：纯净程序出口
        { id: "O12_1", group: "G12_OUT", shape: "pill", x: 1310, y: 70,  w: 204, h: 52, title: "产品交付出口", desc: "向人、下游 AIP 或外部系统交付成品", accent: "#047857" },
        { id: "O12_2", group: "G12_OUT", shape: "pill", x: 1526, y: 70,  w: 204, h: 52, title: "持续服务与状态接口", desc: "原地服务 /live/、API 或事件流输出", accent: "#059669" },
        { id: "O12_3", group: "G12_OUT", shape: "pill", x: 1310, y: 136, w: 420, h: 52, title: "运行回执链 & 分级可见保护（含私有封存）", desc: "客观回执直接喂入主环进化；按分级策略保护核心方法论", accent: "#0f766e" },

        // 右中方：智能体群方法论
        { id: "A12_1", group: "G12_AGENT", shape: "pill", x: 1310, y: 288, w: 204, h: 62, title: "单 Agent 结构 & 子权", desc: "指令/状态锚点/循环/权限子集", accent: "#be185d" },
        { id: "A12_2", group: "G12_AGENT", shape: "pill", x: 1526, y: 288, w: 204, h: 62, title: "槽位松耦合挂载", desc: "单点/并发/局部嵌套内循环", accent: "#db2777" },
        { id: "A12_3", group: "G12_AGENT", shape: "pill", x: 1310, y: 368, w: 204, h: 62, title: "走向定模型×异构制衡", desc: "动态配强推理/低倍率模型", accent: "#e11d48" },
        { id: "A12_4", group: "G12_AGENT", shape: "pill", x: 1526, y: 368, w: 204, h: 62, title: "98–99% 正向冲刷", desc: "正例归束 + 1–2% 精准反例", accent: "#9d174d" },

        // 右下方：外部 Agent 执行器
        { id: "U12_1", group: "G12_RUN", shape: "pill", x: 1310, y: 534, w: 204, h: 72, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/Py）", desc: "临时装载 Agent 运行，结束销毁", accent: "#1d4ed8" },
        { id: "U12_2", group: "G12_RUN", shape: "pill", x: 1526, y: 534, w: 204, h: 72, title: "IDE / 网页端执行器\n（Antigravity/Gemini/GPT）", desc: "换壳换端不换身份与状态", accent: "#0284c7" },

        // 正下方：AIP 唯一身份（彻底归位！）+ 专属文件目录 + 万物皆 AIP 分化
        { id: "D12_ID", group: "G12_DIR", shape: "ellipse", x: 64,   y: 722, w: 268, h: 64, title: "AIP 唯一身份\n（权限天花板 · 派生子权）", desc: "由底层 OS 签发，锁死右侧全部专属目录，向下派生只减不增的子权", accent: "#d97706", highlight: true },
        { id: "D12_1",  group: "G12_DIR", shape: "pill",    x: 356,  y: 728, w: 224, h: 54, title: "工作目录 /work", desc: "主干槽位落盘、输入与成品", accent: "#0f766e" },
        { id: "D12_2",  group: "G12_DIR", shape: "pill",    x: 604,  y: 728, w: 204, h: 54, title: "临时目录 /tmp", desc: "一次性缓存，用完清理", accent: "#b45309" },
        { id: "D12_3",  group: "G12_DIR", shape: "pill",    x: 832,  y: 728, w: 248, h: 54, title: "知识目录 /kb（经验/快照）", desc: "正例沉淀与进化回滚快照", accent: "#6d28d9" },
        { id: "D12_4",  group: "G12_DIR", shape: "pill",    x: 1104, y: 728, w: 220, h: 54, title: "显式外部挂载", desc: "声明只读或自有可写素材", accent: "#0891b2" },
        { id: "D12_E",  group: "G12_DIR", shape: "pill",    x: 1348, y: 728, w: 380, h: 54, title: "万物皆 AIP：母体分化 ↔ 生产去分化", desc: "自己能写自己，持续演化生态", accent: "#059669" },

        // 最底层：OfficeOS 系统底座
        { id: "S12_1", group: "G12_OS", shape: "pill", x: 64,   y: 878, w: 388, h: 54, title: "OS 身份与权限内核（签发唯一身份 / 审计）", desc: "唯一身份签发与 1% 破防审计", accent: "#d97706" },
        { id: "S12_2", group: "G12_OS", shape: "pill", x: 484,  y: 878, w: 396, h: 54, title: "OS 文件系统沙箱（物理锁死专属目录归属）", desc: "通过受限分用户隔离全部专属目录", accent: "#0f766e" },
        { id: "S12_3", group: "G12_OS", shape: "pill", x: 912,  y: 878, w: 396, h: 54, title: "OS 多机调度与算力配额（装载外部执行器）", desc: "心跳巡检、局部异常回收与资源配额", accent: "#dc2626" },
        { id: "S12_4", group: "G12_OS", shape: "pill", x: 1340, y: 878, w: 388, h: 54, title: "OS 网络穿透、全网同步与模型算力路由", desc: "跨机四档同步、/live/ 穿透与模型池", accent: "#0284c7" }
      ],

      edges: [
        // ★ 中央永动核心主环
        { id: "r12-12", from: "R12_1", to: "R12_2", fromPort: "top",    toPort: "left",   curve: true, color: "#15803d", width: 4.0, label: "入轨定槽" },
        { id: "r12-23", from: "R12_2", to: "R12_3", fromPort: "right",  toPort: "top",    curve: true, color: "#16a34a", width: 4.0, label: "槽位运转" },
        { id: "r12-34", from: "R12_3", to: "R12_4", fromPort: "bottom", toPort: "right",  curve: true, color: "#7c3aed", width: 4.0, label: "运行回流" },
        { id: "r12-41", from: "R12_4", to: "R12_1", fromPort: "left",   toPort: "bottom", curve: true, color: "#38bdf8", width: 4.0, label: "升级续跑（永不停歇）" },
        { id: "r12-42", from: "R12_4", to: "R12_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#a855f7", width: 2.6, label: "改写主干槽位与基底" },

        // DebugKit 架顶施控
        { id: "k12-map",  from: "R12_2",    to: "K12_MAP",  fromPort: "top",    toPort: "bottom", curve: true, color: "#059669", width: 2.4, label: "实时映射" },
        { id: "k12-view", from: "K12_VIEW", to: "O12_2",    fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#0f766e", width: 2.0, label: "观测投影" },
        { id: "k12-gate", from: "K12_GATE", to: "R12_4",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#10b981", width: 2.6, label: "结构约束门禁", ctrl: [{ x: 1064, y: 200 }, { x: 896, y: 420 }], labelPos: { x: 966, y: 196 } },

        // 左侧纯净程序入口 -> 主环（零交叠！）
        { id: "i12-req",  from: "I12_REQ",  to: "R12_1", fromPort: "right", toPort: "left", curve: true, color: "#2563eb", width: 2.6, label: "触发入轨" },
        { id: "i12-fb",   from: "I12_FB",   to: "R12_4", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#0284c7", width: 2.2, label: "反馈纠偏" },
        { id: "i12-auth", from: "R12_4",    to: "I12_AUTH", fromPort: "left", toPort: "right", curve: true, bidirectional: true, dashed: true, color: "#dc2626", width: 2.2, label: "扩权审批" },

        // 右侧纯净程序出口 + 智能体群 + 外部执行器
        { id: "o12-out",  from: "R12_3", to: "O12_1", fromPort: "right",  toPort: "left",   curve: true, color: "#047857", width: 2.8, label: "合格出站输出", ctrl: [{ x: 1244, y: 340 }, { x: 1244, y: 120 }], labelPos: { x: 1244, y: 192 } },
        { id: "o12-fb",   from: "O12_3", to: "R12_4", fromPort: "bottom", toPort: "right",  curve: true, dashed: true, color: "#7c3aed", width: 2.0, label: "回执回流", ctrl: [{ x: 1252, y: 224 }, { x: 1252, y: 560 }], labelPos: { x: 1248, y: 500 } },
        { id: "a12-plug", from: "R12_3", to: "A12_1", fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "插接槽位运转" },
        { id: "a12-run",  from: "A12_3", to: "U12_1", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动(换壳不留状态)" },

        // 下方：唯一身份归位底座边界 + 专属目录 + 底座托起
        { id: "d12-id-1", from: "D12_ID", to: "R12_1", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#d97706", width: 2.2, label: "权限天花板" },
        { id: "d12-id-d", from: "D12_ID", to: "D12_1", fromPort: "right",  toPort: "left",   curve: true, color: "#d97706", width: 2.2, label: "锁归属" },
        { id: "d12-wk",   from: "R12_1",  to: "D12_1", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "槽位读写" },
        { id: "d12-kb",   from: "R12_4",  to: "D12_3", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#6d28d9", width: 2.4, label: "知识与快照" },
        { id: "d12-eco",  from: "R12_4",  to: "D12_E", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, dashed: true, color: "#059669", width: 2.2, label: "分化↔去分化" },
        { id: "s12-id",   from: "S12_1",  to: "D12_ID",fromPort: "top",    toPort: "bottom", curve: true, color: "#d97706", width: 2.4, label: "签发唯一身份" },
        { id: "s12-fs",   from: "S12_2",  to: "D12_2", fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁目录" },
        { id: "s12-sch",  from: "S12_3",  to: "U12_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "调度装载与配额", ctrl: [{ x: 1110, y: 820 }, { x: 1776, y: 820 }] }
      ]
    }
  },
  {
    version: "V13",
    label: "V13 · 机制与策略分离版（对标现代 OS）：统一控制开关(启停/进化策略自由选) + 四大标准出口 + DebugKit 架顶施控",
    meta: {
      title: "AIP（智件）标准架构图 · V13（机制与策略分离版）",
      subtitle: "系统只定统一控制开关与四大标准出口（机制），运行是否常驻、进化自动还是手动、是否带界面全由具体 AIP 自由选配（策略）",
      updatedAt: "2026-12-29 12:14"
    },
    graph: {
      groups: [
        // 正上方：DebugKit 控制中枢（架于主环之上施控）
        {
          id: "G13_DK", organic: true, dashed: true,
          title: "DebugKit 控制中枢（架于核心环之上 · 实时映射 / 运行投影 / 进化结构约束）",
          subtitle: "不属于生产步骤，但对核心主干的槽位完整性与进化变更施加硬约束",
          x: 472, y: 28, w: 720, h: 118,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 正中央：AIP 核心运行与进化循环（策略自由：可常驻循环，也可按需启停）
        {
          id: "G13_RING", organic: true, dashed: false,
          title: "★ AIP 核心运行与进化环（运行策略与进化策略均由左侧控制开关自由配置，绝不焊死）",
          subtitle: "既可设为常驻永动，也可按需触发或手动暂停；既可受控自动进化，也可手动触发或锁定关闭",
          x: 452, y: 212, w: 760, h: 416,
          bg: "#0f172a", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 正左方：统一控制面 & 程序入口（对标 Android 控制开关 + Intent 入口）
        {
          id: "G13_CTRL", organic: true, dashed: true,
          title: "统一控制开关 & 程序入口（机制统一，策略自由）",
          subtitle: "运行开关(启停/常驻/按需/定时) · 进化开关(锁死/手动/自动/回滚) · 普适输入口(调用方不限)",
          x: 36, y: 212, w: 344, h: 416,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },

        // 右上方：四大标准程序出口（对标 Android 4 类出口，按需选配）
        {
          id: "G13_OUT", organic: true, dashed: true,
          title: "程序出口（四大标准出口，按需选配，消费方不限）",
          subtitle: "①交付成品 · ②持续服务 · ③跨 AIP 能力与数据 · ④运行信号与回执",
          x: 1284, y: 28, w: 468, h: 176,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 右中方：智能体群方法论
        {
          id: "G13_AGENT", organic: true, dashed: true,
          title: "智能体群方法论（插接主环槽位）",
          subtitle: "单 Agent 结构 · 松耦合挂载与局部嵌套 · 走向定模型×异构制衡 · 98–99% 正向冲刷",
          x: 1284, y: 244, w: 468, h: 204,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 右下方：外部 Agent 执行器（纯算力壳，专供智能体！）
        {
          id: "G13_RUN", organic: true, dashed: true,
          title: "外部 Agent 执行器（专供智能体装载）",
          subtitle: "CLI/脚本 + IDE/网页端 · 临时装载驱动，换壳不留状态",
          x: 1284, y: 486, w: 468, h: 142,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 正下方：身份边界 × 专属文件目录 × 万物皆 AIP 分化
        {
          id: "G13_DIR", organic: true, dashed: true,
          title: "AIP 唯一身份（权限天花板）× 专属文件目录 × 万物皆 AIP 生态分化",
          subtitle: "唯一身份锁死专属目录归属并向下派生子权 · 母体向下分化 ↔ 生产向上去分化",
          x: 36, y: 688, w: 1716, h: 112,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // 最底层：OfficeOS 系统底座
        {
          id: "G13_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底座（纯底层物理托底 · 身份内核 / OS 文件沙箱 / 多机调度与配额 / 网络与模型路由）",
          subtitle: "系统只提供通用机制与物理托底，不限定任何具体业务策略",
          x: 36, y: 842, w: 1716, h: 106,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 正上方：DebugKit 3 大控制力
        { id: "K13_MAP",  group: "G13_DK", shape: "pill", x: 496, y: 72, w: 208, h: 56, title: "① 实时主干映射", desc: "自动索引主干槽位、挂接智能体与运行态为唯一事实源", accent: "#059669" },
        { id: "K13_VIEW", group: "G13_DK", shape: "pill", x: 728, y: 72, w: 208, h: 56, title: "② 运行态投影输出", desc: "向外部观测面投影可钻取的主干实况与各槽位产物", accent: "#0f766e" },
        { id: "K13_GATE", group: "G13_DK", shape: "hex",  x: 960, y: 70, w: 208, h: 60, title: "③ 进化结构约束", desc: "硬校验进化对槽位与骨架的改写（三层可追溯、无孤岛）", accent: "#10b981", highlight: true },

        // ★ 中央核心环（4 站：按控制开关策略运转！）
        {
          id: "R13_1", group: "G13_RING", shape: "ellipse",
          x: 484, y: 374, w: 218, h: 96,
          title: "① 触发与入轨\n（常驻 / 按需 / 定时 / 暂停）",
          desc: "服从左侧运行控制开关：可常驻循环，可按需唤醒跑完即歇，也可随时暂停停止",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "R13_2", group: "G13_RING", shape: "pill",
          x: 706, y: 256, w: 256, h: 86,
          title: "② 程序骨架主干 & 标准槽位\n（细分基底 / 粗糙轨道 / 拓扑）",
          desc: "按领域本质与细分品类定基底、建槽位、选拓扑（单线/并发/嵌套/对抗），宽进严核心",
          accent: "#15803d", highlight: true
        },
        {
          id: "R13_3", group: "G13_RING", shape: "ellipse",
          x: 962, y: 374, w: 222, h: 96,
          title: "③ 槽位运转与质量收口\n（局部重跑 · 合格出站）",
          desc: "智能体群插接槽位正向冲刷降噪；局部异常按策略重试/换路；合格成果从右端 4 类出口输出",
          accent: "#16a34a", highlight: true
        },
        {
          id: "R13_4", group: "G13_RING", shape: "ellipse",
          x: 698, y: 504, w: 272, h: 96,
          title: "④ 可控 / 自主进化环节\n（留快照 · 过约束 · 改槽位）",
          desc: "服从左侧进化控制开关（关闭锁定 / 手动触发 / 受控自动）→ 留快照 → 过 DebugKit 约束 → 升级槽位、智能体与知识",
          accent: "#7c3aed", highlight: true
        },

        // 正左方：统一控制开关 & 普适程序入口（对标 Android 控制面）
        { id: "C13_RUN",  group: "G13_CTRL", shape: "pill", x: 64, y: 264, w: 288, h: 72, title: "运行控制开关\n（启停 · 常驻 / 按需 / 定时）", desc: "像现代 OS 一样由外部随时控制启停与驻留策略，绝不写死必须永动", accent: "#2563eb" },
        { id: "C13_IN",   group: "G13_CTRL", shape: "pill", x: 64, y: 356, w: 288, h: 72, title: "程序输入与反馈口\n（调用方不限：人 / AIP / 事件）", desc: "接收任务请求、外部纠偏与评测信号；界面形态完全自由选配", accent: "#0284c7" },
        { id: "C13_EVO",  group: "G13_CTRL", shape: "pill", x: 64, y: 448, w: 288, h: 72, title: "进化控制开关\n（锁死 / 手动按钮 / 自动 / 回滚）", desc: "既可手动点一下进化一次，也可开受控自动进化，或一键回滚旧快照", accent: "#7c3aed" },
        { id: "C13_AUTH", group: "G13_CTRL", shape: "hex",  x: 64, y: 540, w: 288, h: 64, title: "权限与配额开关（扩权审批）", desc: "目录/工具权限开关、算力预算上限；触及权限扩大时请求授权批准", accent: "#dc2626" },

        // 右上方：四大标准程序出口（对标 Android 4 类出口，按需选配！）
        { id: "O13_1", group: "G13_OUT", shape: "pill", x: 1310, y: 70,  w: 204, h: 52, title: "① 交付成品（Artifacts）", desc: "落盘登记的文件、代码包、报告、3D/视频", accent: "#047857" },
        { id: "O13_2", group: "G13_OUT", shape: "pill", x: 1526, y: 70,  w: 204, h: 52, title: "② 持续服务（Live/API）", desc: "长期在线的交互页、/live/ 或 API 服务", accent: "#059669" },
        { id: "O13_3", group: "G13_OUT", shape: "pill", x: 1310, y: 136, w: 204, h: 52, title: "③ 跨 AIP 能力与数据", desc: "供其他 AIP 直接调用的工具或数据流", accent: "#0f766e" },
        { id: "O13_4", group: "G13_OUT", shape: "pill", x: 1526, y: 136, w: 204, h: 52, title: "④ 信号回执 & 分级保护", desc: "完成回执、告警、协助请求与 2FA 封存", accent: "#0d9488" },

        // 右中方：智能体群方法论
        { id: "A13_1", group: "G13_AGENT", shape: "pill", x: 1310, y: 288, w: 204, h: 62, title: "单 Agent 结构 & 子权", desc: "指令/状态锚点/循环/权限子集", accent: "#be185d" },
        { id: "A13_2", group: "G13_AGENT", shape: "pill", x: 1526, y: 288, w: 204, h: 62, title: "槽位松耦合挂载", desc: "单点/并发/局部嵌套内循环", accent: "#db2777" },
        { id: "A13_3", group: "G13_AGENT", shape: "pill", x: 1310, y: 368, w: 204, h: 62, title: "走向定模型×异构制衡", desc: "动态配强推理/低倍率模型", accent: "#e11d48" },
        { id: "A13_4", group: "G13_AGENT", shape: "pill", x: 1526, y: 368, w: 204, h: 62, title: "98–99% 正向冲刷", desc: "正例归束 + 1–2% 精准反例", accent: "#9d174d" },

        // 右下方：外部 Agent 执行器
        { id: "U13_1", group: "G13_RUN", shape: "pill", x: 1310, y: 534, w: 204, h: 72, title: "CLI / 脚本执行器\n（Codex/Claude/豆包/Py）", desc: "临时装载 Agent 运行，结束销毁", accent: "#1d4ed8" },
        { id: "U13_2", group: "G13_RUN", shape: "pill", x: 1526, y: 534, w: 204, h: 72, title: "IDE / 网页端执行器\n（Antigravity/Gemini/GPT）", desc: "换壳换端不换身份与状态", accent: "#0284c7" },

        // 正下方：AIP 唯一身份 + 专属文件目录 + 万物皆 AIP 分化
        { id: "D13_ID", group: "G13_DIR", shape: "ellipse", x: 64,   y: 722, w: 268, h: 64, title: "AIP 唯一身份\n（权限天花板 · 派生子权）", desc: "由底层 OS 签发，锁死右侧全部专属目录，向下派生只减不增的子权", accent: "#d97706", highlight: true },
        { id: "D13_1",  group: "G13_DIR", shape: "pill",    x: 356,  y: 728, w: 224, h: 54, title: "工作目录 /work", desc: "主干槽位落盘、输入与成品", accent: "#0f766e" },
        { id: "D13_2",  group: "G13_DIR", shape: "pill",    x: 604,  y: 728, w: 204, h: 54, title: "临时目录 /tmp", desc: "一次性缓存，用完清理", accent: "#b45309" },
        { id: "D13_3",  group: "G13_DIR", shape: "pill",    x: 832,  y: 728, w: 248, h: 54, title: "知识目录 /kb（经验/快照）", desc: "正例沉淀与进化回滚快照", accent: "#6d28d9" },
        { id: "D13_4",  group: "G13_DIR", shape: "pill",    x: 1104, y: 728, w: 220, h: 54, title: "显式外部挂载", desc: "声明只读或自有可写素材", accent: "#0891b2" },
        { id: "D13_E",  group: "G13_DIR", shape: "pill",    x: 1348, y: 728, w: 380, h: 54, title: "万物皆 AIP：母体分化 ↔ 生产去分化", desc: "自己能写自己，持续演化生态", accent: "#059669" },

        // 最底层：OfficeOS 系统底座
        { id: "S13_1", group: "G13_OS", shape: "pill", x: 64,   y: 878, w: 388, h: 54, title: "OS 身份与权限内核（签发唯一身份 / 审计）", desc: "唯一身份签发与 1% 破防审计", accent: "#d97706" },
        { id: "S13_2", group: "G13_OS", shape: "pill", x: 484,  y: 878, w: 396, h: 54, title: "OS 文件系统沙箱（物理锁死专属目录归属）", desc: "通过受限分用户隔离全部专属目录", accent: "#0f766e" },
        { id: "S13_3", group: "G13_OS", shape: "pill", x: 912,  y: 878, w: 396, h: 54, title: "OS 多机调度与算力配额（装载外部执行器）", desc: "心跳巡检、局部异常回收与资源配额", accent: "#dc2626" },
        { id: "S13_4", group: "G13_OS", shape: "pill", x: 1340, y: 878, w: 388, h: 54, title: "OS 网络穿透、全网同步与模型算力路由", desc: "跨机四档同步、/live/ 穿透与模型池", accent: "#0284c7" }
      ],

      edges: [
        // ★ 中央核心环（按策略运转）
        { id: "r13-12", from: "R13_1", to: "R13_2", fromPort: "top",    toPort: "left",   curve: true, color: "#15803d", width: 3.8, label: "入轨定槽" },
        { id: "r13-23", from: "R13_2", to: "R13_3", fromPort: "right",  toPort: "top",    curve: true, color: "#16a34a", width: 3.8, label: "槽位运转" },
        { id: "r13-34", from: "R13_3", to: "R13_4", fromPort: "bottom", toPort: "right",  curve: true, color: "#7c3aed", width: 3.8, label: "运行回流" },
        { id: "r13-41", from: "R13_4", to: "R13_1", fromPort: "left",   toPort: "bottom", curve: true, color: "#38bdf8", width: 3.8, label: "按策略续跑或待命" },
        { id: "r13-42", from: "R13_4", to: "R13_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#a855f7", width: 2.6, label: "改写主干槽位与基底" },

        // DebugKit 架顶施控
        { id: "k13-map",  from: "R13_2",    to: "K13_MAP",  fromPort: "top",    toPort: "bottom", curve: true, color: "#059669", width: 2.4, label: "实时映射" },
        { id: "k13-view", from: "K13_VIEW", to: "O13_2",    fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#0f766e", width: 2.0, label: "观测投影" },
        { id: "k13-gate", from: "K13_GATE", to: "R13_4",    fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#10b981", width: 2.6, label: "结构约束门禁", ctrl: [{ x: 1064, y: 200 }, { x: 896, y: 420 }], labelPos: { x: 966, y: 196 } },

        // 左侧统一控制开关 & 入口 -> 核心环
        { id: "c13-run",  from: "C13_RUN",  to: "R13_1", fromPort: "right", toPort: "left", curve: true, color: "#2563eb", width: 2.6, label: "启停与策略" },
        { id: "c13-in",   from: "C13_IN",   to: "R13_1", fromPort: "right", toPort: "left", curve: true, color: "#0284c7", width: 2.2, label: "任务与反馈" },
        { id: "c13-evo",  from: "C13_EVO",  to: "R13_4", fromPort: "right", toPort: "left", curve: true, color: "#7c3aed", width: 2.4, label: "进化开关/回滚" },
        { id: "c13-auth", from: "R13_4",    to: "C13_AUTH", fromPort: "left", toPort: "right", curve: true, bidirectional: true, dashed: true, color: "#dc2626", width: 2.2, label: "扩权审批" },

        // 右侧四大标准出口 + 智能体群 + 外部执行器
        { id: "o13-out",  from: "R13_3", to: "O13_1", fromPort: "right",  toPort: "left",   curve: true, color: "#047857", width: 2.8, label: "按需选配出口", ctrl: [{ x: 1244, y: 340 }, { x: 1244, y: 120 }], labelPos: { x: 1244, y: 192 } },
        { id: "o13-fb",   from: "O13_4", to: "R13_4", fromPort: "bottom", toPort: "right",  curve: true, dashed: true, color: "#7c3aed", width: 2.0, label: "回执回流", ctrl: [{ x: 1252, y: 224 }, { x: 1252, y: 560 }], labelPos: { x: 1248, y: 500 } },
        { id: "a13-plug", from: "R13_3", to: "A13_1", fromPort: "right",  toPort: "left",   curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "插接槽位运转" },
        { id: "a13-run",  from: "A13_3", to: "U13_1", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "装载驱动(换壳不留状态)" },

        // 下方：唯一身份 + 专属目录 + 底座托起
        { id: "d13-id-1", from: "D13_ID", to: "R13_1", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#d97706", width: 2.2, label: "权限天花板" },
        { id: "d13-id-d", from: "D13_ID", to: "D13_1", fromPort: "right",  toPort: "left",   curve: true, color: "#d97706", width: 2.2, label: "锁归属" },
        { id: "d13-wk",   from: "R13_1",  to: "D13_1", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "槽位读写" },
        { id: "d13-kb",   from: "R13_4",  to: "D13_3", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#6d28d9", width: 2.4, label: "知识与快照" },
        { id: "d13-eco",  from: "R13_4",  to: "D13_E", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, dashed: true, color: "#059669", width: 2.2, label: "分化↔去分化" },
        { id: "s13-id",   from: "S13_1",  to: "D13_ID",fromPort: "top",    toPort: "bottom", curve: true, color: "#d97706", width: 2.4, label: "签发唯一身份" },
        { id: "s13-fs",   from: "S13_2",  to: "D13_2", fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "OS 沙箱物理锁目录" },
        { id: "s13-sch",  from: "S13_3",  to: "U13_2", fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "调度装载与配额", ctrl: [{ x: 1110, y: 820 }, { x: 1776, y: 820 }] }
      ]
    }
  },
  {
    version: "V14",
    label: "V14 · 骨架核心定型版：程序骨架为唯一核心(含声明式输入/输出聚合点)，DebugKit 与进化直接作用在骨架上，智能体/执行器/物理存储彻底解耦",
    meta: {
      title: "AIP 核心架构定型图 · V14（程序骨架为核心）",
      subtitle: "AIP 的核心 = 程序骨架拓扑（必声明聚合输入与聚合输出）；DebugKit 掌管映射/约束/Debug，进化直接改骨架；智能体、执行器、物理存储彻底切清各管一摊",
      updatedAt: "2026-12-29 12:24"
    },
    graph: {
      groups: [
        // 顶部掌控层：DebugKit + 进化（直接作用在程序骨架上！）
        {
          id: "G14_DK", organic: true, dashed: true,
          title: "DebugKit（对整棵骨架与输入/输出声明做要求、掌控、实时映射与 Debug）",
          subtitle: "系统底架 × AIP 骨架的结合中枢 · 自主进化经由 DebugKit 掌控直接作用在骨架上",
          x: 240, y: 28, w: 1080, h: 120,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // ★ 正中央绝对核心：程序骨架拓扑（AIP 的本体核心！）
        {
          id: "G14_SKEL", organic: true, dashed: false,
          title: "★ AIP 唯一设计核心：程序骨架拓扑（必须显式声明输入聚合点与输出聚合组）",
          subtitle: "前端反训练 = 骨架对外体现 · 内部智能体 = 骨架节点内部要求 · 拓扑自由设计（单线/并发/嵌套/循环）",
          x: 40, y: 214, w: 1280, h: 256,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧独立平面 ①：内部智能体设计（独立的一回事，只挂接骨架节点）
        {
          id: "G14_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "挂在骨架节点上的内部要求与认知单元",
          x: 1384, y: 120, w: 344, h: 204,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 右侧更底层独立平面 ②：智能体执行器（只跟智能体有关系！）
        {
          id: "G14_RUN", organic: true, dashed: true,
          title: "更底层平面：智能体执行器（只跟智能体有关）",
          subtitle: "Codex / Claude / 豆包 / OpenCode / Antigravity / 网页端 / Py",
          x: 1384, y: 374, w: 344, h: 174,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 下方独立平面 ③：标准物理存储与目录结构（可开始细致定型！）
        {
          id: "G14_FS", organic: true, dashed: true,
          title: "独立平面：AIP 标准物理存储与目录结构（磁盘上的标准形态）",
          subtitle: "骨架定义/快照 · 槽位工作区 /work · 知识库 /kb · 缓存 /tmp · 显式挂载 · 唯一身份绑定",
          x: 40, y: 540, w: 1280, h: 128,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // 最底层：OfficeOS 基础运行环境 / 框架底架
        {
          id: "G14_OS", organic: true, dashed: false,
          title: "OfficeOS 基础运行环境 / 框架底架（为 AIP 骨架提供确定性运行土壤）",
          subtitle: "身份与权限内核 · OS 沙箱目录隔离 · 启停/调度与算力配额 · 网络穿透与模型路由",
          x: 40, y: 726, w: 1688, h: 112,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：DebugKit + 进化
        { id: "N14_DK_REQ", group: "G14_DK", shape: "pill",    x: 268, y: 72, w: 236, h: 56, title: "① 结构要求与掌控", desc: "要求骨架必须声明输入聚合点、输出聚合组与完整槽位", accent: "#059669" },
        { id: "N14_DK_MAP", group: "G14_DK", shape: "pill",    x: 528, y: 72, w: 244, h: 56, title: "② 实时映射与 Debug", desc: "实时映射骨架拓扑、各槽位运行态与产物，支持逐节点调试", accent: "#0f766e", highlight: true },
        { id: "N14_DK_CTL", group: "G14_DK", shape: "hex",     x: 796, y: 70, w: 236, h: 60, title: "③ 进化约束与校验", desc: "校验进化对骨架的改动是否合法自洽，保留回滚快照", accent: "#10b981" },
        { id: "N14_EVO",    group: "G14_DK", shape: "ellipse", x: 1056,y: 66, w: 240, h: 68, title: "④ 自主 / 可控进化\n（直接作用于骨架）", desc: "按进化开关（锁死/手动/自动）直接演进骨架拓扑、槽位与节点配置", accent: "#7c3aed", highlight: true },

        // ★ 中央核心：程序骨架拓扑（声明式输入聚合点 -> 拓扑节点与槽位 -> 声明式输出聚合组）
        {
          id: "N14_IN", group: "G14_SKEL", shape: "ellipse",
          x: 72, y: 296, w: 236, h: 104,
          title: "声明式输入聚合点\n（逻辑聚合统一入口）",
          desc: "强制声明全部可输入位置，逻辑聚合为统一入口（调用方不限：人/其他 AIP/事件/定时；反训练是其对外体现）",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N14_N1", group: "G14_SKEL", shape: "pill",
          x: 376, y: 268, w: 224, h: 66,
          title: "骨架节点 / 槽位 A\n（细分基底 · 输入槽）",
          desc: "按领域本质拆解出的粗糙轨道与目录槽位",
          accent: "#15803d"
        },
        {
          id: "N14_N2", group: "G14_SKEL", shape: "pill",
          x: 654, y: 268, w: 236, h: 66,
          title: "骨架节点 / 槽位 B\n（并发 / 嵌套拓扑）",
          desc: "支持单线、并发、局部嵌套内循环、多轨对抗等任意拓扑组合",
          accent: "#16a34a"
        },
        {
          id: "N14_N3", group: "G14_SKEL", shape: "pill",
          x: 510, y: 374, w: 276, h: 66,
          title: "骨架状态流转 & 确定性工具/校验",
          desc: "节点间无失真传播（原件指针/摘要/回执）+ 确定性检查与局部重试",
          accent: "#047857"
        },
        {
          id: "N14_OUT", group: "G14_SKEL", shape: "ellipse",
          x: 1004, y: 296, w: 284, h: 104,
          title: "声明式输出聚合组\n（任意多可声明出口）",
          desc: "强制声明全部可输出位置，逻辑聚合为一组标准出口（交付成品 / 持续服务 / 跨 AIP 能力 / 信号回执）",
          accent: "#34d399", highlight: true
        },

        // 右侧独立平面 ①：内部智能体设计
        { id: "N14_AG1", group: "G14_AG", shape: "pill", x: 1412, y: 164, w: 288, h: 62, title: "单 Agent 内部要求\n（指令 / 状态锚点 / 子权）", desc: "挂在骨架节点上的具体认知要求与持久化状态", accent: "#be185d" },
        { id: "N14_AG2", group: "G14_AG", shape: "pill", x: 1412, y: 242, w: 288, h: 62, title: "群组去噪与模型配比\n（98–99% 正向冲刷 / 异构）", desc: "走向定模型、异构制衡、1–2% 精准反例", accent: "#db2777" },

        // 右侧更底层独立平面 ②：智能体执行器
        { id: "N14_RN1", group: "G14_RUN", shape: "pill", x: 1412, y: 418, w: 288, h: 52, title: "CLI / 脚本执行器（Codex/Claude/豆包/Py）", desc: "只跟智能体有关：临时装载运行，结束销毁", accent: "#1d4ed8" },
        { id: "N14_RN2", group: "G14_RUN", shape: "pill", x: 1412, y: 482, w: 288, h: 52, title: "IDE / 网页端执行器（Antigravity/Web）", desc: "换壳换端不换智能体身份与状态", accent: "#0284c7" },

        // 下方独立平面 ③：标准物理存储与目录结构
        { id: "N14_F_ID",  group: "G14_FS", shape: "ellipse", x: 66,   y: 582, w: 212, h: 64, title: "AIP 唯一身份\n（权限天花板）", desc: "锁死整套物理存储目录归属", accent: "#d97706", highlight: true },
        { id: "N14_F_DEF", group: "G14_FS", shape: "pill",    x: 300,  y: 586, w: 220, h: 56, title: "骨架定义 & 快照区", desc: "存放骨架拓扑声明、指令与版本回滚快照", accent: "#059669" },
        { id: "N14_F_WK",  group: "G14_FS", shape: "pill",    x: 542,  y: 586, w: 204, h: 56, title: "工作目录 /work", desc: "骨架槽位输入、中间产物与成品落盘", accent: "#0f766e" },
        { id: "N14_F_KB",  group: "G14_FS", shape: "pill",    x: 768,  y: 586, w: 196, h: 56, title: "知识目录 /kb", desc: "经验、正例与偏好沉淀", accent: "#6d28d9" },
        { id: "N14_F_TMP", group: "G14_FS", shape: "pill",    x: 986,  y: 586, w: 146, h: 56, title: "缓存 /tmp", desc: "临时缓存自动清理", accent: "#b45309" },
        { id: "N14_F_MNT", group: "G14_FS", shape: "pill",    x: 1152, y: 586, w: 146, h: 56, title: "外部挂载", desc: "显式声明只读/可写", accent: "#0891b2" },

        // 最底层：OfficeOS 基础运行环境 / 底架
        { id: "N14_OS1", group: "G14_OS", shape: "pill", x: 66,   y: 762, w: 376, h: 54, title: "OS 身份内核 & 统一控制开关（启停/进化/扩权）", desc: "签发唯一身份、提供启停与进化策略开关", accent: "#d97706" },
        { id: "N14_OS2", group: "G14_OS", shape: "pill", x: 478,  y: 762, w: 384, h: 54, title: "OS 沙箱文件系统（物理锁死标准目录结构）", desc: "按受限分用户隔离全部物理存储", accent: "#0f766e" },
        { id: "N14_OS3", group: "G14_OS", shape: "pill", x: 898,  y: 762, w: 384, h: 54, title: "OS 调度与运行环境（拉起骨架与执行器）", desc: "多机调度、心跳巡检与算力配额", accent: "#dc2626" },
        { id: "N14_OS4", group: "G14_OS", shape: "pill", x: 1318, y: 762, w: 384, h: 54, title: "OS 网络穿透、全网同步与模型算力路由", desc: "跨机同步、/live/ 穿透与模型算力池", accent: "#0284c7" }
      ],

      edges: [
        // ★ 骨架核心拓扑流（声明式输入聚合 -> 节点与槽位 -> 声明式输出聚合）
        { id: "e14-in-1",  from: "N14_IN",  to: "N14_N1",  fromPort: "right",  toPort: "left",   curve: true, color: "#38bdf8", width: 3.4, label: "聚合入轨" },
        { id: "e14-1-2",   from: "N14_N1",  to: "N14_N2",  fromPort: "right",  toPort: "left",   curve: true, color: "#15803d", width: 3.4, label: "拓扑流转" },
        { id: "e14-2-out", from: "N14_N2",  to: "N14_OUT", fromPort: "right",  toPort: "left",   curve: true, color: "#34d399", width: 3.4, label: "聚合输出" },
        { id: "e14-n-st1", from: "N14_N1",  to: "N14_N3",  fromPort: "bottom", toPort: "left",   curve: true, bidirectional: true, color: "#047857", label: "工具/校验" },
        { id: "e14-n-st2", from: "N14_N2",  to: "N14_N3",  fromPort: "bottom", toPort: "right",  curve: true, bidirectional: true, color: "#047857", label: "局部循环" },

        // DebugKit 与进化直接掌控、映射并改写整棵骨架！
        { id: "e14-dk-in", from: "N14_DK_REQ", to: "N14_IN",  fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#059669", width: 2.2, label: "要求声明输入" },
        { id: "e14-dk-mp", from: "N14_DK_MAP", to: "N14_N2",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.6, label: "实时映射 & Debug" },
        { id: "e14-dk-ou", from: "N14_DK_CTL", to: "N14_OUT", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#10b981", width: 2.2, label: "要求声明输出" },
        { id: "e14-ev-dk", from: "N14_EVO",    to: "N14_DK_CTL", fromPort: "left", toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.4, label: "过约束" },
        { id: "e14-ev-sk", from: "N14_EVO",    to: "N14_N2",  fromPort: "bottom", toPort: "top", curve: true, color: "#7c3aed", width: 2.8, label: "直接进化改写骨架" },

        // 骨架节点 <-> 内部智能体 <-> 更底层智能体执行器（三层彻底切清！）
        { id: "e14-sk-ag", from: "N14_N2",  to: "N14_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "节点挂载智能体", ctrl: [{ x: 1080, y: 230 }, { x: 1340, y: 195 }] },
        { id: "e14-ag-rn", from: "N14_AG2", to: "N14_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 骨架 <-> 标准物理存储 <-> OfficeOS 基础运行底架
        { id: "e14-sk-df", from: "N14_N1",   to: "N14_F_DEF", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#059669", label: "读写骨架定义/快照" },
        { id: "e14-sk-wk", from: "N14_N3",   to: "N14_F_WK",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "槽位落盘" },
        { id: "e14-ev-kb", from: "N14_N3",   to: "N14_F_KB",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", label: "知识沉淀" },
        { id: "e14-os-id", from: "N14_OS1",  to: "N14_F_ID",  fromPort: "top",    toPort: "bottom", curve: true, color: "#d97706", width: 2.4, label: "签发身份/控制开关" },
        { id: "e14-os-fs", from: "N14_OS2",  to: "N14_F_WK",  fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "沙箱物理锁目录" },
        { id: "e14-os-rn", from: "N14_OS3",  to: "N14_RN2",   fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "底架调度执行器", ctrl: [{ x: 1180, y: 696 }, { x: 1556, y: 696 }] }
      ]
    }
  },
  {
    version: "V15",
    label: "V15 · 骨架即任意计算图拓扑版：彻底去线性流水线，展示多入口/分叉并发/汇聚/嵌套子图/反馈循环/多出口任意计算图",
    meta: {
      title: "AIP 核心架构图 · V15（程序骨架 = 任意拓扑计算图）",
      subtitle: "骨架 = 任意有向计算图（不限线性 · 分叉/并发/汇聚/嵌套/反馈循环自由设计）· DebugKit 可视化调试 · 进化直接改图",
      updatedAt: "2026-12-29 12:24"
    },
    graph: {
      groups: [
        // 顶部：DebugKit（计算图可视化、声明校验与约束）+ 进化（直接改图）
        {
          id: "G15_DK", organic: true, dashed: true,
          title: "DebugKit（骨架计算图可视化 · 输入/输出口声明校验 · 逐节点 Debug 与约束）",
          subtitle: "系统底架 × 骨架计算图的结合中枢 · 自主进化直接作用在计算图拓扑上",
          x: 200, y: 24, w: 1120, h: 118,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // ★ 正中央绝对核心：程序骨架 = 任意拓扑计算图（非固定线性！）
        {
          id: "G15_GRAPH", organic: true, dashed: false,
          title: "★ AIP 核心：程序骨架 = 任意拓扑计算图（非线性 · 分叉 / 并发 / 汇聚 / 嵌套 / 反馈环自由设计）",
          subtitle: "任意节点可声明为输入口或输出口 · 节点类型自选（确定性算子 / 智能体算子 / 嵌套子图）",
          x: 40, y: 196, w: 1280, h: 368,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧独立平面 ①：内部智能体设计
        {
          id: "G15_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "只管挂载在计算图“智能体算子”内的认知要求",
          x: 1384, y: 144, w: 344, h: 204,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 右侧更底层独立平面 ②：智能体执行器（只跟智能体有关）
        {
          id: "G15_RUN", organic: true, dashed: true,
          title: "更底层平面：智能体执行器（只跟智能体有关）",
          subtitle: "Codex / Claude / 豆包 / OpenCode / Antigravity / 网页端 / Py",
          x: 1384, y: 400, w: 344, h: 174,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 下方独立平面 ③：标准物理存储与目录结构
        {
          id: "G15_FS", organic: true, dashed: true,
          title: "独立平面：AIP 标准物理存储与目录结构（计算图在磁盘上的标准形态）",
          subtitle: "计算图定义/快照 · 槽位工作区 /work · 知识库 /kb · 缓存 /tmp · 显式挂载 · 唯一身份绑定",
          x: 40, y: 622, w: 1280, h: 128,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#451a03", titleColor: "#fbbf24"
        },

        // 最底层：OfficeOS 基础运行环境 / 框架底架
        {
          id: "G15_OS", organic: true, dashed: false,
          title: "OfficeOS 基础运行环境 / 框架底架（为骨架计算图提供确定性运行土壤）",
          subtitle: "身份与权限内核 · OS 沙箱目录隔离 · 启停/调度与算力配额 · 网络穿透与模型路由",
          x: 40, y: 806, w: 1688, h: 112,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：DebugKit + 进化
        { id: "N15_DK_VIS", group: "G15_DK", shape: "pill",    x: 226,  y: 66, w: 256, h: 56, title: "① 计算图可视化 & Debug", desc: "把整张骨架计算图实时可视化，支持单节点状态观测、断点与重跑", accent: "#0f766e", highlight: true },
        { id: "N15_DK_REQ", group: "G15_DK", shape: "pill",    x: 506,  y: 66, w: 250, h: 56, title: "② 输入/输出口声明掌控", desc: "要求骨架显式声明全部输入口与输出口，并校验拓扑连通性", accent: "#059669" },
        { id: "N15_DK_CHK", group: "G15_DK", shape: "hex",     x: 780,  y: 64, w: 236, h: 60, title: "③ 结构约束 & 快照回滚", desc: "校验进化对计算图的改动是否合法自洽，保留旧版图快照随时回滚", accent: "#10b981" },
        { id: "N15_EVO",    group: "G15_DK", shape: "ellipse", x: 1040, y: 60, w: 254, h: 68, title: "④ 自主 / 可控进化\n（直接改变计算图拓扑）", desc: "按进化开关直接增删改计算图节点、改连边拓扑与节点配置", accent: "#7c3aed", highlight: true },

        // ★ 中央核心：非固定线性的任意计算图拓扑（多入口 + 分叉并发 + 汇聚 + 嵌套子图 + 反馈循环 + 多出口！）
        {
          id: "N15_IN", group: "G15_GRAPH", shape: "ellipse",
          x: 68, y: 320, w: 204, h: 120,
          title: "骨架输入口集合\n（显式声明 · 逻辑聚合）",
          desc: "图中任意节点声明的可输入口，逻辑上聚合为输入口集合（调用方不限，反训练是其对外体现）",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N15_G1", group: "G15_GRAPH", shape: "pill",
          x: 344, y: 248, w: 176, h: 62,
          title: "节点 A\n（确定性工具算子）",
          desc: "示例节点：非固定，可以是脚本、解析器、索引器或路由分流器",
          accent: "#15803d"
        },
        {
          id: "N15_G2", group: "G15_GRAPH", shape: "ellipse",
          x: 356, y: 440, w: 184, h: 64,
          title: "节点 B\n（智能体算子 α）",
          desc: "示例节点：挂载内部智能体，同时承接外部入口与下游反馈回流",
          accent: "#be185d"
        },
        {
          id: "N15_G3", group: "G15_GRAPH", shape: "ellipse",
          x: 604, y: 236, w: 192, h: 64,
          title: "节点 C\n（智能体算子 β · 并发）",
          desc: "示例节点：与下方子图并发执行，既可汇合下游也可直接声明输出口",
          accent: "#db2777"
        },
        {
          id: "N15_G4", group: "G15_GRAPH", shape: "hex",
          x: 600, y: 356, w: 200, h: 64,
          title: "节点 D\n（嵌套子图 / 内循环）",
          desc: "示例节点：内部本身又是一张小计算图，支持局部迭代循环与工具校验",
          accent: "#0f766e"
        },
        {
          id: "N15_G5", group: "G15_GRAPH", shape: "pill",
          x: 848, y: 416, w: 168, h: 64,
          title: "节点 E\n（汇聚 / 分支校验）",
          desc: "示例节点：汇聚多路分支结果；合格走输出口，需迭代则回流上游成环",
          accent: "#047857"
        },
        {
          id: "N15_OUT", group: "G15_GRAPH", shape: "ellipse",
          x: 1080, y: 320, w: 212, h: 120,
          title: "骨架输出口集合\n（任意多点声明 · 逻辑聚合）",
          desc: "图中任意节点均可声明可输出口，逻辑聚合为输出口集合（成品 / 服务 / 跨 AIP 能力 / 回执）",
          accent: "#34d399", highlight: true
        },

        // 右侧独立平面 ①：内部智能体设计
        { id: "N15_AG1", group: "G15_AG", shape: "pill", x: 1412, y: 188, w: 288, h: 62, title: "单 Agent 内部要求\n（指令 / 状态锚点 / 子权）", desc: "挂在“智能体算子”节点内的具体认知要求与持久化状态", accent: "#be185d" },
        { id: "N15_AG2", group: "G15_AG", shape: "pill", x: 1412, y: 266, w: 288, h: 62, title: "群组去噪与模型配比\n（98–99% 正向冲刷 / 异构）", desc: "走向定模型、异构制衡、1–2% 精准反例", accent: "#db2777" },

        // 右侧更底层独立平面 ②：智能体执行器
        { id: "N15_RN1", group: "G15_RUN", shape: "pill", x: 1412, y: 444, w: 288, h: 52, title: "CLI / 脚本执行器（Codex/Claude/豆包/Py）", desc: "只跟智能体有关：临时装载运行，结束销毁", accent: "#1d4ed8" },
        { id: "N15_RN2", group: "G15_RUN", shape: "pill", x: 1412, y: 508, w: 288, h: 52, title: "IDE / 网页端执行器（Antigravity/Web）", desc: "换壳换端不换智能体身份与状态", accent: "#0284c7" },

        // 下方独立平面 ③：标准物理存储与目录结构
        { id: "N15_F_ID",  group: "G15_FS", shape: "ellipse", x: 66,   y: 662, w: 212, h: 64, title: "AIP 唯一身份\n（权限天花板）", desc: "锁死整套物理存储目录归属", accent: "#d97706", highlight: true },
        { id: "N15_F_DEF", group: "G15_FS", shape: "pill",    x: 300,  y: 666, w: 220, h: 56, title: "计算图定义 & 快照区", desc: "存放骨架计算图定义、节点配置与版本回滚快照", accent: "#059669" },
        { id: "N15_F_WK",  group: "G15_FS", shape: "pill",    x: 542,  y: 666, w: 204, h: 56, title: "工作目录 /work", desc: "图节点输入、中间槽位产物与成品落盘", accent: "#0f766e" },
        { id: "N15_F_KB",  group: "G15_FS", shape: "pill",    x: 768,  y: 666, w: 196, h: 56, title: "知识目录 /kb", desc: "经验、正例与偏好沉淀", accent: "#6d28d9" },
        { id: "N15_F_TMP", group: "G15_FS", shape: "pill",    x: 986,  y: 666, w: 146, h: 56, title: "缓存 /tmp", desc: "临时缓存自动清理", accent: "#b45309" },
        { id: "N15_F_MNT", group: "G15_FS", shape: "pill",    x: 1152, y: 666, w: 146, h: 56, title: "外部挂载", desc: "显式声明只读/可写", accent: "#0891b2" },

        // 最底层：OfficeOS 基础运行环境 / 底架
        { id: "N15_OS1", group: "G15_OS", shape: "pill", x: 66,   y: 842, w: 376, h: 54, title: "OS 身份内核 & 统一控制开关（启停/进化/扩权）", desc: "签发唯一身份、提供启停与进化策略开关", accent: "#d97706" },
        { id: "N15_OS2", group: "G15_OS", shape: "pill", x: 478,  y: 842, w: 384, h: 54, title: "OS 沙箱文件系统（物理锁死标准目录结构）", desc: "按受限分用户隔离全部物理存储", accent: "#0f766e" },
        { id: "N15_OS3", group: "G15_OS", shape: "pill", x: 898,  y: 842, w: 384, h: 54, title: "OS 调度与运行环境（拉起计算图与执行器）", desc: "多机调度、心跳巡检与算力配额", accent: "#dc2626" },
        { id: "N15_OS4", group: "G15_OS", shape: "pill", x: 1318, y: 842, w: 384, h: 54, title: "OS 网络穿透、全网同步与模型算力路由", desc: "跨机同步、/live/ 穿透与模型算力池", accent: "#0284c7" }
      ],

      edges: [
        // ★ 任意拓扑计算图内部连边（多入口 + 分叉并发 + 汇聚 + 嵌套 + 反馈成环 + 多出口！）
        { id: "e15-in-a",  from: "N15_IN", to: "N15_G1", fromPort: "right",  toPort: "left",   curve: true, color: "#38bdf8", width: 3.0, label: "入口 1" },
        { id: "e15-in-b",  from: "N15_IN", to: "N15_G2", fromPort: "right",  toPort: "left",   curve: true, color: "#38bdf8", width: 3.0, label: "入口 2" },
        { id: "e15-a-c",   from: "N15_G1", to: "N15_G3", fromPort: "right",  toPort: "left",   curve: true, color: "#4ade80", width: 2.8, label: "分叉" },
        { id: "e15-a-d",   from: "N15_G1", to: "N15_G4", fromPort: "bottom", toPort: "left",   curve: true, color: "#4ade80", width: 2.6, label: "并发" },
        { id: "e15-b-d",   from: "N15_G2", to: "N15_G4", fromPort: "right",  toPort: "bottom", curve: true, color: "#f472b6", width: 2.6, label: "汇入" },
        { id: "e15-c-e",   from: "N15_G3", to: "N15_G5", fromPort: "bottom", toPort: "top",    curve: true, color: "#db2777", width: 2.6, label: "跨支汇聚" },
        { id: "e15-d-e",   from: "N15_G4", to: "N15_G5", fromPort: "right",  toPort: "left",   curve: true, color: "#10b981", width: 2.8, label: "流转" },
        { id: "e15-e-b",   from: "N15_G5", to: "N15_G2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.6, label: "反馈成环 / 迭代回流", ctrl: [{ x: 932, y: 544 }, { x: 448, y: 544 }] },
        { id: "e15-c-out", from: "N15_G3", to: "N15_OUT",fromPort: "right",  toPort: "left",   curve: true, color: "#34d399", width: 3.0, label: "出口 1 (直出)" },
        { id: "e15-d-out", from: "N15_G4", to: "N15_OUT",fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#34d399", width: 2.4, label: "出口 2 (旁路)" },
        { id: "e15-e-out", from: "N15_G5", to: "N15_OUT",fromPort: "right",  toPort: "left",   curve: true, color: "#34d399", width: 3.0, label: "出口 3 (汇总)" },

        // DebugKit 与进化直接作用在骨架计算图上
        { id: "e15-dk-vis",from: "N15_DK_VIS", to: "N15_G4",     fromPort: "bottom", toPort: "top",   curve: true, bidirectional: true, color: "#0f766e", width: 2.6, label: "可视化映射 & Debug" },
        { id: "e15-dk-in", from: "N15_DK_REQ", to: "N15_IN",     fromPort: "bottom", toPort: "top",   curve: true, dashed: true, color: "#059669", width: 2.2, label: "要求声明输入口" },
        { id: "e15-dk-ou", from: "N15_DK_CHK", to: "N15_OUT",    fromPort: "bottom", toPort: "top",   curve: true, dashed: true, color: "#10b981", width: 2.2, label: "要求声明输出口" },
        { id: "e15-ev-dk", from: "N15_EVO",    to: "N15_DK_CHK", fromPort: "left",   toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.4, label: "过约束" },
        { id: "e15-ev-gr", from: "N15_EVO",    to: "N15_G3",     fromPort: "bottom", toPort: "top",   curve: true, color: "#7c3aed", width: 2.8, label: "直接增删改节点与连边" },

        // 智能体算子 <-> 内部智能体设计 <-> 更底层智能体执行器
        { id: "e15-g-ag",  from: "N15_G3",  to: "N15_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.6, label: "智能体算子挂载设计", ctrl: [{ x: 1020, y: 210 }, { x: 1350, y: 210 }] },
        { id: "e15-ag-rn", from: "N15_AG2", to: "N15_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 骨架计算图 <-> 标准物理存储 <-> OfficeOS 基础运行底架
        { id: "e15-g-def", from: "N15_G2",  to: "N15_F_DEF", fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#059669", label: "读写图定义/快照" },
        { id: "e15-g-wk",  from: "N15_G4",  to: "N15_F_WK",  fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "节点槽位落盘" },
        { id: "e15-g-kb",  from: "N15_G5",  to: "N15_F_KB",  fromPort: "bottom", toPort: "top",    curve: true, bidirectional: true, color: "#6d28d9", label: "知识沉淀" },
        { id: "e15-os-id", from: "N15_OS1", to: "N15_F_ID",  fromPort: "top",    toPort: "bottom", curve: true, color: "#d97706", width: 2.4, label: "签发身份/控制开关" },
        { id: "e15-os-fs", from: "N15_OS2", to: "N15_F_WK",  fromPort: "top",    toPort: "bottom", curve: true, color: "#0f766e", width: 2.6, label: "沙箱物理锁目录" },
        { id: "e15-os-rn", from: "N15_OS3", to: "N15_RN2",   fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "底架调度执行器", ctrl: [{ x: 1180, y: 774 }, { x: 1556, y: 774 }] }
      ]
    }
  },
  {
    version: "V16",
    label: "V16 · 骨架独立 + 逻辑输入输出外置 + DebugKit/进化作用于整图 + 个别节点按需接系统底层",
    meta: {
      title: "AIP 核心架构图 · V16（骨架独立 × 整图施控 × 节点接系统）",
      subtitle: "骨架计算图彻底独立 · 逻辑输入/输出集合外置 · DebugKit 与自主进化作用于整张图 · 个别节点按需直连 OfficeOS 底层能力",
      updatedAt: "2026-12-29 12:27"
    },
    graph: {
      groups: [
        // 顶部：作用于“整张骨架计算图”的 DebugKit 与自主迭代进化
        {
          id: "G16_DK", organic: true, dashed: true,
          title: "整图掌控与演化面（作用于整张骨架计算图，而非某单个节点）",
          subtitle: "DebugKit 对整张图做可视化、校验与 Debug；自主迭代直接演进整张图",
          x: 260, y: 20, w: 900, h: 112,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 左侧外部：逻辑输入口集合（逻辑层，在骨架外部！）
        {
          id: "G16_LIN", organic: true, dashed: true,
          title: "逻辑输入口集合（骨架外部）",
          subtitle: "逻辑聚合视图，与实际图节点分离",
          x: 32, y: 246, w: 236, h: 256,
          bg: "#f0f9ff", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        },

        // ★ 正中央独立实体：纯粹的程序骨架计算图
        {
          id: "G16_GRAPH", organic: true, dashed: false,
          title: "★ 独立程序骨架（任意拓扑计算图 · 非线性自由设计）",
          subtitle: "仅包含图节点与拓扑连边；输入/输出声明与底层连接由具体节点按需承担",
          x: 330, y: 204, w: 760, h: 356,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧外部：逻辑输出口集合（逻辑层，在骨架外部！）
        {
          id: "G16_LOUT", organic: true, dashed: true,
          title: "逻辑输出口集合（骨架外部）",
          subtitle: "逻辑聚合视图，与实际图节点分离",
          x: 1152, y: 246, w: 236, h: 256,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 最右侧独立平面 ①：内部智能体设计
        {
          id: "G16_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "仅与图中的“智能体算子”节点有关",
          x: 1448, y: 146, w: 296, h: 178,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 最右侧更底层独立平面 ②：智能体执行器
        {
          id: "G16_RUN", organic: true, dashed: true,
          title: "更底层：智能体执行器（只跟智能体有关）",
          subtitle: "Codex / Claude / 豆包 / OpenCode / Antigravity / Py",
          x: 1448, y: 382, w: 296, h: 158,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 最底层：OfficeOS 系统底层工具与基础能力（供骨架中“个别节点”按需向下连接！）
        {
          id: "G16_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底层（提供基础运行能力与底层工具 · 供骨架中个别节点按需连接）",
          subtitle: "骨架内需要存储/权限/工具/调度/通信的个别节点，直接向下接入对应系统能力",
          x: 40, y: 656, w: 1704, h: 148,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：作用于整图的 DebugKit 与自主迭代
        { id: "N16_DK_VIS", group: "G16_DK", shape: "pill",    x: 286, y: 58, w: 268, h: 56, title: "DebugKit · 整图可视化与 Debug", desc: "对整张骨架计算图做实时可视化映射、全图观测与断点调试", accent: "#0f766e", highlight: true },
        { id: "N16_DK_REQ", group: "G16_DK", shape: "hex",     x: 578, y: 56, w: 264, h: 60, title: "DebugKit · 整图约束与声明校验", desc: "校验整张图的拓扑自洽性、逻辑输入/输出集合声明与快照回滚", accent: "#059669" },
        { id: "N16_EVO",    group: "G16_DK", shape: "ellipse", x: 866, y: 52, w: 268, h: 68, title: "自主 / 可控迭代进化\n（作用于整张骨架计算图）", desc: "在整图约束下自主改写整张计算图的节点、拓扑与配置", accent: "#7c3aed", highlight: true },

        // 左侧外部：逻辑输入集合
        { id: "N16_IN", group: "G16_LIN", shape: "ellipse", x: 56, y: 310, w: 188, h: 136, title: "逻辑输入口集合\n（对外统一逻辑入口）", desc: "逻辑聚合层，映射指向骨架内部被声明为输入口的实际节点", accent: "#38bdf8", highlight: true },

        // ★ 中央独立骨架计算图（5 个示例节点：非线性、分叉、汇聚、嵌套、成环）
        { id: "N16_G1", group: "G16_GRAPH", shape: "pill",    x: 360, y: 252, w: 168, h: 58, title: "节点 A\n（确定性工具算子）", desc: "可声明为输入口；按需向下连接 OS 底层工具集", accent: "#15803d" },
        { id: "N16_G2", group: "G16_GRAPH", shape: "ellipse", x: 368, y: 428, w: 176, h: 60, title: "节点 B\n（智能体算子 α）", desc: "可声明为输入口；按需向下读写 OS 沙箱存储", accent: "#be185d" },
        { id: "N16_G3", group: "G16_GRAPH", shape: "ellipse", x: 610, y: 244, w: 184, h: 60, title: "节点 C\n（智能体算子 β）", desc: "与节点 D 并发；挂载内部智能体设计，也可直接声明输出", accent: "#db2777" },
        { id: "N16_G4", group: "G16_GRAPH", shape: "hex",     x: 606, y: 352, w: 192, h: 60, title: "节点 D\n（嵌套子图 / 循环）", desc: "内部嵌套子计算图；按需调用身份/子权校验", accent: "#0f766e" },
        { id: "N16_G5", group: "G16_GRAPH", shape: "pill",    x: 874, y: 404, w: 180, h: 60, title: "节点 E\n（汇聚 / 分流）", desc: "汇聚多路结果；可回流成环，也可按需接网络/事件输出", accent: "#047857" },

        // 右侧外部：逻辑输出集合
        { id: "N16_OUT", group: "G16_LOUT", shape: "ellipse", x: 1176, y: 310, w: 188, h: 136, title: "逻辑输出口集合\n（对外统一逻辑出口组）", desc: "逻辑聚合层，收集骨架内部任意多个被声明为输出口的实际节点", accent: "#34d399", highlight: true },

        // 最右侧独立平面：内部智能体 & 智能体执行器
        { id: "N16_AG1", group: "G16_AG", shape: "pill", x: 1468, y: 188, w: 256, h: 52, title: "单 Agent 设计（指令/状态/子权）", desc: "挂载到图中智能体算子的内部要求", accent: "#be185d" },
        { id: "N16_AG2", group: "G16_AG", shape: "pill", x: 1468, y: 254, w: 256, h: 52, title: "群组去噪与模型配比", desc: "98–99% 正向冲刷 + 异构制衡", accent: "#db2777" },
        { id: "N16_RN1", group: "G16_RUN", shape: "pill", x: 1468, y: 422, w: 256, h: 48, title: "CLI / 脚本执行器（Codex/Claude/豆包/Py）", desc: "只跟智能体有关，临时装载销毁", accent: "#1d4ed8" },
        { id: "N16_RN2", group: "G16_RUN", shape: "pill", x: 1468, y: 480, w: 256, h: 48, title: "IDE / 网页端执行器（Antigravity/Web）", desc: "换壳换端不留状态", accent: "#0284c7" },

        // 最底层：OfficeOS 系统底层能力（待下一步逐项敲定系统到底要提供哪些能力！）
        { id: "N16_OS_FS",  group: "G16_OS", shape: "pill", x: 68,   y: 706, w: 296, h: 72, title: "① 物理存储与标准目录沙箱\n（/work · /kb · /tmp · 图快照 · 挂载）", desc: "OS 沙箱物理隔离，标准目录结构落盘", accent: "#0f766e" },
        { id: "N16_OS_ID",  group: "G16_OS", shape: "pill", x: 396,  y: 706, w: 288, h: 72, title: "② 身份与权限内核\n（AIP 唯一身份 · 子权 · 控制开关）", desc: "签发唯一身份、权限天花板与启停/进化开关", accent: "#d97706" },
        { id: "N16_OS_TL",  group: "G16_OS", shape: "pill", x: 716,  y: 706, w: 296, h: 72, title: "③ 底层确定性工具集\n（索引 / 浏览器 / 文件 / 系统原语）", desc: "系统直接供给骨架节点的确定性基础工具", accent: "#15803d" },
        { id: "N16_OS_SCH", group: "G16_OS", shape: "pill", x: 1044, y: 706, w: 304, h: 72, title: "④ 多机调度与算力路由\n（进程沙箱 · 模型池 · 配额回收）", desc: "多机拉起执行器、模型路由与心跳配额", accent: "#dc2626" },
        { id: "N16_OS_NET", group: "G16_OS", shape: "pill", x: 1380, y: 706, w: 336, h: 72, title: "⑤ 网络穿透与跨 AIP 通信\n（全网同步 · /live/ · 事件总线）", desc: "对外服务穿透、跨机同步与跨 AIP 互通", accent: "#0284c7" }
      ],

      edges: [
        // 1. 顶部整图掌控：直接指向“整个骨架计算图容器边界 G16_GRAPH”，绝不连向单个节点！
        { id: "e16-dk-vis", from: "N16_DK_VIS", to: "G16_GRAPH", fromPort: "bottom", toPort: "top", toX: 500, curve: true, bidirectional: true, color: "#0f766e", width: 2.8, label: "整图可视化 & Debug" },
        { id: "e16-dk-req", from: "N16_DK_REQ", to: "G16_GRAPH", fromPort: "bottom", toPort: "top", toX: 710, curve: true, color: "#059669", width: 2.6, label: "整图结构约束" },
        { id: "e16-evo-gr", from: "N16_EVO",    to: "G16_GRAPH", fromPort: "bottom", toPort: "top", toX: 920, curve: true, color: "#7c3aed", width: 3.0, label: "整图自主迭代改变" },
        { id: "e16-ev-dk",  from: "N16_EVO",    to: "N16_DK_REQ", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.2, label: "过约束" },
        { id: "e16-dk-lin", from: "N16_DK_REQ", to: "N16_IN",    fromPort: "left",   toPort: "top", curve: true, dashed: true, color: "#059669", width: 1.8, label: "校验逻辑输入", ctrl: [{ x: 150, y: 120 }, { x: 150, y: 200 }] },
        { id: "e16-dk-lou", from: "N16_DK_REQ", to: "N16_OUT",   fromPort: "right",  toPort: "top", curve: true, dashed: true, color: "#059669", width: 1.8, label: "校验逻辑输出", ctrl: [{ x: 1270, y: 120 }, { x: 1270, y: 200 }] },

        // 2. 外部逻辑输入集合 -> 骨架内声明的入口节点（逻辑映射，内外分离）
        { id: "e16-in-a", from: "N16_IN", to: "N16_G1", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#38bdf8", width: 2.8, label: "逻辑映射入口 1" },
        { id: "e16-in-b", from: "N16_IN", to: "N16_G2", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#38bdf8", width: 2.8, label: "逻辑映射入口 2" },

        // 3. 骨架内部任意非线性拓扑
        { id: "e16-a-c", from: "N16_G1", to: "N16_G3", fromPort: "right",  toPort: "left",   curve: true, color: "#4ade80", width: 2.6, label: "分叉" },
        { id: "e16-a-d", from: "N16_G1", to: "N16_G4", fromPort: "bottom", toPort: "left",   curve: true, color: "#4ade80", width: 2.4, label: "并发" },
        { id: "e16-b-d", from: "N16_G2", to: "N16_G4", fromPort: "right",  toPort: "bottom", curve: true, color: "#f472b6", width: 2.4, label: "汇入" },
        { id: "e16-c-e", from: "N16_G3", to: "N16_G5", fromPort: "bottom", toPort: "top",    curve: true, color: "#db2777", width: 2.4, label: "跨支汇聚" },
        { id: "e16-d-e", from: "N16_G4", to: "N16_G5", fromPort: "right",  toPort: "left",   curve: true, color: "#10b981", width: 2.6, label: "流转" },
        { id: "e16-e-b", from: "N16_G5", to: "N16_G2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.6, label: "反馈成环", ctrl: [{ x: 964, y: 536 }, { x: 456, y: 536 }] },

        // 4. 骨架内声明的出口节点 -> 外部逻辑输出集合（逻辑聚合，内外分离）
        { id: "e16-c-out", from: "N16_G3", to: "N16_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.8, label: "逻辑聚合出口 1" },
        { id: "e16-d-out", from: "N16_G4", to: "N16_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.2, label: "逻辑聚合出口 2" },
        { id: "e16-e-out", from: "N16_G5", to: "N16_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.8, label: "逻辑聚合出口 3" },

        // 5. 智能体算子节点 <-> 内部智能体设计 <-> 智能体执行器
        { id: "e16-g-ag",  from: "N16_G3",  to: "N16_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "挂载智能体设计", ctrl: [{ x: 1120, y: 214 }, { x: 1410, y: 214 }] },
        { id: "e16-ag-rn", from: "N16_AG2", to: "N16_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 6. 骨架中“个别节点”按需向下连接 OfficeOS 系统底层工具与能力（骨架 × 系统真正接通！）
        { id: "e16-b-fs",  from: "N16_G2", to: "N16_OS_FS",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.4, label: "个别节点按需读写存储" },
        { id: "e16-d-id",  from: "N16_G4", to: "N16_OS_ID",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#d97706", width: 2.2, label: "按需校验权限/身份" },
        { id: "e16-a-tl",  from: "N16_G1", to: "N16_OS_TL",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#15803d", width: 2.4, label: "按需调底层工具", ctrl: [{ x: 444, y: 604 }, { x: 864, y: 604 }] },
        { id: "e16-e-net", from: "N16_G5", to: "N16_OS_NET", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "按需接网络/事件", ctrl: [{ x: 964, y: 616 }, { x: 1548, y: 616 }] },
        { id: "e16-os-rn", from: "N16_OS_SCH", to: "N16_RN2", fromPort: "top", toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.2, label: "底架调度执行器", ctrl: [{ x: 1196, y: 600 }, { x: 1596, y: 600 }] }
      ]
    }
  },
  {
    version: "V17",
    label: "V17 · 身份两级派生 + 6大系统底层完备收口 + 40+原件核心资产全部归位",
    meta: {
      title: "AIP × OfficeOS 全量收口架构图 · V17（身份两级派生 × 6 大系统底层）",
      subtitle: "主身份给整张骨架、骨架内自派子身份 · 对比 V1 与 40+ 原件补齐 AWBS/实时索引/知识总线/1%破防/TrustMesh/OTA/蓝图树七类文档",
      updatedAt: "2026-12-29 12:34"
    },
    graph: {
      groups: [
        // 顶部：整图掌控与演化面（作用于整张骨架计算图）
        {
          id: "G17_DK", organic: true, dashed: true,
          title: "整图掌控、观测与演化面（作用于整张骨架计算图，而非单个节点）",
          subtitle: "DebugKit 可视化/调试 + *.arch.json/活体蓝图树/文档七类/人话层 + 整图门禁与自主迭代（母体分化↔去分化）",
          x: 220, y: 20, w: 980, h: 126,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 左侧外部：逻辑输入口集合（骨架外部 · 可选挂反训练前端）
        {
          id: "G17_LIN", organic: true, dashed: true,
          title: "逻辑输入口集合（骨架外部）",
          subtitle: "逻辑聚合入口 · 有前端需求的 AIP 按需选配反训练交互面",
          x: 24, y: 248, w: 240, h: 274,
          bg: "#f0f9ff", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        },

        // ★ 正中央独立实体：纯粹的程序骨架计算图（获颁唯一主身份，内部自派子身份！）
        {
          id: "G17_GRAPH", organic: true, dashed: false,
          title: "★ 独立程序骨架（任意拓扑计算图 · 持唯一主身份，内部自派子身份）",
          subtitle: "OS 签发唯一主身份给整张骨架；骨架内部按需自派细粒度子身份（权限只减不增）；个别节点按需向下连接系统底层",
          x: 324, y: 206, w: 772, h: 368,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧外部：逻辑输出口集合（骨架外部 · 四大标准出口按需选配）
        {
          id: "G17_LOUT", organic: true, dashed: true,
          title: "逻辑输出口集合（骨架外部）",
          subtitle: "逻辑聚合出口组 · 成品 / /live/服务 / 跨AIP能力 / 回执与2FA封存",
          x: 1156, y: 248, w: 240, h: 274,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 最右侧独立平面 ①：内部智能体设计
        {
          id: "G17_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "仅与图中的“智能体算子”节点有关",
          x: 1456, y: 148, w: 296, h: 178,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 最右侧更底层独立平面 ②：智能体执行器
        {
          id: "G17_RUN", organic: true, dashed: true,
          title: "更底层：智能体执行器（只跟智能体有关）",
          subtitle: "Codex / Claude / 豆包 / OpenCode / Antigravity / Py",
          x: 1456, y: 384, w: 296, h: 158,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 最底层：OfficeOS 系统底层 · 6 大正交基础底座（全量 40+ 文档完备收口！）
        {
          id: "G17_OS", organic: true, dashed: false,
          title: "OfficeOS 系统底层 · 6 大正交基础底座（主身份给整张骨架 · 个别节点按需向下连接）",
          subtitle: "身份安全审计 · 存储目录与实时索引 · 标准知识总线 · 调度算力与底层工具 · 网络穿透与通信 · 制品分发OTA与防膨胀",
          x: 24, y: 668, w: 1728, h: 162,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：作用于整图的 DebugKit、文档蓝图与自主进化
        { id: "N17_DK_VIS", group: "G17_DK", shape: "pill",    x: 244, y: 60, w: 226, h: 64, title: "DebugKit · 整图可视化\n与逐节点 Debug", desc: "实时映射整张骨架计算图、单节点状态观测、断点与重跑", accent: "#0f766e", highlight: true },
        { id: "N17_DK_DOC", group: "G17_DK", shape: "pill",    x: 490, y: 60, w: 226, h: 64, title: "事实源 · 蓝图树\n文档七类 & 人话叠加层", desc: "*.arch.json 事实源 · 活体蓝图树 · 前台4类/后台3类文档 · human_summary 人话解说与右屏协同观测", accent: "#0d9488" },
        { id: "N17_DK_REQ", group: "G17_DK", shape: "hex",     x: 736, y: 58, w: 214, h: 68, title: "整图门禁 · 声明校验\n& 20 快照回滚", desc: "校验拓扑自洽、逻辑输入/输出声明与三层可追溯，不扩权留 20 快照，扩权必批", accent: "#059669" },
        { id: "N17_EVO",    group: "G17_DK", shape: "ellipse", x: 970, y: 54, w: 210, h: 74, title: "整图自主迭代进化\n（母体分化 ↔ 去分化）", desc: "直接改写整张计算图；支持母体向下分化特化 AIP 与实战经验向上去分化反哺母体", accent: "#7c3aed", highlight: true },

        // 左侧外部：逻辑输入集合 + 可选反训练前端面
        { id: "N17_IN",     group: "G17_LIN", shape: "ellipse", x: 44, y: 294, w: 200, h: 100, title: "逻辑输入口集合\n（对外统一逻辑入口）", desc: "逻辑聚合层，映射指向骨架内部被声明为入口的实际节点", accent: "#38bdf8", highlight: true },
        { id: "N17_FE_OPT", group: "G17_LIN", shape: "pill",    x: 44, y: 416, w: 200, h: 82,  title: "可选配：反训练前端面\n（锚点/编译/五端漂移）", desc: "有对人交互需求的 AIP 才选配：意图反训练、状态锚点、6项任务编译、30s首屏、双向待办与五端宿主漂移", accent: "#be185d" },

        // ★ 中央独立骨架计算图（内含“骨架内部分配子身份”特性 + 非线性任意计算图）
        { id: "N17_SUBID", group: "G17_GRAPH", shape: "hex",     x: 348, y: 242, w: 224, h: 52, title: "骨架内部分配子身份\n（oga_ / ogt_ · 只减不增）", desc: "核心设计特性：OS 把主身份给整张骨架，骨架内部再自行向各节点/智能体分配更细粒度的子身份", accent: "#d97706", highlight: true },
        { id: "N17_G1",    group: "G17_GRAPH", shape: "pill",    x: 356, y: 320, w: 162, h: 56, title: "节点 A（工具算子）", desc: "可声明为输入口；按需向下接底层工具与算力", accent: "#15803d" },
        { id: "N17_G2",    group: "G17_GRAPH", shape: "ellipse", x: 364, y: 454, w: 170, h: 58, title: "节点 B（智能体 α）", desc: "持骨架派发子身份；按需读写沙箱存储与 AWBS", accent: "#be185d" },
        { id: "N17_G3",    group: "G17_GRAPH", shape: "ellipse", x: 616, y: 246, w: 180, h: 58, title: "节点 C（智能体 β）", desc: "持骨架派发子身份；挂载内部智能体设计，也可直出", accent: "#db2777" },
        { id: "N17_G4",    group: "G17_GRAPH", shape: "hex",     x: 612, y: 364, w: 188, h: 58, title: "节点 D（嵌套子图）", desc: "内部嵌套子图与局部循环；按需接入知识总线", accent: "#0f766e" },
        { id: "N17_G5",    group: "G17_GRAPH", shape: "pill",    x: 882, y: 414, w: 176, h: 58, title: "节点 E（汇聚 / 分流）", desc: "汇聚多路结果；可回流成环，或按需接网络穿透与通信", accent: "#047857" },

        // 右侧外部：逻辑输出集合 + 四大标准出口
        { id: "N17_OUT",   group: "G17_LOUT", shape: "ellipse", x: 1176, y: 294, w: 200, h: 100, title: "逻辑输出口集合\n（对外统一逻辑出口组）", desc: "逻辑聚合层，收集骨架内部任意多个被声明为输出口的实际节点", accent: "#34d399", highlight: true },
        { id: "N17_OUT_4", group: "G17_LOUT", shape: "pill",    x: 1176, y: 416, w: 200, h: 82,  title: "四大标准出口（按需选配）\n成品 / /live/ / 跨AIP / 回执", desc: "A/B/C 三类原地成品 + /live/ 持续服务 + 跨 AIP 能力 + 信号回执与 2FA 私有封存", accent: "#059669" },

        // 最右侧独立平面：内部智能体 & 智能体执行器
        { id: "N17_AG1", group: "G17_AG",  shape: "pill", x: 1476, y: 190, w: 256, h: 52, title: "单 Agent 设计（指令/状态/子权）", desc: "挂载到图中智能体算子的内部要求", accent: "#be185d" },
        { id: "N17_AG2", group: "G17_AG",  shape: "pill", x: 1476, y: 256, w: 256, h: 52, title: "群组去噪与模型配比", desc: "98–99% 正向冲刷 + 1–2% 精准反例 + 异构制衡", accent: "#db2777" },
        { id: "N17_RN1", group: "G17_RUN", shape: "pill", x: 1476, y: 424, w: 256, h: 48, title: "CLI / 脚本执行器（Codex/Claude/豆包/Py）", desc: "只跟智能体有关，临时装载销毁", accent: "#1d4ed8" },
        { id: "N17_RN2", group: "G17_RUN", shape: "pill", x: 1476, y: 482, w: 256, h: 48, title: "IDE / 网页端执行器（Antigravity/Web）", desc: "换壳换端不留状态", accent: "#0284c7" },

        // 最底层：OfficeOS 6 大正交系统底座（全量完备，不重不漏！）
        { id: "N17_OS_ID",  group: "G17_OS", shape: "pill", x: 48,   y: 716, w: 268, h: 90, title: "① 身份、权限与安全审计\n主身份(1对N) · 2FA/1%破防\nWORM 审计 · TrustMesh 密钥", desc: "主身份签发给整张骨架；1%破防单一生效点状态机；异机不可篡改 WORM；TrustMesh 存免二验/取锁2FA", accent: "#d97706", highlight: true },
        { id: "N17_OS_FS",  group: "G17_OS", shape: "pill", x: 330,  y: 716, w: 268, h: 90, title: "② 存储、标准目录与实时索引\nAIOS-FHS 沙箱 · AWBS 防覆盖\nUSN/inotify 实时大索引", desc: "OS 受限分用户隔离 /work·/kb·/tmp·/sys；AWBS View/Changeset 防覆盖写；5-10s 内核事件实时索引", accent: "#0f766e" },
        { id: "N17_OS_KB",  group: "G17_OS", shape: "pill", x: 612,  y: 716, w: 268, h: 90, title: "③ 标准知识总线 /kb\nFTS5+向量 · 三SPI · 四档流向\n快热 0.01x + 慢冷 8h 代谢", desc: "global+ns/<app> 统一 Schema；Ingest/Recall/Metabolize 三 SPI；四档双向可控流向防泄露", accent: "#6d28d9" },
        { id: "N17_OS_CMP", group: "G17_OS", shape: "pill", x: 894,  y: 716, w: 268, h: 90, title: "④ 调度、算力与底层工具\n单租约/Watchdog · 4060 模型池\n外接弹药库 · 共用 MCP 工具", desc: "多机调度与超时回收、Pod 配额；常态0.01x/攻坚双档模型路由；Flow/Colab等弹药库与共用确定性工具", accent: "#dc2626" },
        { id: "N17_OS_NET", group: "G17_OS", shape: "pill", x: 1176, y: 716, w: 268, h: 90, title: "⑤ 网络承载、穿透与通信\n直连/EasyTier/CF · 四档同步\n/live/ 成果隧道 · MCP 总闸", desc: "三层互联承载网；strong/git/manifest/local 四档同步；成果原地驻留穿透 /live/；跨 AIP 事件总线", accent: "#0284c7" },
        { id: "N17_OS_GOV", group: "G17_OS", shape: "pill", x: 1458, y: 716, w: 268, h: 90, title: "⑥ 制品分发、OTA 与防膨胀\n签名 AIP 注册表 · 三摘要审批\nupdater OTA · 资源防膨胀巡检", desc: "/aip/registry 固定信任根验签分发；app_register 三摘要审批；逐机 OTA 健康签收；4060/磁盘防膨胀巡检", accent: "#475569" }
      ],

      edges: [
        // 1. 顶部整图掌控 -> 直接落到整张骨架计算图容器边界 G17_GRAPH
        { id: "e17-dk-vis", from: "N17_DK_VIS", to: "G17_GRAPH", fromPort: "bottom", toPort: "top", toX: 480, curve: true, bidirectional: true, color: "#0f766e", width: 2.8, label: "整图可视化 & Debug" },
        { id: "e17-dk-req", from: "N17_DK_REQ", to: "G17_GRAPH", fromPort: "bottom", toPort: "top", toX: 710, curve: true, color: "#059669", width: 2.6, label: "整图门禁与约束" },
        { id: "e17-evo-gr", from: "N17_EVO",    to: "G17_GRAPH", fromPort: "bottom", toPort: "top", toX: 940, curve: true, color: "#7c3aed", width: 3.0, label: "整图自主迭代改变" },
        { id: "e17-ev-dk",  from: "N17_EVO",    to: "N17_DK_REQ", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.2, label: "过门禁" },
        { id: "e17-doc-vs", from: "N17_DK_DOC", to: "N17_DK_VIS", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#0d9488", width: 1.8, label: "" },

        // 2. 逻辑输入外置 -> 骨架内声明的入口节点
        { id: "e17-fe-in", from: "N17_FE_OPT", to: "N17_IN", fromPort: "top",   toPort: "bottom", curve: true, dashed: true, color: "#be185d", label: "可选挂接" },
        { id: "e17-in-a",  from: "N17_IN",     to: "N17_G1", fromPort: "right", toPort: "left",   curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 1" },
        { id: "e17-in-b",  from: "N17_IN",     to: "N17_G2", fromPort: "right", toPort: "left",   curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 2" },

        // 3. 骨架内部：自派子身份 + 非线性任意拓扑
        { id: "e17-sid-b", from: "N17_SUBID", to: "N17_G2", fromPort: "bottom", toPort: "top",    curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份", ctrl: [{ x: 338, y: 380 }, { x: 344, y: 420 }] },
        { id: "e17-sid-c", from: "N17_SUBID", to: "N17_G3", fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份" },
        { id: "e17-a-c",   from: "N17_G1",    to: "N17_G3", fromPort: "right",  toPort: "left",   curve: true, color: "#4ade80", width: 2.6, label: "分叉" },
        { id: "e17-a-d",   from: "N17_G1",    to: "N17_G4", fromPort: "bottom", toPort: "left",   curve: true, color: "#4ade80", width: 2.4, label: "并发" },
        { id: "e17-b-d",   from: "N17_G2",    to: "N17_G4", fromPort: "right",  toPort: "bottom", curve: true, color: "#f472b6", width: 2.4, label: "汇入" },
        { id: "e17-c-e",   from: "N17_G3",    to: "N17_G5", fromPort: "bottom", toPort: "top",    curve: true, color: "#db2777", width: 2.4, label: "跨支汇聚" },
        { id: "e17-d-e",   from: "N17_G4",    to: "N17_G5", fromPort: "right",  toPort: "left",   curve: true, color: "#10b981", width: 2.6, label: "流转" },
        { id: "e17-e-b",   from: "N17_G5",    to: "N17_G2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.6, label: "反馈成环", ctrl: [{ x: 970, y: 550 }, { x: 448, y: 550 }] },

        // 4. 骨架内声明的出口节点 -> 逻辑输出外置
        { id: "e17-c-out", from: "N17_G3",  to: "N17_OUT",   fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 1" },
        { id: "e17-d-out", from: "N17_G4",  to: "N17_OUT",   fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.0, label: "逻辑出口 2" },
        { id: "e17-e-out", from: "N17_G5",  to: "N17_OUT",   fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 3" },
        { id: "e17-o-4",   from: "N17_OUT", to: "N17_OUT_4", fromPort: "bottom", toPort: "top",  curve: true, dashed: true, color: "#059669", label: "选配形态" },

        // 5. 智能体算子 <-> 内部智能体设计 <-> 智能体执行器
        { id: "e17-g-ag",  from: "N17_G3",  to: "N17_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "挂载智能体设计", ctrl: [{ x: 1120, y: 214 }, { x: 1420, y: 214 }] },
        { id: "e17-ag-rn", from: "N17_AG2", to: "N17_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 6. 核心特性①：主身份由底层直接签发给“整张骨架容器 G17_GRAPH”！
        { id: "e17-id-gr", from: "N17_OS_ID", to: "G17_GRAPH", fromPort: "top", toPort: "bottom", toX: 372, curve: true, color: "#d97706", width: 3.0, label: "签发唯一主身份给整张骨架" },

        // 7. 核心特性②：骨架内“个别节点”按需向下直连 OfficeOS 底层能力！
        { id: "e17-b-fs",   from: "N17_G2",     to: "N17_OS_FS",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "按需读写沙箱/AWBS" },
        { id: "e17-d-kb",   from: "N17_G4",     to: "N17_OS_KB",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.2, label: "按需接知识总线" },
        { id: "e17-a-cmp",  from: "N17_G1",     to: "N17_OS_CMP", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#dc2626", width: 2.2, label: "按需调工具/算力", ctrl: [{ x: 437, y: 618 }, { x: 1028, y: 618 }] },
        { id: "e17-e-net",  from: "N17_G5",     to: "N17_OS_NET", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "按需接穿透/通信", ctrl: [{ x: 970, y: 632 }, { x: 1310, y: 632 }] },
        { id: "e17-cmp-rn", from: "N17_OS_CMP", to: "N17_RN2",    fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.0, label: "底架调度执行器", ctrl: [{ x: 1120, y: 604 }, { x: 1604, y: 604 }] },
        { id: "e17-gov-gr", from: "N17_OS_GOV", to: "G17_GRAPH",  fromPort: "top",    toPort: "bottom", toX: 1054, curve: true, dashed: true, color: "#475569", width: 2.2, label: "制品签收/OTA/回滚", ctrl: [{ x: 1592, y: 626 }, { x: 1054, y: 626 }] }
      ]
    }
  },
  {
    version: "V18",
    label: "V18 · 通用底座抽象版：剥离具体实现与方法论私货，底层纯化为 6 大通用系统级接口与挂载点",
    meta: {
      title: "AIP × 通用 AI 系统架构图 · V18（底座接口与方法论彻底分离）",
      subtitle: "底层只提供系统级接口与挂载点（不限实现、不绑策略）· 输入输出通道衔接底层 · DebugKit 与进化作用于整图 · 我们的方案只是其中一种可插拔实现",
      updatedAt: "2026-12-29 12:41"
    },
    graph: {
      groups: [
        // 顶部：作用于整张骨架计算图的 DebugKit（含固定组件）与自主进化
        {
          id: "G18_DK", organic: true, dashed: true,
          title: "整图掌控与演化面（作用于整张骨架计算图，不绑定任何具体业务方法论）",
          subtitle: "DebugKit 整图可视化与调试 · 固定组件库与输入/输出声明校验 · 整图约束与快照回滚 · 自主/可控进化",
          x: 220, y: 20, w: 980, h: 120,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 左侧外部：逻辑输入口集合（衔接系统底层输入通道，不限前端形态）
        {
          id: "G18_LIN", organic: true, dashed: true,
          title: "逻辑输入口集合（骨架外部）",
          subtitle: "逻辑聚合入口 · 衔接系统底层通信/事件/存储通道，不限制外部交互形态",
          x: 24, y: 244, w: 240, h: 274,
          bg: "#f0f9ff", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        },

        // ★ 正中央独立实体：纯粹的程序骨架计算图
        {
          id: "G18_GRAPH", organic: true, dashed: false,
          title: "★ 独立程序骨架（任意拓扑计算图 · 持唯一主身份，内部自派子身份）",
          subtitle: "拓扑形态完全自由（不限线性）· 主身份由系统签发给整图，图内自行派生子身份 · 个别节点按需向下接入系统挂载点",
          x: 324, y: 204, w: 772, h: 368,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧外部：逻辑输出口集合（衔接系统底层输出通道，克制通用）
        {
          id: "G18_LOUT", organic: true, dashed: true,
          title: "逻辑输出口集合（骨架外部）",
          subtitle: "逻辑聚合出口组 · 贴近底层原语的基础输出通道，不强加业务规范",
          x: 1156, y: 244, w: 240, h: 274,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 最右侧独立平面 ①：内部智能体设计（去私货，纯通用）
        {
          id: "G18_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "仅与图中的“智能体算子”节点有关（具体方法论由开发者自定）",
          x: 1456, y: 148, w: 296, h: 178,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 最右侧更底层独立平面 ②：智能体执行器（只跟智能体有关）
        {
          id: "G18_RUN", organic: true, dashed: true,
          title: "更底层：智能体执行器（只跟智能体有关）",
          subtitle: "任意 CLI / 脚本 / 容器 / IDE / 网页 / API 运行壳",
          x: 1456, y: 384, w: 296, h: 158,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 最底层：通用 AI 系统底层 · 6 大系统级接口与挂载点（底座 ≠ 具体实施方案！）
        {
          id: "G18_OS", organic: true, dashed: false,
          title: "通用 AI 系统底层 · 6 大系统级接口与挂载点（只定接口与挂载点 · 具体实现与策略全部可插拔）",
          subtitle: "系统底座允许任何实现接入（从极简裸奔到高安全治理均可）；我们的 OfficeOS 方案只是挂载在这套接口上的参考实现",
          x: 24, y: 668, w: 1728, h: 152,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：作用于整图的 DebugKit（含固定组件）与进化
        { id: "N18_DK_VIS", group: "G18_DK", shape: "pill",    x: 244, y: 58, w: 224, h: 60, title: "DebugKit · 整图可视化\n与逐节点 Debug", desc: "对整张骨架计算图做实时可视化映射、全图观测、断点与重跑", accent: "#0f766e", highlight: true },
        { id: "N18_DK_CMP", group: "G18_DK", shape: "pill",    x: 488, y: 58, w: 224, h: 60, title: "固定组件库 & 声明校验\n（标准图原语 / 输入输出口）", desc: "管理程序固定基础组件与图声明规范，校验输入/输出口聚合与连通性", accent: "#0d9488" },
        { id: "N18_DK_SNP", group: "G18_DK", shape: "hex",     x: 732, y: 56, w: 214, h: 64, title: "整图结构约束\n& 版本快照回滚", desc: "对整张骨架计算图的变更做结构自洽校验，并支持版本快照回滚", accent: "#059669" },
        { id: "N18_EVO",    group: "G18_DK", shape: "ellipse", x: 966, y: 52, w: 210, h: 72, title: "整图自主 / 可控进化\n（演化骨架计算图）", desc: "按外部控制策略自主或手动改写整张计算图的节点、拓扑与配置", accent: "#7c3aed", highlight: true },

        // 左侧外部：逻辑输入集合 + 贴近底层的基础输入通道
        { id: "N18_IN",    group: "G18_LIN", shape: "ellipse", x: 44, y: 288, w: 200, h: 98, title: "逻辑输入口集合\n（对外统一逻辑入口）", desc: "逻辑聚合层，映射指向骨架内部被声明为入口的实际节点", accent: "#38bdf8", highlight: true },
        { id: "N18_IN_CH", group: "G18_LIN", shape: "pill",    x: 44, y: 408, w: 200, h: 84, title: "基础输入通道（接底层）\n调用 / 事件 / 数据流 / 交互", desc: "与底层网络/存储/事件接口衔接；上层交互形态完全自由，不作任何限定", accent: "#0284c7" },

        // ★ 中央独立骨架计算图（主身份由系统给整图，内部自派子身份 + 非线性任意拓扑）
        { id: "N18_SUBID", group: "G18_GRAPH", shape: "hex",     x: 348, y: 240, w: 224, h: 52, title: "骨架内部分配子身份\n（权限只减不增）", desc: "核心设计特性：系统把唯一主身份给整张骨架，骨架内部按需自行给节点分配子身份", accent: "#d97706", highlight: true },
        { id: "N18_G1",    group: "G18_GRAPH", shape: "pill",    x: 356, y: 318, w: 162, h: 56, title: "节点 A（确定性算子）", desc: "按需向下接入底层工具或算力接口", accent: "#15803d" },
        { id: "N18_G2",    group: "G18_GRAPH", shape: "ellipse", x: 364, y: 452, w: 170, h: 58, title: "节点 B（智能体 α）", desc: "持骨架派发子身份；按需接入底层存储挂载点", accent: "#be185d" },
        { id: "N18_G3",    group: "G18_GRAPH", shape: "ellipse", x: 616, y: 244, w: 180, h: 58, title: "节点 C（智能体 β）", desc: "持骨架派发子身份；挂载内部智能体设计，也可声明输出", accent: "#db2777" },
        { id: "N18_G4",    group: "G18_GRAPH", shape: "hex",     x: 612, y: 362, w: 188, h: 58, title: "节点 D（嵌套子图）", desc: "内部嵌套子计算图；按需接入记忆与知识挂载点", accent: "#0f766e" },
        { id: "N18_G5",    group: "G18_GRAPH", shape: "pill",    x: 882, y: 412, w: 176, h: 58, title: "节点 E（汇聚 / 分流）", desc: "汇聚多路分支；可回流成环，或按需接入网络与通信接口", accent: "#047857" },

        // 右侧外部：逻辑输出集合 + 贴近底层的基础输出通道
        { id: "N18_OUT",    group: "G18_LOUT", shape: "ellipse", x: 1176, y: 288, w: 200, h: 98, title: "逻辑输出口集合\n（对外统一逻辑出口组）", desc: "逻辑聚合层，收集骨架内部任意多个被声明为输出口的实际节点", accent: "#34d399", highlight: true },
        { id: "N18_OUT_CH", group: "G18_LOUT", shape: "pill",    x: 1176, y: 408, w: 200, h: 84, title: "基础输出通道（接底层）\n产物 / 服务 / 跨应用 / 信号", desc: "克制品位，直接对应底层存储/网络/通信原语，不强加业务格式", accent: "#059669" },

        // 最右侧独立平面：内部智能体 & 智能体执行器（去私货，纯通用）
        { id: "N18_AG1", group: "G18_AG",  shape: "pill", x: 1476, y: 190, w: 256, h: 52, title: "单 Agent 定义（指令/状态/子身份）", desc: "挂载到图中智能体算子的内部定义，不限具体写法", accent: "#be185d" },
        { id: "N18_AG2", group: "G18_AG",  shape: "pill", x: 1476, y: 256, w: 256, h: 52, title: "多 Agent 协作与模型选型", desc: "协作方式、去噪与模型配比均由开发者按需设计", accent: "#db2777" },
        { id: "N18_RN1", group: "G18_RUN", shape: "pill", x: 1476, y: 424, w: 256, h: 48, title: "CLI / 脚本 / 容器执行器", desc: "只跟智能体有关，随时替换不占应用状态", accent: "#1d4ed8" },
        { id: "N18_RN2", group: "G18_RUN", shape: "pill", x: 1476, y: 482, w: 256, h: 48, title: "IDE / 网页 / API 执行器", desc: "换壳换端不换智能体身份与状态", accent: "#0284c7" },

        // 最底层：6 大通用系统级接口与挂载点（彻底剥离具体实施方案！）
        { id: "N18_OS_ID",  group: "G18_OS", shape: "pill", x: 48,   y: 716, w: 268, h: 82, title: "① 身份与权限接口\n主身份签发 · 权限校验\n凭据与审计挂载点", desc: "向整张骨架签发主身份；具体安全级别（极简裸奔或 2FA/破防/WORM）由插件实现决定", accent: "#d97706", highlight: true },
        { id: "N18_OS_FS",  group: "G18_OS", shape: "pill", x: 330,  y: 716, w: 268, h: 82, title: "② 存储与目录挂载点\n标准目录隔离 · 原子读写\n文件与全局索引挂载点", desc: "提供标准目录与防覆盖/索引挂载点；底层用本地盘、AWBS 还是对象存储可自由替换", accent: "#0f766e" },
        { id: "N18_OS_KB",  group: "G18_OS", shape: "pill", x: 612,  y: 716, w: 268, h: 82, title: "③ 记忆与知识挂载点\n共享知识存取 · 检索接口\n流向与代谢策略可插拔", desc: "只提供读写检索挂载点；用什么索引、多久整理、是否共享完全由具体实现决定", accent: "#6d28d9" },
        { id: "N18_OS_CMP", group: "G18_OS", shape: "pill", x: 894,  y: 716, w: 268, h: 82, title: "④ 调度、算力与工具接口\n进程/沙箱调度 · 模型路由\n底层工具与外部资源挂载点", desc: "提供调度、模型调用与底层工具接口；具体调度频率、预算与模型池由实现决定", accent: "#dc2626" },
        { id: "N18_OS_NET", group: "G18_OS", shape: "pill", x: 1176, y: 716, w: 268, h: 82, title: "⑤ 网络与通信接口\n服务暴露 · 跨机同步\n跨应用调用与事件总线", desc: "提供通信与暴露接口；底层走公网直连、组网还是隧道完全由宿主环境决定", accent: "#0284c7" },
        { id: "N18_OS_PKG", group: "G18_OS", shape: "pill", x: 1458, y: 716, w: 268, h: 82, title: "⑥ 包管理与生命周期接口\n应用注册分发 · 版本切换\n更新回滚与资源监控挂载点", desc: "提供安装、启停、升版回滚与资源监控挂载点；具体审批与更新渠道可自由接入", accent: "#475569" }
      ],

      edges: [
        // 1. 顶部整图掌控 -> 直接落到整张骨架计算图容器边界 G18_GRAPH
        { id: "e18-dk-vis", from: "N18_DK_VIS", to: "G18_GRAPH", fromPort: "bottom", toPort: "top", toX: 480, curve: true, bidirectional: true, color: "#0f766e", width: 2.8, label: "整图可视化 & Debug" },
        { id: "e18-dk-snp", from: "N18_DK_SNP", to: "G18_GRAPH", fromPort: "bottom", toPort: "top", toX: 710, curve: true, color: "#059669", width: 2.6, label: "整图约束与快照" },
        { id: "e18-evo-gr", from: "N18_EVO",    to: "G18_GRAPH", fromPort: "bottom", toPort: "top", toX: 940, curve: true, color: "#7c3aed", width: 3.0, label: "整图迭代进化" },
        { id: "e18-ev-snp", from: "N18_EVO",    to: "N18_DK_SNP", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.2, label: "过约束" },
        { id: "e18-cmp-vs", from: "N18_DK_CMP", to: "N18_DK_VIS", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#0d9488", width: 1.8, label: "" },

        // 2. 逻辑输入外置 -> 骨架内声明的入口节点；底层通道衔接
        { id: "e18-ch-in", from: "N18_IN_CH", to: "N18_IN", fromPort: "top",   toPort: "bottom", curve: true, color: "#0284c7", label: "通道接入" },
        { id: "e18-in-a",  from: "N18_IN",    to: "N18_G1", fromPort: "right", toPort: "left",   curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 1" },
        { id: "e18-in-b",  from: "N18_IN",    to: "N18_G2", fromPort: "right", toPort: "left",   curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 2" },

        // 3. 骨架内部：自派子身份 + 非线性任意拓扑
        { id: "e18-sid-b", from: "N18_SUBID", to: "N18_G2", fromPort: "bottom", toPort: "top",    curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份", ctrl: [{ x: 338, y: 378 }, { x: 344, y: 418 }] },
        { id: "e18-sid-c", from: "N18_SUBID", to: "N18_G3", fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份" },
        { id: "e18-a-c",   from: "N18_G1",    to: "N18_G3", fromPort: "right",  toPort: "left",   curve: true, color: "#4ade80", width: 2.6, label: "分叉" },
        { id: "e18-a-d",   from: "N18_G1",    to: "N18_G4", fromPort: "bottom", toPort: "left",   curve: true, color: "#4ade80", width: 2.4, label: "并发" },
        { id: "e18-b-d",   from: "N18_G2",    to: "N18_G4", fromPort: "right",  toPort: "bottom", curve: true, color: "#f472b6", width: 2.4, label: "汇入" },
        { id: "e18-c-e",   from: "N18_G3",    to: "N18_G5", fromPort: "bottom", toPort: "top",    curve: true, color: "#db2777", width: 2.4, label: "跨支汇聚" },
        { id: "e18-d-e",   from: "N18_G4",    to: "N18_G5", fromPort: "right",  toPort: "left",   curve: true, color: "#10b981", width: 2.6, label: "流转" },
        { id: "e18-e-b",   from: "N18_G5",    to: "N18_G2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.6, label: "反馈成环", ctrl: [{ x: 970, y: 548 }, { x: 448, y: 548 }] },

        // 4. 骨架内声明的出口节点 -> 逻辑输出外置；底层通道衔接
        { id: "e18-c-out", from: "N18_G3",  to: "N18_OUT",    fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 1" },
        { id: "e18-d-out", from: "N18_G4",  to: "N18_OUT",    fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.0, label: "逻辑出口 2" },
        { id: "e18-e-out", from: "N18_G5",  to: "N18_OUT",    fromPort: "right",  toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 3" },
        { id: "e18-o-ch",  from: "N18_OUT", to: "N18_OUT_CH", fromPort: "bottom", toPort: "top",  curve: true, color: "#059669", label: "通道输出" },

        // 5. 智能体算子 <-> 内部智能体设计 <-> 智能体执行器
        { id: "e18-g-ag",  from: "N18_G3",  to: "N18_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "挂载智能体设计", ctrl: [{ x: 1120, y: 214 }, { x: 1420, y: 214 }] },
        { id: "e18-ag-rn", from: "N18_AG2", to: "N18_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 6. 逻辑输入/输出通道 <-> 系统底层接口（输入出口与系统底层有关联！）
        { id: "e18-in-os",  from: "N18_OS_NET", to: "N18_IN_CH",  fromPort: "top", toPort: "bottom", curve: true, dashed: true, color: "#0284c7", width: 1.8, label: "底层输入通道", ctrl: [{ x: 1200, y: 600 }, { x: 144, y: 600 }] },
        { id: "e18-out-os", from: "N18_OUT_CH", to: "N18_OS_NET", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#059669", width: 2.2, label: "底层输出通道" },

        // 7. 主身份由系统底层签发给整张骨架 + 个别节点按需向下连接底层挂载点
        { id: "e18-id-gr",  from: "N18_OS_ID",  to: "G18_GRAPH",  fromPort: "top",    toPort: "bottom", toX: 372, curve: true, color: "#d97706", width: 3.0, label: "签发唯一主身份给整张骨架" },
        { id: "e18-b-fs",   from: "N18_G2",     to: "N18_OS_FS",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "按需接存储挂载点" },
        { id: "e18-d-kb",   from: "N18_G4",     to: "N18_OS_KB",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.2, label: "按需接记忆/知识" },
        { id: "e18-a-cmp",  from: "N18_G1",     to: "N18_OS_CMP", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#dc2626", width: 2.2, label: "按需调工具/算力", ctrl: [{ x: 437, y: 622 }, { x: 1028, y: 622 }] },
        { id: "e18-e-net",  from: "N18_G5",     to: "N18_OS_NET", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "按需接网络/通信", ctrl: [{ x: 970, y: 636 }, { x: 1310, y: 636 }] },
        { id: "e18-cmp-rn", from: "N18_OS_CMP", to: "N18_RN2",    fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.0, label: "调度执行器", ctrl: [{ x: 1120, y: 608 }, { x: 1604, y: 608 }] },
        { id: "e18-pkg-gr", from: "N18_OS_PKG", to: "G18_GRAPH",  fromPort: "top",    toPort: "bottom", toX: 1054, curve: true, dashed: true, color: "#475569", width: 2.2, label: "包管理/启停/回滚", ctrl: [{ x: 1592, y: 626 }, { x: 1054, y: 626 }] }
      ]
    }
  },
  {
    version: "V19",
    label: "V19 · AIP 通用核心架构终版定稿（极简纯净：不限定输入输出形态、去声明校验冗余、6 大通用底座接口定型）",
    meta: {
      title: "AIP × 通用 AI 系统核心架构图 · V19（终版定稿）",
      subtitle: "程序骨架 = 任意拓扑计算图（持主身份、内部自派子身份）· 逻辑输入/输出外置且不作任何形态限定 · DebugKit 与进化作用于整图 · 6 大通用系统级接口与挂载点",
      updatedAt: "2026-12-29 12:48"
    },
    graph: {
      groups: [
        // 顶部：作用于整张骨架计算图的 DebugKit（含固定组件）与自主进化
        {
          id: "G19_DK", organic: true, dashed: true,
          title: "整图掌控与演化面（作用于整张骨架计算图）",
          subtitle: "DebugKit 整图可视化与 Debug · 程序固定组件库 · 整图约束与快照回滚 · 自主/可控进化",
          x: 220, y: 20, w: 980, h: 116,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 左侧外部：逻辑输入口集合（不作任何形态限定）
        {
          id: "G19_LIN", organic: true, dashed: true,
          title: "逻辑输入口集合（骨架外部）",
          subtitle: "逻辑聚合入口 · 不限定任何具体输入形态",
          x: 24, y: 274, w: 240, h: 210,
          bg: "#f0f9ff", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        },

        // ★ 正中央独立实体：纯粹的程序骨架计算图
        {
          id: "G19_GRAPH", organic: true, dashed: false,
          title: "★ 独立程序骨架（任意拓扑计算图 · 持唯一主身份，内部自派子身份）",
          subtitle: "拓扑形态完全自由 · 主身份由系统签发给整图，图内自行派生子身份 · 个别节点按需向下接入系统挂载点",
          x: 324, y: 204, w: 772, h: 368,
          bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
        },

        // 右侧外部：逻辑输出口集合（不作任何形态限定）
        {
          id: "G19_LOUT", organic: true, dashed: true,
          title: "逻辑输出口集合（骨架外部）",
          subtitle: "逻辑聚合出口组 · 不限定任何具体输出形态",
          x: 1156, y: 274, w: 240, h: 210,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 最右侧独立平面 ①：内部智能体设计
        {
          id: "G19_AG", organic: true, dashed: true,
          title: "独立平面：内部智能体设计",
          subtitle: "仅与图中的“智能体算子”节点有关",
          x: 1456, y: 148, w: 296, h: 178,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },

        // 最右侧更底层独立平面 ②：智能体执行器
        {
          id: "G19_RUN", organic: true, dashed: true,
          title: "更底层：智能体执行器（只跟智能体有关）",
          subtitle: "任意 CLI / 脚本 / 容器 / IDE / 网页 / API 运行壳",
          x: 1456, y: 384, w: 296, h: 158,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
        },

        // 最底层：通用 AI 系统底层 · 6 大系统级接口与挂载点
        {
          id: "G19_OS", organic: true, dashed: false,
          title: "通用 AI 系统底层 · 6 大系统级接口与挂载点（只定接口与挂载点 · 具体实现与策略全部可插拔）",
          subtitle: "底座不限制任何上层写法或安全/调度策略；我们的实施方案仅是挂载在这套接口上的参考实现",
          x: 24, y: 668, w: 1728, h: 152,
          bg: "#1e293b", border: "#94a3b8", headerBg: "#0f172a", titleColor: "#38bdf8"
        }
      ],

      nodes: [
        // 顶部：作用于整图的 DebugKit（含固定组件）与进化
        { id: "N19_DK_VIS", group: "G19_DK", shape: "pill",    x: 244, y: 56, w: 224, h: 58, title: "DebugKit · 整图可视化\n与逐节点 Debug", desc: "对整张骨架计算图做实时可视化映射、全图观测、断点与重跑", accent: "#0f766e", highlight: true },
        { id: "N19_DK_CMP", group: "G19_DK", shape: "pill",    x: 488, y: 56, w: 224, h: 58, title: "程序固定组件库\n（标准图原语与基础组件）", desc: "沉淀可复用的确定性图原语与基础固定组件", accent: "#0d9488" },
        { id: "N19_DK_SNP", group: "G19_DK", shape: "hex",     x: 732, y: 54, w: 214, h: 62, title: "整图结构约束\n& 版本快照回滚", desc: "保障整张骨架计算图变更自洽，支持任意版本快照回滚", accent: "#059669" },
        { id: "N19_EVO",    group: "G19_DK", shape: "ellipse", x: 966, y: 50, w: 210, h: 70, title: "整图自主 / 可控进化\n（演化骨架计算图）", desc: "按控制策略自主或手动改写整张计算图的节点、拓扑与配置", accent: "#7c3aed", highlight: true },

        // 左侧外部：纯粹的逻辑输入口集合（不作任何限定）
        { id: "N19_IN", group: "G19_LIN", shape: "ellipse", x: 44, y: 326, w: 200, h: 118, title: "逻辑输入口集合\n（对外统一逻辑入口）", desc: "逻辑聚合层，映射指向骨架内部被声明为入口的实际节点，不限定任何外部形态", accent: "#38bdf8", highlight: true },

        // ★ 中央独立骨架计算图（主身份给整图，内部自派子身份 + 非线性任意拓扑）
        { id: "N19_SUBID", group: "G19_GRAPH", shape: "hex",     x: 348, y: 240, w: 224, h: 52, title: "骨架内部分配子身份\n（权限只减不增）", desc: "核心设计特性：系统把唯一主身份给整张骨架，骨架内部按需自行给节点分配子身份", accent: "#d97706", highlight: true },
        { id: "N19_G1",    group: "G19_GRAPH", shape: "pill",    x: 356, y: 318, w: 162, h: 56, title: "节点 A（确定性算子）", desc: "按需向下接入底层工具或算力接口", accent: "#15803d" },
        { id: "N19_G2",    group: "G19_GRAPH", shape: "ellipse", x: 364, y: 452, w: 170, h: 58, title: "节点 B（智能体 α）", desc: "持骨架派发子身份；按需接入底层存储挂载点", accent: "#be185d" },
        { id: "N19_G3",    group: "G19_GRAPH", shape: "ellipse", x: 616, y: 244, w: 180, h: 58, title: "节点 C（智能体 β）", desc: "持骨架派发子身份；挂载内部智能体设计，也可声明输出", accent: "#db2777" },
        { id: "N19_G4",    group: "G19_GRAPH", shape: "hex",     x: 612, y: 362, w: 188, h: 58, title: "节点 D（嵌套子图）", desc: "内部嵌套子计算图；按需接入记忆与知识挂载点", accent: "#0f766e" },
        { id: "N19_G5",    group: "G19_GRAPH", shape: "pill",    x: 882, y: 412, w: 176, h: 58, title: "节点 E（汇聚 / 分流）", desc: "汇聚多路分支；可回流成环，或按需接入网络与通信接口", accent: "#047857" },

        // 右侧外部：纯粹的逻辑输出口集合（不作任何限定）
        { id: "N19_OUT", group: "G19_LOUT", shape: "ellipse", x: 1176, y: 326, w: 200, h: 118, title: "逻辑输出口集合\n（对外统一逻辑出口组）", desc: "逻辑聚合层，收集骨架内部任意多个被声明为输出口的实际节点，不限定任何输出形态", accent: "#34d399", highlight: true },

        // 最右侧独立平面：内部智能体 & 智能体执行器
        { id: "N19_AG1", group: "G19_AG",  shape: "pill", x: 1476, y: 190, w: 256, h: 52, title: "单 Agent 定义（指令/状态/子身份）", desc: "挂载到图中智能体算子的内部定义，不限具体写法", accent: "#be185d" },
        { id: "N19_AG2", group: "G19_AG",  shape: "pill", x: 1476, y: 256, w: 256, h: 52, title: "多 Agent 协作与模型选型", desc: "协作方式与模型配比均由开发者按需设计", accent: "#db2777" },
        { id: "N19_RN1", group: "G19_RUN", shape: "pill", x: 1476, y: 424, w: 256, h: 48, title: "CLI / 脚本 / 容器执行器", desc: "只跟智能体有关，随时替换不占应用状态", accent: "#1d4ed8" },
        { id: "N19_RN2", group: "G19_RUN", shape: "pill", x: 1476, y: 482, w: 256, h: 48, title: "IDE / 网页 / API 执行器", desc: "换壳换端不换智能体身份与状态", accent: "#0284c7" },

        // 最底层：6 大通用系统级接口与挂载点
        { id: "N19_OS_ID",  group: "G19_OS", shape: "pill", x: 48,   y: 716, w: 268, h: 82, title: "① 身份与权限接口\n主身份签发 · 权限校验\n凭据与审计挂载点", desc: "向整张骨架签发主身份；具体安全策略由插件实现决定", accent: "#d97706", highlight: true },
        { id: "N19_OS_FS",  group: "G19_OS", shape: "pill", x: 330,  y: 716, w: 268, h: 82, title: "② 存储与目录挂载点\n标准目录隔离 · 原子读写\n文件与全局索引挂载点", desc: "提供标准目录与原子读写/索引挂载点；底层存储引擎可自由替换", accent: "#0f766e" },
        { id: "N19_OS_KB",  group: "G19_OS", shape: "pill", x: 612,  y: 716, w: 268, h: 82, title: "③ 记忆与知识挂载点\n共享知识存取 · 检索接口\n流向与代谢策略可插拔", desc: "只提供读写检索挂载点；策略与生命周期完全由实现决定", accent: "#6d28d9" },
        { id: "N19_OS_CMP", group: "G19_OS", shape: "pill", x: 894,  y: 716, w: 268, h: 82, title: "④ 调度、算力与工具接口\n进程/沙箱调度 · 模型路由\n底层工具与外部资源挂载点", desc: "提供调度、模型调用与底层工具接口；具体调度策略与模型池可插拔", accent: "#dc2626" },
        { id: "N19_OS_NET", group: "G19_OS", shape: "pill", x: 1176, y: 716, w: 268, h: 82, title: "⑤ 网络与通信接口\n服务暴露 · 跨机同步\n跨应用调用与事件总线", desc: "提供通信与暴露接口；底层传输方式由宿主环境决定", accent: "#0284c7" },
        { id: "N19_OS_PKG", group: "G19_OS", shape: "pill", x: 1458, y: 716, w: 268, h: 82, title: "⑥ 包管理与生命周期接口\n应用注册分发 · 版本切换\n更新回滚与资源监控挂载点", desc: "提供安装、启停、升版回滚与资源监控挂载点；具体策略可插拔", accent: "#475569" }
      ],

      edges: [
        // 1. 顶部整图掌控 -> 直接落到整张骨架计算图容器边界 G19_GRAPH
        { id: "e19-dk-vis", from: "N19_DK_VIS", to: "G19_GRAPH", fromPort: "bottom", toPort: "top", toX: 480, curve: true, bidirectional: true, color: "#0f766e", width: 2.8, label: "整图可视化 & Debug" },
        { id: "e19-dk-snp", from: "N19_DK_SNP", to: "G19_GRAPH", fromPort: "bottom", toPort: "top", toX: 710, curve: true, color: "#059669", width: 2.6, label: "整图约束与快照" },
        { id: "e19-evo-gr", from: "N19_EVO",    to: "G19_GRAPH", fromPort: "bottom", toPort: "top", toX: 940, curve: true, color: "#7c3aed", width: 3.0, label: "整图迭代进化" },
        { id: "e19-ev-snp", from: "N19_EVO",    to: "N19_DK_SNP", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#7c3aed", width: 2.2, label: "过约束" },
        { id: "e19-cmp-vs", from: "N19_DK_CMP", to: "N19_DK_VIS", fromPort: "left",  toPort: "right", curve: true, bidirectional: true, color: "#0d9488", width: 1.8, label: "" },

        // 2. 逻辑输入外置 -> 骨架内声明的入口节点
        { id: "e19-in-a", from: "N19_IN", to: "N19_G1", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 1" },
        { id: "e19-in-b", from: "N19_IN", to: "N19_G2", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#38bdf8", width: 2.6, label: "逻辑入口 2" },

        // 3. 骨架内部：自派子身份 + 非线性任意拓扑
        { id: "e19-sid-b", from: "N19_SUBID", to: "N19_G2", fromPort: "bottom", toPort: "top",    curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份", ctrl: [{ x: 338, y: 378 }, { x: 344, y: 418 }] },
        { id: "e19-sid-c", from: "N19_SUBID", to: "N19_G3", fromPort: "right",  toPort: "left",   curve: true, dashed: true, color: "#d97706", width: 2.0, label: "自派子身份" },
        { id: "e19-a-c",   from: "N19_G1",    to: "N19_G3", fromPort: "right",  toPort: "left",   curve: true, color: "#4ade80", width: 2.6, label: "分叉" },
        { id: "e19-a-d",   from: "N19_G1",    to: "N19_G4", fromPort: "bottom", toPort: "left",   curve: true, color: "#4ade80", width: 2.4, label: "并发" },
        { id: "e19-b-d",   from: "N19_G2",    to: "N19_G4", fromPort: "right",  toPort: "bottom", curve: true, color: "#f472b6", width: 2.4, label: "汇入" },
        { id: "e19-c-e",   from: "N19_G3",    to: "N19_G5", fromPort: "bottom", toPort: "top",    curve: true, color: "#db2777", width: 2.4, label: "跨支汇聚" },
        { id: "e19-d-e",   from: "N19_G4",    to: "N19_G5", fromPort: "right",  toPort: "left",   curve: true, color: "#10b981", width: 2.6, label: "流转" },
        { id: "e19-e-b",   from: "N19_G5",    to: "N19_G2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.6, label: "反馈成环", ctrl: [{ x: 970, y: 548 }, { x: 448, y: 548 }] },

        // 4. 骨架内声明的出口节点 -> 逻辑输出外置
        { id: "e19-c-out", from: "N19_G3", to: "N19_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 1" },
        { id: "e19-d-out", from: "N19_G4", to: "N19_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.0, label: "逻辑出口 2" },
        { id: "e19-e-out", from: "N19_G5", to: "N19_OUT", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#34d399", width: 2.6, label: "逻辑出口 3" },

        // 5. 智能体算子 <-> 内部智能体设计 <-> 智能体执行器
        { id: "e19-g-ag",  from: "N19_G3",  to: "N19_AG1", fromPort: "right",  toPort: "left", curve: true, bidirectional: true, color: "#be185d", width: 2.4, label: "挂载智能体设计", ctrl: [{ x: 1120, y: 214 }, { x: 1420, y: 214 }] },
        { id: "e19-ag-rn", from: "N19_AG2", to: "N19_RN1", fromPort: "bottom", toPort: "top",  curve: true, bidirectional: true, color: "#1d4ed8", width: 2.6, label: "执行器只服务智能体" },

        // 6. 逻辑输入/输出 <-> 系统底层通道
        { id: "e19-in-os",  from: "N19_OS_NET", to: "N19_IN",  fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#0284c7", width: 1.8, label: "底层输入通道", ctrl: [{ x: 1200, y: 600 }, { x: 144, y: 600 }] },
        { id: "e19-out-os", from: "N19_OUT",    to: "N19_OS_NET", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#059669", width: 2.2, label: "底层输出通道" },

        // 7. 主身份给整图 + 个别节点按需向下连接底层挂载点
        { id: "e19-id-gr",  from: "N19_OS_ID",  to: "G19_GRAPH",  fromPort: "top",    toPort: "bottom", toX: 372, curve: true, color: "#d97706", width: 3.0, label: "签发唯一主身份给整张骨架" },
        { id: "e19-b-fs",   from: "N19_G2",     to: "N19_OS_FS",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0f766e", width: 2.2, label: "按需接存储挂载点" },
        { id: "e19-d-kb",   from: "N19_G4",     to: "N19_OS_KB",  fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#6d28d9", width: 2.2, label: "按需接记忆/知识" },
        { id: "e19-a-cmp",  from: "N19_G1",     to: "N19_OS_CMP", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#dc2626", width: 2.2, label: "按需调工具/算力", ctrl: [{ x: 437, y: 622 }, { x: 1028, y: 622 }] },
        { id: "e19-e-net",  from: "N19_G5",     to: "N19_OS_NET", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#0284c7", width: 2.2, label: "按需接网络/通信", ctrl: [{ x: 970, y: 636 }, { x: 1310, y: 636 }] },
        { id: "e19-cmp-rn", from: "N19_OS_CMP", to: "N19_RN2",    fromPort: "top",    toPort: "bottom", curve: true, dashed: true, color: "#dc2626", width: 2.0, label: "调度执行器", ctrl: [{ x: 1120, y: 608 }, { x: 1604, y: 608 }] },
        { id: "e19-pkg-gr", from: "N19_OS_PKG", to: "G19_GRAPH",  fromPort: "top",    toPort: "bottom", toX: 1054, curve: true, dashed: true, color: "#475569", width: 2.2, label: "包管理/启停/回滚", ctrl: [{ x: 1592, y: 626 }, { x: 1054, y: 626 }] }
      ]
    }
  }
];
