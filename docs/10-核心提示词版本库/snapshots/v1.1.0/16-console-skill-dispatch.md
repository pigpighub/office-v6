---
name: os-dispatch-and-verify
description: OfficeOS 总控制台专属技能②｜分工分包与独立第三方验芯：规范后台异构派工（WMI Codex / 4060 v0.8.0 工厂局部续跑 / 网络 MCP）与独立验芯收货，严禁调用 Antigravity 内置子智能体烧 Gemini 额度。
---

# 后台分工分包与独立第三方验芯（`os-dispatch-and-verify`）

## 硬红线（一票否决）
1. **禁用 Antigravity 内置子智能体**：严禁调用 `invoke_subagent` 执行研发、排障或验芯任务，把 Gemini 额度留给总控决策。
2. **严禁凭外壳收货**：禁止仅凭退出码 `0`、`/healthz 200` 或承建方自述收货；必须经独立于承建方之外的第三方质检出《验芯收货报告》。
3. **禁止整厂推倒重来**：工厂单子单失败时必须优先局部续跑（`--resume-run` + `--patch-suborder`），DeepSeek 严守瘦包切小（禁发巨包）。

## 三条合法后台派工通道

### 通道 A · 本机 WMI 零弹窗 Codex 看板（重要底座/架构/中煤等）
- 先落盘正式任务书，将短提示写入 `--prompt-file`，再用 WMI `Win32_Process.Create` + `pythonw.exe` 调用 `codex_board.py`（自带 `CREATE_NO_WINDOW`）：
```powershell
$pyw = (Get-Command pythonw.exe).Source
$board = 'G:\MyPrograms\办公体系\生产研发现场\研发类\办公体系\工程\工具\codex_board.py'
$w = "import subprocess, sys; f=open(r'<LOG>','ab'); r=subprocess.run([sys.executable.replace('pythonw.exe','python.exe'), r'$board', 'spawn', '--cwd', r'<CWD>', '--section', '<分区>', '--title', '<标题>', '--model', 'gpt-6.2-sol', '--effort', 'medium', '--sandbox', 'danger-full-access', '--prompt-file', r'<PROMPT_FILE>'], stdout=f, stderr=subprocess.STDOUT, creationflags=0x08000000); f.write(f'\nEXIT={r.returncode}\n'.encode()); f.close()"
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = "`"$pyw`" -X utf8 -c `"$w`"" }
```
- 派完 3 秒后必须实查 PID 存活与日志文件已创建。

### 通道 B · 4060 母厂 `v0.8.0`（提示词外置热修 + 子单级局部续跑）
- 新单直跑（自动热读 `/srv/office-os/etc/factory-prompts/`）：
  `/srv/office/workspaces/agi-factory/bin/v0.8.0/debugkit factory-produce --spec <SPEC> --out <NEW_DIR> --state /srv/office/workspaces/agi-factory/fleet-v07/state --key /srv/office/workspaces/agi-factory/keys/factory.key --builder deepseek --reviewer deepseek --doubao-max-conc 2 --host-conc-slots 6`
- 单子单失败局部续跑（保留已过审子单，仅修失败子单）：
  追加 `--resume-run <RUN_ID> --patch-suborder <SUB_ID>=<PATCH_FILE>`。

### 通道 C · 网络 `office-os` MCP 远程派工
- 通过 `https://www.cnalzsy.top/admin/mcp` 调 `dev_fleet_status`、`app_list`、`dispatch_submit`；若遇旧会话 `session not found`，记录并优先走通道 A/B 不中断推进。

## 独立第三方验芯收货流程
1. 承建方交卷后，另起独立只读验证线程（不同会话/异构模型，严禁复用承建线程），核验四项硬事实并落盘《验芯收货报告》：
   - 核心业务真实实现与体量（排除脚手架充数）；
   - 真实 AI 模型或真实业务引擎调用链证据（查出假逻辑/假 CRUD 直接判 `退货整改`）；
   - 非伪造的端到端真实产出原样样本；
   - 明确裁决：`准予收货` 或 `退货整改`。
2. 涉及系统规则或治理边界变更时，通知外部总参谋走 `v10_strategy_judge.py` 判决与版本归档。
