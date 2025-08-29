<template>
  <div class="editor-container">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-button-group>
          <el-button @click="undo" :disabled="!canUndo">
            <el-icon><ArrowLeft /></el-icon>
            撤销
          </el-button>
          <el-button @click="redo" :disabled="!canRedo">
            <el-icon><ArrowRight /></el-icon>
            重做
          </el-button>
        </el-button-group>
        
        <el-divider direction="vertical" />
        
        <!-- 旋转控制 -->
        <div class="rotation-controls">
          <el-button 
            @click="rotateCanvas" 
            :disabled="isRotating"
            :type="isLandscape ? 'warning' : 'primary'"
          >
            <el-icon><Refresh /></el-icon>
            {{ isLandscape ? '切换到竖屏' : '切换到横屏' }}
          </el-button>
        </div>
        
        <el-divider direction="vertical" />
        
        <div class="paper-size-controls">
          <el-select v-model="currentPaperSize" @change="onPaperSizeChange" placeholder="选择纸张尺寸" style="width: 200px;">
            <el-option
              v-for="(size, key) in paperSizes"
              :key="key"
              :label="size.name"
              :value="key"
            />
          </el-select>
          
          <!-- 自定义尺寸输入框 -->
          <div v-if="currentPaperSize === 'custom'" class="custom-size-inputs">
            <el-input-number
              v-model="customWidth"
              :min="100"
              :max="3000"
              placeholder="宽度"
              size="small"
              style="width: 100px;"
              @change="updateCustomSize"
            />
            <span style="margin: 0 8px; color: #666;">×</span>
            <el-input-number
              v-model="customHeight"
              :min="100"
              :max="3000"
              placeholder="高度"
              size="small"
              style="width: 100px;"
              @change="updateCustomSize"
            />
            <span style="margin-left: 8px; color: #666; font-size: 12px;">px</span>
          </div>
        </div>
      </div>
      
      <div class="toolbar-right">
        <el-button-group>
          <el-button @click="preview">
            <el-icon><View /></el-icon>
            预览
          </el-button>
          <el-button @click="exportPDF" type="primary">
            <el-icon><Document /></el-icon>
            导出PDF
          </el-button>
          <el-button @click="exportHTML">
            <el-icon><Document /></el-icon>
            导出HTML
          </el-button>
          <el-button @click="print">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
        </el-button-group>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧工具面板 -->
      <div class="tool-panel">
        <ToolPanel />
      </div>

      <!-- 中间画布区域 -->
      <div class="canvas-container">
        <CanvasEditor />
      </div>

      <!-- 右侧属性面板 -->
      <div class="property-panel">
        <PropertyPanel />
      </div>
    </div>

    <!-- 预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="预览"
      width="80%"
      :before-close="closePreview"
    >
      <div class="preview-content">
        <CanvasPreview />
      </div>
      <template #footer>
        <el-button @click="closePreview">关闭</el-button>
        <el-button type="primary" @click="exportPDF">导出PDF</el-button>
      </template>
    </el-dialog>

    <!-- 表格编辑对话框 -->
    <TableEditDialog
      v-model:visible="tableEditVisible"
      :table-element="tableEditElement"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useEditorStore } from '@/stores/editor'
import ToolPanel from '@/components/ToolPanel.vue'
import CanvasEditor from '@/components/CanvasEditor.vue'
import PropertyPanel from '@/components/PropertyPanel.vue'
import CanvasPreview from '@/components/CanvasPreview.vue'
import TableEditDialog from '@/components/TableEditDialog.vue'
import { exportToPDF, exportToHTML, printCanvas } from '@/utils/exportWithTable'
import { ArrowLeft, ArrowRight, View, Document, Printer, Refresh } from '@element-plus/icons-vue'

const editorStore = useEditorStore()
const previewVisible = ref(false)

// 表格编辑相关状态
const tableEditVisible = ref(false)
const tableEditElement = ref(null)

// 旋转相关状态
const isRotating = ref(false)
const isLandscape = computed(() => {
  return editorStore.canvasData.width > editorStore.canvasData.height
})

// 自定义尺寸输入框的响应式数据
const customWidth = ref(794)
const customHeight = ref(1123)

// 从store获取状态和方法
const {
  currentPaperSize,
  canUndo,
  canRedo,
  paperSizes,
  undo,
  redo,
  updateCanvasSize,
  exportCanvas
} = editorStore

// 监听画布尺寸变化，同步自定义尺寸输入框
watch(() => editorStore.canvasData, (newData) => {
  if (currentPaperSize.value === 'custom') {
    customWidth.value = newData.width
    customHeight.value = newData.height
  }
}, { deep: true })

// 纸张尺寸变化
const onPaperSizeChange = (sizeKey) => {
  const size = paperSizes[sizeKey]
  if (size) {
    if (sizeKey === 'custom') {
      // 选择自定义时，使用当前输入框的值
      updateCanvasSize(customWidth.value, customHeight.value)
    } else {
      // 选择预设尺寸时，更新输入框的值
      customWidth.value = size.width
      customHeight.value = size.height
      updateCanvasSize(size.width, size.height)
    }
  }
}

// 更新自定义尺寸
const updateCustomSize = () => {
  if (currentPaperSize.value === 'custom') {
    updateCanvasSize(customWidth.value, customHeight.value)
  }
}

// 旋转画布
const rotateCanvas = async () => {
  if (isRotating.value) return
  
  isRotating.value = true
  ElMessage.info('正在旋转画布...')
  
  try {
    const currentWidth = editorStore.canvasData.width
    const currentHeight = editorStore.canvasData.height
    
    // 交换宽高
    const newWidth = currentHeight
    const newHeight = currentWidth
    
    // 更新画布尺寸
    updateCanvasSize(newWidth, newHeight)
    
    // 更新自定义尺寸输入框
    if (currentPaperSize.value === 'custom') {
      customWidth.value = newWidth
      customHeight.value = newHeight
    }
    
    // 等待画布更新完成
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // 调整所有元素的位置和尺寸
    await adjustElementsForRotation(currentWidth, currentHeight, newWidth, newHeight)
    
    ElMessage.success(`已切换到${isLandscape.value ? '横屏' : '竖屏'}模式`)
    
  } catch (error) {
    ElMessage.error('旋转画布失败: ' + error.message)
  } finally {
    isRotating.value = false
  }
}

// 调整元素位置和尺寸以适应旋转
const adjustElementsForRotation = async (oldWidth, oldHeight, newWidth, newHeight) => {
  const elements = editorStore.canvasData.elements
  
  // 批量更新元素，避免频繁的重新渲染
  const updates = elements.map(element => {
    // 计算新的位置
    const newPosition = calculateRotatedPosition(
      element.position.x, 
      element.position.y, 
      oldWidth, 
      oldHeight, 
      newWidth, 
      newHeight,
      element.size.width,
      element.size.height
    )
    
    // 计算新的尺寸（如果需要调整）
    const newSize = calculateRotatedSize(
      element.size.width,
      element.size.height,
      oldWidth,
      oldHeight,
      newWidth,
      newHeight,
      element.type
    )
    
    return {
      id: element.id,
      updates: {
        position: newPosition,
        size: newSize
      }
    }
  })
  
  // 批量更新所有元素
  updates.forEach(({ id, updates }) => {
    editorStore.updateElement(id, updates)
  })
  
  // 等待更新完成
  await new Promise(resolve => setTimeout(resolve, 50))
}

// 计算旋转后的位置
const calculateRotatedPosition = (x, y, oldWidth, oldHeight, newWidth, newHeight, elementWidth, elementHeight) => {
  // 将坐标转换为相对于画布中心的坐标
  const centerX = oldWidth / 2
  const centerY = oldHeight / 2
  const relativeX = x - centerX
  const relativeY = y - centerY
  
  // 旋转90度（顺时针）
  const rotatedX = relativeY
  const rotatedY = -relativeX
  
  // 转换回绝对坐标
  const newCenterX = newWidth / 2
  const newCenterY = newHeight / 2
  let newX = newCenterX + rotatedX
  let newY = newCenterY + rotatedY
  
  // 确保元素不会超出画布边界
  newX = Math.max(0, Math.min(newX, newWidth - elementWidth))
  newY = Math.max(0, Math.min(newY, newHeight - elementHeight))
  
  // 如果元素仍然超出边界，尝试调整到画布中心
  if (newX < 0 || newY < 0 || newX + elementWidth > newWidth || newY + elementHeight > newHeight) {
    newX = Math.max(0, (newWidth - elementWidth) / 2)
    newY = Math.max(0, (newHeight - elementHeight) / 2)
  }
  
  return { x: newX, y: newY }
}

// 计算旋转后的尺寸
const calculateRotatedSize = (width, height, oldWidth, oldHeight, newWidth, newHeight, elementType) => {
  // 对于大多数元素，保持原始尺寸
  // 但对于表格等特殊元素，可能需要调整
  if (elementType === 'table') {
    // 对于表格，可能需要调整尺寸以适应新的画布
    const scaleX = newWidth / oldWidth
    const scaleY = newHeight / oldHeight
    const scale = Math.min(scaleX, scaleY, 1) // 不放大，只缩小
    
    return {
      width: width * scale,
      height: height * scale
    }
  }
  
  return { width, height }
}

// 预览
const preview = () => {
  previewVisible.value = true
}

// 关闭预览
const closePreview = () => {
  previewVisible.value = false
}

// 导出PDF
const exportPDF = async () => {
  try {
    const canvasData = exportCanvas()
    await exportToPDF(canvasData)
    ElMessage.success('PDF导出成功')
  } catch (error) {
    ElMessage.error('PDF导出失败: ' + error.message)
  }
}

// 导出HTML
const exportHTML = async () => {
  try {
    const canvasData = exportCanvas()
    await exportToHTML(canvasData)
    ElMessage.success('HTML导出成功')
  } catch (error) {
    ElMessage.error('HTML导出失败: ' + error.message)
  }
}

// 打印
const print = async () => {
  try {
    const canvasData = exportCanvas()
    await printCanvas(canvasData)
  } catch (error) {
    ElMessage.error('打印失败: ' + error.message)
  }
}

// 生命周期钩子
onMounted(() => {
  // 监听表格编辑事件
  window.addEventListener('editTableContent', (event) => {
    tableEditElement.value = event.detail
    tableEditVisible.value = true
  })
})

onUnmounted(() => {
  // 移除事件监听器
  window.removeEventListener('editTableContent', (event) => {
    tableEditElement.value = event.detail
    tableEditVisible.value = true
  })
})
</script>

<style scoped>
.editor-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.toolbar {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.paper-size-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rotation-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.custom-size-inputs {
  display: flex;
  align-items: center;
  background: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.tool-panel {
  width: 280px;
  background: #fff;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
}

.canvas-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow: auto;
}

.property-panel {
  width: 320px;
  background: #fff;
  border-left: 1px solid #e4e7ed;
  overflow-y: auto;
}

.preview-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background: #f5f5f5;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .tool-panel {
    width: 240px;
  }
  
  .property-panel {
    width: 280px;
  }
}

@media (max-width: 768px) {
  .tool-panel,
  .property-panel {
    position: fixed;
    top: 60px;
    bottom: 0;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .tool-panel.show {
    transform: translateX(0);
  }
  
  .property-panel {
    right: 0;
    transform: translateX(100%);
  }
  
  .property-panel.show {
    transform: translateX(0);
  }
}
</style> 