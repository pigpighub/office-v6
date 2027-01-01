# 查看内部成果

登录 OfficeOS，在[生产总站](https://www.cnalzsy.top/production/)、[管理站](https://www.cnalzsy.top/)或[站点管理](https://www.cnalzsy.top/admin)点击**流水线图谱**旁的[成果索引](https://www.cnalzsy.top/production/results/)。

点击分类或**查看全部**查看该分类的成果。按 `/` 搜索当前分类中的标题、文件名和正文。选择**全部**可跨分类搜索。按 Enter 打开第一条结果，点击其他结果可直接跳转。正文高亮显示匹配内容。搜索词只在当前页面使用。

点击**目录**选择章节，点击 **A−** 或 **A+** 调整字号。点击**查看原文**阅读完整 Markdown。字数按原文中的汉字及连续英文字母和数字串统计，包含标题。每个汉字计一字，每个连续字母数字串计一字。单章和合集分别计数。

首页按原件修改时间倒序显示 8 篇指定成果和最近两篇新题定稿。点击**查看历史归档**可查看其余材料。搜索和分类筛选仅在当前列表内生效。

## 同步成果

在存放原件的 Windows 工作站，从仓库根目录运行以下命令。

```powershell
python -X utf8 portal/results/sync.py
```

[同步程序](sync.py)从 `新生产工厂AIP` 读取 UTF-8 原件。小说收录根目录和下一级目录的章节定稿、合集和复盘。行政材料收录回归体检、各轮补充政令、反训复盘和专题实测。L4、工厂与规划材料按 `sources()` 的文件清单收录。新增章节沿用 `chapter-NN-final.md`，原件标题中的候选、建议稿等状态保持不变。

同步程序通过 `oci-sg-arm` 将正文发往新加坡。服务端校验 SHA-256，持锁校验新清单非空、编号唯一、标题和正文完整后原子替换 `/var/lib/office-v5/results/catalog.json`，读回确认并保留上一版 `previous.json`。同步后刷新页面即可查看新内容。

首次配置自动同步时，使用已配置 SSH 的 Windows 账号执行 `.\portal\results\schedule.ps1`。任务 `OfficeOS-Results-Sync` 在该账号登录期间每 10 分钟检查一次，使用 pythonw 后台运行。内容未变化时跳过传输，每 24 小时重新核对远端。查看 `.local/prod-results/sync.log` 获取状态和错误信息。

## 安装页面

1. 在 4060 使用已接入[流水线图谱](../inspector/README.md)的 office-v5 现役源码。备份 `core/web/app/dist`、`packaging/embedweb/dist` 和[安装程序](install.py)涉及的源文件。执行 `python3 portal/results/install.py <现役源码目录>`。安装程序接入管理站和生产总站导航，两个阅读器共用同一个登录校验函数。
2. 在 `core/web/app` 使用 Node 24 执行 `npm run build`，将原 `dist/assets` 中未重名的文件复制到新目录，执行 `node embed.mjs`。
3. 在现役源码根目录执行 `CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -o <输出目录>/office-server ./cmd/office-server`。按[发布说明](../inspector/README.md#构建和发布)备份、核对摘要并安装程序。成果正文与静态资源分开存放，禁止将正文和截图放入开发站、构建目录或 Git。
4. 未登录时，页面跳转至首页，状态码为 302。脚本、样式和接口 `GET /api/v1/production/results` 返回 401。登录后页面和接口返回 200。开发站对应地址返回 404。

## 恢复

执行 `Disable-ScheduledTask -TaskName OfficeOS-Results-Sync` 并等待当前同步结束。仅恢复数据时，将上一版文件以 0600 权限复制到同目录临时文件，校验后重命名为 `catalog.json`。恢复页面时，在[备份目录](../../资源占用.md)执行 `sha256sum -c SHA256SUMS`，将原程序安装到同目录临时文件，原子替换并重启 `office-v5.service`。保留现有业务数据库。原件核对完成后手动同步一次，再执行 `Enable-ScheduledTask -TaskName OfficeOS-Results-Sync`。
