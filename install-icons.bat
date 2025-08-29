@echo off
echo ========================================
echo 安装Element Plus图标依赖
echo ========================================
echo.

echo 正在安装 @element-plus/icons-vue...
cd frontend
call npm install @element-plus/icons-vue@^2.3.1

if errorlevel 1 (
    echo 错误: 图标依赖安装失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo 图标依赖安装完成！
echo ========================================
echo.

echo 现在可以启动前端测试图标显示:
echo .\test-frontend.bat
echo.

pause 