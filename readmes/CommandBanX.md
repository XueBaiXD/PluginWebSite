# CommandBanX

分组式玩家命令禁用插件：把要禁的命令按组管理，每组一个放行权限，有权限才能用，没权限直接拦。

- 作者：XueBaiXD
- 平台：Paper **1.21.x**（按 1.21.11 API + Java 21 编译，`api-version: 1.21`）
- Java：21（Paper 1.21 自身要求 Java 21）
- 依赖：无（可选 LuckPerms 等权限插件用于给玩家发分组权限）

---

## 目录

- [功能](#功能)
- [安装](#安装)
- [配置说明](#配置说明)
- [命令](#命令)
- [权限](#权限)
- [使用示例](#使用示例)
- [常见问题](#常见问题)
- [版本与更新记录](#版本与更新记录)

---

## 功能

- **分组禁用**：config.yml 里按分组定义要禁的命令和放行权限，例如 `lp`、`lpv` 一组，`pl`、`plugins` 一组
- **分组权限放行**：玩家拥有某分组的 `permission` 就能用这组命令，没有就拦截并提示
- **绕过权限**：拥有 `commandbanx.bypass`（可配置）无视全部禁用规则
- **通配符**：规则支持前缀通配，`luckperms*` 同时拦 `lp` 族外的 `luckperms`、`luckpermsgui` 等；单独 `*` 禁全部命令
- **命名空间归一化**：`/bukkit:pl`、`/minecraft:plugins` 这类换皮写法照样按 `pl`、`plugins` 拦截
- **Tab 补全隐藏**：被禁命令不会出现在玩家的 Tab 补全列表里，防止玩家靠补全探测
- **动态权限注册**：分组权限节点自动注册进 Bukkit 权限管理器，LuckPerms 里能直接看到并按组授予
- **管理命令**：`/cbx reload` 免重启重载配置，`/cbx list` 查看已加载分组
- **可配置提示**：拦截提示与管理提示均支持 `&` 颜色代码和占位符

---

## 安装

1. 服务端为 Paper 1.21.x（含 1.21.11），Java 21
2. 把 `CommandBanX-<版本>-<随机后缀>.jar` 丢进 `plugins/` 目录
3. 重启服务器，自动生成 `plugins/CommandBanX/config.yml`
4. 按需修改分组配置后执行 `/cbx reload`

---

## 配置说明

`plugins/CommandBanX/config.yml`：

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `options.bypass-permission` | `commandbanx.bypass` | 绕过全部禁用规则的权限节点 |
| `options.ignore-namespaces` | `true` | 是否把 `/bukkit:pl` 按命名空间剥掉后按 `pl` 拦截 |
| `options.hide-from-tab` | `true` | 是否把被禁命令从玩家 Tab 补全里隐藏 |
| `options.log-blocked` | `true` | 是否在控制台记录被拦截的尝试 |
| `groups.<组名>.permission` | 无 | 该分组的放行权限，必填 |
| `groups.<组名>.commands` | 无 | 该分组要禁的命令列表，支持 `xxx*` 前缀通配与 `*` 全禁 |
| `messages.*` | 见默认文件 | 各类提示文本，支持 `&` 颜色与占位符 |

消息占位符：`%command%` 被拦命令、`%group%` 命中分组、`%player%` 玩家名、`%groups%` 分组数、`%commands%` 规则数、`%permission%` 分组权限。

---

## 命令

| 命令 | 说明 | 权限 |
|---|---|---|
| `/cbx reload` | 重载配置并重新注册分组权限 | `commandbanx.admin` |
| `/cbx list` | 查看已加载的分组、权限与命令规则 | `commandbanx.admin` |
| `/commandbanx` | 同 `/cbx`（别名） | `commandbanx.admin` |

---

## 权限

| 节点 | 说明 | 默认值 |
|---|---|---|
| `commandbanx.admin` | 使用 `/cbx` 管理命令 | op |
| `commandbanx.bypass` | 绕过全部命令禁用规则 | op |
| `commandbanx.group.luckperms` | 示例分组：放行 `lp` / `lpv` / `lpb` / `luckperms*` | 未注册（仅显式授予） |
| `commandbanx.group.plugins` | 示例分组：放行 `pl` / `plugins` | 未注册（仅显式授予） |
| `commandbanx.group.version` | 示例分组：放行 `ver` / `version` / `about` / `?` | 未注册（仅显式授予） |
| `commandbanx.*` | 全部管理权限（含 admin + bypass） | op |

分组权限节点由配置动态生成，不在 `plugin.yml` 里预先声明；LuckPerms 等权限插件加载后会自动看到这些节点。

---

## 使用示例

以 LuckPerms 为例，让 `admin` 组拥有全部命令的管理权，让 `helper` 组只能用 LuckPerms 系命令：

```text
/lp group admin permission set commandbanx.bypass true
/lp group helper permission set commandbanx.group.luckperms true
/lp user Steve permission set commandbanx.group.plugins true
```

配置分组示例（默认 config.yml 已内置）：

```yaml
groups:
  luckperms:
    permission: commandbanx.group.luckperms
    commands: ["lp", "lpv", "lpb", "luckperms*"]
  plugins:
    permission: commandbanx.group.plugins
    commands: ["pl", "plugins"]
```

改完执行 `/cbx reload` 即刻生效，无需重启。

---

## 常见问题

- **为什么我设置了分组还是被拦？**
  检查玩家是否真的拥有该分组的 `permission` 节点（`/cbx list` 可核对节点名），以及是否被更高级别的绕过权限规则影响。
- **`/bukkit:pl` 没被拦？**
  确认 `options.ignore-namespaces` 为 `true`；该选项开启时带任意命名空间前缀的写法都会按剥掉前缀后的命令匹配。
- **规则 `*` 是什么效果？**
  禁用全部命令，只放行拥有分组权限或绕过权限的玩家，慎用。
- **会和其他拦截插件冲突吗？**
  本插件在 `HIGHEST` 优先级、忽略已取消事件的前提下工作，不会重复处理已被其他插件取消的命令；一般可与任何权限/禁令插件共存。
- **支持 Spigot / Folia 吗？**
  按 Paper 1.21 API 编译，Spigot 衍生核心大多可用（用了 Adventure 消息 API，原版 Spigot 1.18+ 也可）；Folia 未适配、不支持。
- **启动时报 `PluginRemapper ... Duplicate key` 怎么办？**
  这是 Paper 1.21+ 用 AutoRenamingTool 重映射插件时与 ProGuard `-overloadaggressively` 冲突导致的（同名字段重载不同类型）。本插件 1.0.0 的 `proguard.conf` 已去掉该选项，用本项目源码编译即可；自行改混淆配置时切勿再开启 `-overloadaggressively`。
- **启动时报 `VerifyError: Expecting a stackmap frame at branch target` 怎么办？**
  这是 ProGuard `-dontpreverify` 造成的：不写 `StackMapTable`，Java 8+ 校验器拒绝加载。本插件 `proguard.conf` 已移除该选项，让 ProGuard 正常生成栈帧；不要为"减小体积"重新加上 `-dontpreverify`。

---

## 版本与更新记录

### 1.0.0（2026-10-25）

- 首个版本
- 分组式命令禁用：每组独立放行权限，支持多分组叠加
- 绕过权限 `commandbanx.bypass`（节点可配置）
- 命令规则支持前缀通配（`luckperms*`）与全禁（`*`）
- 命名空间归一化拦截（`/bukkit:pl` 等）
- Tab 补全隐藏，防止探测被禁命令
- 分组权限节点动态注册，LuckPerms 可直接授予
- `/cbx reload | list` 管理命令与可配置彩色提示
- 混淆配置移除 `-overloadaggressively`，修复 Paper 1.21+ PluginRemapper 重映射失败（`Duplicate key`）
- 混淆配置移除 `-dontpreverify`，修复加载时 `VerifyError: Expecting a stackmap frame`（缺失 `StackMapTable`）
