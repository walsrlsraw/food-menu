# 啸啸的专属饭桌 🍳

> 一个温馨的家庭菜谱记录小程序，基于微信云开发。

## 功能

- **菜谱管理**：添加、编辑、删除菜谱，支持封面图上传、多分类标签、动态食材清单
- **分类筛选**：6 大场景式分类（家常热炒 / 硬菜大餐 / 汤羹粥品 / 凉拌冷盘 / 主食面点 / 烘焙甜品）
- **权限控制**：基于 OpenID 白名单，管理员可增删改，访客仅可浏览
- **时间排序**：按创建时间升降序，人性化时间显示（今天 / 昨天 / MM-DD / YYYY-MM-DD）
- **分享**：支持微信原生分享，可直接分享菜谱给好友

## 技术栈

- **前端**：微信小程序原生框架（WebView 模式，`style: v2`）
- **后端**：微信云开发 CloudBase
  - 云函数（4 个）：`getUserInfo`、`addRecipe`、`updateRecipe`、`deleteRecipe`
  - 云数据库：`recipes` 集合
  - 云存储：封面图上传

## 项目结构

```
├── app.js                          # 入口：云环境初始化、管理员状态
├── app.json                        # 全局配置
├── app.wxss                        # 全局样式 & CSS 变量
├── project.config.json             # 小程序项目配置
│
├── pages/
│   ├── index/                      # 首页：分类 Tab + 菜谱列表
│   │   ├── index.js
│   │   ├── index.wxml
│   │   └── index.wxss
│   ├── detail/                     # 详情页：食材清单 + 备注
│   │   ├── detail.js
│   │   ├── detail.wxml
│   │   └── detail.wxss
│   └── add-edit/                   # 添加/编辑页：表单
│       ├── add-edit.js
│       ├── add-edit.wxml
│       └── add-edit.wxss
│
├── cloudfunctions/
│   ├── getUserInfo/                # 获取用户 OpenID + 判断管理员
│   ├── addRecipe/                  # 添加菜谱（管理员权限校验）
│   ├── updateRecipe/               # 更新菜谱（管理员权限校验）
│   └── deleteRecipe/               # 删除菜谱（管理员权限校验）
│
└── utils/
    └── config.js                   # 全局常量：分类、排序、开发模式开关
```

## 快速开始

### 1. 准备工作

- 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 在微信公众平台注册小程序并获取 AppID
- 开通云开发（在小程序管理后台 → 开发 → 云开发）

### 2. 克隆项目

将项目导入微信开发者工具，填写你的 AppID。

### 3. 配置云环境

修改 `app.js` 中的云环境 ID：

```js
wx.cloud.init({
  env: '你的云环境ID',  // 如 cloud1-xxxxxxxxxxxxxxx
  traceUser: true
});
```

> 在微信开发者工具顶部 → 云开发 → 设置 → 环境设置 中可查看你的云环境 ID。

### 4. 创建数据库集合

在云开发控制台 → 数据库 → 添加集合：

| 集合名 | 权限 |
|--------|------|
| `recipes` | 读：所有人 / 写：仅创建者 |

### 5. 获取你的 OpenID（首次部署）

1. 右键 `cloudfunctions` 文件夹 → 「当前环境」→ 选择你的云环境
2. 右键 `cloudfunctions/getUserInfo` → 「上传并部署：云端安装依赖」
3. 编译运行小程序，打开控制台（Console），复制打印的 OpenID

### 6. 配置管理员白名单

打开这 4 个云函数文件，将 `ADMIN_OPENIDS` 数组中的占位符替换为真实 OpenID：

- `cloudfunctions/getUserInfo/index.js`
- `cloudfunctions/addRecipe/index.js`
- `cloudfunctions/updateRecipe/index.js`
- `cloudfunctions/deleteRecipe/index.js`

```js
const ADMIN_OPENIDS = [
  '你的OpenID',      // 管理员 1
  '配偶的OpenID'     // 管理员 2（可选）
];
```

### 7. 部署全部云函数

逐个右键每个云函数文件夹 → 「上传并部署：云端安装依赖」。

### 8. 关闭开发模式

确认一切正常后，将 `utils/config.js` 中的 `DEV_MODE` 设为 `false`：

```js
const DEV_MODE = false;
```

> `DEV_MODE = true` 时跳过云函数验证，始终以管理员身份运行，方便本地调试。

## 数据库 `recipes` 集合字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | string | 自动生成 |
| `name` | string | 菜名 |
| `coverImg` | string | 封面图 cloud:// 地址 |
| `category` | string[] | 分类标签数组 |
| `ingredients` | object[] | 食材列表 `[{name, amount}]` |
| `remark` | string | 备注 |
| `isPublic` | boolean | 是否公开 |
| `createTime` | date | 创建时间 |
| `updateTime` | date | 更新时间 |

## 分类列表

| 分类 | 说明 |
|------|------|
| 家常热炒 | 日常快炒、下饭菜 |
| 硬菜大餐 | 红烧、炖煮、宴客菜 |
| 汤羹粥品 | 煲汤、甜汤、粥 |
| 凉拌冷盘 | 凉拌菜、沙拉、卤味 |
| 主食面点 | 米饭、面条、饺子、馒头 |
| 烘焙甜品 | 蛋糕、饼干、甜点 |

## License

MIT
