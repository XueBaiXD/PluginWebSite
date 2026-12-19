# 雪白的插件小屋

网站直接读取静态 JSON 和 Markdown。默认分支为 main，推送后由 Vercel 部署。

## 添加或更新插件

1. 在 data/plugins.json 中新增或更新一个对象。id 必须唯一，更新版本时保持不变，详情页使用 plugin.html?id=插件ID。
2. 填写 name、description、version、author、platform、icon 和 tags。每款插件只选一个功能分类，tags 可填的分类依次为「玩法」「管理」「优化」「辅助」「美化」，例如 ["玩法"]。screenshots 使用图片路径数组，没有截图时填空数组。
3. 把面向玩家的说明放进 readmes，把该版本的变化和 SHA-256 放进 changelogs。将核验后的最终 JAR 放进 downloads。readme、changelog 和 download 都使用相对网站根目录的路径，文件名大小写必须一致。
4. 私有项目的 source 留空。公开网站仅收录获准分发的成品和说明，勿提交源码、内部配置、凭据或私有下载链接。
5. 检查主页搜索和筛选、插件详情、下载包及其校验值。确认提交的文件清单后推送 main，并核对生产部署的提交。

## 公告和站点信息

公告内容放在 announcements，按数字前缀命名 Markdown 文件，并将文件名加入 data/announcements.json。无公告时保留空数组。站点更新记录由 site-changelogs 和 data/site-changelogs.json 独立维护，团队信息存放在 data/team.json。
