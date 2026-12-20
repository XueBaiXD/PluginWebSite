# [开源]BaiReplay v2.0.1

BaiReplay 采用 MIT 许可证公开源码，取消 ProGuard 混淆和文件名随机后缀。源码 ZIP 与 v2.0.1 标签对应。

- 兼容目标为 Spigot / Paper 1.8–26.x。插件使用 Java 8 字节码，Paper 26.1 起需 Java 25。
- 适配不同版本的玩家列表、NPC、装备、皮肤层、方块和进度提示。
- 修复观看权限漏检、大厅无法浏览、跨服高光跳转异常及长局录制超限问题。
- 保留原 API 和 v6 回放格式。升级前请备份配置、地图和数据库，同步更新各端，播放端使用与服务端匹配的 PacketEvents。
- 已通过离线测试和静态 API 检查，尚未逐版本实机验证。

下载文件　BaiReplay-2.0.1.jar

SHA-256　4ea0ef228559dfbeb38f5e651d5e7c98952490cef816bf12e949f27226d54b99

---

# BaiReplay v1.0.1

升级回放格式，补齐装备、动作和聊天回放。修正跨服转发和跳转时的方块回滚。

- 适用平台　Paper 1.20.1–1.21.x
- 下载文件　BaiReplay-1.0.1-e1Bn9p.jar
- SHA-256　237136a6d6af219d49d4490853879408a3d89da7f8c4ad163bbcfd5a0a99c852
