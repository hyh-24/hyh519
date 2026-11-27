@echo off
chcp 65001 >nul
rem 姓名：黄煜涵 | 学号：24002120519 |
rem 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
rem 功能：一键启动后端服务（http://localhost:8519）

title hyh 课程项目后端
cd /d "%~dp0backend"

if not exist node_modules (
    echo [hyh] 未检测到依赖，正在安装...
    call npm install
)

echo [hyh] 正在启动后端服务：http://localhost:8519
node app.js

echo.
echo [hyh] 服务已停止，按任意键关闭窗口...
pause >nul
