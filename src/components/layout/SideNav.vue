<template>
  <aside class="side-nav" :class="{ 'collapsed': !sidebarOpen }">
    <div class="nav-content">
      <!-- 移动端搜索框 -->
      <div class="mobile-search" v-if="isMobile">
        <SearchBox 
          placeholder="搜索..."
          :autofocus="false"
        />
      </div>
      
      <!-- 导航菜单 -->
      <nav class="nav-menu">
        <ul class="nav-list">
          <li 
            v-for="item in navItems" 
            :key="item.id"
            class="nav-item"
          >
            <!-- 父级菜单项 -->
            <div class="nav-item-content">
              <router-link 
                :to="item.path"
                class="nav-link"
                :class="{ 
                  active: isActiveRoute(item.path),
                  'has-children': item.children && item.children.length > 0
                }"
                @click="handleNavClick(item)"
              >
                <span class="nav-icon">
                  <component :is="getIconComponent(item.icon)" />
                </span>
                <span class="nav-text">{{ item.title }}</span>
                <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
              </router-link>
              
              <!-- 展开/折叠按钮 -->
              <button 
                v-if="item.children && item.children.length > 0"
                class="nav-expand"
                @click="toggleSubMenu(item.id)"
                :aria-label="`${expandedItems.has(item.id) ? '折叠' : '展开'} ${item.title}`"
              >
                <svg 
                  viewBox="0 0 24 24" 
                  fill="currentColor"
                  :class="{ expanded: expandedItems.has(item.id) }"
                >
                  <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
                </svg>
              </button>
            </div>
            
            <!-- 子菜单 -->
            <Transition name="submenu">
              <ul 
                v-if="item.children && expandedItems.has(item.id)"
                class="sub-menu"
              >
                <li 
                  v-for="child in item.children" 
                  :key="child.id"
                  class="sub-item"
                >
                  <router-link 
                    :to="child.path"
                    class="sub-link"
                    :class="{ active: isActiveRoute(child.path) }"
                    @click="handleSubNavClick(child)"
                  >
                    <span class="sub-icon">
                      <component :is="getIconComponent(child.icon)" />
                    </span>
                    <span class="sub-text">{{ child.title }}</span>
                    <span v-if="child.badge" class="sub-badge">{{ child.badge }}</span>
                  </router-link>
                </li>
              </ul>
            </Transition>
          </li>
        </ul>
      </nav>
      
      <!-- 学习进度展示 -->
      <div class="progress-section" v-if="totalProgress > 0">
        <h3 class="progress-title">学习进度</h3>
        <div class="progress-stats">
          <div class="stat-item">
            <div class="stat-value">{{ totalProgress }}%</div>
            <div class="stat-label">完成度</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ completedGuides.length }}</div>
            <div class="stat-label">已完成</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ bookmarkedCount }}</div>
            <div class="stat-label">收藏</div>
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${totalProgress}%` }"
          />
        </div>
      </div>
      
      <!-- 快速链接 -->
      <div class="quick-links">
        <h3 class="quick-links-title">快速链接</h3>
        <div class="links-grid">
          <a 
            href="https://cn.vuejs.org/" 
            target="_blank" 
            rel="noopener"
            class="quick-link"
          >
            <span class="link-icon">📚</span>
            <span class="link-text">官方文档</span>
          </a>
          <a 
            href="https://github.com/vuejs/vue" 
            target="_blank" 
            rel="noopener"
            class="quick-link"
          >
            <span class="link-icon">🔧</span>
            <span class="link-text">GitHub</span>
          </a>
          <a 
            href="https://discord.gg/vue" 
            target="_blank" 
            rel="noopener"
            class="quick-link"
          >
            <span class="link-icon">💬</span>
            <span class="link-text">社区</span>
          </a>
          <router-link to="/about" class="quick-link">
            <span class="link-icon">ℹ️</span>
            <span class="link-text">关于</span>
          </router-link>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useNavigationStore } from '@/stores/navigation'
import { useUserStore } from '@/stores/user'
import SearchBox from '@/components/functional/SearchBox.vue'

// Icons components (简化实现)
const HomeIcon = () => '🏠'
const BookIcon = () => '📖'
const CodeIcon = () => '💻'
const ApiIcon = () => '🔧'
const EcosystemIcon = () => '🌐'
const InfoIcon = () => 'ℹ️'
const PlayIcon = () => '▶️'
const PuzzleIcon = () => '🧩'
const ComponentIcon = () => '🧩'
const StarIcon = () => '⭐'
const AwardIcon = () => '🏆'

const navigationStore = useNavigationStore()
const userStore = useUserStore()
const route = useRoute()

// 响应式状态
const expandedItems = ref(new Set<string>())

// 计算属性
const sidebarOpen = computed(() => navigationStore.sidebarOpen)
const isMobile = computed(() => navigationStore.isMobile)
const navItems = computed(() => navigationStore.navItems)
const totalProgress = computed(() => userStore.totalProgress)
const completedGuides = computed(() => userStore.completedGuides)
const bookmarkedCount = computed(() => userStore.bookmarkedCount)

// 方法
const isActiveRoute = (path: string): boolean => {
  return navigationStore.isActiveRoute(path)
}

const getIconComponent = (iconName?: string) => {
  const iconMap: Record<string, any> = {
    home: HomeIcon,
    book: BookIcon,
    code: CodeIcon,
    api: ApiIcon,
    ecosystem: EcosystemIcon,
    info: InfoIcon,
    play: PlayIcon,
    puzzle: PuzzleIcon,
    component: ComponentIcon,
    star: StarIcon,
    award: AwardIcon
  }
  return iconMap[iconName || 'info'] || InfoIcon
}

const toggleSubMenu = (itemId: string) => {
  if (expandedItems.value.has(itemId)) {
    expandedItems.value.delete(itemId)
  } else {
    expandedItems.value.add(itemId)
  }
}

const handleNavClick = (item: any) => {
  // 如果是移动端，点击后关闭侧边栏
  if (isMobile.value && !item.children) {
    navigationStore.closeSidebar()
  }
}

const handleSubNavClick = (child: any) => {
  // 移动端点击子菜单后关闭侧边栏
  if (isMobile.value) {
    navigationStore.closeSidebar()
  }
}

// 自动展开当前活跃路由的父菜单
const autoExpandActiveMenu = () => {
  const currentPath = route.path
  navItems.value.forEach(item => {
    if (item.children) {
      const hasActiveChild = item.children.some(child => 
        navigationStore.isActiveRoute(child.path)
      )
      if (hasActiveChild) {
        expandedItems.value.add(item.id)
      }
    }
  })
}

// 监听路由变化
watch(() => route.path, () => {
  autoExpandActiveMenu()
}, { immediate: true })

onMounted(() => {
  autoExpandActiveMenu()
})
</script>

<style lang="scss" scoped>
.side-nav {
  background: var(--color-bg-elevated);
  border-right: 1px solid var(--color-border-primary);
  overflow-y: auto;
  height: 100%;
  
  .nav-content {
    padding: var(--spacing-lg) 0;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}

.mobile-search {
  padding: 0 var(--spacing-lg) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border-primary);
  margin-bottom: var(--spacing-lg);
}

.nav-menu {
  flex: 1;
  
  .nav-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .nav-item {
    margin-bottom: var(--spacing-xs);
    
    .nav-item-content {
      display: flex;
      align-items: center;
      
      .nav-link {
        flex: 1;
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        padding: var(--spacing-sm) var(--spacing-lg);
        text-decoration: none;
        color: var(--color-text-secondary);
        font-weight: var(--font-weight-medium);
        transition: all var(--transition-fast);
        position: relative;
        
        &:hover {
          background: var(--color-bg-secondary);
          color: var(--color-text-primary);
        }
        
        &.active {
          background: var(--color-primary-light);
          color: var(--color-primary);
          
          &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 3px;
            background: var(--color-primary);
          }
        }
        
        .nav-icon {
          font-size: var(--font-size-lg);
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .nav-text {
          flex: 1;
          font-size: var(--font-size-sm);
        }
        
        .nav-badge {
          background: var(--color-accent);
          color: white;
          font-size: var(--font-size-xs);
          padding: 2px 6px;
          border-radius: var(--radius-full);
          font-weight: var(--font-weight-medium);
        }
      }
      
      .nav-expand {
        width: 32px;
        height: 32px;
        border: none;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: var(--color-text-tertiary);
        transition: all var(--transition-fast);
        border-radius: var(--radius-sm);
        margin-right: var(--spacing-sm);
        
        &:hover {
          background: var(--color-bg-secondary);
          color: var(--color-text-primary);
        }
        
        svg {
          width: 16px;
          height: 16px;
          transition: transform var(--transition-normal);
          
          &.expanded {
            transform: rotate(90deg);
          }
        }
      }
    }
    
    .sub-menu {
      list-style: none;
      padding: 0;
      margin: 0;
      background: var(--color-bg-secondary);
      
      .sub-item {
        .sub-link {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-xs) var(--spacing-lg) var(--spacing-xs) calc(var(--spacing-lg) + 32px);
          text-decoration: none;
          color: var(--color-text-tertiary);
          font-size: var(--font-size-sm);
          transition: all var(--transition-fast);
          position: relative;
          
          &:hover {
            background: var(--color-bg-tertiary);
            color: var(--color-text-primary);
          }
          
          &.active {
            background: var(--color-primary-light);
            color: var(--color-primary);
            
            &::before {
              content: '';
              position: absolute;
              left: var(--spacing-lg);
              top: 50%;
              transform: translateY(-50%);
              width: 6px;
              height: 6px;
              background: var(--color-primary);
              border-radius: 50%;
            }
          }
          
          .sub-icon {
            font-size: var(--font-size-base);
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .sub-text {
            flex: 1;
          }
          
          .sub-badge {
            background: var(--color-secondary);
            color: white;
            font-size: var(--font-size-xs);
            padding: 1px 4px;
            border-radius: var(--radius-sm);
          }
        }
      }
    }
  }
}

.progress-section {
  padding: var(--spacing-lg);
  border-top: 1px solid var(--color-border-primary);
  margin-top: auto;
  
  .progress-title {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-md);
  }
  
  .progress-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    
    .stat-item {
      text-align: center;
      
      .stat-value {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-bold);
        color: var(--color-primary);
      }
      
      .stat-label {
        font-size: var(--font-size-xs);
        color: var(--color-text-tertiary);
      }
    }
  }
  
  .progress-bar {
    height: 4px;
    background: var(--color-bg-tertiary);
    border-radius: var(--radius-full);
    overflow: hidden;
    
    .progress-fill {
      height: 100%;
      background: var(--color-primary-gradient);
      transition: width var(--transition-slow);
    }
  }
}

.quick-links {
  padding: var(--spacing-lg);
  border-top: 1px solid var(--color-border-primary);
  
  .quick-links-title {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-md);
  }
  
  .links-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-sm);
    
    .quick-link {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-xs);
      padding: var(--spacing-sm);
      text-decoration: none;
      color: var(--color-text-secondary);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
      text-align: center;
      
      &:hover {
        background: var(--color-bg-secondary);
        color: var(--color-text-primary);
        transform: translateY(-1px);
      }
      
      .link-icon {
        font-size: var(--font-size-lg);
      }
      
      .link-text {
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-medium);
      }
    }
  }
}

// 子菜单动画
.submenu-enter-active,
.submenu-leave-active {
  transition: all var(--transition-normal);
  overflow: hidden;
}

.submenu-enter-from,
.submenu-leave-to {
  opacity: 0;
  max-height: 0;
}

.submenu-enter-to,
.submenu-leave-from {
  opacity: 1;
  max-height: 300px;
}

// 响应式适配
@media (max-width: 768px) {
  .side-nav {
    .nav-content {
      padding-top: var(--spacing-md);
    }
  }
  
  .progress-section,
  .quick-links {
    padding: var(--spacing-md);
  }
}
</style>