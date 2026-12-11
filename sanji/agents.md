# agents.md

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，所有接口以 `/api/` 为前缀，端口固定为 8519。
- 使用 `express.static` 托管 `frontend/` 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：`npm config set registry https://registry.npmmirror.com`
- 后端依赖安装：`npm i 包名`
- 数据库：MySQL（用户名 root、密码：Hyhjy2824@）
- 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），不得出现在代码或 AGENTS.md 中；`.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `hyh_` 开头
- 每个文件头部包含注释块：
  ```
  姓名：黄煜涵 | 学号：24002120519 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
  ```

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `hyh_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `backend/hyh_interface.md`：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `backend/hyh_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外，添加完然后根据规则进行调整

---

## sanji 项目目录约定（历史）

```
sanji/
├── index.html          # 首页（一级）
├── search.html          # 搜索页
├── search-result.html    # 搜索结果页（二级列表）
├── detail.html          # 商品详情页（三级）
├── service.html         # 服务页
├── favorites.html       # 收藏页
├── mine.html            # 个人中心（我的）
├── login.html           # 登录/注册页
├── register.html        # 注册页
├── admin.html           # 后台管理页（单独计算）
├── agents.md            # 本文件
├── README.md            # 项目说明
├── assets/
│   ├── css/             # huangyuhan.css（前台）、admin.css（后台）、iconfont.css
│   ├── js/              # api.js、app.js、products.js、admin.js
│   ├── img/             # 本地 SVG 插画
│   └── fonts/           # iconfont 字体文件
├── server/
│   ├── server.js         # 后端入口
│   ├── seed.js           # 种子数据脚本
│   ├── seed.json         # 种子数据
│   ├── dump.js           # 数据库导出脚本
│   └── data/zz.db       # SQLite 数据库
└── docs/
    ├── 24002120519-黄煜涵-interface.md    # 接口文档
    ├── 24002120519-黄煜涵-database.md    # 数据库文档
    ├── 24002120519-黄煜涵-prompt.md      # 提示词记录
    ├── schema.sql
    └── data.sql
```

## sanji 项目代码风格（历史）

- 使用 `const` / `let`，不使用 `var`
- 箭头函数与模板字符串优先
- 异步请求统一走 `assets/js/api.js` 封装的 `ZZApi`，自动处理在线/离线降级
- 接口返回统一格式：`{ code: 0, message: 'ok', data: {...} }`
- 错误码：`0` 成功；`401` 未登录；`403` 无权限；`400` 参数错误
- 前台页面脚本采用 IIFE 封装，避免全局污染

## Git 提交约定

- 提交信息使用 Conventional Commits 前缀：`feat:`、`fix:`、`docs:`、`style:`、`refactor:`
- 每完成一个功能提交一次，禁止一次性 push
- 远程仓库：GitHub `https://github.com/hyh-24/hyh519`，分支 `main`
