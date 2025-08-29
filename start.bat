@echo off
echo ========================================
echo Web打印编辑器 - 启动脚本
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

echo 正在安装依赖...
echo 1. 安装根项目依赖...
call npm install
if errorlevel 1 (
    echo 错误: 根项目依赖安装失败
    pause
    exit /b 1
)

echo 2. 安装前端依赖...
cd frontend
call npm install
if errorlevel 1 (
    echo 错误: 前端依赖安装失败
    pause
    exit /b 1
)

echo 3. 安装后端依赖...
cd ../server
call npm install
if errorlevel 1 (
    echo 错误: 后端依赖安装失败
    pause
    exit /b 1
)

cd ..

echo.
echo ========================================
echo 依赖安装完成！
echo ========================================
echo.

echo 正在启动开发服务器...
echo 前端: http://localhost:3000
echo 后端: http://localhost:3001
echo.

echo 按 Ctrl+C 停止服务器
echo.

call npm run dev

pause 