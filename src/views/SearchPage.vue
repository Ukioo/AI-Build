<template>
  <div class="search-page">
    <div class="page-container">
      <header class="page-header">
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <span>搜索结果</span>
        </div>
        
        <div class="search-header">
          <h1>搜索结果</h1>
          <div class="search-info" v-if="searchQuery">
            <p>关于 "<strong>{{ searchQuery }}</strong>" 的搜索结果</p>
            <span class="results-count">找到 {{ totalResults }} 个结果</span>
          </div>
        </div>
      </header>
      
      <main class="search-content">
        <!-- 搜索过滤器 -->
        <aside class="search-filters">
          <h3>筛选结果</h3>
          
          <div class="filter-group">
            <h4>内容类型</h4>
            <div class="filter-options">
              <label v-for="type in contentTypes" :key="type.value" class="filter-option">
                <input 
                  type="checkbox" 
                  :value="type.value"
                  v-model="selectedTypes"
                  @change="filterResults"
                />
                <span>{{ type.label }} ({{ type.count }})</span>
              </label>
            </div>
          </div>
          
          <div class="filter-group">
            <h4>难度等级</h4>
            <div class="filter-options">
              <label v-for="level in difficultyLevels" :key="level.value" class="filter-option">
                <input 
                  type="checkbox" 
                  :value="level.value"
                  v-model="selectedLevels"
                  @change="filterResults"
                />
                <span>{{ level.label }} ({{ level.count }})</span>
              </label>
            </div>
          </div>
          
          <div class="filter-actions">
            <button @click="clearFilters" class="clear-btn">清除筛选</button>
          </div>
        </aside>
        
        <!-- 搜索结果列表 -->
        <div class="search-results">
          <div class="results-header">
            <div class="results-stats">
              <span>共 {{ filteredResults.length }} 个结果</span>
            </div>
            
            <div class="sort-options">
              <select v-model="sortBy" @change="sortResults">
                <option value="relevance">相关性</option>
                <option value="date">日期</option>
                <option value="title">标题</option>
              </select>
            </div>
          </div>
          
          <div class="results-list" v-if="filteredResults.length > 0">
            <div 
              v-for="result in paginatedResults" 
              :key="result.id"
              class="result-item"
              @click="navigateToResult(result)"
            >
              <div class="result-type">
                <span class="type-badge" :class="result.type">
                  {{ getTypeLabel(result.type) }}
                </span>
              </div>
              
              <div class="result-content">
                <h3 class="result-title" v-html="highlightText(result.title)"></h3>
                <p class="result-description" v-html="highlightText(result.description)"></p>
                
                <div class="result-meta">
                  <span class="result-path">{{ result.path }}</span>
                  <span class="result-score">相关度: {{ Math.round(result.score * 100) }}%</span>
                </div>
                
                <div v-if="result.matches.length > 0" class="result-matches">
                  <strong>匹配内容:</strong>
                  <ul>
                    <li v-for="match in result.matches.slice(0, 3)" :key="match" v-html="highlightText(match)"></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 无结果状态 -->
          <div v-else class="no-results">
            <svg class="no-results-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5,14H20.5L22,15.5L15.5,22L9,15.5L10.5,14H15.5M10.5,13L12,14.5L10.5,16L9,14.5L10.5,13M14,6.5C14,4.01 11.99,2 9.5,2C7.01,2 5,4.01 5,6.5C5,8.99 7.01,11 9.5,11C11.99,11 14,8.99 14,6.5M9.5,9C8.12,9 7,7.88 7,6.5C7,5.12 8.12,4 9.5,4C10.88,4 12,5.12 12,6.5C12,7.88 10.88,9 9.5,9Z"/>
            </svg>
            <h3>没有找到相关内容</h3>
            <p>尝试调整搜索关键词或筛选条件</p>
            <div class="no-results-suggestions">
              <h4>搜索建议:</h4>
              <ul>
                <li>检查关键词拼写是否正确</li>
                <li>尝试使用更简短的关键词</li>
                <li>使用同义词或相关词汇</li>
                <li>清除筛选条件以查看更多结果</li>
              </ul>
            </div>
          </div>
          
          <!-- 分页 -->
          <div v-if="totalPages > 1" class="pagination">
            <button 
              @click="currentPage = 1" 
              :disabled="currentPage === 1"
              class="pagination-btn"
            >
              首页
            </button>
            <button 
              @click="currentPage--" 
              :disabled="currentPage === 1"
              class="pagination-btn"
            >
              上一页
            </button>
            
            <div class="page-numbers">
              <button
                v-for="page in visiblePages"
                :key="page"
                @click="currentPage = page"
                :class="{ active: currentPage === page }"
                class="page-btn"
              >
                {{ page }}
              </button>
            </div>
            
            <button 
              @click="currentPage++" 
              :disabled="currentPage === totalPages"
              class="pagination-btn"
            >
              下一页
            </button>
            <button 
              @click="currentPage = totalPages" 
              :disabled="currentPage === totalPages"
              class="pagination-btn"
            >
              末页
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { useNavigationStore } from '@/stores/navigation'
import type { SearchResult } from '@/types'

const route = useRoute()
const router = useRouter()
const contentStore = useContentStore()
const navigationStore = useNavigationStore()

// 响应式状态
const searchQuery = ref('')
const searchResults = ref<SearchResult[]>([])
const selectedTypes = ref<string[]>([])
const selectedLevels = ref<string[]>([])
const sortBy = ref('relevance')
const currentPage = ref(1)
const pageSize = 10

// 内容类型配置
const contentTypes = computed(() => [
  { value: 'guide', label: '使用指南', count: searchResults.value.filter(r => r.type === 'guide').length },
  { value: 'example', label: '代码示例', count: searchResults.value.filter(r => r.type === 'example').length },
  { value: 'api', label: 'API文档', count: searchResults.value.filter(r => r.type === 'api').length }
])

const difficultyLevels = computed(() => [
  { value: 'beginner', label: '入门', count: 0 },
  { value: 'intermediate', label: '中级', count: 0 },
  { value: 'advanced', label: '高级', count: 0 }
])

// 计算属性
const totalResults = computed(() => searchResults.value.length)

const filteredResults = computed(() => {
  let results = [...searchResults.value]
  
  // 按类型筛选
  if (selectedTypes.value.length > 0) {
    results = results.filter(result => selectedTypes.value.includes(result.type))
  }
  
  // 按难度筛选
  if (selectedLevels.value.length > 0) {
    // 这里需要从内容中获取难度信息
    // 简化处理，假设所有内容都有难度属性
  }
  
  return results
})

const totalPages = computed(() => Math.ceil(filteredResults.value.length / pageSize))

const paginatedResults = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredResults.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// 方法
const performSearch = () => {
  const query = searchQuery.value || route.query.q as string || ''
  if (query.trim()) {
    searchResults.value = contentStore.searchContent(query.trim())
    navigationStore.setSearchQuery(query)
    navigationStore.setSearchResults(searchResults.value)
  }
}

const filterResults = () => {
  currentPage.value = 1
}

const sortResults = () => {
  let results = [...filteredResults.value]
  
  switch (sortBy.value) {
    case 'relevance':
      results.sort((a, b) => b.score - a.score)
      break
    case 'date':
      // 假设有日期字段
      results.sort((a, b) => new Date(b.path).getTime() - new Date(a.path).getTime())
      break
    case 'title':
      results.sort((a, b) => a.title.localeCompare(b.title))
      break
  }
  
  searchResults.value = results
}

const clearFilters = () => {
  selectedTypes.value = []
  selectedLevels.value = []
  currentPage.value = 1
}

const navigateToResult = (result: SearchResult) => {
  router.push(result.path)
}

const getTypeLabel = (type: string) => {
  const typeMap = {
    guide: '指南',
    example: '示例',
    api: 'API'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

const highlightText = (text: string) => {
  if (!searchQuery.value) return text
  
  const regex = new RegExp(`(${searchQuery.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// 生命周期
onMounted(() => {
  searchQuery.value = (route.query.q as string) || ''
  performSearch()
})

// 监听路由查询参数变化
watch(() => route.query.q, (newQuery) => {
  searchQuery.value = newQuery as string || ''
  performSearch()
})
</script>

<style lang="scss" scoped>
.search-page {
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

.search-header {
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2.5rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 1rem;
  }
  
  .search-info {
    p {
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
      
      strong {
        color: var(--color-primary);
      }
    }
    
    .results-count {
      font-size: 0.875rem;
      color: var(--text-tertiary);
    }
  }
}

.search-content {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
  align-items: start;
}

.search-filters {
  background: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 0.75rem;
  position: sticky;
  top: 2rem;
  
  h3 {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 1.5rem;
  }
  
  .filter-group {
    margin-bottom: 1.5rem;
    
    h4 {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.75rem;
    }
    
    .filter-options {
      .filter-option {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 0;
        cursor: pointer;
        
        input[type="checkbox"] {
          margin: 0;
        }
        
        span {
          font-size: 0.875rem;
          color: var(--text-secondary);
          
          &:hover {
            color: var(--text-primary);
          }
        }
      }
    }
  }
  
  .clear-btn {
    width: 100%;
    padding: 0.5rem;
    background: var(--color-primary);
    color: white;
    border: none;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    
    &:hover {
      background: var(--color-primary-dark);
    }
  }
}

.search-results {
  .results-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    
    .results-stats {
      color: var(--text-secondary);
      font-size: 0.875rem;
    }
    
    select {
      padding: 0.5rem;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 0.375rem;
      color: var(--text-primary);
    }
  }
  
  .result-item {
    display: flex;
    gap: 1rem;
    padding: 1.5rem;
    background: var(--bg-secondary);
    border-radius: 0.75rem;
    border: 1px solid var(--border-color);
    margin-bottom: 1rem;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .result-type {
      .type-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
        text-transform: uppercase;
        
        &.guide {
          background: var(--color-blue-light);
          color: var(--color-blue);
        }
        
        &.example {
          background: var(--color-green-light);
          color: var(--color-green);
        }
        
        &.api {
          background: var(--color-orange-light);
          color: var(--color-orange);
        }
      }
    }
    
    .result-content {
      flex: 1;
      
      .result-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 0.5rem;
        
        :deep(mark) {
          background: var(--color-primary-light);
          color: var(--color-primary);
          padding: 0.125rem 0.25rem;
          border-radius: 0.25rem;
        }
      }
      
      .result-description {
        color: var(--text-secondary);
        margin-bottom: 1rem;
        line-height: 1.5;
        
        :deep(mark) {
          background: var(--color-primary-light);
          color: var(--color-primary);
          padding: 0.125rem 0.25rem;
          border-radius: 0.25rem;
        }
      }
      
      .result-meta {
        display: flex;
        gap: 1rem;
        margin-bottom: 0.5rem;
        font-size: 0.75rem;
        color: var(--text-tertiary);
      }
      
      .result-matches {
        font-size: 0.875rem;
        color: var(--text-secondary);
        
        ul {
          margin-top: 0.5rem;
          padding-left: 1.5rem;
          
          li {
            margin-bottom: 0.25rem;
            
            :deep(mark) {
              background: var(--color-primary-light);
              color: var(--color-primary);
              padding: 0.125rem 0.25rem;
              border-radius: 0.25rem;
            }
          }
        }
      }
    }
  }
}

.no-results {
  text-align: center;
  padding: 4rem 2rem;
  
  .no-results-icon {
    width: 64px;
    height: 64px;
    color: var(--text-tertiary);
    margin-bottom: 1rem;
  }
  
  h3 {
    font-size: 1.5rem;
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }
  
  p {
    color: var(--text-secondary);
    margin-bottom: 2rem;
  }
  
  .no-results-suggestions {
    text-align: left;
    max-width: 400px;
    margin: 0 auto;
    
    h4 {
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    
    ul {
      color: var(--text-secondary);
      padding-left: 1.5rem;
      
      li {
        margin-bottom: 0.25rem;
      }
    }
  }
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
  
  .pagination-btn, .page-btn {
    padding: 0.5rem 1rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 0.375rem;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover:not(:disabled) {
      background: var(--color-primary);
      color: white;
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    &.active {
      background: var(--color-primary);
      color: white;
    }
  }
  
  .page-numbers {
    display: flex;
    gap: 0.25rem;
  }
}

@media (max-width: 1024px) {
  .search-content {
    grid-template-columns: 1fr;
  }
  
  .search-filters {
    position: static;
  }
}

@media (max-width: 768px) {
  .page-container {
    padding: 1rem;
  }
  
  .result-item {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .results-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
}
</style>