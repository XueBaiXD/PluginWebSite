# LiteBansX

LiteBans 风格的 Minecraft 封禁 / 禁言 / 警告插件，**同一个 jar 可同时加载在 Velocity 代理端和 Paper 子服端**。

- 插件名：`LiteBansX`
- 作者：`XueBaiXD`
- 版本：`1.0.0`
- 目标平台：Paper / Purpur `1.21.1` ~ `1.21.11`，Velocity `3.3+`（编译基线 3.4.0）
- 运行环境：Java 21

---

## 1. 特性

| 功能 | 说明 |
| --- | --- |
| 单 jar 双平台 | jar 根目录同时包含 `plugin.yml`（Bukkit/Paper）与 `velocity-plugin.json`（Velocity），两个平台只读取各自的描述符 |
| 封禁 | `/ban`、`/tempban`、`/banip`、`/tempbanip`，支持玩家名、UUID、IP |
| 禁言 | `/mute`、`/tempmute`、`/unmute`，拦截 Paper 现代聊天事件与 Velocity 聊天事件 |
| 警告 / 踢出 | `/warn`、`/kick`，警告会在玩家进服时提醒管理员 |
| 查询 | `/history`、`/check`、`/checkban`、`/checkmute`、`/banlist`、`/mutelist`、`/warnlist`、`/alts` |
| MySQL | HikariCP + MySQL Connector/J，自动建表；也支持 SQLite 作为单服/测试后备 |
| 跨服同步 | 所有实例轮询数据库同步表，实时同步封禁、解封、禁言、踢出、广播与缓存刷新 |
| NMS 反射 | 1.21.1 ~ 1.21.11 的 `ServerPlayer` / `connection` / `disconnect(Component)` / ActionBar / Title / TabList / latency，全部带 Bukkit API 兜底 |
| 混淆与随机后缀 | Maven Shade 重定位依赖 → ProGuard 混淆 → 编译产物追加 6 位随机后缀 |
| 静默处罚 | 任意处罚命令追加 `-s`，需要 `litebansx.silent` 权限 |
| SQLite 后备 | `database.type: sqlite`，零配置启动，适合单服 |

> 说明：`velocity.yml` 已按需求取消。Velocity 的**插件描述符**是 `velocity-plugin.json`；代理端行为配置已合并进共享的 `config.yml` 的 `velocity:` 节点。

---

## 2. 安装

### 2.1 数据库（MySQL）

```sql
CREATE DATABASE litebansx CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER 'litebansx'@'%' IDENTIFIED BY '你的强密码';
GRANT ALL PRIVILEGES ON litebansx.* TO 'litebansx'@'%';
FLUSH PRIVILEGES;
```

插件启动时会自动创建以下表（前缀可配置）：

- `litebansx_punishments`：封禁 / 禁言 / 警告 / 踢出记录
- `litebansx_players`：玩家名、UUID、IP、首次/最后登录
- `litebansx_sync`：跨服同步事件队列
- `litebansx_meta`：schema 版本等元数据

### 2.2 代理端（Velocity）

把 jar 放进 `plugins/`，启动后生成：

```
plugins/litebansx/
├── config.yml
└── messages.yml
```

代理端执行处罚时，会通过同步表通知所有子服踢出目标；登录阶段由 Velocity 的 `LoginEvent` 直接拒绝。

代理端的权限需要权限插件（LuckPerms 等）提供，权限节点见第 4 节。

### 2.3 子服端（Paper / Purpur）

把**同一个 jar** 放进每个子服的 `plugins/`，复制同一份 `config.yml`，确保：

- `database` 指向同一个 MySQL 库；
- 每个子服的 `server-name` **互不相同**（如 `lobby-1`、`survival-1`、`proxy`）；
- `sync.enabled: true`。

子服端通过 `AsyncPlayerPreLoginEvent` 在登录阶段拒绝被封禁玩家，通过 Paper `AsyncChatEvent` 拦截被禁言玩家。

### 2.4 单服 / 测试

```yaml
database:
  type: sqlite
  sqlite:
    file: "litebansx.db"
sync:
  enabled: false
```

SQLite 只适合单服；跨服同步必须使用 MySQL。

---

## 3. 命令

| 命令 | 说明 | 权限 |
| --- | --- | --- |
| `/ban <玩家\|IP> [原因]` | 永久封禁 | `litebansx.ban` |
| `/tempban <玩家\|IP> <时长> [原因]` | 临时封禁 | `litebansx.tempban` |
| `/banip <玩家\|IP> [原因]` | IP 封禁（别名 `/ipban`、`/ban-ip`） | `litebansx.banip` |
| `/tempbanip <玩家\|IP> <时长> [原因]` | 临时 IP 封禁 | `litebansx.banip` |
| `/unban <玩家\|IP> [原因]` | 解除封禁 | `litebansx.unban` |
| `/unbanip <IP> [原因]` | 解除 IP 封禁 | `litebansx.unban` |
| `/mute <玩家> [原因]` | 永久禁言 | `litebansx.mute` |
| `/tempmute <玩家> <时长> [原因]` | 临时禁言 | `litebansx.tempmute` |
| `/unmute <玩家> [原因]` | 解除禁言 | `litebansx.unmute` |
| `/warn <玩家> <原因>` | 警告 | `litebansx.warn` |
| `/kick <玩家> [原因]` | 踢出 | `litebansx.kick` |
| `/history <玩家\|IP> [类型] [页码]` | 处罚记录（别名 `/hist`） | `litebansx.history` |
| `/check <玩家\|IP>` | 综合状态 | `litebansx.check` |
| `/checkban <玩家\|IP>` | 封禁状态 | `litebansx.check` |
| `/checkmute <玩家\|IP>` | 禁言状态 | `litebansx.check` |
| `/banlist [页码]` | 生效中的封禁 | `litebansx.banlist` |
| `/mutelist [页码]` | 生效中的禁言 | `litebansx.banlist` |
| `/warnlist [页码]` | 生效中的警告 | `litebansx.banlist` |
| `/alts <玩家>` | 同 IP 小号（别名 `/dupeip`、`/checkalts`） | `litebansx.alts` |
| `/litebansx <reload\|info\|nms\|sync\|purge>` | 管理命令（别名 `/lbx`） | `litebansx.admin` |

### 时长格式

`s`、`m`、`h`、`d`、`w`、`mo`（30 天）、`y`（365 天），支持组合与空格：

```
30m   12h   7d   1d12h   1mo   1y   permanent
```

### 静默与占位符

任意处罚命令可加 `-s`（需 `litebansx.silent`）：

```
/tempban Steve 7d 使用外挂 -s
```

消息支持 `&c`、`&l`、`&#RRGGBB`，占位符包括 `%player%`、`%operator%`、`%reason%`、`%duration%`、`%expires%`、`%id%`、`%server%`、`%ip%`、`%type%`、`%count%`、`%date%`。

---

## 4. 权限

| 权限 | 说明 | 默认 |
| --- | --- | --- |
| `litebansx.*` | 全部权限 | OP |
| `litebansx.notify` | 接收处罚广播与入服提醒 | OP |
| `litebansx.silent` | 使用 `-s` 静默处罚 | OP |
| `litebansx.immune` | 不会被处罚 | false |
| `litebansx.admin` | `/litebansx` | OP |
| `litebansx.ban` / `.tempban` / `.banip` | 封禁相关 | OP |
| `litebansx.unban` | 解封 | OP |
| `litebansx.mute` / `.tempmute` / `.unmute` | 禁言相关 | OP |
| `litebansx.warn` / `.kick` | 警告 / 踢出 | OP |
| `litebansx.history` / `.check` / `.banlist` / `.alts` | 查询 | OP |

Velocity 端请用 LuckPerms 在代理侧授予上述节点。

---

## 5. 配置说明

`config.yml` 关键节点：

```yaml
server-name: "lobby-1"        # 每个实例必须唯一

database:
  type: mysql                 # mysql / sqlite
  mysql:
    host: "127.0.0.1"
    port: 3306
    database: "litebansx"
    username: "litebansx"
    password: "change-me"
    use-ssl: false
  table-prefix: "litebansx_"
  pool-size: 8

sync:
  enabled: true
  interval-ms: 1000           # 同步轮询间隔
  retention-days: 7

cache:
  refresh-seconds: 15         # 全量缓存刷新

expiry:
  interval-seconds: 10        # 临时处罚到期检查

defaults:
  ban-duration: "permanent"
  mute-duration: "permanent"
  warn-duration: "permanent"

velocity:
  register-short-commands: true   # 代理端是否注册 /ban 等短命令
  check-chat: true                # 代理端是否拦截聊天
  print-startup-info: true
```

`messages.yml` 可修改全部提示、广播格式与封禁/踢出界面（多行列表）。

修改配置后执行 `/litebansx reload`。**数据库连接参数修改需要重启服务端**。

---

## 6. 跨服同步机制

1. 任意实例执行处罚后，先写 `litebansx_punishments`，再向 `litebansx_sync` 插入一条 JSON 事件。
2. 所有实例（包括代理与子服）每 `sync.interval-ms` 轮询一次同步表。
3. 收到事件后：
   - 刷新内存缓存；
   - 按 UUID / 名字 / IP（仅 IP 封禁）匹配在线玩家并踢出；
   - 在对应服务器广播处罚消息；
   - 警告事件会把警告内容发给目标玩家。
4. 临时处罚到期由任意实例处理一次，其他实例通过 `RELOAD` 事件刷新缓存。
5. 同步事件默认保留 7 天，自动清理。

> IP 封禁的跨服踢出只会踢同 IP 的在线玩家；普通封禁只按 UUID / 名字匹配，不会误伤同 IP 的其他账号。

---

## 7. NMS 反射

Bukkit 子服端启用了对 1.21.x 的反射适配，位于 `com.xuebaixd.litebansx.bukkit.NmsBridge`：

| 能力 | NMS 目标 | 兜底 |
| --- | --- | --- |
| 获取服务端玩家 | `CraftPlayer#getHandle` → `ServerPlayer` | 无（失败则整体降级） |
| 连接监听器 | `ServerPlayer.connection` → `ServerGamePacketListenerImpl` | 按字段类型查找 |
| 踢出 | `connection.disconnect(Component)` | `Player#kick(Component)` |
| 动作栏 | `ClientboundSetActionBarTextPacket` | `Player#sendActionBar` |
| 标题 | `ClientboundSetTitleTextPacket` / `Subtitle` / `TitlesAnimation` | `Player#sendTitle` |
| Tab 头尾 | `ClientboundTabListPacket` | `Player#sendPlayerListHeaderAndFooter` |
| 延迟 | `connection.latency` | `Player#getPing()` |
| TPS | `Bukkit#getTPS` | 返回 `N/A` |

版本兼容策略：

- Paper 1.20.5+ 使用 Mojang 映射，CraftBukkit 包名不再带 `v1_21_R1`；
- 通过 `getHandle()` 返回类型与 `connection` 字段类型动态定位 NMS 类，只硬编码字段/方法名；
- `send` / `disconnect` / `latency` 位于父类 `ServerCommonPacketListenerImpl`，反射会沿继承链查找；
- 任何一步失败只降级对应功能，不会导致插件或服务端崩溃；
- 启动日志与 `/litebansx nms` 会打印解析结果（connection 类名、Component 转换方式、已解析包数量、TPS）。

---

## 8. 构建

要求：JDK 21、Maven 3.9+。

```bash
cd LiteBansX
mvn clean package
```

产物：

```
target/
├── LiteBansX-1.0.0-thin.jar           # 仅插件类的 thin jar（ProGuard 输入）
├── classes-obfuscated.jar             # ProGuard 输出的混淆类
├── LiteBansX-1.0.0.jar                # 最终 fat jar（混淆类 + 依赖）
└── LiteBansX-1.0.0-XXXXXX.jar         # 最终 fat jar 的随机后缀副本（发布用）
```

构建流程（`pom.xml`）：

1. `maven-jar-plugin` 在 `process-classes` 生成只含插件类的 thin jar；
2. `proguard-maven-plugin` + ProGuard 7.7.0 **只混淆 thin jar**，第三方库完全不进入 ProGuard；
3. `maven-antrun-plugin` 在 `prepare-package` 把混淆后的类合并回 `target/classes`；
4. `maven-shade-plugin` 打包 HikariCP、MySQL 驱动、SQLite 驱动、SnakeYAML、Gson，重定位到 `com.xuebaixd.libs.*`；
5. Shade 完成后再复制 fat jar、追加 6 位随机后缀。

构建时有四个关键点：

- 显式锁定 `proguard-core 9.1.10`，否则 7.7.0 的 `proguard-base` 会因缺少 `LargeStringSplitter` 而失败；
- 不能使用 `-dontpreverify`，否则 Java 21 会因缺失 StackMapTable 抛出 `VerifyError`；
- 不能使用 `-overloadaggressively`，否则同一类中会出现同名字段，Paper 1.21.11 的 AutoRenamingTool 重映射时会报 `Duplicate key` 并拒绝加载；
- **第三方库不能经过 ProGuard**：MySQL Connector/J 的部分类在 ProGuard 重写后会触发 `VerifyError: Bad type on operand stack`，因此构建顺序是“先混淆 thin jar，再由 Shade 合并依赖”。

插件 jar 的 `MANIFEST.MF` 带有 `paperweight-mappings-namespace: mojang`，声明插件已经是 Mojang 命名空间，Paper 1.21.x 会跳过对插件 jar 的 remap（插件只使用 Bukkit API + NMS 反射，不需要重映射），既提升启动速度，也避免混淆产物被 AutoRenamingTool 二次处理。

---

## 9. 已知限制

- **不支持 Folia**（`folia-supported: false`）；Bukkit 调度器不兼容区域线程。
- 代理端拦截 1.19+ 签名聊天受 Velocity 能力限制；若需要严格禁言，建议将插件同时装在子服，由子服侧 `AsyncChatEvent` 兜底。
- SQLite 使用单连接池，仅适合单服；多实例请使用 MySQL。
- 跨服依赖各实例系统时间一致（建议 NTP）；时长以毫秒时间戳存储。
- 数据库连接参数修改后需重启；`/litebansx reload` 只重载配置与消息。
