import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import printJS from 'print-js'
import { createTableElement, generateTableHTML } from './tableRenderer'

// 导出为PDF
export const exportToPDF = async (canvasData) => {
  try {
    // 创建临时容器来渲染画布
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.top = '-9999px'
    container.style.width = Math.round(canvasData.width) + 'px'
    container.style.height = Math.round(canvasData.height) + 'px'
    container.style.backgroundColor = canvasData.backgroundColor
    container.style.transform = 'scale(1)'
    container.style.transformOrigin = 'top left'
    
    // 渲染元素
    canvasData.elements.forEach(element => {
      const elementDiv = document.createElement('div')
      elementDiv.style.position = 'absolute'
      elementDiv.style.left = Math.round(element.position.x) + 'px'
      elementDiv.style.top = Math.round(element.position.y) + 'px'
      elementDiv.style.width = Math.round(element.size.width) + 'px'
      elementDiv.style.height = Math.round(element.size.height) + 'px'
      elementDiv.style.transform = element.rotation ? `rotate(${Math.round(element.rotation)}deg)` : 'none'
      
      switch (element.type) {
        case 'text':
          elementDiv.style.fontSize = Math.round(element.style?.fontSize || 16) + 'px'
          elementDiv.style.color = element.style?.color || '#000000'
          elementDiv.style.fontWeight = element.style?.bold ? 'bold' : 'normal'
          elementDiv.style.fontStyle = element.style?.italic ? 'italic' : 'normal'
          elementDiv.style.textAlign = element.style?.textAlign || 'left'
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = element.style?.textAlign === 'center' ? 'center' : 
                                          element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'
          elementDiv.style.whiteSpace = 'pre-wrap'
          elementDiv.textContent = element.content
          break
          
        case 'image':
          const img = document.createElement('img')
          img.src = element.content
          img.style.width = '100%'
          img.style.height = '100%'
          img.style.objectFit = 'contain'
          elementDiv.appendChild(img)
          break
          
        case 'qrcode':
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = 'center'
          elementDiv.style.backgroundColor = '#f5f5f5'
          elementDiv.style.border = '1px solid #e4e7ed'
          elementDiv.textContent = `QR: ${element.content}`
          break
          
        case 'shape':
          if (element.content === 'rectangle') {
            elementDiv.style.backgroundColor = element.style?.fill || '#ffffff'
            elementDiv.style.border = `${element.style?.strokeWidth || 1}px solid ${element.style?.stroke || '#000000'}`
          }
          break
          
        case 'table':
          const table = createTableElement(element)
          elementDiv.appendChild(table)
          break
      }
      
      container.appendChild(elementDiv)
    })
    
    document.body.appendChild(container)
    
    // 使用html2canvas捕获
    const canvas = await html2canvas(container, {
      width: canvasData.width,
      height: canvasData.height,
      scale: 2, // 提高分辨率
      useCORS: true,
      allowTaint: true,
      backgroundColor: canvasData.backgroundColor
    })
    
    // 清理临时元素
    document.body.removeChild(container)
    
    // 创建PDF
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: canvasData.width > canvasData.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvasData.width, canvasData.height]
    })
    
    pdf.addImage(imgData, 'PNG', 0, 0, canvasData.width, canvasData.height)
    
    // 下载PDF
    const fileName = `print-${Date.now()}.pdf`
    pdf.save(fileName)
    
    return fileName
  } catch (error) {
    console.error('PDF导出失败:', error)
    throw new Error('PDF导出失败: ' + error.message)
  }
}

// 打印画布
export const printCanvas = async (canvasData) => {
  try {
    // 创建打印容器
    const printContainer = document.createElement('div')
    printContainer.style.position = 'absolute'
    printContainer.style.left = '-9999px'
    printContainer.style.top = '-9999px'
    printContainer.style.width = canvasData.width + 'px'
    printContainer.style.height = canvasData.height + 'px'
    printContainer.style.backgroundColor = canvasData.backgroundColor
    
    // 渲染元素
    canvasData.elements.forEach(element => {
      const elementDiv = document.createElement('div')
      elementDiv.style.position = 'absolute'
      elementDiv.style.left = element.position.x + 'px'
      elementDiv.style.top = element.position.y + 'px'
      elementDiv.style.width = element.size.width + 'px'
      elementDiv.style.height = element.size.height + 'px'
      elementDiv.style.transform = element.rotation ? `rotate(${element.rotation}deg)` : 'none'
      
      switch (element.type) {
        case 'text':
          elementDiv.style.fontSize = (element.style?.fontSize || 16) + 'px'
          elementDiv.style.color = element.style?.color || '#000000'
          elementDiv.style.fontWeight = element.style?.bold ? 'bold' : 'normal'
          elementDiv.style.fontStyle = element.style?.italic ? 'italic' : 'normal'
          elementDiv.style.textAlign = element.style?.textAlign || 'left'
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = element.style?.textAlign === 'center' ? 'center' : 
                                          element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'
          elementDiv.style.whiteSpace = 'pre-wrap'
          elementDiv.textContent = element.content
          break
          
        case 'image':
          const img = document.createElement('img')
          img.src = element.content
          img.style.width = '100%'
          img.style.height = '100%'
          img.style.objectFit = 'contain'
          elementDiv.appendChild(img)
          break
          
        case 'qrcode':
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = 'center'
          elementDiv.style.backgroundColor = '#f5f5f5'
          elementDiv.style.border = '1px solid #e4e7ed'
          elementDiv.textContent = `QR: ${element.content}`
          break
          
        case 'shape':
          if (element.content === 'rectangle') {
            elementDiv.style.backgroundColor = element.style?.fill || '#ffffff'
            elementDiv.style.border = `${element.style?.strokeWidth || 1}px solid ${element.style?.stroke || '#000000'}`
          }
          break
          
        case 'table':
          const table = createTableElement(element)
          elementDiv.appendChild(table)
          break
      }
      
      printContainer.appendChild(elementDiv)
    })
    
    document.body.appendChild(printContainer)
    
    // 使用print-js打印
    printJS({
      printable: printContainer,
      type: 'html',
      style: `
        @media print {
          body { margin: 0; }
          * { box-sizing: border-box; }
        }
      `
    })
    
    // 清理临时元素
    setTimeout(() => {
      if (document.body.contains(printContainer)) {
        document.body.removeChild(printContainer)
      }
    }, 1000)
    
  } catch (error) {
    console.error('打印失败:', error)
    throw new Error('打印失败: ' + error.message)
  }
}

// 导出为PNG
export const exportToPNG = async (canvasData) => {
  try {
    // 创建临时容器
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.top = '-9999px'
    container.style.width = canvasData.width + 'px'
    container.style.height = canvasData.height + 'px'
    container.style.backgroundColor = canvasData.backgroundColor
    
    // 渲染元素（与PDF导出相同的逻辑）
    canvasData.elements.forEach(element => {
      const elementDiv = document.createElement('div')
      elementDiv.style.position = 'absolute'
      elementDiv.style.left = element.position.x + 'px'
      elementDiv.style.top = element.position.y + 'px'
      elementDiv.style.width = element.size.width + 'px'
      elementDiv.style.height = element.size.height + 'px'
      elementDiv.style.transform = element.rotation ? `rotate(${element.rotation}deg)` : 'none'
      
      switch (element.type) {
        case 'text':
          elementDiv.style.fontSize = (element.style?.fontSize || 16) + 'px'
          elementDiv.style.color = element.style?.color || '#000000'
          elementDiv.style.fontWeight = element.style?.bold ? 'bold' : 'normal'
          elementDiv.style.fontStyle = element.style?.italic ? 'italic' : 'normal'
          elementDiv.style.textAlign = element.style?.textAlign || 'left'
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = element.style?.textAlign === 'center' ? 'center' : 
                                          element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'
          elementDiv.style.whiteSpace = 'pre-wrap'
          elementDiv.textContent = element.content
          break
          
        case 'image':
          const img = document.createElement('img')
          img.src = element.content
          img.style.width = '100%'
          img.style.height = '100%'
          img.style.objectFit = 'contain'
          elementDiv.appendChild(img)
          break
          
        case 'qrcode':
          elementDiv.style.display = 'flex'
          elementDiv.style.alignItems = 'center'
          elementDiv.style.justifyContent = 'center'
          elementDiv.style.backgroundColor = '#f5f5f5'
          elementDiv.style.border = '1px solid #e4e7ed'
          elementDiv.textContent = `QR: ${element.content}`
          break
          
        case 'shape':
          if (element.content === 'rectangle') {
            elementDiv.style.backgroundColor = element.style?.fill || '#ffffff'
            elementDiv.style.border = `${element.style?.strokeWidth || 1}px solid ${element.style?.stroke || '#000000'}`
          }
          break
          
        case 'table':
          const table = createTableElement(element)
          elementDiv.appendChild(table)
          break
      }
      
      container.appendChild(elementDiv)
    })
    
    document.body.appendChild(container)
    
    // 使用html2canvas捕获
    const canvas = await html2canvas(container, {
      width: canvasData.width,
      height: canvasData.height,
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: canvasData.backgroundColor
    })
    
    // 清理临时元素
    document.body.removeChild(container)
    
    // 下载PNG
    const link = document.createElement('a')
    link.download = `print-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    
    return link.download
  } catch (error) {
    console.error('PNG导出失败:', error)
    throw new Error('PNG导出失败: ' + error.message)
  }
}

// 导出为HTML
export const exportToHTML = (canvasData) => {
  try {
    let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>打印模板</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
            background: white;
            margin: 0;
            padding: 0;
        }
        
        .print-container {
            position: relative;
            width: ${Math.round(canvasData.width)}px;
            height: ${Math.round(canvasData.height)}px;
            background-color: ${canvasData.backgroundColor};
            margin: 0;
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
            white-space: pre-wrap;
            line-height: 1.2;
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
        
        .table-element {
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        
        .table-element table {
            width: 100%;
            height: 100%;
            border-collapse: collapse;
        }
        
        .table-element td {
            word-wrap: break-word;
            overflow: hidden;
            white-space: pre-wrap;
            line-height: 1.2;
        }
        
        /* 打印样式 */
        @media print {
            body { 
                margin: 0; 
                padding: 0;
                background: white;
            }
            .print-container { 
                width: 100%; 
                height: 100vh;
                margin: 0;
            }
            .element {
                position: absolute !important;
            }
            .text-element {
                white-space: pre-wrap !important;
                word-wrap: break-word !important;
            }
        }
    </style>
</head>
<body>
    <div class="print-container">`

    // 添加元素
    canvasData.elements.forEach((element, index) => {
      html += `
        <div class="element" style="
            left: ${Math.round(element.position.x)}px;
            top: ${Math.round(element.position.y)}px;
            width: ${Math.round(element.size.width)}px;
            height: ${Math.round(element.size.height)}px;
            transform: ${element.rotation ? `rotate(${Math.round(element.rotation)}deg)` : 'none'};
        ">`

      switch (element.type) {
        case 'text':
          html += `
            <div class="text-element" style="
                font-size: ${Math.round(element.style?.fontSize || 16)}px;
                color: ${element.style?.color || '#000000'};
                font-weight: ${element.style?.bold ? 'bold' : 'normal'};
                font-style: ${element.style?.italic ? 'italic' : 'normal'};
                text-align: ${element.style?.textAlign || 'left'};
                display: flex;
                align-items: center;
                justify-content: ${element.style?.textAlign === 'center' ? 'center' : 
                                  element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'};
                white-space: pre-wrap;
            ">${element.content.replace(/\n/g, '<br>')}</div>`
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
                    border: ${Math.round(element.style?.strokeWidth || 1)}px solid ${element.style?.stroke || '#000000'};
                "></div>
              </div>`
          }
          break
          
        case 'table':
          html += `
            <div class="table-element">
              ${generateTableHTML(element)}
            </div>`
          break
      }

      html += `</div>`
    })

    html += `
    </div>
</body>
</html>`

    // 下载HTML文件
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const link = document.createElement('a')
    link.download = `print-template-${Date.now()}.html`
    link.href = URL.createObjectURL(blob)
    link.click()
    
    // 清理URL对象
    setTimeout(() => {
      URL.revokeObjectURL(link.href)
    }, 100)
    
    return link.download
  } catch (error) {
    console.error('HTML导出失败:', error)
    throw new Error('HTML导出失败: ' + error.message)
  }
} 