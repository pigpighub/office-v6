# OfficeOS 总体架构书：管理与执行的绝对分离（V5 终极产品架构）

> 版本：`v1.0`（2026-12-25 定稿）｜归口：办公厅 · 生产研发现场（设计原件）  
> 适用对象：全体管理岗（秘书处 / 统筹层）、全体执行岗（研发 / 运维 / 生产 Agent）、Office V5 商业级分布式软件全线研发  
> 核心第一性原理（用户 2026-12-25 确立）：**管理与执行绝对分离——管理就是管理，执行就是执行；一切入体系变更、任务派发与产品发布必经云端 MCP，一切执行机械化派出、可追踪、可超时回收。**

---

## 一、核心第一性原理：管理与执行的绝对分离

| 维度 | 管理侧（Management Plane · 云端真相源） | 执行侧（Execution Plane · 节点算力体） |
| :--- | :--- | :--- |
| **唯一职责** | 持续优化管理方法、编写高确定性任务书、配置/审批 Agent 权限、审阅回执与验收、复盘进化 | 只接收云端管理中心经 MCP 机械化派发的任务，交由固定身份与固定权限的 Agent 在隔离沙箱内完成交付 |
| **物理归属** | **云端 V5 管理中枢**（数据库 + 自动同步 Git 留存，全球唯一真相源） | **各开发机 / 节点上的独立执行根目录 `OfficeOS`**（如 `G:\OfficeOS` / `/srv/office-os`，彻底脱离旧 `MyPrograms`） |
| **本地映射形态** | 开发机上的管理目录（如 `G:\OfficeMirror`）仅是**云端单向同步下来的 OS 级只读缓存**，供本地快速读取上下文，本地绝对禁止直改 | 按项目切分的隔离工作区、成品暂存区与自由实验区（`Nothing`）；外部 CLI 运行器均在受控 OS 用户态下拉起 |
| **交互与操控面** | **CLI + MCP 为第一公民**（全量接口，任意 Agent 拿到即可操控）；**Web UI 为轻展示与一键批准**（刻意少于 CLI，彻底减轻人类操作负担） | `office-node` 守护进程长连接云端 MCP，全自动机械化领取任务、拉起指定运行器、采集日志与回传产物 |
| **严禁越界铁律** | 管理岗（秘书）物理上无权直接修改执行侧业务源码或绕过 MCP 擅自热修线上服务；发现问题只能优化管理方法、下发正式任务单 | 执行岗物理上无法直接篡改本地管理镜像或绕过 MCP 发布产品；想写管理侧必须持 `oga_` 子身份走云端 MCP 鉴权留痕 |

> **对管理岗体系的强制适配要求**：管理岗的 `AGENTS.md`、共享技能（`SKILL.md`）与提示词必须全部围绕并利用「管理与执行绝对分离」这一结构特性来迭代——把精力 100% 放在**写清契约、设计好任务与验收标准、用好机械化派发与超时回收**，而不是下场抢执行岗的活。

---

## 二、OfficeOS 全景架构图

```mermaid
flowchart TB
    subgraph HUMAN["人类主控与第一操控面（减负、只做高层决策）"]
        U["物理管理员 / 主用户"]
        CLI["office CLI（第一公民 · 全量操控接口）"]
        UI["轻量 Web UI（按需展示 / 一键批准权限 / 审计时间线）"]
        U --> CLI
        U --> UI
    end

    subgraph CLOUD["云端管理中枢（唯一真相源 · 微内核 + 全底座插件）"]
        AUTH["认证与身份插件\n（内置/外部 Casdoor + 挂载主用户下的长期 Agent 子身份 oga_）"]
        MCP["MCP 强制唯一网关\n（全部管理变更 / 任务派发 / 产品发布唯一入口）"]
        GOV["云端管理真相库\n（制度 / 岗位 / 任务书 / 三维权限矩阵 / 审计流水 / 产品台账 + Git 双存）"]
        WATCH["任务调度与超时回收引擎（Watchdog & Reclaim）\n（自定义超时 -> 死循环检测 -> 强制交情况/成果说明 -> 回归管理岗）"]
        PLUG["商业级插件中心\n（存储 SQLite-MySQL / 通用 MCP 托管 / 模型路由 / 邮箱 / 知识库 / 网络 / 更新）"]
        AUTH --> MCP
        MCP --> GOV
        MCP --> WATCH
        MCP --> PLUG
    end

    subgraph NODE["执行节点（2060 Windows / 4060 Linux / 云主机）"]
        DAEMON["OfficeOS 核心守护进程（office-node）"]

        subgraph MIRROR["管理侧本地只读镜像（独立目录 · 与 OfficeOS 物理分离）"]
            RO["G:/OfficeMirror 或 /var/lib/office-os/mirror\n（仅守护进程单向覆盖刷新；所有 Agent 与常规用户只读 RX）"]
        end

        subgraph EXEC["执行侧独立根目录：OfficeOS（全新空目录起步，脱离 MyPrograms）"]
            GRP_DEV["受限执行组（office-exec-<project>）\n屏蔽 C 盘与非授权目录，仅本项目沙箱可写"]
            GRP_SUPER["Super 运维组（office-super）\n显式授权高系统权限，免打扰自主维护，仍由 MCP 派单追踪"]
            GRP_FREE["自由实验区（Nothing）\n豁免治理锁，放开实验读写"]
            RUNNERS["外部 Agent 运行器（受控 OS 用户态 + 自身沙箱）\nCodex CLI / Doubao CLI / Claude Code / Antigravity / Docker CLI / OpenCode"]
            GRP_DEV --> RUNNERS
            GRP_SUPER --> RUNNERS
            GRP_FREE --> RUNNERS
        end

        DAEMON -- "1. 单向同步只读镜像" --> RO
        DAEMON -- "2. 机械化按 OS 用户组拉起执行" --> GRP_DEV
        DAEMON -- "2. 按授权拉起 Super 运维" --> GRP_SUPER
        RUNNERS -. "极速只读上下文" .-> RO
    end

    CLI --> MCP
    UI --> MCP
    WATCH <-- "机械化派发 / 心跳 / 超时回收 / 成果回传" --> DAEMON
    RUNNERS -- "3. 改管理侧 / 派任务 / 发产品，必持 oga_ 走云端 MCP" --> MCP
```

---

## 三、五大核心机制设计

### 1. 长期 Agent 子身份与三维权限矩阵（换模型不换身份）
- **挂载主用户**：所有长期岗位（办公厅秘书、自媒体秘书、中煤秘书、各研发/运维执行岗）都是挂载在人类主用户下的**长期子账号**，持有独立凭证（`oga_` Token，库中仅存 SHA-256 哈希，支持轮换/吊销）。
- **模型无关**：底层今天跑 Gemini、明天切 GPT-6.2 或 DeepSeek，岗位身份、权限边界、历史审计流水完全不变。
- **权限子集与极简一键批准**：子身份权限严格受主用户上限约束，按三维矩阵锁死：`允许调用的 MCP 工具 × 目标节点与项目路径 × 动作（read / write / release）`。新增或调整权限由 Agent 经 CLI/MCP 发起申请，人类只需在 CLI 或网页点一次**「批准」**即生效，不逼人类手填细碎配置。

### 2. 云端真相源 × 本地只读镜像 × 强制 MCP 唯一写入口
- **本地管理目录即只读缓存**：任何开发机上的管理文档目录（制度、岗位文件、任务书）都不是真相源，而是由守护进程从云端单向同步下来的 **OS 级只读镜像**，唯一目的是让本地 Agent 毫秒级读到上下文。
- **一切入体系必过 MCP**：除了 `Nothing` 自由实验区之外，任何 Agent 只要做三件事——① 修改管理侧/办公体系正式文件、② 向另一个 Agent 派发任务（哪怕同在 2060 同一台机器）、③ 发布任何软件或文档成品——**必须且只能持 `oga_` Token 调用云端 MCP**，系统自动签发不可伪造的 `operation_id` 并写入全局审计时间线。

### 3. 全新独立执行目录 `OfficeOS` 与 OS 级用户组硬隔离
彻底脱离旧 `G:\MyPrograms`，从零新建一套干净的标准目录与 Windows/Linux 双平台用户组模型（先建空骨架跑通，后续再逐步把有效资产从 `MyPrograms` 迁入或归档至 4060）：

```text
[管理侧只读镜像（独立目录）]
  Windows: G:\OfficeMirror\   |  Linux: /var/lib/office-os/mirror/
  -> 仅 office-daemon 可单向写入；其余全部组（含常规用户）默认 RX 只读

[执行侧根目录（全新独立空目录起步）]
  Windows: G:\OfficeOS\       |  Linux: /srv/office-os/
  ├── bin/          # 核心程序（office-node / office / office-installer）
  ├── runtime/      # 守护状态、日志与隔离凭证（仅 office-daemon 与 office-super 可访问）
  ├── workspaces/   # 按项目隔离的执行沙箱（如 office/、selfmedia/，各绑专属 OS 用户组）
  ├── artifacts/    # 待经由 MCP 校验并正式上架的成品暂存区
  └── nothing/      # 自由实验沙箱区（对实验组放开读写，不受治理锁约束）
```

- **外部 CLI 统一关进受控用户态**：Codex CLI、Doubao CLI、Claude Code、Antigravity CLI、Docker CLI、OpenCode 均视为**外部算力工具**，由守护进程按任务归属在对应 **OS 用户组**下启动，叠加上各 CLI 自身沙箱，实现双重隔离：
  - **`office-exec-<project>`（受限执行组）**：仅对本项目 `workspaces/<project>` 与 `artifacts/` 有读写权，对 `OfficeMirror` 只读，**物理上无权读写 C 盘系统敏感区及其他项目目录**。
  - **`office-super`（Super 运维组）**：显式授予高系统维护权限，让可信运维 Agent 自主装环境、修服务、管守护进程，彻底减少弹窗打扰人类；但所有动作同样经云端 MCP 派单并留存审计回执。
  - **物理管理员**：永远保有物理机最高权限，日常不需干预，应急可随时接管或解锁。

### 4. 机械化任务派发与「超时回收」闭环（Watchdog & Reclaim）
每个经云端 MCP 派发的任务，都自带可自定义的**生命周期与超时回收策略**：

```mermaid
stateDiagram-v2
    [*] --> Dispatched: 管理岗经 MCP 派发\n(含自定义 timeout_sec / 验收标准)
    Dispatched --> Running: 节点守护进程机械化拉起\n指定 OS 用户组 + 固定 Agent
    Running --> Completed: 正常交卷 + 成果回执
    Running --> TimeoutWarn: 到达软超时阈值\n(自动检测是否死循环/卡死)
    TimeoutWarn --> ForceReport: 强制提醒/拦截\n要求 Agent 立刻写《情况说明》与《阶段成果说明》
    ForceReport --> Reclaimed: 超时回收终止进程\n保存现场日志与中间产物
    Completed --> MgmtReview: 回归管理岗验收
    Reclaimed --> MgmtReview: 回归管理岗诊断\n(优化管理方法 / 拆小任务 / 换模型重派)
    MgmtReview --> [*]: 验收闭环或经 MCP 正式发布
```

- **自定义超时（`soft_timeout` / `hard_timeout`）**：任务书下发时按复杂度自带超时阈值（不再靠人工盯进度）。
- **死循环与空转监测**：超过软超时无有效进展或重复报错时，云端与节点守护自动触发告警，向执行 Agent 注入收口指令，要求立刻输出**《情况说明》**（卡在哪、试了什么）与**《阶段成果说明》**（已完成部分与落盘位置）。
- **强制回收回归管理**：达到硬超时直接安全回收进程树、释放算力与锁，把现场报告交回管理岗——管理岗据此**优化管理方法或任务拆解**，再进入下一轮机械化派发。

### 5. 微内核 + 全底座商业级插件化（已定型底座）
云端 V5 中心保持极简微内核，全部底座能力作为标准插件接入「设置与插件中心」（人机双配同源）：
- **9 大官方底座插件**：存储驱动（SQLite 开箱 / MySQL 生产 / Postgres 预留）、统一认证（内置托管 Casdoor / 外部 OIDC + 长期 Agent 子身份）、通用 MCP 托管网关（动态挂接任意外部 MCP）、网络与穿透、统一模型路由（CC Switch 兼容轻度并发）、统一邮箱、共用知识库、节点执行器、系统更新与一键回滚。
- **产品发布闭环**：任何成品必须经由 MCP `product_release_create / verify / promote` 校验 SHA-256 与审计流水后，方可正式上架到产品目录与下载中心。

---

## 四、七大独立产品模块与研发团队映射（M1–M7）

本架构书直接映射为 **OfficeOS（`v5.0.0-rc.1`）七大高内聚、低耦合、目录物理互斥的独立产品模块**，每个模块配一支固定主责团队（授权自主调动子 Agent 团队并行施工），并有独立开发说明书（总入口：[00-总计划书与模块接口契约总表.md](OfficeOS-RC1-七大模块开发说明书/00-总计划书与模块接口契约总表.md)）：

| 模块 | 独立主责团队与算力 | 独占代码边界 | 核心职责 | 开发说明书 |
| :--- | :--- | :--- | :--- | :--- |
| **M1 · 身份与治理内核** | 安全架构团队（`gpt-6.2-sol` high） | `core/agentauth/`、`core/server/agentauth/`、`0004_*.sql` | 主用户下长期 Agent 子身份（`oga_`）、三维权限矩阵、人类一键审批流 | [M1 说明书](OfficeOS-RC1-七大模块开发说明书/M1-身份与治理内核开发说明书.md) |
| **M2 · 机械派发与超时回收引擎** | 调度引擎团队（`gpt-6.2-sol` high） | `core/dispatcher/`、`core/watchdog/` | 取核 `lezli01/vincent` + `BloopAI/vibe-kanban`：统一 `RunnerAdapter`（Codex/豆包/Claude/OpenCode/Docker）、自动 `worktree`、软硬超时死循环检测与强制交《情况/成果说明》 | [M2 说明书](OfficeOS-RC1-七大模块开发说明书/M2-机械派发与超时回收引擎开发说明书.md) |
| **M3 · OS 级隔离引擎** | 系统底层团队（`gpt-6.2-sol` high） | `core/osguard/`、`packaging/osguard/` | 全新独立空 `OfficeOS` 目录骨架、Windows/Linux 三类用户组（`office-daemon` / `office-exec-*` / `office-super`）与目录只读 ACL 收敛/自愈/解锁 | [M3 说明书](OfficeOS-RC1-七大模块开发说明书/M3-OS级隔离引擎开发说明书.md) |
| **M4 · 网络互联与同步引擎** | 网络同步团队（`gpt-6.2-sol` high） | `core/netsync/`、`core/mirror/` | 三模穿透自动选路（直连/EasyTier/中继）、云端→本地 `OfficeMirror` 增量原子只读镜像同步、节点间大文件零代理直传与异地备份 | [M4 说明书](OfficeOS-RC1-七大模块开发说明书/M4-网络互联与同步引擎开发说明书.md) |
| **M5 · 审计与产品发布管线** | 治理流水团队（豆包 CLI `DeepSeek V4.1 Flash`） | `core/audit/`、`core/release/`、`0005_*.sql` | 不可伪造 `operation_id` 审计流水、旁路告警拦截、MCP 唯一产品发布三步曲（创建→校验→上架） | [M5 说明书](OfficeOS-RC1-七大模块开发说明书/M5-审计与产品发布管线开发说明书.md) |
| **M6 · CLI 第一公民操控端** | 操控端团队（豆包 CLI `DeepSeek V4.1 Flash`） | `core/cli/` | 覆盖 M1–M5 全部能力的机器可读 `--json` 命令行，能力严格大于 UI，任意 Agent 拿到即控全局 | [M6 说明书](OfficeOS-RC1-七大模块开发说明书/M6-CLI第一公民操控端开发说明书.md) |
| **M7 · 轻量展示与提速前端** | 前端体验团队（豆包 CLI `DeepSeek V4.1 Flash`） | `core/web/`、`packaging/embedweb/` | 路由级懒加载分包 + 强缓存压缩解决加载慢；极简人类一键审批、超时告警、同步健康轻 UI | [M7 说明书](OfficeOS-RC1-七大模块开发说明书/M7-轻量展示与提速前端开发说明书.md) |
