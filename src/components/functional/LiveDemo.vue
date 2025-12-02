<template>
  <div class="live-demo" :class="{ 'auto-run': autoRun }">
    <div class="demo-header">
      <h3 class="demo-title">{{ title || '实时演示' }}</h3>
      <div class="demo-controls">
        <button
          v-if="editable"
          class="control-btn"
          @click="runDemo"
          :disabled="isRunning"
          title="运行代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M8,5.14V19.14L19,12.14L8,5.14Z"/>
          </svg>
          运行
        </button>
        <button
          class="control-btn"
          @click="resetDemo"
          title="重置代码"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,6V9L16,5L12,1V4A8,8 0 0,0 4,12C4,13.57 4.46,15.03 5.24,16.26L6.7,14.8C6.25,13.97 6,13 6,12A6,6 0 0,1 12,6M18.76,7.74L17.3,9.2C17.74,10.04 18,11 18,12A6,6 0 0,1 12,18V15L8,19L12,23V20A8,8 0 0,0 20,12C20,10.43 19.54,8.97 18.76,7.74Z"/>
          </svg>
          重置
        </button>
        <button
          class="control-btn"
          @click="toggleLayout"
          title="切换布局"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M14,2H4A2,2 0 0,0 2,4V10A2,2 0 0,0 4,12H14A2,2 0 0,0 16,10V4A2,2 0 0,0 14,2M4,10V4H14V10H4M20,12H10A2,2 0 0,0 8,14V20A2,2 0 0,0 10,22H20A2,2 0 0,0 22,20V14A2,2 0 0,0 20,12M10,20V14H20V20H10Z"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="demo-content" :class="{ 'vertical-layout': verticalLayout }">
      <!-- 代码编辑区 -->
      <div class="code-section">
        <div class="code-tabs">
          <button
            v-for="tab in codeTabs"
            :key="tab.id"
            class="code-tab"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
        
        <div class="code-editors">
          <CodeEditor
            v-show="activeTab === 'template'"
            :code="currentTemplate"
            language="vue"
            title="Template"
            :editable="editable"
            height="300px"
            @change="updateTemplate"
          />
          <CodeEditor
            v-show="activeTab === 'script'"
            :code="currentScript"
            language="javascript"
            title="Script"
            :editable="editable"
            height="300px"
            @change="updateScript"
          />
          <CodeEditor
            v-show="activeTab === 'style'"
            :code="currentStyle"
            language="css"
            title="Style"
            :editable="editable"
            height="300px"
            @change="updateStyle"
          />
        </div>
      </div>
      
      <!-- 预览区 -->
      <div class="preview-section">
        <div class="preview-header">
          <span class="preview-title">预览</span>
          <div class="preview-actions">
            <button
              class="preview-action"
              @click="openInNewTab"
              title="在新标签页中打开"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
              </svg>
            </button>
            <button
              class="preview-action"
              @click="refreshPreview"
              title="刷新预览"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="preview-container">
          <Transition name="loading" mode="out-in">
            <div v-if="isRunning" class="preview-loading">
              <div class="loading-spinner"></div>
              <span>正在运行代码...</span>
            </div>
            <div v-else-if="previewError" class="preview-error">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,2L13.09,8.26L22,9L13.09,9.74L12,16L10.91,9.74L2,9L10.91,8.26L12,2Z"/>
              </svg>
              <div class="error-content">
                <h4>运行错误</h4>
                <p>{{ previewError }}</p>
              </div>
            </div>
            <iframe
              v-else
              ref="previewFrame"
              class="preview-frame"
              :srcdoc="compiledCode"
              sandbox="allow-scripts allow-same-origin"
            />
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import CodeEditor from './CodeEditor.vue'
import type { LiveDemoProps } from '@/types'

const props = withDefaults(defineProps<LiveDemoProps>(), {
  autoRun: true,
  editable: true
})

const emit = defineEmits<{
  run: [code: { template: string; script: string; style: string }]
  error: [error: string]
}>()

// 响应式状态
const currentTemplate = ref(props.template)
const currentScript = ref(props.script)
const currentStyle = ref(props.style)
const activeTab = ref('template')
const verticalLayout = ref(false)
const isRunning = ref(false)
const previewError = ref('')
const previewFrame = ref<HTMLIFrameElement>()

// 原始代码备份
const originalTemplate = ref(props.template)
const originalScript = ref(props.script)
const originalStyle = ref(props.style)

// 代码标签页
const codeTabs = [
  { id: 'template', label: 'Template' },
  { id: 'script', label: 'Script' },
  { id: 'style', label: 'Style' }
]

// 计算属性
const compiledCode = computed(() => {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vue3 Demo</title>
  <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
    }
    #app {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    ${currentStyle.value}
  </style>
</head>
<body>
  <div id="app">
    ${currentTemplate.value}
  </div>
  
  <script>
    const { createApp, ref, reactive, computed, onMounted, watch } = Vue;
    
    try {
      const app = createApp({
        setup() {
          ${currentScript.value}
        }
      });
      
      app.config.errorHandler = (err, vm, info) => {
        console.error('Vue Error:', err);
        parent.postMessage({ type: 'error', message: err.message }, '*');
      };
      
      app.mount('#app');
      
      // 通知父页面加载完成
      parent.postMessage({ type: 'ready' }, '*');
    } catch (error) {
      console.error('Setup Error:', error);
      parent.postMessage({ type: 'error', message: error.message }, '*');
    }
  </script>
</body>
</html>
  `
})

// 方法
const updateTemplate = (code: string) => {
  currentTemplate.value = code
  if (props.autoRun) {
    runDemo()
  }
}

const updateScript = (code: string) => {
  currentScript.value = code
  if (props.autoRun) {
    runDemo()
  }
}

const updateStyle = (code: string) => {
  currentStyle.value = code
  if (props.autoRun) {
    runDemo()
  }
}

const runDemo = async () => {
  if (isRunning.value) return
  
  isRunning.value = true
  previewError.value = ''
  
  try {
    await nextTick()
    
    // 模拟编译时间
    setTimeout(() => {
      isRunning.value = false
      emit('run', {
        template: currentTemplate.value,
        script: currentScript.value,
        style: currentStyle.value
      })
    }, 500)
  } catch (error) {
    isRunning.value = false
    previewError.value = error instanceof Error ? error.message : '运行失败'
    emit('error', previewError.value)
  }
}

const resetDemo = () => {
  currentTemplate.value = originalTemplate.value
  currentScript.value = originalScript.value
  currentStyle.value = originalStyle.value
  previewError.value = ''
  
  if (props.autoRun) {
    runDemo()
  }
}

const toggleLayout = () => {
  verticalLayout.value = !verticalLayout.value
}

const refreshPreview = () => {
  if (previewFrame.value) {
    previewFrame.value.src = previewFrame.value.src
  }
}

const openInNewTab = () => {
  const newWindow = window.open('', '_blank')
  if (newWindow) {
    newWindow.document.write(compiledCode.value)
    newWindow.document.close()
  }
}

// 监听iframe消息
const handleMessage = (event: MessageEvent) => {
  if (event.data.type === 'error') {
    previewError.value = event.data.message
    isRunning.value = false
  } else if (event.data.type === 'ready') {
    isRunning.value = false
  }
}

// 监听props变化
watch(() => [props.template, props.script, props.style], () => {
  currentTemplate.value = props.template
  currentScript.value = props.script
  currentStyle.value = props.style
  originalTemplate.value = props.template
  originalScript.value = props.script
  originalStyle.value = props.style
})

onMounted(() => {
  window.addEventListener('message', handleMessage)
  
  if (props.autoRun) {
    runDemo()
  }
})
</script>

<style lang="scss" scoped>
.live-demo {
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  
  &.auto-run {
    .control-btn[title="运行代码"] {
      opacity: 0.5;
      pointer-events: none;
    }
  }
}

.demo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border-primary);
  
  .demo-title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin: 0;
  }
  
  .demo-controls {
    display: flex;
    gap: var(--spacing-sm);
    
    .control-btn {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: var(--spacing-sm) var(--spacing-md);
      background: var(--color-bg-primary);
      border: 1px solid var(--color-border-primary);
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover:not(:disabled) {
        background: var(--color-bg-tertiary);
        border-color: var(--color-border-secondary);
        color: var(--color-text-primary);
      }
      
      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      svg {
        width: 16px;
        height: 16px;
      }
    }
  }
}

.demo-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 500px;
  
  &.vertical-layout {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
    height: 800px;
  }
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
    height: 800px;
  }
}

.code-section {
  border-right: 1px solid var(--color-border-primary);
  display: flex;
  flex-direction: column;
  
  .vertical-layout & {
    border-right: none;
    border-bottom: 1px solid var(--color-border-primary);
  }
  
  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--color-border-primary);
  }
  
  .code-tabs {
    display: flex;
    background: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border-primary);
    
    .code-tab {
      padding: var(--spacing-sm) var(--spacing-md);
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all var(--transition-fast);
      position: relative;
      
      &:hover {
        background: var(--color-bg-tertiary);
        color: var(--color-text-primary);
      }
      
      &.active {
        color: var(--color-primary);
        background: var(--color-bg-primary);
        
        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-primary);
        }
      }
    }
  }
  
  .code-editors {
    flex: 1;
    overflow: hidden;
  }
}

.preview-section {
  display: flex;
  flex-direction: column;
  
  .preview-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border-primary);
    
    .preview-title {
      font-weight: var(--font-weight-medium);
      color: var(--color-text-primary);
    }
    
    .preview-actions {
      display: flex;
      gap: var(--spacing-xs);
      
      .preview-action {
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        border-radius: var(--radius-sm);
        color: var(--color-text-secondary);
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
  }
  
  .preview-container {
    flex: 1;
    position: relative;
    background: white;
  }
}

.preview-frame {
  width: 100%;
  height: 100%;
  border: none;
}

.preview-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  color: var(--color-text-secondary);
  
  .loading-spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--color-border-secondary);
    border-top: 3px solid var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
}

.preview-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  color: var(--color-error);
  text-align: center;
  
  svg {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
  }
  
  .error-content {
    h4 {
      margin: 0 0 var(--spacing-xs) 0;
      font-size: var(--font-size-base);
    }
    
    p {
      margin: 0;
      font-size: var(--font-size-sm);
      opacity: 0.8;
    }
  }
}

// 动画
.loading-enter-active,
.loading-leave-active {
  transition: all var(--transition-normal);
}

.loading-enter-from,
.loading-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>