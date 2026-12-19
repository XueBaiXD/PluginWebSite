# ServerHub

Velocity 多大厅插件，作者 **XueBaiXD**，版本 **1.0.0**。

## 环境与构建

- 目标 API：Velocity 3.3.0，Java 字节码版本：17。实际运行 Java 版本应满足所用 Velocity 核心的要求。
- Maven 工程，在 IDEA 中导入 `pom.xml`，使用 JDK 17 或更高版本。
- 自行打包：在项目目录执行 `mvn clean package`。
- 产物：`target/ServerHub-1.0.0.jar`。SnakeYAML 已打包并重定位；Velocity API 不打入插件。
- 将产物放在 **Velocity 代理端** 的 `plugins` 目录，而非 Paper/Spigot 子服。
- 首次启动生成 `plugins/serverhub/config.yml`；修改后执行 `/serverhub reload`。
- 已使用本机 JDK 21 和 Maven 完成 `mvn -B package`，构建成功（目标字节码 Java 17）。当前没有自动化测试；未下载服务端核心、未搭建或启动服务器，实际游戏内行为请自行验证。

## 命令

| 命令 | 作用 |
| --- | --- |
| `/hub`、`/lobby` | 前往默认大厅组 |
| `/hub <大厅组>`、`/lobby <大厅组>` | 前往指定大厅组，例如 `/hub event` |
| `/serverhub list` | 查看大厅组 ID |
| `/serverhub reload` | 重载配置，支持控制台 |

大厅组 ID 只允许英文字母、数字、下划线和短横线，匹配时不区分大小写。

## 权限

| 权限 | 默认行为 |
| --- | --- |
| `serverhub.use` | 未设置时允许使用回大厅命令和列表；明确设为 false 可禁止 |
| `serverhub.reload` | 必须明确授予才能重载；Velocity 控制台通常具有全部权限 |
| `serverhub.bypass.blacklist` | 必须明确授予才能绕过服务器黑名单 |
| `serverhub.bypass.cooldown` | 必须明确授予才能绕过命令冷却 |

推荐使用支持 Velocity 的权限插件设置权限。`serverhub.reload` 不隐含黑名单绕过权限。

## 配置示例

```yaml
default-hub: lobby
selection-mode: LOWEST_PLAYERS
cooldown-seconds: 3
blacklisted-servers:
  - login
  - auth
hubs:
  lobby:
    display-name: "主大厅"
    servers:
      - lobby-1
      - lobby-2
  event:
    display-name: "活动大厅"
    servers:
      - event-1
```

- `hubs` 定义大厅组；每组可配置一个或多个子服。
- `servers` 中的名称必须对应 `velocity.toml` 已注册的服务器。未注册服务器在启动/重载时告警，并在选服时跳过。
- `LOWEST_PLAYERS`：人数最少优先；`RANDOM`：随机顺序；`ORDER`：配置顺序。
- 不预先 ping 探测在线状态；连接失败按本次候选顺序尝试同组其他子服，不跨组兜底。
- 若其他插件明确取消连接，则停止请求，不尝试绕过取消决定。
- 玩家已经在目标组任意子服时，不再次切换。
- 同一玩家同时只允许一个回大厅请求。冷却从发起有效连接请求开始计算，失败请求也计入冷却。连接超时由代理配置控制。
- `blacklisted-servers` 是**玩家当前所在服务器黑名单**，不区分大小写。玩家在这些服务器时无法使用本插件回大厅，包括别名和指定组。
- 黑名单**不是禁止所有命令**，不封禁其他插件命令，也不拦截 Velocity `/server`。若登录服需要完整的安全隔离，应由认证插件/权限系统控制其他跨服途径。
- `messages` 支持 `&` 颜色代码。缺省消息自动使用内置值；空字符串可清空文本/前缀。
- 错误配置不会替换正在使用的配置。首次启动配置错误则不注册命令，修复后需重启代理。

本插件不修改初次登录路由，不自动在切服时强制返回大厅，不接管掉线/踢出行为。这些仍由 Velocity 和其他插件控制。

## 自行验证建议

1. 配置至少两个已注册大厅子服，确认 `/hub`、`/lobby` 和指定组能工作。
2. 分别验证人数优先、随机、顺序，以及一个大厅不可连接时的同组回退。
3. 在黑名单子服验证命令拒绝，在非黑名单子服验证允许，再验证绕过权限。
4. 验证并发请求、冷却、已在大厅、无权限与控制台操作。
5. 修改配置并重载；输入非法配置后确认旧配置仍生效。
