---
name: multi-agent-execution-and-pr
description: AGI飞轮③四肢｜多通道并发督办与PR交付：写正式任务书、顺着实际工作读架构与多人分工、调动GPT/豆包CLI(DeepSeek 0.01倍率)/OpenCode Go并发派活、WMI零弹窗脱壳、确定性验收打回返工或走GitHub特性分支PR合入时必须激活。合并原supervise-codex-execution与secretary-architecture-and-coordination。
---

# 多通道并发督办与 PR 交付（AGI 飞轮 ③ · 四肢）

工厂生产、研发及向用户交付的维护须先签商业级生产合同，明确甲乙方、硬截止时间、全部输入与交付物、正式上线位置、独立验芯、拒收和逾期加急追缴。进度不得冒充正式交付，排除默示验收。仅内部管理与个人协作使用任务。

- [一、核心铁律（定死不可改变，违反即一票否决）](references/HT16-1.md)
## 二、顺着实际工作读架构与多人分工铁律（合并自原架构协同规范）
在拆解复杂任务与多人协作前，**必须**完成以下四步（选型表与实操案例见 [references/选型与案例.md](references/选型与案例.md)）：
1. **找到起点和结果**：必须写清谁要做哪项操作、操作对象、实际输入、预期结果，以及靠哪个页面、文件或回执确认。
2. **找到组件和接口**：必须沿工作链核对岗位、软件或工具、输入和输出、相邻岗位的交接；每项只写与本轮有关的关系，注明原件、工作区或运行环境。
3. **核对三类依据**：工具能力从实际会话的工具入口、动作和结果核对；专业方法从适用 `SKILL.md` 正文与依赖获取；项目要求从实际项目或工程仓生效的指令、确认任务及授权获取。**工具能调用、技能可发现、项目允许和动作已完成必须分别据实记录**。
4. **把发现写成动作与多人分工**：必须明确需要核对的对象、维护规则或接口的人、要交回的证据及缺口影响；多人协作时必须写清谁推进与汇总、谁决定、谁执行、谁提供必需输入。**专业方案和实现由专业岗位决定；术语说明绝不能用来充当执行结果。**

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

- [四、生产合同（替代松散需求书）与内部任务“六厚三薄”及确定性验芯（严禁缩水与进度冒充交付）](references/HT16-4.md)
## 五、GitHub 特性分支 PR 合入与收口迭代（强制执行）
1. **PR 交付铁律**：所有面向产品代码仓（如 `V5 超级软件`、`AutoPCB`）的开发迭代**严禁**直推 `main`，**必须**走特性分支 + PR 通道：
   ```powershell
   git checkout -b feat/<模块>-<日期>
   git push -u origin feat/<模块>-<日期>
   gh pr create --base main --title "<人话标题>" --body "<改动清单 + 真机实测回执>"
   ```
   合并前**必须**由独立对抗线程完成只读 Review 并附实测证据；大体积仓库（`.git > 30 MB`）推送前**必须**严守零代理大流量红线。
2. **收口清理与长期迭代约定**：
   - 确认测试/一次性临时线程**必须**及时 `codex_board.py archive <thread_id>`，保持 Codex Desktop 侧边栏清爽；
   - **必须**检查本轮暴露的流程或技能短板，对照四门质检补实对应 `SKILL.md`；
   - **必须**把新发现的模型偷懒模式、有效反制提示词、沙箱/编码边界与耗时优化经验增补到 [references/pitfalls.md](references/pitfalls.md)，写入各岗 `岗位经验.md`，并回流首尔共用知识库：
     ```powershell
     python -X utf8 G:\MyPrograms\办公体系\资源管理局\知识库\knowledge.py feedback 经验 "<岗位名>" "<实证结论>"
     ```
