# 课程项目（hyh）

- 姓名：黄煜涵
- 学号：24002120519
- 项目名称：待定
- 项目类别：自选

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（无第三方库、无 CDN）
- 后端：Node.js + Express（RESTful + MVC，接口前缀 `/api`，端口 8519）
- 数据库：MySQL

## 目录结构

```
hyh/
├── frontend/           # 静态页面（由 Express 托管）
│   ├── css/
│   ├── js/
│   ├── fonts/
│   ├── images/
│   └── index.html
├── backend/            # Node.js + Express 服务
│   ├── config/         # 数据库连接等配置
│   ├── controllers/    # 控制器
│   ├── models/         # 数据模型
│   ├── routes/         # 路由
│   ├── .env            # 数据库凭据（不提交）
│   ├── hyh_interface.md
│   ├── hyh_database.md
│   └── app.js
├── hyh_prompt.md       # 开发指令记录
├── AGENTS.md
└── readme.md
```

## 运行方式

```bash
# 后端
cd backend
npm install
npm start
```

浏览器访问 `http://localhost:8519`。
