<template>
  <div class="canvas-editor">
    <div class="canvas-wrapper">
      <canvas ref="canvasRef" class="fabric-canvas"></canvas>
    </div>
    
    <!-- 缩放控制 -->
    <div class="zoom-controls">
      <el-button-group>
        <el-button @click="zoomOut" size="small">
          <el-icon><ZoomOut /></el-icon>
        </el-button>
        <el-button @click="resetZoom" size="small">{{ Math.round(zoom * 100) }}%</el-button>
        <el-button @click="zoomIn" size="small">
          <el-icon><ZoomIn /></el-icon>
        </el-button>
      </el-button-group>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { fabric } from 'fabric'
import { useEditorStore } from '@/stores/editor'
import { ZoomIn, ZoomOut } from '@element-plus/icons-vue'

const editorStore = useEditorStore()
const canvasRef = ref(null)
const canvas = ref(null)
const zoom = ref(1)

// 初始化Fabric.js画布
const initCanvas = () => {
  if (!canvasRef.value) return

  canvas.value = new fabric.Canvas(canvasRef.value, {
    width: editorStore.canvasData.width,
    height: editorStore.canvasData.height,
    backgroundColor: editorStore.canvasData.backgroundColor,
    selection: true,
    preserveObjectStacking: true
  })

  // 绑定事件
  canvas.value.on('object:added', onObjectAdded)
  canvas.value.on('object:modified', onObjectModified)
  canvas.value.on('object:removed', onObjectRemoved)
  canvas.value.on('selection:created', onSelectionCreated)
  canvas.value.on('selection:cleared', onSelectionCleared)
  canvas.value.on('object:moving', onObjectMoving)
  canvas.value.on('object:scaling', onObjectScaling)
  canvas.value.on('object:rotating', onObjectRotating)

  // 初始化时不加载元素，让watcher处理
  console.log('Canvas初始化完成')
}

// 加载元素到画布
const loadElements = () => {
  console.log('=== loadElements 开始 ===')
  
  if (!canvas.value) {
    console.error('Canvas未初始化，无法加载元素')
    return
  }

  console.log('当前画布元素数量:', editorStore.canvasData.elements.length)
  console.log('画布元素详情:', editorStore.canvasData.elements)

  // 清空画布
  console.log('清空画布')
  canvas.value.clear()

  // 添加元素
  editorStore.canvasData.elements.forEach((element, index) => {
    console.log(`添加第${index + 1}个元素:`, element)
    addElementToCanvas(element)
  })
  
  console.log('=== loadElements 完成 ===')
}

// 添加元素到画布
const addElementToCanvas = (element) => {
  console.log('=== addElementToCanvas 开始 ===')
  console.log('添加元素到画布:', element.type, element)

  if (!canvas.value) {
    console.error('Canvas未初始化，无法添加元素')
    return
  }

  let fabricObject = null

  try {
    switch (element.type) {
      case 'text':
        console.log('创建文本对象')
        // 手动处理文本换行
        const wrappedText = wrapText(element.content, element.size.width, element.style?.fontSize || 16)
        console.log('原始文本:', element.content)
        console.log('换行后文本:', wrappedText)
        
        fabricObject = new fabric.Text(wrappedText, {
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          height: element.size.height,
          fontSize: element.style?.fontSize || 16,
          fill: element.style?.color || '#000000',
          fontWeight: element.style?.bold ? 'bold' : 'normal',
          fontStyle: element.style?.italic ? 'italic' : 'normal',
          textAlign: element.style?.textAlign || 'left',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          lineHeight: 1.2,
          splitByGrapheme: false
        })
        console.log('文本对象创建成功:', fabricObject)
        break

      case 'image':
        console.log('创建图片对象')
        fabric.Image.fromURL(element.content, (img) => {
          img.set({
            left: element.position.x,
            top: element.position.y,
            width: element.size.width,
            height: element.size.height,
            selectable: true,
            hasControls: true,
            hasBorders: true
          })
          canvas.value.add(img)
          canvas.value.renderAll()
          console.log('图片对象添加成功')
        })
        return

      case 'qrcode':
        console.log('创建二维码对象')
        // 这里需要生成二维码图片
        generateQRCode(element.content).then(qrDataURL => {
          fabric.Image.fromURL(qrDataURL, (img) => {
            img.set({
              left: element.position.x,
              top: element.position.y,
              width: element.size.width,
              height: element.size.height,
              selectable: true,
              hasControls: true,
              hasBorders: true
            })
            canvas.value.add(img)
            canvas.value.renderAll()
            console.log('二维码对象添加成功')
          })
        })
        return

      case 'shape':
        if (element.content === 'rectangle') {
          console.log('创建矩形对象')
          fabricObject = new fabric.Rect({
            left: element.position.x,
            top: element.position.y,
            width: element.size.width,
            height: element.size.height,
            fill: element.style?.fill || '#ffffff',
            stroke: element.style?.stroke || '#000000',
            strokeWidth: element.style?.strokeWidth || 1,
            selectable: true,
            hasControls: true,
            hasBorders: true
          })
          console.log('矩形对象创建成功:', fabricObject)
        }
        break

      case 'table':
        console.log('创建表格对象')
        fabricObject = createTableObject(element)
        break
    }

    if (fabricObject) {
      fabricObject.data = { id: element.id }
      canvas.value.add(fabricObject)
      canvas.value.renderAll()
      console.log('Fabric对象添加到画布成功')
    } else {
      console.warn('未创建Fabric对象，可能是未知的元素类型:', element.type)
    }
  } catch (error) {
    console.error('添加元素到画布时出错:', error)
  }
  
  console.log('=== addElementToCanvas 完成 ===')
}

// 生成二维码
const generateQRCode = async (text) => {
  // 这里应该使用qrcode库生成二维码
  // 暂时返回一个占位符
  return `data:image/svg+xml;base64,${btoa(`
    <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="white"/>
      <text x="50" y="50" text-anchor="middle" dy=".3em" font-size="12">QR</text>
    </svg>
  `)}`
}

// 手动处理文本换行
const wrapText = (text, maxWidth, fontSize = 16) => {
  // 安全检查
  if (!text || typeof text !== 'string') {
    return text || ''
  }
  
  if (!maxWidth || maxWidth <= 0) {
    return text
  }
  
  // 如果文本已经包含换行符，先按换行符分割，然后对每行进行处理
  if (text.includes('\n')) {
    const existingLines = text.split('\n')
    const processedLines = existingLines.map(line => {
      if (line.length <= 1) return line
      
      // 估算每个字符的平均宽度
      const avgCharWidth = fontSize * 0.6
      const charsPerLine = Math.max(1, Math.floor(maxWidth / avgCharWidth))
      
      if (line.length <= charsPerLine) {
        return line
      }
      
      // 按字符数分割长行
      const subLines = []
      for (let i = 0; i < line.length; i += charsPerLine) {
        subLines.push(line.slice(i, i + charsPerLine))
      }
      return subLines.join('\n')
    })
    return processedLines.join('\n')
  }
  
  // 对于没有换行符的文本，直接处理
  const avgCharWidth = fontSize * 0.6
  const charsPerLine = Math.max(1, Math.floor(maxWidth / avgCharWidth))
  
  if (text.length <= charsPerLine) {
    return text
  }
  
  // 按字符数分割文本
  const lines = []
  for (let i = 0; i < text.length; i += charsPerLine) {
    lines.push(text.slice(i, i + charsPerLine))
  }
  
  return lines.join('\n')
}

// 事件处理
const onObjectAdded = (e) => {
  const fabricObject = e.target
  if (fabricObject.data?.id) {
    // 更新store中的元素
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      updateElementFromFabric(element, fabricObject)
    }
  }
}

const onObjectModified = (e) => {
  const fabricObject = e.target
  if (fabricObject.data?.id) {
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      updateElementFromFabric(element, fabricObject)
      editorStore.updateElement(element.id, element)
    }
  }
}

const onObjectRemoved = (e) => {
  const fabricObject = e.target
  if (fabricObject.data?.id) {
    console.log('对象被移除，从store中删除元素:', fabricObject.data.id)
    editorStore.removeElement(fabricObject.data.id)
  }
}

const onSelectionCreated = (e) => {
  console.log('=== 选择事件触发 ===')
  console.log('选中的对象:', e.selected)
  
  const fabricObject = e.selected[0]
  if (fabricObject && fabricObject.data?.id) {
    console.log('选中对象的ID:', fabricObject.data.id)
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      console.log('找到对应的元素:', element)
      editorStore.selectElement(element)
      console.log('元素已设置为选中状态')
    } else {
      console.warn('未找到对应的元素')
    }
  } else {
    console.warn('选中对象没有有效的ID')
  }
}

const onSelectionCleared = () => {
  editorStore.clearSelection()
}

const onObjectMoving = (e) => {
  console.log('=== onObjectMoving 事件触发 ===')
  const fabricObject = e.target
  console.log('移动的对象:', fabricObject)
  console.log('对象ID:', fabricObject.data?.id)
  
  if (fabricObject.data?.id) {
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      console.log('找到对应元素:', element)
      console.log('对象移动中:', fabricObject.data.id, '新位置:', fabricObject.left, fabricObject.top)
      // 更新store中的元素位置
      editorStore.updateElement(fabricObject.data.id, {
        position: { x: fabricObject.left, y: fabricObject.top }
      })
      console.log('位置已更新到store')
      
      // 如果当前选中的就是这个元素，强制更新选中元素
      if (editorStore.selectedElement && editorStore.selectedElement.id === fabricObject.data.id) {
        console.log('更新选中元素的位置')
        editorStore.selectedElement.position = { x: fabricObject.left, y: fabricObject.top }
      }
    } else {
      console.warn('未找到对应的元素')
    }
  } else {
    console.warn('对象没有有效的ID')
  }
  console.log('=== onObjectMoving 事件完成 ===')
}

const onObjectScaling = (e) => {
  const fabricObject = e.target
  if (fabricObject.data?.id) {
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      console.log('对象缩放中:', fabricObject.data.id, '新尺寸:', fabricObject.width * fabricObject.scaleX, 'x', fabricObject.height * fabricObject.scaleY)
      // 更新store中的元素尺寸
      editorStore.updateElement(fabricObject.data.id, {
        size: { 
          width: fabricObject.width * fabricObject.scaleX, 
          height: fabricObject.height * fabricObject.scaleY 
        }
      })
    }
  }
}

const onObjectRotating = (e) => {
  const fabricObject = e.target
  if (fabricObject.data?.id) {
    const element = editorStore.canvasData.elements.find(el => el.id === fabricObject.data.id)
    if (element) {
      console.log('对象旋转中:', fabricObject.data.id, '新角度:', fabricObject.angle)
      // 更新store中的元素旋转
      editorStore.updateElement(fabricObject.data.id, {
        rotation: fabricObject.angle
      })
    }
  }
}

// 更新元素数据
const updateElementFromFabric = (element, fabricObject) => {
  element.position = { x: fabricObject.left, y: fabricObject.top }
  element.size = { 
    width: fabricObject.width * (fabricObject.scaleX || 1), 
    height: fabricObject.height * (fabricObject.scaleY || 1) 
  }
  element.rotation = fabricObject.angle || 0

  if (element.type === 'text') {
    element.content = fabricObject.text
    element.style = {
      ...element.style,
      fontSize: fabricObject.fontSize,
      color: fabricObject.fill,
      bold: fabricObject.fontWeight === 'bold',
      italic: fabricObject.fontStyle === 'italic',
      textAlign: fabricObject.textAlign
    }
  }
}

// 更新画布上的对象
const updateCanvasObject = (element) => {
  console.log('=== CanvasEditor: updateCanvasObject 开始 ===')
  if (!canvas.value) {
    console.warn('Canvas未初始化')
    return
  }
  
  // 查找画布上对应的Fabric对象
  const fabricObject = canvas.value.getObjects().find(obj => obj.data?.id === element.id)
  if (!fabricObject) {
    console.warn('未找到对应的Fabric对象:', element.id)
    return
  }
  
  console.log('更新画布对象:', element.id, element)
  console.log('当前Fabric对象尺寸:', fabricObject.width, 'x', fabricObject.height)
  console.log('新尺寸:', element.size.width, 'x', element.size.height)
  
  // 更新位置
  fabricObject.set({
    left: element.position.x,
    top: element.position.y
  })
  
  // 更新尺寸
  fabricObject.set({
    width: element.size.width,
    height: element.size.height
  })
  
  console.log('Fabric对象尺寸已更新:', fabricObject.width, 'x', fabricObject.height)
  
  // 更新旋转
  if (element.rotation !== undefined) {
    fabricObject.set('angle', element.rotation)
  }
  
  // 根据元素类型更新特定属性
  if (element.type === 'text') {
    // 手动处理文本换行
    const wrappedText = wrapText(element.content, element.size.width, element.style?.fontSize || 16)
    console.log('更新文本属性:', {
      originalText: element.content,
      wrappedText: wrappedText,
      fontSize: element.style?.fontSize || 16,
      width: element.size.width
    })
    fabricObject.set({
      text: wrappedText,
      fontSize: element.style?.fontSize || 16,
      fill: element.style?.color || '#000000',
      fontWeight: element.style?.bold ? 'bold' : 'normal',
      fontStyle: element.style?.italic ? 'italic' : 'normal',
      textAlign: element.style?.textAlign || 'left',
      lineHeight: 1.2,
      splitByGrapheme: false
    })
    console.log('文本属性已更新')
  } else if (element.type === 'shape') {
    fabricObject.set({
      fill: element.style?.fill || '#ffffff',
      stroke: element.style?.stroke || '#000000',
      strokeWidth: element.style?.strokeWidth || 1
    })
  }
  
  // 重新渲染画布
  canvas.value.renderAll()
  
  // 对于文本对象，可能需要强制重新计算布局
  if (element.type === 'text') {
    console.log('强制重新计算文本布局')
    // 强制重新计算文本尺寸和换行
    fabricObject.setCoords()
    fabricObject.setPositionByOrigin(fabricObject.getCenterPoint(), 'center', 'center')
    
    // 强制重新渲染文本
    fabricObject.canvas.requestRenderAll()
  }
  
  console.log('画布已重新渲染')
  console.log('=== CanvasEditor: updateCanvasObject 完成 ===')
}

// 缩放控制
const zoomIn = () => {
  zoom.value = Math.min(zoom.value * 1.2, 3)
  updateZoom()
}

const zoomOut = () => {
  zoom.value = Math.max(zoom.value / 1.2, 0.1)
  updateZoom()
}

const resetZoom = () => {
  zoom.value = 1
  updateZoom()
}

const updateZoom = () => {
  if (canvas.value) {
    canvas.value.setZoom(zoom.value)
    canvas.value.renderAll()
  }
}

// 监听store变化 - 处理元素变化
watch(() => editorStore.canvasData.elements, (newElements, oldElements) => {
  console.log('=== CanvasEditor: 检测到元素变化 ===')
  console.log('新元素数量:', newElements.length)
  console.log('旧元素数量:', oldElements?.length || 0)
  
  if (!canvas.value) return
  
  // 如果元素数量发生变化，重新加载画布
  if (newElements.length !== (oldElements?.length || 0)) {
    console.log('元素数量变化，重新加载画布')
    nextTick(() => {
      loadElements()
    })
  } else if (oldElements) {
    // 检查是否有元素被更新（不是数量变化，而是内容变化）
    console.log('检查元素内容变化...')
    newElements.forEach((element, index) => {
      const oldElement = oldElements[index]
      if (oldElement) {
        const oldJson = JSON.stringify(oldElement)
        const newJson = JSON.stringify(element)
        console.log(`元素 ${element.id}: 内容是否变化:`, oldJson !== newJson)
        if (oldJson !== newJson) {
          console.log('检测到元素内容更新:', element.id)
          console.log('旧数据:', oldElement)
          console.log('新数据:', element)
          updateCanvasObject(element)
        }
      }
    })
  }
}, { deep: true, immediate: true })

// 监听画布尺寸变化
watch(() => [editorStore.canvasData.width, editorStore.canvasData.height], () => {
  if (canvas.value) {
    canvas.value.setDimensions({
      width: editorStore.canvasData.width,
      height: editorStore.canvasData.height
    })
    canvas.value.setBackgroundColor(editorStore.canvasData.backgroundColor)
    canvas.value.renderAll()
  }
})

// 监听选中元素变化，更新画布上的对象
watch(() => editorStore.selectedElement, (newElement) => {
  if (newElement && canvas.value) {
    updateCanvasObject(newElement)
  }
}, { deep: true })

// 添加一个专门监听选中元素尺寸变化的方法
const updateSelectedElementSize = () => {
  const selectedElement = editorStore.selectedElement
  if (selectedElement && canvas.value) {
    console.log('手动更新选中元素尺寸:', selectedElement.id, selectedElement.size)
    updateCanvasObject(selectedElement)
  }
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initCanvas()
  })
  
  // 监听添加元素事件
  window.addEventListener('addElementToCanvas', (event) => {
    console.log('收到添加元素事件:', event.detail)
    addElementToCanvas(event.detail)
  })
  
  // 监听更新元素事件
  window.addEventListener('updateCanvasElement', (event) => {
    console.log('收到更新元素事件:', event.detail)
    updateCanvasObject(event.detail)
  })
})

onUnmounted(() => {
  if (canvas.value) {
    canvas.value.dispose()
  }
  
  // 移除事件监听器
  window.removeEventListener('addElementToCanvas', (event) => {
    console.log('收到添加元素事件:', event.detail)
    addElementToCanvas(event.detail)
  })
  
  window.removeEventListener('updateCanvasElement', (event) => {
    console.log('收到更新元素事件:', event.detail)
    updateCanvasObject(event.detail)
  })
})

// 创建表格对象
const createTableObject = (element) => {
  const { content, position, size, style } = element
  const { rows, cols, data, colWidths, rowHeights, mergedCells } = content
  
  // 创建表格组
  const tableGroup = new fabric.Group([], {
    left: position.x,
    top: position.y,
    selectable: true,
    hasControls: true,
    hasBorders: true
  })
  
  // 计算单元格位置
  const getCellPosition = (row, col) => {
    let left = 0
    let top = 0
    
    // 计算左侧位置
    for (let i = 0; i < col; i++) {
      left += colWidths[i] || 100
    }
    
    // 计算顶部位置
    for (let i = 0; i < row; i++) {
      top += rowHeights[i] || 50
    }
    
    return { left, top }
  }
  
  // 检查单元格是否被合并
  const isCellMerged = (row, col) => {
    return mergedCells?.some(merge => 
      row >= merge.startRow && row <= merge.endRow && 
      col >= merge.startCol && col <= merge.endCol
    ) || false
  }
  
  // 检查单元格是否是合并的起始单元格
  const isMergeStart = (row, col) => {
    return mergedCells?.some(merge => 
      merge.startRow === row && merge.startCol === col
    ) || false
  }
  
  // 获取合并单元格的尺寸
  const getMergeSize = (row, col) => {
    const merge = mergedCells?.find(merge => 
      merge.startRow === row && merge.startCol === col
    )
    
    if (!merge) return { width: colWidths[col] || 100, height: rowHeights[row] || 50 }
    
    let width = 0
    let height = 0
    
    for (let i = merge.startCol; i <= merge.endCol; i++) {
      width += colWidths[i] || 100
    }
    
    for (let i = merge.startRow; i <= merge.endRow; i++) {
      height += rowHeights[i] || 50
    }
    
    return { width, height }
  }
  
  // 创建表格边框和单元格
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // 跳过被合并的非起始单元格
      if (isCellMerged(row, col) && !isMergeStart(row, col)) {
        continue
      }
      
      const { left, top } = getCellPosition(row, col)
      const { width, height } = isMergeStart(row, col) ? getMergeSize(row, col) : { 
        width: colWidths[col] || 100, 
        height: rowHeights[row] || 50 
      }
      
      // 创建单元格矩形
      const cellRect = new fabric.Rect({
        left,
        top,
        width,
        height,
        fill: row === 0 ? (style?.headerBackground || '#f0f0f0') : '#ffffff',
        stroke: style?.borderColor || '#000000',
        strokeWidth: style?.borderWidth || 1,
        selectable: false
      })
      
      // 创建单元格文本
      let cellContent = data[row]?.[col] || ''
      
      // 如果是合并的起始单元格，显示合并区域的所有内容
      if (isMergeStart(row, col)) {
        const merge = mergedCells?.find(merge => 
          merge.startRow === row && merge.startCol === col
        )
        if (merge) {
          // 收集合并区域的所有非空内容
          const contents = []
          for (let r = merge.startRow; r <= merge.endRow; r++) {
            for (let c = merge.startCol; c <= merge.endCol; c++) {
              const content = data[r]?.[c] || ''
              if (content.trim()) {
                contents.push(content)
              }
            }
          }
          cellContent = contents.join(' ')
        }
      }
      
      const cellText = new fabric.Text(cellContent, {
        left: left + (style?.cellPadding || 8),
        top: top + (style?.cellPadding || 8),
        fontSize: style?.fontSize || 14,
        fill: style?.textColor || '#000000',
        selectable: false
      })
      
      tableGroup.addWithUpdate(cellRect)
      tableGroup.addWithUpdate(cellText)
    }
  }
  
  return tableGroup
}
</script>

<style scoped>
.canvas-editor {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.canvas-wrapper {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background: #fff;
  overflow: hidden;
}

.fabric-canvas {
  display: block;
}

.zoom-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.zoom-controls .el-button-group {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style> 