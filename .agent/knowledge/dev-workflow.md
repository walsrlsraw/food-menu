# 开发工作流

## 环境要求

- 微信开发者工具（基础库 ≥ 2.2.3）
- 已开通云开发的小程序 AppID
- Node.js（云函数本地调试时需要）

## 项目启动

```bash
# 1. 用微信开发者工具打开项目根目录
# 2. 填写 app.json 中的 AppID（或使用测试号）
# 3. 配置 app.js 中的云环境 ID
```

## 开发模式

```js
// utils/config.js
const DEV_MODE = true;   // 开发调试：跳过云函数，浏览器可直接操作数据库
const DEV_MODE = false;  // 生产模式：所有操作经云函数校验
```

**日常开发建议始终保持 `DEV_MODE = true`**，仅在以下情况切回 `false`：
- 测试云函数权限逻辑
- 正式发布上线

## 本地调试

1. 设置 `DEV_MODE = true`
2. 确保已在云开发控制台创建 `recipes` 集合并配置权限
3. 编译运行 → 可直接添加/编辑/删除菜谱

## 云函数部署

```
1. 关联环境：右键 cloudfunctions 文件夹 → "当前环境" → 选择云环境
2. 逐个部署：右键每个云函数子文件夹 → "上传并部署：云端安装依赖"
3. 首次部署需先部署 getUserInfo，运行小程序获取 OpenID
4. 将 OpenID 填入 4 个云函数的 ADMIN_OPENIDS 数组
5. 重新部署全部云函数
```

## 文件修改要点

| 操作 | 涉及文件 | 注意事项 |
|------|----------|----------|
| 改分类 | `utils/config.js` 的 `CATEGORIES` | 旧数据中分类名不会自动迁移 |
| 改样式 | `app.wxss` + 对应页面 `*.wxss` | 禁止 `grid`/`gap`，用 flexbox 替代 |
| 改权限逻辑 | 4 个云函数 `index.js` | 改后必须重新部署云函数 |
| 改页面文案 | `*.wxml` + `*.js` 的 toast 文本 | 保持活泼的 emoji 风格 |

## 目录约定

```
d:\lockezheng\food-menu\
├── pages/              # 页面（3 个）
├── cloudfunctions/     # 云函数（4 个）
├── utils/              # 工具
├── components/         # 组件（暂无）
├── .agent/             # AI 开发规范（本项目）
│   ├── rules/          #   必遵守则
│   └── knowledge/      #   参考知识
├── .gitignore
└── README.md
```
