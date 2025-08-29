<template>
  <div class="tool-panel">
    <div class="panel-header">
      <h3>工具</h3>
    </div>
    
    <div class="panel-content">
      <!-- 基础元素 -->
      <div class="tool-section">
        <h4>基础元素</h4>
        <div class="tool-grid">
          <div class="tool-item" @click="addText">
            <el-icon><Document /></el-icon>
            <span>文本</span>
          </div>
          <div class="tool-item" @click="addImage">
            <el-icon><Picture /></el-icon>
            <span>图片</span>
          </div>
          <div class="tool-item" @click="addQRCode">
            <el-icon><Grid /></el-icon>
            <span>二维码</span>
          </div>
          <div class="tool-item" @click="addShape">
            <el-icon><Box /></el-icon>
            <span>形状</span>
          </div>
          <div class="tool-item" @click="addTable">
            <el-icon><GridIcon /></el-icon>
            <span>表格</span>
          </div>
        </div>
      </div>

      <!-- 图片上传 -->
      <div class="tool-section">
        <h4>图片上传</h4>
        <el-upload
          ref="uploadRef"
          :auto-upload="false"
          :show-file-list="false"
          accept="image/*"
          @change="handleImageUpload"
        >
          <el-button type="primary" style="width: 100%">
            <el-icon><Upload /></el-icon>
            选择图片
          </el-button>
        </el-upload>
      </div>

      <!-- 模板库 -->
      <div class="tool-section">
        <h4>模板库</h4>
        <div class="template-list">
          <div 
            v-for="template in templates" 
            :key="template.id"
            class="template-item"
            @click="loadTemplate(template)"
          >
            <div class="template-preview">
              <img :src="template.preview" :alt="template.name" />
            </div>
            <div class="template-info">
              <span class="template-name">{{ template.name }}</span>
              <span class="template-size">{{ template.size }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="tool-section">
        <h4>操作</h4>
        <div class="action-buttons">
          <el-button @click="clearCanvas" type="danger" style="width: 100%; margin-bottom: 10px;">
            清空画布
          </el-button>
          <el-button @click="saveTemplateToLibrary" type="success" style="width: 100%; margin-bottom: 10px;">
            保存到模板库
          </el-button>
          <el-button @click="exportTemplate" type="primary" style="width: 100%; margin-bottom: 10px;">
            导出模板文件
          </el-button>
          <el-button @click="loadFromFile" style="width: 100%;">
            从文件加载
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 表格编辑对话框 -->
    <el-dialog
      v-model="tableDialogVisible"
      title="创建表格"
      width="80%"
      :before-close="() => tableDialogVisible = false"
    >
      <div class="table-editor">
        <!-- 表格基本设置 -->
        <div class="table-basic-settings">
          <el-form :model="tableConfig" label-width="100px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="行数">
                  <el-input-number 
                    v-model="tableConfig.rows" 
                    :min="1" 
                    :max="20"
                    @change="updateTableSize"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="列数">
                  <el-input-number 
                    v-model="tableConfig.cols" 
                    :min="1" 
                    :max="20"
                    @change="updateTableSize"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        
        <!-- 表格内容编辑 -->
        <div class="table-content-editor">
          <h4>表格内容</h4>
          <div class="table-grid">
            <div 
              v-for="(row, rowIndex) in tableConfig.data" 
              :key="rowIndex"
              class="table-row"
            >
              <div 
                v-for="(cell, colIndex) in row" 
                :key="colIndex"
                class="table-cell"
                :class="{
                  'merged': isCellMerged(rowIndex, colIndex),
                  'merge-start': isMergeStart(rowIndex, colIndex),
                  'selected': isSelected(rowIndex, colIndex)
                }"
                :style="{
                  width: tableConfig.colWidths[colIndex] + 'px',
                  height: tableConfig.rowHeights[rowIndex] + 'px',
                  display: isCellMerged(rowIndex, colIndex) && !isMergeStart(rowIndex, colIndex) ? 'none' : 'block'
                }"
                @click="handleCellClick(rowIndex, colIndex)"
              >
                <el-input
                  v-model="tableConfig.data[rowIndex][colIndex]"
                  size="small"
                  placeholder="输入内容"
                />
              </div>
            </div>
          </div>
        </div>
        
        <!-- 行列宽高设置 -->
        <div class="table-size-settings">
          <h4>行列设置</h4>
          <el-row :gutter="20">
            <el-col :span="12">
              <h5>列宽设置</h5>
              <div 
                v-for="(width, index) in tableConfig.colWidths" 
                :key="index"
                class="size-setting-item"
              >
                <span>第{{ index + 1 }}列:</span>
                <el-input-number 
                  v-model="tableConfig.colWidths[index]" 
                  :min="50" 
                  :max="300"
                  size="small"
                />
              </div>
            </el-col>
            <el-col :span="12">
              <h5>行高设置</h5>
              <div 
                v-for="(height, index) in tableConfig.rowHeights" 
                :key="index"
                class="size-setting-item"
              >
                <span>第{{ index + 1 }}行:</span>
                <el-input-number 
                  v-model="tableConfig.rowHeights[index]" 
                  :min="30" 
                  :max="200"
                  size="small"
                />
              </div>
            </el-col>
          </el-row>
        </div>
        
        <!-- 合并单元格操作 -->
        <div class="merge-settings">
          <h4>合并单元格</h4>
          <p>点击单元格选择起始位置，然后点击目标单元格完成合并</p>
          <div class="merge-buttons">
            <el-button @click="clearMerges" size="small">清除所有合并</el-button>
            <el-button 
              v-if="selectedCell" 
              @click="cancelSelection" 
              size="small" 
              type="warning"
            >
              取消选择
            </el-button>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="tableDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmCreateTable">创建表格</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Picture, Grid, Box, Upload, Grid as GridIcon } from '@element-plus/icons-vue'
import { useEditorStore } from '@/stores/editor'

const editorStore = useEditorStore()
const uploadRef = ref()

// 模板数据
const templates = ref([
  {
    id: '1',
    name: '名片模板',
    size: '90×54mm',
    preview: '/templates/business-card.jpg'
  },
  {
    id: '2',
    name: 'A4信纸',
    size: '210×297mm',
    preview: '/templates/a4-letter.jpg'
  },
  {
    id: '3',
    name: '标签模板',
    size: '100×50mm',
    preview: '/templates/label.jpg'
  }
])

// 添加文本
const addText = () => {
  console.log('=== 开始添加文本元素 ===')
  console.log('addText方法被调用')
  
  try {
    const textElement = {
      type: 'text',
      content: '请输入文本',
      position: { x: 100, y: 100 },
      size: { width: 200, height: 50 },
      style: {
        fontSize: 16,
        color: '#000000',
        bold: false,
        italic: false,
        textAlign: 'left'
      }
    }
    
    console.log('文本元素数据:', textElement)
    console.log('当前store状态:', editorStore.canvasData)
    
    editorStore.addElement(textElement)
    
    console.log('文本元素已添加到store')
    console.log('添加后的元素数量:', editorStore.canvasData.elements.length)
    
    // 添加用户反馈
    ElMessage.success('文本元素已添加')
    
  } catch (error) {
    console.error('添加文本元素时出错:', error)
    ElMessage.error('添加文本元素失败: ' + error.message)
  }
  
  console.log('=== 添加文本元素完成 ===')
}

// 添加图片
const addImage = () => {
  uploadRef.value.$el.querySelector('input').click()
}

// 处理图片上传
const handleImageUpload = (file) => {
  if (file.raw) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editorStore.addElement({
        type: 'image',
        content: e.target.result,
        position: { x: 100, y: 100 },
        size: { width: 200, height: 150 }
      })
    }
    reader.readAsDataURL(file.raw)
  }
}

// 添加二维码
const addQRCode = () => {
  editorStore.addElement({
    type: 'qrcode',
    content: 'https://example.com',
    position: { x: 100, y: 100 },
    size: { width: 100, height: 100 }
  })
}

// 添加形状
const addShape = () => {
  editorStore.addElement({
    type: 'shape',
    content: 'rectangle',
    position: { x: 100, y: 100 },
    size: { width: 150, height: 100 },
    style: {
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 1
    }
  })
}

// 表格编辑对话框状态
const tableDialogVisible = ref(false)
const tableConfig = ref({
  rows: 3,
  cols: 3,
  data: [
    ['标题1', '标题2', '标题3'],
    ['数据1', '数据2', '数据3'],
    ['数据4', '数据5', '数据6']
  ],
  colWidths: [],
  rowHeights: [],
  mergedCells: []
})

// 添加表格
const addTable = () => {
  // 初始化表格配置
  tableConfig.value = {
    rows: 3,
    cols: 3,
    data: [
      ['标题1', '标题2', '标题3'],
      ['数据1', '数据2', '数据3'],
      ['数据4', '数据5', '数据6']
    ],
    colWidths: [],
    rowHeights: [],
    mergedCells: []
  }
  
  // 初始化行列宽高
  for (let i = 0; i < tableConfig.value.cols; i++) {
    tableConfig.value.colWidths[i] = 100
  }
  for (let i = 0; i < tableConfig.value.rows; i++) {
    tableConfig.value.rowHeights[i] = 50
  }
  
  tableDialogVisible.value = true
}

// 确认创建表格
const confirmCreateTable = () => {
  editorStore.addElement({
    type: 'table',
    content: {
      rows: tableConfig.value.rows,
      cols: tableConfig.value.cols,
      data: tableConfig.value.data,
      colWidths: tableConfig.value.colWidths,
      rowHeights: tableConfig.value.rowHeights,
      mergedCells: tableConfig.value.mergedCells
    },
    position: { x: 100, y: 100 },
    size: { 
      width: tableConfig.value.colWidths.reduce((sum, width) => sum + width, 0),
      height: tableConfig.value.rowHeights.reduce((sum, height) => sum + height, 0)
    },
    style: {
      borderColor: '#000000',
      borderWidth: 1,
      headerBackground: '#f0f0f0',
      cellPadding: 8,
      fontSize: 14,
      textColor: '#000000'
    }
  })
  
  tableDialogVisible.value = false
  ElMessage.success('表格元素已添加')
}

// 更新表格行列数
const updateTableSize = () => {
  const { rows, cols } = tableConfig.value
  
  // 调整数据数组
  while (tableConfig.value.data.length < rows) {
    tableConfig.value.data.push(new Array(cols).fill(''))
  }
  while (tableConfig.value.data.length > rows) {
    tableConfig.value.data.pop()
  }
  
  for (let i = 0; i < tableConfig.value.data.length; i++) {
    while (tableConfig.value.data[i].length < cols) {
      tableConfig.value.data[i].push('')
    }
    while (tableConfig.value.data[i].length > cols) {
      tableConfig.value.data[i].pop()
    }
  }
  
  // 调整列宽数组
  while (tableConfig.value.colWidths.length < cols) {
    tableConfig.value.colWidths.push(100)
  }
  while (tableConfig.value.colWidths.length > cols) {
    tableConfig.value.colWidths.pop()
  }
  
  // 调整行高数组
  while (tableConfig.value.rowHeights.length < rows) {
    tableConfig.value.rowHeights.push(50)
  }
  while (tableConfig.value.rowHeights.length > rows) {
    tableConfig.value.rowHeights.pop()
  }
}

// 合并单元格
const mergeCells = (startRow, startCol, endRow, endCol) => {
  // 如果起始和结束位置相同，不进行合并
  if (startRow === endRow && startCol === endCol) {
    return
  }
  
  // 检查是否已经合并
  const existingMerge = tableConfig.value.mergedCells.find(
    merge => merge.startRow === startRow && merge.startCol === startCol
  )
  
  if (existingMerge) {
    // 取消合并
    tableConfig.value.mergedCells = tableConfig.value.mergedCells.filter(
      merge => !(merge.startRow === startRow && merge.startCol === startCol)
    )
  } else {
    // 检查是否有重叠的合并
    const overlappingMerge = tableConfig.value.mergedCells.find(merge => 
      (startRow >= merge.startRow && startRow <= merge.endRow && 
       startCol >= merge.startCol && startCol <= merge.endCol) ||
      (endRow >= merge.startRow && endRow <= merge.endRow && 
       endCol >= merge.startCol && endCol <= merge.endCol) ||
      (merge.startRow >= startRow && merge.startRow <= endRow && 
       merge.startCol >= startCol && merge.startCol <= endCol)
    )
    
    if (overlappingMerge) {
      ElMessage.warning('不能与已合并的单元格重叠')
      return
    }
    
    // 添加合并
    tableConfig.value.mergedCells.push({
      startRow,
      startCol,
      endRow,
      endCol
    })
  }
}

// 检查单元格是否被合并
const isCellMerged = (row, col) => {
  return tableConfig.value.mergedCells.some(merge => 
    row >= merge.startRow && row <= merge.endRow && 
    col >= merge.startCol && col <= merge.endCol
  )
}

// 检查单元格是否是合并的起始单元格
const isMergeStart = (row, col) => {
  return tableConfig.value.mergedCells.some(merge => 
    merge.startRow === row && merge.startCol === col
  )
}

// 检查单元格是否被选中
const isSelected = (row, col) => {
  return selectedCell.value && selectedCell.value.row === row && selectedCell.value.col === col
}

// 单元格选择状态
const selectedCell = ref(null)

// 处理单元格点击
const handleCellClick = (row, col) => {
  // 如果点击的是被合并的非起始单元格，忽略点击
  if (isCellMerged(row, col) && !isMergeStart(row, col)) {
    return
  }
  
  if (selectedCell.value === null) {
    // 第一次点击，选择起始单元格
    selectedCell.value = { row, col }
    ElMessage.info('已选择起始单元格，请点击目标单元格完成合并')
  } else {
    // 如果点击的是同一个单元格，取消选择
    if (selectedCell.value.row === row && selectedCell.value.col === col) {
      selectedCell.value = null
      ElMessage.info('已取消选择')
      return
    }
    
    // 第二次点击，完成合并
    const startRow = Math.min(selectedCell.value.row, row)
    const startCol = Math.min(selectedCell.value.col, col)
    const endRow = Math.max(selectedCell.value.row, row)
    const endCol = Math.max(selectedCell.value.col, col)
    
    mergeCells(startRow, startCol, endRow, endCol)
    selectedCell.value = null
  }
}

// 清除所有合并
const clearMerges = () => {
  tableConfig.value.mergedCells = []
  selectedCell.value = null
  ElMessage.success('已清除所有合并')
}

// 取消选择
const cancelSelection = () => {
  selectedCell.value = null
  ElMessage.info('已取消选择')
}

// 加载模板
const loadTemplate = (template) => {
  // 这里应该从服务器加载模板数据
  ElMessage.info(`加载模板: ${template.name}`)
}

// 清空画布
const clearCanvas = () => {
  editorStore.clearCanvas()
  ElMessage.success('画布已清空')
}

// 保存模板到模板库
const saveTemplateToLibrary = () => {
  // 弹出对话框让用户输入模板信息
  ElMessageBox.prompt('请输入模板名称', '保存到模板库', {
    confirmButtonText: '保存',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '模板名称不能为空'
  }).then(({ value: name }) => {
    const canvasData = editorStore.exportCanvas()
    
    // 创建模板对象
    const template = {
      id: Date.now().toString(),
      name: name,
      description: `保存于 ${new Date().toLocaleString()}`,
      size: editorStore.currentPaperSize,
      preview: '', // 可以后续添加预览图生成功能
      canvasData: canvasData,
      createdAt: new Date()
    }
    
    // 保存到本地存储
    const savedTemplates = JSON.parse(localStorage.getItem('templates') || '[]')
    savedTemplates.unshift(template)
    localStorage.setItem('templates', JSON.stringify(savedTemplates))
    
    ElMessage.success('模板已保存到模板库')
  }).catch(() => {
    // 用户取消
  })
}

// 导出模板文件
const exportTemplate = () => {
  const canvasData = editorStore.exportCanvas()
  const dataStr = JSON.stringify(canvasData, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  
  const link = document.createElement('a')
  link.href = URL.createObjectURL(dataBlob)
  link.download = `template-${Date.now()}.json`
  link.click()
  
  ElMessage.success('模板文件已导出')
}

// 从文件加载
const loadFromFile = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const template = JSON.parse(e.target.result)
          editorStore.loadTemplate(template)
          ElMessage.success('模板加载成功')
        } catch (error) {
          ElMessage.error('模板文件格式错误')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}
</script>

<style scoped>
.tool-panel {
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

.tool-section {
  margin-bottom: 25px;
}

.tool-section h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.tool-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 10px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fff;
}

.tool-item:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.tool-item .el-icon {
  font-size: 24px;
  color: #409eff;
  margin-bottom: 8px;
}

.tool-item span {
  font-size: 12px;
  color: #606266;
}

.template-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.template-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fff;
}

.template-item:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.template-preview {
  width: 50px;
  height: 40px;
  margin-right: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.template-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.template-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.template-size {
  font-size: 12px;
  color: #909399;
}

.action-buttons {
  display: flex;
  flex-direction: column;
}

/* 表格编辑器样式 */
.table-editor {
  max-height: 60vh;
  overflow-y: auto;
}

.table-basic-settings {
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
}

.table-content-editor {
  margin-bottom: 20px;
}

.table-content-editor h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-grid {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e4e7ed;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  border-right: 1px solid #e4e7ed;
  padding: 4px;
  position: relative;
  background: #fff;
  transition: all 0.3s ease;
}

.table-cell:last-child {
  border-right: none;
}

.table-cell.merged {
  background: #f0f9ff;
}

.table-cell.merge-start {
  background: #e6f7ff;
  border: 2px solid #1890ff;
}

.table-cell.selected {
  background: #fff7e6;
  border: 2px solid #fa8c16;
}

.table-cell:hover {
  background: #f5f7fa;
}

.table-cell .el-input {
  width: 100%;
}

.table-size-settings {
  margin-bottom: 20px;
}

.table-size-settings h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-size-settings h5 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.size-setting-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 10px;
}

.size-setting-item span {
  min-width: 60px;
  font-size: 12px;
  color: #606266;
}

.merge-settings {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
}

.merge-settings h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.merge-settings p {
  margin: 0 0 10px 0;
  font-size: 12px;
  color: #909399;
}

.merge-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style> 