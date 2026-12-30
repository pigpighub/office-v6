// OfficeOS 架构演进思维导图 · 活体数据文件
// 按时间顺序逐个放进原始原型，左聊右画实时生长
window.MINDMAP_META = {
  title: "OfficeOS 架构演进思维导图画板",
  subtitle: "按时间顺序逐个放入原始原型 · 当前已放入：第 1 块（12-25 管理与执行的绝对分离）",
  updatedAt: "2026-12-28 23:21",
  timeline: [
    { step: 1, date: "12-25", name: "管理与执行的绝对分离", status: "active" },
    { step: 2, date: "12-25", name: "AIOS 内核、双层可信存储与知识代谢", status: "pending" },
    { step: 3, date: "12-26", name: "纯 MCP 闭环与 1% 破防报批", status: "pending" },
    { step: 4, date: "12-27", name: "终版五条铁律、AIOS-FHS 与四档同步", status: "pending" },
    { step: 5, date: "12-27", name: "AIP 前后端分离、前端五层与三大范式", status: "pending" },
    { step: 6, date: "12-28", name: "DebugKit 自举、正向冲刷与母体分化/去分化", status: "pending" }
  ]
};

window.MINDMAP_DATA = {
  id: "root",
  label: "OfficeOS\n架构总图",
  badge: "时间顺序演进",
  color: "#1d4ed8",
  note: "从第 1 个原始原型起步，按时间顺序一个一个放进来、边聊边融合。",
  children: [
    {
      id: "p1",
      label: "① 12-25 管理与执行的绝对分离",
      badge: "第一性原理",
      color: "#0f766e",
      note: "出处：《2026-12-25-OfficeOS管理与执行绝对分离总体架构书.md》。管理就是管理，执行就是执行；一切入体系变更、派发与发布必经云端 MCP，一切执行机械化派出、可追踪、可超时回收。",
      children: [
        {
          id: "p1-mgmt",
          label: "管理侧（云端真相源）",
          badge: "只管方法与审批",
          color: "#2563eb",
          note: "物理归属云端 V5 管理中枢（数据库 + Git 双存）。管理岗物理上无权直接改执行侧源码，100% 精力放在优化管理方法、写任务书、审批权限、验收复盘。",
          children: [
            {
              id: "p1-mgmt-1",
              label: "CLI + MCP 为第一公民",
              note: "全量操控接口，任意 Agent 拿到即控；Web UI 刻意少于 CLI，只做轻展示与一键批准，彻底减轻人类负担。"
            },
            {
              id: "p1-mgmt-2",
              label: "本地管理目录 = 只读镜像（OfficeMirror）",
              note: "由守护进程从云端单向覆盖刷新，所有 Agent 与常规用户只读（RX），本地绝对禁止直改。"
            },
            {
              id: "p1-mgmt-3",
              label: "微内核 + 9 大商业级底座插件",
              note: "存储驱动 / 统一认证(Casdoor) / 通用 MCP 托管 / 网络穿透 / 模型路由 / 邮箱 / 知识库 / 节点执行器 / 系统更新。"
            }
          ]
        },
        {
          id: "p1-exec",
          label: "执行侧（节点算力体）",
          badge: "只管沙箱交付",
          color: "#15803d",
          note: "脱离旧 MyPrograms，独立执行根目录 OfficeOS（G:\\OfficeOS 或 /srv/office-os）。由 office-node 守护进程长连云端机械化领单执行。",
          children: [
            {
              id: "p1-exec-1",
              label: "受限执行组（office-exec-<project>）",
              note: "仅对本项目 workspaces 与 artifacts 有读写权，屏蔽 C 盘与他项目目录。"
            },
            {
              id: "p1-exec-2",
              label: "Super 运维组（office-super）",
              note: "显式授权高系统权限，免打扰自主维护，所有动作仍由云端 MCP 派单并留审计。"
            },
            {
              id: "p1-exec-3",
              label: "自由实验区（Nothing）",
              note: "豁免治理锁，放开实验读写。"
            },
            {
              id: "p1-exec-4",
              label: "外部 CLI 统一关进受控用户态",
              note: "Codex / Doubao / Claude Code / Antigravity / Docker / OpenCode 均作为外部算力工具在 OS 用户组下运行。"
            }
          ]
        },
        {
          id: "p1-id",
          label: "长期 Agent 子身份 × 三维权限矩阵",
          badge: "换模型不换身份",
          color: "#b45309",
          note: "所有长期岗位挂载在人类主用户下，持有独立 oga_ 凭证。换 Gemini/GPT/DeepSeek 不换身份、不丢审计流水。",
          children: [
            {
              id: "p1-id-1",
              label: "三维权限锁死",
              note: "允许调用的 MCP 工具 × 目标节点与项目路径 × 动作（read / write / release），严格为人类主用户权限子集。"
            },
            {
              id: "p1-id-2",
              label: "极简一键批准",
              note: "Agent 经 CLI/MCP 发起权限申请，人类只需点一次「批准」即生效。"
            }
          ]
        },
        {
          id: "p1-mcp",
          label: "强制 MCP 唯一写入口",
          badge: "三件事必过 MCP",
          color: "#7c3aed",
          note: "除 Nothing 实验区外，凡涉及：①改管理侧正式文件、②向另一 Agent 派任务（哪怕同机）、③发布软件或文档成品，必须持 oga_ 走云端 MCP，签发不可伪造 operation_id 进审计流水。"
        },
        {
          id: "p1-watch",
          label: "机械化派发与超时回收（Watchdog & Reclaim）",
          badge: "防卡死闭环",
          color: "#b91c1c",
          note: "任务书自带 soft_timeout / hard_timeout，不再靠人工盯进度。",
          children: [
            {
              id: "p1-watch-1",
              label: "软超时死循环监测 → 强制交情况/成果说明",
              note: "无进展或反复报错时，自动注入收口指令要求立刻输出《情况说明》与《阶段成果说明》。"
            },
            {
              id: "p1-watch-2",
              label: "硬超时安全回收 → 回归管理岗诊断",
              note: "终止进程树、释放算力与锁，保存现场回交管理岗优化方法或拆小重派。"
            }
          ]
        }
      ]
    }
  ]
};
