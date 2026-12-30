# OfficeOS（AIOS）内核与标准知识资产静态设计稿（V1 · 仿真前初稿）

> 日期：2026-12-25｜定位：**新一代 Agent-Native 操作系统（AIOS）顶层静态设计稿**  
> 演进基线：基于已发布的 **Office V5 `v5.0.0-rc.1`**（`a956180462/office-v5` `ea90e60`）与 **`AWBS` 原型**（`G:\MyPrograms\personal\AWBS`）平滑升级，**绝不推倒重来**。  
> 状态：**待多路异构 Agent 静态仿真推演**（仿真收口后再定稿为下一阶段正式《开发方案与模块开发说明书》）。

---

## 一、第一性原理与极简四层正交架构

OfficeOS（AIOS）的目标不是只服务于软件研发，而是成为**能支撑任意 AI-Native 场景（软件研发、科研仿真、内容创作、商业运营、个人助理）的通用底层操作系统**。

遵循「**机制与策略分离**」与「**只把所有 AI 应用的最小公倍数放进底座**」两大铁律，系统严格划分为四个正交层次，零概念交叠：

| 层级 | 核心组件 | 性质 | 核心职责 |
| :--- | :--- | :--- | :--- |
| **L0 · 底层驱动与算力接入** | **统一模型路由网关**<br>**外部大厂运行器适配层（Runner Adapter）** | 非智能<br>（薄封装） | 把多模型接入（类 CC Switch）、实例规格标签（强推理/均衡/0.01x 高并发）与用量观测收归统一管理；将 Codex / Claude Code / 豆包 CLI / OpenCode / Antigravity 封装为可插拔发动机，**直接白嫖大厂缓存命中率与内核升级红利，绝不手搓上下文编译器**。 |
| **L1 · 微内核确定性底座** | **1. 身份与凭据子系统**<br>**2. 可信存储子系统（`OSGuard` + `AWBS`）**<br>**3. 进程调度与通用异常框架**<br>**4. 统一通信与系统调用总线（MCP / CLI）** | 100% 非智能<br>（确定性骨架，0 幻觉、0 Token） | 管长期主体（`oga_`）与权限环；管粗粒度 OS 目录边界 + 细粒度 View/Changeset 可信事实链；管机械派发、看门狗、现场抓拍与 `OnFault` 钩子；管唯一跨环写入口与结构化通信信封。 |
| **L2 · 标配可替换智能底座** | **统一记忆与知识代谢系统（Standard Knowledge Bus）** | 可替换智能服务<br>（唯一必配智能底座） | 解决所有 AI 应用共同需要的「人类偏好与跨应用经验资产化」：定死标准知识库格式（标签 + 全文 + 可选向量索引）、开放可替换代谢算法、支持**四档双向可控资产流向**。 |
| **L3 · 用户态任意场景包** | 软件研发包 / 科研仿真包 / 创作媒体包 / 办公管理包 | 可插拔生态 | 按需在内核钩子上挂载领域能力：如研发/科研包在 Changeset 钩子挂「概率校验 / 三轨对立审查」、在 `OnFault` 钩子挂「编译/测试自愈」；创意/小说包挂 0 个校验钩子，保留 AI 创造性发散。 |

---

## 二、现有 V5（`v5.0.0-rc.1`）→ AIOS 平滑演进映射表

现役 V5 已具备完整的插件化微内核骨架，升级为 AIOS **完全在现有包上增量演进**：

| AIOS 架构组件 | V5 RC1 现役对应包 / 能力 | 现状评估 | 下一阶段演进动作 |
| :--- | :--- | :--- | :--- |
| **统一模型路由网关** | `core/server/models/` + 插件中心 | 已支持 provider/alias/key | 补齐“云计算实例规格（Compute Flavor）”标签、预算配额与用量明细 |
| **外部运行器适配层** | `core/dispatcher/adapter.go` | 已抽象多 CLI 执行器 | 标准化 Codex / 豆包 / Claude Code / OpenCode 统一驱动接口与心跳契约 |
| **身份与凭据子系统** | `core/agentauth/` + `core/server/agentauth/` + `auth-oidc` | 已落地 `oga_` 子身份、按策略授权与 Casdoor SSO | 融合 AWBS `Authority Session` 思路：为高敏守护通信增加内存密钥 + HMAC 防重放证明 |
| **可信存储（粗粒度护栏）** | `core/osguard/` + `cmd/office-installer/roots.go` | 代码与单测已齐，真机尚未执行 | 在 2060 Windows / 4060 Linux 真机完成空目录 `OfficeOS`/`OfficeMirror` 首次落地与漂移实测 |
| **可信存储（细粒度事实链）** | 暂缺（原仅靠 Git worktree + PR） | **核心补齐项** | 吸收 `AWBS` 精华，在 `core/workspace/` 引入轻量 `View Projection` + `Changeset` + `Gate Hook` + `clean-rebuild` |
| **进程调度与通用异常框架** | `core/dispatcher/` + `core/watchdog/` | 已落地软/硬超时、《情况说明》与回收 | 抽离通用 `OnFault` 事件钩子与默认兜底策略，允许各场景包注册领域自愈处理器 |
| **统一通信与系统调用总线** | `core/server/tools/`（MCP）+ `core/cli/` + `core/audit/` + `core/mirror/` + `core/netsync/` | 9 大 CLI 命令组、26 位 `operation_id` 审计、跨机只读镜像已全量总装 | 规范标准通信信封格式（目标/输入/视图契约/回执），将散落临时脚本收编入正式 `office` CLI |
| **统一记忆与知识代谢系统** | 现有 `core/server/storage/`（SQLite/MySQL）+ 外部共用知识库 | 现分散在外部 `knowledge.py` 与 SQLite | 升格为 V5 原生标配插件/系统服务：定义标准知识库 Schema、四档流向控制与 `Ingest/Recall/Metabolize` SPI |
| **用户态场景包（研发）** | `core/release/` + 秘书处三轨审查技能 | 已实战验证 | 封装为可挂载到 `Changeset Gate Hook` 的「研发校验与发布场景包」 |

---

## 三、核心范式：双层可信存储与「交叠写」终极解法

传统权限死锁的根源在于“直接让多个 Agent 共享同一份可变目录”。AIOS 用三层递进原语彻底解耦：

1. **第一层 · ABI 契约冻结 + 物理分区互斥（覆盖 ~80% 并发场景）**：
   - 任务派发前先锁死四要素契约（输入 / 输出 / 不变式 / 排他边界），按物理目录切片并发，天然零冲突。
2. **第二层 · `AWBS` 视图投影 + `Changeset` 原子提交（解剩余 ~20% 逻辑交叠写）**：
   - 当 Agent 1 与 Agent 2 必须触碰同一逻辑区域时，内核从同一可信基线（`trusted_commit`）分别投影出两个独立工作空间（`View 1`、`View 2`），签发不可伪造的 `sealed view contract`（显式声明 `read_paths` 与 `write_paths`）；
   - Agent 在各自空间内自由作业；收口时执行 `changeset collect` 生成带 `payload_hash`、`operation_hash` 与只读违规检查的原子变更包；
   - **唯一写回入口（MCP Syscall）串行验签合并**：
     - 擅改 `read_paths` 或保留路径 → 当场 `readonly_violation` 拒收并写审计；
     - `base_commit` 已过期（另一方先提交）→ 显式返回 `stale_base` 与冲突摘要，按策略触发基于新基线的增量重放或交仲裁角色合并，绝不静默覆盖；
   - 工作区被外部污染时，直接执行 `clean-rebuild` 从可信链重拉干净目录。
3. **第三层 · `OSGuard` 粗粒度操作系统护栏（Ring 0 vs Ring 3）**：
   - Ring 0（云端真源 + 人类物理根）→ 单向同步至本地 `OfficeMirror`（仅 `office-daemon` 可写，全部执行组 RX 只读）；
   - Ring 3（执行侧 `OfficeOS`：`bin/`、`runtime/`、`workspaces/<project>/`、`artifacts/`、`nothing/`），受限执行组屏蔽 C 盘用户私密区与跨项目目录，但**物理管理员永不被锁死**。

---

## 四、标配智能底座：标准知识库与知识代谢系统设计

### 1. 标准知识资产格式（底层定死，确保资产跨应用流动与复用）
每条标准知识资产（`KnowledgeEntry`）具备统一字段：
- `id`（全局唯一 ID）、`namespace`（所属应用/项目/全局空间）、`kind`（`preference` 人类偏好 / `experience` 踩坑经验 / `fact` 事实规则 / `pattern` 复用范式）
- `title`、`summary`、`body`（Markdown 标准正文）、`tags[]`（结构化标签体系）
- `provenance`（溯源：`operation_id`、`actor_id`、`source_changeset`）
- `metrics`（`confidence` 置信度、`hit_count` 命中次数、`last_hit_at`、`status: active|deprecated|archived`）
- **双索引引擎**：默认内置 **SQLite FTS5 全文 + 标签索引**（0 外部依赖、毫秒级）；预留可选 **向量索引接口（Vector Index Adapter）**，按需启用语义召回。

### 2. 三大可替换系统服务接口（SPI）
- `Ingest(ctx, EventEnvelope) -> EntryIDs`：进程结束、验收打回或异常恢复时异步喂入原始事实；
- `Recall(ctx, RecallQuery{intent, namespace, tags, token_budget}) -> []KnowledgeEntry`：按调用方流向权限与上下文预算返回高信噪比条目；
- `Metabolize(ctx, MetabolizeWindow) -> Changeset`：定时后台代谢（提取新知 → 同义去重合并 → 冲突裁决 → 长期未命中衰减归档），**代谢产出必须封装为标准 Changeset 经审计写入，支持一键回滚防知识污染**。

### 3. 四档双向可控流向策略（按应用/空间独立配置）
| 流向模式 | 读全局/外部知识（入） | 回流至全局知识库（出） | 典型适用场景 |
| :--- | :---: | :---: | :--- |
| **`bidirectional`（双向流通）** | 允许 | 允许 | 常规办公助手、通用研发、跨应用人类偏好同步 |
| **`ingress_only`（只入不出）** | 允许 | 禁止 | 涉密商业项目、私密个人笔记（吸收偏好但绝不外泄） |
| **`egress_only`（只出不入）** | 禁止 | 允许 | 独立基准测试、纯净实验环境（防外部偏见污染但贡献结论） |
| **`isolated`（完全隔离）** | 禁止 | 禁止 | 强隔离客户项目、沙箱实验（独立知识库互不干扰） |

### 4. 双速模型成本架构
- **快热层（日常 `Ingest` / 检索）**：0.01 倍率轻量模型或本地模型 + FTS5 异步执行，零阻塞主流程；
- **慢冷层（定时 `Metabolize`，如每 8 小时）**：中高推理模型批量浓缩、消解冲突、修剪冗余。

---

## 五、通用钩子体系（将业务策略留在用户态）

1. **`Changeset Gate Hook`（可信写入前门禁插槽）**：
   - 内核允许为不同 `namespace` 挂载 `0..N` 个门禁插件；
   - **软件研发 / 科研包**挂载：确定性脚本校验（0 Token）→ 异构 `[质量边界 + 目标逐条对账] → 反过度限制` 概率校验服务（由调度器强制 3 轮熔断）；
   - **创意 / 小说 / 自由实验（`Nothing`）包**挂载：0 个校验钩子，保留 AI 创造性不确定性。
2. **`OnFault Hook`（看门狗通用异常插槽）**：
   - 内核非智能看门狗统一负责：心跳/软硬超时监测 → 自动抓拍日志尾段与催交《情况说明》→ 触发 `OnFault(FaultEvent)`；
   - 默认兜底策略：网络/网关抖动退避重试、连续死循环强杀进程树并上抛 L2 人类中断；业务包可注册专属自愈策略。

---

## 六、由范式自然推导的标准 Agent 身份与权限矩阵

权限不再拍脑袋分配，而是由 **「权限环（Ring）× Syscall 能力集 × 存储视图边界 × 知识流向」** 自动唯一确定：

| 身份类型（示例 `slug`） | 权限环 | 允许 Syscall（MCP/CLI） | 存储视图与 OS 组 | 知识流向 |
| :--- | :--- | :--- | :--- | :--- |
| **管理/统筹进程**（如 `office-secretary` / 测试 `test-secretary-ro`） | Ring 0 代理（无物理写权） | 读全局状态、发任务书、派发调度、查审计、触发验收、**禁直接改业务代码** | `OfficeMirror` 只读；无 `workspaces/` 写权限 | `bidirectional` |
| **受控执行进程**（如 `dev-<project>` / 测试 `test-dev-sandbox`） | Ring 3 | 仅限提交 `Changeset`、读授权文档、上报心跳与《情况说明》 | 仅绑定 `office-exec-<project>` 与投影 `View`（`read/write` 明确隔离） | `ingress_only` 或 `bidirectional` |
| **基础设施运维进程**（如 `ops-guard` / 测试 `test-ops-guard`） | Ring 1 受控特权 | `osguard`、`mirror`、`netsync`、备份热更（受保护基线白名单约束） | `office-super` 运维组（显式受控目录） | `bidirectional` |
| **自由实验进程**（如 `nothing-lab` / 测试 `test-nothing-free`） | Ring 3 自由沙箱 | 仅限 `nothing/` 自由读写与只读查询，**禁入正式可信链与发版** | `OfficeOS/nothing/`（`office-exec-nothing`） | `isolated` 或 `ingress_only` |

---

## 七、OfficeOS 标准根目录规范（`AIOS-FHS v1`）与 AI-Native App 标准模型

### 1. `AIOS-FHS v1` 极简 7 个一级目录（Windows `G:\OfficeOS\` / Linux `/srv/office-os/`）

| 一级目录 | 类比 Linux | 职责与核心内容 | 默认权限与复用策略 |
| :--- | :--- | :--- | :--- |
| **`/bin`** | `/usr/bin` | 核心二进制（`office`、`office-node`、`office-server`、`office-installer`）、大厂运行器垫片与 `/bin/plugins/` 驱动 | `daemon`/`super` 写；全 Agent 只读执行 |
| **`/etc`** | `/etc` | 声明式配置（节点、模型规格路由、托管 MCP 网关 `/etc/plugins/`、OSGuard 清单、知识流向表） | 管理员/`daemon` 写；普通 Agent 只读（不落明文密钥） |
| **`/sys`** | `/proc` + `/mnt/ro` | 云端管理真源只读镜像（任务书、规范、共享技能单源 `/sys/skills/`，取代独立 `OfficeMirror`） | 仅 `daemon` 单向覆盖写；全员只读（修改必走 MCP） |
| **`/kb`** | *(AIOS 独有)* | 标准知识库与记忆资产层（`global/` 共享偏好经验 + `ns/<app>/` 应用空间 + FTS5/可选向量索引） | 仅经 Knowledge Bus SPI 读写，受四档流向控权 |
| **`/work`** | `/home` + `/srv` | 受控工作空间（`projects/<项目>/`、`views/<视图ID>/`、`nothing/` 自由实验区） | 按项目组 + AWBS View 契约隔离；`nothing/` 全开放 |
| **`/var`** | `/var` | 运行态数据库、待验收 `changesets/`、审计账本、日志与《情况说明》 | 仅 `daemon` 读写；定时轮转归档控膨胀 |
| **`/tmp`** | `/tmp` | 一次性临时缓存与大构建中间产物 | 按任务隔离；任务结束或 24h 自动清零 |

> **共用 MCP 与技能零冗余原则**：共用 MCP（如 Cloudflare、邮箱、知识库）只在 V5 托管 MCP 网关配 1 次，全部外部运行器（Codex/豆包/Claude Code/OpenCode）只连这 1 个统一入口；共享技能 `SKILL.md` 单源存于 `/sys/skills/` 全运行器直读，不新开 `/plugins` 一级目录。

### 2. AI-Native Software（AI 原生应用）标准定义

在 AIOS 之上，每一个业务域或工具不再是散乱脚本，而是一个标准的 **AI-Native App**：

> **AI-Native App ＝ 认知逻辑（`AGENTS.md` + `SKILL.md`） ＋ 专属确定性机械底座（定制 CLI / MCP 工具） ＋ 独立工作区（`/work/projects/<app>/`） ＋ 知识空间与流向策略（`/kb/ns/<app>/`） ＋ 人机交互入口（对应秘书或轻 UI）**

- **系统自带核心 AI 应用 · 秘书处**：本质上是 AIOS 的**人机操控界面与调度 Shell**（每个业务应用对应一个专属秘书入口，管任务书、调度、验收与汇报，绝不代替执行底座直接改业务代码）。

---

## 八、待多路静态仿真重点验证的 5 大命题

1. **仿真 1（并发交叠写与双层存储）**：两路 Agent 交叠改同一核心模块时，`View` + `Changeset` + `stale_base` 仲裁与现役 V5 `dispatcher`/`osguard` 对接是否存在死锁、性能瓶颈或边界漏洞？
2. **仿真 2（标准知识库与四档流向）**：四档流向在跨应用召回、代谢回流、回滚防污染场景下是否存在越权泄露或代谢死循环？
3. **仿真 3（跨机控制与异常自愈）**：2060 Windows + 4060 Linux 接入云端 V5，模拟运行器断连、死循环、秘书越权热修与 `OnFault` 自愈链路是否完整闭环？
4. **仿真 4（反过度复杂与 V5 平滑升级）**：逐项挑刺本设计稿，砍掉任何过度工程化、莫名其妙限制或导致推倒重来的冗余设计，确保以最小增量把现役 V5 升级为 AIOS。
5. **仿真 5（全量 `G:\MyPrograms` 真实资产装填仿真）**：将 `G:\MyPrograms\` 下全部真实项目、工具、资料与硬件工程逐一映射进 `AIOS-FHS v1`（7 目录）与 `AI-Native App` 模型，验证是否 100% 装得下、是否暴露边缘特例或目录缺口。
