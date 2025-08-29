<template>
  <div class="property-panel">
    <div class="panel-header">
      <h3>属性</h3>
    </div>
    
    <div class="panel-content">
      <!-- 画布属性 -->
      <div class="property-section">
        <h4>画布设置</h4>
        <el-form label-position="top" size="small">
          <el-form-item label="宽度 (px)">
            <el-input-number 
              v-model="canvasData.width" 
              :min="100" 
              :max="2000"
              @change="updateCanvasWidth"
            />
          </el-form-item>
          <el-form-item label="高度 (px)">
            <el-input-number 
              v-model="canvasData.height" 
              :min="100" 
              :max="2000"
              @change="updateCanvasHeight"
            />
          </el-form-item>
          <el-form-item label="背景色">
            <el-color-picker 
              v-model="canvasData.backgroundColor"
              @change="updateBackgroundColor"
            />
          </el-form-item>
        </el-form>
      </div>

      <!-- 元素属性 -->
      <div v-if="selectedElement" class="property-section">
        <h4>元素属性</h4>
        
        <!-- 位置和尺寸 -->
        <el-form label-position="top" size="small">
          <el-form-item label="位置 X">
            <el-input-number 
              v-model="selectedElement.position.x" 
              :min="0"
              @change="updateElementPosition"
            />
          </el-form-item>
          <el-form-item label="位置 Y">
            <el-input-number 
              v-model="selectedElement.position.y" 
              :min="0"
              @change="updateElementPosition"
            />
          </el-form-item>
          <el-form-item label="宽度">
            <el-input-number 
              v-model="selectedElement.size.width" 
              :min="1"
              @change="updateElementSize"
            />
          </el-form-item>
          <el-form-item label="高度">
            <el-input-number 
              v-model="selectedElement.size.height" 
              :min="1"
              @change="updateElementSize"
            />
          </el-form-item>
        </el-form>

        <!-- 文本属性 -->
        <div v-if="selectedElement.type === 'text'" class="text-properties">
          <el-form label-position="top" size="small">
            <el-form-item label="文本内容">
              <el-input 
                v-model="selectedElement.content"
                type="textarea"
                :rows="3"
                @input="updateTextContent"
              />
            </el-form-item>
            <el-form-item label="字体大小">
              <el-input-number 
                v-model="selectedElement.style.fontSize" 
                :min="8" 
                :max="72"
                @change="updateTextStyle"
              />
            </el-form-item>
            <el-form-item label="字体颜色">
              <el-color-picker 
                v-model="selectedElement.style.color"
                @change="updateTextStyle"
              />
            </el-form-item>
            <el-form-item label="文本对齐">
              <el-radio-group v-model="selectedElement.style.textAlign" @change="updateTextStyle">
                <el-radio-button label="left">左对齐</el-radio-button>
                <el-radio-button label="center">居中</el-radio-button>
                <el-radio-button label="right">右对齐</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-checkbox 
                v-model="selectedElement.style.bold"
                @change="updateTextStyle"
              >
                粗体
              </el-checkbox>
              <el-checkbox 
                v-model="selectedElement.style.italic"
                @change="updateTextStyle"
              >
                斜体
              </el-checkbox>
            </el-form-item>
          </el-form>
        </div>

        <!-- 图片属性 -->
        <div v-if="selectedElement.type === 'image'" class="image-properties">
          <el-form label-position="top" size="small">
            <el-form-item label="图片预览">
              <div class="image-preview">
                <img :src="selectedElement.content" alt="预览" />
              </div>
            </el-form-item>
            <el-form-item>
              <el-button @click="replaceImage" type="primary" size="small">
                替换图片
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 形状属性 -->
        <div v-if="selectedElement.type === 'shape'" class="shape-properties">
          <el-form label-position="top" size="small">
            <el-form-item label="填充色">
              <el-color-picker 
                v-model="selectedElement.style.fill"
                @change="updateShapeStyle"
              />
            </el-form-item>
            <el-form-item label="边框色">
              <el-color-picker 
                v-model="selectedElement.style.stroke"
                @change="updateShapeStyle"
              />
            </el-form-item>
            <el-form-item label="边框宽度">
              <el-input-number 
                v-model="selectedElement.style.strokeWidth" 
                :min="0" 
                :max="10"
                @change="updateShapeStyle"
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- 表格属性 -->
        <div v-if="selectedElement.type === 'table'" class="table-properties">
          <el-form label-position="top" size="small">
            <el-form-item label="表格样式">
              <el-form-item label="边框颜色">
                <el-color-picker 
                  v-model="selectedElement.style.borderColor"
                  @change="updateTableStyle"
                />
              </el-form-item>
              <el-form-item label="边框宽度">
                <el-input-number 
                  v-model="selectedElement.style.borderWidth" 
                  :min="0" 
                  :max="5"
                  @change="updateTableStyle"
                />
              </el-form-item>
              <el-form-item label="表头背景色">
                <el-color-picker 
                  v-model="selectedElement.style.headerBackground"
                  @change="updateTableStyle"
                />
              </el-form-item>
              <el-form-item label="单元格内边距">
                <el-input-number 
                  v-model="selectedElement.style.cellPadding" 
                  :min="0" 
                  :max="20"
                  @change="updateTableStyle"
                />
              </el-form-item>
              <el-form-item label="字体大小">
                <el-input-number 
                  v-model="selectedElement.style.fontSize" 
                  :min="8" 
                  :max="24"
                  @change="updateTableStyle"
                />
              </el-form-item>
              <el-form-item label="字体颜色">
                <el-color-picker 
                  v-model="selectedElement.style.textColor"
                  @change="updateTableStyle"
                />
              </el-form-item>
            </el-form-item>
            <el-form-item>
              <el-button @click="editTableContent" type="primary" size="small">
                编辑表格内容
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 操作按钮 -->
        <div class="element-actions">
          <el-button @click="deleteElement" type="danger" size="small">
            删除元素
          </el-button>
          <el-button @click="duplicateElement" size="small">
            复制元素
          </el-button>
        </div>
      </div>

      <!-- 无选中元素时的提示 -->
      <div v-else class="no-selection">
        <el-empty description="请选择一个元素来编辑属性" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { useEditorStore } from '@/stores/editor'

const editorStore = useEditorStore()

// 计算属性
const canvasData = computed(() => editorStore.canvasData)
const selectedElement = computed(() => {
  const element = editorStore.selectedElement
  console.log('PropertyPanel: 选中元素变化:', element)
  if (element) {
    console.log('选中元素位置:', element.position)
    console.log('选中元素尺寸:', element.size)
  }
  return element
})

// 画布属性更新
const updateCanvasWidth = (width) => {
  editorStore.updateCanvasSize(width, canvasData.value.height)
}

const updateCanvasHeight = (height) => {
  editorStore.updateCanvasSize(canvasData.value.width, height)
}

const updateBackgroundColor = (color) => {
  editorStore.canvasData.backgroundColor = color
}

// 元素属性更新
const updateElementPosition = () => {
  if (selectedElement.value) {
    editorStore.updateElement(selectedElement.value.id, {
      position: selectedElement.value.position
    })
  }
}

const updateElementSize = () => {
  console.log('=== PropertyPanel: updateElementSize 开始 ===')
  if (selectedElement.value) {
    console.log('更新元素尺寸:', selectedElement.value.id, selectedElement.value.size)
    editorStore.updateElement(selectedElement.value.id, {
      size: selectedElement.value.size
    })
    console.log('元素尺寸已更新到store')
    
    // 触发自定义事件通知CanvasEditor更新
    nextTick(() => {
      console.log('触发画布更新事件')
      window.dispatchEvent(new CustomEvent('updateCanvasElement', { 
        detail: selectedElement.value 
      }))
      
      // 如果是文本元素，还需要强制重新计算文本布局
      if (selectedElement.value.type === 'text') {
        console.log('文本元素尺寸更新，强制重新计算布局')
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('updateCanvasElement', { 
            detail: selectedElement.value 
          }))
        }, 100)
      }
    })
  } else {
    console.warn('没有选中的元素')
  }
  console.log('=== PropertyPanel: updateElementSize 完成 ===')
}

const updateTextContent = () => {
  if (selectedElement.value) {
    editorStore.updateElement(selectedElement.value.id, {
      content: selectedElement.value.content
    })
  }
}

const updateTextStyle = () => {
  if (selectedElement.value) {
    editorStore.updateElement(selectedElement.value.id, {
      style: selectedElement.value.style
    })
  }
}

const updateShapeStyle = () => {
  if (selectedElement.value) {
    editorStore.updateElement(selectedElement.value.id, {
      style: selectedElement.value.style
    })
  }
}

// 元素操作
const deleteElement = () => {
  if (selectedElement.value) {
    editorStore.removeElement(selectedElement.value.id)
    ElMessage.success('元素已删除')
  }
}

const duplicateElement = () => {
  if (selectedElement.value) {
    const newElement = {
      ...selectedElement.value,
      id: undefined, // 让store生成新ID
      position: {
        x: selectedElement.value.position.x + 20,
        y: selectedElement.value.position.y + 20
      }
    }
    editorStore.addElement(newElement)
    ElMessage.success('元素已复制')
  }
}

const replaceImage = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file && selectedElement.value) {
      const reader = new FileReader()
      reader.onload = (e) => {
        editorStore.updateElement(selectedElement.value.id, {
          content: e.target.result
        })
        ElMessage.success('图片已替换')
      }
      reader.readAsDataURL(file)
    }
  }
  input.click()
}

// 表格相关方法
const updateTableStyle = () => {
  if (selectedElement.value) {
    editorStore.updateElement(selectedElement.value.id, {
      style: { ...selectedElement.value.style }
    })
  }
}

const editTableContent = () => {
  if (selectedElement.value && selectedElement.value.type === 'table') {
    // 触发表格编辑事件
    window.dispatchEvent(new CustomEvent('editTableContent', {
      detail: selectedElement.value
    }))
  }
}
</script>

<style scoped>
.property-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #fafafa;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.panel-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.property-section {
  margin-bottom: 25px;
}

.property-section h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.text-properties,
.image-properties,
.shape-properties,
.table-properties {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.image-preview {
  width: 100%;
  height: 120px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.element-actions {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 10px;
}

.no-selection {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

/* 表单样式调整 */
:deep(.el-form-item__label) {
  font-size: 12px;
  color: #606266;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-radio-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.el-checkbox) {
  margin-right: 15px;
}
</style> 