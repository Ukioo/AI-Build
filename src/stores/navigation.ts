import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { NavItem, SearchResult } from '@/types'

export const useNavigationStore = defineStore('navigation', () => {
  // 状态
  const currentRoute = ref('')
  const breadcrumbs = ref<NavItem[]>([])
  const sidebarOpen = ref(true)
  const searchQuery = ref('')
  const searchResults = ref<SearchResult[]>([])
  const isSearching = ref(false)
  const searchHistory = ref<string[]>([])
  
  // 导航菜单数据
  const navItems = ref<NavItem[]>([
    {
      id: 'home',
      title: '首页',
      path: '/',
      icon: 'home'
    },
    {
      id: 'guide',
      title: '使用指南',
      path: '/guide',
      icon: 'book',
      children: [
        {
          id: 'guide-basics',
          title: '基础教程',
          path: '/guide/basics',
          icon: 'play'
        },
        {
          id: 'guide-composition',
          title: 'Composition API',
          path: '/guide/composition',
          icon: 'puzzle'
        },
        {
          id: 'guide-components',
          title: '组件开发',
          path: '/guide/components',
          icon: 'component'
        },
        {
          id: 'guide-advanced',
          title: '高级特性',
          path: '/guide/advanced',
          icon: 'star'
        },
        {
          id: 'guide-best-practices',
          title: '最佳实践',
          path: '/guide/best-practices',
          icon: 'award'
        }
      ]
    },
    {
      id: 'examples',
      title: '示例展示',
      path: '/examples',
      icon: 'code',
      children: [
        {
          id: 'examples-components',
          title: '组件示例',
          path: '/examples/components',
          icon: 'grid'
        },
        {
          id: 'examples-composition',
          title: 'Composition API',
          path: '/examples/composition',
          icon: 'function'
        },
        {
          id: 'examples-router',
          title: '路由应用',
          path: '/examples/router',
          icon: 'route'
        },
        {
          id: 'examples-state',
          title: '状态管理',
          path: '/examples/state',
          icon: 'database'
        }
      ]
    },
    {
      id: 'api',
      title: 'API文档',
      path: '/api',
      icon: 'api',
      children: [
        {
          id: 'api-core',
          title: '核心API',
          path: '/api/core',
          icon: 'core'
        },
        {
          id: 'api-composition',
          title: 'Composition API',
          path: '/api/composition',
          icon: 'hook'
        },
        {
          id: 'api-directives',
          title: '指令',
          path: '/api/directives',
          icon: 'directive'
        },
        {
          id: 'api-built-ins',
          title: '内置组件',
          path: '/api/built-ins',
          icon: 'builtin'
        }
      ]
    },
    {
      id: 'ecosystem',
      title: '生态系统',
      path: '/ecosystem',
      icon: 'ecosystem',
      children: [
        {
          id: 'ecosystem-router',
          title: 'Vue Router',
          path: '/ecosystem/router',
          icon: 'router'
        },
        {
          id: 'ecosystem-pinia',
          title: 'Pinia',
          path: '/ecosystem/pinia',
          icon: 'store'
        },
        {
          id: 'ecosystem-vite',
          title: 'Vite',
          path: '/ecosystem/vite',
          icon: 'vite'
        },
        {
          id: 'ecosystem-tools',
          title: '开发工具',
          path: '/ecosystem/tools',
          icon: 'tools'
        }
      ]
    },
    {
      id: 'about',
      title: '关于',
      path: '/about',
      icon: 'info'
    }
  ])

  // 计算属性
  const flatNavItems = computed(() => {
    const flatten = (items: NavItem[]): NavItem[] => {
      return items.reduce((acc, item) => {
        acc.push(item)
        if (item.children) {
          acc.push(...flatten(item.children))
        }
        return acc
      }, [] as NavItem[])
    }
    return flatten(navItems.value)
  })

  const currentNavItem = computed(() => {
    return flatNavItems.value.find(item => item.path === currentRoute.value)
  })

  const hasSearchResults = computed(() => searchResults.value.length > 0)

  const isMobile = ref(false)

  // 操作方法
  const setCurrentRoute = (path: string) => {
    currentRoute.value = path
    updateBreadcrumbs()
    
    // 移动端自动收起侧边栏
    if (isMobile.value) {
      sidebarOpen.value = false
    }
  }

  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  const closeSidebar = () => {
    sidebarOpen.value = false
  }

  const openSidebar = () => {
    sidebarOpen.value = true
  }

  const updateBreadcrumbs = () => {
    const current = currentNavItem.value
    if (!current) {
      breadcrumbs.value = []
      return
    }

    const buildBreadcrumbs = (targetPath: string): NavItem[] => {
      const crumbs: NavItem[] = []
      
      const findPath = (items: NavItem[], path: string, parents: NavItem[] = []): NavItem[] | null => {
        for (const item of items) {
          const currentPath = [...parents, item]
          
          if (item.path === path) {
            return currentPath
          }
          
          if (item.children) {
            const found = findPath(item.children, path, currentPath)
            if (found) return found
          }
        }
        return null
      }
      
      const path = findPath(navItems.value, targetPath)
      return path || []
    }

    breadcrumbs.value = buildBreadcrumbs(current.path)
  }

  const setSearchQuery = (query: string) => {
    searchQuery.value = query
    
    if (query.trim()) {
      addToSearchHistory(query.trim())
    }
  }

  const setSearchResults = (results: SearchResult[]) => {
    searchResults.value = results
  }

  const setSearching = (searching: boolean) => {
    isSearching.value = searching
  }

  const clearSearch = () => {
    searchQuery.value = ''
    searchResults.value = []
    isSearching.value = false
  }

  const addToSearchHistory = (query: string) => {
    // 移除重复项
    searchHistory.value = searchHistory.value.filter(item => item !== query)
    // 添加到开头
    searchHistory.value.unshift(query)
    // 限制历史记录数量
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }
    saveSearchHistory()
  }

  const clearSearchHistory = () => {
    searchHistory.value = []
    saveSearchHistory()
  }

  const getNavItemById = (id: string): NavItem | undefined => {
    return flatNavItems.value.find(item => item.id === id)
  }

  const getNavItemByPath = (path: string): NavItem | undefined => {
    return flatNavItems.value.find(item => item.path === path)
  }

  const getParentNavItem = (childPath: string): NavItem | undefined => {
    for (const item of navItems.value) {
      if (item.children) {
        const found = item.children.find(child => child.path === childPath)
        if (found) return item
      }
    }
    return undefined
  }

  const isActiveRoute = (path: string): boolean => {
    return currentRoute.value === path || currentRoute.value.startsWith(path + '/')
  }

  const setMobileState = (mobile: boolean) => {
    isMobile.value = mobile
    
    // 移动端默认收起侧边栏
    if (mobile) {
      sidebarOpen.value = false
    } else {
      sidebarOpen.value = true
    }
  }

  // 私有方法
  const saveSearchHistory = () => {
    try {
      localStorage.setItem('vue3-guide-search-history', JSON.stringify(searchHistory.value))
    } catch (error) {
      console.warn('Failed to save search history:', error)
    }
  }

  const loadSearchHistory = () => {
    try {
      const saved = localStorage.getItem('vue3-guide-search-history')
      if (saved) {
        searchHistory.value = JSON.parse(saved)
      }
    } catch (error) {
      console.warn('Failed to load search history:', error)
    }
  }

  // 初始化
  const initialize = () => {
    loadSearchHistory()
    
    // 监听窗口大小变化
    const handleResize = () => {
      setMobileState(window.innerWidth < 768)
    }
    
    handleResize()
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }

  return {
    // 状态
    currentRoute,
    breadcrumbs,
    sidebarOpen,
    searchQuery,
    searchResults,
    isSearching,
    searchHistory,
    navItems,
    isMobile,
    
    // 计算属性
    flatNavItems,
    currentNavItem,
    hasSearchResults,
    
    // 操作方法
    setCurrentRoute,
    toggleSidebar,
    closeSidebar,
    openSidebar,
    updateBreadcrumbs,
    setSearchQuery,
    setSearchResults,
    setSearching,
    clearSearch,
    addToSearchHistory,
    clearSearchHistory,
    getNavItemById,
    getNavItemByPath,
    getParentNavItem,
    isActiveRoute,
    setMobileState,
    initialize
  }
})