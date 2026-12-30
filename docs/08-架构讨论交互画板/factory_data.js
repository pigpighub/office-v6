// AGI 总厂（造机器的机器）· 七大生产车间完整工程蓝图（F-V2）
// 结构：顶（总厂总控与 DebugKit） → 上排（1.蓝图设计院 → 2.开源与设备采购部 → 3.核心制造车间） → 下排 S 型衔接（4.装配联调挂表 → 5.真实试产压测 → 6.正式投产与长跑运维） → 底（7.去分化与总厂进化院）
window.FACTORY_META = {
  title: "AGI 总厂（造机器的机器）· 七大生产车间工程蓝图（F-V2）",
  subtitle: "端到端生产活体 AIP 的完整工业流水线：设计院 → 采购部 → 制造车间 → 装配联调挂表 → 真机试产 → 投产长跑 → 去分化自进化（点击任意车间标题可折叠/展开）",
  updatedAt: "2026-12-29 13:28"
};

window.FACTORY_GRAPH = {
  groups: [
    // ======================== 顶部：总厂总控、输入输出与 DebugKit 调度台 ========================
    {
      id: "FT_CTRL", organic: true, dashed: true,
      title: "AGI 总厂总控面（统一入口 / DebugKit 总厂大屏 / 主身份派发 / 成品交付出口）",
      subtitle: "整座工厂本身遵循 V19 架构，后续核心引擎统一由 Go 编写",
      x: 32, y: 20, w: 1696, h: 100,
      bg: "#0f172a", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
    },

    // ======================== 上排：前半段建厂主链（1.设计院 → 2.采购部 → 3.核心制造） ========================
    {
      id: "W1_DESIGN", organic: true, dashed: false,
      title: "车间 1 · 蓝图与架构设计院（总院 · 含多场景 AI 演绎仿真）",
      subtitle: "领域本质拆解 → 画目标 AIP 骨架与接口清单 → 多路 AI 演绎仿真排雷 → 签发总施工蓝图",
      x: 32, y: 168, w: 424, h: 356,
      bg: "#fdf2f8", border: "#f472b6", headerBg: "#500724", titleColor: "#f472b6"
    },
    {
      id: "W2_PROCURE", organic: true, dashed: false,
      title: "车间 2 · 开源调研与设备采购部",
      subtitle: "严禁闭门造轮子 · 采购高星开源组件、成熟 Skills、执行器与模型配比",
      x: 492, y: 168, w: 380, h: 326,
      bg: "#eff6ff", border: "#60a5fa", headerBg: "#172554", titleColor: "#60a5fa"
    },
    {
      id: "W3_BUILD", organic: true, dashed: false,
      title: "车间 3 · 核心制造车间（Go 骨架 × 智能体 × 前端 × 三轨审查）",
      subtitle: "写集互斥并行制造三大件 + 两段三轨对立审查 [1防御+2对照]→3去冗余（≤3 轮熔断回退设计院）",
      x: 908, y: 168, w: 820, h: 326,
      bg: "#0f172a", border: "#4ade80", headerBg: "#052e16", titleColor: "#4ade80"
    },

    // ======================== 下排 S 型衔接：后半段工程链（4.装配联调 → 5.真机试产 → 6.正式投产） ========================
    {
      id: "W4_ASSY", organic: true, dashed: false,
      title: "车间 4 · 装配联调与 DebugKit 挂表车间",
      subtitle: "三大件与采购设备总装合体 → 接入 OfficeOS 6 大接口 → 挂 DebugKit 实时表盘逐节点通电联调",
      x: 1188, y: 558, w: 540, h: 266,
      bg: "#ecfdf5", border: "#34d399", headerBg: "#064e3b", titleColor: "#34d399"
    },
    {
      id: "W5_PILOT", organic: true, dashed: false,
      title: "车间 5 · 真实入口试产与真机压测车间",
      subtitle: "禁虚拟干测 · 真实输入/算力/真机小批量试生产 · 实测指标验收，不合格打回返工",
      x: 612, y: 558, w: 536, h: 266,
      bg: "#fffbeb", border: "#fbbf24", headerBg: "#451a03", titleColor: "#fbbf24"
    },
    {
      id: "W6_OPS", organic: true, dashed: false,
      title: "车间 6 · 正式投产、移交与长期运维车间",
      subtitle: "包管理签收注册 + 留快照 → 正式上线长期运行 → 心跳/配额/防膨胀监控 + 线上反馈返修",
      x: 32, y: 558, w: 540, h: 266,
      bg: "#f0f9ff", border: "#38bdf8", headerBg: "#0c4a6e", titleColor: "#38bdf8"
    },

    // ======================== 底层横贯：7. 去分化与总厂进化院 ========================
    {
      id: "W7_EVO", organic: true, dashed: true,
      title: "车间 7 · 经验回流、去分化与总厂进化院（沉淀 DebugKit 组件 · 派生 Go SDK · 升级总厂自身）",
      subtitle: "从已投产 AIP 的真实运行中反向抽离共性能力，让总厂越造越快、越造越稳",
      x: 32, y: 882, w: 1696, h: 106,
      bg: "#f5f3ff", border: "#a78bfa", headerBg: "#2e1065", titleColor: "#c4b5fd"
    }
  ],

  nodes: [
    // --- 顶部总控 ---
    { id: "FC_IN",  group: "FT_CTRL", shape: "ellipse", x: 56,   y: 52, w: 344, h: 52, title: "总厂输入：新 AIP 需求 / 系统改造任务", desc: "自然人提出领域目标、或现有 AIP 重大升级改造请求", accent: "#38bdf8", highlight: true },
    { id: "FC_DK",  group: "FT_CTRL", shape: "pill",    x: 432,  y: 52, w: 452, h: 52, title: "DebugKit 总厂大屏（全车间可视化 · 快照回滚）", desc: "实时映射 7 大车间运行状态，支持任意车间快照回滚", accent: "#0f766e", highlight: true },
    { id: "FC_ID",  group: "FT_CTRL", shape: "hex",     x: 916,  y: 52, w: 364, h: 52, title: "总厂唯一主身份 → 按车间派发隔离子权", desc: "设计/采购只读、制造车间按目录隔离写、审查纯只读、投产受控注册", accent: "#d97706" },
    { id: "FC_OUT", group: "FT_CTRL", shape: "ellipse", x: 1312, y: 52, w: 392, h: 52, title: "总厂交付：活着的、可调试可进化的标准 AIP", desc: "交付不是一堆脚本，而是已装调验通、长期在线运行的标准 AIP 产品", accent: "#34d399", highlight: true },

    // --- 车间 1：蓝图与架构设计院（内置多场景 AI 演绎仿真闭环！） ---
    { id: "W1_1", group: "W1_DESIGN", shape: "pill", x: 56, y: 208, w: 376, h: 48, title: "1.1 领域本质拆解 & 选定细分品类基底", desc: "剖析业务第一性原理，避免照搬套壳；按细分品类确定底层基底", accent: "#be185d" },
    { id: "W1_2", group: "W1_DESIGN", shape: "pill", x: 56, y: 266, w: 376, h: 48, title: "1.2 画目标 AIP 骨架计算图 & 前后端/6大接口清单", desc: "划定外部逻辑输入/输出集合、内部非线性拓扑、子身份分级与底座挂载清单", accent: "#db2777" },
    { id: "W1_3", group: "W1_DESIGN", shape: "ellipse", x: 56, y: 326, w: 376, h: 66, title: "1.3 ★ 多场景 AI 演绎仿真（大模型即仿真器）\n多路序列演绎推理：并发 / 故障 / 极简与超复杂场景排雷", desc: "不靠写代码试错：拉起多路智能体序列，拿需求/约束/架构在极端场景下做演绎推理，提前炸出死锁与接口缺口并回改蓝图", accent: "#f43f5e", highlight: true },
    { id: "W1_4", group: "W1_DESIGN", shape: "hex",  x: 56, y: 406, w: 376, h: 56, title: "1.4 签发《总施工蓝图》（演绎收敛 · 人拍板）", desc: "演绎推理全部理顺、锁定不可破坏基线与硬验收指标后正式移交下游", accent: "#9d174d", highlight: true },

    // --- 车间 2：开源调研与设备采购部 ---
    { id: "W2_1", group: "W2_PROCURE", shape: "pill", x: 516, y: 214, w: 332, h: 52, title: "2.1 广搜高星开源项目 & 基底四问过滤", desc: "优先直接复用成熟开源引擎与工具，过滤商业推销与冗余依赖", accent: "#1d4ed8" },
    { id: "W2_2", group: "W2_PROCURE", shape: "pill", x: 516, y: 280, w: 332, h: 52, title: "2.2 采购成熟 Skills / 确定性工具 / 数据源", desc: "从技能社区与共用库配齐岗位技能、CLI 工具与外部只读/可写挂载", accent: "#2563eb" },
    { id: "W2_3", group: "W2_PROCURE", shape: "pill", x: 516, y: 346, w: 332, h: 52, title: "2.3 选型执行器与模型配比（强推理 / 低倍率）", desc: "按各节点走向选定 Codex 6.3 / 豆包 0.01x / OpenCode 等执行壳", accent: "#0284c7" },
    { id: "W2_4", group: "W2_PROCURE", shape: "hex",  x: 516, y: 412, w: 332, h: 56, title: "2.4 出具《设备与零部件采购清册》", desc: "所有外部依赖、许可与适配边界锁定后送入制造车间", accent: "#0369a1", highlight: true },

    // --- 车间 3：核心制造车间（原 F-V1 升级落位于此！） ---
    { id: "W3_1", group: "W3_BUILD", shape: "pill",    x: 932,  y: 214, w: 368, h: 56, title: "3.1 写集互斥拆单 & 隔离工作树（Go 工具）", desc: "按物理目录零交集切分任务书（Δi ∩ Δj = ∅）与保护红线卡", accent: "#15803d" },
    { id: "W3_2", group: "W3_BUILD", shape: "ellipse", x: 932,  y: 292, w: 244, h: 66, title: "3.2 并行制造 ①\nGo 骨架与确定性工具", desc: "编写 Go 核心计算图、槽位落盘、确定性校验与固定原语", accent: "#16a34a" },
    { id: "W3_3", group: "W3_BUILD", shape: "ellipse", x: 1196, y: 292, w: 248, h: 66, title: "3.3 并行制造 ②\n内部智能体群配置", desc: "编写智能体角色指令、状态锚点、正例集与去噪配置", accent: "#be185d" },
    { id: "W3_4", group: "W3_BUILD", shape: "ellipse", x: 1464, y: 292, w: 240, h: 66, title: "3.4 并行制造 ③\n按需选配交互前端", desc: "有前端需求时并行制造反训练交互面、状态看板与观测 UI", accent: "#db2777" },
    { id: "W3_5", group: "W3_BUILD", shape: "hex",     x: 1028, y: 392, w: 580, h: 74, title: "3.5 两段三轨对立审查 [1工程防御 + 2蓝图对照] → 3反过度防御去冗余\n（P0/P1 定点返工 · 连续 3 轮未清零触发熔断回退车间 1 重审蓝图）", desc: "流式送审不等慢路；清零后跑 Go 编译/单测/零断链验绿放行总装", accent: "#0f766e", highlight: true },

    // --- 车间 4：装配联调与 DebugKit 挂表车间 ---
    { id: "W4_1", group: "W4_ASSY", shape: "pill", x: 1212, y: 604, w: 492, h: 56, title: "4.1 总装合体：Go 骨架 + 智能体 + 采购设备 + 前端", desc: "把制造车间三大件与采购部外部零部件按蓝图完整装配为一个独立 AIP", accent: "#059669" },
    { id: "W4_2", group: "W4_ASSY", shape: "pill", x: 1212, y: 676, w: 492, h: 56, title: "4.2 接入 OfficeOS 6 大通用接口（发主身份 / 建目录沙箱）", desc: "向系统底层申请主身份、挂载隔离目录/知识/调度/通信接口", accent: "#0f766e" },
    { id: "W4_3", group: "W4_ASSY", shape: "hex",  x: 1212, y: 748, w: 492, h: 56, title: "4.3 挂接 DebugKit 实时表盘 & 逐节点通电联调", desc: "在 DebugKit 上可视化整张图，单步通电跑通输入→节点→输出全链路", accent: "#10b981", highlight: true },

    // --- 车间 5：真实入口试产与真机压测车间 ---
    { id: "W5_1", group: "W5_PILOT", shape: "pill", x: 636, y: 604, w: 488, h: 56, title: "5.1 禁虚拟干测：真实输入 + 真实算力 + 真机试生产", desc: "在真实宿主机与真实模型算力下跑小批量真实业务任务", accent: "#d97706" },
    { id: "W5_2", group: "W5_PILOT", shape: "pill", x: 636, y: 676, w: 488, h: 56, title: "5.2 实测耗时 / 成本 / 漂移率 / 真实产出质量", desc: "用确定性验证与人类体感直查真实成品质量，杜绝纸面汇报", accent: "#b45309" },
    { id: "W5_3", group: "W5_PILOT", shape: "hex",  x: 636, y: 748, w: 488, h: 56, title: "5.3 试产准出关口（不合格打回返工 / 达标签发准产证）", desc: "问题按归因定向打回联调、制造或设计院；达标即移交投产", accent: "#f59e0b", highlight: true },

    // --- 车间 6：正式投产、移交与长期运维车间 ---
    { id: "W6_1", group: "W6_OPS", shape: "pill", x: 56, y: 604, w: 492, h: 56, title: "6.1 打包注册新 AIP（包管理签收 + 留初始版本快照）", desc: "经系统包管理接口正式注册入网，保留初始稳定快照随时可回滚", accent: "#0284c7" },
    { id: "W6_2", group: "W6_OPS", shape: "pill", x: 56, y: 676, w: 492, h: 56, title: "6.2 正式上线长期运行（心跳 / 配额 / 防膨胀监控）", desc: "进入真实运行态，持续交付产品或服务，纳入资源监控与巡检", accent: "#0369a1" },
    { id: "W6_3", group: "W6_OPS", shape: "pill", x: 56, y: 748, w: 492, h: 56, title: "6.3 承接真实使用反馈 & 线上故障定向返修", desc: "小修直进制造/联调车间热更，大改回流设计院立项迭代", accent: "#2563eb" },

    // --- 车间 7：经验回流、去分化与总厂进化院 ---
    { id: "W7_1", group: "W7_EVO", shape: "pill", x: 56,   y: 922, w: 380, h: 48, title: "7.1 采集各投产 AIP 试产与长跑实证数据", desc: "汇总各车间耗时、返工原因、踩坑与高分正例", accent: "#7c3aed" },
    { id: "W7_2", group: "W7_EVO", shape: "pill", x: 468,  y: 922, w: 384, h: 48, title: "7.2 去分化抽离：沉淀新固定组件入 DebugKit", desc: "把反复出现的确定性好组件抽象为 Go 标准图原语", accent: "#6d28d9" },
    { id: "W7_3", group: "W7_EVO", shape: "pill", x: 884,  y: 922, w: 388, h: 48, title: "7.3 自然派生固化：反哺通用 Go SDK 与标准底座插件", desc: "实战中长出的共性接口直接固化进通用 SDK 与官方标准插件", accent: "#5b21b6" },
    { id: "W7_4", group: "W7_EVO", shape: "pill", x: 1304, y: 922, w: 400, h: 48, title: "7.4 总厂自进化：反向升级 1–6 号车间（自己造更好的自己）", desc: "优化总厂自身计算图拓扑，形成越造越强的 AGI 复利闭环", accent: "#9333ea", highlight: true }
  ],

  edges: [
    // 顶控输入 -> 车间 1
    { id: "ef2-in",  from: "FC_IN",  to: "W1_1", fromPort: "bottom", toPort: "top", curve: true, color: "#38bdf8", width: 2.8, label: "立项进设计院" },
    // 车间 1 内部（含 1.3 AI 演绎仿真 -> 1.2 回改蓝图闭环！）
    { id: "ef2-112", from: "W1_1",   to: "W1_2", fromPort: "bottom", toPort: "top", curve: true, color: "#f472b6", width: 2.0, label: "" },
    { id: "ef2-123", from: "W1_2",   to: "W1_3", fromPort: "bottom", toPort: "top", curve: true, color: "#f43f5e", width: 2.4, label: "送多场景演绎" },
    { id: "ef2-132", from: "W1_3",   to: "W1_2", fromPort: "left",   toPort: "left", curve: true, dashed: true, color: "#f59e0b", width: 2.2, label: "演绎排雷回改", ctrl: [{ x: 38, y: 359 }, { x: 38, y: 290 }] },
    { id: "ef2-134", from: "W1_3",   to: "W1_4", fromPort: "bottom", toPort: "top", curve: true, color: "#f472b6", width: 2.4, label: "演绎收敛" },

    // 车间 1 -> 车间 2（签发施工蓝图 -> 采购部）
    { id: "ef2-w12", from: "W1_4", to: "W2_1", fromPort: "right", toPort: "left", curve: true, color: "#38bdf8", width: 3.0, label: "总施工蓝图" },

    // 车间 2 内部
    { id: "ef2-212", from: "W2_1", to: "W2_2", fromPort: "bottom", toPort: "top", curve: true, color: "#60a5fa", width: 2.0, label: "" },
    { id: "ef2-223", from: "W2_2", to: "W2_3", fromPort: "bottom", toPort: "top", curve: true, color: "#60a5fa", width: 2.0, label: "" },
    { id: "ef2-234", from: "W2_3", to: "W2_4", fromPort: "bottom", toPort: "top", curve: true, color: "#60a5fa", width: 2.0, label: "" },

    // 车间 2 -> 车间 3（采购清册 -> 制造车间拆单）
    { id: "ef2-w23", from: "W2_4", to: "W3_1", fromPort: "right", toPort: "left", curve: true, color: "#4ade80", width: 3.0, label: "蓝图 + 采购清册" },

    // 车间 3 内部（拆单 -> 三路并发制造 -> 三轨审查）
    { id: "ef2-312", from: "W3_1", to: "W3_2", fromPort: "bottom", toPort: "top", curve: true, color: "#4ade80", width: 2.2, label: "扇出" },
    { id: "ef2-313", from: "W3_1", to: "W3_3", fromPort: "bottom", toPort: "top", curve: true, color: "#f472b6", width: 2.2, label: "扇出" },
    { id: "ef2-314", from: "W3_1", to: "W3_4", fromPort: "right",  toPort: "top", curve: true, color: "#db2777", width: 2.2, label: "按需扇出" },
    { id: "ef2-325", from: "W3_2", to: "W3_5", fromPort: "bottom", toPort: "top", curve: true, color: "#10b981", width: 2.2, label: "送审" },
    { id: "ef2-335", from: "W3_3", to: "W3_5", fromPort: "bottom", toPort: "top", curve: true, color: "#10b981", width: 2.2, label: "送审" },
    { id: "ef2-345", from: "W3_4", to: "W3_5", fromPort: "bottom", toPort: "top", curve: true, color: "#10b981", width: 2.2, label: "送审" },
    // 车间 3 熔断回退 -> 车间 1 设计院
    { id: "ef2-3-1", from: "W3_5", to: "W1_2", fromPort: "bottom", toPort: "bottom", curve: true, dashed: true, color: "#ef4444", width: 2.2, label: "3 轮熔断回退设计院重审", ctrl: [{ x: 1120, y: 526 }, { x: 244, y: 526 }] },

    // 车间 3 -> 车间 4（右侧 S 型转下：验绿放行 -> 装配联调）
    { id: "ef2-w34", from: "W3_5", to: "W4_1", fromPort: "bottom", toPort: "top", curve: true, color: "#34d399", width: 3.2, label: "制造验绿 → 进总装" },

    // 车间 4 内部
    { id: "ef2-412", from: "W4_1", to: "W4_2", fromPort: "bottom", toPort: "top", curve: true, color: "#34d399", width: 2.0, label: "" },
    { id: "ef2-423", from: "W4_2", to: "W4_3", fromPort: "bottom", toPort: "top", curve: true, color: "#34d399", width: 2.0, label: "" },

    // 车间 4 -> 车间 5（向右向左 S 型推进：通电联调完成 -> 真机试产）
    { id: "ef2-w45", from: "W4_3", to: "W5_1", fromPort: "left", toPort: "right", curve: true, color: "#fbbf24", width: 3.2, label: "挂表联调通过 → 试产" },

    // 车间 5 内部
    { id: "ef2-512", from: "W5_1", to: "W5_2", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.0, label: "" },
    { id: "ef2-523", from: "W5_2", to: "W5_3", fromPort: "bottom", toPort: "top", curve: true, color: "#fbbf24", width: 2.0, label: "" },
    // 试产不合格打回车间 3 制造 / 车间 4 联调
    { id: "ef2-5-3", from: "W5_3", to: "W3_5", fromPort: "top", toPort: "bottom", curve: true, dashed: true, color: "#f59e0b", width: 2.2, label: "试产不达标打回返工", ctrl: [{ x: 1168, y: 534 }, { x: 1260, y: 520 }] },

    // 车间 5 -> 车间 6（签发准产证 -> 正式投产与长期运维）
    { id: "ef2-w56", from: "W5_3", to: "W6_1", fromPort: "left", toPort: "right", curve: true, color: "#38bdf8", width: 3.2, label: "签发准产证 → 正式投产" },

    // 车间 6 内部
    { id: "ef2-612", from: "W6_1", to: "W6_2", fromPort: "bottom", toPort: "top", curve: true, color: "#38bdf8", width: 2.0, label: "" },
    { id: "ef2-623", from: "W6_2", to: "W6_3", fromPort: "bottom", toPort: "top", curve: true, color: "#38bdf8", width: 2.0, label: "" },

    // 车间 6 -> 车间 7（实战数据回流进化院）+ 线上反馈回流设计院
    { id: "ef2-w67", from: "W6_3", to: "W7_1", fromPort: "bottom", toPort: "top", curve: true, color: "#a78bfa", width: 2.8, label: "运行与试产数据回流" },
    { id: "ef2-6-1", from: "W6_3", to: "W1_1", fromPort: "left",   toPort: "left", curve: true, dashed: true, color: "#0284c7", width: 2.0, label: "大改回流设计院", ctrl: [{ x: 10, y: 776 }, { x: 10, y: 240 }] },

    // 车间 7 内部进化链 + 反哺总厂大屏
    { id: "ef2-712", from: "W7_1", to: "W7_2", fromPort: "right", toPort: "left", curve: true, color: "#a78bfa", width: 2.4, label: "" },
    { id: "ef2-723", from: "W7_2", to: "W7_3", fromPort: "right", toPort: "left", curve: true, color: "#a78bfa", width: 2.4, label: "" },
    { id: "ef2-734", from: "W7_3", to: "W7_4", fromPort: "right", toPort: "left", curve: true, color: "#a78bfa", width: 2.4, label: "" },
    { id: "ef2-7-up",from: "W7_4", to: "FC_OUT", fromPort: "right", toPort: "right", curve: true, dashed: true, color: "#c084fc", width: 2.4, label: "总厂持续进化反哺", ctrl: [{ x: 1756, y: 946 }, { x: 1756, y: 78 }] }
  ]
};
