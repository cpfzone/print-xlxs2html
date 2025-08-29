# API 文档

## 基础信息

- **基础URL**: `http://localhost:3001/api`
- **内容类型**: `application/json`
- **字符编码**: `UTF-8`

## 认证

目前API不需要认证，但在生产环境中建议添加JWT认证。

## 响应格式

所有API响应都遵循以下格式：

```json
{
  "success": true,
  "data": {},
  "message": "操作成功"
}
```

错误响应：

```json
{
  "success": false,
  "message": "错误信息",
  "error": "详细错误信息"
}
```

## 模板管理

### 获取模板列表

**GET** `/templates`

获取所有模板的列表。

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-string",
      "name": "名片模板",
      "description": "标准商务名片",
      "size": "businessCard",
      "canvasData": {
        "width": 340,
        "height": 213,
        "backgroundColor": "#ffffff",
        "elements": []
      },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 获取单个模板

**GET** `/templates/:id`

根据ID获取特定模板。

**参数：**
- `id` (string, required): 模板ID

**响应示例：**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "name": "名片模板",
    "description": "标准商务名片",
    "size": "businessCard",
    "canvasData": {
      "width": 340,
      "height": 213,
      "backgroundColor": "#ffffff",
      "elements": []
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 创建模板

**POST** `/templates`

创建新的模板。

**请求体：**
```json
{
  "name": "模板名称",
  "description": "模板描述",
  "size": "A4",
  "canvasData": {
    "width": 794,
    "height": 1123,
    "backgroundColor": "#ffffff",
    "elements": []
  }
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "name": "模板名称",
    "description": "模板描述",
    "size": "A4",
    "canvasData": {
      "width": 794,
      "height": 1123,
      "backgroundColor": "#ffffff",
      "elements": []
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "模板创建成功"
}
```

### 更新模板

**PUT** `/templates/:id`

更新现有模板。

**参数：**
- `id` (string, required): 模板ID

**请求体：**
```json
{
  "name": "更新后的模板名称",
  "description": "更新后的描述",
  "size": "A4",
  "canvasData": {
    "width": 794,
    "height": 1123,
    "backgroundColor": "#ffffff",
    "elements": []
  }
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "name": "更新后的模板名称",
    "description": "更新后的描述",
    "size": "A4",
    "canvasData": {
      "width": 794,
      "height": 1123,
      "backgroundColor": "#ffffff",
      "elements": []
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T12:00:00.000Z"
  },
  "message": "模板更新成功"
}
```

### 删除模板

**DELETE** `/templates/:id`

删除指定模板。

**参数：**
- `id` (string, required): 模板ID

**响应示例：**
```json
{
  "success": true,
  "message": "模板删除成功"
}
```

## 文件上传

### 上传图片

**POST** `/upload/image`

上传图片文件。

**请求格式：** `multipart/form-data`

**参数：**
- `image` (file, required): 图片文件，支持格式：jpg, jpeg, png, gif, webp

**限制：**
- 文件大小：最大5MB
- 文件类型：仅支持图片文件

**响应示例：**
```json
{
  "success": true,
  "data": {
    "url": "/uploads/1704067200000-uuid.jpg",
    "filename": "1704067200000-uuid.jpg",
    "originalName": "example.jpg",
    "size": 1024000
  },
  "message": "图片上传成功"
}
```

## 导出功能

### 导出PDF

**POST** `/export/pdf`

将画布数据导出为PDF文件。

**请求体：**
```json
{
  "canvasData": {
    "width": 794,
    "height": 1123,
    "backgroundColor": "#ffffff",
    "elements": [
      {
        "id": "element-1",
        "type": "text",
        "content": "示例文本",
        "position": { "x": 100, "y": 100 },
        "size": { "width": 200, "height": 50 },
        "style": {
          "fontSize": 16,
          "color": "#000000",
          "bold": false,
          "italic": false,
          "textAlign": "left"
        }
      }
    ]
  }
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "url": "/exports/pdf-1704067200000.pdf",
    "filename": "print-1704067200000.pdf"
  },
  "message": "PDF生成成功"
}
```

### 导出PNG

**POST** `/export/png`

将画布数据导出为PNG图片。

**请求体：**
```json
{
  "canvasData": {
    "width": 794,
    "height": 1123,
    "backgroundColor": "#ffffff",
    "elements": [
      {
        "id": "element-1",
        "type": "text",
        "content": "示例文本",
        "position": { "x": 100, "y": 100 },
        "size": { "width": 200, "height": 50 },
        "style": {
          "fontSize": 16,
          "color": "#000000",
          "bold": false,
          "italic": false,
          "textAlign": "left"
        }
      }
    ]
  }
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "url": "/exports/png-1704067200000.png",
    "filename": "print-1704067200000.png"
  },
  "message": "PNG生成成功"
}
```

## 数据模型

### 模板对象

```typescript
interface Template {
  id: string;
  name: string;
  description: string;
  size: 'A4' | 'A5' | 'A6' | 'businessCard' | 'custom';
  canvasData: CanvasData;
  createdAt: string;
  updatedAt: string;
}
```

### 画布数据

```typescript
interface CanvasData {
  width: number;
  height: number;
  backgroundColor: string;
  elements: CanvasElement[];
}
```

### 画布元素

```typescript
interface CanvasElement {
  id: string;
  type: 'text' | 'image' | 'qrcode' | 'shape';
  content: string;
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  rotation?: number;
  style?: {
    // 文本样式
    fontSize?: number;
    color?: string;
    bold?: boolean;
    italic?: boolean;
    textAlign?: 'left' | 'center' | 'right';
    
    // 形状样式
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  };
}
```

## 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 413 | 文件过大 |
| 500 | 服务器内部错误 |

## 限流

API接口有请求频率限制：
- 每个IP在15分钟内最多100个请求
- 超过限制会返回429状态码

## 示例代码

### JavaScript (Fetch API)

```javascript
// 获取模板列表
const response = await fetch('http://localhost:3001/api/templates');
const data = await response.json();

// 创建模板
const newTemplate = await fetch('http://localhost:3001/api/templates', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: '新模板',
    description: '模板描述',
    size: 'A4',
    canvasData: {
      width: 794,
      height: 1123,
      backgroundColor: '#ffffff',
      elements: []
    }
  })
});

// 上传图片
const formData = new FormData();
formData.append('image', file);

const uploadResponse = await fetch('http://localhost:3001/api/upload/image', {
  method: 'POST',
  body: formData
});
```

### cURL

```bash
# 获取模板列表
curl -X GET http://localhost:3001/api/templates

# 创建模板
curl -X POST http://localhost:3001/api/templates \
  -H "Content-Type: application/json" \
  -d '{
    "name": "新模板",
    "description": "模板描述",
    "size": "A4",
    "canvasData": {
      "width": 794,
      "height": 1123,
      "backgroundColor": "#ffffff",
      "elements": []
    }
  }'

# 上传图片
curl -X POST http://localhost:3001/api/upload/image \
  -F "image=@/path/to/image.jpg"
``` 