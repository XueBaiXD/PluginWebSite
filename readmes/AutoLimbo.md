# AutoLimbo

作者：**XueBaiXD** · 版本：**1.0.0**

Velocity 插件：玩家从子服务器被踢出时，通过 Velocity 的 `KickedFromServerEvent.RedirectPlayer` 转送至指定服务器，支持来源服务器黑名单。

## 环境与构建

- 编译：JDK 17 或更新版本、Maven 3.8+。
- API 编译目标：Velocity 3.3.0-SNAPSHOT；运行 Java 版本以所用 Velocity 版本的要求为准。
- 在项目目录执行 `mvn clean package`。
- 成功后产物为 `target/AutoLimbo-1.0.0.jar`。
- 构建仅获取编译 API、测试库和 Maven 构建插件，不需要下载 Velocity 核心，不会创建或启动服务端。
- `mvn test` 只运行配置及转服条件的单元测试，不启动 Minecraft 或 Velocity。

**交付验证状态：** 已使用本机 JDK 21 与 IDEA 内置 Maven 完成编译及单元测试：`Tests run: 10, Failures: 0, Errors: 0`，产物为 `target/AutoLimbo-1.0.0.jar`。编译仅报告一处 `Subscribe.order()` 过时 API 警告，属 Velocity 新版标记，功能不受影响。未进行真实服务端测试，交付时也无需创建或启动服务端。

## 安装

1. 将构建的插件 JAR 放入已有 Velocity 代理的 `plugins` 目录，**不是子服的 plugins 目录**。
2. 确保目标服务器已在已有 `velocity.toml` 的 `[servers]` 中注册，例如名称为 `limbo`。
3. 插件首次启动会生成 `plugins/autolimbo/config.properties`。
4. 配置目标服务器和黑名单，然后在代理控制台执行 `autolimbo reload`，或由有权限的玩家执行 `/autolimbo reload`。

本插件不创建 Limbo 实例，也不提供虚拟服务器；目标可以是已有大厅或独立 Limbo 服务。

## 配置

默认配置见 config.properties（随 JAR 提供）。使用 UTF-8 编辑。

```properties
enabled=true
target-server=limbo
blacklist=auth,login
redirect-during-connect=false
```

| 配置项 | 说明 |
| --- | --- |
| `enabled` | 是否启用，严格填写 `true` 或 `false` |
| `target-server` | Velocity 已注册的目标服务器名称，不是地址 |
| `blacklist` | **来源子服**黑名单，英文逗号分隔；留空不限制，不区分大小写 |
| `redirect-during-connect` | 是否处理连接子服期间的拒绝；默认 `false`，仅处理已进入子服后的踢出 |

例如 `blacklist=auth,login` 表示从 auth 或 login 被踢出的玩家不由 AutoLimbo 转送；不是禁止玩家前往这两台服务器。

## 命令与权限

- `/autolimbo reload`：重新加载配置。
- 权限：`autolimbo.admin`，请通过代理端权限系统授予管理员。
- 配置校验失败时保留旧配置；首次启动失败时不启用自动转服，修复后可以用重载命令恢复。
- 开启功能时会校验目标名称是否已注册；这不代表目标服务器在线。

## 行为与限制

- 从目标服务器本身被踢出时不再次转回，避免循环。
- 黑名单、禁用状态和默认不处理的连接阶段拒绝均保留原事件结果，不强制断开玩家；Velocity 或其他插件仍可能执行自己的回退策略。
- 目标不可用时，由 Velocity 处理转服失败；本插件不持续重试，也不能保证玩家一定留在线上。
- 仅处理 Velocity 发布的子服踢出事件；玩家主动退出、代理主动断开以及未产生该事件的网络故障不在处理范围内。
- 对普通子服踢出（含子服中的管理踢出或封禁踢出）不区分原因，都会尝试转送。需要维持直接断开行为的子服应加入黑名单。默认连接阶段拒绝不处理。
- 正常的插件转服、菜单转服或 `/server` 转服不属于子服踢出，不会仅因离开旧子服而触发 AutoLimbo。
- 本插件在事件 LAST 顺序处理；如果此前已有 `RedirectPlayer`（转服）或 `Notify`（留服通知）结果，则保持原结果，不抢占转服。该规则也会保留 Velocity 自身提供的这类结果。
- 非连接阶段的踢出事件若来自玩家已经离开的旧子服，将忽略。
- 默认保持 `redirect-during-connect=false`，避免转服期间被目标子服拒绝后改送 Limbo。
- 同样使用 LAST 或更晚修改事件的插件仍可能冲突，无法保证任意第三方插件组合兼容。`DisconnectPlayer` 既可能是默认结果，也可能由其他插件设置，无法仅凭其类型区分意图；需要强制断开的来源子服应加入黑名单。
