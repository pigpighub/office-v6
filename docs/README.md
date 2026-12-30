# OfficeOS 文档总览与合作者快速复现指南

[开发站 · OfficeOS SDK 与 AIP Boot 开发者手册 v1.0](11-开发者手册/00-README-开发站总览.md)

欢迎查阅 **OfficeOS** 完整公开文档库。本目录收录了 OfficeOS 从顶层 AGI 总体战略、四层系统架构、AIOS-FHS v1 单根规范、产品设计书、系统三书、交互架构画板，到多 Agent 秘书处治理工作手册的全部一手材料。

---

## 一、推荐阅读顺序（合作者 10 分钟上手）

1. **核心实战全书（从 0 到 1 读懂整套体系）**：[01-OfficeOS与AGI工厂设计实战全书v1.md](01-OfficeOS与AGI工厂设计实战全书v1.md)
2. **总体战略总纲（政治 × 经济 × 技术 × 审美）**：[02-办公体系AGI总体战略全书-V10.md](02-办公体系AGI总体战略全书-V10.md)
3. **交互式全景架构画板**：下载后直接用浏览器打开 [08-架构讨论交互画板/index.html](08-架构讨论交互画板/index.html)（含 V1–V10 总体战略演进、V1–V19 AIP 定义、OfficeOS 底座、AGI 工厂、SDK 派生全景图）
4. **OfficeOS 内核与管理执行分离架构**：
   - [03-OfficeOS-AIOS内核与标准知识资产架构设计.md](03-OfficeOS-AIOS内核与标准知识资产架构设计.md)
   - [04-OfficeOS管理与执行绝对分离总体架构书.md](04-OfficeOS管理与执行绝对分离总体架构书.md)
5. **产品文档与系统工作手册**：
   - [05-分布式Agent平台产品化总架构设计.md](05-分布式Agent平台产品化总架构设计.md)
   - [06-AIP招标级生产需求书标准范本.md](06-AIP招标级生产需求书标准范本.md)
   - [07-产品与系统工作手册/系统三书/](07-产品与系统工作手册/系统三书/)（系统架构书、施工说明书、使用说明书、标准 Linux/CUDA 开发机建机规范）
   - [07-产品与系统工作手册/产品书/](07-产品与系统工作手册/产品书/)
   - [v6-operations-and-benchmark.md](v6-operations-and-benchmark.md)（OfficeOS v6 运维与并发压测手册）
6. **多 Agent 治理与六棵常青树工作手册**：[09-秘书处治理与六棵常青树手册/](09-秘书处治理与六棵常青树手册/)（含 `AGENTS.md` 共同指令、共同经验与全部 6 棵常青树技能原件）

---

## 二、5 分钟从零本地复现 OfficeOS v6

OfficeOS v6 采用纯 Go 零外部依赖设计，任意 Linux / Windows / macOS 机器装好 Go 即可直接编译启动：

```bash
# 1. 克隆本仓库
git clone https://github.com/pigpighub/office-v6.git
cd office-v6

# 2. 运行全量单元测试
go test ./...

# 3. 编译 OfficeOS v6 单二进制
CGO_ENABLED=0 go build -o office-v6 ./cmd/office-v6

# 4. 运行内置自检（验证单根七目录、配置与运行环境）
./office-v6 doctor
```

更多服务启动、节点联邦、平滑割接与灾备恢复命令，请直接查阅仓库根目录 [README.md](../README.md) 与 [v6-operations-and-benchmark.md](v6-operations-and-benchmark.md)。

---

## 三、关联协作仓库

- **OfficeOS v6 主底座（本仓库）**：`https://github.com/pigpighub/office-v6`
- **AGI 工厂与 DebugKit 运行时**：`pigpighub/debugkit`
- **通用系统接口契约（`office-contract`）**：`pigpighub/office-contract`
