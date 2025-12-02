<template>
  <div class="search-box" :class="{ 'search-active': isActive }">
    <div class="search-input-wrapper">
      <svg class="search-icon" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/>
      </svg>
      
      <input
        ref="searchInput"
        v-model="searchQuery"
        type="text"
        class="search-input"
        :placeholder="placeholder"
        :autofocus="autofocus"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown="handleKeydown"
        @input="handleInput"
        autocomplete="off"
        spellcheck="false"
      />
      
      <button
        v-if="searchQuery"
        class="clear-button"
        @click="clearSearch"
        aria-label="清除搜索"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
        </svg>
      </button>
      
      <div class="search-shortcut" v-if="!isMobile && !isActive">
        <kbd>Ctrl</kbd>
        <kbd>K</kbd>
      </div>
    </div>
    
    <!-- 搜索结果下拉框 -->
    <Transition name="search-results">
      <div
        v-if="isActive && (searchResults.length > 0 || searchQuery)"
        class="search-results"
        ref="searchResultsContainer"
      >
        <!-- 搜索建议 -->
        <div v-if="!searchQuery && searchHistory.length > 0" class="search-section">
          <h4 class="section-title">最近搜索</h4>
          <div
            v-for="(item, index) in searchHistory.slice(0, 5)"
            :key="index"
            class="search-item history-item"
            @click="selectHistoryItem(item)"
          >
            <svg class="item-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13,3A9,9 0 0,0 4,12H1L4.89,15.89L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3Z"/>
            </svg>
            <span class="item-text">{{ item }}</span>
          </div>
        </div>
        
        <!-- 搜索结果 -->
        <div v-if="searchQuery" class="search-section">
          <h4 class="section-title">搜索结果 ({{ searchResults.length }})</h4>
          
          <div v-if="searchResults.length === 0" class="no-results">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M13,13H11V7H13V13M13,17H11V15H13V17Z"/>
            </svg>
            <p>没有找到相关内容</p>
            <span>尝试使用不同的关键词</span>
          </div>
          
          <div
            v-for="(result, index) in searchResults.slice(0, 8)"
            :key="result.id"
            class="search-item result-item"
            :class="{ 
              active: selectedIndex === index,
              [result.type]: true 
            }"
            @click="selectResult(result)"
            @mouseenter="selectedIndex = index"
          >
            <div class="item-icon">
              <component :is="getResultIcon(result.type)" />
            </div>
            <div class="item-content">
              <div class="item-title" v-html="highlightMatch(result.title)"></div>
              <div class="item-description">{{ result.description }}</div>
              <div class="item-meta">
                <span class="item-type">{{ getResultTypeText(result.type) }}</span>
              </div>
            </div>
            <svg class="item-arrow" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
            </svg>
          </div>
        </div>
        
        <!-- 快捷提示 -->
        <div class="search-footer">
          <div class="search-tips">
            <span class="tip"><kbd>↑↓</kbd> 选择</span>
            <span class="tip"><kbd>Enter</kbd> 打开</span>
            <span class="tip"><kbd>Esc</kbd> 关闭</span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useNavigationStore } from '@/stores/navigation'
import { useContentStore } from '@/stores/content'
import type { SearchResult } from '@/types'

interface Props {
  placeholder?: string
  autofocus?: boolean
  debounceMs?: number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '搜索...',
  autofocus: false,
  debounceMs: 300
})

const router = useRouter()
const navigationStore = useNavigationStore()
const contentStore = useContentStore()

// 响应式状态
const searchInput = ref<HTMLInputElement>()
const searchResultsContainer = ref<HTMLElement>()
const searchQuery = ref('')
const isActive = ref(false)
const selectedIndex = ref(-1)
const debounceTimer = ref<number>()

// 计算属性
const isMobile = computed(() => navigationStore.isMobile)
const searchHistory = computed(() => navigationStore.searchHistory)

// Icons
const BookIcon = () => '📖'
const CodeIcon = () => '💻'
const ApiIcon = () => '🔧'

// 搜索结果
const searchResults = computed(() => navigationStore.searchResults)

// 方法
const handleFocus = () => {
  isActive.value = true
}

const handleBlur = (e: FocusEvent) => {
  // 延迟关闭，允许点击结果
  setTimeout(() => {
    if (!searchResultsContainer.value?.contains(e.relatedTarget as Node)) {
      isActive.value = false
      selectedIndex.value = -1
    }
  }, 150)
}

const handleKeydown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      if (selectedIndex.value < searchResults.value.length - 1) {
        selectedIndex.value++
      }
      break
    case 'ArrowUp':
      e.preventDefault()
      if (selectedIndex.value > 0) {
        selectedIndex.value--
      }
      break
    case 'Enter':
      e.preventDefault()
      if (selectedIndex.value >= 0 && searchResults.value[selectedIndex.value]) {
        selectResult(searchResults.value[selectedIndex.value])
      } else if (searchQuery.value) {
        performSearch()
      }
      break
    case 'Escape':
      e.preventDefault()
      closeSearch()
      break
  }
}

const handleInput = () => {
  selectedIndex.value = -1
  
  // 防抖搜索
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  
  debounceTimer.value = setTimeout(() => {
    if (searchQuery.value.trim()) {
      performSearch()
    } else {
      navigationStore.clearSearch()
    }
  }, props.debounceMs) as unknown as number
}

const performSearch = async () => {
  const query = searchQuery.value.trim()
  if (!query) return
  
  navigationStore.setSearching(true)
  
  try {
    const results = contentStore.searchContent(query)
    navigationStore.setSearchResults(results)
  } catch (error) {
    console.error('Search failed:', error)
    navigationStore.setSearchResults([])
  } finally {
    navigationStore.setSearching(false)
  }
}

const selectResult = (result: SearchResult) => {
  router.push(result.path)
  navigationStore.addToSearchHistory(searchQuery.value)
  closeSearch()
}

const selectHistoryItem = (item: string) => {
  searchQuery.value = item
  searchInput.value?.focus()
  performSearch()
}

const clearSearch = () => {
  searchQuery.value = ''
  navigationStore.clearSearch()
  searchInput.value?.focus()
}

const closeSearch = () => {
  isActive.value = false
  selectedIndex.value = -1
  searchInput.value?.blur()
}

const getResultIcon = (type: string) => {
  const iconMap = {
    guide: BookIcon,
    example: CodeIcon,
    api: ApiIcon
  }
  return iconMap[type as keyof typeof iconMap] || BookIcon
}

const getResultTypeText = (type: string) => {
  const typeMap = {
    guide: '指南',
    example: '示例',
    api: 'API'
  }
  return typeMap[type as keyof typeof typeMap] || '文档'
}

const highlightMatch = (text: string) => {
  if (!searchQuery.value) return text
  
  const regex = new RegExp(`(${searchQuery.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// 全局快捷键
const handleGlobalKeydown = (e: KeyboardEvent) => {
  // Ctrl/Cmd + K 打开搜索
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    searchInput.value?.focus()
  }
}

// 监听搜索查询变化
watch(searchQuery, (newValue) => {
  navigationStore.setSearchQuery(newValue)
})

onMounted(() => {
  document.addEventListener('keydown', handleGlobalKeydown)
  
  onUnmounted(() => {
    document.removeEventListener('keydown', handleGlobalKeydown)
    if (debounceTimer.value) {
      clearTimeout(debounceTimer.value)
    }
  })
})
</script>

<style lang="scss" scoped>
.search-box {
  position: relative;
  width: 100%;
  max-width: 500px;
  
  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    background: var(--color-bg-elevated);
    border: 2px solid var(--color-border-primary);
    border-radius: var(--radius-lg);
    transition: all var(--transition-normal);
    
    &:focus-within {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
    }
    
    .search-icon {
      width: 20px;
      height: 20px;
      color: var(--color-text-tertiary);
      margin-left: var(--spacing-md);
      flex-shrink: 0;
    }
    
    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      padding: var(--spacing-sm) var(--spacing-md);
      color: var(--color-text-primary);
      font-size: var(--font-size-base);
      
      &::placeholder {
        color: var(--color-text-tertiary);
      }
    }
    
    .clear-button {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--color-text-tertiary);
      cursor: pointer;
      transition: all var(--transition-fast);
      margin-right: var(--spacing-xs);
      
      &:hover {
        background: var(--color-bg-secondary);
        color: var(--color-text-primary);
      }
      
      svg {
        width: 16px;
        height: 16px;
      }
    }
    
    .search-shortcut {
      display: flex;
      align-items: center;
      gap: 2px;
      margin-right: var(--spacing-md);
      
      kbd {
        background: var(--color-bg-secondary);
        border: 1px solid var(--color-border-secondary);
        border-radius: var(--radius-sm);
        padding: 2px 6px;
        font-size: var(--font-size-xs);
        color: var(--color-text-tertiary);
        font-family: var(--font-family-mono);
      }
    }
  }
  
  &.search-active .search-input-wrapper {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
    
    .search-shortcut {
      display: none;
    }
  }
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: var(--spacing-xs);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  max-height: 400px;
  overflow-y: auto;
  z-index: var(--z-dropdown);
  
  .search-section {
    padding: var(--spacing-md);
    
    &:not(:last-child) {
      border-bottom: 1px solid var(--color-border-primary);
    }
    
    .section-title {
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: var(--spacing-sm);
    }
  }
  
  .search-item {
    display: flex;
    align-items: center;
    padding: var(--spacing-sm);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all var(--transition-fast);
    
    &:hover,
    &.active {
      background: var(--color-bg-secondary);
    }
    
    &.guide {
      .item-icon {
        color: var(--color-primary);
      }
    }
    
    &.example {
      .item-icon {
        color: var(--color-secondary);
      }
    }
    
    &.api {
      .item-icon {
        color: var(--color-accent);
      }
    }
    
    .item-icon {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-bg-primary);
      border-radius: var(--radius-md);
      margin-right: var(--spacing-sm);
      font-size: var(--font-size-lg);
      flex-shrink: 0;
      
      svg {
        width: 20px;
        height: 20px;
      }
    }
    
    .item-content {
      flex: 1;
      min-width: 0;
      
      .item-title {
        font-weight: var(--font-weight-medium);
        color: var(--color-text-primary);
        margin-bottom: 2px;
        
        :deep(mark) {
          background: var(--color-primary-light);
          color: var(--color-primary);
          padding: 0 2px;
          border-radius: 2px;
        }
      }
      
      .item-description {
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
        margin-bottom: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .item-meta {
        .item-type {
          font-size: var(--font-size-xs);
          color: var(--color-text-tertiary);
          background: var(--color-bg-tertiary);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }
      }
    }
    
    .item-arrow {
      width: 16px;
      height: 16px;
      color: var(--color-text-tertiary);
      flex-shrink: 0;
    }
    
    &.history-item {
      .item-text {
        flex: 1;
        color: var(--color-text-primary);
        font-size: var(--font-size-sm);
      }
    }
  }
  
  .no-results {
    text-align: center;
    padding: var(--spacing-xl);
    color: var(--color-text-tertiary);
    
    svg {
      width: 48px;
      height: 48px;
      margin-bottom: var(--spacing-md);
      opacity: 0.5;
    }
    
    p {
      font-weight: var(--font-weight-medium);
      margin-bottom: var(--spacing-xs);
    }
    
    span {
      font-size: var(--font-size-sm);
    }
  }
  
  .search-footer {
    padding: var(--spacing-sm) var(--spacing-md);
    border-top: 1px solid var(--color-border-primary);
    background: var(--color-bg-secondary);
    
    .search-tips {
      display: flex;
      gap: var(--spacing-md);
      
      .tip {
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);
        font-size: var(--font-size-xs);
        color: var(--color-text-tertiary);
        
        kbd {
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border-secondary);
          border-radius: var(--radius-sm);
          padding: 2px 4px;
          font-family: var(--font-family-mono);
          font-size: 10px;
        }
      }
    }
  }
}

// 搜索结果动画
.search-results-enter-active,
.search-results-leave-active {
  transition: all var(--transition-normal);
}

.search-results-enter-from,
.search-results-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.search-results-enter-to,
.search-results-leave-from {
  opacity: 1;
  transform: translateY(0);
}

// 响应式适配
@media (max-width: 768px) {
  .search-results {
    .search-item {
      .item-content .item-description {
        display: none;
      }
    }
    
    .search-footer .search-tips {
      display: none;
    }
  }
}
</style>