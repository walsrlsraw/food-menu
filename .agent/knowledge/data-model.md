# 数据模型

## 集合：`recipes`

菜谱记录，存储在云数据库 CloudBase 中。

### 字段定义

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | MongoDB ObjectID，创建时自动生成 |
| `name` | string | ✅ | 菜名，最长 50 字符 |
| `coverImg` | string | ❌ | 封面图 `cloud://` 地址，由 `wx.cloud.uploadFile` 返回 |
| `category` | string[] | ✅ | 分类标签数组，至少 1 项，值来自 `CATEGORIES` 常量 |
| `ingredients` | object[] | ❌ | 食材列表 `[{name: string, amount: string}]`，可空数组 |
| `remark` | string | ❌ | 备注/小贴士，最长 500 字符 |
| `isPublic` | boolean | ✅ | 固定为 `true`，无私有菜谱功能 |
| `createTime` | date | 自动 | 创建时间，`db.serverDate()` |
| `updateTime` | date | 自动 | 最近更新时间，每次修改时刷新 |

### 分类枚举

`utils/config.js` 中定义，共 6 项：

```
家常热炒 | 硬菜大餐 | 汤羹粥品 | 凉拌冷盘 | 主食面点 | 烘焙甜品
```

### 索引建议

- `category` 数组字段：已通过 `db.command.in()` 查询
- `createTime` 排序字段：已有降序/升序查询
- 数据量小时无需额外索引

### 权限配置

云开发控制台 → 数据库 → recipes → 权限设置：
- **读**：所有用户可读
- **写**：仅创建者可写

实际的增删改操作通过云函数执行（云函数有管理员校验），因此写权限的"仅创建者"设置主要用于兜底安全。
