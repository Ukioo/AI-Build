<template>
  <div class="example-detail-page">
    <div class="page-container">
      <header class="page-header">
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/examples">示例展示</router-link>
          <span>/</span>
          <span>{{ example?.title || '加载中...' }}</span>
        </div>
        
        <div v-if="example" class="example-header">
          <h1>{{ example.title }}</h1>
          <p>{{ example.description }}</p>
          <div class="example-meta">
            <span>难度：{{ example.difficulty }}</span>
            <span>作者：{{ example.author || 'Vue Team' }}</span>
          </div>
          <div class="example-tags">
            <span v-for="tag in example.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>
      </header>
      
      <main v-if="example" class="example-content">
        <div class="demo-section">
          <div class="demo-tabs">
            <button 
              v-for="tab in tabs" 
              :key="tab.id"
              :class="{ active: activeTab === tab.id }"
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
          
          <div class="demo-content">
            <div v-if="activeTab === 'preview'" class="preview-pane">
              <LiveDemo
                :template="example.template"
                :script="example.script"
                :style="example.style"
                :auto-run="true"
              />
            </div>
            <div v-else class="code-pane">
              <CodeEditor
                :code="getCodeByTab(activeTab)"
                :language="getLanguageByTab(activeTab)"
                :height="600"
              />
            </div>
          </div>
        </div>
      </main>
      
      <div v-else-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载示例内容...</p>
      </div>
      
      <div v-else class="error-state">
        <h2>加载失败</h2>
        <p>抱歉，无法加载示例内容</p>
        <button @click="loadExample">重试</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useContentStore } from '@/stores/content'
import type { CodeExample } from '@/types'
import CodeEditor from '@/components/functional/CodeEditor.vue'
import LiveDemo from '@/components/functional/LiveDemo.vue'

const route = useRoute()
const contentStore = useContentStore()

const example = ref<CodeExample | null>(null)
const loading = ref(true)
const activeTab = ref('preview')

const tabs = [
  { id: 'preview', label: '预览' },
  { id: 'template', label: 'Template' },
  { id: 'script', label: 'Script' },
  { id: 'style', label: 'Style' }
]

const loadExample = async () => {
  loading.value = true
  try {
    const exampleId = route.params.id as string
    const loadedExample = contentStore.getExampleById(exampleId)
    if (loadedExample) {
      example.value = loadedExample
    }
  } catch (error) {
    console.error('Failed to load example:', error)
  } finally {
    loading.value = false
  }
}

const getCodeByTab = (tabId: string) => {
  if (!example.value) return ''
  const codeMap = {
    template: example.value.template,
    script: example.value.script,
    style: example.value.style
  }
  return codeMap[tabId as keyof typeof codeMap] || ''
}

const getLanguageByTab = (tabId: string) => {
  const languageMap = {
    template: 'html',
    script: 'javascript',
    style: 'css'
  }
  return languageMap[tabId as keyof typeof languageMap] || 'javascript'
}

onMounted(() => {
  loadExample()
})

watch(() => route.params.id, () => {
  if (route.params.id) {
    loadExample()
  }
})
</script>

<style lang="scss" scoped>
.example-detail-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  color: var(--text-secondary);
  
  a {
    color: inherit;
    text-decoration: none;
    
    &:hover {
      color: var(--color-primary);
    }
  }
}

.example-header {
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2.5rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 1rem;
  }
  
  p {
    font-size: 1.125rem;
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }
  
  .example-meta {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 1rem;
    
    span {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
  }
  
  .example-tags {
    display: flex;
    gap: 0.5rem;
    
    .tag {
      padding: 0.25rem 0.75rem;
      background: var(--bg-secondary);
      border-radius: 9999px;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }
  }
}

.demo-section {
  background: var(--bg-secondary);
  border-radius: 0.75rem;
  overflow: hidden;
  
  .demo-tabs {
    display: flex;
    border-bottom: 1px solid var(--border-color);
    
    button {
      padding: 1rem 1.5rem;
      background: none;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s;
      
      &:hover {
        color: var(--text-primary);
        background: var(--bg-tertiary);
      }
      
      &.active {
        color: var(--color-primary);
        background: var(--bg-primary);
        border-bottom: 2px solid var(--color-primary);
      }
    }
  }
  
  .demo-content {
    min-height: 600px;
  }
}

.loading-state, .error-state {
  text-align: center;
  padding: 4rem;
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-color);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
  }
  
  h2 {
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }
  
  p {
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }
  
  button {
    padding: 0.75rem 1.5rem;
    background: var(--color-primary);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>