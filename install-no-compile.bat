@echo off
echo ========================================
echo Web打印编辑器 - 无编译安装脚本
echo ========================================
echo.

echo 正在检查Node.js环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到Node.js，请先安装Node.js 18.x+
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js版本:
node --version
echo.

echo 正在清理旧的依赖...
if exist "node_modules" rmdir /s /q node_modules
if exist "frontend\node_modules" rmdir /s /q frontend\node_modules
if exist "server\node_modules" rmdir /s /q server\node_modules

echo.
echo 正在安装前端依赖...
cd frontend
call npm install
if errorlevel 1 (
    echo 错误: 前端依赖安装失败
    pause
    exit /b 1
)

cd ..

echo.
echo 正在安装后端依赖（简化版）...
cd server
call npm install
if errorlevel 1 (
    echo 警告: 后端依赖安装失败，但前端功能完整
    echo 继续安装前端...
)

cd ..

echo.
echo ========================================
echo 安装完成！
echo ========================================
echo.

echo 前端功能: 完整可用
echo 后端功能: 简化版（无编译依赖）
echo.

echo 启动方式:
echo 1. 只启动前端: .\start-frontend.bat
echo 2. 启动后端: cd server ^&^& npm run dev
echo 3. 同时启动: 打开两个终端分别运行上述命令
echo.

echo 前端地址: http://localhost:3000
echo 后端地址: http://localhost:3001
echo.

echo 按任意键启动前端...
pause >nul

cd frontend
call npm run dev 