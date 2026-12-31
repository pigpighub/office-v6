# 查看内部 AIP 流水线

登录 OfficeOS 后，在[管理站](https://www.cnalzsy.top/)、[站点管理](https://www.cnalzsy.top/admin)或[生产总站](https://www.cnalzsy.top/production)选择[流水线图谱](https://www.cnalzsy.top/production/inspector/)。展开**全部 AIP**，按中文名称和 ID 选择流水线。点击工位查看提示词和关联技能包。选择**原文**可查看完整文件，选择**复制原文**可复制文件内容。**全部技能包**包含当前 AIP 的所有技能包。

## 查看内部 AIP 总览

页面顶部显示已纳管的 AIP 数量、工位总数、技能包总数和最近同步时间。每个 AIP ID 统计一次，工位包含子图中的工位。同一 AIP 中多个工位引用同一技能包时，技能包只计一次。切换流水线或搜索时，总数保持不变。

最近同步时间使用北京时间。4060 每次成功核对并同步新加坡清单后，更新新加坡自省包目录下的 `.synced`。接口通过 `X-AIP-Synced-At` 返回该文件的修改时间。即使清单未变化，页面也会从 304 响应中更新时间。缺少同步记录时显示**未知**。手动注册和浏览器刷新均不更新同步记录。

## 按分类筛选 AIP

点击总览下方的**行政与L4**、**工厂与质检**、**运维与门禁**或**闭源创作**，展开对应的 AIP 卡片。标签中的数字表示该分类的 AIP 数量。点击**全部**可查看所有 AIP，包括尚未配置分类的应用。

卡片和下拉列表显示相同的 AIP。切换分类时，如果当前 AIP 不在该分类中，阅读器会选择列表中的第一个 AIP。总览始终显示全部 AIP 的统计数据。

按 `/` 可搜索全部 AIP。输入完整的 AIP 名称或 ID 时，优先显示该 AIP 的搜索结果。打开其他分类的搜索结果时，阅读器会自动切换到**全部**。导出审查清单时，文件仅包含当前打开的 AIP。

## 搜索全部 AIP

按 `/` 或点击顶部搜索框，输入工位名、技能名、文件路径或正文片段。搜索结果随输入更新，支持中文和不区分大小写的英文。使用上下方向键选择结果，按 Enter 打开对应的工位和文件，按 Esc 收起结果。原文中的匹配内容会高亮显示，页面自动滚动到第一处匹配位置。

多个工位共用同一技能包时，各工位分别显示一条结果。未关联工位的技能包可从搜索结果直接打开**全部技能包**中的对应文件。搜索使用当前登录会话已加载的自省包，随清单刷新。输入关键词时不发送搜索请求，不将索引写入浏览器存储。

## 导出当前 AIP 的审查清单

选择 AIP 或打开搜索结果后，点击顶栏的**导出审查清单 (.md)**。浏览器将当前 AIP 的清单下载为 `<AIP ID>-审查清单.md`。导出使用已加载的自省包，无需再次请求服务器。

文件包含版本、入口、清单 SHA-256、全部工位和技能包，以及流水线结构和正文索引。每份提示词和技能包均列出名称、路径、字节数和 SHA-256。点击正文链接可查看原文。多个工位共用的技能包只收录一份正文，各工位保留对应链接。搜索关键词和高亮标记不影响导出内容。

## 注册自省包

- 4060 的 `office-inspector.timer` 每 3 分钟检查一次 `/srv/office/workspaces/*/aip.yaml` 和 `/srv/office/workspaces/agi-factory-v2/*/aip.yaml`。如已在该工作区部署 debugkit 仓库，还会检查 `debugkit/aipboot/examples/<id>/aip.yaml`。同 ID 优先使用现役工作区。同步程序只读取本机目录，跳过隐藏目录和符号链接，不拉取远程分支。
- [同步程序](sync.py)运行 `aipboot-v0.8 inspect`。每次按校验和核对新加坡 `/var/lib/office-v5/aip-inspects/compiled/`，只传输有差异的文件。导出失败、现役 ID 重复或缺少 `required` 中的应用时，保留上次发布的文件。当前 12 个应用均已登记，包括**版本发布前检查**（`release-gate-aip`）和**备份包核验**（`backup-verify-aip`）。下线必需应用时同步更新 `required`。新增应用无需登记，未配置[中文名称](web/reader.js)时显示 ID。
- 已导出的单个 `aip-inspect/v1` JSON 可直接放入新加坡 `/var/lib/office-v5/aip-inspects/`。用 ubuntu 账号写入临时文件，设置权限 0600，完成后在同一目录重命名为 `<id>.json`。每个 ID 只保留一份。直接注册的文件优先于同 ID 的自动同步文件。请勿手动写入 `compiled/`。
- 阅读器打开时加载全部自省包，页面可见时每分钟检查更新。服务端校验清单、文档字节数、SHA-256 和技能引用。只有应用挂载记录、未提供标准自省包的应用仍显示在生产总站。

## 构建和发布

新加坡的 `office-v5.service` 使用 `/opt/office-v5/bin/office-server` 内嵌的管理站和生产站。v6 的 `portal.Stations` 使用 `uikit/web/station.html`，其中的链接指向同一登录入口。v6 本地站不分发自省包。

1. 在 4060 将本仓库的 `portal/inspector/` 和 `dev-portal/` 放在同一仓库根目录下。运行 `python3 portal/inspector/install.py <现役 office-v5 源码目录>`。该命令应用 [接入补丁](office-v5.patch)，复用开发站图谱、样式和 Markdown 渲染器。仅内嵌阅读器资源。
2. 在现役源码的 `core/web/app` 下使用 Node 24 执行 `npm run build`。将上版 `dist/assets` 中的哈希资源按同名不覆盖方式保留，执行 `node embed.mjs`。在现役源码根目录执行 `CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -o <输出目录>/office-server ./cmd/office-server`。
3. 在新加坡备份现役程序、服务配置、静态站点和数据库。由 4060 直传新程序，核对两端 SHA-256 和现役版本。将新程序安装到同目录临时文件后原子替换，重启 `office-v5.service`。
4. 在 4060 将 [同步程序](sync.py) 安装到 `~/.local/lib/office-inspector/`，将 [服务](office-inspector.service)和[定时器](office-inspector.timer)安装到 `~/.config/systemd/user/`。执行 `systemctl --user daemon-reload` 和 `systemctl --user enable --now office-inspector.timer`。使用 `journalctl --user -u office-inspector.service` 查看同步结果。

## 核验和恢复

匿名访问阅读器跳转到首页，访问 `GET /api/v1/production/inspects` 返回 401。登录后读取接口返回 200。携带有效的 `If-None-Match` 再次请求时，服务端先校验会话，清单未变化才返回 304。公开开发站只发布 `dev-portal/sync.py` 中明确登记的示范。

恢复时，在 4060 执行 `systemctl --user disable --now office-inspector.timer`，等待本次同步结束。按[备份位置](../../资源占用.md)将原同步脚本恢复到 `~/.local/lib/office-inspector/sync.py`。在新加坡核对当前程序与发布记录一致，执行 `sha256sum -c SHA256SUMS` 校验备份后，将备份的程序安装到同目录临时文件，原子替换并重启 `office-v5.service`。在 4060 执行 `systemctl --user enable --now office-inspector.timer`。此变更未修改数据库结构，恢复程序时保留现有业务数据。
