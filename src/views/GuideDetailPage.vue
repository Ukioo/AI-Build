<template>
  <div class="guide-detail-page">
    <div class="page-container">
      <!-- 页面头部 -->
      <header class="page-header">
        <div class="breadcrumb">
          <router-link to="/" class="breadcrumb-item">首页</router-link>
          <span class="separator">/</span>
          <router-link to="/guide" class="breadcrumb-item">使用指南</router-link>
          <span class="separator">/</span>
          <span class="breadcrumb-item current">{{ guide?.title || '加载中...' }}</span>
        </div>
        
        <div class="guide-header" v-if="guide">
          <div class="header-content">
            <h1 class="guide-title">{{ guide.title }}</h1>
            <p class="guide-description">{{ guide.description }}</p>
            
            <div class="guide-meta">
              <span class="meta-item">
                <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z"/>
                </svg>
                难度：{{ getLevelText(guide.level) }}
              </span>
              <span class="meta-item">
                <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M15,17H9V15H15V17M15,13H9V11H15V13M15,9H9V7H15V9M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4Z"/>
                </svg>
                阅读时间：{{ guide.readingTime }} 分钟
              </span>
              <span class="meta-item">
                <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9,10H15L13.5,7.5L15,5H9L10.5,7.5L9,10M7.5,4H16.5L15,6.5L16.5,9H7.5L9,6.5L7.5,4M12,2L13.09,8.26L22,9L17,14L18.18,22L12,19L5.82,22L7,14L2,9L10.91,8.26L12,2Z"/>
                </svg>
                更新时间：{{ formatDate(guide.lastUpdated) }}
              </span>
            </div>
            
            <div class="guide-tags">
              <span 
                v-for="tag in guide.tags" 
                :key="tag" 
                class="tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          
          <div class="header-actions">
            <button 
              class="bookmark-btn"
              :class="{ active: isBookmarked }"
              @click="toggleBookmark"
            >
              <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z"/>
              </svg>
              {{ isBookmarked ? '已收藏' : '收藏' }}
            </button>
            
            <button class="share-btn" @click="shareGuide">
              <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18,16.08C17.24,16.08 16.56,16.38 16.04,16.85L8.91,12.7C8.96,12.47 9,12.24 9,12C9,11.76 8.96,11.53 8.91,11.3L15.96,7.19C16.5,7.69 17.21,8 18,8A3,3 0 0,0 21,5A3,3 0 0,0 18,2A3,3 0 0,0 15,5C15,5.24 15.04,5.47 15.09,5.7L8.04,9.81C7.5,9.31 6.79,9 6,9A3,3 0 0,0 3,12A3,3 0 0,0 6,15C6.79,15 7.5,14.69 8.04,14.19L15.16,18.34C15.11,18.55 15.08,18.77 15.08,19C15.08,20.61 16.39,21.91 18,21.91C19.61,21.91 20.92,20.61 20.92,19A2,2 0 0,0 18.92,17C18.92,16.69 18.16,16.08 18,16.08Z"/>
              </svg>
              分享
            </button>
          </div>
        </div>
      </header>
      
      <!-- 内容区域 -->
      <main class="guide-content" v-if="guide">
        <div class="content-wrapper">
          <!-- 侧边导航 -->
          <nav class="content-nav" v-if="contentOutline.length > 0">
            <h3>目录</h3>
            <ul class="outline-list">
              <li 
                v-for="item in contentOutline" 
                :key="item.id"
                class="outline-item"
                :class="{ active: activeSection === item.id }"
              >
                <a 
                  :href="`#${item.id}`" 
                  class="outline-link"
                  @click="scrollToSection(item.id)"
                >
                  {{ item.title }}
                </a>
              </li>
            </ul>
          </nav>
          
          <!-- 主要内容 -->
          <article class="content-main">
            <div 
              class="guide-body markdown-content"
              v-html="processedContent"
            />
            
            <!-- 代码示例 -->
            <div v-if="guide.examples && guide.examples.length > 0" class="guide-examples">
              <h2>相关示例</h2>
              <div class="examples-grid">
                <CodeExample
                  v-for="example in guide.examples"
                  :key="example.id"
                  :example="example"
                  :compact="true"
                />
              </div>
            </div>
            
            <!-- 相关内容推荐 -->
            <div v-if="relatedGuides.length > 0" class="related-content">
              <h2>相关内容</h2>
              <div class="related-grid">
                <GuideCard
                  v-for="relatedGuide in relatedGuides"
                  :key="relatedGuide.id"
                  :guide="relatedGuide"
                  :compact="true"
                />
              </div>
            </div>
          </article>
        </div>
      </main>
      
      <!-- 加载状态 -->
      <div v-else-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载指南内容...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else class="error-state">
        <svg class="error-icon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z"/>
        </svg>
        <h2>加载失败</h2>
        <p>抱歉，无法加载指南内容</p>
        <button @click="loadGuide" class="retry-btn">重试</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { useUserStore } from '@/stores/user'
import type { Guide } from '@/types'
import GuideCard from '@/components/content/GuideCard.vue'
import CodeExample from '@/components/content/CodeExample.vue'

const route = useRoute()
const router = useRouter()
const contentStore = useContentStore()
const userStore = useUserStore()

// 响应式状态
const guide = ref<Guide | null>(null)
const loading = ref(true)
const activeSection = ref('')
const contentOutline = ref<Array<{ id: string; title: string }>>([])

// 计算属性
const isBookmarked = computed(() => {
  return guide.value ? userStore.isBookmarked(guide.value.id) : false
})

const relatedGuides = computed(() => {
  if (!guide.value) return []
  return contentStore.getRelatedContent(guide.value.id, 'guide', 4) as Guide[]
})

const processedContent = computed(() => {
  if (!guide.value) return ''
  
  // 处理Markdown内容，添加语法高亮等
  let content = guide.value.content
  
  // 提取标题作为目录
  const headings = content.match(/<h[2-4][^>]*>([^<]+)<\/h[2-4]>/g)
  if (headings) {
    contentOutline.value = headings.map((heading, index) => {
      const title = heading.replace(/<[^>]+>/g, '')
      const id = `section-${index}`
      // 为标题添加ID
      content = content.replace(heading, heading.replace('>', ` id="${id}">"`))
      return { id, title }
    })
  }
  
  return content
})

// 方法
const loadGuide = async () => {
  loading.value = true
  try {
    const guideId = route.params.id as string
    const loadedGuide = contentStore.getGuideById(guideId)
    
    if (loadedGuide) {
      guide.value = loadedGuide
      // 记录访问
      userStore.addToHistory(route.path, loadedGuide.title)
    } else {
      // 如果本地没有，可以从API加载
      console.warn('Guide not found:', guideId)
    }
  } catch (error) {
    console.error('Failed to load guide:', error)
  } finally {
    loading.value = false
  }
}

const toggleBookmark = () => {
  if (guide.value) {
    if (isBookmarked.value) {
      userStore.removeBookmark(guide.value.id)
    } else {
      userStore.addBookmark(guide.value.id, guide.value.title, 'guide')
    }
  }
}

const shareGuide = async () => {
  if (!guide.value) return
  
  const shareData = {
    title: guide.value.title,
    text: guide.value.description,
    url: window.location.href
  }
  
  try {
    if (navigator.share) {
      await navigator.share(shareData)
    } else {
      // 降级到复制链接
      await navigator.clipboard.writeText(window.location.href)
      // 可以显示通知：链接已复制
    }
  } catch (error) {
    console.error('Share failed:', error)
  }
}

const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

const getLevelText = (level: string) => {
  const levelMap = {
    beginner: '入门',
    intermediate: '中级',
    advanced: '高级'
  }
  return levelMap[level as keyof typeof levelMap] || level
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date))
}

// 滚动监听
const handleScroll = () => {
  const sections = contentOutline.value
  let currentSection = ''
  
  for (const section of sections) {
    const element = document.getElementById(section.id)
    if (element) {
      const rect = element.getBoundingClientRect()
      if (rect.top <= 100) {
        currentSection = section.id
      }
    }
  }
  
  activeSection.value = currentSection
}

// 生命周期
onMounted(() => {
  loadGuide()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// 监听路由变化
watch(() => route.params.id, () => {
  if (route.params.id) {
    loadGuide()
  }
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.guide-detail-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: $spacing-6;
}

.page-header {
  margin-bottom: $spacing-8;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  margin-bottom: $spacing-6;
  font-size: $font-size-sm;
  color: var(--text-secondary);
  
  .breadcrumb-item {
    color: inherit;
    text-decoration: none;
    transition: color $transition-fast;
    
    &:hover {
      color: var(--color-primary);
    }
    
    &.current {
      color: var(--text-primary);
      font-weight: $font-weight-medium;
    }
  }
  
  .separator {
    opacity: 0.5;
  }
}

.guide-header {
  display: flex;
  gap: $spacing-8;
  align-items: flex-start;
  
  .header-content {
    flex: 1;
  }
  
  .guide-title {
    font-size: $font-size-3xl;
    font-weight: $font-weight-bold;
    color: var(--text-primary);
    margin-bottom: $spacing-4;
    line-height: $line-height-tight;
  }
  
  .guide-description {
    font-size: $font-size-lg;
    color: var(--text-secondary);
    margin-bottom: $spacing-6;
    line-height: $line-height-relaxed;
  }
  
  .guide-meta {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-6;
    margin-bottom: $spacing-4;
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      font-size: $font-size-sm;
      color: var(--text-secondary);
      
      .icon {
        width: 16px;
        height: 16px;
        opacity: 0.7;
      }
    }
  }
  
  .guide-tags {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-2;
    
    .tag {
      padding: $spacing-1 $spacing-3;
      background: var(--bg-secondary);
      color: var(--text-secondary);
      border-radius: $radius-full;
      font-size: $font-size-xs;
      font-weight: $font-weight-medium;
    }
  }
  
  .header-actions {
    display: flex;
    gap: $spacing-3;
    
    button {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      padding: $spacing-3 $spacing-4;
      border: 1px solid var(--border-color);
      background: var(--bg-primary);
      color: var(--text-secondary);
      border-radius: $radius-lg;
      font-size: $font-size-sm;
      cursor: pointer;
      transition: all $transition-fast;
      
      .icon {
        width: 16px;
        height: 16px;
      }
      
      &:hover {
        border-color: var(--color-primary);
        color: var(--color-primary);
      }
      
      &.active {
        background: var(--color-primary);
        color: white;
        border-color: var(--color-primary);
      }
    }
  }
}

.guide-content {
  .content-wrapper {
    display: grid;
    grid-template-columns: 250px 1fr;
    gap: $spacing-8;
    align-items: start;
  }
  
  .content-nav {
    position: sticky;
    top: $spacing-6;
    
    h3 {
      font-size: $font-size-lg;
      font-weight: $font-weight-semibold;
      color: var(--text-primary);
      margin-bottom: $spacing-4;
    }
    
    .outline-list {
      list-style: none;
      
      .outline-item {
        margin-bottom: $spacing-2;
        
        .outline-link {
          display: block;
          padding: $spacing-2 $spacing-3;
          color: var(--text-secondary);
          text-decoration: none;
          border-radius: $radius-md;
          font-size: $font-size-sm;
          transition: all $transition-fast;
          
          &:hover {
            background: var(--bg-secondary);
            color: var(--text-primary);
          }
        }
        
        &.active .outline-link {
          background: var(--color-primary-light);
          color: var(--color-primary);
          font-weight: $font-weight-medium;
        }
      }
    }
  }
  
  .content-main {
    min-width: 0;
    
    .guide-body {
      margin-bottom: $spacing-12;
    }
    
    .guide-examples, .related-content {
      margin-bottom: $spacing-8;
      
      h2 {
        font-size: $font-size-xl;
        font-weight: $font-weight-semibold;
        color: var(--text-primary);
        margin-bottom: $spacing-6;
      }
    }
    
    .examples-grid, .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: $spacing-6;
    }
  }
}

.loading-state, .error-state {
  text-align: center;
  padding: $spacing-16;
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-color);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto $spacing-4;
  }
  
  .error-icon {
    width: 64px;
    height: 64px;
    color: var(--color-error);
    margin-bottom: $spacing-4;
  }
  
  h2 {
    font-size: $font-size-xl;
    color: var(--text-primary);
    margin-bottom: $spacing-2;
  }
  
  p {
    color: var(--text-secondary);
    margin-bottom: $spacing-6;
  }
  
  .retry-btn {
    padding: $spacing-3 $spacing-6;
    background: var(--color-primary);
    color: white;
    border: none;
    border-radius: $radius-lg;
    cursor: pointer;
    transition: background $transition-fast;
    
    &:hover {
      background: var(--color-primary-dark);
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

// 响应式设计
@media (max-width: $breakpoint-lg) {
  .guide-content .content-wrapper {
    grid-template-columns: 1fr;
  }
  
  .content-nav {
    order: 2;
    position: static;
  }
}

@media (max-width: $breakpoint-md) {
  .page-container {
    padding: $spacing-4;
  }
  
  .guide-header {
    flex-direction: column;
    gap: $spacing-4;
    
    .header-actions {
      align-self: stretch;
      
      button {
        flex: 1;
        justify-content: center;
      }
    }
  }
  
  .guide-title {
    font-size: $font-size-2xl;
  }
}
</style>