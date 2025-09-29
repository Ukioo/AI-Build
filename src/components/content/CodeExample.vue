<template>
  <div class="code-example" :class="{ interactive, fullscreen }">
    <div class="example-header">
      <div class="header-left">
        <h3 class="example-title">{{ title }}</h3>
        <span class="language-badge">{{ language }}</span>
      </div>
      <div class="header-right">
        <button
          v-if="interactive"
          class="example-action"
          @click="runCode"
          :disabled="isRunning"
          title="运行代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M8,5.14V19.14L19,12.14L8,5.14Z"/>
          </svg>
        </button>
        <button
          class="example-action"
          @click="copyCode"
          title="复制代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
          </svg>
        </button>
        <button
          class="example-action"
          @click="toggleFullscreen"
          title="全屏显示"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="example-content">
      <div class="code-section">
        <pre class="code-block"><code class="code-text" :class="`language-${language}`" v-html="highlightedCode"></code></pre>
        
        <div class="line-numbers" v-if="showLineNumbers">
          <span
            v-for="line in lineCount"
            :key="line"
            class="line-number"
          >
            {{ line }}
          </span>
        </div>
      </div>
      
      <div v-if="interactive && showOutput" class="output-section">
        <div class="output-header">
          <span class="output-title">输出结果</span>
          <button
            class="clear-output"
            @click="clearOutput"
            title="清除输出"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/>
            </svg>
          </button>
        </div>
        <div class="output-content">
          <div v-if="isRunning" class="output-loading">
            <div class="loading-spinner"></div>
            <span>正在运行...</span>
          </div>
          <div v-else-if="output" class="output-result">
            <pre>{{ output }}</pre>
          </div>
          <div v-else-if="error" class="output-error">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z"/>
            </svg>
            <span>{{ error }}</span>
          </div>
          <div v-else class="output-empty">
            点击运行按钮查看输出结果
          </div>
        </div>
      </div>
    </div>
    
    <div class="example-footer" v-if="description">
      <div class="example-description">
        <h4 class="description-title">说明</h4>
        <p class="description-text">{{ description }}</p>
      </div>
      
      <div class="example-tags" v-if="tags.length > 0">
        <span
          v-for="tag in tags"
          :key="tag"
          class="example-tag"
        >
          {{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Language } from '@/types'

interface Props {
  title?: string
  code: string
  language?: Language
  interactive?: boolean
  showLineNumbers?: boolean
  description?: string
  tags?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  title: '代码示例',
  language: 'javascript',
  interactive: false,
  showLineNumbers: true,
  tags: () => []
})

// 响应式状态
const fullscreen = ref(false)
const isRunning = ref(false)
const output = ref('')
const error = ref('')
const showOutput = ref(false)

// 计算属性
const lineCount = computed(() => props.code.split('\n').length)

const highlightedCode = computed(() => {
  return highlightSyntax(props.code, props.language)
})

// 方法
const highlightSyntax = (code: string, language: Language): string => {
  // 简化的语法高亮实现
  const keywords = {
    javascript: ['const', 'let', 'var', 'function', 'class', 'if', 'else', 'for', 'while', 'return', 'import', 'export'],
    typescript: ['const', 'let', 'var', 'function', 'class', 'interface', 'type', 'if', 'else', 'for', 'while', 'return', 'import', 'export'],
    vue: ['template', 'script', 'style', 'setup', 'ref', 'reactive', 'computed'],
    html: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'button', 'input', 'form'],
    css: ['color', 'background', 'font-size', 'margin', 'padding', 'display', 'flex', 'grid'],
    scss: ['color', 'background', 'font-size', 'margin', 'padding', 'display', 'flex', '@import', '@mixin', '&']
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
    /(["'`])((?:(?!\1)[^\\]|\\.)*)(\1)/g,
    '<span class="string">$1$2$3</span>'
  )

  // 高亮注释
  highlighted = highlighted.replace(
    /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm,
    '<span class="comment">$1</span>'
  )

  // 高亮数字
  highlighted = highlighted.replace(
    /\b(\d+(?:\.\d+)?)\b/g,
    '<span class="number">$1</span>'
  )

  return highlighted
}

const runCode = async () => {
  if (isRunning.value) return
  
  isRunning.value = true
  error.value = ''
  output.value = ''
  showOutput.value = true
  
  try {
    // 模拟代码执行
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 这里应该是实际的代码执行逻辑
    // 暂时使用模拟输出
    if (props.language === 'javascript' || props.language === 'typescript') {
      try {
        // 创建一个沙盒环境执行代码
        const result = executeJavaScript(props.code)
        output.value = result
      } catch (err) {
        error.value = err instanceof Error ? err.message : '执行错误'
      }
    } else {
      output.value = '代码执行完成'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '运行失败'
  } finally {
    isRunning.value = false
  }
}

const executeJavaScript = (code: string): string => {
  // 简单的JavaScript代码执行器
  // 在实际项目中应该使用更安全的沙盒环境
  const logs: string[] = []
  
  // 重写console.log来捕获输出
  const originalLog = console.log
  console.log = (...args) => {
    logs.push(args.map(arg => String(arg)).join(' '))
  }
  
  try {
    // 使用Function构造器在受限环境中执行代码
    const func = new Function(code)
    const result = func()
    
    // 恢复console.log
    console.log = originalLog
    
    if (logs.length > 0) {
      return logs.join('\n')
    } else if (result !== undefined) {
      return String(result)
    } else {
      return '代码执行完成，无输出'
    }
  } catch (error) {
    console.log = originalLog
    throw error
  }
}

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(props.code)
    // 可以添加复制成功的提示
  } catch (error) {
    // 降级方案
    const textArea = document.createElement('textarea')
    textArea.value = props.code
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
  }
}

const toggleFullscreen = () => {
  fullscreen.value = !fullscreen.value
}

const clearOutput = () => {
  output.value = ''
  error.value = ''
}

// 监听代码变化，清除输出
watch(() => props.code, () => {
  output.value = ''
  error.value = ''
})
</script>

<style lang="scss" scoped>
.code-example {
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  transition: all var(--transition-normal);
  
  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: var(--z-modal);
    border-radius: 0;
  }
  
  &.interactive {
    .example-header {
      background: var(--color-bg-secondary);
    }
  }
}

.example-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border-primary);
  
  .header-left {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    
    .example-title {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0;
    }
    
    .language-badge {
      background: var(--color-primary);
      color: white;
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      text-transform: uppercase;
      font-weight: var(--font-weight-medium);
    }
  }
  
  .header-right {
    display: flex;
    gap: var(--spacing-xs);
    
    .example-action {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover:not(:disabled) {
        background: var(--color-bg-tertiary);
        color: var(--color-text-primary);
      }
      
      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      svg {
        width: 18px;
        height: 18px;
      }
    }
  }
}

.example-content {
  display: grid;
  grid-template-columns: 1fr;
  
  &:has(.output-section) {
    grid-template-columns: 1fr 1fr;
    
    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr auto;
    }
  }
}

.code-section {
  position: relative;
  background: var(--color-bg-primary);
  
  .code-block {
    margin: 0;
    padding: var(--spacing-lg);
    overflow: auto;
    max-height: 400px;
    
    .code-text {
      font-family: var(--font-family-mono);
      font-size: var(--font-size-sm);
      line-height: var(--line-height-relaxed);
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
  
  .line-numbers {
    position: absolute;
    top: 0;
    left: 0;
    padding: var(--spacing-lg) var(--spacing-sm);
    background: var(--color-bg-secondary);
    border-right: 1px solid var(--color-border-primary);
    user-select: none;
    
    .line-number {
      display: block;
      color: var(--color-text-tertiary);
      font-family: var(--font-family-mono);
      font-size: var(--font-size-sm);
      line-height: var(--line-height-relaxed);
      text-align: right;
      min-width: 24px;
    }
  }
}

.output-section {
  border-left: 1px solid var(--color-border-primary);
  background: var(--color-bg-secondary);
  
  @media (max-width: 1024px) {
    border-left: none;
    border-top: 1px solid var(--color-border-primary);
  }
  
  .output-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--color-border-primary);
    
    .output-title {
      font-weight: var(--font-weight-medium);
      color: var(--color-text-primary);
      font-size: var(--font-size-sm);
    }
    
    .clear-output {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--color-text-tertiary);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-tertiary);
        color: var(--color-text-primary);
      }
      
      svg {
        width: 14px;
        height: 14px;
      }
    }
  }
  
  .output-content {
    padding: var(--spacing-md);
    max-height: 300px;
    overflow: auto;
    
    .output-loading {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      color: var(--color-text-secondary);
      
      .loading-spinner {
        width: 16px;
        height: 16px;
        border: 2px solid var(--color-border-secondary);
        border-top: 2px solid var(--color-primary);
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
    }
    
    .output-result {
      pre {
        margin: 0;
        font-family: var(--font-family-mono);
        font-size: var(--font-size-sm);
        color: var(--color-text-primary);
        white-space: pre-wrap;
      }
    }
    
    .output-error {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-sm);
      color: var(--color-error);
      
      svg {
        width: 16px;
        height: 16px;
        flex-shrink: 0;
        margin-top: 2px;
      }
    }
    
    .output-empty {
      color: var(--color-text-tertiary);
      font-style: italic;
      text-align: center;
      padding: var(--spacing-lg);
    }
  }
}

.example-footer {
  padding: var(--spacing-lg);
  border-top: 1px solid var(--color-border-primary);
  background: var(--color-bg-secondary);
  
  .example-description {
    margin-bottom: var(--spacing-md);
    
    .description-title {
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin-bottom: var(--spacing-sm);
    }
    
    .description-text {
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
    }
  }
  
  .example-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    
    .example-tag {
      background: var(--color-bg-primary);
      color: var(--color-text-tertiary);
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
    }
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>