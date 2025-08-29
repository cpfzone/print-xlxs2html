@echo off
echo ========================================
echo Web打印编辑器 - 简化安装脚本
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
echo ========================================
echo 前端依赖安装完成！
echo ========================================
echo.

echo 正在启动前端开发服务器...
echo 前端: http://localhost:3000
echo.

echo 注意: 后端服务暂时不可用，但前端功能完整
echo 按 Ctrl+C 停止服务器
echo.

cd frontend
call npm run dev

pause 