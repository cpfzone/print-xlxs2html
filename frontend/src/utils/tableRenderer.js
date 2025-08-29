// 表格渲染工具

// 检查单元格是否被合并
export const isCellMerged = (element, row, col) => {
  return element.content.mergedCells?.some(merge => 
    row >= merge.startRow && row <= merge.endRow && 
    col >= merge.startCol && col <= merge.endCol
  ) || false
}

// 检查单元格是否是合并的起始单元格
export const isMergeStart = (element, row, col) => {
  return element.content.mergedCells?.some(merge => 
    merge.startRow === row && merge.startCol === col
  ) || false
}

// 获取合并的列跨度
export const getMergeColspan = (element, row, col) => {
  const merge = element.content.mergedCells?.find(merge => 
    merge.startRow === row && merge.startCol === col
  )
  return merge ? merge.endCol - merge.startCol + 1 : 1
}

// 获取合并的行跨度
export const getMergeRowspan = (element, row, col) => {
  const merge = element.content.mergedCells?.find(merge => 
    merge.startRow === row && merge.startCol === col
  )
  return merge ? merge.endRow - merge.startRow + 1 : 1
}

// 获取单元格内容
export const getCellContent = (element, row, col) => {
  // 如果是合并的起始单元格，显示合并区域的所有内容
  if (isMergeStart(element, row, col)) {
    const merge = element.content.mergedCells?.find(merge => 
      merge.startRow === row && merge.startCol === col
    )
    if (merge) {
      // 收集合并区域的所有非空内容
      const contents = []
      for (let r = merge.startRow; r <= merge.endRow; r++) {
        for (let c = merge.startCol; c <= merge.endCol; c++) {
          const content = element.content.data[r]?.[c] || ''
          if (content.trim()) {
            contents.push(content)
          }
        }
      }
      return contents.join(' ')
    }
  }
  
  return element.content.data[row]?.[col] || ''
}

// 创建表格HTML元素
export const createTableElement = (element) => {
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.height = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.fontSize = Math.round(element.style?.fontSize || 14) + 'px'
  table.style.color = element.style?.textColor || '#000000'
  
  const tbody = document.createElement('tbody')
  
  element.content.data.forEach((row, rowIndex) => {
    const tr = document.createElement('tr')
    
    row.forEach((cell, colIndex) => {
      // 检查是否被合并
      const isMerged = isCellMerged(element, rowIndex, colIndex)
      const isMergeStartCell = isMergeStart(element, rowIndex, colIndex)
      
      // 跳过被合并的非起始单元格
      if (isMerged && !isMergeStartCell) {
        return
      }
      
      const td = document.createElement('td')
      td.style.border = `${element.style?.borderWidth || 1}px solid ${element.style?.borderColor || '#000000'}`
      td.style.padding = Math.round(element.style?.cellPadding || 8) + 'px'
      td.style.backgroundColor = rowIndex === 0 ? (element.style?.headerBackground || '#f0f0f0') : '#ffffff'
      td.style.textAlign = 'left'
      td.style.verticalAlign = 'top'
      td.style.wordWrap = 'break-word'
      td.style.overflow = 'hidden'
      td.style.whiteSpace = 'pre-wrap'
      td.style.lineHeight = '1.2'
      
      // 设置单元格尺寸
      if (element.content.colWidths?.[colIndex]) {
        td.style.width = element.content.colWidths[colIndex] + 'px'
      }
      if (element.content.rowHeights?.[rowIndex]) {
        td.style.height = element.content.rowHeights[rowIndex] + 'px'
      }
      
      // 设置合并
      if (isMergeStartCell) {
        const merge = element.content.mergedCells?.find(merge => 
          merge.startRow === rowIndex && merge.startCol === colIndex
        )
        if (merge) {
          td.colSpan = merge.endCol - merge.startCol + 1
          td.rowSpan = merge.endRow - merge.startRow + 1
          td.textContent = getCellContent(element, rowIndex, colIndex)
        }
      } else {
        td.textContent = cell || ''
      }
      
      tr.appendChild(td)
    })
    
    tbody.appendChild(tr)
  })
  
  table.appendChild(tbody)
  return table
}

// 生成表格HTML字符串
export const generateTableHTML = (element) => {
  let html = `<table style="
    width: 100%;
    height: 100%;
    border-collapse: collapse;
    font-size: ${Math.round(element.style?.fontSize || 14)}px;
    color: ${element.style?.textColor || '#000000'};
  "><tbody>`
  
  element.content.data.forEach((row, rowIndex) => {
    html += '<tr>'
    
    row.forEach((cell, colIndex) => {
      // 检查是否被合并
      const isMerged = isCellMerged(element, rowIndex, colIndex)
      const isMergeStartCell = isMergeStart(element, rowIndex, colIndex)
      
      // 跳过被合并的非起始单元格
      if (isMerged && !isMergeStartCell) {
        return
      }
      
      const cellStyle = `
        border: ${element.style?.borderWidth || 1}px solid ${element.style?.borderColor || '#000000'};
        padding: ${Math.round(element.style?.cellPadding || 8)}px;
        background-color: ${rowIndex === 0 ? (element.style?.headerBackground || '#f0f0f0') : '#ffffff'};
        text-align: left;
        vertical-align: top;
        word-wrap: break-word;
        overflow: hidden;
        white-space: pre-wrap;
        line-height: 1.2;
        ${element.content.colWidths?.[colIndex] ? `width: ${element.content.colWidths[colIndex]}px;` : ''}
        ${element.content.rowHeights?.[rowIndex] ? `height: ${element.content.rowHeights[rowIndex]}px;` : ''}
      `
      
      let colspan = 1
      let rowspan = 1
      let content = cell || ''
      
      // 设置合并
      if (isMergeStartCell) {
        const merge = element.content.mergedCells?.find(merge => 
          merge.startRow === rowIndex && merge.startCol === colIndex
        )
        if (merge) {
          colspan = merge.endCol - merge.startCol + 1
          rowspan = merge.endRow - merge.startRow + 1
          content = getCellContent(element, rowIndex, colIndex)
        }
      }
      
      html += `<td style="${cellStyle}" colspan="${colspan}" rowspan="${rowspan}">${content}</td>`
    })
    
    html += '</tr>'
  })
  
  html += '</tbody></table>'
  return html
} 