# 转转 · 二手交易平台（移动端）

《高级网页设计I》三级项目 · 黄煜涵 24002120519

## 项目概况

以「转转 App」为模仿对象，完成一个移动端（基准宽度 430px）二手交易网站的 8 个前台页面、1 个后台管理页，以及一套 Node.js + SQLite 的真实后端接口。

- 前台：首页、搜索页、搜索结果页、商品详情页、服务页、收藏页、我的、登录页
- 后台：仪表盘（Canvas 图表）、商品 / 用户 / 收藏记录三个实体的增删改查、搜索与分页、未登录拦截
- 数据：16 件商品、3 个演示用户、4 条收藏记录

## 技术架构

| 层 | 技术 |
| --- | --- |
| 结构 | HTML5（语义标签 + `data-*` 钩子） |
| 样式 | CSS3（Flex / Grid / 变量 / 过渡动画），无 UI 框架 |
| 交互 | 原生 JavaScript（IIFE + Promise + fetch + URLSearchParams + localStorage） |
| 后端 | Node.js 原生 `http` 模块（无第三方依赖） |
| 数据库 | SQLite（Node 内置 `node:sqlite`），文件 `server/data/zz.db` |
| 图标 | iconfont.cn 字体图标（本地 woff/ttf）+ 手绘 SVG |
| 图片 | 全部为本地手绘 SVG，无外部 CDN |

## 本地运行

本项目统一使用 **8519 端口**（hyh Express 主后端），通过代理转发 sanji 接口。

```bash
# 启动 hyh 主后端（8519）
cd hyh/backend && node app.js
```

- 前台：`http://localhost:8519/sanji/index.html`
- 后台：`http://localhost:8519/sanji/admin.html`（账号 `admin` / `admin123`）

仅前台静态演示：直接双击 `index.html` 打开。此时接口不可用，页面自动降级使用 `assets/js/products.js` 中的本地数据，功能仍可完整演示。

## 页面与接口

前台 8 页：`index / search / search-result / detail / service / favorites / mine / login`

接口 6 个：`GET /api/products`、`GET /api/products/:id`、`GET /api/search`、`POST /api/login`、`POST /api/register`、`GET /api/stats`，另有收藏、退出登录与后台管理接口，详见 `docs/接口文档.md`。

## 目录说明

- `assets/css/huangyuhan.css`：前台设计系统与页面样式
- `assets/css/admin.css`：后台管理样式
- `assets/css/iconfont.css`：iconfont 字体图标映射
- `assets/js/app.js`：前台公共脚本（图标、底栏、瀑布流、详情渲染、搜索、收藏）
- `assets/js/api.js`：前端接口层（fetch + 离线兜底）
- `assets/js/products.js`：离线兜底商品数据
- `assets/js/admin.js`：后台管理脚本
- `server/server.js`：后端服务与全部接口
- `server/seed.js` / `server/dump.js`：种子数据生成 / 数据库导出
- `docs/`：接口文档、数据库文档、提示词记录、截图

## 文档

- 接口文档：`docs/接口文档.md`
- 数据库文档：`docs/数据库文档.md`（建表 `docs/schema.sql`、测试数据 `docs/data.sql`）
- 提示词记录：`docs/提示词记录.md`
- 开发约定：`agents.md`
