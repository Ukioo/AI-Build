<template>
  <header class="nav-header">
    <div class="nav-container">
      <!-- 左侧区域 -->
      <div class="nav-left">
        <!-- 侧边栏切换按钮 -->
        <button 
          class="sidebar-toggle"
          @click="toggleSidebar"
          :aria-label="sidebarOpen ? '收起侧边栏' : '展开侧边栏'"
        >
          <span class="hamburger" :class="{ active: sidebarOpen }">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
        
        <!-- Logo和标题 -->
        <router-link to="/" class="nav-brand">
          <div class="brand-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M2,3H5.5L12,15L18.5,3H22L12,21L2,3Z"/>
            </svg>
          </div>
          <span class="brand-text">Vue3指南</span>
        </router-link>
      </div>
      
      <!-- 中间区域 - 搜索框 -->
      <div class="nav-center">
        <SearchBox 
          class="header-search"
          placeholder="搜索指南、示例、API..."
          :autofocus="false"
        />
      </div>
      
      <!-- 右侧区域 -->
      <div class="nav-right">
        <!-- 快捷导航 -->
        <nav class="quick-nav" v-if="!isMobile">
          <router-link 
            v-for="item in quickNavItems" 
            :key="item.id"
            :to="item.path"
            class="quick-nav-item"
            :class="{ active: isActiveRoute(item.path) }"
          >
            {{ item.title }}
          </router-link>
        </nav>
        
        <!-- 用户进度指示器 -->
        <div class="progress-indicator" v-if="!isMobile && totalProgress > 0">
          <div class="progress-circle">
            <svg class="progress-ring" width="32" height="32">
              <circle
                class="progress-ring-bg"
                stroke="var(--color-border-secondary)"
                stroke-width="2"
                fill="transparent"
                r="14"
                cx="16"
                cy="16"
              />
              <circle
                class="progress-ring-fill"
                stroke="var(--color-primary)"
                stroke-width="2"
                fill="transparent"
                r="14"
                cx="16"
                cy="16"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="progressOffset"
              />
            </svg>
            <span class="progress-text">{{ totalProgress }}%</span>
          </div>
        </div>
        
        <!-- 主题切换 -->
        <ThemeToggle size="medium" />
        
        <!-- 更多操作菜单 -->
        <div class="nav-menu" v-if="!isMobile">
          <button class="menu-trigger" @click="toggleMenu" ref="menuTrigger">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z"/>
            </svg>
          </button>
          
          <div class="menu-dropdown" v-show="menuOpen" ref="menuDropdown">
            <router-link to="/about" class="menu-item">
              <span>关于</span>
            </router-link>
            <a 
              href="https://github.com/vuejs/vue" 
              target="_blank" 
              rel="noopener"
              class="menu-item"
            >
              <span>GitHub</span>
              <svg viewBox="0 0 24 24" fill="currentColor" class="external-icon">
                <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
              </svg>
            </a>
            <div class="menu-divider"></div>
            <button class="menu-item" @click="exportUserData">
              <span>导出数据</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 面包屑导航 -->
    <div class="breadcrumb-container" v-if="breadcrumbs.length > 1">
      <nav class="breadcrumb">
        <router-link 
          v-for="(crumb, index) in breadcrumbs" 
          :key="crumb.path"
          :to="crumb.path"
          class="breadcrumb-item"
          :class="{ current: index === breadcrumbs.length - 1 }"
        >
          {{ crumb.title }}
          <svg 
            v-if="index < breadcrumbs.length - 1" 
            viewBox="0 0 24 24" 
            fill="currentColor" 
            class="breadcrumb-separator"
          >
            <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
          </svg>
        </router-link>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNavigationStore } from '@/stores/navigation'
import { useUserStore } from '@/stores/user'
import SearchBox from '@/components/functional/SearchBox.vue'
import ThemeToggle from '@/components/functional/ThemeToggle.vue'

const navigationStore = useNavigationStore()
const userStore = useUserStore()

// 响应式状态
const menuOpen = ref(false)
const menuTrigger = ref<HTMLElement>()
const menuDropdown = ref<HTMLElement>()

// 计算属性
const sidebarOpen = computed(() => navigationStore.sidebarOpen)
const isMobile = computed(() => navigationStore.isMobile)
const breadcrumbs = computed(() => navigationStore.breadcrumbs)
const totalProgress = computed(() => userStore.totalProgress)

const quickNavItems = computed(() => [
  { id: 'guide', title: '指南', path: '/guide' },
  { id: 'examples', title: '示例', path: '/examples' },
  { id: 'api', title: 'API', path: '/api' }
])

// 进度环计算
const circumference = 2 * Math.PI * 14
const progressOffset = computed(() => 
  circumference - (totalProgress.value / 100) * circumference
)

// 方法
const toggleSidebar = () => {
  navigationStore.toggleSidebar()
}

const isActiveRoute = (path: string): boolean => {
  return navigationStore.isActiveRoute(path)
}

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const exportUserData = () => {
  const data = userStore.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `vue3-guide-data-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  menuOpen.value = false
}

// 点击外部关闭菜单
onMounted(() => {
  const handleClickOutside = (event: Event) => {
    if (menuOpen.value && 
        menuDropdown.value && 
        menuTrigger.value &&
        !menuDropdown.value.contains(event.target as Node) &&
        !menuTrigger.value.contains(event.target as Node)) {
      menuOpen.value = false
    }
  }
  
  document.addEventListener('click', handleClickOutside)
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
})
</script>

<style lang="scss" scoped>
.nav-header {
  background: var(--color-bg-elevated);
  border-bottom: 1px solid var(--color-border-primary);
  backdrop-filter: blur(8px);
  
  .nav-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
    padding: 0 var(--spacing-lg);
    max-width: 1400px;
    margin: 0 auto;
    
    @media (max-width: 768px) {
      height: 56px;
      padding: 0 var(--spacing-md);
    }
  }
}

.nav-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.sidebar-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  
  &:hover {
    background: var(--color-bg-secondary);
  }
  
  .hamburger {
    display: flex;
    flex-direction: column;
    width: 20px;
    height: 16px;
    justify-content: space-between;
    
    span {
      height: 2px;
      background: var(--color-text-primary);
      border-radius: 1px;
      transition: all var(--transition-normal);
      transform-origin: center;
    }
    
    &.active {
      span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
      }
      
      span:nth-child(2) {
        opacity: 0;
      }
      
      span:nth-child(3) {
        transform: rotate(-45deg) translate(7px, -6px);
      }
    }
  }
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  text-decoration: none;
  color: var(--color-text-primary);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-lg);
  
  .brand-icon {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-primary-gradient);
    border-radius: var(--radius-md);
    color: white;
    
    svg {
      width: 20px;
      height: 20px;
    }
  }
  
  .brand-text {
    @media (max-width: 640px) {
      display: none;
    }
  }
}

.nav-center {
  flex: 1;
  max-width: 500px;
  margin: 0 var(--spacing-xl);
  
  @media (max-width: 768px) {
    display: none;
  }
}

.nav-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.quick-nav {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  
  .quick-nav-item {
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--color-text-secondary);
    font-weight: var(--font-weight-medium);
    transition: all var(--transition-fast);
    
    &:hover {
      background: var(--color-bg-secondary);
      color: var(--color-text-primary);
    }
    
    &.active {
      background: var(--color-primary-light);
      color: var(--color-primary);
    }
  }
}

.progress-indicator {
  position: relative;
  
  .progress-circle {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .progress-ring {
      transform: rotate(-90deg);
      
      .progress-ring-fill {
        transition: stroke-dashoffset var(--transition-slow);
      }
    }
    
    .progress-text {
      position: absolute;
      font-size: 10px;
      font-weight: var(--font-weight-medium);
      color: var(--color-primary);
    }
  }
}

.nav-menu {
  position: relative;
  
  .menu-trigger {
    width: 40px;
    height: 40px;
    border: none;
    background: transparent;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--color-text-secondary);
    transition: all var(--transition-fast);
    
    &:hover {
      background: var(--color-bg-secondary);
      color: var(--color-text-primary);
    }
    
    svg {
      width: 20px;
      height: 20px;
    }
  }
  
  .menu-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: var(--spacing-sm);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-primary);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    min-width: 180px;
    padding: var(--spacing-sm);
    z-index: var(--z-dropdown);
    animation: slide-in-down var(--transition-fast);
    
    .menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: var(--spacing-sm) var(--spacing-md);
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      text-decoration: none;
      color: var(--color-text-primary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: background var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-secondary);
      }
      
      .external-icon {
        width: 14px;
        height: 14px;
        color: var(--color-text-tertiary);
      }
    }
    
    .menu-divider {
      height: 1px;
      background: var(--color-border-primary);
      margin: var(--spacing-sm) 0;
    }
  }
}

.breadcrumb-container {
  border-top: 1px solid var(--color-border-primary);
  background: var(--color-bg-secondary);
  padding: var(--spacing-sm) var(--spacing-lg);
  
  @media (max-width: 768px) {
    padding: var(--spacing-sm) var(--spacing-md);
  }
  
  .breadcrumb {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    max-width: 1400px;
    margin: 0 auto;
    
    .breadcrumb-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      text-decoration: none;
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
      transition: color var(--transition-fast);
      
      &:hover:not(.current) {
        color: var(--color-text-primary);
      }
      
      &.current {
        color: var(--color-primary);
        font-weight: var(--font-weight-medium);
      }
      
      .breadcrumb-separator {
        width: 16px;
        height: 16px;
        color: var(--color-text-tertiary);
      }
    }
  }
}

@keyframes slide-in-down {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>