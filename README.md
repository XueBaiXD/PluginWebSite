# 雪白的插件小屋

XueBaiXD 的 Minecraft 插件分享站。Vercel 从本仓库 main 分支部署。首页、插件说明和备用下载均为静态资源，下载统计由 `api/downloads.js` 提供。无需安装前端依赖、数据库或构建框架。界面配色、收藏和浏览方式仅保存在访客本机。

## 添加或更新插件

1. 在 `data/plugins.json` 中新增或更新一个对象。id 必须唯一且稳定，旧链接 `plugin.html?id=插件ID` 继续有效。
2. 填写 name、description、version、author、platform、icon 和 tags。每款插件只选一个功能分类，按「玩法」「管理」「优化」「辅助」「美化」排列，例如 `["玩法"]`。screenshots 使用图片路径数组，没有截图时填空数组。按网站上架时间更新 updated，使用带时区的 ISO 日期时间，例如 `2026-12-20T09:48:38+08:00`。
3. 将面向使用者的说明放进 readmes，把该版本更新记录放在 changelogs 对应文档最前面。一级标题下写明当前 JAR 的完整文件名与 SHA-256。将核验后的最终 JAR 放进 downloads。readme、changelog 和 download 都使用网站根目录下的相对路径，区分大小写。新版使用新文件名，禁止覆盖已有 Release 附件。
4. 私有插件的 source 留空，不在网站提交源码、私有仓库地址、凭据或内部配置。获准开源的插件显示名加一次 `[开源]`，source 指向对应公开版本的 GitHub 标签 ZIP，保留作者与许可证。
5. 使用已有 Node.js 22 或更高版本在网站根目录执行 `node scripts/release.cjs` 和 `node --test scripts/downloads.test.cjs`，检查文件和下载统计逻辑。检查搜索与筛选、详情、主备下载和校验值，再提交网站相关文件到 main。未安装 Node.js 时也可通过 Actions 查看检查结果。

## 下载与统计

- `.github/workflows/downloads.yml` 在 main 推送后校验站内 JAR，再为本公开仓库的 `plugin-files` Release 追加新附件。只上传目录中列出的 JAR。已有附件必须匹配名称、大小和 SHA-256。旧版本保留，不覆盖。无须在 Vercel 注入访问令牌。
- Vercel 函数读取 GitHub 公开 Release 的附件数据，只有文件名和 SHA-256 都匹配的版本才显示主下载及其 download_count。统计表示该版本 GitHub 附件的累计下载请求数，不代表独立用户或安装量，不包含站内备用下载、源码 ZIP 和此前的站内下载。函数和 CDN 均有缓存，数字会延迟几分钟。
- 详情页保留「站内备用下载」。镜像未就绪、接口失败或 GitHub 限流且无可用缓存时自动使用站内 JAR 并隐藏数字。静态环境下不依赖函数也能使用网站。
- 工作流失败时先核对 Actions 日志、目录、文件名和 SHA-256。修复后重新运行工作流即可，已验证的附件将跳过。Vercel 项目使用仓库根目录部署，保留 `api` 路由和 `vercel.json`。核对生产部署提交和 `/api/downloads` 返回结果。

## 站点管理

打开网站页脚的「站点管理」或 `/admin.html`。仅供 GitHub 账号 XueBaiXD 使用。

1. 通过页面上的 GitHub 链接创建短期细粒度访问令牌，仓库只选 PluginWebSite，Contents 权限选 Read and write。仅在已核对域名的本人设备使用。不要把令牌发到聊天、写入代码或提交到仓库。
2. 令牌只保存在当前页面的内存。浏览器直接请求 GitHub API 校验账号和仓库权限。可以编辑插件简介、分类、平台、使用说明，以及新增或编辑公告和网站更新记录。插件版本和下载仍按原发布流程维护。
3. 检查内容，点击「提交并部署」并确认文件范围。文档与索引以一个提交写入 main。远端变化时停止提交，请复制草稿后重新连接。成功提交、离开页面或点击「断开连接」会清除会话。无需其他服务端配置。完成后可在 GitHub 撤销令牌。

公告放在 announcements，按数字前缀命名 Markdown 文件，并将文件名加入 data/announcements.json。无公告时保留空数组。站点更新记录由 site-changelogs 和 data/site-changelogs.json 独立维护，团队信息存放在 data/team.json。Markdown 使用本地 Marked 和 Highlight.js 渲染，许可证随 vendor 目录保留。
