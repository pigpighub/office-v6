---
name: multi-agent-execution-and-pr
description: AGI飞轮③四肢｜多通道并发督办与PR交付：写正式任务书、顺着实际工作读架构与多人分工、调动GPT/豆包CLI(DeepSeek 0.01倍率)/OpenCode Go并发派活、WMI零弹窗脱壳、确定性验收打回返工或走GitHub特性分支PR合入时必须激活。合并原supervise-codex-execution与secretary-architecture-and-coordination。
---

# 多通道并发督办与 PR 交付（AGI 飞轮 ③ · 四肢）

## 派单与督办
秘书直接接收用户需求，禁止要求用户直连 GPT。正式执行必须落入 Codex 桌面端对应分区和岗位对话。秘书编写完整任务书，按成果归属自主追办，禁止向下停工或向上推责。中途回读实物，用用户语言汇报。仅规划阶段允许发散，实现阶段禁止擅加功能。
每个执行端限一次开发、一次测试，单次派发内部修正限 2–3 轮。大任务先并行进行工程防御与需求符合性审查，逐项修复核销后由第三方删除多余限制。三轮熔断，未通过禁止合入。哪路 CI 先绿就先合入候审并立即交异构模型审查，禁止自审自收。偏离架构的污染直接清除。发布与热更交执行端云端直连，禁止秘书亲自 SSH 部署。
通过 WMI Invoke-CimMethod 创建无窗进程。Antigravity 用 CRON_TZ=Asia/Shanghai 和 agentapi send-message --as-user <当前conversation-id> 唤醒当前对话。在途每15分钟一次，收口后每小时一次，连续两次空闲改每2小时一次。
按真实输入到结果追踪组件接口，核对工具、源码和运行证据，划清写入范围、依赖及合并责任。按 references/HT16-1.md 全部禁令执行。

## 三、三通道实战命令（必须按原样执行）
1. **通道 A：GPT/Codex 看板（高推理架构、静态推演、硬核编码）**：
   - 派单前先过两道前置判断：① **是否真归本岗职责？** 非本岗任务**必须当场按责反驳**并转回对应秘书；② **是否已有现成开源方案？** 若涉新功能/工具选型，**必须先用 `research` 查成熟开源项目**，严禁手搓轮子。
   - 复用在岗线程原位 `dispatch`；确无合适人选时，**必须先建岗位 HOME `AGENTS.md`** 再用 `spawn` 挂入对应分区。并行独立任务（互不写同一文件）可同时派发多个后台进程；只读审计、架构核对与常规改写**必须优先 `medium` 推理强度**以控成本、提速度。
   ```powershell
   $board = 'G:\MyPrograms\办公体系\生产研发现场\研发类\办公体系\工程\工具\codex_board.py'
   python -X utf8 $board list --section "<组织分区>"
   python -X utf8 $board spawn --cwd "<岗位HOME>" --section "<组织分区>" --title "<岗位名｜项目>" --model gpt-6.2-sol --effort medium --sandbox workspace-write --add-dir "<交付目录>" --prompt-file "<短提示文件>"
   python -X utf8 $board dispatch --thread <thread_id> --model gpt-6.2-sol --effort medium --sandbox workspace-write --prompt-file "<短提示文件>"
   ```
   - 跨目录写项目现场**必须**传 `--add-dir <交付目录>` 配 `workspace-write`；**仅限 `exec resume` 跨目录写入且已锁定《保护基线与红线锁定卡》时**方可用 `--sandbox danger-full-access`，事后**必须**执行 `git -C <仓根> status -s -- <保护目录>` 硬核验改动边界。
2. **通道 B：豆包 CLI（DeepSeek 0.01 倍率 + 豆包 2.1 Lite 0.01 倍率大并发扫描与交叉测试）**：
   - 2060 与 4060 均已安装并共享登录态；已关闭 CC Switch，DeepSeek 仅通过豆包 CLI（或 OpenCode 内部）调用；可与 `豆包 2.1 Lite` 交叉互测对比效果；2060 调用**必须**传 `NO_PROXY=*` 且 `stdin=subprocess.DEVNULL`：
   ```powershell
   $env:NO_PROXY='*'; doubao -p "<任务提示>" --model "DeepSeek V4.1 Flash" --permission-mode bypassPermissions --output-format text --no-session-persistence
   ```
   *(4060 Linux 端参数格式为 `doubao --model person-deepseek-v4-1-flash-261017 --effort medium -p -`)*
3. **通道 C：OpenCode（仅在 OpenCode 内部直调 OpenCode Go 免费模型与 DeepSeek）**：已关闭 CC Switch，不再把 OpenCode Go 转发给 Codex（Codex 仅直连原生 GPT）。
4. **通道 D：OfficeOS 统一总控 MCP `office-os` 与第一公民 CLI（`office app` / `office kb` / `office trust`）**：
   - **唯一总控入口** `https://www.cnalzsy.top/admin/mcp`（`office-os`），覆盖文档写入、标准知识库、锁门校验、任务派发与审计，新接入客户端只配这一处；5 路 `mcp.cnalzsy.top` 业务 MCP 保持独立，主站切换与日常派发均不动它们。
   - **留痕优先走 CLI/MCP**：任务、文档、知识回流与锁门核验分别用总控 MCP 或 `office --json ...` 落账（退出码 0 成功、2 语法、3 登录/权限、4 冲突、5 可重试、1 其余失败），网页端只留低频查看与一键审批，不把高频动作押在网页表单上。
   - **新应用按 `AIOS-FHS v1` 落位**：单根七目录 `/bin /etc /sys /kb /work /var /tmp`（2060 `G:\OfficeOS`，4060 `/srv/office-os`）；`office app init <app_id> --name "<中文名>"` 生成注册清单 `/etc/apps/<app_id>.yaml` 与应用骨架，`office app inspect <app_id>` 核对齐全，`office app export-client <app_id> --client codex|claude-code|antigravity|opencode|web-mcp --server https://www.cnalzsy.top` 导出全平台漂移配置（只引用环境变量 `OFFICE_TOKEN`，不含真实令牌）；大素材按 `--mount ID=绝对路径` 只读外挂。
   - **锁门纳入验收**：`office trust verify --app <app_id>` 只有明确成功且无失败信号才返回 0，核验不通过不交付；经验按 `office kb ingest --kind experience --title "<标题>" --content "<结论>"` 回流本应用知识空间。

工厂生产、研发及向用户交付的维护须先签商业级生产合同，明确甲乙方、硬截止时间、全部输入与交付物、正式上线位置、独立验芯、拒收和逾期加急追缴。进度不得冒充正式交付，排除默示验收。仅内部管理与个人协作使用任务。
## 合同与合入
1. **六厚定死（缺一项严禁派发）**：① 完整用户原话与目标（严禁压缩失真）；② 唯一输入原件与公共底座路径；③ 接口契约（**JSON 顶层字段、CLI 参数、标准退出码 `0/1/2` 必须写死**）；④ 《保护基线与红线锁定卡》（不可破坏目录、生产与测试物理分家、**严禁把调试开关/系统调用拦截钩子/离线跑分/测试魔数写进生产二进制、严禁单文件面条代码/无意义单字母变量/硬编码业务常量与本机绝对路径/静默截断输入数据**）；⑤ 正式交付位置、法定截止时间与逾期加急条款（规定时间内全量上线且独立验芯 `PASS` 方为交付，进度绝不抵充）；⑥ 必做极致清单、禁做负向清单、2–3 轮硬封顶与一票否决拒收线。把短提示写入临时 `--prompt-file`，直接指向岗位 HOME 与合同/任务原件绝对路径（详规见 [references/task-brief-boundaries.md](references/task-brief-boundaries.md)）。
2. **三薄硬约束**：**严禁**代写内部算法与数据结构实现步骤、**严禁**堆砌大段历史废话（一律用路径指向原件）、**必须**守住管理 Token ≤ 40% 红线与单次派发 2–3 轮硬封顶。
第三方独立验芯出具报告，用户最终验收。实查非空、broken=0、清除占位符。用 git -C <仓根> status -s -- <保护目录> 核对基线。用 codex_board.py dispatch --thread <id> 原位发回路径、行号和自检要求。假报污染直删并 archive。独立分支提 PR，核对差异、CI 和合入版本，保留回退点。
