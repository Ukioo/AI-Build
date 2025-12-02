<template>
  <div class="api-detail-page">
    <div class="page-container">
      <header class="page-header">
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/api">API文档</router-link>
          <span>/</span>
          <span>{{ apiDoc?.name || '加载中...' }}</span>
        </div>
        
        <div v-if="apiDoc" class="api-header">
          <h1>{{ apiDoc.name }}</h1>
          <p>{{ apiDoc.description }}</p>
          <div class="api-meta">
            <span class="api-type">{{ getTypeText(apiDoc.type) }}</span>
            <span v-if="apiDoc.since">版本：{{ apiDoc.since }}</span>
            <span v-if="apiDoc.deprecated" class="deprecated">已废弃</span>
          </div>
        </div>
      </header>
      
      <main v-if="apiDoc" class="api-content">
        <section class="signature-section">
          <h2>函数签名</h2>
          <div class="signature-code">
            <CodeEditor
              :code="apiDoc.signature"
              language="typescript"
              :editable="false"
              :height="100"
            />
          </div>
        </section>
        
        <section v-if="apiDoc.parameters && apiDoc.parameters.length > 0" class="parameters-section">
          <h2>参数</h2>
          <div class="parameters-table">
            <table>
              <thead>
                <tr>
                  <th>参数名</th>
                  <th>类型</th>
                  <th>必填</th>
                  <th>默认值</th>
                  <th>描述</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="param in apiDoc.parameters" :key="param.name">
                  <td><code>{{ param.name }}</code></td>
                  <td><code>{{ param.type }}</code></td>
                  <td>{{ param.required ? '是' : '否' }}</td>
                  <td><code>{{ param.default || '-' }}</code></td>
                  <td>{{ param.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        
        <section v-if="apiDoc.returns" class="returns-section">
          <h2>返回值</h2>
          <div class="returns-info">
            <p><strong>类型:</strong> <code>{{ apiDoc.returns.type }}</code></p>
            <p><strong>描述:</strong> {{ apiDoc.returns.description }}</p>
          </div>
        </section>
        
        <section v-if="apiDoc.examples && apiDoc.examples.length > 0" class="examples-section">
          <h2>使用示例</h2>
          <div class="examples-list">
            <div v-for="(example, index) in apiDoc.examples" :key="example.id" class="example-item">
              <h3>示例 {{ index + 1 }}: {{ example.title }}</h3>
              <p>{{ example.description }}</p>
              <CodeEditor
                :code="example.script"
                language="javascript"
                :editable="false"
                :height="300"
              />
            </div>
          </div>
        </section>
      </main>
      
      <div v-else-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载API文档...</p>
      </div>
      
      <div v-else class="error-state">
        <h2>加载失败</h2>
        <p>抱歉，无法加载API文档</p>
        <button @click="loadApiDoc">重试</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useContentStore } from '@/stores/content'
import type { ApiDoc } from '@/types'
import CodeEditor from '@/components/functional/CodeEditor.vue'

const route = useRoute()
const contentStore = useContentStore()

const apiDoc = ref<ApiDoc | null>(null)
const loading = ref(true)

const loadApiDoc = async () => {
  loading.value = true
  try {
    const apiId = route.params.id as string
    const loadedApiDoc = contentStore.getApiDocById(apiId)
    if (loadedApiDoc) {
      apiDoc.value = loadedApiDoc
    }
  } catch (error) {
    console.error('Failed to load API doc:', error)
  } finally {
    loading.value = false
  }
}

const getTypeText = (type: string) => {
  const typeMap = {
    function: '函数',
    component: '组件',
    directive: '指令',
    composable: '组合式函数'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

onMounted(() => {
  loadApiDoc()
})

watch(() => route.params.id, () => {
  if (route.params.id) {
    loadApiDoc()
  }
})
</script>

<style lang="scss" scoped>
.api-detail-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.page-container {
  max-width: 1200px;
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

.api-header {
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
    margin-bottom: 1rem;
  }
  
  .api-meta {
    display: flex;
    gap: 1rem;
    
    span {
      padding: 0.5rem 1rem;
      background: var(--bg-secondary);
      border-radius: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
      
      &.deprecated {
        background: var(--color-warning);
        color: white;
      }
    }
  }
}

.api-content {
  section {
    margin-bottom: 3rem;
    
    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 1rem;
    }
    
    h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
  }
}

.signature-code {
  background: var(--bg-secondary);
  border-radius: 0.5rem;
  overflow: hidden;
}

.parameters-table {
  overflow-x: auto;
  
  table {
    width: 100%;
    border-collapse: collapse;
    background: var(--bg-secondary);
    border-radius: 0.5rem;
    overflow: hidden;
    
    th, td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }
    
    th {
      background: var(--bg-tertiary);
      font-weight: 600;
      color: var(--text-primary);
    }
    
    td {
      color: var(--text-secondary);
      
      code {
        background: var(--bg-tertiary);
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-family: monospace;
        font-size: 0.875rem;
      }
    }
  }
}

.returns-info {
  background: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 0.5rem;
  
  p {
    margin-bottom: 0.5rem;
    color: var(--text-secondary);
    
    code {
      background: var(--bg-tertiary);
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-family: monospace;
    }
  }
}

.example-item {
  margin-bottom: 2rem;
  
  p {
    color: var(--text-secondary);
    margin-bottom: 1rem;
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