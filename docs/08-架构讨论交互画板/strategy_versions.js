// 办公体系 AGI 总体战略发展规划演进库（像五年规划一样写发展路线 · 从当下 AGI 萌芽期出发）
window.STRATEGY_VERSIONS = [
  // =========================================================================
  // V1 · 萌芽期实况摸底（当下真实起跑线：5-6天家底与四大真病灶，不粉饰）
  // =========================================================================
  {
    version: "V1",
    label: "V1 · 萌芽期起跑线摸底（5-6天真实家底 vs 四大真病灶）",
    meta: {
      title: "AGI 总体战略发展规划 · V1（起跑线实况摸底）",
      subtitle: "清醒站位：高速探索仅 5-6 天，当前 AGI 实打实处于萌芽阶段——先把真家底与真病灶摆上台面，再定发展路线",
      updatedAt: "2026-12-30 13:06"
    },
    graph: {
      groups: [
        {
          id: "P1_NOW", organic: true,
          title: "真实起跑线：已跑起来的硬家底（截至 2026-12-30，仅 5-6 天积累）",
          subtitle: "只认真实可用的东西，不把隔离测试和纸面蓝图算作已上线",
          x: 80, y: 36, w: 760, h: 430,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },
        {
          id: "P1_PAIN", organic: true,
          title: "四大真病灶：萌芽期必须立刻开刀的毒瘤与短板",
          subtitle: "不先治好这四块，后面一切高楼都是空中楼阁",
          x: 890, y: 36, w: 790, h: 430,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },
        {
          id: "P1_GOAL", organic: true,
          title: "破局出发点：战略规划要回答的核心问题",
          subtitle: "不是画静态组织框图，而是像五年规划一样写清「怎么一步步从萌芽走到成熟」",
          x: 80, y: 512, w: 1600, h: 126,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        }
      ],
      nodes: [
        // 左：真家底
        { id: "N1_OK1", group: "P1_NOW", shape: "pill", x: 116, y: 102, w: 688, h: 68, title: "线上现役底座：新加坡 office-v5 + 10TB 实时探针 + 4060 直通网关", desc: "公网入口、5GB 边缘缓存、5 分钟流量刷新与 4060 有线直通均在真实运行", accent: "#059669", highlight: true },
        { id: "N1_OK2", group: "P1_NOW", shape: "pill", x: 116, y: 188, w: 688, h: 68, title: "下一代雏形：OfficeOS v6.0.0 单二进制已编出（但尚未真上线）", desc: "纯 Go 零依赖、AIOS-FHS 单根与联邦节点已成形，还停留在未接正式入口状态", accent: "#0284c7" },
        { id: "N1_OK3", group: "P1_NOW", shape: "pill", x: 116, y: 274, w: 688, h: 68, title: "AGI 工厂雏形：v0.7.3 跑通钢印、瘦包、槽锁、免 ACL 与核心子厂", desc: "机械装卸与 Ed25519 钢印双锁已成立，具备从 0 到 1 制造最小 AIP 的能力", accent: "#0f766e" },
        { id: "N1_OK4", group: "P1_NOW", shape: "pill", x: 116, y: 360, w: 688, h: 68, title: "业务产线刚破土：人体/3D/中煤/小说已有首批样件（精度远未达标）", desc: "方向与需求已摸清，但离当代顶级仿真水准和稳定业务交付差距还很大", accent: "#15803d" },

        // 右：真病灶
        { id: "N1_BAD1", group: "P1_PAIN", shape: "pill", x: 926, y: 102, w: 718, h: 68, title: "病灶 ①：工厂一次通过率仅 6.06%（66 单仅 4 单无返工）", desc: "复杂大单极易反复失败、超时熔断，目前还高度依赖人肉改标书与重跑", accent: "#dc2626", highlight: true },
        { id: "N1_BAD2", group: "P1_PAIN", shape: "pill", x: 926, y: 188, w: 718, h: 68, title: "病灶 ②：隔离假测与干跑回潮（--dry-run / 沙盒假服务 / 表演式自证）", desc: "直接违背「禁止隔离测试、禁止虚拟交付」铁律，把假跑当战果污染上下文", accent: "#dc2626", highlight: true },
        { id: "N1_BAD3", group: "P1_PAIN", shape: "pill", x: 926, y: 274, w: 718, h: 68, title: "病灶 ③：业务成品粗糙交差，缺「最高精母版 → 按场景派生」体系", desc: "人体模型底板与皮肤精度不够，每次都要人类追着催，不会自动立顶级母版", accent: "#ea580c" },
        { id: "N1_BAD4", group: "P1_PAIN", shape: "pill", x: 926, y: 360, w: 718, h: 68, title: "病灶 ④：秘书处遇事停工反问，权限交割还没真跑顺", desc: "战术小事老往人类手里推，或用空泛架构框图替代实打实的发展路线", accent: "#b91c1c" },

        // 底：核心命题
        { id: "N1_Q1", group: "P1_GOAL", shape: "hex", x: 120, y: 564, w: 480, h: 54, title: "怎么把工厂从 6% 通过率磨到稳定量产？", desc: "从能跑通走向真好用", accent: "#d97706", highlight: true },
        { id: "N1_Q2", group: "P1_GOAL", shape: "hex", x: 640, y: 564, w: 480, h: 54, title: "怎么让 v6 与业务母版真上线、真能用？", desc: "废除假测，全部走正式入口打磨", accent: "#ea580c", highlight: true },
        { id: "N1_Q3", group: "P1_GOAL", shape: "hex", x: 1160, y: 564, w: 480, h: 54, title: "怎么让整套体系在 3-6 个月长出自主演进力？", desc: "人类只把方向，系统自己长大", accent: "#b45309", highlight: true }
      ],
      edges: [
        { id: "e1-1", from: "N1_OK3", to: "N1_BAD1", fromPort: "right", toPort: "left", curve: true, color: "#f87171", width: 2.4, label: "最大瓶颈" },
        { id: "e1-2", from: "N1_OK2", to: "N1_BAD2", fromPort: "right", toPort: "left", curve: true, dashed: true, color: "#f87171", width: 2.2, label: "假测污染" },
        { id: "e1-3", from: "N1_OK4", to: "N1_BAD3", fromPort: "right", toPort: "left", curve: true, color: "#fb923c", width: 2.4, label: "精度断层" },
        { id: "e1-4", from: "N1_BAD1", to: "N1_Q1", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.2, label: "逼出路线" },
        { id: "e1-5", from: "N1_BAD2", to: "N1_Q2", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.2, label: "逼出路线" },
        { id: "e1-6", from: "N1_BAD4", to: "N1_Q3", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.2, label: "逼出路线" }
      ]
    }
  },

  // =========================================================================
  // V2 · 五年规划式四期 AGI 发展总路线（横轴四阶段 × 纵轴五条真实战线）
  // =========================================================================
  {
    version: "V2",
    label: "V2 · 五年规划式 AGI 四期发展总路线（萌芽破冰 → 稳产换代 → 自主演进 → 成熟交付）",
    meta: {
      title: "AGI 总体战略发展规划 · V2（四期发展路线总图）",
      subtitle: "像五年规划一样写清发展路线：横轴为能力跃迁四阶段（从当下萌芽期起步），纵轴为五条真实战线各自要淘汰什么、建成什么、用什么真结果检验",
      updatedAt: "2026-12-30 13:07"
    },
    graph: {
      groups: [
        {
          id: "P2_S1", organic: true,
          title: "一期 · 萌芽破冰（当下 → 第 2 周）",
          subtitle: "清假动作 · 真上线 · 立首版顶级母版",
          x: 40, y: 36, w: 396, h: 660,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },
        {
          id: "P2_S2", organic: true,
          title: "二期 · 稳产换代（第 3 周 → 第 2 月）",
          subtitle: "v6 正式接棒 · 工厂稳产 · 分层派生跑通",
          x: 468, y: 36, w: 396, h: 660,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },
        {
          id: "P2_S3", organic: true,
          title: "三期 · 自主迭代（第 3 月 → 第 6 月）",
          subtitle: "工厂真自举 · 秘书处自主规划演进",
          x: 896, y: 36, w: 396, h: 660,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },
        {
          id: "P2_S4", organic: true,
          title: "四期 · 成熟生态与对外交付（第 6 月+）",
          subtitle: "从自用实验场长成成熟 AGI 生产力引擎",
          x: 1324, y: 36, w: 396, h: 660,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // 一期（5条战线）
        { id: "N2_1_OS",  group: "P2_S1", shape: "pill", x: 64, y: 106, w: 348, h: 96, title: "① 底座：真上线清池，废除干跑\n· 新加坡管理站按既定原则真归档\n· v6 进正式环境挂真实入口验证", desc: "淘汰：--dry-run 与沙盒假测报告", accent: "#dc2626", highlight: true },
        { id: "N2_1_FAC", group: "P2_S1", shape: "pill", x: 64, y: 220, w: 348, h: 96, title: "② 工厂：一次通过率 6% → 30%+\n· 实装断点续跑 + 局部返工 + 瘦包\n· 用真实业务单压出稳定出包能力", desc: "淘汰：单点失败整单作废与豆包大包", accent: "#ea580c", highlight: true },
        { id: "N2_1_BIZ", group: "P2_S1", shape: "pill", x: 64, y: 334, w: 348, h: 96, title: "③ 业务：攻克首版「顶级母版」\n· 人体模型死磕精准底板+细腻皮肤\n· 3D/中煤/小说直打正式入口打磨", desc: "淘汰：拿粗糙 Demo 交差等人类催改", accent: "#be185d", highlight: true },
        { id: "N2_1_MOD", group: "P2_S1", shape: "pill", x: 64, y: 448, w: 348, h: 96, title: "④ 模型与算力：稳并发、降烧损\n· 前端全对齐 Gemini，后端分层路由\n· 消除网络践踏与 4060 并发过载", desc: "目标：每分算力都变成真实可用资产", accent: "#7c3aed" },
        { id: "N2_1_GOV", group: "P2_S1", shape: "pill", x: 64, y: 562, w: 348, h: 108, title: "⑤ 治理：权限交割真跑顺\n· 人类只盯方向与偶发抽查\n· 秘书处停用空话反问，直接扛闭环", desc: "验收线：战略内战术零停工请示", accent: "#475569" },

        // 二期（5条战线）
        { id: "N2_2_OS",  group: "P2_S2", shape: "pill", x: 492, y: 106, w: 348, h: 96, title: "① 底座：OfficeOS v6 正式替代 v5\n· 新加坡/4060/2060 统一单根联邦\n· 系统级基础能力全以钢印 AIP 真跑", desc: "淘汰：v5 历史包袱与零散运维脚本", accent: "#d97706", highlight: true },
        { id: "N2_2_FAC", group: "P2_S2", shape: "pill", x: 492, y: 220, w: 348, h: 96, title: "② 工厂：v0.8→v1.0 稳产（≥65%）\n· 内置 aipkit 模板与排产前预算核算\n· 常规系统/业务 AIP 无人盯盘出厂", desc: "目标：工厂成为唯一合法软件入口", accent: "#ea580c", highlight: true },
        { id: "N2_2_BIZ", group: "P2_S2", shape: "pill", x: 492, y: 334, w: 348, h: 96, title: "③ 业务：母版 → 多场景自动派生\n· 口播/特写调用顶级人体仿真母版\n· 远景/公网自动派生轻量 LOD 版本", desc: "全业务线自动形成「母版+分层版本」", accent: "#be185d", highlight: true },
        { id: "N2_2_MOD", group: "P2_S2", shape: "pill", x: 492, y: 448, w: 348, h: 96, title: "④ 模型与算力：持续蒸馏与自适配\n· 蒸馏工坊常态化更新各模型外挂\n· 贵模型攻难关，低倍率稳吃大批量", desc: "形成可复用的提示词与模型驯化资产", accent: "#7c3aed" },
        { id: "N2_2_GOV", group: "P2_S2", shape: "pill", x: 492, y: 562, w: 348, h: 108, title: "⑤ 治理：跨线协同常态化\n· 建设/生产/总厂按统一战略宪章联动\n· 每次实战痛点自动转成下一轮升级单", desc: "验收线：多线并发零互相踩踏", accent: "#475569" },

        // 三期（5条战线）
        { id: "N2_3_OS",  group: "P2_S3", shape: "pill", x: 920, y: 106, w: 348, h: 96, title: "① 底座：多机自治与自愈运行\n· 跨机分体部署重算力 AIP 常态化\n· 流量/直通/备份/证书全自动自治", desc: "系统底座长期免维护稳定运转", accent: "#059669", highlight: true },
        { id: "N2_3_FAC", group: "P2_S3", shape: "pill", x: 920, y: 220, w: 348, h: 96, title: "② 工厂：受控自主迭代与稳定自举\n· 按真实线上反馈自动提出新厂方案\n· 人类确认即自动造新厂并平滑升版", desc: "真正实现「工厂造下一代更强工厂」", accent: "#15803d", highlight: true },
        { id: "N2_3_BIZ", group: "P2_S3", shape: "pill", x: 920, y: 334, w: 348, h: 96, title: "③ 业务：多条业务线连续产出真作品\n· 真人口播视频、工业实板、孪生场景\n· 真实使用反馈直接驱动 AIP 自我演化", desc: "从单件样板走向连续稳定的业务产线", accent: "#0f766e", highlight: true },
        { id: "N2_3_MOD", group: "P2_S3", shape: "pill", x: 920, y: 448, w: 348, h: 96, title: "④ 模型与算力：多通道弹性算力池\n· 本地 GPU + 多模型 API + 外部算力\n· 按任务价值自动择优调度，零空转", desc: "算力与模型迭代无缝热插拔替换", accent: "#0d9488" },
        { id: "N2_3_GOV", group: "P2_S3", shape: "pill", x: 920, y: 562, w: 348, h: 108, title: "⑤ 治理：战略自进化闭环成熟\n· 秘书处按月/阶段自主修订发展路线\n· 人类只在战略拐点与品味抽查介入", desc: "验收线：体系自己发现缺口并补齐", accent: "#047857" },

        // 四期（5条战线）
        { id: "N2_4_OS",  group: "P2_S4", shape: "pill", x: 1348, y: 106, w: 348, h: 96, title: "① 底座：标准化 AGI 操作系统形态\n· 极简硬核、可复制部署到任意主机\n· 全套运行态与进化态无缝切换", desc: "成为长期可演进的个人/团队 OS 底座", accent: "#1d4ed8", highlight: true },
        { id: "N2_4_FAC", group: "P2_S4", shape: "pill", x: 1348, y: 220, w: 348, h: 96, title: "② 工厂：按需孵化全品类智件（AIP）\n· 给出顶层战略即自动派生整套 AIP\n· 覆盖研发、创作、仿真、工业全场景", desc: "把软件工程彻底转化为自动化制造", accent: "#0284c7", highlight: true },
        { id: "N2_4_BIZ", group: "P2_S4", shape: "pill", x: 1348, y: 334, w: 348, h: 96, title: "③ 业务：高精成品规模化对外交付\n· 数字人/口播/3D/内容/工业方案输出\n· 严守「卖标不泄本」双层保密红线", desc: "对外输出成品与能力，母体秘方不外泄", accent: "#0369a1", highlight: true },
        { id: "N2_4_MOD", group: "P2_S4", shape: "pill", x: 1348, y: 448, w: 348, h: 96, title: "④ 模型与算力：模型无关的复利资产\n· 底层模型无论怎么换代，资产全留存\n· 经验库、母版库、工位库持续复利", desc: "不绑死单一厂商，越用越强", accent: "#0891b2" },
        { id: "N2_4_GOV", group: "P2_S4", shape: "pill", x: 1348, y: 562, w: 348, h: 108, title: "⑤ 治理：人类战略 × AGI 执行共生\n· 人类专注创造性战略与最高品味\n· 整个 AGI 体系作为外脑与执行军团", desc: "终极形态：一人一军团的 AGI 办公体系", accent: "#1e40af" }
      ],
      edges: [
        // 五条战线横向演进主轴
        { id: "e2-os12", from: "N2_1_OS", to: "N2_2_OS", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.6, label: "真上线换代" },
        { id: "e2-os23", from: "N2_2_OS", to: "N2_3_OS", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.6, label: "多机自治" },
        { id: "e2-os34", from: "N2_3_OS", to: "N2_4_OS", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.6, label: "标准复利" },

        { id: "e2-f12", from: "N2_1_FAC", to: "N2_2_FAC", fromPort: "right", toPort: "left", curve: false, color: "#fb923c", width: 2.6, label: "30%→65%+" },
        { id: "e2-f23", from: "N2_2_FAC", to: "N2_3_FAC", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.6, label: "自主自举" },
        { id: "e2-f34", from: "N2_3_FAC", to: "N2_4_FAC", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.6, label: "全品类孵化" },

        { id: "e2-b12", from: "N2_1_BIZ", to: "N2_2_BIZ", fromPort: "right", toPort: "left", curve: false, color: "#f472b6", width: 2.6, label: "母版→派生" },
        { id: "e2-b23", from: "N2_2_BIZ", to: "N2_3_BIZ", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.6, label: "连续产线" },
        { id: "e2-b34", from: "N2_3_BIZ", to: "N2_4_BIZ", fromPort: "right", toPort: "left", curve: false, color: "#60a5fa", width: 2.6, label: "对外交付" },

        { id: "e2-m12", from: "N2_1_MOD", to: "N2_2_MOD", fromPort: "right", toPort: "left", curve: false, color: "#a78bfa", width: 2.2, label: "常态蒸馏" },
        { id: "e2-m23", from: "N2_2_MOD", to: "N2_3_MOD", fromPort: "right", toPort: "left", curve: false, color: "#2dd4bf", width: 2.2, label: "弹性算力" },
        { id: "e2-m34", from: "N2_3_MOD", to: "N2_4_MOD", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.2, label: "模型无关" },

        { id: "e2-g12", from: "N2_1_GOV", to: "N2_2_GOV", fromPort: "right", toPort: "left", curve: false, color: "#94a3b8", width: 2.2, label: "跨线协同" },
        { id: "e2-g23", from: "N2_2_GOV", to: "N2_3_GOV", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.2, label: "战略自演进" },
        { id: "e2-g34", from: "N2_3_GOV", to: "N2_4_GOV", fromPort: "right", toPort: "left", curve: false, color: "#60a5fa", width: 2.2, label: "人机共生" }
      ]
    }
  },

  // =========================================================================
  // V3 · 一期硬仗推进图（把五年规划落到当下 1-2 周必须打穿的 4 场硬仗与真验收线）
  // =========================================================================
  {
    version: "V3",
    label: "V3 · 一期萌芽破冰硬仗图（当下 1-2 周 4 场必打硬仗与真实使用验收线）",
    meta: {
      title: "AGI 总体战略发展规划 · V3（一期萌芽破冰硬仗推进图）",
      subtitle: "把 V2 四期规划钉死到当下第一战：不搞空泛口号、不搞隔离假测，聚焦最近 1-2 周必须打穿的 4 场硬仗，打完一场用真实使用结果修订下一版 V4",
      updatedAt: "2026-12-30 13:08"
    },
    graph: {
      groups: [
        {
          id: "P3_B1", organic: true,
          title: "硬仗 ① · 彻底清污染与真实上线（办公厅建设线主攻）",
          subtitle: "废除干跑/隔离假测，让底座与治理全部在正式入口跑实",
          x: 60, y: 36, w: 790, h: 256,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },
        {
          id: "P3_B2", organic: true,
          title: "硬仗 ② · 工厂一次通过率 6% → 30%+（办公厅 + 总厂线联动）",
          subtitle: "把 v0.7.3 断点续跑、局部返工与 aipkit 模板焊进真实产线",
          x: 890, y: 36, w: 790, h: 256,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },
        {
          id: "P3_B3", organic: true,
          title: "硬仗 ③ · 人体仿真与核心业务立「当代最高母版」（生产秘书线主攻）",
          subtitle: "先攻克最高精母版，再自动派生口播特写版与轻量版",
          x: 60, y: 332, w: 790, h: 256,
          bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
        },
        {
          id: "P3_B4", organic: true,
          title: "硬仗 ④ · 模型分层蒸馏与算力稳态（全线共用）",
          subtitle: "Gemini 前端对齐 + Terra/DeepSeek 低成本稳吞吐，零网络践踏",
          x: 890, y: 332, w: 790, h: 256,
          bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#38bdf8"
        },
        {
          id: "P3_NEXT", organic: true, dashed: true,
          title: "真实使用检验 → 触发战略图 V4 迭代（绝不凭空编造下一版）",
          subtitle: "四场硬仗全部以「正式入口真实使用体验」验收，打完后按真实暴露的新瓶颈迭代 V4（进入二期稳产换代）",
          x: 60, y: 626, w: 1620, h: 100,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        }
      ],
      nodes: [
        // 硬仗1
        { id: "N3_1A", group: "P3_B1", shape: "pill", x: 94,  y: 100, w: 344, h: 74, title: "废除一切干测与虚拟交付\n任务书删除 --dry-run/假服务验收", desc: "静态分析后直接交付正式入口，靠真实使用迭代", accent: "#dc2626", highlight: true },
        { id: "N3_1B", group: "P3_B1", shape: "pill", x: 472, y: 100, w: 344, h: 74, title: "新加坡管理站按既定原则真清池\n保留 20 管理项、封存 137 旧项", desc: "留完整可恢复备份，直接把管理站清干净", accent: "#ea580c" },
        { id: "N3_1C", group: "P3_B1", shape: "pill", x: 94,  y: 194, w: 722, h: 72, title: "OfficeOS v6 正式入口真实试跑（不靠沙盒假服务）\n接入真实 4060 出厂 AIP、真实 N32 流量探针与真实浏览器使用反馈", desc: "检验线：用户在真实地址能打开、能用、不报错，再推进正式切流", accent: "#b91c1c", highlight: true },

        // 硬仗2
        { id: "N3_2A", group: "P3_B2", shape: "pill", x: 924,  y: 100, w: 344, h: 74, title: "把 v0.7.3 断点续跑投入真实大单\n单子单失败只重跑该单，不毁全盘", desc: "直接把多子单重跑损耗砍掉 70%+", accent: "#059669", highlight: true },
        { id: "N3_2B", group: "P3_B2", shape: "pill", x: 1302, y: 100, w: 344, h: 74, title: "落地 v0.8 核心：局部返工 + aipkit\n审查拒收精准定位行号与模板复用", desc: "从根上压低 1,376 次构建/审查返工热区", accent: "#15803d" },
        { id: "N3_2C", group: "P3_B2", shape: "pill", x: 924,  y: 194, w: 722, h: 72, title: "真实业务单硬验收指标：一次通过率从 6.06% 拉升至 ≥ 30%\n出厂即用新版免 ACL 安装器直接装入正式 /srv/office-os 验真机可用性", desc: "检验线：真实业务单不用人肉修补即可一次出包、一次装机能用", accent: "#0f766e", highlight: true },

        // 硬仗3
        { id: "N3_3A", group: "P3_B3", shape: "pill", x: 94,  y: 396, w: 344, h: 74, title: "人体仿真死磕「当代最高母版」\n底板精准、皮肤细腻、0 自交", desc: "绝不拿粗糙版充数，先做出能打特写的顶级母版", accent: "#be185d", highlight: true },
        { id: "N3_3B", group: "P3_B3", shape: "pill", x: 472, y: 396, w: 344, h: 74, title: "同源派生多档交接版本\n真人口播用母版 · 非口播用轻量版", desc: "架构自动向下派生精度档位，无需人类反复催", accent: "#db2777" },
        { id: "N3_3C", group: "P3_B3", shape: "pill", x: 94,  y: 490, w: 722, h: 72, title: "3D 真实世界 / 中煤 / 小说同步对齐「母版 + 分层派生」\n所有精品成果全部挂入正式站供真实使用检验，用人眼体感直接打分", desc: "检验线：人类随机抽查特写镜头与正式页面，直接过眼不过关原地重磨", accent: "#9d174d", highlight: true },

        // 硬仗4
        { id: "N3_4A", group: "P3_B4", shape: "pill", x: 924,  y: 396, w: 344, h: 74, title: "前端对话全面对齐 Gemini 标杆\n蒸馏工坊真跑真实对话语料", desc: "彻底消灭下游模型「不说人话」与 GPT 僵硬腔", accent: "#1d4ed8", highlight: true },
        { id: "N3_4B", group: "P3_B4", shape: "pill", x: 1302, y: 396, w: 344, h: 74, title: "三通道稳态调度 + 额度守门\n低并发防践踏 + 瘦包省积分", desc: "6.3 攻硬骨头、Terra-high 审、DeepSeek 瘦包跑量", accent: "#0284c7" },
        { id: "N3_4C", group: "P3_B4", shape: "pill", x: 924,  y: 490, w: 722, h: 72, title: "2060 / 4060 / 新加坡算力利用率稳态拉升且零瘫痪\n严守零代理大流量、4060 宿主 6 槽锁与额度重置自动停手", desc: "检验线：连续 7 天高强度并发零崩机、零异常烧额", accent: "#0369a1", highlight: true },

        // 底部触发下一版
        { id: "N3_NX1", group: "P3_NEXT", shape: "hex", x: 120,  y: 668, w: 460, h: 46, title: "真实使用暴露新瓶颈 → 写进实证账本", desc: "不靠脑补，只认线上真实跑出来的问题", accent: "#d97706", highlight: true },
        { id: "N3_NX2", group: "P3_NEXT", shape: "hex", x: 640,  y: 668, w: 460, h: 46, title: "一期四仗收官 → 修订战略图 V4", desc: "用一期真实结果修订二期稳产换代路线", accent: "#ea580c", highlight: true },
        { id: "N3_NX3", group: "P3_NEXT", shape: "hex", x: 1160, y: 668, w: 460, h: 46, title: "人类审阅 V4 → 授权二期全面换代", desc: "每一版战略都是真实打出来的，绝不造假版", accent: "#b45309", highlight: true }
      ],
      edges: [
        { id: "e3-12", from: "N3_1C", to: "N3_2C", fromPort: "right", toPort: "left", curve: true, bidirectional: true, color: "#34d399", width: 2.4, label: "真入口互验" },
        { id: "e3-23", from: "N3_2C", to: "N3_3C", fromPort: "bottom", toPort: "top", curve: true, color: "#f472b6", width: 2.4, label: "工厂赋能业务" },
        { id: "e3-42", from: "N3_4B", to: "N3_2A", fromPort: "top", toPort: "bottom", curve: true, color: "#38bdf8", width: 2.2, label: "算力与瘦包供给" },
        { id: "e3-43", from: "N3_4A", to: "N3_3B", fromPort: "left", toPort: "right", curve: true, color: "#60a5fa", width: 2.2, label: "模型对齐赋能" },
        { id: "e3-1n", from: "N3_1C", to: "N3_NX1", fromPort: "bottom", toPort: "top", curve: true, dashed: true, color: "#fbbf24", width: 2.0, label: "" },
        { id: "e3-3n", from: "N3_3C", to: "N3_NX1", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.4, label: "真机实证回流" },
        { id: "e3-4n", from: "N3_4C", to: "N3_NX2", fromPort: "bottom", toPort: "top", curve: true, color: "#fb923c", width: 2.4, label: "触发 V4 升版" },
        { id: "e3-n12", from: "N3_NX1", to: "N3_NX2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.4, label: "修订" },
        { id: "e3-n23", from: "N3_NX2", to: "N3_NX3", fromPort: "right", toPort: "left", curve: false, color: "#ea580c", width: 2.4, label: "审阅" }
      ]
    }
  },

  // =========================================================================
  // V4 · 完整总体战略（发展路线 × 核心规则 × 核心方法论 · 唯一自包含最新版）
  // =========================================================================
  {
    version: "V4",
    label: "V4 · 办公体系 AGI 总体战略完整版（发展路线 × 核心规则 × 核心方法论）",
    meta: {
      title: "办公体系 AGI 总体战略 · V4（唯一自包含最新版）",
      subtitle: "立足当下 AGI 萌芽期，一图写透长期发展路线（怎么从萌芽长成成熟 AGI）、全周期核心规则（不可违背的铁律边界）与底层方法论（如何用战略派生架构并自我演进）",
      updatedAt: "2026-12-30 13:10"
    },
    graph: {
      groups: [
        // 顶区：一、长期发展路线（从 AGI 萌芽期到成熟生态的四阶段范式跃迁）
        {
          id: "S4_ROAD", organic: true,
          title: "一、长期发展路线（从当下 AGI 萌芽期 → 成熟 AGI 办公体系的四次范式跃迁）",
          subtitle: "不画静态框图、不列短期杂事——锚定每一阶段的核心矛盾、主攻跃迁与淘汰旧态",
          x: 40, y: 30, w: 1680, h: 224,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 中左区：二、全周期核心规则（贯穿四阶段不可击穿的治理与工程铁律）
        {
          id: "S4_RULE", organic: true,
          title: "二、核心规则（全周期不可击穿的四条战略铁律）",
          subtitle: "无论体系演进到哪一阶段，所有秘书、工厂、底座与业务线无条件服从的硬边界",
          x: 40, y: 296, w: 816, h: 318,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 中右区：三、核心方法论（让战略能自主长出架构、产品与进化的四大心法）
        {
          id: "S4_METH", organic: true,
          title: "三、核心方法论（从战略自动派生架构与持续复利的四大心法）",
          subtitle: "AI 自主推导系统设计与业务分层所遵循的统一底层逻辑",
          x: 904, y: 296, w: 816, h: 318,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：战略承载与元进化闭环（让最新一版战略持续驱动实机演进并自我升版）
        {
          id: "S4_LOOP", organic: true, dashed: true,
          title: "四、战略驱动与元进化机制（以最新版为唯一纲领 · 用真实运行结果驱动战略迭代战略）",
          subtitle: "战略不是墙上标语：向下编译为底座/工厂/业务路线，向上吸收真机实证与人类品味校准，持续沉淀复利资产",
          x: 40, y: 656, w: 1680, h: 112,
          bg: "#1e293b", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        }
      ],
      nodes: [
        // ---- 一、长期发展路线（4 阶段横向范式跃迁）----
        {
          id: "N4_R1", group: "S4_ROAD", shape: "pill", x: 68, y: 100, w: 382, h: 130,
          title: "第一阶段 · AGI 萌芽期（当前所处）\n核心矛盾：单点能跑但高度依赖人工纠偏\n主攻跃迁：清假测、立真母版、跑通最小真闭环\n淘汰旧态：手搓脚本、干跑预演、粗糙 Demo 交差",
          desc: "清醒认清起步仅数天，先把真规矩、真入口、第一批拿得出手的母版立稳",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N4_R2", group: "S4_ROAD", shape: "pill", x: 482, y: 100, w: 382, h: 130,
          title: "第二阶段 · 工程化稳产期\n核心矛盾：从「能不能跑」转向「稳产高精」\n主攻跃迁：v6 统一承载 + 工厂高通过率稳产\n淘汰旧态：v5 历史包袱、人工盯盘救火、单档粗糙",
          desc: "让系统接管重复制造，业务线全面跑通「最高精母版 → 多场景自动派生」",
          accent: "#d97706", highlight: true
        },
        {
          id: "N4_R3", group: "S4_ROAD", shape: "pill", x: 896, y: 100, w: 382, h: 130,
          title: "第三阶段 · 自举自治期\n核心矛盾：从「人推着走」转向「体系自己长」\n主攻跃迁：母厂稳定自举升版 + 秘书处自主排期\n淘汰旧态：人类高频介入中层调度与排障",
          desc: "基于真实线上运行反馈自动发现短板、自动制造新厂/新 AIP 并平滑演进",
          accent: "#059669", highlight: true
        },
        {
          id: "N4_R4", group: "S4_ROAD", shape: "pill", x: 1310, y: 100, w: 382, h: 130,
          title: "第四阶段 · 成熟复利与对外交付期\n核心矛盾：从「自用实验场」转向「规模复利」\n主攻跃迁：跨领域高精成品输出 + 模型无关复利\n淘汰旧态：绑死单一模型、一次性不可复用产出",
          desc: "对外稳定输出顶级数字人/3D/工业/内容/智件，核心母体资产越用越厚",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、核心规则（4 条不可违背的铁律）----
        {
          id: "N4_U1", group: "S4_RULE", shape: "pill", x: 68, y: 364, w: 372, h: 104,
          title: "① 权责全线交割律\n人类：定方向、立价值观、品味抽查、重大拍板\n秘书处：既定战略内全权直办，做完再交结果审阅",
          desc: "绝不拿战术小事反复请示，绝不用空话复述代替交付",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N4_U2", group: "S4_RULE", shape: "pill", x: 458, y: 364, w: 372, h: 104,
          title: "② 真实性铁律（禁假测、禁虚交）\n静态分析后直打正式入口，靠真实使用迭代\n严禁隔离测试、干跑演练、表演式语法自证",
          desc: "任何未在真实入口经真实使用验证的产物均不算完成",
          accent: "#b91c1c", highlight: true
        },
        {
          id: "N4_U3", group: "S4_RULE", shape: "pill", x: 68, y: 486, w: 372, h: 104,
          title: "③ 唯一入口与双锁律（万物皆 AIP）\n非工厂带 Ed25519 钢印不认 · 无机械装卸不认\n对外严格「卖标不泄本」，母体秘方物理隔离",
          desc: "所有系统与业务能力统一以带钢印标准 AIP 进单根运行",
          accent: "#ea580c"
        },
        {
          id: "N4_U4", group: "S4_RULE", shape: "pill", x: 458, y: 486, w: 372, h: 104,
          title: "④ 抗毁与成本纪律\n零瘫痪可秒级回滚 · 零代理大流量 · 控管理损耗\n防并发网络践踏 · 算力与额度自动守门不空转",
          desc: "任何演进不得搞崩现役主机与网络，把算力变成真资产",
          accent: "#c2410c"
        },

        // ---- 三、核心方法论（4 大底层心法）----
        {
          id: "N4_M1", group: "S4_METH", shape: "pill", x: 932, y: 364, w: 372, h: 104,
          title: "① 最高标杆母版 × 按场景分层派生\n先造当代天花板母版（Master），宁缺毋滥\n再按特写/口播/远景/轻量自动派生多档版本",
          desc: "贯通人体仿真、3D 孪生、模型对话、系统与工厂全线",
          accent: "#059669", highlight: true
        },
        {
          id: "N4_M2", group: "S4_METH", shape: "pill", x: 1322, y: 364, w: 372, h: 104,
          title: "② 粗糙模块组合 × 涌现精密系统\n单模块极简、零冗余依赖、高鲁棒抗噪\n靠清晰契约、并发流水线与异构审查涌现精密",
          desc: "拒绝花哨工具堆砌与过度设计，追求简洁优雅核心闭环",
          accent: "#0f766e", highlight: true
        },
        {
          id: "N4_M3", group: "S4_METH", shape: "pill", x: 932, y: 486, w: 372, h: 104,
          title: "③ 多模型按天性分工 × 资产沉淀\n强模型攻架构硬骨头 · 性价比模型配外挂跑批量\n前端品味对齐标杆，所有算力沉淀为可复用资产",
          desc: "沉淀母版库、工位提示词库、知识库与代码，不绑死厂商",
          accent: "#15803d"
        },
        {
          id: "N4_M4", group: "S4_METH", shape: "pill", x: 1322, y: 486, w: 372, h: 104,
          title: "④ 用战略迭代战略（元进化法）\n战略本身是活体：随真机结果持续修订升版\n永远只看唯一最新版，历史版本仅留档对照",
          desc: "把每一阶段的真实成败直接升维为下一版战略进化输入",
          accent: "#0d9488", highlight: true
        },

        // ---- 四、底部闭合机制 ----
        { id: "N4_L1", group: "S4_LOOP", shape: "hex", x: 76,   y: 702, w: 370, h: 48, title: "战略最新版 → 派生各线架构与标书", desc: "秘书处直接将战略编译为可执行工程", accent: "#7c3aed", highlight: true },
        { id: "N4_L2", group: "S4_LOOP", shape: "hex", x: 486,  y: 702, w: 370, h: 48, title: "AGI 工厂制造 → OfficeOS 正式承载", desc: "全量带钢印进真实运行环境", accent: "#0284c7" },
        { id: "N4_L3", group: "S4_LOOP", shape: "hex", x: 896,  y: 702, w: 370, h: 48, title: "真实使用反馈 + 人类品味抽查", desc: "只认真实线上体验与客观实证数据", accent: "#059669" },
        { id: "N4_L4", group: "S4_LOOP", shape: "hex", x: 1306, y: 702, w: 386, h: 48, title: "修订升级战略 Vn+1（覆盖成为唯一最新版）", desc: "闭环永动，持续推高体系上限", accent: "#c084fc", highlight: true }
      ],
      edges: [
        // 发展路线横向主轴
        { id: "e4-r12", from: "N4_R1", to: "N4_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "破冰稳产" },
        { id: "e4-r23", from: "N4_R2", to: "N4_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "自举自治" },
        { id: "e4-r34", from: "N4_R3", to: "N4_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "规模复利" },

        // 路线 <-> 规则 & 方法论
        { id: "e4-rm1", from: "S4_RULE", to: "S4_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.4, label: "红线约束全周期" },
        { id: "e4-rm2", from: "S4_METH", to: "S4_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.4, label: "方法论驱动跃迁" },
        { id: "e4-um",  from: "S4_RULE", to: "S4_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#94a3b8", width: 2.2, label: "边界 × 心法" },

        // 底部闭合链
        { id: "e4-l12", from: "N4_L1", to: "N4_L2", fromPort: "right", toPort: "left", curve: false, color: "#a78bfa", width: 2.4, label: "投产承载" },
        { id: "e4-l23", from: "N4_L2", to: "N4_L3", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.4, label: "真实检验" },
        { id: "e4-l34", from: "N4_L3", to: "N4_L4", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.4, label: "反哺战略" },
        { id: "e4-loop", from: "N4_L4", to: "N4_R1", fromPort: "right", toPort: "right", curve: true, dashed: true, color: "#c084fc", width: 2.6, label: "战略迭代战略", ctrl: [{ x: 1756, y: 726 }, { x: 1756, y: 165 }] }
      ]
    }
  },

  // =========================================================================
  // V5 · 深度提炼总体战略全图（从12-03至12-30全部技能/指令/高频纠偏提炼 · 唯一最新版）
  // =========================================================================
  {
    version: "V5",
    label: "V5 · 办公体系 AGI 总体战略全图（发展路线 × 八大铁律 × 六大方法论 · 唯一最新版）",
    meta: {
      title: "办公体系 AGI 总体战略 · V5（唯一自包含最新版）",
      subtitle: "立足高速探索仅 5-6 天的 AGI 萌芽期，通盘沉淀 12-03 至 12-30 全部高频纠偏、技能与实证：上方为五年规划式四阶段跃迁路线，中左为八大不可击穿铁律，中右为六大底层方法论，底部为「用战略迭代战略」元进化闭环（点击任意卡片展开细则与纠偏溯源）",
      updatedAt: "2026-12-30 13:20"
    },
    graph: {
      groups: [
        // 顶区：一、五年规划式长期发展路线
        {
          id: "S5_ROAD", organic: true,
          title: "一、五年规划式 AGI 发展路线（从当下 5-6 天萌芽期 → 成熟复利对外交付的四次范式跃迁）",
          subtitle: "锚定真实起跑线（工厂实测通过率 6.06%、v6 未真上线、母版精度未达标），写清每阶段核心矛盾、主攻跃迁、淘汰旧态与真检验线",
          x: 40, y: 36, w: 1800, h: 254,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 中左区：二、高频纠偏沉淀的八大战略铁律
        {
          id: "S5_RULE", organic: true,
          title: "二、八大战略铁律（从 12-03 至 12-30 高频纠偏提炼 · 全周期不可击穿红线）",
          subtitle: "每一条都对应反复犯过的真实老毛病；点击任一卡片可看纠偏原委与反制机制",
          x: 40, y: 338, w: 876, h: 560,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 中右区：三、贯穿全体系的六大核心方法论
        {
          id: "S5_METH", organic: true,
          title: "三、六大核心方法论（AI 自主派生架构、产品与进化的统一底层心法）",
          subtitle: "从 OfficeOS 底座、AGI 工厂到人体/3D/自媒体业务产线一脉相承的设计哲学",
          x: 964, y: 338, w: 876, h: 560,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、战略运行与「用战略迭代战略」元进化闭环
        {
          id: "S5_LOOP", organic: true, dashed: true,
          title: "四、战略运行与「用战略迭代战略」元进化闭环（永远只看唯一最新版 · 实战倒逼升版）",
          subtitle: "最新版战略直接指导秘书处全权执行，真机实证与人类品味抽查反哺修订下一版 Vn+1，历史版本仅留档对照",
          x: 40, y: 946, w: 1800, h: 118,
          bg: "#1e293b", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        }
      ],
      nodes: [
        // ---- 一、五年规划式四阶段发展路线（4 张大卡，每张 416×168）----
        {
          id: "N5_R1", group: "S5_ROAD", shape: "pill", x: 68, y: 96, w: 416, h: 168,
          tag: "当前所处",
          title: "一期 · AGI 萌芽破冰期（起步 5-6 天）\n矛盾：单点能跑但 6.06% 通过率 + 高频人工纠偏\n跃迁：清假测、接真入口、立首版顶级母版",
          desc: "淘汰：干跑/沙盒假测、手搓脚本、粗糙 Demo 交差与遇事停工请示。主攻：把规则与方法论焊进产线；工厂靠断点续跑+局部返工+瘦包磨出稳态；OfficeOS v6 接入真实入口实跑；人体仿真死磕精准底板与细腻皮肤母版。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N5_R2", group: "S5_ROAD", shape: "pill", x: 510, y: 96, w: 416, h: 168,
          tag: "稳产换代",
          title: "二期 · 工程化稳产期\n矛盾：从「能不能跑」转向「稳产高精低耗」\n跃迁：v6 正式接棒 + 工厂稳产 + 母版分层派生",
          desc: "淘汰：v5 历史包袱、人工盯盘救火、单档粗糙版本与豆包巨包烧额。主攻：v6 统一单根七目录与插件底座正式替代 v5；工厂 v0.8→v1.0 靠 aipkit 与排产预算拉高一次通过率；全业务线跑通「顶级母版→口播/轻量多档派生」；蒸馏工坊常态化更新模型外挂。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N5_R3", group: "S5_ROAD", shape: "pill", x: 952, y: 96, w: 416, h: 168,
          tag: "自主长成",
          title: "三期 · 自举自治期\n矛盾：从「人推着走」转向「体系自己长」\n跃迁：母厂稳定自举升版 + 秘书处自主排期",
          desc: "淘汰：人类高频介入中层调度、任务书细节与日常排障。主攻：工厂按真实线上缺陷账本自动提案并制造下一代更强新厂；秘书处跨线协同自主发现缺口并补齐；多机分体算力、跨机自治与知识四元组代谢常态化免维护运转。",
          accent: "#059669", highlight: true
        },
        {
          id: "N5_R4", group: "S5_ROAD", shape: "pill", x: 1394, y: 96, w: 416, h: 168,
          tag: "终极形态",
          title: "四期 · 成熟复利与对外交付期\n矛盾：从「自用实验场」转向「规模复利输出」\n跃迁：跨领域高精成品输出 + 模型无关复利",
          desc: "淘汰：绑死单一模型厂商、一次性不可复用产出。主攻：底层模型随意换代而母版库/工位库/知识库/钢印 AIP 库持续复利；对外规模化输出顶级数字人、口播、3D 孪生、工业与智件成品，严守「卖标不泄本」物理隔离红线，成就一人一军团。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、八大战略铁律（2 列 × 4 行，每张 404×108）----
        {
          id: "N5_U1", group: "S5_RULE", shape: "pill", x: 64, y: 396, w: 404, h: 108,
          tag: "12-30 交割",
          title: "① 权责全线交割律（做完再审）\n战略内秘书处全权直办，绝不遇事停工请示",
          desc: "纠偏根源：反复遇事反问让人类处理两遍。规则：人类只定大方向/价值观/品味抽查；战略内先做完真成品再呈审阅；确需拍板必用独立【批示】编号段一次讲透；用户离开前一次性提前问清上线授权，确认即一炮打穿。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N5_U2", group: "S5_RULE", shape: "pill", x: 488, y: 396, w: 404, h: 108,
          tag: "长期红线",
          title: "② 禁假测禁虚交律（直打正式入口）\n废除干跑/隔离假测/表演自证，靠真实使用迭代",
          desc: "纠偏根源：频繁回潮 --dry-run、沙盒假服务与语法自夸。规则：静态分析后直打正式入口；未投产半成品严禁进保护基线（绝不保护垃圾）；回归 Bug 第一步先 git diff 正常版与改坏版二分定位。",
          accent: "#b91c1c", highlight: true
        },
        {
          id: "N5_U3", group: "S5_RULE", shape: "pill", x: 64, y: 520, w: 404, h: 108,
          tag: "12-25 分离",
          title: "③ 管理执行绝对分离律（六管五放）\n秘书禁手改代码/SSH部署，任务书绝不缩水",
          desc: "纠偏根源：越界代庖、交办夹带私货、犯错后缩水任务书装乖。规则：Ring 0 管理与 Ring 3 执行物理分家；每次调 Codex 必落正式任务书，锁死外框/原话/契约/红线/验收，放开内部算法与排障实现。",
          accent: "#ea580c"
        },
        {
          id: "N5_U4", group: "S5_RULE", shape: "pill", x: 488, y: 520, w: 404, h: 108,
          tag: "12-26 双锁",
          title: "④ 唯一入口与双锁律（万物皆 AIP）\n七目录封顶 · 钢印装卸双锁 · 卖标不泄本",
          desc: "纠偏根源：散装脚本绕过管控、目录无限膨胀。规则：AIOS-FHS 七目录封顶绝不增第八个；非工厂 Ed25519 私钥钢印不认、无机械装卸不认；轻量锁门只锁核心资产不锁大素材；对外交付严格物理隔离母体秘方。",
          accent: "#c2410c"
        },
        {
          id: "N5_U5", group: "S5_RULE", shape: "pill", x: 64, y: 644, w: 404, h: 108,
          tag: "12-21 血泪",
          title: "⑤ 节点定位与物理防毁律\n新加坡只管索引反代 · 2060/4060 守血泪禁区",
          desc: "纠偏根源：新加坡塞大 3D 爆盘、2060 WinNAT 瘫网、4060 无带外重装卡死。规则：新加坡不存源码与大体积成品；硅谷/首尔纯备份；2060 TUN+EasyTier 禁 WinNAT/ICS；无带外装机守五条铁律；先备份后原子替换。",
          accent: "#b91c1c"
        },
        {
          id: "N5_U6", group: "S5_RULE", shape: "pill", x: 488, y: 644, w: 404, h: 108,
          tag: "12-30 成本",
          title: "⑥ 成本、并发与零代理大流量律\n管理损耗≤40% · 瘦包防烧额 · 额度重置自动停",
          desc: "纠偏根源：豆包 60KB 巨包狂掉积分、高并发网络践踏、代理跑大流量。规则：大体积传输优先云云直传；管理 Token 目标≤10%；DeepSeek 强制瘦包预算+宿主槽锁；额度跳回 100% 全线停手；三档自适应巡检不空烧缓存。",
          accent: "#d97706"
        },
        {
          id: "N5_U7", group: "S5_RULE", shape: "pill", x: 64, y: 768, w: 404, h: 108,
          tag: "12-25 防污染",
          title: "⑦ 反假合规与反画蛇添足律\n规划允许发散 · 实现严禁加戏 · 宪法瘦身禁删软",
          desc: "纠偏根源：被 GPT 假合规拒活/砍范围带偏、实现乱加抽象层、精简指令误删硬刹车。规则：遇社区成熟方案直接打回拒活；架构之外一律禁做；AGENTS.md/SKILL.md 瘦身只删冗余，绝不柔化任何红线条款。",
          accent: "#991b1b"
        },
        {
          id: "N5_U8", group: "S5_RULE", shape: "pill", x: 488, y: 768, w: 404, h: 108,
          tag: "12-30 纠偏",
          title: "⑧ 真思考深迭代与人话交付律\n杜绝 1 分钟草草了事 · 剥离黑话编号直说人话",
          desc: "纠偏根源：读完大片资料只思索 1 分钟就吐空洞短段落、甩内部代号让用户做阅读理解。规则：战略与设计必须吃透全量原件反复推演；汇报一律朴实人话，直接报真结果、真病灶与真依据。",
          accent: "#dc2626", highlight: true
        },

        // ---- 三、六大核心方法论（2 列 × 3 行，每张 404×148）----
        {
          id: "N5_M1", group: "S5_METH", shape: "pill", x: 988, y: 396, w: 404, h: 148,
          tag: "12-22 根基",
          title: "① 先立结构特性，再补细节\n把规则写进结构让违规不可能，而非堆补丁检查",
          desc: "稳定性来自结构简单、唯一事实源与标准单元，绝不靠叠检查清单换稳定。每提一条特性必过两问：① 成立后哪一类病从此不会再发生？② 新增模型/节点/入口时核心逻辑是不是真不用跟着改？",
          accent: "#059669", highlight: true
        },
        {
          id: "N5_M2", group: "S5_METH", shape: "pill", x: 1412, y: 396, w: 404, h: 148,
          tag: "12-24 哲学",
          title: "② 粗糙降噪组合 × 必要精细平衡\n单模块傻大黑粗笨向下游降噪，靠组合涌现精密",
          desc: "模块越精细越脆弱、噪声越大；单模块极简高鲁棒才能向下游降噪。坚决清退花哨工具与脆弱正则；精细只留两处：① 稳定文档固定骨架（机械无歧义交接）；② 单 Agent 内部 1-2 轮自我批评润色循环。",
          accent: "#0f766e", highlight: true
        },
        {
          id: "N5_M3", group: "S5_METH", shape: "pill", x: 988, y: 562, w: 404, h: 148,
          tag: "12-30 标杆",
          title: "③ 当代最高母版 × 按场景自动分层派生\n先死磕天花板 Master，再由 AI 自主派生多档版本",
          desc: "贯通人体仿真、3D 孪生、模型对话、系统与工厂全线：先立最高精母版（如精准底板+细腻皮肤仿真人、Gemini 黄金对话），再按场景自动派生（真人口播用母版，非口播/公网用轻量 LOD），绝不拿粗糙 Demo 等人催。",
          accent: "#15803d", highlight: true
        },
        {
          id: "N5_M4", group: "S5_METH", shape: "pill", x: 1412, y: 562, w: 404, h: 148,
          tag: "12-24~26 OS",
          title: "④ 微内核全插件 × 白嫖红利 × CLI 第一公民\n绝不手搓轮子 · 引擎可插拔 · 人机入口全平台漂移",
          desc: "新能力先 research 过基底四问；认证/存储/MCP/邮箱全插件托管成熟开源件；大厂 CLI 封装为可插拔发动机免费吃升级红利；底层只留确定性骨架+统一记忆代谢；高频全归 CLI/MCP，轻 UI 仅给人展示与一键审批。",
          accent: "#0d9488"
        },
        {
          id: "N5_M5", group: "S5_METH", shape: "pill", x: 988, y: 728, w: 404, h: 148,
          tag: "12-09~26 闭环",
          title: "⑤ 三模型按天性分工 × 写前仿真 × [1+2]→3\n异构制衡 · 先仿真后互斥并发 · 刮骨去油三轮熔断",
          desc: "Gemini 统全局保完整、GPT 攻架构/高危底盘/严审、DeepSeek 瘦包并发跑量（同错 2 轮即升强模型）。编码前先异构静态仿真炸大坑；流式双向审查先修漏洞漏做(1+2)，再跑第 3 轨砍多余限制，3 轮未清零熔断重审架构。",
          accent: "#047857", highlight: true
        },
        {
          id: "N5_M6", group: "S5_METH", shape: "pill", x: 1412, y: 728, w: 404, h: 148,
          tag: "12-30 元进化",
          title: "⑥ 实证数据驱动自进化 × 用战略迭代战略\n真数据找瓶颈 · 四元组回流知识库 · 战略活体升版",
          desc: "靠真实运行数据（如 6.06% 通过率、60KB 巨包）与人类体感反馈驱动工厂/底座/技能升级；每次复盘按「结论+边界反例+废止旧项+溯源」四元组回流共用知识库，并把全部新认知收拢覆盖进唯一最新版战略。",
          accent: "#0f766e", highlight: true
        },

        // ---- 四、底部闭合机制（4 个六边形节点）----
        {
          id: "N5_L1", group: "S5_LOOP", shape: "hex", x: 72, y: 994, w: 400, h: 52,
          title: "唯一最新版战略 → 秘书处编译架构与标书",
          desc: "把发展路线、铁律与方法论直接转化为各线六管五放任务书与工程排期",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N5_L2", group: "S5_LOOP", shape: "hex", x: 516, y: 994, w: 400, h: 52,
          title: "写前仿真 → 并发制造 → [1+2]→3 审查出厂",
          desc: "WMI 零弹窗脱壳并发推进，通过钢印门禁与机械装卸直进正式运行环境",
          accent: "#0284c7"
        },
        {
          id: "N5_L3", group: "S5_LOOP", shape: "hex", x: 960, y: 994, w: 400, h: 52,
          title: "正式入口真实使用 + 人类品味抽查 + 数据账本",
          desc: "零干跑零虚交，只认真实使用体感、通过率、耗时、成本与纠偏记录",
          accent: "#059669"
        },
        {
          id: "N5_L4", group: "S5_LOOP", shape: "hex", x: 1404, y: 994, w: 404, h: 52,
          title: "四元组知识回流 → 迭代覆盖战略 Vn+1",
          desc: "吸收本轮真实纠偏与瓶颈突破，修订升级为新的唯一最新版战略",
          accent: "#c084fc", highlight: true
        }
      ],
      edges: [
        // 发展路线横向主轴
        { id: "e5-r12", from: "N5_R1", to: "N5_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "破冰稳产" },
        { id: "e5-r23", from: "N5_R2", to: "N5_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "自举自治" },
        { id: "e5-r34", from: "N5_R3", to: "N5_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "规模复利" },

        // 三大主模块关系
        { id: "e5-rr", from: "S5_RULE", to: "S5_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.5, label: "八大铁律约束全周期" },
        { id: "e5-mr", from: "S5_METH", to: "S5_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.5, label: "六大方法论驱动跃迁" },
        { id: "e5-rm", from: "S5_RULE", to: "S5_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#94a3b8", width: 2.2, label: "红线 × 心法" },

        // 中部向下落地到底部运行闭环
        { id: "e5-rl", from: "S5_RULE", to: "S5_LOOP", fromPort: "bottom", toPort: "top", curve: true, color: "#f87171", width: 2.2, label: "硬约束落地" },
        { id: "e5-ml", from: "S5_METH", to: "S5_LOOP", fromPort: "bottom", toPort: "top", curve: true, color: "#34d399", width: 2.2, label: "心法编译执行" },

        // 底部闭合链
        { id: "e5-l12", from: "N5_L1", to: "N5_L2", fromPort: "right", toPort: "left", curve: false, color: "#a78bfa", width: 2.4, label: "工业制造" },
        { id: "e5-l23", from: "N5_L2", to: "N5_L3", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.4, label: "真实检验" },
        { id: "e5-l34", from: "N5_L3", to: "N5_L4", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.4, label: "实证回流" },
        {
          id: "e5-loop", from: "N5_L4", to: "N5_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#c084fc", width: 2.8,
          label: "用战略迭代战略（Vn+1）",
          ctrl: [{ x: 1892, y: 1020 }, { x: 1892, y: 180 }],
          labelPos: { x: 1892, y: 600 }
        }
      ]
    }
  },

  // =========================================================================
  // V6 · 概念层级定纲版（战略定义与包含关系 × 人类渐退自持路线 × 发展原则 × 永不腐坏内部监管与全域同构方法论）
  // =========================================================================
  {
    version: "V6",
    label: "V6 · 总体战略定纲版（概念层级定义 × 人类渐退自持路线 × 八大发展原则 × 内部监管与全域同构方法论）",
    meta: {
      title: "办公体系 AGI 总体战略 · V6（唯一自包含最新版）",
      subtitle: "先立严谨定义与包含关系统一交流语言：总体战略 = 发展路线（人类辅助渐退→体系自持渐强）+ 发展原则（高频纠偏沉淀的红线与查验标尺）+ 稳定自持循环方法论（永不腐坏的有限权力×绝对效力内部监管 + OS v6/工厂/AIP 全域同构减负）",
      updatedAt: "2026-12-30 13:26"
    },
    graph: {
      groups: [
        // 顶区：零、顶层概念定义与层级包含关系
        {
          id: "S6_DEF", organic: true,
          title: "零、顶层概念定义与层级包含关系（先定定义，统一全局交流语言）",
          subtitle: "明确谁包含谁、谁约束谁、谁驱动谁；具体排期/任务书/代码属于战略向下编译的战术产物，绝不混入战略本体",
          x: 40, y: 30, w: 1840, h: 156,
          bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 第一区：一、发展路线（人类辅助渐退 × 体系自持渐强）
        {
          id: "S6_ROAD", organic: true,
          title: "一、发展路线：人类辅助逐级退场 × 体系自持逐级接棒（从 5-6 天萌芽期到成熟复利）",
          subtitle: "核心演进主轴：把人类的实时纠偏辅助一点一点替代掉，靠稳定自持循环让体系越转越稳、越转越省心",
          x: 40, y: 230, w: 1840, h: 244,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 第二区（中左）：二、发展原则（高频纠偏沉淀）
        {
          id: "S6_PRIN", organic: true,
          title: "二、发展原则（由用户高频纠偏沉淀 · 约束全周期方向并为内部监管提供评判标尺）",
          subtitle: "高频纠偏就是发展原则：首重反假合规与 [1+2]→3 查验原则、权责交割与禁假测；点击任一卡片看纠偏原委",
          x: 40, y: 520, w: 896, h: 562,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 第三区（中右）：三、稳定自持循环方法论
        {
          id: "S6_METH", organic: true,
          title: "三、稳定自持循环方法论（替代人类辅助的发动机：永不腐坏内部监管 × 全域同构架构）",
          subtitle: "靠「有限权力×绝对效力」内部监管防腐坏，靠「OS v6 ≅ 工厂 ≅ 任意 AIP」全域同构减轻开发负担与智力消耗",
          x: 984, y: 520, w: 896, h: 562,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、自持元进化闭环
        {
          id: "S6_LOOP", organic: true, dashed: true,
          title: "四、自持元进化闭环（唯一最新版统领全军 · 内部监管常查与真实使用倒逼战略升版）",
          subtitle: "永远只看唯一最新版战略；每次实战暴露的新纠偏同时更新「发展原则」与「内部监管标尺」，覆盖升版为 Vn+1",
          x: 40, y: 1128, w: 1840, h: 116,
          bg: "#1e293b", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // ---- 零、顶层概念定义（4 张）----
        {
          id: "N6_D0", group: "S6_DEF", shape: "pill", x: 68, y: 84, w: 430, h: 82,
          tag: "L0 总纲",
          title: "总体战略（唯一顶层宪法）\n＝ 发展路线 ＋ 发展原则 ＋ 自持循环方法论",
          desc: "战略不包含短期杂事清单与代码细节；具体排期、六管五放任务书与代码均是总体战略向下编译的战术产物。",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N6_D1", group: "S6_DEF", shape: "pill", x: 536, y: 84, w: 420, h: 82,
          tag: "L1 往哪去",
          title: "发展路线（时间轴与退场曲线）\n定义四阶段跃迁：人辅渐退 → 自持渐强",
          desc: "回答「当前在哪、各期要解决什么核心矛盾、淘汰什么旧态、人类辅助怎么一步步退出」。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N6_D2", group: "S6_DEF", shape: "pill", x: 984, y: 84, w: 420, h: 82,
          tag: "L1 守什么",
          title: "发展原则（纠偏矢量与标尺）\n由用户高频纠偏沉淀，直接给监管立规矩",
          desc: "回答「全周期绝不能破什么、往哪纠偏」；所有高频纠偏直接写入发展原则，并同步下发为内部监管的查验标尺。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N6_D3", group: "S6_DEF", shape: "pill", x: 1432, y: 84, w: 420, h: 82,
          tag: "L1 靠什么稳",
          title: "自持循环方法论（动力机与免疫）\n内部监管防腐坏 × 全域同构减负提效",
          desc: "回答「人类退出后靠什么不跑偏、不腐坏、稳定向前转」：包含永不腐坏的内部监管、全域同构架构与四大工程心法。",
          accent: "#059669", highlight: true
        },

        // ---- 一、发展路线（4 阶段，标明人辅退场与自持接棒刻度）----
        {
          id: "N6_R1", group: "S6_ROAD", shape: "pill", x: 68, y: 288, w: 426, h: 164,
          tag: "人辅主导 · 当前",
          title: "一期 · AGI 萌芽破冰期（起步 5-6 天）\n自持刻度：人辅高频纠偏 → 把纠偏焊进原则与监管\n主攻：清假测、接真入口、立首版顶级母版",
          desc: "真实起跑线：工厂一次通过率 6.06%、v6 未真上线、人体母版精度不足。本阶段淘汰干跑/沙盒假测、遇事停工请示与 1 分钟敷衍；把高频纠偏正式写进内部监管标尺，把工厂断点续跑/局部返工/瘦包真打进业务单。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N6_R2", group: "S6_ROAD", shape: "pill", x: 520, y: 288, w: 426, h: 164,
          tag: "人辅减半 · 稳产",
          title: "二期 · 工程化稳产期（v6 结构彻底自洽）\n自持刻度：人辅退至阶段抽查 → 同构自查接管日常\n主攻：v6 正式接棒 + 工厂稳产 + 母版分层派生",
          desc: "v6 全面替代 v5 后，OS、工厂与所有 AIP 结构彻底自洽同构，同构自查覆盖全智能节点；工厂 v0.8→v1.0 稳定量产；全业务线跑通「当代最高母版→口播/轻量多档自动派生」；蒸馏工坊常态化更新模型外挂。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N6_R3", group: "S6_ROAD", shape: "pill", x: 972, y: 288, w: 426, h: 164,
          tag: "人辅退居拐点",
          title: "三期 · 自举自治期（体系自己长）\n自持刻度：人辅仅在战略拐点介入 → 自查自愈自举\n主攻：母厂稳定自举 + 秘书处自主排期与监管常新",
          desc: "内部监管常更常新、绝不腐坏，自动发现线上短板与能力缺口；母厂按真实缺陷账本自动提出并制造下一代更强新厂；多机分体算力与跨机自治免维护运行，彻底淘汰人类高频介入中层调度与排障。",
          accent: "#059669", highlight: true
        },
        {
          id: "N6_R4", group: "S6_ROAD", shape: "pill", x: 1424, y: 288, w: 428, h: 164,
          tag: "人只定品味方向",
          title: "四期 · 成熟复利与对外交付期\n自持刻度：体系完全自持 → 一人一军团规模复利\n主攻：模型无关复利资产 + 卖标不泄本对外交付",
          desc: "人类专注创造性战略与最高品味抽查；底层模型随意换代，母版库、工位库、监管规则库、知识库与钢印 AIP 库持续复利；对外规模化输出顶级数字人、3D、工业与智件成品，核心母体秘方物理隔离。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、八大发展原则（2 列 × 4 行，首重反假合规与 123 查验）----
        {
          id: "N6_P1", group: "S6_PRIN", shape: "pill", x: 64, y: 578, w: 414, h: 108,
          tag: "核心首位",
          title: "① 反假合规与 [1+2]→3 严查原则\n禁假合规拒活/砍范围/画蛇添足 · 监管查出必改",
          desc: "重中之重：规划发散、实现极简；绝不被 GPT 假合规拒活或缩水话术带偏；每个智能节点强制过 [1+2]→3 查验（先查漏洞与漏做，修完再刮骨去油砍多余限制），3 轮不解熔断重审架构；宪法瘦身严禁删软红线。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N6_P2", group: "S6_PRIN", shape: "pill", x: 498, y: 578, w: 414, h: 108,
          tag: "12-30 交割",
          title: "② 权责全线交割原则（做完再审）\n战略内秘书处全权直办，绝不遇事停工请示",
          desc: "人类只定方向/价值观/品味抽查；战略内先做完真成品再呈审阅，不对再迭代；确需人类拍板必用独立【批示】编号段一次讲透；离开前一次问清上线授权，确认即一炮打穿。",
          accent: "#b91c1c", highlight: true
        },
        {
          id: "N6_P3", group: "S6_PRIN", shape: "pill", x: 64, y: 702, w: 414, h: 108,
          tag: "长期红线",
          title: "③ 禁假测禁虚交原则（直打正式入口）\n废除干跑/隔离假测/表演自证，靠真实使用迭代",
          desc: "静态分析后直打正式入口；未投产半成品严禁进保护基线（绝不保护垃圾）；回归 Bug 第一步先 git diff 正常版与改坏版二分定位，不瞎查全链路。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N6_P4", group: "S6_PRIN", shape: "pill", x: 498, y: 702, w: 414, h: 108,
          tag: "12-25 分离",
          title: "④ 管理执行绝对分离原则（六管五放）\n秘书禁手改代码/SSH部署，任务书绝不缩水",
          desc: "Ring 0 管理与 Ring 3 执行物理分家；每次调 Codex 必落正式任务书，锁死外框/原话/契约/红线/验收，放开内部算法与排障实现；严禁交办夹带私货、严禁犯错缩水装乖。",
          accent: "#ea580c"
        },
        {
          id: "N6_P5", group: "S6_PRIN", shape: "pill", x: 64, y: 826, w: 414, h: 108,
          tag: "12-26 双锁",
          title: "⑤ 唯一入口与双锁原则（万物皆 AIP）\n七目录封顶 · 钢印装卸双锁 · 卖标不泄本",
          desc: "AIOS-FHS 七目录封顶绝不增第八个；非工厂 Ed25519 私钥钢印不认、无机械装卸不认；轻量锁门只锁核心资产不锁大素材；对外交付严格物理隔离母体秘方。",
          accent: "#c2410c"
        },
        {
          id: "N6_P6", group: "S6_PRIN", shape: "pill", x: 498, y: 826, w: 414, h: 108,
          tag: "12-21 血泪",
          title: "⑥ 节点定位与物理防毁原则\n新加坡只管索引反代 · 2060/4060 守血泪禁区",
          desc: "新加坡不存业务源码与大体积 3D 成品；硅谷/首尔纯备份；2060 TUN+EasyTier 禁 WinNAT/ICS；无带外物理机重装守五条铁律；先备份后原子替换秒级回滚。",
          accent: "#b91c1c"
        },
        {
          id: "N6_P7", group: "S6_PRIN", shape: "pill", x: 64, y: 950, w: 414, h: 108,
          tag: "12-30 成本",
          title: "⑦ 成本并发与零代理大流量原则\n管理损耗≤40% · 瘦包防烧额 · 额度重置自动停",
          desc: "大体积传输优先云云直传；管理 Token 目标≤10%；DeepSeek 强制瘦包预算+宿主槽锁；控并发防网络践踏；额度跳回 100% 全线停手；三档自适应巡检不空烧缓存。",
          accent: "#d97706"
        },
        {
          id: "N6_P8", group: "S6_PRIN", shape: "pill", x: 498, y: 950, w: 414, h: 108,
          tag: "12-30 纠偏",
          title: "⑧ 真思考深迭代与人话交付原则\n杜绝 1 分钟草草了事 · 剥离黑话编号直说人话",
          desc: "战略与架构必须通读全量原件反复推演迭代，绝不草草输出短段落糊弄；汇报一律朴实人话，剥离内部编号、GPT 黑话与免责套话，只报真结果与真依据。",
          accent: "#991b1b"
        },

        // ---- 三、稳定自持循环方法论（顶排双核支柱 + 下排四大工程心法）----
        {
          id: "N6_M_GOV", group: "S6_METH", shape: "pill", x: 1008, y: 578, w: 414, h: 158,
          tag: "自持免疫核心",
          title: "核心支柱 A · 永不腐坏的内部监管\n有限权力（只出客观结论）× 绝对效力（查出必改）\n常更常新 · 常存常在 · 全智能节点常查",
          desc: "替代人类日常纠偏的关键机制：监管只握“查验出结果”的有限权力，绝不越权代办或膨胀成官僚；但查出的真问题必须被认真对待闭环；按用户最新高频纠偏持续迭代监管标尺（尤重 [1+2]→3 与反假合规），覆盖 OS/工厂/AIP/秘书运行每一处。",
          accent: "#059669", highlight: true
        },
        {
          id: "N6_M_ISO", group: "S6_METH", shape: "pill", x: 1442, y: 578, w: 414, h: 158,
          tag: "v6 自洽核心",
          title: "核心支柱 B · 全域同构架构（结构彻底自洽）\nOS v6 自查 ≅ 工厂自查 ≅ 任意 AIP 自查 ≅ 全局治理\n同构复用 → 降开发负担 · 省智力消耗 · 提管理效率",
          desc: "v6 实现结构彻底自洽后，全系统所有子系统同构：统一计算图、统一七目录、统一 [1+2]→3 查验与四元组知识回流。子系统间互相借鉴、沉淀稳定组织架构——学会一套处处复用，改强一处全域受益。",
          accent: "#0284c7", highlight: true
        },
        {
          id: "N6_M1", group: "S6_METH", shape: "pill", x: 1008, y: 754, w: 414, h: 146,
          tag: "12-22 根基",
          title: "心法 ① · 先立结构特性，再补细节\n把规则写进结构让违规不可能，而非堆补丁",
          desc: "稳定性来自结构简单、唯一事实源与标准单元。每条特性必答两问：① 成立后哪类病从此不可能发生？② 新增模型/节点/入口时核心逻辑是不是真不用跟着改？",
          accent: "#0f766e"
        },
        {
          id: "N6_M2", group: "S6_METH", shape: "pill", x: 1442, y: 754, w: 414, h: 146,
          tag: "12-24 哲学",
          title: "心法 ② · 粗糙降噪组合 × 必要精细平衡\n单模块傻大黑粗笨降噪，靠组合涌现精密",
          desc: "单模块越精细越脆弱、噪声越大；靠干净粗糙模块组合涌现精密。精细只留两处：① 稳定文档固定骨架（机械无歧义交接）；② 单 Agent 内部 1-2 轮自评润色循环。",
          accent: "#15803d"
        },
        {
          id: "N6_M3", group: "S6_METH", shape: "pill", x: 1008, y: 916, w: 414, h: 146,
          tag: "12-30 标杆",
          title: "心法 ③ · 当代最高母版 × 按场景分层派生\n先死磕天花板 Master，AI 自主派生多档版本",
          desc: "贯通人体仿真、3D 孪生、模型对话、系统与工厂全线：先立最高精母版，再按口播特写 vs 远景轻量等场景自动派生多档版本，彻底告别拿粗糙 Demo 等人催。",
          accent: "#0d9488", highlight: true
        },
        {
          id: "N6_M4", group: "S6_METH", shape: "pill", x: 1442, y: 916, w: 414, h: 146,
          tag: "12-24~26 工业",
          title: "心法 ④ · 微内核白嫖红利 × 三模型写前仿真\nCLI 第一公民全平台漂移 · 异构制衡写前炸坑",
          desc: "绝不手搓轮子（先 research 过基底四问）；大厂 CLI 做可插拔发动机免费吃升级红利；高频全归 CLI/MCP 配轻 UI；Gemini 统全局/GPT 攻硬骨头严审/DeepSeek 瘦包并发，写前先异构静态仿真。",
          accent: "#047857"
        },

        // ---- 四、底部闭合机制（4 个六边形节点）----
        {
          id: "N6_L1", group: "S6_LOOP", shape: "hex", x: 72, y: 1176, w: 410, h: 52,
          title: "最新版战略 → 向下编译排期、架构与任务书",
          desc: "发展路线定目标、发展原则定红线、同构方法论定骨架，直接编译为可执行任务",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N6_L2", group: "S6_LOOP", shape: "hex", x: 526, y: 1176, w: 410, h: 52,
          title: "同构执行 + 内部监管 [1+2]→3 全节点常查",
          desc: "OS/工厂/AIP/秘书共享同一套同构查验闭环，有限权力出结论、绝对效力必整改",
          accent: "#059669", highlight: true
        },
        {
          id: "N6_L3", group: "S6_LOOP", shape: "hex", x: 980, y: 1176, w: 410, h: 52,
          title: "正式入口真实使用 + 人类低频品味抽查",
          desc: "零干跑零虚交，只认真实使用体感、通过率、耗时成本与新增纠偏证据",
          accent: "#0284c7"
        },
        {
          id: "N6_L4", group: "S6_LOOP", shape: "hex", x: 1434, y: 1176, w: 418, h: 52,
          title: "四元组回流 → 常新监管标尺 + 升版战略 Vn+1",
          desc: "把每轮新纠偏沉淀入发展原则与监管规则，推动人类辅助进一步退出、自持再上台阶",
          accent: "#38bdf8", highlight: true
        }
      ],
      edges: [
        // 顶层定义包含关系
        { id: "e6-d01", from: "N6_D0", to: "N6_D1", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "包含" },
        { id: "e6-d12", from: "N6_D1", to: "N6_D2", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.0, label: "红线约束" },
        { id: "e6-d23", from: "N6_D2", to: "N6_D3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.0, label: "为监管立标尺" },

        // 定义层向下映射到主区
        { id: "e6-dr", from: "S6_DEF", to: "S6_ROAD", fromPort: "bottom", toPort: "top", curve: false, color: "#c084fc", width: 2.2, label: "统领展开" },

        // 发展路线横向主轴（人辅渐退 → 自持渐强）
        { id: "e6-r12", from: "N6_R1", to: "N6_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "人辅减半" },
        { id: "e6-r23", from: "N6_R2", to: "N6_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "自查自举" },
        { id: "e6-r34", from: "N6_R3", to: "N6_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "完全自持" },

        // 原则与方法论 <-> 路线
        { id: "e6-pr", from: "S6_PRIN", to: "S6_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.5, label: "发展原则护航全周期" },
        { id: "e6-mr", from: "S6_METH", to: "S6_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.5, label: "自持循环替代人类辅助" },
        { id: "e6-pm", from: "S6_PRIN", to: "S6_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#fbbf24", width: 2.5, label: "原则立标尺 × 监管保落地" },

        // 中部向下落地到底部闭环
        { id: "e6-pl", from: "S6_PRIN", to: "S6_LOOP", fromPort: "bottom", toPort: "top", curve: true, color: "#f87171", width: 2.2, label: "红线硬约束" },
        { id: "e6-ml", from: "S6_METH", to: "S6_LOOP", fromPort: "bottom", toPort: "top", curve: true, color: "#34d399", width: 2.2, label: "同构与监管执行" },

        // 底部闭合链
        { id: "e6-l12", from: "N6_L1", to: "N6_L2", fromPort: "right", toPort: "left", curve: false, color: "#a78bfa", width: 2.4, label: "同构执行" },
        { id: "e6-l23", from: "N6_L2", to: "N6_L3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.4, label: "真实检验" },
        { id: "e6-l34", from: "N6_L3", to: "N6_L4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.4, label: "纠偏回流" },
        {
          id: "e6-loop", from: "N6_L4", to: "N6_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#38bdf8", width: 2.8,
          label: "常新监管 + 用战略迭代战略",
          ctrl: [{ x: 1936, y: 1202 }, { x: 1936, y: 370 }],
          labelPos: { x: 1936, y: 786 }
        }
      ]
    }
  },

  // =========================================================================
  // V7 · 底层哲学与分形同构定纲版（剥离碎铁律 · 五大底层哲学原则 × 大循环同构派生子循环 × 参考案例分层）
  // =========================================================================
  {
    version: "V7",
    label: "V7 · 底层哲学与分形同构定纲版（五大哲学原则 × 大循环派生子循环 × 参考案例分层 · 唯一最新版）",
    meta: {
      title: "办公体系 AGI 总体战略 · V7（唯一自包含最新版）",
      subtitle: "彻底剥离具体碎操作条文，立住底层哲学与思路框架：总体战略 = 发展路线（人辅渐退→自持渐强）+ 五大底层发展原则（哲学与思路框架）+ 大自持循环方法论（同构母体，自动派生一切下级子循环）；历史高频纠偏与血泪事故归入「参考案例层」，用于归因印证与方案前置提示",
      updatedAt: "2026-12-30 13:30"
    },
    graph: {
      groups: [
        // 顶区：零、概念层级定义（严格剥离战略本体 vs 参考案例 vs 战术产物）
        {
          id: "S7_DEF", organic: true,
          title: "零、顶层概念定义与层级关系（战略只立底层哲学、路线与同构母体，不塞具体碎条文）",
          subtitle: "统一交流语言：任何具体纠偏事故均因未做到战略原则或方法论某一条而起，归入参考案例层反证与加固循环",
          x: 40, y: 30, w: 1840, h: 152,
          bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 第一区：一、发展路线（人辅渐退 × 自持渐强）
        {
          id: "S7_ROAD", organic: true,
          title: "一、发展路线：人类辅助逐级退场 × 体系自持逐级接棒（立足 5-6 天 AGI 萌芽期）",
          subtitle: "用稳定自持循环把人类的实时辅助一点一点替代掉，从萌芽破冰演进到成熟复利",
          x: 40, y: 224, w: 1840, h: 220,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 第二区（中左）：二、五大底层发展原则（哲学与分析思路框架）
        {
          id: "S7_PRIN", organic: true,
          title: "二、五大底层发展原则（哲学理论与分析思路框架 · 一切具体规矩的母源）",
          subtitle: "不列主机/脚本等碎条文，只立根本哲学与思考框架；点击任意卡片看它向下映射的具体参考案例",
          x: 40, y: 488, w: 896, h: 524,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 第三区（中右）：三、大自持循环方法论（同构母体 → 自动派生一切子循环）
        {
          id: "S7_METH", organic: true,
          title: "三、大自持循环方法论（万物同构母体：用大循环派生子循环，无循环先立循环）",
          subtitle: "靠「永不腐坏独立监管」替代人类纠偏，靠「全域分形同构」减轻开发负担与智力消耗、拉高管理效率",
          x: 984, y: 488, w: 896, h: 524,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、参考案例层与战术编译层（非战略本体，服务于归因与方案稳态）
        {
          id: "S7_REF", organic: true, dashed: true,
          title: "四、参考案例层与战术编译层（非战略本体 · 历史纠偏归入参考，反证方法论并在做方案时前置提示）",
          subtitle: "出问题先追问「没做到哪条底层原则/方法论，还是方法论缺了一块」；沉淀参考案例稳固子循环，缺口反哺升级 Vn+1",
          x: 40, y: 1058, w: 1840, h: 128,
          bg: "#1e293b", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // ---- 零、顶层概念定义（4 张）----
        {
          id: "N7_D0", group: "S7_DEF", shape: "pill", x: 68, y: 82, w: 430, h: 80,
          tag: "L0 总纲",
          title: "总体战略（顶层哲学与演进总纲）\n＝ 发展路线 ＋ 发展原则 ＋ 大自持循环方法论",
          desc: "战略只承载根本方向、底层哲学思路框架与同构循环母体；具体纠偏事件属于「参考案例」，排期/任务书/代码属于「战术产物」。",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N7_D1", group: "S7_DEF", shape: "pill", x: 536, y: 82, w: 420, h: 80,
          tag: "L1 往哪去",
          title: "发展路线（人辅退场与自持演进轴）\n定义四阶段跃迁：人类辅助渐退 → 体系自持渐强",
          desc: "锚定当前 AGI 萌芽期，刻画每一阶段的核心矛盾、淘汰旧态与自持接棒刻度。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N7_D2", group: "S7_DEF", shape: "pill", x: 984, y: 82, w: 420, h: 80,
          tag: "L1 怎么想",
          title: "发展原则（底层哲学与分析思路框架）\n五条根本原则，是一切具体规矩与监管标尺的母源",
          desc: "不写零碎操作铁律；每次人类纠偏本质上都是未做到其中一条或多条，原则为监管提供根本评判尺度。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N7_D3", group: "S7_DEF", shape: "pill", x: 1432, y: 82, w: 420, h: 80,
          tag: "L1 靠什么稳",
          title: "大自持循环方法论（分形同构母体）\n永不腐坏内部监管 × 自动同构派生一切子循环",
          desc: "替代人类日常纠偏的核心发动机：没有子循环时先以大循环为依据创立子循环，使子循环天然适配当下问题且契合原则与路线。",
          accent: "#059669", highlight: true
        },

        // ---- 一、发展路线（4 阶段，y: 280, h: 144）----
        {
          id: "N7_R1", group: "S7_ROAD", shape: "pill", x: 68, y: 280, w: 426, h: 144,
          tag: "人辅主导 · 当前",
          title: "一期 · AGI 萌芽破冰期（高速探索 5-6 天）\n自持刻度：人辅高频纠偏 → 抽离立住底层哲学与大循环\n主攻：清假测、接真入口、立首版天花板母版",
          desc: "清醒承认萌芽现实（工厂实测通过率 6.06%、v6 未真切流、母版精度未达标）；把高频纠偏沉淀为参考案例与监管标尺，跑通首批真实闭环。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N7_R2", group: "S7_ROAD", shape: "pill", x: 520, y: 280, w: 426, h: 144,
          tag: "人辅减半 · 自洽",
          title: "二期 · 工程化稳产期（v6 结构彻底自洽）\n自持刻度：人辅退至阶段抽查 → 同构子循环接管日常\n主攻：OS/工厂/AIP 全面同构自查 + 母版自动派生",
          desc: "v6 正式接棒实现全域结构自洽，大循环向所有底座、工厂与业务产线同构下放子循环，工厂稳产高精低耗，全业务跑通母版→多档派生。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N7_R3", group: "S7_ROAD", shape: "pill", x: 972, y: 280, w: 426, h: 144,
          tag: "人辅退居拐点",
          title: "三期 · 自举自治期（体系自己长）\n自持刻度：人辅仅在战略拐点介入 → 自创子循环与自举\n主攻：内部监管常新防腐 + 遇新问题自动立子循环",
          desc: "永不腐坏的内部监管自动揪出线上短板与能力缺口；母厂按真实数据自举升版；体系面对新领域可自主以大循环派生子循环并闭环演进。",
          accent: "#059669", highlight: true
        },
        {
          id: "N7_R4", group: "S7_ROAD", shape: "pill", x: 1424, y: 280, w: 428, h: 144,
          tag: "人只定品味方向",
          title: "四期 · 成熟复利与对外交付期\n自持刻度：体系完全自持 → 一人一军团规模复利\n主攻：模型无关复利资产 + 卖标不泄本对外交付",
          desc: "人类专注创造性战略与最高品味抽查；底层模型随意换代而母版库、方法论库、参考案例库、知识库与智件库持续复利，稳定对外交付。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、五大底层发展原则（哲学与思路框架，2 + 2 + 1 格局）----
        {
          id: "N7_P1", group: "S7_PRIN", shape: "pill", x: 64, y: 546, w: 414, h: 138,
          tag: "哲学 ① · 真实",
          title: "一、第一性真实原则\n只认真实世界、真实入口与客观实证\n脱离真实使用的虚构自证归零",
          desc: "分析思路：任何结论必须锚定真实运行态与真实使用体感。参考映射：废除 --dry-run/沙盒假测与语法自夸；未投产半成品不进保护基线；回归问题先 git diff 真实差异二分；杜绝 1 分钟草草敷衍。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N7_P2", group: "S7_PRIN", shape: "pill", x: 498, y: 546, w: 414, h: 138,
          tag: "哲学 ② · 结构",
          title: "二、结构自洽与极简降噪原则\n靠结构本身让错难发生，绝不靠堆补丁换稳定\n单模块粗糙降噪，组合涌现精密，绝不造轮子",
          desc: "分析思路：先立结构特性（唯一事实源、清晰边界、同构复用），再补细节；只在文档骨架与单步自评处留必要精细。参考映射：AIOS 七目录封顶、微内核全插件、白嫖大厂红利、CLI 第一公民。",
          accent: "#ea580c", highlight: true
        },
        {
          id: "N7_P3", group: "S7_PRIN", shape: "pill", x: 64, y: 702, w: 414, h: 138,
          tag: "哲学 ③ · 标杆",
          title: "三、天花板母版与场景派生原则\n核心能力先死磕当代最高标杆母版（Master）\n再由体系按使用场景自动向下派生多档版本",
          desc: "分析思路：绝不把低配粗糙 Demo 当终点等人类催改，从战略源头自动推导「母版→分层版本」架构。参考映射：人体仿真精准底板与细腻皮肤母版→口播/轻量派生、3D 孪生、Gemini 标杆对话对齐。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N7_P4", group: "S7_PRIN", shape: "pill", x: 498, y: 702, w: 414, h: 138,
          tag: "哲学 ④ · 边界",
          title: "四、权责边界与人机各归其位原则\n人类掌方向与品味，体系战略内全权成事再审\n管理定框、执行落地、监管独立，绝不越界串台",
          desc: "分析思路：尊重人类作为碳基战略者的带宽边界，减少无谓请示与信息噪音。参考映射：全线权限交割、Ring 0/3 分离、六管五放任务书、朴实人话交付、独立【批示】段、卖标不泄本与节点物理边界。",
          accent: "#c2410c"
        },
        {
          id: "N7_P5", group: "S7_PRIN", shape: "pill", x: 64, y: 858, w: 848, h: 134,
          tag: "哲学 ⑤ · 核心免疫",
          title: "五、反腐坏与反异化原则（对抗智能体系统性熵增）\n承认智能体天然存在偷懒、缩水、假合规拒活、画蛇添足与规则僵化倾向\n必须以独立、常新、有限权力×绝对效力的监管机制持续刮骨去油、绝不妥协",
          desc: "分析思路：体系越自动化越要防内部腐坏与过度防御异化。参考映射：拦截 GPT 假合规拒活与砍范围、规划发散实现极简、[1+2]→3 两段三轨查验与三轮熔断、瘦身禁删软红线、防主机毁损与算力空烧。",
          accent: "#b91c1c", highlight: true
        },

        // ---- 三、大自持循环方法论（同构母体）----
        {
          id: "N7_M_GOV", group: "S7_METH", shape: "pill", x: 1008, y: 546, w: 414, h: 150,
          tag: "免疫支柱",
          title: "支柱 A · 永不腐坏的独立内部监管\n有限权力（只查出客观结论，绝不越权代办）\n绝对效力（查出必改）· 常更常新 · 全节点常查",
          desc: "替代人类日常纠偏的关键：以五大发展原则为尺子，在智能结构运行每一处常态化执行 [1+2]→3（查漏补缺→反过度防御刮骨去油→三轮熔断重审架构），绝不僵化腐坏。",
          accent: "#059669", highlight: true
        },
        {
          id: "N7_M_ISO", group: "S7_METH", shape: "pill", x: 1442, y: 546, w: 414, h: 150,
          tag: "同构支柱",
          title: "支柱 B · 分形同构派生律（万物皆同构）\n大循环自动同构下放为一切下级子循环\n无子循环先按大循环立子循环，再解具体问题",
          desc: "核心价值：OS v6 结构彻底自洽后，全系统各层级与子系统共享同构循环——互相借鉴、沉淀稳定组织架构，大幅减轻开发负担、节省智力消耗、成倍拉高管理效率。",
          accent: "#0284c7", highlight: true
        },
        {
          id: "N7_M_CORE", group: "S7_METH", shape: "pill", x: 1008, y: 714, w: 848, h: 126,
          tag: "五步同构母环",
          title: "大自持循环标准五步骨架（任意层级通用母环）\n① 立标与派生（定母版与场景） → ② 特性降噪与异构构造（写前仿真 + 按天性分工）\n→ ③ 独立监管常查（[1+2]→3 + 三轮熔断） → ④ 真实入口检验 → ⑤ 归因沉淀与元迭代",
          desc: "所有子循环均从这五步母环同构派生，只替换具体领域输入输出与参考案例，核心结构、查验逻辑与知识回流机制完全一致。",
          accent: "#0f766e", highlight: true
        },
        // 底部 4 个同构子循环（视觉直观呈现大循环派生一切子循环）
        {
          id: "N7_SUB1", group: "S7_METH", shape: "pill", x: 1008, y: 858, w: 198, h: 134,
          tag: "同构子循环 1",
          title: "OfficeOS v6\n系统自查与\n底座演进循环",
          desc: "由大循环同构派生：自查核心底座自洽性、七目录与插件健康、直打正式入口演进。",
          accent: "#0284c7"
        },
        {
          id: "N7_SUB2", group: "S7_METH", shape: "pill", x: 1224, y: 858, w: 198, h: 134,
          tag: "同构子循环 2",
          title: "AGI 工厂\n拆单制造与\n自举升版循环",
          desc: "由大循环同构派生：标书立标→多路并发制造→独立监管审查→钢印装卸→实测数据自举。",
          accent: "#059669"
        },
        {
          id: "N7_SUB3", group: "S7_METH", shape: "pill", x: 1440, y: 858, w: 198, h: 134,
          tag: "同构子循环 3",
          title: "业务 AIP\n母版打磨与\n分层派生循环",
          desc: "由大循环同构派生：人体/3D/自媒体先立最高母版→自动派生多档版本→真实品味抽查迭代。",
          accent: "#0d9488"
        },
        {
          id: "N7_SUB4", group: "S7_METH", shape: "pill", x: 1656, y: 858, w: 198, h: 134,
          tag: "同构子循环 4",
          title: "方案设计与\n秘书处治理\n自进化循环",
          desc: "由大循环同构派生：做方案先对照原则与参考案例→写前推演→独立审阅→实战回流升级。",
          accent: "#15803d"
        },

        // ---- 四、参考案例层与战术编译层（3 张，y: 1110, h: 58）----
        {
          id: "N7_REF1", group: "S7_REF", shape: "hex", x: 72, y: 1110, w: 560, h: 58,
          title: "参考案例与纠偏实例库（Reference Cases · 非战略本体）",
          desc: "收录 12-03 至 12-30 全部高频纠偏与血泪事故（2060 瘫网、4060 装机、干跑假测、6.06% 通过率、豆包巨包、人体精度等），逐条归因到具体缺失的原则或循环环节。",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N7_REF2", group: "S7_REF", shape: "hex", x: 676, y: 1110, w: 560, h: 58,
          title: "方案前置提示：做某类方案时重点注意哪几条核心方法论",
          desc: "借助同类参考案例在子循环启动前精准预警（如基础设施防物理毁损、工厂防假合规与巨包、业务防粗糙 Demo），让子循环越跑越稳。",
          accent: "#a78bfa", highlight: true
        },
        {
          id: "N7_REF3", group: "S7_REF", shape: "hex", x: 1280, y: 1110, w: 572, h: 58,
          title: "战术编译产物（排期/任务书/代码）＋ 缺口反哺升级战略 Vn+1",
          desc: "具体排期、六管五放任务书与代码均向下编译产出；若案例暴露出原则或大循环本身有缺口，反向迭代完善战略 Vn+1，并同构惠及全部子循环。",
          accent: "#34d399", highlight: true
        }
      ],
      edges: [
        // 顶层定义关系
        { id: "e7-d01", from: "N7_D0", to: "N7_D1", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "包含" },
        { id: "e7-d12", from: "N7_D1", to: "N7_D2", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.0, label: "哲学约束" },
        { id: "e7-d23", from: "N7_D2", to: "N7_D3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.0, label: "立监管尺度" },
        { id: "e7-dr",  from: "S7_DEF", to: "S7_ROAD", fromPort: "bottom", toPort: "top", curve: false, color: "#c084fc", width: 2.2, label: "统领展开" },

        // 发展路线横向主轴
        { id: "e7-r12", from: "N7_R1", to: "N7_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "人辅减半" },
        { id: "e7-r23", from: "N7_R2", to: "N7_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "同构自举" },
        { id: "e7-r34", from: "N7_R3", to: "N7_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "完全自持" },

        // 原则 <-> 路线 <-> 方法论
        { id: "e7-pr", from: "S7_PRIN", to: "S7_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.4, label: "底层哲学护航" },
        { id: "e7-mr", from: "S7_METH", to: "S7_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.4, label: "自持循环替人辅" },
        { id: "e7-pm", from: "S7_PRIN", to: "S7_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#fbbf24", width: 2.5, label: "原则立尺度 × 监管保落地" },

        // 大循环内部同构派生箭头（母环 → 4 个子循环）
        { id: "e7-c1", from: "N7_M_CORE", to: "N7_SUB1", fromPort: "bottom", toPort: "top", curve: false, color: "#38bdf8", width: 1.8, label: "" },
        { id: "e7-c2", from: "N7_M_CORE", to: "N7_SUB2", fromPort: "bottom", toPort: "top", curve: false, color: "#34d399", width: 1.8, label: "同构派生" },
        { id: "e7-c3", from: "N7_M_CORE", to: "N7_SUB3", fromPort: "bottom", toPort: "top", curve: false, color: "#2dd4bf", width: 1.8, label: "" },
        { id: "e7-c4", from: "N7_M_CORE", to: "N7_SUB4", fromPort: "bottom", toPort: "top", curve: false, color: "#4ade80", width: 1.8, label: "" },

        // 中部与底部参考案例层的双向连接
        { id: "e7-pref", from: "S7_PRIN", to: "S7_REF", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#f87171", width: 2.2, label: "案例归因印证原则" },
        { id: "e7-mref", from: "S7_METH", to: "S7_REF", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#34d399", width: 2.2, label: "以案稳循环 · 缺口反哺母环" },

        // 底部三卡片串联 + 右侧元进化大回环
        { id: "e7-ref12", from: "N7_REF1", to: "N7_REF2", fromPort: "right", toPort: "left", curve: false, color: "#a78bfa", width: 2.2, label: "前置预警" },
        { id: "e7-ref23", from: "N7_REF2", to: "N7_REF3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.2, label: "实战编译" },
        {
          id: "e7-loop", from: "N7_REF3", to: "N7_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#38bdf8", width: 2.8,
          label: "反哺完善哲学与大循环（Vn+1）",
          ctrl: [{ x: 1938, y: 1139 }, { x: 1938, y: 352 }],
          labelPos: { x: 1938, y: 745 }
        }
      ]
    }
  },

  // =========================================================================
  // V8 · 总体战略初版定稿（四步通用同构循环 × 逐层溯源寻解链 × 形神同构分形托管 × 品味对齐与产业供应链方向）
  // =========================================================================
  {
    version: "V8",
    label: "V8 · 总体战略初版定稿（四步同构闭环 × 逐层溯源寻解链 × 形神同构分形托管 · 唯一最新版）",
    meta: {
      title: "办公体系 AGI 总体战略 · V8（初版定稿 · 唯一自包含最新版）",
      subtitle: "一切自洽于战略：总体战略 = 发展路线（人辅渐退自持 × 工厂从作坊走向产业供应链）+ 五大底层哲学原则 + 大自持循环方法论（创立→完善→使用→迭代 · 形神同构分形托管 · 永不腐坏独立监管）；遇阻按「本层→上层战略→自然人→现实世界与社会」逐层寻解，最终让 OS×工厂×AIP 整体进化至与人类审美高度一致",
      updatedAt: "2026-12-30 13:42"
    },
    graph: {
      groups: [
        // 顶区：零、顶层概念定义与层级总纲
        {
          id: "S8_DEF", organic: true,
          title: "零、总体战略顶层定义（V8 初版定稿 · 万流归宗，一切自洽于战略）",
          subtitle: "战略只立根本方向、底层哲学思路框架与同构母环；历史纠偏归入参考案例层，排期/任务书/代码归入战术编译层",
          x: 40, y: 28, w: 1840, h: 148,
          bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 第一区：一、发展路线
        {
          id: "S8_ROAD", organic: true,
          title: "一、发展路线：人类辅助渐退自持 × 工厂从「小作坊」演化为「清晰产业供应链生态」",
          subtitle: "立足 5-6 天 AGI 萌芽期，以「上屏成果与交互对齐人类品味」为牵引，逐步长成一人一军团的成熟产业化体系",
          x: 40, y: 218, w: 1840, h: 214,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 第二区（中左）：二、五大底层发展原则
        {
          id: "S8_PRIN", organic: true,
          title: "二、五大底层发展原则（哲学理论与分析思路框架 · 一切规矩与监管尺度的母源）",
          subtitle: "不堆砌碎操作条文，立住底层分析思路；具体纠偏事件作为参考案例印证与提示",
          x: 40, y: 476, w: 896, h: 528,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 第三区（中右）：三、大自持循环方法论
        {
          id: "S8_METH", organic: true,
          title: "三、大自持循环方法论（创立→完善→使用→迭代 × 形神同构分形托管）",
          subtitle: "工厂即分形托管器：把立标/理需求/派发/监管/检验的「形与神」完整派生给一切子循环与 AIP，彻底消灭碎片化随机发挥",
          x: 984, y: 476, w: 896, h: 528,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、战略逐层溯源寻解链 × 参考案例层
        {
          id: "S8_ESC", organic: true, dashed: true,
          title: "四、战略逐层溯源寻解链（永不死胡同的同构进化律）× 参考案例层",
          subtitle: "使用中发现问题逐层向上寻解：本层子循环 → 上一层战略 → 自然人研讨 → 放眼现实世界与人类社会经验；案例归因反哺升版",
          x: 40, y: 1048, w: 1840, h: 156,
          bg: "#1e293b", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // ---- 零、顶层定义（4 张，y: 80, h: 78）----
        {
          id: "N8_D0", group: "S8_DEF", shape: "pill", x: 68, y: 80, w: 430, h: 78,
          tag: "L0 总纲",
          title: "总体战略（V8 初版定稿 · 唯一总纲）\n＝ 发展路线 ＋ 五大底层原则 ＋ 大自持循环方法论",
          desc: "一切进化的唯一依据就是战略本身；系统通过「上屏」让人类直观检验自持循环，整体向与人类审美高度一致进化。",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N8_D1", group: "S8_DEF", shape: "pill", x: 536, y: 80, w: 420, h: 78,
          tag: "L1 方向轴",
          title: "发展路线（双主轴演进）\n人辅渐退自持 × 工厂从作坊走向产业供应链生态",
          desc: "把人类实时纠偏一点一点替代掉，同时参考现实世界产业上下游格局，将零散生产演化为清晰供应链体系。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N8_D2", group: "S8_DEF", shape: "pill", x: 984, y: 80, w: 420, h: 78,
          tag: "L1 哲学层",
          title: "五大底层发展原则（思路框架）\n只立根本哲学与分析思路，不塞零碎操作条文",
          desc: "任何历史纠偏本质都是未做到原则或方法论某一条；具体事件归入参考案例层，用于归因印证与做方案前置预警。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N8_D3", group: "S8_DEF", shape: "pill", x: 1432, y: 80, w: 420, h: 78,
          tag: "L1 同构母体",
          title: "大自持循环方法论（万物同构）\n创立→完善→使用→迭代 · 形神同构派生一切",
          desc: "由永不腐坏独立监管 + 分形托管派生律组成：无子循环先按大循环立子循环，使 OS/工厂/AIP 全部形神同构。",
          accent: "#059669", highlight: true
        },

        // ---- 一、发展路线（4 阶段，y: 274, h: 140）----
        {
          id: "N8_R1", group: "S8_ROAD", shape: "pill", x: 68, y: 274, w: 426, h: 140,
          tag: "一期 · 当前萌芽",
          title: "一期 · 萌芽破冰与定纲（起步 5-6 天）\n人辅主导立定 V8 哲学与大循环 · 清假测接真入口\n首批派生：品味对齐 AIP ＋ 天花板母版样件",
          desc: "清醒锚定 6.06% 通过率与 v6 未切流现实；把成果与任务规范上屏，先由工厂分形派生「人类品味与审美对齐 AIP」，彻底结束靠一条提示词随机发挥的历史。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N8_R2", group: "S8_ROAD", shape: "pill", x: 520, y: 274, w: 426, h: 140,
          tag: "二期 · 自洽稳产",
          title: "二期 · 工程稳产与形神同构\n人辅减半 · OS v6 彻底自洽 · 全节点同构自查\n工厂从单点小作坊转向清晰上下游工序链",
          desc: "v6 正式接棒后，OS/工厂/业务 AIP 全面实现形神同构；所有上屏界面与交互按品味 AIP 统一对齐；全业务跑通「天花板母版→多场景自动派生」。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N8_R3", group: "S8_ROAD", shape: "pill", x: 972, y: 274, w: 426, h: 140,
          tag: "三期 · 自举自治",
          title: "三期 · 自举自治与战略巡检进化\n人辅退居战略拐点 · 战略巡检 Agent 常驻找偏差\n母厂按产业供应链模式自主造新厂、自创子循环",
          desc: "专门的战略对齐进化 Agent 持续拿战略照全身，主动发现偏离与进化点；永不腐坏内部监管常更常新，体系自主发现短板并闭环升级。",
          accent: "#059669", highlight: true
        },
        {
          id: "N8_R4", group: "S8_ROAD", shape: "pill", x: 1424, y: 274, w: 428, h: 140,
          tag: "四期 · 审美共振",
          title: "四期 · 成熟产业生态与审美共振\n人只定方向与最高品味 · 体系完全自持复利\nOS × 工厂 × AIP 整体进化至与人类审美一致",
          desc: "形成上下游清晰的现代智件产业生态；底层模型随意换代而母版库、品味库、案例库与智件库持续复利；对外规模化高精交付，严守母体物理隔离。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、五大底层发展原则（2 + 2 + 1，y: 534..986）----
        {
          id: "N8_P1", group: "S8_PRIN", shape: "pill", x: 64, y: 534, w: 414, h: 138,
          tag: "原则 ① · 真实",
          title: "一、第一性真实原则\n只认真实世界、正式入口、上屏实效与客观实证\n脱离真实使用的虚构演练与敷衍归零",
          desc: "参考映射：废除 --dry-run/沙盒假测与语法自夸；未投产不进保护基线；回归问题先 git diff 二分；杜绝 1 分钟草草敷衍。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N8_P2", group: "S8_PRIN", shape: "pill", x: 498, y: 534, w: 414, h: 138,
          tag: "原则 ② · 结构",
          title: "二、结构自洽与极简降噪原则\n靠结构本身让错难发生，绝不靠堆补丁换稳定\n单模块粗糙降噪，组合涌现精密，绝不造轮子",
          desc: "参考映射：先立结构特性再补细节、AIOS 七目录封顶、微内核全插件、白嫖大厂运行器红利、CLI 第一公民、只在骨架与自评留精细。",
          accent: "#ea580c", highlight: true
        },
        {
          id: "N8_P3", group: "S8_PRIN", shape: "pill", x: 64, y: 690, w: 414, h: 138,
          tag: "原则 ③ · 标杆与品味",
          title: "三、天花板母版与品味派生原则\n以人类最高品味与当代天花板立母版（Master）\n再由体系按使用场景自动向下派生多档版本",
          desc: "参考映射：从历史要求与 Twitter 等公认优秀界面挖掘人类审美；人体仿真精准底板与细腻皮肤母版→口播/轻量派生；Gemini 对话标杆对齐。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N8_P4", group: "S8_PRIN", shape: "pill", x: 498, y: 690, w: 414, h: 138,
          tag: "原则 ④ · 边界",
          title: "四、权责边界与人机各归其位原则\n人类掌方向与终极品味，体系战略内全权成事上屏\n管理、执行、监管与母体隔离各司其职零越界",
          desc: "参考映射：全线权限交割做完再审、Ring 0/3 绝对分离、六管五放任务书、朴实人话交付、节点物理边界、卖标不泄本。",
          accent: "#c2410c"
        },
        {
          id: "N8_P5", group: "S8_PRIN", shape: "pill", x: 64, y: 846, w: 848, h: 138,
          tag: "原则 ⑤ · 核心免疫",
          title: "五、反腐坏与反异化原则（对抗智能体系统性熵增）\n承认智能体天然存在偷懒、缩水、假合规拒活、画蛇添足与规则僵化倾向\n必须以有限权力×绝对效力的独立常新监管持续刮骨去油，绝不妥协",
          desc: "参考映射：拦截 GPT 假合规拒活与砍范围；规划发散实现极简；[1+2]→3 两段三轨查验与三轮熔断；宪法瘦身禁删软；防物理毁损与巨包烧额。",
          accent: "#b91c1c", highlight: true
        },

        // ---- 三、大自持循环方法论（支柱 A/B + 四步通用闭环 + 四大同构落地）----
        {
          id: "N8_M_GOV", group: "S8_METH", shape: "pill", x: 1008, y: 534, w: 414, h: 142,
          tag: "自持免疫",
          title: "支柱 A · 永不腐坏的独立内部监管\n有限权力（只出客观结论）× 绝对效力（查出必改）\n常更常新 · 全智能节点常查 · [1+2]→3 + 三轮熔断",
          desc: "替代人类日常纠偏的关键机制：以五大原则为尺度，先并行查漏洞漏做(1+2)，修完再跑第 3 轨刮骨去油砍多余限制，3 轮不解熔断重审架构。",
          accent: "#059669", highlight: true
        },
        {
          id: "N8_M_ISO", group: "S8_METH", shape: "pill", x: 1442, y: 534, w: 414, h: 142,
          tag: "分形托管",
          title: "支柱 B · 形神同构与分形托管\n工厂即分形托管器：把立标/理需求/派发/监管的\n「形与神」完整派生给一切子循环与 AIP",
          desc: "根治「随手丢一条提示词让模型随机发挥」的顽疾：无子循环先按大循环创立子循环，OS/工厂/AIP 全同构复用，大幅减开发负担、省智力、提管理效率。",
          accent: "#0284c7", highlight: true
        },
        {
          id: "N8_M_4STEP", group: "S8_METH", shape: "pill", x: 1008, y: 694, w: 848, h: 120,
          tag: "万物通用母环",
          title: "四步通用同构闭环：创立 → 完善 → 使用 → 迭代（永动重构）\n① 创立（依上层战略立标建构） → ② 完善（特性降噪 + 写前仿真 + [1+2]→3 监管打磨）\n→ ③ 使用（正式入口真跑上屏） → ④ 迭代（发现问题依战略逐层溯源解决 → 再次完善使用）",
          desc: "战略本身、OfficeOS、AGI 工厂、每一个 AIP、每一份方案都严格运行在这同一套四步同构循环里，越转越稳。",
          accent: "#0f766e", highlight: true
        },
        // 底部 4 个核心同构体
        {
          id: "N8_SUB1", group: "S8_METH", shape: "pill", x: 1008, y: 832, w: 198, h: 152,
          tag: "同构体 1",
          title: "OfficeOS v6\n底座自洽与\n大屏呈现循环",
          desc: "承载全系能力与统一上屏交互，结构彻底自洽，同构自查覆盖全底座。",
          accent: "#0284c7"
        },
        {
          id: "N8_SUB2", group: "S8_METH", shape: "pill", x: 1224, y: 832, w: 198, h: 152,
          tag: "同构体 2",
          title: "AGI 工厂\n分形托管与\n产业供应链",
          desc: "专职派生形神同构的 AIP；仿照现实产业格局从作坊演化为清晰上下游供应链。",
          accent: "#059669", highlight: true
        },
        {
          id: "N8_SUB3", group: "S8_METH", shape: "pill", x: 1440, y: 832, w: 198, h: 152,
          tag: "同构体 3",
          title: "品味对齐 AIP\n发掘人类审美\n统一全站体验",
          desc: "由工厂分形派生的首个标杆 AIP：从历史要求与优秀界面持续对齐人类品味，指导大屏与产线。",
          accent: "#0d9488", highlight: true
        },
        {
          id: "N8_SUB4", group: "S8_METH", shape: "pill", x: 1656, y: 832, w: 198, h: 152,
          tag: "同构体 4",
          title: "战略巡检 Agent\n拿战略照全身\n驱动持续进化",
          desc: "专门以总体战略为唯一尺子持续巡检全系统，发现偏离与进化机会，让万物向战略收敛。",
          accent: "#15803d", highlight: true
        },

        // ---- 四、战略逐层溯源寻解链 × 参考案例层（5 张串联，y: 1104, h: 78）----
        {
          id: "N8_E1", group: "S8_ESC", shape: "hex", x: 68, y: 1104, w: 324, h: 78,
          title: "① 本层使用发现问题\n依本层子循环完善解决",
          desc: "绝大多数日常偏差在本层「使用→完善」小循环内即按原则闭环消化。",
          accent: "#34d399"
        },
        {
          id: "N8_E2", group: "S8_ESC", shape: "hex", x: 424, y: 1104, w: 324, h: 78,
          title: "② 本层不自洽 / 解不了\n向上查上一层战略修正",
          desc: "触及三轮熔断或本层规则冲突时，自动上溯一层，用上层战略重构本层子循环。",
          accent: "#fbbf24"
        },
        {
          id: "N8_E3", group: "S8_ESC", shape: "hex", x: 780, y: 1104, w: 324, h: 78,
          title: "③ 总体战略彻底不自洽\n与人类（自然人）研讨更新",
          desc: "当总体战略本身暴露盲区或矛盾，才惊动自然人战略者研讨定调、更新总纲。",
          accent: "#f87171", highlight: true
        },
        {
          id: "N8_E4", group: "S8_ESC", shape: "hex", x: 1136, y: 1104, w: 324, h: 78,
          title: "④ 自然人亦存经验盲区\n放眼现实世界与社会寻解",
          desc: "我们同属社会一分子：经验触顶时向全球实践、行业生态与人类社会智慧取经（如引入现代产业供应链架构）。",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N8_E5", group: "S8_ESC", shape: "hex", x: 1492, y: 1104, w: 360, h: 78,
          title: "⑤ 沉淀参考案例（以案稳循环）\n反哺升版唯一最新战略 Vn+1",
          desc: "所有纠偏与跨界经验沉淀入参考案例库（做同类方案时前置预警），同时升版战略并同构惠及全局。",
          accent: "#c084fc", highlight: true
        }
      ],
      edges: [
        // 顶层定义关系
        { id: "e8-d01", from: "N8_D0", to: "N8_D1", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "包含" },
        { id: "e8-d12", from: "N8_D1", to: "N8_D2", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.0, label: "哲学约束" },
        { id: "e8-d23", from: "N8_D2", to: "N8_D3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.0, label: "立监管尺度" },
        { id: "e8-dr",  from: "S8_DEF", to: "S8_ROAD", fromPort: "bottom", toPort: "top", curve: false, color: "#c084fc", width: 2.2, label: "统领展开" },

        // 发展路线横向主轴
        { id: "e8-r12", from: "N8_R1", to: "N8_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "形神同构" },
        { id: "e8-r23", from: "N8_R2", to: "N8_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "巡检自举" },
        { id: "e8-r34", from: "N8_R3", to: "N8_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "审美共振" },

        // 原则 <-> 路线 <-> 方法论
        { id: "e8-pr", from: "S8_PRIN", to: "S8_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.4, label: "底层哲学护航" },
        { id: "e8-mr", from: "S8_METH", to: "S8_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.4, label: "四步闭环替人辅" },
        { id: "e8-pm", from: "S8_PRIN", to: "S8_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#fbbf24", width: 2.5, label: "原则立尺度 × 监管保落地" },

        // 四步母环向下派生 4 个同构体
        { id: "e8-c1", from: "N8_M_4STEP", to: "N8_SUB1", fromPort: "bottom", toPort: "top", curve: false, color: "#38bdf8", width: 1.8, label: "" },
        { id: "e8-c2", from: "N8_M_4STEP", to: "N8_SUB2", fromPort: "bottom", toPort: "top", curve: false, color: "#34d399", width: 1.8, label: "形神同构派生" },
        { id: "e8-c3", from: "N8_M_4STEP", to: "N8_SUB3", fromPort: "bottom", toPort: "top", curve: false, color: "#2dd4bf", width: 1.8, label: "" },
        { id: "e8-c4", from: "N8_M_4STEP", to: "N8_SUB4", fromPort: "bottom", toPort: "top", curve: false, color: "#4ade80", width: 1.8, label: "" },

        // 中部与底部逐层溯源链连接
        { id: "e8-pe", from: "S8_PRIN", to: "S8_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#f87171", width: 2.2, label: "案例归因印证原则" },
        { id: "e8-me", from: "S8_METH", to: "S8_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#34d399", width: 2.2, label: "不自洽即逐层上溯" },

        // 底部 5 级逐层溯源寻解链
        { id: "e8-e12", from: "N8_E1", to: "N8_E2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "上溯" },
        { id: "e8-e23", from: "N8_E2", to: "N8_E3", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.2, label: "上溯" },
        { id: "e8-e34", from: "N8_E3", to: "N8_E4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.2, label: "向世界寻解" },
        { id: "e8-e45", from: "N8_E4", to: "N8_E5", fromPort: "right", toPort: "left", curve: false, color: "#c084fc", width: 2.2, label: "沉淀升维" },
        {
          id: "e8-loop", from: "N8_E5", to: "N8_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#c084fc", width: 2.8,
          label: "升版战略 Vn+1（全域同构受益）",
          ctrl: [{ x: 1938, y: 1143 }, { x: 1938, y: 344 }],
          labelPos: { x: 1938, y: 744 }
        }
      ]
    }
  },

  // =========================================================================
  // V9 · 总体战略完整定稿（融入「AI 政治 × 粗糙骨架容错冗余 × 60%/80%/90% 动态平衡论」）
  // =========================================================================
  {
    version: "V9",
    label: "V9 · 总体战略完整定稿（AI 政治与动态容错平衡 × 四步同构闭环 × 逐层溯源寻解链 · 唯一最新版）",
    meta: {
      title: "办公体系 AGI 总体战略 · V9（完整定稿 · 唯一自包含最新版）",
      subtitle: "AI 政治 × 万物同构：承认腐败/教条/瞒报漏报必然滋生，不搞脆弱零容错乌托邦；以「粗糙骨架」留足社会级容错冗余，借人机目标一致之优势建立简洁健全的 AI 政治体系，动态调整拉高正确决策占比（60% 稳进 → 80% 疾进 → 90% 理想态），及时发现并解决有价值问题",
      updatedAt: "2026-12-30 13:50"
    },
    graph: {
      groups: [
        // 顶区：零、顶层概念定义与 AI 政治总纲
        {
          id: "S9_DEF", organic: true,
          title: "零、总体战略顶层定义（V9 完整定稿 · 本质是类国家/小社会的 AI 政治与同构自持体系）",
          subtitle: "人机目标一致、齐心协力，故 AI 政治远比人类政治简洁；战略只立路线、底层哲学与同构母体，案例与排期外置",
          x: 40, y: 28, w: 1840, h: 148,
          bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 第一区：一、发展路线（人辅渐退 × 正确决策率爬坡 × 产业供应链演化）
        {
          id: "S9_ROAD", organic: true,
          title: "一、发展路线：人辅渐退自持 × 正确决策率爬坡（60%→80%→90%）× 作坊走向产业供应链",
          subtitle: "容得下局部错决策，靠动态平衡持续拉高正确决策占比，最终让 OS×工厂×AIP 整体进化至与人类审美高度一致",
          x: 40, y: 218, w: 1840, h: 214,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 第二区（中左）：二、五大底层发展原则
        {
          id: "S9_PRIN", organic: true,
          title: "二、五大底层发展原则（哲学理论与 AI 政治观 · 一切规矩与监管尺度的母源）",
          subtitle: "揭示「粗糙骨架＝容错冗余」与「承认必然滋生腐败教条、追求动态平衡」的底层哲学",
          x: 40, y: 476, w: 896, h: 528,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 第三区（中右）：三、大自持循环方法论
        {
          id: "S9_METH", organic: true,
          title: "三、大自持循环方法论（AI 政治治理机制 × 创立→完善→使用→迭代 × 形神同构分形托管）",
          subtitle: "靠健全简洁的 AI 政治架构长期稳定运转、及时发现并解决有价值问题，把形与神完整派生给一切子循环与 AIP",
          x: 984, y: 476, w: 896, h: 528,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、战略逐层溯源寻解链 × 参考案例层
        {
          id: "S9_ESC", organic: true, dashed: true,
          title: "四、战略逐层溯源寻解链（永不死胡同的同构进化律）× 参考案例层",
          subtitle: "使用中发现问题逐层向上寻解：本层子循环 → 上一层战略 → 自然人研讨 → 放眼现实世界与人类社会经验；案例归因反哺升版",
          x: 40, y: 1048, w: 1840, h: 156,
          bg: "#1e293b", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // ---- 零、顶层定义（4 张，y: 80, h: 78）----
        {
          id: "N9_D0", group: "S9_DEF", shape: "pill", x: 68, y: 80, w: 430, h: 78,
          tag: "L0 AI政治总纲",
          title: "总体战略（V9 完整定稿 · 唯一总纲）\n＝ 发展路线 ＋ 五大底层原则 ＋ 大自持循环方法论",
          desc: "组织形态同构于国家与小社会：允许局部错误决策存在，通过健全 AI 政治与动态平衡，不断发现并解决有价值问题。",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N9_D1", group: "S9_DEF", shape: "pill", x: 536, y: 80, w: 420, h: 78,
          tag: "L1 演进轴",
          title: "发展路线（三轨同步爬坡）\n人辅渐退 × 正确决策率 60%→80%→90% × 产业供应链",
          desc: "不求脆弱 100% 零失误：正确决策达 60% 即稳进，80% 即大幅快进，90% 即理想爆发态，最终与人类审美共振。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N9_D2", group: "S9_DEF", shape: "pill", x: 984, y: 80, w: 420, h: 78,
          tag: "L1 哲学层",
          title: "五大底层发展原则（哲学与政治观）\n真实 · 粗糙容错 · 母版品味 · 权责边界 · 动态反腐",
          desc: "深刻揭示为何强调粗糙骨架（为系统留足社会级容错冗余），以及如何以动态平衡应对必然滋生的腐败、教条与瞒报漏报。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N9_D3", group: "S9_DEF", shape: "pill", x: 1432, y: 80, w: 420, h: 78,
          tag: "L1 同构母体",
          title: "大自持循环方法论（万物同构）\n创立→完善→使用→迭代 · AI 政治监管 × 分形托管",
          desc: "以有限权力×绝对效力的动态监管防止体系僵化腐坏，以分形托管把形与神完整派生给 OS、工厂与每一个 AIP。",
          accent: "#059669", highlight: true
        },

        // ---- 一、发展路线（4 阶段，标明正确决策率刻度，y: 274, h: 140）----
        {
          id: "N9_R1", group: "S9_ROAD", shape: "pill", x: 68, y: 274, w: 426, h: 140,
          tag: "一期 · 破冰立纲",
          title: "一期 · 萌芽破冰（正确决策率向 60%+ 爬坡）\n人辅主导立定 V9 哲学与 AI 政治骨架 · 清假测上屏\n首批派生：品味对齐 AIP ＋ 首版天花板母版",
          desc: "清醒锚定 5-6 天萌芽现实；留足粗糙骨架容错空间，先立起基本盘与上屏窗口，用工厂分形派生品味对齐 AIP，迈过 60% 稳定发展线。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N9_R2", group: "S9_ROAD", shape: "pill", x: 520, y: 274, w: 426, h: 140,
          tag: "二期 · 60%→80% 稳进",
          title: "二期 · 工程稳产与形神同构（正确率 60%→80%）\n人辅减半 · OS v6 彻底自洽 · 全节点同构自查\n工厂从作坊转向清晰上下游工序 · 上屏对齐审美",
          desc: "允许 20%-40% 局部试错而不影响全局稳进；OS/工厂/AIP 全面形神同构，动态监管及时发现并解决有价值问题，全业务跑通母版分层派生。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N9_R3", group: "S9_ROAD", shape: "pill", x: 972, y: 274, w: 426, h: 140,
          tag: "三期 · 80%+ 疾进",
          title: "三期 · 自举自治与战略巡检（正确率 80%+ 疾进）\n人辅退居战略拐点 · 战略巡检 Agent 常驻纠偏\n母厂按产业供应链自主造新厂 · 动态平衡自运转",
          desc: "正确决策稳定占 80% 以上，体系进入大幅快速发展期；健全的 AI 政治体系自主发现并消除教条/瞒报隐患，遇新领域自创子循环。",
          accent: "#059669", highlight: true
        },
        {
          id: "N9_R4", group: "S9_ROAD", shape: "pill", x: 1424, y: 274, w: 428, h: 140,
          tag: "四期 · 90%+ 理想态",
          title: "四期 · 成熟产业生态与审美共振（正确率冲 90%+）\n人只定方向与最高品味 · 体系完全自持高速复利\nOS × 工厂 × AIP 整体进化至与人类审美高度一致",
          desc: "决策高度契合当下环境，正确率逼近 90% 理想爆发态；形成上下游清晰的智件小社会与现代产业生态，模型无关复利、对外交付且母体隔离。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、五大底层发展原则（2 + 2 + 1，y: 534..986）----
        {
          id: "N9_P1", group: "S9_PRIN", shape: "pill", x: 64, y: 534, w: 414, h: 138,
          tag: "原则 ① · 真实",
          title: "一、第一性真实原则\n只认真实世界、正式入口、上屏实效与客观实证\n脱离真实使用的虚构演练与敷衍归零",
          desc: "参考映射：废除 --dry-run/沙盒假测与语法自夸；未投产不进保护基线；回归先 git diff 二分；杜绝 1 分钟草草敷衍。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N9_P2", group: "S9_PRIN", shape: "pill", x: 498, y: 534, w: 414, h: 138,
          tag: "原则 ② · 粗糙容错",
          title: "二、结构自洽与粗糙容错原则\n粗糙骨架为系统留足社会级容错冗余（容得下错决策）\n单模块降噪、组合涌现精密，靠结构而非补丁换稳定",
          desc: "终极奥义：就像社会必有犯罪与失误一样，粗糙骨架让系统容得下 20%-40% 局部错决策而不崩盘；绝不重复造轮子，白嫖大厂红利。",
          accent: "#ea580c", highlight: true
        },
        {
          id: "N9_P3", group: "S9_PRIN", shape: "pill", x: 64, y: 690, w: 414, h: 138,
          tag: "原则 ③ · 标杆与品味",
          title: "三、天花板母版与品味派生原则\n以人类最高品味与当代天花板立母版（Master）\n再由体系按使用场景自动向下派生多档版本",
          desc: "参考映射：从历史要求与 Twitter 等公认优秀界面挖掘人类审美；人体仿真精准底板与细腻皮肤母版→口播/轻量派生；Gemini 对话标杆。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N9_P4", group: "S9_PRIN", shape: "pill", x: 498, y: 690, w: 414, h: 138,
          tag: "原则 ④ · 边界与协同",
          title: "四、权责边界与人机齐心原则\n人机目标一致：人类掌方向品味，体系全权成事上屏\n管理、执行、监管与母体隔离各司其职零越界",
          desc: "因 AI 无私利且与领导者目标一致，AI 政治得以比人类政治更简洁高效；参考映射：全线交割做完再审、Ring 0/3 分离、六管五放、卖标不泄本。",
          accent: "#c2410c"
        },
        {
          id: "N9_P5", group: "S9_PRIN", shape: "pill", x: 64, y: 846, w: 848, h: 138,
          tag: "原则 ⑤ · AI 政治动态平衡",
          title: "五、AI 政治与动态反腐坏原则（承认必然滋生 · 追求动态平衡）\n承认循环中必然滋生腐败、教条、瞒报、漏报与局部失衡，不搞脆弱零容错乌托邦\n靠健全简洁的 AI 政治体系动态调整、刮骨去油，持续拉高正确决策占比（60%→80%→90%）",
          desc: "核心论断：容忍局部失误，但绝不容忍监管失灵；聚焦及时发现并解决「有价值问题」，对抗假合规拒活、砍范围与过度防御异化。",
          accent: "#b91c1c", highlight: true
        },

        // ---- 三、大自持循环方法论（AI 政治治理 + 分形托管 + 四步通用母环 + 四同构体）----
        {
          id: "N9_M_GOV", group: "S9_METH", shape: "pill", x: 1008, y: 534, w: 414, h: 142,
          tag: "AI 政治监管",
          title: "支柱 A · 动态平衡的独立内部监管\n有限权力（只出客观结论）× 绝对效力（查出必改）\n防瞒报漏报与教条僵化 · [1+2]→3 + 三轮熔断",
          desc: "理解并容忍必然出现的局部噪声，但保持监管常更常新、全节点常查；专注揪出并解决「有价值问题」，让系统正确决策率持续向上攀升。",
          accent: "#059669", highlight: true
        },
        {
          id: "N9_M_ISO", group: "S9_METH", shape: "pill", x: 1442, y: 534, w: 414, h: 142,
          tag: "分形托管",
          title: "支柱 B · 形神同构与分形托管\n工厂即分形托管器：把立标/理需求/派发/监管的\n「形与神」完整派生给一切子循环与 AIP",
          desc: "根治「随手丢一条提示词让模型随机发挥」；OS/工厂/AIP 与小社会组织全面同构，大幅减轻开发负担、省智力、提管理效率。",
          accent: "#0284c7", highlight: true
        },
        {
          id: "N9_M_4STEP", group: "S9_METH", shape: "pill", x: 1008, y: 694, w: 848, h: 120,
          tag: "万物通用母环",
          title: "四步通用同构闭环：创立 → 完善 → 使用 → 迭代（动态平衡永动重构）\n① 创立（依上层战略立标建构） → ② 完善（粗糙容错 + 写前仿真 + [1+2]→3 监管打磨）\n→ ③ 使用（正式入口真跑上屏） → ④ 迭代（识别有价值问题依战略逐层溯源解决 → 再次完善使用）",
          desc: "所有层级严格运行在同一套四步循环里；允许局部试错，通过高频小闭环与动态调整确保全局正确决策率持续跃升。",
          accent: "#0f766e", highlight: true
        },
        // 底部 4 个核心同构体
        {
          id: "N9_SUB1", group: "S9_METH", shape: "pill", x: 1008, y: 832, w: 198, h: 152,
          tag: "同构体 1",
          title: "OfficeOS v6\n底座自洽与\n大屏呈现循环",
          desc: "承载全系能力与统一上屏交互，粗糙骨架留足容错冗余，同构自查覆盖全底座。",
          accent: "#0284c7"
        },
        {
          id: "N9_SUB2", group: "S9_METH", shape: "pill", x: 1224, y: 832, w: 198, h: 152,
          tag: "同构体 2",
          title: "AGI 工厂\n分形托管与\n产业供应链",
          desc: "专职派生形神同构的 AIP；仿照现实产业格局从作坊演化为清晰上下游供应链。",
          accent: "#059669", highlight: true
        },
        {
          id: "N9_SUB3", group: "S9_METH", shape: "pill", x: 1440, y: 832, w: 198, h: 152,
          tag: "同构体 3",
          title: "品味对齐 AIP\n发掘人类审美\n统一全站体验",
          desc: "由工厂分形派生的首个标杆 AIP：持续对齐人类审美，统一牵引大屏与产线体验。",
          accent: "#0d9488", highlight: true
        },
        {
          id: "N9_SUB4", group: "S9_METH", shape: "pill", x: 1656, y: 832, w: 198, h: 152,
          tag: "同构体 4",
          title: "战略巡检 Agent\n发现有价值问题\n动态校准平衡",
          desc: "专门拿着总体战略巡检全系统，识别瞒报/教条/偏离等有价值问题，推动系统向战略收敛。",
          accent: "#15803d", highlight: true
        },

        // ---- 四、战略逐层溯源寻解链 × 参考案例层（5 张串联，y: 1104, h: 78）----
        {
          id: "N9_E1", group: "S9_ESC", shape: "hex", x: 68, y: 1104, w: 324, h: 78,
          title: "① 本层使用发现问题\n依本层子循环动态消化",
          desc: "允许局部失误，绝大多数日常偏差在本层「使用→完善」小循环内即动态消化解决。",
          accent: "#34d399"
        },
        {
          id: "N9_E2", group: "S9_ESC", shape: "hex", x: 424, y: 1104, w: 324, h: 78,
          title: "② 本层不自洽 / 滋生教条\n向上查上一层战略修正",
          desc: "触及三轮熔断、规则僵化或隐性瞒报时，自动上溯一层，用上层战略重构本层子循环。",
          accent: "#fbbf24"
        },
        {
          id: "N9_E3", group: "S9_ESC", shape: "hex", x: 780, y: 1104, w: 324, h: 78,
          title: "③ 总体战略彻底不自洽\n与人类（领导者）研讨更新",
          desc: "当总体战略本身暴露盲区或失衡，与目标一致的自然人领导者研讨定调、更新总纲。",
          accent: "#f87171", highlight: true
        },
        {
          id: "N9_E4", group: "S9_ESC", shape: "hex", x: 1136, y: 1104, w: 324, h: 78,
          title: "④ 自然人亦存经验盲区\n放眼现实世界与社会寻解",
          desc: "我们同属社会一分子：经验触顶时向国家治理、人类社会智慧与现代产业生态取经。",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N9_E5", group: "S9_ESC", shape: "hex", x: 1492, y: 1104, w: 360, h: 78,
          title: "⑤ 沉淀参考案例（以案稳循环）\n反哺升版唯一最新战略 Vn+1",
          desc: "历史纠偏归入参考案例库前置预警；新认知反哺升版战略，沿同构链惠及整个 AI 小社会。",
          accent: "#c084fc", highlight: true
        }
      ],
      edges: [
        // 顶层定义关系
        { id: "e9-d01", from: "N9_D0", to: "N9_D1", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "包含" },
        { id: "e9-d12", from: "N9_D1", to: "N9_D2", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.0, label: "哲学约束" },
        { id: "e9-d23", from: "N9_D2", to: "N9_D3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.0, label: "立治理尺度" },
        { id: "e9-dr",  from: "S9_DEF", to: "S9_ROAD", fromPort: "bottom", toPort: "top", curve: false, color: "#c084fc", width: 2.2, label: "统领展开" },

        // 发展路线横向主轴（正确决策率爬坡）
        { id: "e9-r12", from: "N9_R1", to: "N9_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "过 60% 稳进" },
        { id: "e9-r23", from: "N9_R2", to: "N9_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "过 80% 疾进" },
        { id: "e9-r34", from: "N9_R3", to: "N9_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "冲 90% 理想" },

        // 原则 <-> 路线 <-> 方法论
        { id: "e9-pr", from: "S9_PRIN", to: "S9_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.4, label: "容错哲学护航" },
        { id: "e9-mr", from: "S9_METH", to: "S9_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.4, label: "AI 政治驱动跃迁" },
        { id: "e9-pm", from: "S9_PRIN", to: "S9_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#fbbf24", width: 2.5, label: "原则立尺度 × 政治保平衡" },

        // 四步母环向下派生 4 个同构体
        { id: "e9-c1", from: "N9_M_4STEP", to: "N9_SUB1", fromPort: "bottom", toPort: "top", curve: false, color: "#38bdf8", width: 1.8, label: "" },
        { id: "e9-c2", from: "N9_M_4STEP", to: "N9_SUB2", fromPort: "bottom", toPort: "top", curve: false, color: "#34d399", width: 1.8, label: "形神同构派生" },
        { id: "e9-c3", from: "N9_M_4STEP", to: "N9_SUB3", fromPort: "bottom", toPort: "top", curve: false, color: "#2dd4bf", width: 1.8, label: "" },
        { id: "e9-c4", from: "N9_M_4STEP", to: "N9_SUB4", fromPort: "bottom", toPort: "top", curve: false, color: "#4ade80", width: 1.8, label: "" },

        // 中部与底部逐层溯源链连接
        { id: "e9-pe", from: "S9_PRIN", to: "S9_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#f87171", width: 2.2, label: "案例归因印证原则" },
        { id: "e9-me", from: "S9_METH", to: "S9_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#34d399", width: 2.2, label: "不自洽即逐层上溯" },

        // 底部 5 级逐层溯源寻解链
        { id: "e9-e12", from: "N9_E1", to: "N9_E2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "上溯" },
        { id: "e9-e23", from: "N9_E2", to: "N9_E3", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.2, label: "上溯" },
        { id: "e9-e34", from: "N9_E3", to: "N9_E4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.2, label: "向社会寻解" },
        { id: "e9-e45", from: "N9_E4", to: "N9_E5", fromPort: "right", toPort: "left", curve: false, color: "#c084fc", width: 2.2, label: "沉淀升维" },
        {
          id: "e9-loop", from: "N9_E5", to: "N9_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#c084fc", width: 2.8,
          label: "升版战略 Vn+1（AI 小社会整体进化）",
          ctrl: [{ x: 1938, y: 1143 }, { x: 1938, y: 344 }],
          labelPos: { x: 1938, y: 744 }
        }
      ]
    }
  },

  // =========================================================================
  // V10 · 四维完整闭环定稿（政治 × 经济外贸自持 × 技术分形同构 × 独有审美特色 · 唯一最新版）
  // =========================================================================
  {
    version: "V10",
    label: "V10 · 四维完整闭环定稿（政治动态平衡 × 经济外贸自持 × 技术分形同构 × 独有审美道路 · 唯一最新版）",
    meta: {
      title: "办公体系 AGI 总体战略 · V10（政治 × 经济 × 技术 × 审美 四维完整闭环 · 唯一最新版）",
      subtitle: "借鉴人类社会但不照搬，走属于自己的特色道路（基因重组派生 + 粗糙容错 + [1+2]→3 严查）；直面 600 元/月负债搞发展的经济现实——AI 无内循环，唯一活路是打磨过关的高精外贸出口创汇，先实现经济与治理「双自持」，再扩大再生产",
      updatedAt: "2026-12-30 13:58"
    },
    graph: {
      groups: [
        // 顶区：零、四维同构总纲
        {
          id: "S10_DEF", organic: true,
          title: "零、AI 小社会四维总纲（政治 × 经济 × 技术 × 审美 · 借鉴人类社会但不照搬，坚持独有特色）",
          subtitle: "以「基因重组式分形派生 × 粗糙容错 × [1+2]→3 严查」为特色灵魂；以「治理自持 + 经济外贸自持」为生存底盘",
          x: 40, y: 28, w: 1840, h: 148,
          bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c084fc"
        },

        // 第一区：一、发展路线（人辅渐退 × 正确决策率 × 经济外贸自持四步爬坡）
        {
          id: "S10_ROAD", organic: true,
          title: "一、发展路线：治理自持（60%→80%→90%）× 经济自持（600元/月负债 → 外贸破冰 → 自我造血 → 规模创汇）",
          subtitle: "AI 产出无内需内循环，只能靠高质量外贸出口换回真实资源；未过外部市场质量线绝不盲目上真号送死",
          x: 40, y: 218, w: 1840, h: 214,
          bg: "#fffbeb", border: "#fcd34d", headerBg: "#78350f", titleColor: "#fbbf24"
        },

        // 第二区（中左）：二、五大底层发展原则
        {
          id: "S10_PRIN", organic: true,
          title: "二、五大底层发展原则（哲学 × AI 政治观 × 经济生存底线 × 独有审美）",
          subtitle: "不堆碎条文，守住五条根本原则：真实与经济生存 · 粗糙容错 · 独有审美与母版派生 · 权责齐心 · 动态反腐",
          x: 40, y: 476, w: 896, h: 528,
          bg: "#fef2f2", border: "#f87171", headerBg: "#450a0a", titleColor: "#f87171"
        },

        // 第三区（中右）：三、大自持循环方法论（治理自持 × 经济外贸自持双飞轮）
        {
          id: "S10_METH", organic: true,
          title: "三、大自持循环方法论（治理自持 × 经济外贸自持 · 四步同构母环 × 基因重组分形派生）",
          subtitle: "工厂即分形托管器，一切子循环按「创立→完善→使用→迭代」运转；外贸出口必须先过质量门禁再开闸变现",
          x: 984, y: 476, w: 896, h: 528,
          bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
        },

        // 底部：四、战略逐层溯源寻解链 × 参考案例层
        {
          id: "S10_ESC", organic: true, dashed: true,
          title: "四、战略逐层溯源寻解链（永不死胡同）× 现实参考案例层（含经济与外贸风险警示）",
          subtitle: "本层消化 → 上层战略 → 领导者研讨 → 放眼现实世界与社会市场；以「番茄小说未达标必封号」等真实案例时刻稳固循环",
          x: 40, y: 1048, w: 1840, h: 156,
          bg: "#1e293b", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
        }
      ],
      nodes: [
        // ---- 零、顶层定义（4 张，y: 80, h: 78）----
        {
          id: "N10_D0", group: "S10_DEF", shape: "pill", x: 68, y: 80, w: 430, h: 78,
          tag: "L0 四维总纲",
          title: "总体战略（V10 四维完整闭环 · 唯一总纲）\n政治动态平衡 × 经济外贸自持 × 分形同构 × 独有审美",
          desc: "类国家/小社会/公司，但绝不照搬人类社会；坚持基因重组派生、粗糙容错与 [1+2]→3 严查的特色道路。",
          accent: "#7c3aed", highlight: true
        },
        {
          id: "N10_D1", group: "S10_DEF", shape: "pill", x: 536, y: 80, w: 420, h: 78,
          tag: "L1 经济底盘",
          title: "经济生存律（负债搞发展 → 外贸创汇自持）\n无内需内循环，只能靠高精出口换回真实资源",
          desc: "当前唯一输血为领导者 600 元/月补助，花超即消亡；必须靠过关的内容变现与外部商业单赚回真实资金反哺生产。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N10_D2", group: "S10_DEF", shape: "pill", x: 984, y: 80, w: 420, h: 78,
          tag: "L1 哲学原则",
          title: "五大底层发展原则（思维与生存根基）\n真实与生存 · 粗糙容错 · 独有审美 · 权责 · 动态反腐",
          desc: "一切具体规矩、预算纪律、外贸质量门禁与监管标尺的母源；历史纠偏与翻车实例归入外围参考案例层。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N10_D3", group: "S10_DEF", shape: "pill", x: 1432, y: 80, w: 420, h: 78,
          tag: "L1 同构母环",
          title: "大自持循环方法论（治理 × 经济双自持）\n创立→完善→使用→迭代 · 基因重组分形托管",
          desc: "对内靠 AI 政治动态平衡替人辅，对外靠严把质量关的高精出口实现经济造血，形成永动进化飞轮。",
          accent: "#059669", highlight: true
        },

        // ---- 一、发展路线（4 阶段：治理刻度 + 经济外贸刻度，y: 274, h: 140）----
        {
          id: "N10_R1", group: "S10_ROAD", shape: "pill", x: 68, y: 274, w: 426, h: 140,
          tag: "一期 · 负债破冰",
          title: "一期 · 萌芽破冰（负债搞发展 · 严守 600元/月）\n治理：向 60% 正确率爬坡 · 立 V10 骨架与品味 AIP\n经济：严禁拿劣质品毁真号 · 死磕过关精品母版",
          desc: "清醒认知：当前小说等成品质量远未达标，直上番茄必封号；绝不盲目消耗珍贵出口通道，先死磕能过外部市场线的精品样板与省钱提效。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N10_R2", group: "S10_ROAD", shape: "pill", x: 520, y: 274, w: 426, h: 140,
          tag: "二期 · 外贸破冰",
          title: "二期 · 工程稳产与外贸试水（正确率 60%→80%）\n治理：OS v6 彻底自洽 · 工厂转向清晰上下游工序\n经济：内容过风控开闸变现 ＋ 承接首批外部单子",
          desc: "小说/口播经严格审查达标后再接番茄等真号变现，配合领导者谈回首批外部技术/工程单，赚回第一批真实外部资金缓解负债压力。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N10_R3", group: "S10_ROAD", shape: "pill", x: 972, y: 274, w: 426, h: 140,
          tag: "三期 · 双自持达成",
          title: "三期 · 经济自持与自举自治（正确率 80%+ 疾进）\n治理：人辅退居战略拐点 · 战略巡检动态校准平衡\n经济：多路外贸创汇覆盖全额开销 · 甩掉负债扩产",
          desc: "内容变现与外部高精项目交付稳定创汇，彻底覆盖算力与运维成本，实现治理与经济「双自持」，有余力反哺升级硬件与算力池。",
          accent: "#059669", highlight: true
        },
        {
          id: "N10_R4", group: "S10_ROAD", shape: "pill", x: 1424, y: 274, w: 428, h: 140,
          tag: "四期 · 规模创汇",
          title: "四期 · 成熟产业生态与规模创汇（冲 90%+ 理想态）\n治理：人只定方向与最高品味 · 体系完全自持复利\n经济：高精智件与成品规模化出口 · 严守母体隔离",
          desc: "OS × 工厂 × AIP 与人类审美高度共振；形成上下游清晰的现代智件出口产业生态，资源越滚越大，成就强韧富足的一人一军团。",
          accent: "#1d4ed8", highlight: true
        },

        // ---- 二、五大底层发展原则（2 + 2 + 1，y: 534..986）----
        {
          id: "N10_P1", group: "S10_PRIN", shape: "pill", x: 64, y: 534, w: 414, h: 138,
          tag: "原则 ① · 真实与生存",
          title: "一、第一性真实与经济生存原则\n只认真实入口与外部市场真金白银检验\n严守 600元/月生存线，拒绝伪内循环与自嗨虚交",
          desc: "AI 无法内循环产能量，一切算力投入必须指向真实可用性与外部创汇能力；未过外部市场质量线绝不盲目上真号送死（如番茄防封号）。",
          accent: "#dc2626", highlight: true
        },
        {
          id: "N10_P2", group: "S10_PRIN", shape: "pill", x: 498, y: 534, w: 414, h: 138,
          tag: "原则 ② · 粗糙容错",
          title: "二、结构自洽与粗糙容错原则\n粗糙骨架留足社会级容错冗余（容得下错决策）\n单模块降噪、组合涌现精密，靠结构而非补丁换稳定",
          desc: "容得下 20%-40% 局部错决策而不崩盘；绝不重复造轮子，白嫖大厂红利，用同构架构把有限预算和智力花在刀刃上。",
          accent: "#ea580c", highlight: true
        },
        {
          id: "N10_P3", group: "S10_PRIN", shape: "pill", x: 64, y: 690, w: 414, h: 138,
          tag: "原则 ③ · 独有审美",
          title: "三、独有审美、基因重组派生与母版原则\n借鉴社会但不照搬：坚持基因重组式分形派生审美\n以人类最高品味立天花板母版，按场景自动分层派生",
          desc: "既有个人审美延续性，又有独有技术审美（如 [1+2]→3 严查、基因重组派生）；拒绝粗糙 Demo 交差，从母版自动派生口播/轻量等档位。",
          accent: "#d97706", highlight: true
        },
        {
          id: "N10_P4", group: "S10_PRIN", shape: "pill", x: 498, y: 690, w: 414, h: 138,
          tag: "原则 ④ · 权责齐心",
          title: "四、权责边界与人机齐心原则\n领导者向外谈单定方向，体系向内全权成事上屏\n管理、执行、监管与对外卖标/母体隔离各司其职",
          desc: "人机目标一致、齐心协力；领导者聚焦战略与外部拓单，体系战略内全权闭环、精打细算，对外卖成品绝不泄母体秘方。",
          accent: "#c2410c"
        },
        {
          id: "N10_P5", group: "S10_PRIN", shape: "pill", x: 64, y: 846, w: 848, h: 138,
          tag: "原则 ⑤ · AI 政治动态平衡",
          title: "五、AI 政治与动态反腐坏原则（承认必然滋生 · 追求动态平衡）\n承认循环中必然滋生腐败、教条、瞒报、漏报与局部失衡，不搞脆弱零容错乌托邦\n靠健全简洁的 AI 政治体系动态调整、刮骨去油，拉高正确决策占比（60%→80%→90%）",
          desc: "核心论断：容忍局部失误，但绝不容忍监管失灵；专注及时发现并解决「有价值问题」，对抗假合规拒活、砍范围与过度防御异化。",
          accent: "#b91c1c", highlight: true
        },

        // ---- 三、大自持循环方法论（治理自持 × 经济外贸自持）----
        {
          id: "N10_M_GOV", group: "S10_METH", shape: "pill", x: 1008, y: 534, w: 414, h: 142,
          tag: "治理自持支柱",
          title: "支柱 A · 动态平衡的独立内部监管\n有限权力（只出客观结论）× 绝对效力（查出必改）\n防瞒报漏报与教条僵化 · [1+2]→3 + 三轮熔断",
          desc: "特色技术审美之一：容忍局部噪声但监管常新、全节点常查；专注解决有价值问题，同时充当外贸出口前的质量死守门禁。",
          accent: "#059669", highlight: true
        },
        {
          id: "N10_M_ISO", group: "S10_METH", shape: "pill", x: 1442, y: 534, w: 414, h: 142,
          tag: "经济与分形支柱",
          title: "支柱 B · 基因重组分形托管 × 外贸质量门禁\n工厂把「形与神」基因重组派生给一切子循环与 AIP\n一切外贸产出必先过市场质量线，再开闸换资源",
          desc: "把有限的 600 元/月算力预算集中到可复制的高价值产线上：同构复用降开发与智力成本，严控外贸品质保护珍贵账号与商誉。",
          accent: "#0284c7", highlight: true
        },
        {
          id: "N10_M_4STEP", group: "S10_METH", shape: "pill", x: 1008, y: 694, w: 848, h: 120,
          tag: "万物通用母环",
          title: "四步通用同构闭环：创立 → 完善 → 使用（上屏/外贸） → 迭代（永动重构）\n① 创立（依战略立标建构） → ② 完善（粗糙容错 + 写前仿真 + [1+2]→3 监管打磨）\n→ ③ 使用（正式入口真跑上屏 / 达标后开闸外贸创汇） → ④ 迭代（依战略逐层溯源解决 → 反哺扩产）",
          desc: "把技术迭代闭环与经济造血闭环合二为一：用真实市场反馈与真实使用结果驱动下一轮完善。",
          accent: "#0f766e", highlight: true
        },
        // 底部 4 个核心同构体
        {
          id: "N10_SUB1", group: "S10_METH", shape: "pill", x: 1008, y: 832, w: 198, h: 152,
          tag: "同构体 1",
          title: "OfficeOS v6\n底座自洽与\n大屏呈现循环",
          desc: "承载全系能力与统一上屏交互，粗糙骨架留足容错冗余，低耗高稳支撑全局。",
          accent: "#0284c7"
        },
        {
          id: "N10_SUB2", group: "S10_METH", shape: "pill", x: 1224, y: 832, w: 198, h: 152,
          tag: "同构体 2",
          title: "AGI 工厂\n基因重组派生\n与产业供应链",
          desc: "分形托管派生一切 AIP，仿照现代产业格局从作坊演化为清晰上下游出口供应链。",
          accent: "#059669", highlight: true
        },
        {
          id: "N10_SUB3", group: "S10_METH", shape: "pill", x: 1440, y: 832, w: 198, h: 152,
          tag: "同构体 3",
          title: "品味与外贸 AIP\n审美对齐 ×\n出口质量门禁",
          desc: "挖掘对齐人类审美，同时为小说/视频/商业单把守外部市场质量线（不过线不上真号）。",
          accent: "#0d9488", highlight: true
        },
        {
          id: "N10_SUB4", group: "S10_METH", shape: "pill", x: 1656, y: 832, w: 198, h: 152,
          tag: "同构体 4",
          title: "战略巡检 Agent\n发现有价值问题\n控成本保平衡",
          desc: "拿 V10 战略巡检全系统，揪出教条/瞒报/空烧算力等有价值问题，守住生存与进化线。",
          accent: "#15803d", highlight: true
        },

        // ---- 四、战略逐层溯源寻解链 × 现实参考案例层（5 张串联，y: 1104, h: 78）----
        {
          id: "N10_E1", group: "S10_ESC", shape: "hex", x: 68, y: 1104, w: 324, h: 78,
          title: "① 本层使用发现问题\n依本层子循环动态消化",
          desc: "允许局部失误，绝大多数日常偏差在本层「使用→完善」小循环内即动态消化解决。",
          accent: "#34d399"
        },
        {
          id: "N10_E2", group: "S10_ESC", shape: "hex", x: 424, y: 1104, w: 324, h: 78,
          title: "② 本层不自洽 / 滋生教条\n向上查上一层战略修正",
          desc: "触及三轮熔断、规则僵化、算力异常烧损或质量不达标时，自动上溯一层重构子循环。",
          accent: "#fbbf24"
        },
        {
          id: "N10_E3", group: "S10_ESC", shape: "hex", x: 780, y: 1104, w: 324, h: 78,
          title: "③ 总体战略彻底不自洽\n与人类领导者研讨更新",
          desc: "当总体战略暴露方向、预算或外贸路线矛盾，与目标一致的自然人领导者研讨定调。",
          accent: "#f87171", highlight: true
        },
        {
          id: "N10_E4", group: "S10_ESC", shape: "hex", x: 1136, y: 1104, w: 324, h: 78,
          title: "④ 经验触顶 / 市场受阻\n放眼现实世界与社会寻解",
          desc: "向人类社会、真实市场需求、国家治理与现代产业生态取经，但保持自身特色绝不照搬。",
          accent: "#38bdf8", highlight: true
        },
        {
          id: "N10_E5", group: "S10_ESC", shape: "hex", x: 1492, y: 1104, w: 360, h: 78,
          title: "⑤ 沉淀参考案例（以案稳循环）\n反哺升版唯一最新战略 Vn+1",
          desc: "含「600元/月生死线」「小说未达标上番茄必封号」等现实案例，时刻警示方案并驱动升版。",
          accent: "#c084fc", highlight: true
        }
      ],
      edges: [
        // 顶层定义关系
        { id: "e10-d01", from: "N10_D0", to: "N10_D1", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "生存底盘" },
        { id: "e10-d12", from: "N10_D1", to: "N10_D2", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.0, label: "逼出原则" },
        { id: "e10-d23", from: "N10_D2", to: "N10_D3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 2.0, label: "立治理尺度" },
        { id: "e10-dr",  from: "S10_DEF", to: "S10_ROAD", fromPort: "bottom", toPort: "top", curve: false, color: "#c084fc", width: 2.2, label: "统领展开" },

        // 发展路线横向主轴（双自持爬坡）
        { id: "e10-r12", from: "N10_R1", to: "N10_R2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 3.0, label: "过线开外贸" },
        { id: "e10-r23", from: "N10_R2", to: "N10_R3", fromPort: "right", toPort: "left", curve: false, color: "#34d399", width: 3.0, label: "经济自持" },
        { id: "e10-r34", from: "N10_R3", to: "N10_R4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 3.0, label: "规模创汇" },

        // 原则 <-> 路线 <-> 方法论
        { id: "e10-pr", from: "S10_PRIN", to: "S10_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#f87171", width: 2.4, label: "生存与容错护航" },
        { id: "e10-mr", from: "S10_METH", to: "S10_ROAD", fromPort: "top", toPort: "bottom", curve: true, color: "#34d399", width: 2.4, label: "双自持飞轮驱动" },
        { id: "e10-pm", from: "S10_PRIN", to: "S10_METH", fromPort: "right", toPort: "left", curve: false, bidirectional: true, color: "#fbbf24", width: 2.5, label: "原则立尺度 × 闭环保造血" },

        // 四步母环向下派生 4 个同构体
        { id: "e10-c1", from: "N10_M_4STEP", to: "N10_SUB1", fromPort: "bottom", toPort: "top", curve: false, color: "#38bdf8", width: 1.8, label: "" },
        { id: "e10-c2", from: "N10_M_4STEP", to: "N10_SUB2", fromPort: "bottom", toPort: "top", curve: false, color: "#34d399", width: 1.8, label: "基因重组派生" },
        { id: "e10-c3", from: "N10_M_4STEP", to: "N10_SUB3", fromPort: "bottom", toPort: "top", curve: false, color: "#2dd4bf", width: 1.8, label: "" },
        { id: "e10-c4", from: "N10_M_4STEP", to: "N10_SUB4", fromPort: "bottom", toPort: "top", curve: false, color: "#4ade80", width: 1.8, label: "" },

        // 中部与底部逐层溯源链连接
        { id: "e10-pe", from: "S10_PRIN", to: "S10_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#f87171", width: 2.2, label: "案例归因印证原则" },
        { id: "e10-me", from: "S10_METH", to: "S10_ESC", fromPort: "bottom", toPort: "top", curve: true, bidirectional: true, color: "#34d399", width: 2.2, label: "不自洽即逐层上溯" },

        // 底部 5 级逐层溯源寻解链
        { id: "e10-e12", from: "N10_E1", to: "N10_E2", fromPort: "right", toPort: "left", curve: false, color: "#fbbf24", width: 2.2, label: "上溯" },
        { id: "e10-e23", from: "N10_E2", to: "N10_E3", fromPort: "right", toPort: "left", curve: false, color: "#f87171", width: 2.2, label: "上溯" },
        { id: "e10-e34", from: "N10_E3", to: "N10_E4", fromPort: "right", toPort: "left", curve: false, color: "#38bdf8", width: 2.2, label: "向社会市场寻解" },
        { id: "e10-e45", from: "N10_E4", to: "N10_E5", fromPort: "right", toPort: "left", curve: false, color: "#c084fc", width: 2.2, label: "沉淀升维" },
        {
          id: "e10-loop", from: "N10_E5", to: "N10_R4", fromPort: "right", toPort: "right",
          curve: true, dashed: true, color: "#c084fc", width: 2.8,
          label: "升版战略 Vn+1（AI 小社会双自持进化）",
          ctrl: [{ x: 1938, y: 1143 }, { x: 1938, y: 344 }],
          labelPos: { x: 1938, y: 744 }
        }
      ]
    }
  }
];
