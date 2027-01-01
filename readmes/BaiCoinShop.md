# BaiCoinShop

烟雨币商城，适用于使用 PlayerPoints、CrazyCrates 和 LuckPerms 的监狱玩法。支持三种实体钥匙、六档 30 天会员和独立订单记录。

## 玩家使用

输入 `/yyshop` 打开商城。左键购买一把钥匙，右键选择十一把的优惠包。点击会员可查看本次开通的档位和价格。只有在确认页左键确认才提交购买。

请为实体钥匙留一个空格。若已付款后掉线或背包满，重新上线并腾出空间后可用 `/yyshop claim` 核对领取，不会再次扣款。提示需要人工核对时，请将订单号交给管理员。

## 服主使用

适配 Spigot 1.8.8 兼容端及内置 SQLite 驱动，目标依赖为 PlayerPoints 3.3.5、CrazyCrates 1.10.2.2、LuckPerms 5.5.95。单服使用，仅支持 PlayerPoints 本地 SQLite 和启用交易记录的默认表结构。需要对应的 Vote、Rare、Legendary 供应箱。会员礼包、矿区及拍卖权益需要配套的 Essentials、QuickSell 和 CrazyAuctions，返回按钮使用 `/menu`。

备份数据后停服部署，移除旧商城购买脚本和重复指令，原菜单转为玩家执行 `yyshop`。请先在维护环境核对流水和到账，再对外开放。

管理员权限为 `baicoinshop.admin`。使用 `/baicoinshop orders [玩家]` 查询订单，`/baicoinshop pause` 暂停商城，`/baicoinshop resume` 恢复。异常中断时，先核对扣款及物品或权限的实际发放情况，再人工处理，避免重复补发。
