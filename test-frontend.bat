@echo off
echo ========================================
echo 启动前端测试
echo ========================================
echo.

echo 正在启动前端开发服务器...
echo 前端地址: http://localhost:3000
echo.

echo 测试步骤:
echo 1. 打开浏览器访问 http://localhost:3000
echo 2. 点击左侧工具面板的"文本"按钮
echo 3. 检查画布上是否出现文本元素
echo 4. 查看浏览器控制台的调试信息
echo.

echo 按 Ctrl+C 停止服务器
echo.

cd frontend
call npm run dev 