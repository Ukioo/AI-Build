// Store 统一导出入口
export { useThemeStore } from './theme'
export { useNavigationStore } from './navigation'
export { useContentStore } from './content'
export { useUserStore } from './user'

// Store 初始化工具
import { useThemeStore } from './theme'
import { useNavigationStore } from './navigation'
import { useContentStore } from './content'
import { useUserStore } from './user'

export const initializeStores = () => {
  const themeStore = useThemeStore()
  const navigationStore = useNavigationStore()
  const contentStore = useContentStore()
  const userStore = useUserStore()

  // 初始化各个store
  themeStore.loadFromLocalStorage()
  const cleanupTheme = themeStore.initSystemThemeListener()
  
  const cleanupNavigation = navigationStore.initialize()
  
  userStore.initialize()

  // 预加载内容
  contentStore.loadAllContent().catch(error => {
    console.error('Failed to load initial content:', error)
  })

  // 返回清理函数
  return () => {
    if (cleanupTheme) cleanupTheme()
    if (cleanupNavigation) cleanupNavigation()
  }
}