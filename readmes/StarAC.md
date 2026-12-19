# StarAC

> 轻量级 Minecraft 反作弊插件 · Paper 1.21.11 · 作者 **XueBaiXD**

## 简介

StarAC 是一个基于**数据包层**的移动/战斗反作弊插件,检测项设计参考开源项目
[GrimAC](https://github.com/GrimAnticheat/Grim)(GPLv3)的检查体系,全部代码为本项目原创实现。

核心是 **Simulation(模拟移动)** 检测:服务端逐刻模拟玩家物理(重力、摩擦、碰撞、流体),
与客户端上报的位置比对,偏差(优势值)累计超阈值即判定。单这一项就能覆盖飞行、加速、
物理类客户端(如 Speed/Fly/NoFall/Step 等)的大部分作弊场景,是 GrimAC 的核心思路。

## 功能特性

### 模拟检测(Simulation)
- 逐刻物理模拟:重力 0.08、垂直阻力 0.98、地面摩擦(冰 0.98 / 蓝冰 0.989 / 粘液块 0.8)、
  地面/空中不同加速度(0.21600002/friction³ vs 疾跑 0.026 / 普通 0.02)
- 跳跃:0.42 初速度,疾跑跳跃额外 +0.2 水平
- 优势值平滑累计 + 衰减,避免单次网络抖动误判
- 依赖 1.21.2+ 的 `PLAYER_INPUT` 数据包获取真实输入方向(前后/左右/跳跃/潜行/疾跑)

### 移动类
| 检测项 | 说明 |
| --- | --- |
| Simulation | 模拟移动(核心) |
| Flight | 空中停留超时 |
| Speed | 水平速度超限(带缓冲衰减) |
| Velocity | 击退抗性(抗性外挂) |
| Phase | 穿墙(路径包围盒与实心方块求交) |
| GroundSpoof | 地面状态欺骗 |
| Timer | 游戏加速(包节奏) |
| NoSlow | 使用物品时未减速 |
| NoFall | 长距离下落后的异常落地(仅告警) |
| InventoryMove | 打开容器界面时持续移动(仅告警) |
| FastPlace | 一秒内放置过多方块 |
| InvalidMove | 非法坐标、NaN、无穷值、极端瞬移 |
| BlockReach | 生存模式方块交互距离异常 |
| NoSwing | 攻击时长期缺少挥手包 |
| FastUse | 使用物品释放过快(默认关闭) |
| Sprint | 使用物品/潜行时异常疾跑 |

### 战斗类
| 检测项 | 说明 |
| --- | --- |
| Reach | 攻击距离(3.05 格容差) |
| Hitbox | 视线射线与目标碰撞箱(扩展 0.1005) |
| KillAura | 攻击瞬间转角异常 |
| Rotation | 攻击附近的极端瞬时转角(仅告警) |
| NoSwing | 攻击包与挥手包序列异常 |
| BlockReach | 方块交互超出合理距离 |
| AutoClicker | CPS 上限 + 点击间隔方差分析 |
| AutoBlock | 攻击同时使用物品(自动格挡) |

### 方块类
| 检测项 | 说明 |
| --- | --- |
| FastBreak | 挖掘耗时低于理论最短 |
| BreakAura | 极短时间切换多个挖掘目标 |
| Nuker | 短时间破坏数量异常 |
| Scaffold | 放置频率异常 / 未看向放置面 |

### 数据包类
| 检测项 | 说明 |
| --- | --- |
| BadPackets | 重复疾跑/潜行包、同刻多飞行包 |

### 社区与客户端
- 聊天违禁词过滤：匹配后取消消息并按配置临时禁言
- 客户端标识观察：记录/告警可疑客户端标识，不单独作为作弊证据
- 高版本数据包监听：支持 1.21.11 PacketEvents 2.7.0

### 其他
- 交易(Transaction/Ping-Pong)超时踢出,防止扣包绕过检测
- 回弹(Setback):取消移动包并传送回最后合法位置
- **MySQL 存储**:记录玩家作弊封禁历史,支持多服共享
- **阶梯递增封禁**:1h → 12h → 1d → 7d → 30d → 90d → 180d → 365d
- 中文警报、中文配置、中文指令
- 按检测项独立配置:enabled / alertvl / cancelvl / setbackvl

## 自动封禁(阶梯时长)

### 会封禁吗?

**会**。当玩家总 VL 达到 `punish.auto-ban.vl`(默认 20)时:

1. 查询 MySQL 中该玩家的**历史封禁次数**
2. 按次数从 `durations` 列表取对应时长
3. 执行封禁命令(默认 `tempban %player% %duration% %reason%`,兼容 LiteBansX)

默认阶梯:

| 第几次 | 时长 |
| --- | --- |
| 1 | 1 小时 |
| 2 | 12 小时 |
| 3 | 1 天 |
| 4 | 7 天 |
| 5 | 30 天 |
| 6 | 90 天 |
| 7 | 180 天 |
| 8+ | 365 天 |

配置示例:

```yaml
punish:
    auto-ban:
        enabled: true
        vl: 20
        command: "tempban %player% %duration% %reason%"
        reason: "使用作弊客户端 (StarAC)"
        durations: ["1h", "12h", "1d", "7d", "30d", "90d", "180d", "365d"]
```

占位符:`%player%` 玩家名 · `%duration%` 时长 · `%reason%` 原因 · `%count%` 第几次

> 若服务端使用其他封禁插件,把 `command` 改成对应语法即可
> (如 `ban %player% %reason%` 或 `litebans:tempban %player% %duration% %reason%`)。

### MySQL 存储

```yaml
database:
    enabled: true
    host: "127.0.0.1"
    port: 3306
    database: "starac"
    username: "root"
    password: ""
    use-ssl: false
    pool-size: 4
```

启动时自动建表(2 张):

- `starac_punishments` — 每个玩家的累计次数、最后封禁时间/时长/原因
- `starac_history` — 每次封禁的流水记录

数据库未启用或连接失败时**自动降级为内存计数**(重启后清零),插件功能不受影响。
所有数据库操作异步执行,不阻塞主线程。

## 环境要求

| 项目 | 要求 |
| --- | --- |
| 服务端 | Paper 1.21.11(或同 API 版本) |
| Java | 21+(编译目标 Java 17 字节码) |
| 前置插件 | **PacketEvents 2.7.0+** |

## 安装

1. 把 `PacketEvents` 放入 `plugins/`
2. 把 `StarAC-x.x.x-xxxxxx.jar` 放入 `plugins/`
3. 重启服务器,自动生成 `plugins/StarAC/config.yml`

## 指令与权限

```
/starac reload        重载配置
/starac alerts        开关个人警报
/starac info <玩家>   查看玩家 VL、封禁次数、下次封禁时长
/starac checks        列出检测项
/starac resetban <玩家>  重置该玩家的封禁次数
```

| 权限 | 说明 | 默认 |
| --- | --- | --- |
| starac.admin | 使用管理命令 | OP |
| starac.alerts | 接收作弊警报 | OP |
| starac.bypass | 绕过所有检测 | false |

## 配置说明

`config.yml` 全中文注释,按检测项分组。几个关键项:

```yaml
thresholds:
    simulation:
        threshold: 0.05       # 模拟优势阈值(方块),建议 0.03~0.08
        max-ceiling: 3.0      # 累计上限
        decay: 0.98           # 每秒衰减
```

误判调优建议:先只开 `Simulation` 观察日志,确认无误判后再逐项开启。
`cancelvl` / `setbackvl` 设 `-1` 可关闭取消/回弹行为。

### 最简单配置

一般只改下面三项即可：

```yaml
checks:
    Speed:
        enabled: true
    Rotation:
        enabled: true
    NoFall:
        enabled: true
```

- `enabled: true/false`：开关检测。
- `alertvl`：累计多少次后提示管理员，数值越小越敏感。
- `cancelvl`、`setbackvl`：建议先设为 `-1`，观察一段时间后再启用。
- `thresholds`：高级调节项，通常保持默认即可。

## 构建

```bash
mvn clean package
```

产物:`target/StarAC-1.0.0-<6位随机后缀>.jar`

构建流程(与同工作区 LiteBansX / BaiReplay 一致):
1. 编译(Java 17 字节码)
2. 打包 thin jar
3. **ProGuard 7.7.0 混淆**(类重命名为 `com.xuebaixd.starac.a/b/c...`,主类与事件方法保留)
4. Antrun 生成 6 位随机后缀文件名

## 开源与致谢

- 检测项设计参考 [GrimAC](https://github.com/GrimAnticheat/Grim)(GPLv3)
- 构建混淆流程参考本工作区 LiteBansX / BaiReplay
