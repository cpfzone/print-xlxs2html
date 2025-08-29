const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const fs = require('fs').promises
const { v4: uuidv4 } = require('uuid')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}))

// 限流
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 15分钟内最多100个请求
})
app.use('/api/', limiter)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  }
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    // 只允许图片文件
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('只允许上传图片文件'), false)
    }
  }
})

// 确保上传目录存在
async function ensureUploadDir() {
  try {
    await fs.access('uploads')
  } catch {
    await fs.mkdir('uploads', { recursive: true })
  }
  
  try {
    await fs.access('exports')
  } catch {
    await fs.mkdir('exports', { recursive: true })
  }
}

// 模板存储（实际项目中应该使用数据库）
let templates = []

// API路由

// 获取所有模板
app.get('/api/templates', (req, res) => {
  try {
    res.json({
      success: true,
      data: templates
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取模板列表失败',
      error: error.message
    })
  }
})

// 获取单个模板
app.get('/api/templates/:id', (req, res) => {
  try {
    const template = templates.find(t => t.id === req.params.id)
    if (!template) {
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      })
    }
    
    res.json({
      success: true,
      data: template
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取模板失败',
      error: error.message
    })
  }
})

// 创建模板
app.post('/api/templates', (req, res) => {
  try {
    const { name, description, size, canvasData } = req.body
    
    if (!name || !canvasData) {
      return res.status(400).json({
        success: false,
        message: '模板名称和画布数据不能为空'
      })
    }
    
    const newTemplate = {
      id: uuidv4(),
      name,
      description: description || '',
      size: size || 'A4',
      canvasData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    templates.push(newTemplate)
    
    res.status(201).json({
      success: true,
      data: newTemplate,
      message: '模板创建成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建模板失败',
      error: error.message
    })
  }
})

// 更新模板
app.put('/api/templates/:id', (req, res) => {
  try {
    const { name, description, size, canvasData } = req.body
    const templateIndex = templates.findIndex(t => t.id === req.params.id)
    
    if (templateIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      })
    }
    
    const updatedTemplate = {
      ...templates[templateIndex],
      name: name || templates[templateIndex].name,
      description: description || templates[templateIndex].description,
      size: size || templates[templateIndex].size,
      canvasData: canvasData || templates[templateIndex].canvasData,
      updatedAt: new Date().toISOString()
    }
    
    templates[templateIndex] = updatedTemplate
    
    res.json({
      success: true,
      data: updatedTemplate,
      message: '模板更新成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新模板失败',
      error: error.message
    })
  }
})

// 删除模板
app.delete('/api/templates/:id', (req, res) => {
  try {
    const templateIndex = templates.findIndex(t => t.id === req.params.id)
    
    if (templateIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      })
    }
    
    templates.splice(templateIndex, 1)
    
    res.json({
      success: true,
      message: '模板删除成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除模板失败',
      error: error.message
    })
  }
})

// 上传图片
app.post('/api/upload/image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的图片'
      })
    }
    
    const imageUrl = `/uploads/${req.file.filename}`
    
    res.json({
      success: true,
      data: {
        url: imageUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size
      },
      message: '图片上传成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '图片上传失败',
      error: error.message
    })
  }
})

// 导出PDF（简化版本，实际项目中可以使用jsPDF）
app.post('/api/export/pdf', async (req, res) => {
  try {
    const { canvasData } = req.body
    
    if (!canvasData) {
      return res.status(400).json({
        success: false,
        message: '画布数据不能为空'
      })
    }
    
    // 这里返回成功响应，实际PDF生成在前端处理
    res.json({
      success: true,
      data: {
        url: `/exports/pdf-${Date.now()}.pdf`,
        filename: `print-${Date.now()}.pdf`
      },
      message: 'PDF生成成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'PDF生成失败',
      error: error.message
    })
  }
})

// 导出PNG（简化版本，返回成功响应，实际生成在前端）
app.post('/api/export/png', async (req, res) => {
  try {
    const { canvasData } = req.body
    
    if (!canvasData) {
      return res.status(400).json({
        success: false,
        message: '画布数据不能为空'
      })
    }
    
    // 返回成功响应，实际PNG生成在前端处理
    res.json({
      success: true,
      data: {
        url: `/exports/png-${Date.now()}.png`,
        filename: `print-${Date.now()}.png`
      },
      message: 'PNG生成成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'PNG生成失败',
      error: error.message
    })
  }
})

// 导出HTML
app.post('/api/export/html', async (req, res) => {
  try {
    const { canvasData } = req.body
    
    if (!canvasData) {
      return res.status(400).json({
        success: false,
        message: '画布数据不能为空'
      })
    }
    
    // 生成HTML内容
    let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>打印模板 - ${new Date().toLocaleString()}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
            background: #f5f5f5;
            padding: 20px;
        }
        
        .print-container {
            position: relative;
            width: ${canvasData.width}px;
            height: ${canvasData.height}px;
            background-color: ${canvasData.backgroundColor};
            margin: 0 auto;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            border-radius: 4px;
            overflow: hidden;
        }
        
        .element {
            position: absolute;
            box-sizing: border-box;
        }
        
        .text-element {
            width: 100%;
            height: 100%;
            word-wrap: break-word;
            overflow: hidden;
            padding: 2px;
        }
        
        .image-element {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }
        
        .qrcode-element {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f5f5f5;
            border: 1px solid #e4e7ed;
        }
        
        .qrcode-placeholder {
            font-size: 12px;
            color: #909399;
            text-align: center;
        }
        
        .shape-element {
            width: 100%;
            height: 100%;
        }
        
        .rectangle {
            width: 100%;
            height: 100%;
        }
        
        .print-info {
            text-align: center;
            margin-bottom: 20px;
            color: #666;
            font-size: 14px;
        }
        
        .print-actions {
            text-align: center;
            margin-top: 20px;
        }
        
        .print-btn {
            background: #409eff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin: 0 10px;
        }
        
        .print-btn:hover {
            background: #337ecc;
        }
        
        @media print {
            body { 
                margin: 0; 
                padding: 0;
                background: white;
            }
            .print-container { 
                width: 100%; 
                height: 100vh;
                box-shadow: none;
                border-radius: 0;
            }
            .print-info,
            .print-actions {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="print-info">
        <h2>打印模板预览</h2>
        <p>尺寸: ${canvasData.width} × ${canvasData.height} 像素 | 元素数量: ${canvasData.elements.length}</p>
    </div>
    
    <div class="print-container">`

    // 添加元素
    canvasData.elements.forEach((element, index) => {
      html += `
        <div class="element" style="
            left: ${element.position.x}px;
            top: ${element.position.y}px;
            width: ${element.size.width}px;
            height: ${element.size.height}px;
            transform: ${element.rotation ? `rotate(${element.rotation}deg)` : 'none'};
        ">`

      switch (element.type) {
        case 'text':
          html += `
            <div class="text-element" style="
                font-size: ${element.style?.fontSize || 16}px;
                color: ${element.style?.color || '#000000'};
                font-weight: ${element.style?.bold ? 'bold' : 'normal'};
                font-style: ${element.style?.italic ? 'italic' : 'normal'};
                text-align: ${element.style?.textAlign || 'left'};
                display: flex;
                align-items: center;
                justify-content: ${element.style?.textAlign === 'center' ? 'center' : 
                                  element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'};
            ">${element.content}</div>`
          break
          
        case 'image':
          html += `<img src="${element.content}" class="image-element" alt="图片元素 ${index + 1}">`
          break
          
        case 'qrcode':
          html += `
            <div class="qrcode-element">
                <div class="qrcode-placeholder">QR: ${element.content}</div>
            </div>`
          break
          
        case 'shape':
          if (element.content === 'rectangle') {
            html += `
              <div class="shape-element">
                <div class="rectangle" style="
                    background-color: ${element.style?.fill || '#ffffff'};
                    border: ${element.style?.strokeWidth || 1}px solid ${element.style?.stroke || '#000000'};
                "></div>
              </div>`
          }
          break
      }

      html += `</div>`
    })

    html += `
    </div>
    
    <div class="print-actions">
        <button class="print-btn" onclick="window.print()">打印</button>
        <button class="print-btn" onclick="window.close()">关闭</button>
    </div>
    
    <script>
        // 添加一些交互功能
        document.addEventListener('DOMContentLoaded', function() {
            console.log('打印模板已加载');
            console.log('元素数量:', ${canvasData.elements.length});
            
            // 自动聚焦到打印按钮
            const printBtn = document.querySelector('.print-btn');
            if (printBtn) {
                printBtn.focus();
            }
        });
        
        // 打印完成后的回调
        window.addEventListener('afterprint', function() {
            console.log('打印完成');
        });
    </script>
</body>
</html>`

    // 保存HTML文件
    const filename = `html-${Date.now()}.html`
    const filepath = path.join(__dirname, 'exports', filename)
    
    await fs.writeFile(filepath, html, 'utf8')
    
    res.json({
      success: true,
      data: {
        url: `/exports/${filename}`,
        filename: `print-${Date.now()}.html`
      },
      message: 'HTML生成成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'HTML生成失败',
      error: error.message
    })
  }
})

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/exports', express.static(path.join(__dirname, 'exports')))

// 错误处理中间件
app.use((error, req, res, next) => {
  console.error('Error:', error)
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: '文件大小超过限制（最大5MB）'
      })
    }
  }
  
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? error.message : '未知错误'
  })
})

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在'
  })
})

// 启动服务器
async function startServer() {
  try {
    await ensureUploadDir()
    
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`)
      console.log(`API文档: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('服务器启动失败:', error)
    process.exit(1)
  }
}

startServer()

module.exports = app 