# README-开发站总览

OfficeOS SDK 与 AIP Boot 开发者手册 v1.3

管理站负责应用登记、版本和运行管理。生产站面向业务人员，提供任务输入、执行和结果查看。开发站面向开发者和 AI Agent，提供接口参考、装配方法和本地运行示例。

## 选择开发和测试环境

| 设备 | 系统 | 职责 |
| --- | --- | --- |
| 2060 | Windows | 体验中心与轻量调度台。查看页面、提交任务、查看运行结果。 |
| 4060 | Ubuntu | 开发中心与工厂重算力基地。执行所有 Linux 编译、测试和工厂试产任务。 |

## factory-v2 真机试产基准

4060 上的前两单实产记录如下。示例位于 `aipboot/examples/factory-v2`。入口流程先执行 `build`，再执行 `gate`。

| 订单 | 耗时 |
| --- | --- |
| `logstats` | 6 分 18 秒 |
| `mdlint` | 5 分 54 秒 |

## 选择开发入口

| 任务 | 阅读内容 | 源码入口 |
| --- | --- | --- |
| 接入平台能力或制作页面 | [OfficeOS-SDK核心契约手册](01-OfficeOS-SDK核心契约手册.md) | office-contract、office-v6-sdk、office-v6-proto、office-v6-uikit |
| 安装运行图并观察断点 | [DebugKit内核与探针开发手册](02-DebugKit内核与探针开发手册.md) | debugkit/runtime_test.go |
| 配置工位、子流程和审查 | [AIP-Boot框架开发者手册](03-AIP-Boot框架开发者手册.md) | debugkit-wt-aipboot/aipboot |
| 运行两工位示例 | [快速上手-5分钟搭建第一个AIP](04-快速上手-5分钟搭建第一个AIP.md) | aipboot/boot_test.go |

## SDK 分层架构

```text
应用        多 Agent 流水线                 Web 应用
                │                              │
框架         AIP Boot                  aipkit 及 UIKit
                │                              │
运行与服务   DebugKit 图引擎            proto 目录、网关、事件和门户
                │
宿主契约     office-contract（计算、身份、通信、知识、生命周期、存储）
```

图中按用途分层。Web 应用可在执行回调中调用流水线。开发者负责将 HTTP 请求转换为流水线输入，并将输出转换为页面数据。

## 选择本地模块

下文源码路径相对于 `G:\MyPrograms\pigpighub`。`debugkit` 和 `debugkit-wt-aipboot` 都声明了 `agi.local/debugkit`。内核示例参考前者，流水线示例使用后者。一个 Go 主模块只指定其中一个替换目录。
