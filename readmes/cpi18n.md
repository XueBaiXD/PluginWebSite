# [开源]cpi18n

同一台服务器上，玩家可以分别选择英语、简体中文或繁体中文。安装兼容的 PacketEvents 后，可按每位玩家的语言翻译菜单、物品说明、计分板、TAB 页眉页脚和 BossBar，并尽量保留玩家名、命令和占位符。

## 玩家怎么用

- 输入 `/lang` 或 `/language` 打开语言菜单，点击对应语言即可切换。
- 也可以直接输入 `/lang zh_cn`、`/lang zh_tw` 或 `/lang en_us`。默认允许玩家使用，权限是 `cpi18n.use`。
- 输入 `/lang reset` 清除手选记录并恢复自动识别；无法识别时使用服务器默认语言。该命令不会解除管理员锁定。

## 服主安装

1. 兼容目标为 Bukkit、Spigot、Paper 1.8–26.x，并非每个小版本都经过实服验证。插件使用 Java 8 字节码，Java 运行环境应符合服务端要求。
2. 停服并备份原插件。移出旧版 JAR，把 `cpi18n-1.5.4.jar` 放入 `plugins/`，保留原有的 `plugins/cpi18n/` 数据目录。页面的「源码」是开发用 ZIP，不要放入插件目录。
3. 只需要语言选择时不需要其他插件。要翻译其他插件发给玩家的界面，请自行安装兼容的 **PacketEvents**；需要占位符时另装 **PlaceholderAPI**。不需要 ProtocolLib，插件不会自动下载依赖。
4. 默认 `hybrid` 模式可能把未命中的文本发往远程翻译服务。如需完全离线，首次开服前在 `plugins/cpi18n/config.yml` 中将 `translation` 下的 `provider` 设为 `dictionary`，或先从源码包取出默认配置再修改。
5. 新服默认使用 `storage.type: file`，手选记录保存在 `player-locales/`。旧配置保留 `memory` 或 `mysql`；从内存改为文件后需要重新选择，切换存储不会迁移记录。

## 自定义翻译

- 在 `plugins/cpi18n/dictionary/terms.custom.yml` 的 `entries` 下维护术语，保存后执行 `/cpi18n reload`。用 `/cpi18n terms check <词条>` 核对实际生效的译文。
- 用 `/cpi18n trace zh_cn <英文原文>` 查看命中来源和跳过原因，或打开 `/cpi18n admin` 查看管理面板。管理操作需要对应权限。
- 可直接用 `/cpi18n terms add Crystal Mine => 水晶矿区` 添加多词术语，或用 `/cpi18n terms export` 导出自定义词条。
- `/cpi18n doctor` 检查依赖、配置和翻译状态，`/cpi18n stats` 查看各场景首屏命中情况。首次遇到未缓存内容仍可能显示原文；`/cpi18n benchmark` 只测本地预览，不代表网络延迟。

原作者 **SmallGodGold(Xiaol789zxc)**，维护 **XueBaiXD**。插件代码采用 [MIT 许可证](https://github.com/XueBaiXD/cpi18n/blob/v1.5.4/LICENSE)，第三方组件沿用各自许可。详见[项目说明](https://github.com/XueBaiXD/cpi18n/tree/v1.5.4)及[完整更新记录](https://github.com/XueBaiXD/cpi18n/blob/v1.5.4/UPDATELOG.md)。
