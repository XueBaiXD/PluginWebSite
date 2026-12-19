# BaiMenu

> YAML 驱动的万能 GUI 菜单插件：无限菜单、1~6 行任意行数、每个格子独立配置，点击动作可做菜单 / 商店入口 / 传送 / 领奖 / 跨服等。

- **作者**：XueBaiXD
- **平台**：Paper / Spigot 1.20.1 ~ 1.21.x（编译目标 `paper-api 1.20.1-R0.1-SNAPSHOT`）
- **Java**：17+
- **依赖**：无硬依赖；软依赖 `PlaceholderAPI`（装了就能在名称 / lore / 命令里用 `%变量%`）
- **版本**：1.0.0

## 目录

- [功能列表](#功能列表)
- [安装](#安装)
- [快速开始](#快速开始)
- [菜单配置说明](#菜单配置说明)
  - [菜单级字段](#菜单级字段)
  - [空格子 / 物品字段](#空格子--物品字段)
  - [槽位写法](#槽位写法)
  - [点击类型](#点击类型)
  - [动作表](#动作表)
  - [内置占位符](#内置占位符)
- [配置文件](#配置文件)
- [命令](#命令)
- [权限](#权限)
- [常见问题](#常见问题)
- [版本与更新记录](#版本与更新记录)

## 功能列表

- **无限菜单**：`plugins/BaiMenu/menus/*.yml` 下每放一个文件就是一个菜单，文件名即菜单 ID，随时新增、热重载。
- **任意行数**：`rows: 1~6`，自动换算 9/18/27/36/45/54 格。
- **每个格子独立配置**：材质、数量、名称、lore、附魔、发光、隐藏属性、自定义模型、头颅皮肤、耐久、音效、权限、冷却。
- **多槽位复用**：一个物品可同时占用 `0-8,18-26` 等多个槽位，做背景板不用复制配置。
- **按点击方式分流**：左键 / 右键 / Shift+左键 / Shift+右键 / 中键 / 双击 / 数字键 / Q 键，各自执行不同动作。
- **丰富的动作**：玩家命令、后台命令、临时 OP 命令、消息、全服广播、标题、ActionBar、音效、打开别的菜单、关闭菜单、刷新菜单、BungeeCord 跨服。
- **动态刷新**：`refresh: 20` 表示每 20 tick 重新渲染一次，配合 `%变量%` 做实时数据菜单。
- **权限与冷却**：格子可单独要求权限，无权限时执行 `no-permission-actions`；可设点击冷却防连点。
- **模板生成**：`/bm create <id> [行数]` 直接生成可用的菜单文件。

## 安装

1. 把 `BaiMenu-<版本>-<随机后缀>.jar` 丢进服务端 `plugins/` 目录。
2. 重启服务端（或首次安装后加载）。
3. 插件会自动生成：

```
plugins/BaiMenu/
├── config.yml          # 全局配置与消息
└── menus/
    ├── main.yml        # 主菜单示例
    └── example.yml     # 功能演示菜单
```

4. 进游戏执行 `/bm open main` 查看效果。

## 快速开始

1. 执行 `/bm create shop 4` 生成一个 4 行菜单模板（`menus/shop.yml`）。
2. 编辑 `menus/shop.yml`，把 `items` 下的物品改成你想要的格子。
3. 执行 `/bm reload`。
4. 执行 `/bm open shop` 打开。

## 菜单配置说明

### 菜单级字段

```yaml
title: '&8✦ &b服务器菜单 &8✦'   # 标题，支持 &颜色、&#RRGGBB 十六进制、{占位符}、%PAPI变量%
rows: 3                          # 行数 1~6，超出自动修正为 6
refresh: 20                      # 刷新间隔（tick），0 或省略 = 不刷新
permission: ''                   # 打开本菜单需要的权限，留空 = 任何人可开
open-sound: 'BLOCK_CHEST_OPEN 0.8 1.2'   # 打开音效，可省略
click-sound: 'UI_BUTTON_CLICK'           # 全局点击音效（格子单独配置的优先）
open-actions:                    # 打开时执行的动作
  - '[message] &a欢迎'
close-actions: []                # 关闭时执行的动作
items:
  ...
```

> 菜单标题里的 `{player}` / `%变量%` 在打开那一刻解析；需要标题跟着数据变化时，用 `[close]` + `[open]` 组合或玩家重开菜单。
> 物品名称 / lore / 动作内容在每次刷新时都会重新解析，配合 `refresh` 即可实时更新。

### 空格子 / 物品字段

`items` 下每个键就是格子的 ID（同一菜单内唯一，用于冷却区分），值是该格子的配置：

```yaml
items:
  shop_button:                    # 格子 ID，自定义
    slot: 13                      # 或 slots: '0-8,18-26'
    material: CHEST               # Bukkit Material 名称，写错会退回 STONE 并打警告
    amount: 1                     # 1 ~ 该材质最大堆叠数
    name: '&e&l商店'              # 支持 &、&#RRGGBB、{占位符}、%PAPI%
    lore:
      - '&7第一行'
      - ''
      - '&e点击打开'
    glow: true                    # 附魔光效（自动隐藏附魔行）
    custom-model-data: 1001       # 自定义模型数据
    skull-owner: '{player}'       # 仅 PLAYER_HEAD 有效，支持占位符
    unbreakable: false            # 无法破坏
    enchantments:                 # 附魔，键名用小写英文
      sharpness: 1
      unbreaking: 3
    flags:                        # 物品 flag
      - HIDE_ENCHANTS
      - HIDE_ATTRIBUTES
    permission: 'baimenu.demo.vip'      # 点击需要的权限（留空 = 所有人）
    no-permission-actions:              # 无权限时的反馈动作（不写则发默认提示）
      - '[message] &c你没有权限。'
    cooldown: 5                          # 点击冷却（秒），0 = 无冷却
    sound: 'ENTITY_PLAYER_LEVELUP'       # 本格子的点击音效，覆盖全局
    actions:
      left: [...]
      right: [...]
      any: [...]
```

### 槽位写法

`slot` 与 `slots` 二选一，`slots` 支持三种写法（也可混用，用逗号分隔）：

```yaml
slot: 13
slots: '0-8'          # 区间
slots: '0-8,18-26'    # 多段区间
slots: '4,13,22'      # 离散列表
slots: [0, 1, 2]      # YAML 列表
```

超出 `rows * 9 - 1` 的槽位会被忽略并在控制台打警告。

### 点击类型

`actions` 支持以下键，未配置具体键时回落到 `any`：

| 键 | 对应点击 |
|---|---|
| `left` | 左键 |
| `right` | 右键 |
| `shift-left` / `shift_left` | Shift + 左键 |
| `shift-right` | Shift + 右键 |
| `middle` | 中键 |
| `double-click` | 双击 |
| `number-key` | 数字键换物 |
| `drop` / `control-drop` | Q / Ctrl + Q |
| `any` | 以上全部（兜底） |

`actions` 也可以直接写成列表，等价于全部点击都执行：

```yaml
actions:
  - '[message] &a你好'
```

### 动作表

动作写成 `[类型] 内容`，不带方括号时默认按 `player`（玩家身份执行命令）处理。
内容支持 `{占位符}` 与 `%PAPI变量%`。

| 类型 | 说明 | 示例 |
|---|---|---|
| `message` / `msg` / `chat` | 给点击者发消息 | `[message] &a购买成功` |
| `player` / `command` / `cmd` | 玩家身份执行命令（默认类型） | `[player] spawn` |
| `console` | 后台执行命令 | `[console] give {player} diamond 1` |
| `op` | 临时 OP 执行命令，执行完恢复 | `[op] say hello` |
| `broadcast` / `bc` | 全服广播 | `[broadcast] &e{player} 打开了菜单` |
| `close` | 关闭当前菜单 | `[close]` |
| `open` | 打开另一个菜单（可带参数） | `[open] shop vip` |
| `refresh` | 立即刷新当前菜单 | `[refresh]` |
| `sound` | 播放音效，写法 `名字 [音量] [音调]` | `[sound] UI_BUTTON_CLICK 0.8 1` |
| `actionbar` | ActionBar 提示 | `[actionbar] &a已领取` |
| `title` | 标题，写法 `主标题\|副标题\|淡入\|停留\|淡出` | `[title] &b&l提示\|&7副标题\|10\|40\|10` |
| `connect` | BungeeCord / Waterfall 跨服 | `[connect] lobby` |

> `[connect]` 需要群组端（BungeeCord / Waterfall）且子服名为目标服务器名；Paper 单机不支持。

### 内置占位符

名称、lore、标题、消息、命令里都可以用：

| 占位符 | 含义 |
|---|---|
| `{player}` | 玩家名 |
| `{display_name}` | 玩家显示名（含称号等前缀） |
| `{uuid}` | 玩家 UUID |
| `{world}` | 所在世界名 |
| `{online}` | 当前在线人数 |
| `{max_players}` | 最大人数 |
| `{menu}` | 当前菜单 ID |
| `{arg1}` `{arg2}` … | `/bm open <菜单> <玩家> <参数...>` 传入的参数 |
| `{args}` | 全部参数用空格拼接 |

除内置占位符外，装了 PlaceholderAPI 就能直接用 `%player_level%`、`%vault_eco_balance%` 等变量。

## 配置文件

`plugins/BaiMenu/config.yml`：

| 键 | 默认值 | 说明 |
|---|---|---|
| `prefix` | `&8[&bBaiMenu&8] &r` | 插件消息前缀 |
| `cancel-bottom-clicks` | `true` | 菜单打开时是否禁止点击玩家自己的背包（防塞物品） |
| `default-open-sound` | `BLOCK_CHEST_OPEN 0.8 1.2` | 默认打开音效，留空不播放 |
| `default-click-sound` | 空 | 默认点击音效，留空不播放（格子 `sound` 优先） |
| `messages.*` | 见文件 | 全部提示文案，支持颜色代码 |

## 命令

| 命令 | 说明 | 权限 |
|---|---|---|
| `/baimenu open <菜单> [玩家] [参数...]` | 为自己或他人打开菜单 | `baimenu.use`；指定他人需 `baimenu.open.others` |
| `/baimenu <菜单>` | 直接打开菜单（等同于 open） | `baimenu.use` |
| `/baimenu list` | 列出全部已加载菜单 | `baimenu.admin` |
| `/baimenu reload` | 重载 config.yml 与 menus 目录 | `baimenu.admin` |
| `/baimenu create <菜单ID> [行数]` | 生成菜单模板文件 | `baimenu.admin` |
| `/baimenu close` | 关闭当前菜单 | `baimenu.use` |
| `/baimenu help` | 命令帮助 | `baimenu.use` |

别名：`/bm`、`/menu`。

## 权限

| 权限节点 | 说明 | 默认 |
|---|---|---|
| `baimenu.use` | 使用 `/baimenu` 打开菜单 | `true` |
| `baimenu.open.others` | 为其他玩家打开菜单 | `op` |
| `baimenu.admin` | 重载 / 创建 / 列表 | `op` |
| `baimenu.menu.*` | 通配所有菜单权限（菜单 `permission` 留空时无需） | `op` |

菜单文件里的 `permission` 与格子的 `permission` 是自由节点，例如 `baimenu.menu.shop`、`baimenu.demo.vip`，需要你在权限插件里自行授予。

## 常见问题

**Q：改了 YAML 没生效？**
执行 `/bm reload`。重载会关闭所有玩家当前打开的菜单。

**Q：控制台报 `material=XXX 无效`？**
材质名要用 Bukkit 的 Material 枚举名，例如 `GRAY_STAINED_GLASS_PANE`、`PLAYER_HEAD`、`DIAMOND_SWORD`。

**Q：`%player_level%` 原样显示？**
没装 PlaceholderAPI，或对应变量不存在。装 PAPI 后无需重启本插件。

**Q：点击没反应？**
检查 `actions` 是否写到了正确的点击键（例如只写了 `left`，右键不会有反应），以及格子是否设置了 `permission` / `cooldown`。

**Q：可以用物品作为菜单入口（右键物品打开菜单）吗？**
1.0.0 未内置该功能；可用其他命令插件把 `/bm open shop` 绑定到物品上。

**Q：支持 1.21.x 吗？**
编译目标是 1.20.1 API，只用了跨版本稳定的接口，1.21.x 可直接运行。若你用的服务端把声音改成了新 ID，按控制台警告换成对应音效名即可。

## 版本与更新记录

### 1.0.0

- 首个版本：YAML 无限菜单、1~6 行、多槽位、全套物品属性、按点击方式分流动作、权限 / 冷却 / 动态刷新、模板生成、热重载。
