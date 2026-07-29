# 代码编写规范

## 文件组织

```
pages/<page-name>/
├── <page-name>.js     # 页面逻辑
├── <page-name>.wxml   # 页面模板
├── <page-name>.wxss   # 页面样式
└── <page-name>.json   # 页面配置
```

- 页面目录名使用 kebab-case：`add-edit`、`detail`
- 云函数放在 `cloudfunctions/<functionName>/index.js`
- 全局工具放在 `utils/` 目录

## JavaScript

- 变量/函数名使用 camelCase：`loadRecipes`、`isAdmin`
- 常量使用 UPPER_SNAKE_CASE：`DEV_MODE`、`CATEGORIES`
- Page 实例方法保持顺序：data → 生命周期 → 事件处理 → 工具方法
- 异步操作统一使用 `async/await`，禁止回调嵌套
- 数据库操作失败必须 `console.error` + 用户友好 toast

## WXML

- 条件渲染使用 `<block wx:if>` 包裹多节点
- 循环必须指定 `wx:key`（优先使用 `_id`，列表项用 `*this` 兜底）
- 禁止使用 `<wx:loading>` 等无效组件名，正确用法是 `<loading>`
- 事件绑定统一使用 `bindtap` / `bindinput`，不用 `catch` 前缀（除非确需阻止冒泡）

## WXSS

- 全局颜色/尺寸使用 CSS 变量，定义在 `app.wxss` 的 `page` 选择器中
- 变量命名：`--color-<用途>-<变体>`，如 `--color-primary`、`--color-text-secondary`
- 布局优先使用 flexbox，**禁止使用 `display: grid` 和 `gap` 属性**（微信部分版本不兼容）
- 间距替代方案：`margin-left` / `margin-right` 代替 `gap`
- 单位使用 `rpx`（响应式像素），1rpx = 屏幕宽度 / 750

## 全局常量

所有可配置项集中在 `utils/config.js`：
- 分类数组、排序选项、云路径等业务常量
- `DEV_MODE` 开关控制是否跳过云函数验证
