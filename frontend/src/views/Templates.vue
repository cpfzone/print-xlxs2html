<template>
  <div class="templates-page">
    <div class="page-header">
      <h2>模板管理</h2>
      <el-button type="primary" @click="createTemplate">
        <el-icon><Plus /></el-icon>
        创建模板
      </el-button>
    </div>

    <div class="templates-grid">
      <div 
        v-for="template in templates" 
        :key="template.id"
        class="template-card"
        @click="selectTemplate(template)"
      >
        <div class="template-preview">
          <img :src="template.preview" :alt="template.name" />
          <div class="template-overlay">
            <el-button-group>
              <el-button @click.stop="editTemplate(template)" size="small">
                编辑
              </el-button>
              <el-button @click.stop="deleteTemplate(template)" type="danger" size="small">
                删除
              </el-button>
            </el-button-group>
          </div>
        </div>
        <div class="template-info">
          <h3>{{ template.name }}</h3>
          <p>{{ template.description }}</p>
          <div class="template-meta">
            <span class="template-size">{{ template.size }}</span>
            <span class="template-date">{{ formatDate(template.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑模板对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑模板' : '创建模板'"
      width="500px"
    >
      <el-form :model="templateForm" label-width="80px">
        <el-form-item label="模板名称">
          <el-input v-model="templateForm.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input 
            v-model="templateForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入模板描述"
          />
        </el-form-item>
        <el-form-item label="纸张尺寸">
          <el-select v-model="templateForm.size" placeholder="选择纸张尺寸">
            <el-option
              v-for="(size, key) in paperSizes"
              :key="key"
              :label="size.name"
              :value="key"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预览图">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :show-file-list="false"
            accept="image/*"
            @change="handlePreviewUpload"
          >
            <el-button type="primary">选择预览图</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useEditorStore } from '@/stores/editor'

const router = useRouter()
const editorStore = useEditorStore()

// 响应式数据
const templates = ref([])

// 从本地存储加载模板
const loadTemplates = () => {
  try {
    const savedTemplates = JSON.parse(localStorage.getItem('templates') || '[]')
    templates.value = savedTemplates
  } catch (error) {
    console.error('加载模板失败:', error)
    templates.value = []
  }
}

// 初始化时加载模板
loadTemplates()

const dialogVisible = ref(false)
const isEditing = ref(false)
const templateForm = ref({
  name: '',
  description: '',
  size: 'A4',
  preview: ''
})

// 计算属性
const paperSizes = computed(() => editorStore.paperSizes)

// 方法
const createTemplate = () => {
  isEditing.value = false
  templateForm.value = {
    name: '',
    description: '',
    size: 'A4',
    preview: ''
  }
  dialogVisible.value = true
}

const editTemplate = (template) => {
  isEditing.value = true
  templateForm.value = { ...template }
  dialogVisible.value = true
}

const selectTemplate = (template) => {
  try {
    // 根据模板尺寸设置画布大小
    const size = paperSizes.value[template.size]
    if (size) {
      editorStore.updateCanvasSize(size.width, size.height)
    }
    
    // 如果有保存的模板数据，加载它
    if (template.canvasData) {
      editorStore.loadTemplate(template.canvasData)
    } else {
      // 否则清空画布
      editorStore.clearCanvas()
    }
    
    ElMessage.success(`已加载模板: ${template.name}`)
    router.push('/editor')
  } catch (error) {
    console.error('加载模板失败:', error)
    ElMessage.error('加载模板失败')
  }
}

const deleteTemplate = async (template) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除模板"${template.name}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const index = templates.value.findIndex(t => t.id === template.id)
    if (index !== -1) {
      templates.value.splice(index, 1)
      
      // 更新本地存储
      localStorage.setItem('templates', JSON.stringify(templates.value))
      
      ElMessage.success('模板已删除')
    }
  } catch {
    // 用户取消删除
  }
}

const handlePreviewUpload = (file) => {
  if (file.raw) {
    const reader = new FileReader()
    reader.onload = (e) => {
      templateForm.value.preview = e.target.result
    }
    reader.readAsDataURL(file.raw)
  }
}

const saveTemplate = () => {
  if (!templateForm.value.name.trim()) {
    ElMessage.error('请输入模板名称')
    return
  }

  if (isEditing.value) {
    // 更新现有模板
    const index = templates.value.findIndex(t => t.id === templateForm.value.id)
    if (index !== -1) {
      templates.value[index] = { ...templateForm.value }
      ElMessage.success('模板已更新')
    }
  } else {
    // 创建新模板
    const newTemplate = {
      ...templateForm.value,
      id: Date.now().toString(),
      createdAt: new Date()
    }
    templates.value.unshift(newTemplate)
    ElMessage.success('模板已创建')
  }

  // 更新本地存储
  localStorage.setItem('templates', JSON.stringify(templates.value))
  
  dialogVisible.value = false
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.templates-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.template-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.template-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.template-preview {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: #f5f5f5;
}

.template-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.template-card:hover .template-overlay {
  opacity: 1;
}

.template-info {
  padding: 15px;
}

.template-info h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.template-info p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.4;
}

.template-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #909399;
}

.template-size {
  background: #f0f9ff;
  color: #409eff;
  padding: 2px 8px;
  border-radius: 12px;
}

.template-date {
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .templates-grid {
    grid-template-columns: 1fr;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
}
</style> 