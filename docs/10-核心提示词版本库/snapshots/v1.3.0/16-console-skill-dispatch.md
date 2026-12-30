---
name: os-dispatch-and-verify
description: OfficeOS 总控制台 AIP 技能②｜自动发包与独立第三方质检：规范工作包自动切片与发包前体检、三通道后台零弹窗自动派工与局部续跑，以及独立第三方质检后端的完整核验与退回返工闭环。
---

# 自动发包与独立第三方质检（`os-dispatch-and-verify`）

## 硬红线（一票否决）
1. **禁用 Antigravity 内置子智能体**：严禁调用 `invoke_subagent` 干研发、排障或质检活，把前台 Gemini 额度留给总控编排。
2. **发包前必做工单体检**：没有明确验收标准、没有保护基线、或体量过大超出单包承载的工单，一律先切片补齐再发包；DeepSeek 通道严禁发巨型大包。
3. **质检与承建严格隔离**：严禁让承建线程自检自批，严禁仅凭退出码 `0` 或健康检查通过验收；必须经独立第三方质检出《第三方质检报告》。
4. **超时判厂、以改厂代盲试**：每个发包工单必须写明合理交付时限（SLA）。单次偶发失败先做子单局部续跑（`--resume-run` + `--patch-suborder`）；一旦**正常需求超时交不出合格品，或连续 2 次返工仍不过质检，直接判定工厂自身有问题**——严禁继续重跑业务单空烧额度，立即转派「工厂迭代修复工作包」升级工厂本身。

---

## 一、自动发包流程（Auto-Dispatcher）

### 1. 发包前五项必检（反脆弱工单门槛）
落盘任何工作包任务书前，必须具备以下五要素（缺一不可）：
1. **明确目标与边界**：本次只改哪些模块/文件，明确禁止触碰的现役生产基线；
2. **可核验交付清单**：交付产物路径、必须跑通的真实入口或真实接口；
3. **合理交付时限（SLA）**：写明预期耗时与超时判定阈值（超时即触发根因定位与工厂缺陷判定，禁止无限干等）；
4. **单包粒度控制**：大任务拆分为多个独立子工作包（单包聚焦单一职责，避免跨多模块巨包导致反复失败）；
5. **承建通道匹配**：核心底座/架构/工厂本体迭代走通道 A（GPT/Codex），标准 AIP 业务生产走通道 B（4060 工厂 `v0.8.0`），远程集群/注册走通道 C（网络 MCP）。

### 2. 三条合法后台发包通道

#### 通道 A · 本机 WMI 无弹窗 Codex 看板
先写正式任务书与短提示文件 `--prompt-file`，再用 WMI `Win32_Process.Create` + `pythonw.exe` 调用 `codex_board.py`：
```powershell
$pyw = (Get-Command pythonw.exe).Source
$board = 'G:\MyPrograms\办公体系\生产研发现场\研发类\办公体系\工程\工具\codex_board.py'
$w = "import subprocess, sys; f=open(r'<LOG>','ab'); r=subprocess.run([sys.executable.replace('pythonw.exe','python.exe'), r'$board', 'spawn', '--cwd', r'<CWD>', '--section', '<分区>', '--title', '<标题>', '--model', 'gpt-6.2-sol', '--effort', 'medium', '--sandbox', 'danger-full-access', '--prompt-file', r'<PROMPT_FILE>'], stdout=f, stderr=subprocess.STDOUT, creationflags=0x08000000); f.write(f'\nEXIT={r.returncode}\n'.encode()); f.close()"
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = "`"$pyw`" -X utf8 -c `"$w`"" }
```
发包 3 秒后必须核查 PID 存活与日志文件已落盘，并登记至总账。

#### 通道 B · 4060 生产工厂 `v0.8.0`（外置热修提示词 + 子单局部续跑）
- 新单生产（自动热读 `/srv/office-os/etc/factory-prompts/`）：
  `/srv/office/workspaces/agi-factory/bin/v0.8.0/debugkit factory-produce --spec <SPEC> --out <NEW_DIR> --state /srv/office/workspaces/agi-factory/fleet-v07/state --key /srv/office/workspaces/agi-factory/keys/factory.key --builder deepseek --reviewer deepseek --doubao-max-conc 2 --host-conc-slots 6`
- 子模块失败局部续跑（保留已通过子模块，只重做失败子模块）：
  追加 `--resume-run <RUN_ID> --patch-suborder <SUB_ID>=<PATCH_FILE>`。

#### 通道 C · 网络 `office-os` MCP 远程调度
通过 `https://www.cnalzsy.top/admin/mcp` 调用 `dev_fleet_status`、`app_list`、`dispatch_submit`；若遇旧会话断开，记账并无缝切通道 A/B 保障主线不断。

---

## 二、独立第三方质检后端（Third-Party QA Backend）

承建方交付后，立即另起**完全独立的只读质检通道**（禁止复用承建会话，优先异构模型），逐项核查并落盘《第三方质检报告》：

1. **核心业务真实度**：检查实际业务源码实现与合理体量，排除仅有外壳、脚手架或空页面充数；
2. **真实引擎与调用链**：核查真实 AI 模型调用、数据库/业务引擎逻辑证据，凡发现写死 `if/else` 模板冒充 AI、本地假 CRUD 冒充业务系统者，一票否决；
3. **端到端真实样本**：调取真实运行输出原样样本（严禁接受测试脚本硬塞的假数据）；
4. **二值质检裁决**：
   - **`通过`**：满足工作包交付清单与质量底线 → 总控标记`已验收`，执行合干/上线并自动补发下一工作包；
   - **`退回返工`**：列出逐条具体缺陷与定位文件 → 直接触发局部返工或子单断点续跑；同一工作包连续 2 次退回则自动停损，提报外部总参谋排查根因。
