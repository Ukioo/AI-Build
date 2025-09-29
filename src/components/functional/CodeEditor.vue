<template>
  <div class="code-editor" :class="{ 'full-height': height }">
    <div class="editor-header" v-if="title">
      <div class="header-left">
        <span class="editor-title">{{ title }}</span>
        <span class="language-badge">{{ language }}</span>
      </div>
      <div class="header-right">
        <button
          v-if="editable"
          class="editor-action"
          @click="resetCode"
          title="重置代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,6V9L16,5L12,1V4A8,8 0 0,0 4,12C4,13.57 4.46,15.03 5.24,16.26L6.7,14.8C6.25,13.97 6,13 6,12A6,6 0 0,1 12,6M18.76,7.74L17.3,9.2C17.74,10.04 18,11 18,12A6,6 0 0,1 12,18V15L8,19L12,23V20A8,8 0 0,0 20,12C20,10.43 19.54,8.97 18.76,7.74Z"/>
          </svg>
        </button>
        <button
          class="editor-action"
          @click="copyCode"
          title="复制代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
          </svg>
        </button>
        <button
          v-if="showPreview"
          class="editor-action"
          @click="togglePreview"
          :class="{ active: previewVisible }"
          title="切换预览"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="editor-content">
      <div class="editor-main" :style="editorStyles">
        <textarea
          v-if="editable"
          ref="textarea"
          v-model="currentCode"
          class="code-textarea"
          :style="{ height: editorHeight }"
          @input="handleInput"
          @scroll="handleScroll"
          spellcheck="false"
          autocomplete="off"
        />
        
        <pre
          ref="codeContainer"
          class="code-display"
          :style="{ height: editorHeight }"
          @scroll="handleDisplayScroll"
        ><code class="code-content" :class="`language-${language}`" v-html="highlightedCode"></code></pre>
        
        <div v-if="showLineNumbers" class="line-numbers" :style="{ height: editorHeight }">
          <span
            v-for="line in lineCount"
            :key="line"
            class="line-number"
          >
            {{ line }}
          </span>
        </div>
      </div>
      
      <div v-if="showPreview && previewVisible" class="preview-panel">
        <iframe
          ref="previewFrame"
          class="preview-iframe"
          :srcdoc="previewContent"
          sandbox="allow-scripts"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import type { CodeEditorProps, Language } from '@/types'

const props = withDefaults(defineProps<CodeEditorProps>(), {
  language: 'javascript',
  editable: true,
  showPreview: false,
  height: '300px'
})

const emit = defineEmits<{
  change: [code: string]
}>()

// 响应式状态
const textarea = ref<HTMLTextAreaElement>()
const codeContainer = ref<HTMLElement>()
const previewFrame = ref<HTMLIFrameElement>()
const currentCode = ref(props.code)
const previewVisible = ref(false)
const originalCode = ref(props.code)
const showLineNumbers = ref(true)

// 计算属性
const lineCount = computed(() => currentCode.value.split('\n').length)

const editorHeight = computed(() => {
  if (typeof props.height === 'number') {
    return `${props.height}px`
  }
  return props.height
})

const editorStyles = computed(() => ({
  display: 'grid',
  gridTemplateColumns: showLineNumbers.value ? '40px 1fr' : '1fr',
  position: 'relative'
}))

const highlightedCode = computed(() => {
  // 简化的语法高亮实现
  return highlightSyntax(currentCode.value, props.language)
})

const previewContent = computed(() => {
  if (!showPreview || !previewVisible.value) return ''
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Preview</title>
      <style>
        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
        * { box-sizing: border-box; }
      </style>
    </head>
    <body>
      <div id="app"></div>
      <script type="module">
        ${currentCode.value}
      </script>
    </body>
    </html>
  `
})

// 方法
const handleInput = () => {
  emit('change', currentCode.value)
  syncScroll()
}

const handleScroll = () => {
  syncScroll()
}

const handleDisplayScroll = () => {
  if (textarea.value && codeContainer.value) {
    textarea.value.scrollTop = codeContainer.value.scrollTop
    textarea.value.scrollLeft = codeContainer.value.scrollLeft
  }
}

const syncScroll = () => {
  nextTick(() => {
    if (textarea.value && codeContainer.value) {
      codeContainer.value.scrollTop = textarea.value.scrollTop
      codeContainer.value.scrollLeft = textarea.value.scrollLeft
    }
  })
}

const resetCode = () => {
  currentCode.value = originalCode.value
  emit('change', currentCode.value)
}

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(currentCode.value)
    // 可以添加复制成功的提示
  } catch (error) {
    // 降级方案
    const textArea = document.createElement('textarea')
    textArea.value = currentCode.value
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
  }
}

const togglePreview = () => {
  previewVisible.value = !previewVisible.value
}

// 简化的语法高亮函数
const highlightSyntax = (code: string, language: Language): string => {
  // 这里实现简化的语法高亮
  // 在实际项目中，可以使用 Prism.js 或其他语法高亮库
  
  const keywords = {
    javascript: ['const', 'let', 'var', 'function', 'class', 'if', 'else', 'for', 'while', 'return'],
    typescript: ['const', 'let', 'var', 'function', 'class', 'interface', 'type', 'if', 'else', 'for', 'while', 'return'],
    vue: ['template', 'script', 'style', 'setup'],
    html: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'button', 'input'],
    css: ['color', 'background', 'font-size', 'margin', 'padding', 'display', 'flex'],
    scss: ['color', 'background', 'font-size', 'margin', 'padding', 'display', 'flex', '@import', '@mixin']
  }

  let highlighted = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // 高亮关键字
  const langKeywords = keywords[language] || []
  langKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(regex, `<span class="keyword">${keyword}</span>`)
  })

  // 高亮字符串
  highlighted = highlighted.replace(
    /(["'])((?:(?!\1)[^\\]|\\.)*)(\1)/g,
    '<span class="string">$1$2$3</span>'
  )

  // 高亮注释
  highlighted = highlighted.replace(
    /(\/\/.*$)/gm,
    '<span class="comment">$1</span>'
  )

  // 高亮数字
  highlighted = highlighted.replace(
    /\b(\d+)\b/g,
    '<span class="number">$1</span>'
  )

  return highlighted
}

// 监听代码变化
watch(() => props.code, (newCode) => {
  currentCode.value = newCode
  originalCode.value = newCode
})

onMounted(() => {
  if (props.editable && textarea.value) {
    // 设置tab键行为
    textarea.value.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault()
        const start = textarea.value!.selectionStart
        const end = textarea.value!.selectionEnd
        const value = textarea.value!.value

        textarea.value!.value = value.substring(0, start) + '  ' + value.substring(end)
        textarea.value!.selectionStart = textarea.value!.selectionEnd = start + 2
        
        currentCode.value = textarea.value!.value
        emit('change', currentCode.value)
      }
    })
  }
})
</script>

<style lang="scss" scoped>
.code-editor {
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
  font-family: var(--font-family-mono);
  
  &.full-height {
    height: 100%;
  }
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border-primary);
  
  .header-left {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    
    .editor-title {
      font-weight: var(--font-weight-medium);
      color: var(--color-text-primary);
    }
    
    .language-badge {
      background: var(--color-primary);
      color: white;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      text-transform: uppercase;
    }
  }
  
  .header-right {
    display: flex;
    gap: var(--spacing-xs);
    
    .editor-action {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-tertiary);
        color: var(--color-text-primary);
      }
      
      &.active {
        background: var(--color-primary);
        color: white;
      }
      
      svg {
        width: 16px;
        height: 16px;
      }
    }
  }
}

.editor-content {
  display: flex;
  height: 100%;
}

.editor-main {
  flex: 1;
  position: relative;
  background: var(--color-bg-primary);
}

.line-numbers {
  background: var(--color-bg-secondary);
  border-right: 1px solid var(--color-border-primary);
  padding: var(--spacing-sm) var(--spacing-xs);
  user-select: none;
  overflow: hidden;
  
  .line-number {
    display: block;
    color: var(--color-text-tertiary);
    font-size: var(--font-size-sm);
    line-height: 1.5;
    text-align: right;
  }
}

.code-textarea {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  background: transparent;
  border: none;
  outline: none;
  color: transparent;
  caret-color: var(--color-text-primary);
  font-family: inherit;
  font-size: var(--font-size-sm);
  line-height: 1.5;
  resize: none;
  z-index: 2;
}

.code-display {
  padding: var(--spacing-sm) var(--spacing-md);
  margin: 0;
  background: transparent;
  overflow: auto;
  font-size: var(--font-size-sm);
  line-height: 1.5;
  z-index: 1;
  
  .code-content {
    color: var(--color-text-primary);
    
    :deep(.keyword) {
      color: #569cd6;
      font-weight: bold;
    }
    
    :deep(.string) {
      color: #ce9178;
    }
    
    :deep(.comment) {
      color: #6a9955;
      font-style: italic;
    }
    
    :deep(.number) {
      color: #b5cea8;
    }
  }
}

.preview-panel {
  flex: 1;
  border-left: 1px solid var(--color-border-primary);
  background: white;
  
  .preview-iframe {
    width: 100%;
    height: 100%;
    border: none;
  }
}

// 响应式适配
@media (max-width: 768px) {
  .editor-content {
    flex-direction: column;
  }
  
  .preview-panel {
    border-left: none;
    border-top: 1px solid var(--color-border-primary);
    min-height: 200px;
  }
}
</style>