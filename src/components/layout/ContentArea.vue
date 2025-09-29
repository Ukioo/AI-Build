<template>
  <main class="content-area">
    <div class="content-container">
      <!-- 页面过渡动画 -->
      <Transition name="page" mode="out-in">
        <router-view v-slot="{ Component, route }">
          <component 
            :is="Component" 
            :key="route.path"
            class="page-component"
          />
        </router-view>
      </Transition>
      
      <!-- 返回顶部按钮 -->
      <Transition name="fade">
        <button 
          v-if="showBackToTop"
          class="back-to-top"
          @click="scrollToTop"
          aria-label="返回顶部"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z"/>
          </svg>
        </button>
      </Transition>
      
      <!-- 阅读进度指示器 -->
      <div 
        v-if="showReadingProgress"
        class="reading-progress"
      >
        <div 
          class="progress-bar"
          :style="{ width: `${readingProgress}%` }"
        />
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()

// 响应式状态
const scrollY = ref(0)
const readingProgress = ref(0)
const pageHeight = ref(0)
const viewportHeight = ref(0)

// 计算属性
const showBackToTop = computed(() => scrollY.value > 500)
const showReadingProgress = computed(() => {
  // 只在指南和API详情页显示阅读进度
  return route.path.includes('/guide/') || route.path.includes('/api/')
})

// 方法
const handleScroll = () => {
  scrollY.value = window.scrollY
  
  // 计算阅读进度
  if (showReadingProgress.value) {
    const scrollableHeight = pageHeight.value - viewportHeight.value
    if (scrollableHeight > 0) {
      readingProgress.value = Math.min(
        (scrollY.value / scrollableHeight) * 100,
        100
      )
    }
  }
}

const updatePageDimensions = () => {
  pageHeight.value = document.documentElement.scrollHeight
  viewportHeight.value = window.innerHeight
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 监听滚动和尺寸变化
onMounted(() => {
  handleScroll()
  updatePageDimensions()
  
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', updatePageDimensions)
  
  // 监听DOM变化以更新页面尺寸
  const resizeObserver = new ResizeObserver(updatePageDimensions)
  resizeObserver.observe(document.body)
  
  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', updatePageDimensions)
    resizeObserver.disconnect()
  })
})

// 路由切换时重置状态
watch(() => route.path, async () => {
  await nextTick()
  scrollY.value = 0
  readingProgress.value = 0
  updatePageDimensions()
})
</script>

<style lang="scss" scoped>
.content-area {
  min-height: 100vh;
  position: relative;
  background: var(--color-bg-primary);
  
  .content-container {
    position: relative;
    min-height: inherit;
  }
}

.page-component {
  min-height: calc(100vh - 144px); // 减去头部和底部高度
  
  @media (max-width: 768px) {
    min-height: calc(100vh - 116px);
  }
}

.back-to-top {
  position: fixed;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  width: 48px;
  height: 48px;
  background: var(--color-primary-gradient);
  color: white;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: var(--shadow-lg);
  transition: all var(--transition-normal);
  z-index: var(--z-fixed);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--glow-primary);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  svg {
    width: 24px;
    height: 24px;
  }
  
  @media (max-width: 768px) {
    bottom: var(--spacing-lg);
    right: var(--spacing-lg);
    width: 40px;
    height: 40px;
    
    svg {
      width: 20px;
      height: 20px;
    }
  }
}

.reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  z-index: var(--z-fixed);
  pointer-events: none;
  
  .progress-bar {
    height: 100%;
    background: var(--color-accent-gradient);
    transition: width 0.1s ease;
    box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
  }
}

// 页面过渡动画
.page-enter-active,
.page-leave-active {
  transition: all var(--transition-normal);
}

.page-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.page-enter-to,
.page-leave-from {
  opacity: 1;
  transform: translateX(0);
}

// 淡入淡出动画
.fade-enter-active,
.fade-leave-active {
  transition: all var(--transition-normal);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: scale(1);
}

// 内容区域样式优化
.content-area {
  // 确保内容区域有足够的内边距
  padding: var(--spacing-lg);
  
  @media (max-width: 768px) {
    padding: var(--spacing-md);
  }
  
  // 为长内容页面添加更好的阅读体验
  &.reading-mode {
    max-width: 800px;
    margin: 0 auto;
    
    .page-component {
      font-size: var(--font-size-base);
      line-height: var(--line-height-relaxed);
    }
  }
  
  // 科技风格的背景装饰
  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(6, 182, 212, 0.05) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(107, 70, 193, 0.05) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(0, 102, 255, 0.02) 0%, transparent 50%);
    pointer-events: none;
    z-index: -1;
  }
}

// 滚动行为优化
html {
  scroll-behavior: smooth;
}

// 为代码块和表格添加水平滚动
.content-area {
  :deep(pre),
  :deep(table) {
    overflow-x: auto;
    max-width: 100%;
  }
  
  // 响应式图片
  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: var(--radius-md);
  }
  
  // 链接样式
  :deep(a) {
    color: var(--color-primary);
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: all var(--transition-fast);
    
    &:hover {
      border-bottom-color: var(--color-primary);
    }
  }
  
  // 标题锚点样式
  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    position: relative;
    
    &:hover .header-anchor {
      opacity: 1;
    }
    
    .header-anchor {
      position: absolute;
      left: -1.5em;
      opacity: 0;
      color: var(--color-text-tertiary);
      text-decoration: none;
      transition: opacity var(--transition-fast);
      
      &:hover {
        color: var(--color-primary);
      }
    }
  }
}

// 打印样式
@media print {
  .back-to-top,
  .reading-progress {
    display: none !important;
  }
  
  .content-area {
    padding: 0;
    
    &::before {
      display: none;
    }
  }
  
  .page-component {
    min-height: auto;
  }
}
</style>