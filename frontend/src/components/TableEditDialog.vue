<template>
  <el-dialog
    v-model="dialogVisible"
    title="编辑表格"
    width="80%"
    :before-close="handleClose"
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
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="confirmEdit">确认修改</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useEditorStore } from '@/stores/editor'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  tableElement: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'confirm'])

const editorStore = useEditorStore()

// 对话框状态
const dialogVisible = ref(false)

// 表格配置
const tableConfig = ref({
  rows: 3,
  cols: 3,
  data: [],
  colWidths: [],
  rowHeights: [],
  mergedCells: []
})

// 单元格选择状态
const selectedCell = ref(null)

// 监听visible变化
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
  if (newVal && props.tableElement) {
    initTableConfig()
  }
})

// 监听对话框状态变化
watch(dialogVisible, (newVal) => {
  emit('update:visible', newVal)
})

// 初始化表格配置
const initTableConfig = () => {
  const element = props.tableElement
  if (!element || !element.content) return
  
  tableConfig.value = {
    rows: element.content.rows || 3,
    cols: element.content.cols || 3,
    data: JSON.parse(JSON.stringify(element.content.data || [])),
    colWidths: [...(element.content.colWidths || [])],
    rowHeights: [...(element.content.rowHeights || [])],
    mergedCells: JSON.parse(JSON.stringify(element.content.mergedCells || []))
  }
  
  // 确保数组长度正确
  updateTableSize()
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

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
  selectedCell.value = null
}

// 确认编辑
const confirmEdit = () => {
  if (props.tableElement) {
    // 更新表格元素
    const newContent = {
      rows: tableConfig.value.rows,
      cols: tableConfig.value.cols,
      data: tableConfig.value.data,
      colWidths: tableConfig.value.colWidths,
      rowHeights: tableConfig.value.rowHeights,
      mergedCells: tableConfig.value.mergedCells
    }
    
    const newSize = {
      width: tableConfig.value.colWidths.reduce((sum, width) => sum + width, 0),
      height: tableConfig.value.rowHeights.reduce((sum, height) => sum + height, 0)
    }
    
    editorStore.updateElement(props.tableElement.id, {
      content: newContent,
      size: newSize
    })
    
    ElMessage.success('表格已更新')
  }
  
  handleClose()
}
</script>

<style scoped>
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