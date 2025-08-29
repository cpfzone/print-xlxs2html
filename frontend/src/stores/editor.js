import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useEditorStore = defineStore('editor', () => {
  // 画布数据
  const canvasData = ref({
    width: 794, // A4宽度 (210mm * 96 DPI / 25.4)
    height: 1123, // A4高度 (297mm * 96 DPI / 25.4)
    backgroundColor: '#ffffff',
    elements: []
  })

  // 当前选中的元素
  const selectedElement = ref(null)

  // 历史记录
  const history = ref([])
  const historyIndex = ref(-1)

  // 纸张尺寸预设
  const paperSizes = {
    A4: { width: 794, height: 1123, name: 'A4 (210×297mm)' },
    A5: { width: 559, height: 794, name: 'A5 (148×210mm)' },
    A6: { width: 397, height: 559, name: 'A6 (105×148mm)' },
    businessCard: { width: 340, height: 213, name: '名片 (90×54mm)' },
    label: { width: 340, height: 144, name: '标签 (90×38mm)' },
    custom: { width: 794, height: 1123, name: '自定义' }
  }

  // 计算属性
  const currentPaperSize = computed(() => {
    const size = Object.values(paperSizes).find(
      size => size.width === canvasData.value.width && size.height === canvasData.value.height
    )
    return size ? Object.keys(paperSizes).find(key => paperSizes[key] === size) : 'custom'
  })

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)

  // 方法
  const updateCanvasSize = (width, height) => {
    canvasData.value.width = width
    canvasData.value.height = height
    saveToHistory()
  }

  const addElement = (element) => {
    console.log('=== Store: addElement 开始 ===')
    console.log('Store: 添加元素:', element)
    
    try {
      const newElement = {
        ...element,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
      }
      console.log('Store: 新元素带ID:', newElement)
      
      canvasData.value.elements.push(newElement)
      console.log('Store: 元素已添加到数组')
      console.log('Store: 添加后元素数量:', canvasData.value.elements.length)
      console.log('Store: 当前所有元素:', canvasData.value.elements)
      
      saveToHistory()
      console.log('Store: 历史记录已保存')
      
      // 触发自定义事件，通知CanvasEditor添加元素到画布
      window.dispatchEvent(new CustomEvent('addElementToCanvas', { 
        detail: newElement 
      }))
      
    } catch (error) {
      console.error('Store: 添加元素时出错:', error)
      throw error
    }
    
    console.log('=== Store: addElement 完成 ===')
  }

  const updateElement = (id, updates) => {
    console.log('=== Store: updateElement 开始 ===')
    console.log('更新元素:', id, updates)
    const index = canvasData.value.elements.findIndex(el => el.id === id)
    if (index !== -1) {
      console.log('找到元素索引:', index)
      // 直接更新对象的属性，确保响应式更新
      const element = canvasData.value.elements[index]
      Object.assign(element, updates)
      console.log('元素已更新:', element)
      saveToHistory()
      console.log('历史记录已保存')
    } else {
      console.warn('未找到元素:', id)
    }
    console.log('=== Store: updateElement 完成 ===')
  }

  const removeElement = (id) => {
    canvasData.value.elements = canvasData.value.elements.filter(el => el.id !== id)
    saveToHistory()
  }

  const selectElement = (element) => {
    console.log('=== Store: selectElement 开始 ===')
    console.log('Store: 设置选中元素:', element)
    selectedElement.value = element
    console.log('Store: 选中元素已设置:', selectedElement.value)
    console.log('=== Store: selectElement 完成 ===')
  }

  const clearSelection = () => {
    selectedElement.value = null
  }

  const saveToHistory = () => {
    // 移除当前位置之后的历史记录
    history.value = history.value.slice(0, historyIndex.value + 1)
    
    // 添加当前状态
    history.value.push(JSON.stringify(canvasData.value))
    historyIndex.value = history.value.length - 1

    // 限制历史记录数量
    if (history.value.length > 50) {
      history.value.shift()
      historyIndex.value--
    }
  }

  const undo = () => {
    if (canUndo.value) {
      historyIndex.value--
      canvasData.value = JSON.parse(history.value[historyIndex.value])
    }
  }

  const redo = () => {
    if (canRedo.value) {
      historyIndex.value++
      canvasData.value = JSON.parse(history.value[historyIndex.value])
    }
  }

  const loadTemplate = (template) => {
    canvasData.value = { ...template }
    saveToHistory()
  }

  const exportCanvas = () => {
    return {
      ...canvasData.value,
      elements: [...canvasData.value.elements]
    }
  }

  const clearCanvas = () => {
    canvasData.value.elements = []
    saveToHistory()
  }

  // 初始化历史记录
  saveToHistory()

  return {
    // 状态
    canvasData,
    selectedElement,
    history,
    historyIndex,
    paperSizes,
    
    // 计算属性
    currentPaperSize,
    canUndo,
    canRedo,
    
    // 方法
    updateCanvasSize,
    addElement,
    updateElement,
    removeElement,
    selectElement,
    clearSelection,
    saveToHistory,
    undo,
    redo,
    loadTemplate,
    exportCanvas,
    clearCanvas
  }
}) 