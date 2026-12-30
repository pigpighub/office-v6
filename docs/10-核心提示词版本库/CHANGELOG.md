# 办公厅秘书核心提示词版本变更日志（CHANGELOG）

## v1.0.0 · 2026-12-30T18:20:45.054353+08:00

- **变更说明**：建立办公厅秘书全部13份核心提示词 v1.0.0 不可变基线（含三级AGENTS、六棵常青树、办公厅专属两技能与OfficeOS单根office-hall双定义）
- **纳管文件数**：13 份（本次变动 13 份）
- **不可变快照**：`snapshots/v1.0.0/`

| ID | 名称 | 字节 | SHA-256（前 12 位） |
| --- | --- | ---: | --- |
| `01-global-agents` | 办公体系共同指令 | 10520 | `1dfe33f34a81` |
| `02-secretariat-agents` | 秘书处共同指令 | 15012 | `480c4e0526fc` |
| `03-office-hall-agents` | 办公厅秘书本岗指令 | 5511 | `9594d4512a22` |
| `04-skill-research` | 常青树① research | 4713 | `3bbb6d7c9d45` |
| `05-skill-decision` | 常青树② secretary-decision-and-delivery | 9951 | `7a9e5187b9fe` |
| `06-skill-exec-pr` | 常青树③ multi-agent-execution-and-pr | 18157 | `c20c58d2be6f` |
| `07-skill-product` | 常青树④ product-iteration-and-release | 4008 | `9c931163e685` |
| `08-skill-observe` | 常青树⑤ observe-and-evolve | 4405 | `44b858980181` |
| `09-skill-hygiene` | 常青树⑥ workspace-and-context-hygiene | 4251 | `fa791f4ec742` |
| `10-skill-contract` | 办公厅专属·商业级生产合同起草 | 7283 | `1231a4dd7974` |
| `11-skill-infra-ops` | 办公厅专属·基础设施运维红线 | 4356 | `b48351be4c67` |
| `12-os-office-hall-agents` | OfficeOS 单根·办公厅母机 AGENTS | 2657 | `0d698421ebe7` |
| `13-os-office-hall-skill` | OfficeOS 单根·办公厅母机 SKILL | 6556 | `139bd6f3d636` |

## v1.1.0 · 2026-12-30T18:32:36.524872+08:00

- **变更说明**：新增 OfficeOS 总控制台（行政代理执行岗）专属工位 AGENTS.md（3KB）与三棵专属技能（巡检/后台分包验芯/压缩后零失忆自恢复）
- **纳管文件数**：17 份（本次变动 13 份）
- **不可变快照**：`snapshots/v1.1.0/`

| ID | 名称 | 字节 | SHA-256（前 12 位） |
| --- | --- | ---: | --- |
| `01-global-agents` | 办公体系共同指令 | 10520 | `1dfe33f34a81` |
| `02-secretariat-agents` | 秘书处共同指令 | 7890 | `f0bc76a01a38` |
| `03-office-hall-agents` | 办公厅秘书本岗指令 | 5511 | `9594d4512a22` |
| `04-skill-research` | 常青树① research | 5024 | `ab27aa60c2c3` |
| `05-skill-decision` | 常青树② secretary-decision-and-delivery | 6831 | `0db482a8d5c0` |
| `06-skill-exec-pr` | 常青树③ multi-agent-execution-and-pr | 7797 | `fbb6851b0c4a` |
| `07-skill-product` | 常青树④ product-iteration-and-release | 4319 | `5ff16e347b0c` |
| `08-skill-observe` | 常青树⑤ observe-and-evolve | 4716 | `cd89d8ce09c2` |
| `09-skill-hygiene` | 常青树⑥ workspace-and-context-hygiene | 4562 | `88d5f1d083de` |
| `10-skill-contract` | 办公厅专属·商业级生产合同起草 | 7283 | `1231a4dd7974` |
| `11-skill-infra-ops` | 办公厅专属·基础设施运维红线 | 4356 | `b48351be4c67` |
| `12-os-office-hall-agents` | OfficeOS 单根·办公厅母机 AGENTS | 2968 | `503b5b3ae743` |
| `13-os-office-hall-skill` | OfficeOS 单根·办公厅母机 SKILL | 6867 | `c60e5e451de4` |
| `14-console-agents` | OfficeOS 总控制台专属 AGENTS | 3007 | `b50541575513` |
| `15-console-skill-tick` | 总控制台技能① os-console-tick | 2256 | `78fe20681377` |
| `16-console-skill-dispatch` | 总控制台技能② os-dispatch-and-verify | 3513 | `a88e09165671` |
| `17-console-skill-recovery` | 总控制台技能③ os-console-recovery | 2625 | `1d48593bd1d5` |

## v1.2.0 · 2026-12-30T19:06:56.173143+08:00

- **变更说明**：升级 OfficeOS 总控制台为前后端分离标准 AIP（前端行政代理执行岗 + 四大后端模块 + 独立第三方质检 + 三层自主驱动节律与大任务自动发包），全面改用正常工程术语
- **纳管文件数**：18 份（本次变动 9 份）
- **不可变快照**：`snapshots/v1.2.0/`

| ID | 名称 | 字节 | SHA-256（前 12 位） |
| --- | --- | ---: | --- |
| `01-global-agents` | 办公体系共同指令 | 10520 | `1dfe33f34a81` |
| `02-secretariat-agents` | 秘书处共同指令 | 583 | `28727b7a2e2e` |
| `03-office-hall-agents` | 办公厅秘书本岗指令 | 5511 | `9594d4512a22` |
| `04-skill-research` | 常青树① research | 1045 | `885eee9d2a3c` |
| `05-skill-decision` | 常青树② secretary-decision-and-delivery | 6831 | `0db482a8d5c0` |
| `06-skill-exec-pr` | 常青树③ multi-agent-execution-and-pr | 1004 | `7ed434ce377e` |
| `07-skill-product` | 常青树④ product-iteration-and-release | 4319 | `5ff16e347b0c` |
| `08-skill-observe` | 常青树⑤ observe-and-evolve | 4716 | `cd89d8ce09c2` |
| `09-skill-hygiene` | 常青树⑥ workspace-and-context-hygiene | 967 | `1a858d77075d` |
| `10-skill-contract` | 办公厅专属·商业级生产合同起草 | 7283 | `1231a4dd7974` |
| `11-skill-infra-ops` | 办公厅专属·基础设施运维红线 | 4356 | `b48351be4c67` |
| `12-os-office-hall-agents` | OfficeOS 单根·办公厅母机 AGENTS | 2968 | `503b5b3ae743` |
| `13-os-office-hall-skill` | OfficeOS 单根·办公厅母机 SKILL | 6867 | `c60e5e451de4` |
| `14-console-agents` | OfficeOS 总控制台专属 AGENTS | 3726 | `26f1ffbda17f` |
| `15-console-skill-tick` | 总控制台技能① os-console-tick | 3539 | `5e53abffe542` |
| `16-console-skill-dispatch` | 总控制台技能② os-dispatch-and-verify | 4859 | `058b7dab9fcf` |
| `17-console-skill-recovery` | 总控制台技能③ os-console-recovery | 2765 | `7bb56367d465` |
| `18-console-aip-arch` | OfficeOS 总控制台 AIP 架构设计 | 6855 | `96e0681e9d89` |

## v1.3.0 · 2026-12-30T19:49:27.521609+08:00

- **变更说明**：补齐「超时判厂、以改厂代盲试」自主闭环：正常需求在合理时限(SLA)内交不出合格品或连续2次质检不通过，直接判定工厂自身缺陷，停发同类业务单并自动转派工厂迭代修复包
- **纳管文件数**：18 份（本次变动 8 份）
- **不可变快照**：`snapshots/v1.3.0/`

| ID | 名称 | 字节 | SHA-256（前 12 位） |
| --- | --- | ---: | --- |
| `01-global-agents` | 办公体系共同指令 | 10520 | `1dfe33f34a81` |
| `02-secretariat-agents` | 秘书处共同指令 | 7730 | `9ffde4e12885` |
| `03-office-hall-agents` | 办公厅秘书本岗指令 | 5511 | `9594d4512a22` |
| `04-skill-research` | 常青树① research | 5893 | `65ca96b608e0` |
| `05-skill-decision` | 常青树② secretary-decision-and-delivery | 6831 | `0db482a8d5c0` |
| `06-skill-exec-pr` | 常青树③ multi-agent-execution-and-pr | 7779 | `2748effa5b51` |
| `07-skill-product` | 常青树④ product-iteration-and-release | 4319 | `5ff16e347b0c` |
| `08-skill-observe` | 常青树⑤ observe-and-evolve | 4716 | `cd89d8ce09c2` |
| `09-skill-hygiene` | 常青树⑥ workspace-and-context-hygiene | 5506 | `fdb359dd7944` |
| `10-skill-contract` | 办公厅专属·商业级生产合同起草 | 7283 | `1231a4dd7974` |
| `11-skill-infra-ops` | 办公厅专属·基础设施运维红线 | 4356 | `b48351be4c67` |
| `12-os-office-hall-agents` | OfficeOS 单根·办公厅母机 AGENTS | 2968 | `503b5b3ae743` |
| `13-os-office-hall-skill` | OfficeOS 单根·办公厅母机 SKILL | 6867 | `c60e5e451de4` |
| `14-console-agents` | OfficeOS 总控制台专属 AGENTS | 4039 | `460c50e82739` |
| `15-console-skill-tick` | 总控制台技能① os-console-tick | 4213 | `bebe6248518f` |
| `16-console-skill-dispatch` | 总控制台技能② os-dispatch-and-verify | 5292 | `61196d012a50` |
| `17-console-skill-recovery` | 总控制台技能③ os-console-recovery | 2765 | `7bb56367d465` |
| `18-console-aip-arch` | OfficeOS 总控制台 AIP 架构设计 | 7003 | `baf6bce3f497` |

