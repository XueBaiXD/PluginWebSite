# HypixelReport

仿 Hypixel 风格的玩家举报系统。**同一个 jar** 既能装到 **Paper 1.21.11** 子服，也能装到 **Velocity 3.4.0** 代理端；两端共用同一个 MySQL 数据库，举报与处罚数据实时互通。

- 作者：**XueBaiXD**
- 版本：**1.0.0**
- 支持：Paper 1.21.11+ / Velocity 3.4.0+ / MySQL 8（也内置 H2 本地模式，便于单服试用）
- Java：21（编译 `release 21`）
- 全部界面文字、物品名、Lore、图标材质、聊天消息均可在 `messages.yml` 中配置
- 处罚命令的用法、时长写法与提示风格参考同作者的 **LiteBansX**

## 目录

- [功能一览](#功能一览)
- [GUI 流程（Paper）](#gui-流程paper)
- [巡查模式](#巡查模式客服管理员取证)
- [处罚命令](#处罚命令)
- [安装](#安装)
- [权限](#权限)
- [命令](#命令)
- [配置说明](#配置说明)
- [从源码构建](#从源码构建)
- [常见问题](#常见问题)
- [版本与更新记录](#版本与更新记录)

---

## 功能一览

| 功能 | Paper 子服 | Velocity 代理 |
| --- | --- | --- |
| 举报玩家 | ✅ `/report <玩家>` 打开 GUI，或 `/report <玩家> <原因> [说明]` 直接提交 | ✅ `/vreport <玩家> <原因> [说明]` |
| GUI 操作 | ✅ 仿 Hypixel 的多级菜单 | ❌ 代理端无背包 GUI，用文字命令 |
| 举报列表 | ✅ `/reports [页码]` GUI 分页 + 筛选 | ✅ `/vreports [页码]` 文字列表 |
| 受理 / 驳回 / 删除 | ✅ 处理界面点击，或命令 | 仅列表查看 |
| 冷却 / 重复举报拦截 | ✅ 跨服共享（数据库事务 + 唯一索引） | ✅ 同左 |
| 管理员实时提醒 | ✅ 在线 OP 收到提醒 | ✅ 同上 |
| **巡查取证** | ✅ 一键传送到目标身边，旁观者 + 隐身 | ✅ 负责跨服转送与送回原位 |
| **处罚界面** | ✅ 作弊/聊天/资料等默认模板，点一下即处罚 | — |
| **封禁 / 禁言命令** | ✅ `/ban` `/tempban` `/mute` `/tempmute` `/warn` `/kick` `/unban` `/unmute` | 全网络即时生效（拦截登录与聊天） |
| **处罚记录** | ✅ `/history` `/check` | 全网络共享 |
| 热重载 | ✅ `/hypixelreport reload` | ✅ `/hypixelreport reload` |

## GUI 流程（Paper）

1. `/report Steve` → **选择原因**（复仇之剑=作弊、书=聊天滥用、栓绳=组队、命名牌=不当名称、皮革胸甲=不当皮肤、纸=其他），边框为灰色玻璃板。
2. 点击原因 → **确认界面**：左侧红色屏障取消，中间书页可补充说明（点击后在聊天框输入，输入 `cancel` 取消），右侧绿色染料确认提交。
3. 提交成功 → 在线管理员收到 `[新举报] #编号 玩家 → 目标 原因: xx 服务器: xx` 提醒。
4. 管理员打开举报详情 → 点击**末影之眼「前往巡查」** → 自动传送到被举报玩家身边并进入巡查模式。

## 巡查模式（客服/管理员取证）

受理举报后，在举报详情界面点击「前往巡查」，插件会：

1. **记录原位**：把当前所在子服、世界、坐标、朝向、游戏模式、飞行状态写入原服 `watch-state.yml`。
2. **跨服转送**：目标在别的子服时，Paper 端把请求发给 Velocity，由代理端用 `createConnectionRequest` 转送；到达后自动把该玩家传送过去。
3. **进入巡查**：切换到**旁观者模式**并附加**永久隐身**，普通玩家完全看不到你。
4. **就地处罚**：聊天框上方提示点击打开处罚界面（或直接 `/punish`），界面里是默认处罚模板，见下节。
5. **自动返回**：处罚完成后自动把你送回**原来那个子服的原坐标、原朝向、原游戏模式**。

处罚模板（`punishments.yml`，可自由增删）：

| 模板 | 类型 | 时长 |
| --- | --- | --- |
| 战斗类作弊 / 移动类作弊 / 世界类作弊 / 其他作弊 | 封禁 | 30 天 |
| 聊天刷屏 | 禁言 | 1 天 |
| 言语辱骂 | 禁言 | 7 天 |
| 广告宣传 | 禁言 | 30 天 |
| 不雅名称 / 不雅皮肤 | 封禁 | 7 天 |
| 组队违规 | 警告 | — |
| 其他原因（手动输入） | 封禁 | 30 天 |

> 时长参考 Hypixel 的处罚力度。没有符合的条目时点「其他原因」，在聊天框输入具体原因即可。
> 巡查时 `config.yml` 的 `watch.auto-return: true` 才会自动送回原位；设为 `false` 则需手动点「结束巡查并返回」。

## 处罚命令

命令用法与提示风格参考 LiteBansX，**在子服执行即可全网络生效**（代理端拦截登录与聊天）：

```
/ban <玩家> [原因]              封禁，时长取 defaults.ban-duration（默认 30d）
/tempban <玩家> <时长> [原因]   临时封禁
/unban <玩家> [原因]            解除封禁
/mute <玩家> [原因]             禁言，时长取 defaults.mute-duration（默认 7d）
/tempmute <玩家> <时长> [原因]  临时禁言
/unmute <玩家> [原因]           解除禁言
/warn <玩家> <原因>             警告（不拦截，仅累计）
/kick <玩家> [原因]             踢出
/history <玩家> [页码]          处罚记录（别名 /hist）
/check <玩家>                   当前生效中的处罚
```

- **时长写法**：`30m`、`1h`、`7d`、`30d`、`1w`、`1mo`、`1y`，可组合成 `1d2h30m`；`permanent` / `perm` / `0` / `永久` 表示永久。
- **静默处理**：任意命令末尾加 `-s`（如 `/ban Steve -s`），只执行不通报。
- 处罚成功后按 `punishment.broadcast` 向 `punishment.broadcast-permission` 权限的玩家通报；受罚玩家会看到 Hypixel 风格的封禁/禁言提示。
- 拥有 `hypixelreport.immune` 权限的玩家不会被处罚（保护服主账号），也不能处罚自己。

## 安装

### 1. 数据库

先建库（表由插件自动创建）：

```sql
CREATE DATABASE hypixelreport DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Paper 子服

把 `HypixelReport-1.0.0.jar` 放进每个子服的 `plugins/`，启动后编辑 `plugins/HypixelReport/config.yml`：

```yaml
database:
  type: mysql
  host: 127.0.0.1
  port: 3306
  name: hypixelreport
  user: root
  password: "你的密码"
server-name: survival        # 本服名称，会显示在举报记录里
```

### 3. Velocity 代理端

把**同一个** `HypixelReport-1.0.0.jar` 放进代理的 `plugins/`，数据库配置项相同。
代理端额外有：

```yaml
velocity-report-alias: false   # true 时在代理注册 /report，会拦截子服的 GUI 命令，一般保持 false
```

### 4. 多子服注意事项

巡查与跨服处罚依赖代理端通信，请确认：

- **Velocity** 与**每个子服**都装了本插件（同一版本、同一数据库）；
- 子服 `server.properties` 里 `bungeecord=true`（Paper 上为 `settings.velocity-support.enabled: true` 并填对 `online-mode` 与 secret）；
- 代理端与子服都放行插件消息通道 `hypixelreport:main`（默认即放行，无需额外配置）。

只装 Paper 单服也能正常举报与处罚，但「跨服巡查」会提示需要代理端（`watch-proxy-required`）。

## 权限

| 权限 | 默认 | 说明 |
| --- | --- | --- |
| `hypixelreport.use` | true | 使用 `/report` |
| `hypixelreport.staff` | op | 查看举报列表、巡查取证、`/punish`、收到新举报提醒 |
| `hypixelreport.admin` | op | 受理/驳回/删除举报、`reload`、`watch` 子命令 |
| `hypixelreport.ban` / `.tempban` / `.unban` | op | `/ban` `/tempban` `/unban` |
| `hypixelreport.mute` / `.tempmute` / `.unmute` | op | `/mute` `/tempmute` `/unmute` |
| `hypixelreport.warn` / `.kick` | op | `/warn` `/kick` |
| `hypixelreport.history` | op | `/history` `/check` |
| `hypixelreport.immune` | false | 免于被处罚（给服主账号） |

## 命令

```
/report <玩家> [原因] [说明]        Paper，无原因参数时打开 GUI
/reports [页码]                     Paper，打开举报列表 GUI
/punish [玩家]                      Paper，打开处罚界面
/ban /tempban /unban                Paper，封禁相关
/mute /tempmute /unmute             Paper，禁言相关
/warn /kick                         Paper，警告 / 踢出
/history <玩家> [页码] /check <玩家>  Paper，处罚记录 / 状态查询
/hypixelreport reload              管理员，热重载配置与消息
/hypixelreport status              管理员，查看待处理数量
/hypixelreport watch <玩家>        管理员，直接进入巡查模式
/hypixelreport unwatch             管理员，结束巡查并返回原位

/vreport <玩家> <原因> [说明]      Velocity，代理端举报
/vreports [页码]                    Velocity，文字列表
/hypixelreport reload|status|watch <玩家>|unwatch   Velocity，管理员
```

## 配置说明

### config.yml

| 键 | 说明 |
| --- | --- |
| `database.type` | `mysql` 或 `h2`（H2 为本地文件库，免装 MySQL，适合单服/测试） |
| `database.host/port/name/user/password` | MySQL 连接信息 |
| `database.pool-size` | 连接池大小 |
| `database.h2-file` | H2 模式下的库文件名 |
| `database.url` | 完整 JDBC URL，优先级最高（适合 Docker / 自定义参数） |
| `database.address` | 一行式地址 `user:pass@host:port/name`，优先级次之 |
| `server-name` | 本服名称，写入举报记录的 `服务器` 字段 |
| `cooldown-seconds` | 举报冷却秒数，`0` 关闭 |
| `duplicate-minutes` | 同一举报人 + 目标 + 原因的重复拦截窗口（分钟），`0` 关闭 |
| `max-detail-length` | 补充说明最大长度 |
| `page-size` | 列表每页条数 |
| `velocity-report-alias` | Velocity 是否注册 `/report`（默认 false） |
| `watch.enabled` | 是否启用巡查模式 |
| `watch.invisibility` | 巡查时是否附加隐身效果 |
| `watch.announce-delay-ticks` | 传送到目标身边后延迟多少 tick 弹出处罚提示 |
| `watch.auto-return` | 处罚完成后是否自动送回原位 |
| `punishment.enabled` | 是否启用处罚功能 |
| `punishment.cache-refresh-seconds` | 处罚缓存刷新间隔（秒），决定跨服封禁/禁言的生效延迟 |
| `punishment.broadcast` | 是否通报处罚结果 |
| `punishment.broadcast-permission` | 通报接收权限，留空表示全服可见 |
| `defaults.ban-duration` | `/ban` 不带时长时的默认值（默认 `30d`） |
| `defaults.mute-duration` | `/mute` 不带时长时的默认值（默认 `7d`） |
| `defaults.reason` | 未填写原因时的默认原因 |

### punishments.yml

巡查处罚界面的模板，见上文「巡查模式」一节。每个模板支持：

```yaml
options:
  cheat-combat:
    slot: 10                 # GUI 位置
    material: IRON_SWORD     # 图标材质
    name: "&c战斗类作弊"      # 显示名
    lore:                    # 说明文本（支持 {target} {id} {reason} {server} {status} {type} {duration} {days}）
      - "&7击杀光环 / 自动点击 / 自瞄"
    type: BAN                # BAN / MUTE / WARN / KICK
    duration: 30d            # 与命令写法一致；也兼容 duration-days / duration-seconds
    reason: "战斗类作弊"      # 写入处罚记录的原因
```

### messages.yml

消息与 GUI 文本全部在此。支持三种写法混用：

- **`&` 颜色代码**：`&a`、`&c`、`&l` 等
- **`§` 颜色代码**
- **MiniMessage**：`<red>..</red>`、`<gradient:red:blue>..</gradient>`

占位符用 `{名称}`，例如：

```yaml
report-submitted: "&a你已成功举报 &f{target}&a, 原因: &f{reason}&a。"
punish-ban-success: "%prefix%&a&l✔ &f已封禁 &b{target}&f。&8（&7#{id} &8· &7时长 &d{duration}&8）"
```

启动时会自动把 `paper-messages.yml` / `velocity-messages.yml` 里新增的键合并进 `messages.yml`，升级插件不会丢失你的自定义内容。

改完执行 `/hypixelreport reload` 即时生效（数据库连接参数需重启）。

## 从源码构建

需要 JDK 21 与 Maven：

```bash
mvn clean verify
```

产物：`target/HypixelReport-1.0.0-<6位随机>.jar`（已 ProGuard 混淆）

`verify` 阶段会执行 57 个测试外加**两次产物自检**（校验双平台入口、`plugin.yml` / `velocity-plugin.json`、命令声明、JDBC 驱动注册、依赖重定位、版本号替换、消息键与占位符完整性、混淆是否生效，并**逐个类模拟 JVM 加载**验证字节码合法），全部无需启动服务端。

> 每次构建都会生成新的 6 位随机后缀，并把上一次的旧产物清掉；`target/HypixelReport-1.0.0.jar` 是未混淆的中间文件，**不要拿去装服**。

### ⚠️ 关于混淆（改动 `proguard.conf` / `pom.xml` 必读）

混淆这块踩过两个坑，都已修掉，改构建时别再踩回去：

**坑 1：`-dontpreverify` 不能用**

它会禁止 ProGuard 重算 StackMapTable，而混淆会改变字节码的跳转目标，产物加载时直接抛：

```
java.lang.VerifyError: Expecting a stackmap frame at branch target 109
    at java.base/java.lang.Class.getDeclaredConstructors0(Native Method)
```

**坑 2：ProGuard 绝不能碰第三方库字节码**

`-keep` 只能保住**类名**，ProGuard 依然会**重写**输入 jar 里所有类的字节码。它对 MySQL 驱动这类
异常表复杂的类会算出非法的栈帧，运行时抛（注意是**驱动类**，不是插件类）：

```
java.lang.VerifyError: Bad type on operand stack
  Location: com/mysql/cj/protocol/a/authentication/AuthenticationLdapSaslClientPlugin...
  Reason: Type 'java/lang/Object' is not assignable to 'java/lang/Throwable'
```

这类错误是**按需触发**的：驱动只在建立连接时按服务器要求的认证机制加载对应插件类，
所以可能出现"子服没事、代理端炸"的假象——同一个 jar、同一个坏类，只是谁先踩到。

因此构建流程是 `shade → 拆分 → 混淆业务类 → 合并`：

1. `maven-shade-plugin` 打出完整 jar（含驱动/库）；
2. `antrun:split-libs` 把它拆成 `-biz.jar`（只有 `com/xuebaixd/hypixelreport/**` 业务类）
   和 `-libs.jar`（`com/mysql/**`、`org/h2/**`、`com/xuebaixd/hypixelreport/libs/**` + 资源 + services）；
3. ProGuard **只吃** `-biz.jar`；
4. `antrun:merge-and-rename` 把混淆后的业务类和原版 `-libs.jar` 合并，加随机后缀。
   最终产物里驱动/H2/Hikari 的 `.class` 与 Maven 仓库原版**逐字节一致**。

**自检**：`verify` 阶段自动跑 `BytecodeCheck`，把 jar 里**每一个**类（含驱动）都用
`Class.forName(..., initialize=true)` 真实加载一遍。必须用 `true`——`false` 时 HotSpot 延迟校验，
根本不会暴露问题（这条也踩过）。只报 `VerifyError`/`ClassFormatError`（校验阶段失败），
其余异常发生在校验通过之后（如被刻意排除的 protobuf 导致 `NoClassDefFoundError`），不算问题。

### 数据库连不上 / 改了 config.yml 没生效？

1. 看启动日志里的这一行 —— 它会打印**实际**连接的地址（不含密码）：
   ```
   [HypixelReport] 数据库: jdbc:mysql://172.19.0.1:3306/hypixelreport · 用户 root
   ```
2. 游戏内执行 `/hypixelreport db`（Paper 与 Velocity 都支持）随时查看当前连接目标。
3. 改完 `config.yml` 执行 `/hypixelreport reload`：如果地址/库名/账号变了，插件会**自动重连**并提示新目标，不用重启。
4. 三种写法任选其一（优先级从高到低）：

   ```yaml
   database:
     url: "jdbc:mysql://172.19.0.1:3306/hypixelreport"   # 完整 URL
     # address: "root:密码@172.19.0.1:3306/hypixelreport" # 一行式
     # host: 172.19.0.1 / port: 3306 / name: hypixelreport # 分开写
   ```

> **Docker 用户注意**：`host` 只有填 `127.0.0.1` / `localhost` 才表示“和插件在同一台机器”。
> 如果 MySQL 跑在 Docker 容器里（比如容器名 `delta`，`delta@172.19.0.1` 就是它在 docker 网桥上的地址），
> 而插件跑在**宿主机**的服务端上，那么 `host` 必须写宿主机的网桥 IP（如 `172.19.0.1`）或 `127.0.0.1` + 映射端口，
> **不能写容器名 `delta`** —— 容器名只在容器内部能解析，宿主机上插件会解析失败或连到错误地址。
> 反过来，如果插件本身就装在容器里，才用容器名。

## 常见问题

**Q：装到 Paper 后控制台报 `ClassNotFoundException: com.velocitypowered...`？**
不会。Velocity 与 Paper 的类只在各自平台被加载，jar 内两套入口互不干扰；已通过加载自检验证。

**Q：为什么 Velocity 没有 GUI？**
Velocity 是纯代理端，没有背包/物品系统。要让玩家图形化举报，请把插件同时装到 Paper 子服，玩家在子服内使用 `/report` 即可，数据与代理端共享。

**Q：点了「前往巡查」没反应 / 提示需要代理端？**
跨服巡查要求代理端也装了本插件。只装 Paper 单服时，插件会在约 6 秒（120 tick）后回退并提示 `watch-proxy-required`；同服巡查不需要代理端。

**Q：巡查结束回到哪里？**
回到**开始巡查时**所在的子服与坐标（快照在转服前就写盘了）。中途掉线的话，快照会在 2 小时后自动失效，不会残留旁观者模式。

**Q：处罚后目标没被踢下线？**
本服会立即踢下线；其它子服由代理端在 `punishment.cache-refresh-seconds`（默认 20 秒）内拦截登录与聊天，同时 Paper 端会通过插件消息即时推送一次。想更快就把该值调小。

**Q：多个子服 + 代理端数据会重复吗？**
不会。所有实例读写同一张 `hr_reports` / `hr_punishments` 表，冷却、重复举报与处罚状态由数据库事务和唯一索引保证跨服一致。

**Q：能用 H2 吗？**
可以，把 `database.type` 改成 `h2`，数据保存在插件目录 `data/` 下的本地文件。多台服务器共享数据时必须用 MySQL。

## 版本与更新记录

### 1.0.0

**举报系统**
- 仿 Hypixel 多级 GUI：选择原因 → 确认（可补充说明）→ 提交
- `/report` `/reports`，列表分页与状态筛选
- 冷却、重复举报拦截，跨服一致（数据库事务 + 唯一索引）
- 管理员实时提醒，`/hypixelreport reload` 热重载

**巡查取证**
- 举报详情一键「前往巡查」：自动跨服传送、旁观者 + 隐身
- 默认处罚模板（参考 Hypixel 力度）：作弊封禁 30 天、聊天禁言 1/7/30 天、资料违规封禁 7 天、组队警告
- 「其他原因」手动输入，处罚后自动送回原服原坐标

**处罚系统**
- 命令：`/ban` `/tempban` `/unban` `/mute` `/tempmute` `/unmute` `/warn` `/kick` `/history` `/check`
- 时长写法：`30m` `1h` `7d` `30d` `1d2h30m` `permanent`（兼容 LiteBansX）
- 静默处理 `-s`、豁免权限 `hypixelreport.immune`
- 全网络生效：Paper 即时踢下线，Velocity 拦截登录与聊天
- Hypixel 风格封禁面板与全服通报

**本次修复**
- 新增 `database.url` / `database.address` 两种连接写法，`host` 不再被偷偷替换成默认值
- 启动日志与 `/hypixelreport db` 会打印**实际**连接目标（不含密码），排查配置不生效
- `/hypixelreport reload` 检测到数据库地址变更时**自动重连**，无需重启
- 构建加入 ProGuard 混淆与 6 位随机产物后缀，自检覆盖混淆结果
- **修复混淆产物 `VerifyError: Expecting a stackmap frame` 无法加载**（`proguard.conf` 误用 `-dontpreverify`）
- 新增 `BytecodeCheck`：构建时逐个类真实加载校验，字节码不合法直接构建失败
- **修复混淆产物 `VerifyError: Bad type on operand stack`（MySQL 驱动类）**：ProGuard 不再参与任何
  第三方库字节码处理，构建改为「拆分 → 只混淆业务类 → 合并」，驱动/H2/Hikari 与 Maven 原版逐字节一致
- `BytecodeCheck` 升级为全类扫描并强制初始化（含驱动），修正 `initialize=false` 不触发校验的漏检
- **修复混淆产物 `NoClassDefFoundError: o (wrong name: O)`**：ProGuard 改用 `-dontusemixedcaseclassnames`
  避免生成仅大小写不同的类名（Windows 文件系统大小写不敏感会互相覆盖）；拆分/合并改用
  `zipfileset` 直接在 jar 间拷贝，不再落地 Windows 文件系统
- shade 排除 `META-INF/versions/**` 多版本覆盖层（重定位后路径与类名不一致、不可用，丢了自动回落基类）
- `BytecodeCheck` 增加 "wrong name" 检测与 `META-INF/versions` 跳过
