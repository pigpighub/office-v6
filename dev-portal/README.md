# 发布 AIP Boot v0.8 SDK 和开发者手册

在 `office-v6` 根目录执行以下命令。需要 Python 3.10 或更高版本、Git 和同级的 `debugkit-wt-aipboot` 仓库。

```sh
python -B -X utf8 dev-portal/build_sdk_bundle.py
```

默认输出到 `dist/sdk/`。使用 `--out` 指定其他目录。将 `aipboot-sdk-v0.8.tar.gz` 和同名 `.sha256` 文件放在同一目录，按[快速上手](../docs/11-开发者手册/04-快速上手-5分钟搭建第一个AIP.md#准备环境)核验、解压和编译。

## 核对发布内容

- `REVISION` 指定来源提交。`FILES` 按文件名列出构建输入。打包程序只读取该提交中的指定文件，不读取未提交修改。
- [独立版补丁](sdk-standalone.patch)只应用于打包目录。独立版使用内存存储和本地节点绑定，去除宿主实现及相邻模块依赖。图编译和调度所需的 Go 包位于 `runtime/`，对应的导入路径同步更新。[SDK 契约说明](sdk-contract.md)在包内保存为 `README.md`。
- 打包程序按路径排序，统一 LF 行尾、文件权限和时间戳。归档完成后重新检查文件清单、类型、路径及正文。`APPROVED_TAR` 固定经核对的未压缩 tar 数据摘要。更换源提交、补丁或契约说明时，核对文件和差异后更新该摘要。下载用的 SHA-256 校验文件对应压缩后的 tar.gz。
- 开发站的图谱和 SDK 使用不同的公开列表。政令 AIP 仅提供在线图谱。源码包仅包含 `agent-maker` 和 `factory-v2` 两个示例。

## 同步公开开发站

以下命令重新生成 SDK，保留现有三份公开自省清单，并通过 SSH 发布到新加坡开发站。

```sh
python -B -X utf8 dev-portal/sync.py --keep-pipelines
```

如需重新导出已登记示例的清单，省略 `--keep-pipelines`。同步程序在切换首页前备份原站点，输出 `backup` 路径。恢复时，将备份中的文件恢复到原目录，最后恢复 `index.html`。首次上线后如需撤回下载，另移出备份中没有的源码包和校验文件。

在[开发站](https://dev.cnalzsy.top/)顶栏和总览中分别下载两个文件，核对 SHA-256。打开[流水线图谱](https://dev.cnalzsy.top/#pipeline)，核对示例列表及工位原文。
