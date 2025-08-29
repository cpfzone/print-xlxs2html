<template>
  <div class="canvas-preview">
    <div class="preview-container">
      <div 
        class="preview-canvas"
        :style="{
          width: canvasData.width + 'px',
          height: canvasData.height + 'px',
          backgroundColor: canvasData.backgroundColor,
          transform: `scale(${scale})`
        }"
      >
        <!-- 渲染元素 -->
        <div
          v-for="element in canvasData.elements"
          :key="element.id"
          class="preview-element"
          :style="getElementStyle(element)"
        >
          <!-- 文本元素 -->
          <div v-if="element.type === 'text'" class="text-element">
            <span v-html="formatTextContent(element.content)"></span>
          </div>
          
          <!-- 图片元素 -->
          <img 
            v-else-if="element.type === 'image'" 
            :src="element.content" 
            :alt="element.id"
            class="image-element"
          />
          
          <!-- 二维码元素 -->
          <div v-else-if="element.type === 'qrcode'" class="qrcode-element">
            <div class="qrcode-placeholder">
              QR: {{ element.content }}
            </div>
          </div>
          
          <!-- 形状元素 -->
          <div v-else-if="element.type === 'shape'" class="shape-element">
            <div 
              v-if="element.content === 'rectangle'"
              class="rectangle"
              :style="{
                backgroundColor: element.style?.fill || '#ffffff',
                border: `${element.style?.strokeWidth || 1}px solid ${element.style?.stroke || '#000000'}`
              }"
            ></div>
          </div>
          
          <!-- 表格元素 -->
          <div v-else-if="element.type === 'table'" class="table-element">
            <table 
              :style="{
                width: '100%',
                height: '100%',
                borderCollapse: 'collapse',
                fontSize: (element.style?.fontSize || 14) + 'px',
                color: element.style?.textColor || '#000000'
              }"
            >
              <tbody>
                <tr v-for="(row, rowIndex) in element.content.data" :key="rowIndex">
                  <td 
                    v-for="(cell, colIndex) in row" 
                    :key="colIndex"
                    :style="{
                      border: `${element.style?.borderWidth || 1}px solid ${element.style?.borderColor || '#000000'}`,
                      padding: (element.style?.cellPadding || 8) + 'px',
                      backgroundColor: rowIndex === 0 ? (element.style?.headerBackground || '#f0f0f0') : '#ffffff',
                      textAlign: 'left',
                      verticalAlign: 'top',
                      width: element.content.colWidths?.[colIndex] ? element.content.colWidths[colIndex] + 'px' : 'auto',
                      height: element.content.rowHeights?.[rowIndex] ? element.content.rowHeights[rowIndex] + 'px' : 'auto',
                      display: isCellMerged(element, rowIndex, colIndex) && !isMergeStart(element, rowIndex, colIndex) ? 'none' : 'table-cell'
                    }"
                    :colspan="getMergeColspan(element, rowIndex, colIndex)"
                    :rowspan="getMergeRowspan(element, rowIndex, colIndex)"
                  >
                    {{ getCellContent(element, rowIndex, colIndex) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 缩放控制 -->
    <div class="preview-controls">
      <el-button-group>
        <el-button @click="zoomOut" size="small">
          <el-icon><ZoomOut /></el-icon>
        </el-button>
        <el-button @click="resetZoom" size="small">{{ Math.round(scale * 100) }}%</el-button>
        <el-button @click="zoomIn" size="small">
          <el-icon><ZoomIn /></el-icon>
        </el-button>
      </el-button-group>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { isCellMerged, isMergeStart, getMergeColspan, getMergeRowspan, getCellContent } from '@/utils/tableRenderer'

const editorStore = useEditorStore()
const scale = ref(0.5) // 默认50%缩放

// 计算属性
const canvasData = computed(() => editorStore.canvasData)

// 获取元素样式
const getElementStyle = (element) => {
  const baseStyle = {
    position: 'absolute',
    left: element.position.x + 'px',
    top: element.position.y + 'px',
    width: element.size.width + 'px',
    height: element.size.height + 'px',
    transform: element.rotation ? `rotate(${element.rotation}deg)` : 'none'
  }

  if (element.type === 'text') {
    return {
      ...baseStyle,
      fontSize: (element.style?.fontSize || 16) + 'px',
      color: element.style?.color || '#000000',
      fontWeight: element.style?.bold ? 'bold' : 'normal',
      fontStyle: element.style?.italic ? 'italic' : 'normal',
      textAlign: element.style?.textAlign || 'left',
      display: 'flex',
      alignItems: 'center',
      justifyContent: element.style?.textAlign === 'center' ? 'center' : 
                      element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start'
    }
  }

  return baseStyle
}

// 格式化文本内容，支持换行
const formatTextContent = (content) => {
  return content.replace(/\n/g, '<br>')
}



// 缩放控制
const zoomIn = () => {
  scale.value = Math.min(scale.value * 1.2, 2)
}

const zoomOut = () => {
  scale.value = Math.max(scale.value / 1.2, 0.1)
}

const resetZoom = () => {
  scale.value = 0.5
}
</script>

<style scoped>
.canvas-preview {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.preview-container {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background: #fff;
  overflow: hidden;
  transform-origin: top left;
}

.preview-canvas {
  position: relative;
  background: #fff;
}

.preview-element {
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

.preview-controls {
  margin-top: 15px;
}

.preview-controls .el-button-group {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style> 