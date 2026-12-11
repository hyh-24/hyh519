# AGENTS.md

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 8519。
- 使用 `express.static` 托管 `frontend/` 静态资源目录。
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  `npm config set registry https://registry.npmmirror.com`
- 后端依赖安装：`npm i 包名`
- 数据库：MySQL（用户名 root、密码见 `backend/.env`）
- 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），
  不得出现在代码或 AGENTS.md 中；`.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `hyh_` 开头
- 每个文件头部包含注释块：
  ```
  姓名：黄煜涵 | 学号：24002120519 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
  ```

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `hyh_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `backend/hyh_interface.md`：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- `backend/hyh_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，
  `code=0` 表示成功，非 0 表示失败

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；
  文件名包含 `detail` 的页面除外

---

## 三级项目（转转二手交易平台）约定

> 来源：`sanji/agents.md`，项目已融合至 `hyh/sanji/` 目录。
> 项目：转转（二手交易平台）移动端网站 · 《高级网页设计I》三级项目
> 作者：黄煜涵　学号：24002120519　时间：2026-11

### 命名约定

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| 数据表 | 姓拼音 `hyh_` + 实体名，下划线分隔 | `hyh_product`、`hyh_user`、`hyh_favorite` |
| 后端函数 | `hyh` + 驼峰 | `hyhHashPassword`、`hyhSeedDatabase`、`hyhSendJson` |
| 前端接口对象 | `ZZApi` + 方法名小驼峰 | `ZZApi.list()`、`ZZApi.detail()`、`ZZApi.search()` |
| HTML 语义类名 | `hyh-` + 短横线（block--modifier 风格） | `.hyh-p-card`、`.hyh-res-item`、`.hyh-brand-card` |
| CSS 变量 | `--hyh-` + 语义名 | `--hyh-brand`、`--hyh-tab-h` |
| 前端函数 / 变量 | `Hyh` + 驼峰 | `HyhRenderProducts`、`HyhInitBanner`、`HyhICONS` |
| 页面状态属性 | `data-*` | `data-products`、`data-result-list`、`data-detail-fav` |
| 本地存储键 | `zz_` + 业务名 | `zz_user`、`zz_favorites`、`zz_token`、`zz_admin_token` |
| 图片素材 | 名词 + 短横线 + `.svg` | `phone-pink.svg`、`tablet-dark.svg` |

### 目录约定

```
sanji/
├── index.html / search.html / search-result.html / detail.html
├── service.html / favorites.html / mine.html / login.html   # 前台 8 页
├── admin.html                                              # 后台管理（单独计算）
├── agents.md  README.md
├── assets/
│   ├── css/     style.css / iconfont.css / admin.css
│   ├── js/      app.js / api.js / products.js / admin.js
│   ├── img/     本地 SVG 插画（禁止外链）
│   └── fonts/   iconfont.woff / iconfont.ttf
├── server/      server.js / seed.js / dump.js / data/zz.db
└── docs/        接口文档、数据库文档、提示词记录、schema.sql、data.sql、shots/
```

- 前台页面一律放在根目录，便于直接 `index.html` 打开；资源全部相对路径引用。
- 后端只放在 `server/`，与前台完全分离，前台通过 `fetch('/api/...')` 访问。
- 所有静态资源本地化，**不允许出现任何 CDN 链接**。

### 代码风格

1. 使用原生 ES6+（`let`/`const`、箭头函数、模板字符串、`async`/`await`、可选链、解构），不用框架、不用构建工具。
2. 每个 JS/CSS 文件头必须写明：文件名用途、作者、学号、时间。
3. 缩进 2 空格，字符串优先单引号，语句结尾带分号。
4. JS 使用 IIFE 包裹，避免全局污染；对外只暴露 `window.ZZ` 与 `window.ZZApi`。
5. 接口统一返回 `{ code, message, data }`，`code === 0` 表示成功，401 表示未登录。
6. 注释只写在业务关键处（数据结构、鉴权、排序规则），不写无意义注释。

### 数据与接口约定

- 前台数据统一经 `assets/js/api.js` 获取；服务不可用（file:// 直接打开）时降级到 `assets/js/products.js` 本地数据，保证离线可演示。
- 详情页统一使用 `detail.html?id=商品ID` 传参，禁止为每个商品单独写页面。
- 后台接口 `/api/admin/*` 必须携带 `Authorization: Bearer <token>`，未登录返回 401。

### Git 提交约定

- 提交信息使用 `feat:` / `fix:` / `docs:` / `style:` 前缀，一次提交对应一个功能点。
- 禁止提交 `node_modules`、`.env`、数据库临时日志（`*-journal`）。
