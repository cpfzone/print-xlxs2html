# Web打印编辑器

一个基于Vue3 + Fabric.js + Node.js的在线打印编辑器，支持拖拽编辑、多格式导出和模板管理。

## 功能特性

### 🎨 编辑器功能
- **拖拽编辑**: 支持文本、图片、二维码、形状的拖拽操作
- **实时预览**: 所见即所得的编辑体验
- **撤销重做**: 完整的操作历史记录
- **缩放控制**: 支持画布缩放和元素缩放
- **属性编辑**: 详细的元素属性面板

### 📄 纸张支持
- **标准尺寸**: A4、A5、A6、名片等预设尺寸
- **自定义尺寸**: 支持自定义宽度和高度
- **精确计算**: 毫米到像素的精确转换

### 📤 导出功能
- **PDF导出**: 高质量PDF文件生成
- **PNG导出**: 高分辨率图片导出
- **HTML导出**: 可二次编辑的HTML文件
- **直接打印**: 支持浏览器打印功能

### 📋 模板管理
- **模板库**: 预设模板和自定义模板
- **模板保存**: 本地和云端模板保存
- **模板分享**: 模板导入导出功能

## 技术栈

### 前端
- **Vue 3**: 渐进式JavaScript框架
- **Fabric.js**: 强大的Canvas操作库
- **Element Plus**: Vue 3 UI组件库
- **Pinia**: Vue状态管理
- **Vue Router**: 前端路由

### 后端
- **Node.js**: JavaScript运行时
- **Express**: Web应用框架
- **Multer**: 文件上传处理
- **Helmet**: 安全中间件
- **CORS**: 跨域资源共享

### 核心依赖
- **jsPDF**: PDF生成
- **html2canvas**: 页面截图
- **print-js**: 打印功能
- **qrcode**: 二维码生成

## 快速开始

### 环境要求
- Node.js 18.x+
- npm 或 yarn

### 安装依赖

```bash
# 安装所有依赖
npm run install:all

# 或者分别安装
npm install
cd frontend && npm install
cd ../server && npm install
```

### 启动开发服务器

```bash
# 同时启动前端和后端
npm run dev

# 或者分别启动
npm run dev:frontend  # 前端 http://localhost:3000
npm run dev:backend   # 后端 http://localhost:3001
```

### 构建生产版本

```bash
# 构建前端
npm run build

# 启动生产服务器
npm start
```

## 项目结构

```
print-xlxs2html/
├── frontend/                 # 前端Vue3应用
│   ├── src/
│   │   ├── components/      # Vue组件
│   │   ├── views/          # 页面组件
│   │   ├── stores/         # Pinia状态管理
│   │   ├── utils/          # 工具函数
│   │   └── router/         # 路由配置
│   ├── public/             # 静态资源
│   └── package.json
├── server/                  # 后端Node.js服务
│   ├── uploads/            # 上传文件目录
│   ├── exports/            # 导出文件目录
│   └── index.js            # 服务器入口
├── package.json            # 根项目配置
└── README.md
```

## API文档

### 模板管理
- `GET /api/templates` - 获取模板列表
- `GET /api/templates/:id` - 获取单个模板
- `POST /api/templates` - 创建模板
- `PUT /api/templates/:id` - 更新模板
- `DELETE /api/templates/:id` - 删除模板

### 文件上传
- `POST /api/upload/image` - 上传图片文件

### 导出功能
- `POST /api/export/pdf` - 导出PDF
- `POST /api/export/png` - 导出PNG

## 使用指南

### 1. 创建新设计
1. 打开编辑器页面
2. 选择纸张尺寸（A4、A5等）
3. 从左侧工具面板添加元素
4. 在右侧属性面板调整元素属性

### 2. 编辑元素
- **选择**: 点击元素进行选择
- **移动**: 拖拽元素到新位置
- **缩放**: 拖拽元素四角的控制点
- **旋转**: 拖拽元素上方的旋转控制点

### 3. 导出文件
- **预览**: 点击预览按钮查看效果
- **PDF导出**: 点击导出PDF按钮
- **打印**: 点击打印按钮直接打印

### 4. 保存模板
- 点击"保存模板"按钮
- 输入模板名称和描述
- 选择保存位置

## 开发指南

### 添加新元素类型
1. 在 `frontend/src/stores/editor.js` 中添加元素数据结构
2. 在 `frontend/src/components/CanvasEditor.vue` 中添加渲染逻辑
3. 在 `frontend/src/components/ToolPanel.vue` 中添加工具按钮
4. 在 `frontend/src/components/PropertyPanel.vue` 中添加属性编辑

### 自定义纸张尺寸
在 `frontend/src/stores/editor.js` 的 `paperSizes` 对象中添加新尺寸：

```javascript
const paperSizes = {
  // 现有尺寸...
  custom: { width: 800, height: 600, name: '自定义尺寸' }
}
```

### 扩展导出格式
在 `frontend/src/utils/export.js` 中添加新的导出函数：

```javascript
export const exportToCustomFormat = async (canvasData) => {
  // 实现导出逻辑
}
```

## 部署说明

### 开发环境
```bash
npm run dev
```

### 生产环境
```bash
# 构建前端
npm run build

# 启动生产服务器
npm start
```

### Docker部署
```dockerfile
# Dockerfile示例
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## 性能优化

### 前端优化
- 使用Vue 3的Composition API提高性能
- 实现虚拟滚动处理大量元素
- 图片懒加载和压缩
- 代码分割和懒加载

### 后端优化
- 文件上传大小限制
- 图片压缩和格式转换
- 缓存机制
- 数据库连接池

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 联系方式

- 项目主页: [GitHub](https://github.com/your-username/print-xlxs2html)
- 问题反馈: [Issues](https://github.com/your-username/print-xlxs2html/issues)

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 基础编辑器功能
- PDF/PNG/HTML导出
- 模板管理功能 