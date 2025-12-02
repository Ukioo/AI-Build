<template>
  <div class="app-layout" :class="{ 'sidebar-collapsed': !sidebarOpen }">
    <!-- 顶部导航栏 -->
    <NavHeader class="app-header" />
    
    <!-- 主要内容区域 -->
    <div class="app-main">
      <!-- 侧边导航 -->
      <SideNav class="app-sidebar" />
      
      <!-- 内容区域 -->
      <ContentArea class="app-content" />
    </div>
    
    <!-- 页脚 -->
    <FooterSection class="app-footer" />
    
    <!-- 移动端遮罩层 -->
    <div 
      v-if="isMobile && sidebarOpen" 
      class="sidebar-overlay"
      @click="closeSidebar"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useNavigationStore } from '@/stores/navigation'
import NavHeader from './NavHeader.vue'
import SideNav from './SideNav.vue'
import ContentArea from './ContentArea.vue'
import FooterSection from './FooterSection.vue'

const navigationStore = useNavigationStore()

const sidebarOpen = computed(() => navigationStore.sidebarOpen)
const isMobile = computed(() => navigationStore.isMobile)

const closeSidebar = () => {
  navigationStore.closeSidebar()
}

onMounted(() => {
  // 监听键盘快捷键
  const handleKeydown = (e: KeyboardEvent) => {
    // Ctrl/Cmd + B 切换侧边栏
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault()
      navigationStore.toggleSidebar()
    }
    
    // ESC 关闭侧边栏（移动端）
    if (e.key === 'Escape' && isMobile.value && sidebarOpen.value) {
      e.preventDefault()
      navigationStore.closeSidebar()
    }
  }
  
  document.addEventListener('keydown', handleKeydown)
  
  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })
})
</script>

<style lang="scss" scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
  transition: all var(--transition-normal);
}

.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-fixed);
  box-shadow: var(--shadow-sm);
}

.app-main {
  display: flex;
  flex: 1;
  margin-top: 64px; // 头部高度
  
  @media (max-width: 768px) {
    margin-top: 56px; // 移动端头部高度
  }
}

.app-sidebar {
  position: fixed;
  top: 64px;
  left: 0;
  bottom: 0;
  width: 280px;
  z-index: var(--z-sticky);
  transform: translateX(0);
  transition: transform var(--transition-normal);
  
  @media (max-width: 768px) {
    top: 56px;
    width: 320px;
    transform: translateX(-100%);
    box-shadow: var(--shadow-lg);
  }
}

.sidebar-collapsed .app-sidebar {
  transform: translateX(-280px);
  
  @media (max-width: 768px) {
    transform: translateX(-100%);
  }
}

.app-content {
  flex: 1;
  margin-left: 280px;
  min-height: calc(100vh - 64px - 80px); // 减去头部和底部高度
  transition: margin-left var(--transition-normal);
  
  @media (max-width: 768px) {
    margin-left: 0;
    min-height: calc(100vh - 56px - 60px);
  }
}

.sidebar-collapsed .app-content {
  margin-left: 0;
}

.app-footer {
  margin-top: auto;
  margin-left: 280px;
  transition: margin-left var(--transition-normal);
  
  @media (max-width: 768px) {
    margin-left: 0;
  }
}

.sidebar-collapsed .app-footer {
  margin-left: 0;
}

.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color-bg-overlay);
  z-index: calc(var(--z-sticky) - 1);
  backdrop-filter: blur(4px);
  animation: fade-in 0.2s ease;
}

// 显示侧边栏时的状态
.app-layout:not(.sidebar-collapsed) {
  .app-sidebar {
    @media (max-width: 768px) {
      transform: translateX(0);
    }
  }
}

// 滚动条优化
.app-layout ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.app-layout ::-webkit-scrollbar-track {
  background: transparent;
}

.app-layout ::-webkit-scrollbar-thumb {
  background: var(--color-border-secondary);
  border-radius: var(--radius-full);
  
  &:hover {
    background: var(--color-text-tertiary);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>