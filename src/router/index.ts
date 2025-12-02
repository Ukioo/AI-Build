import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useNavigationStore } from '@/stores/navigation'
import { useUserStore } from '@/stores/user'

// 懒加载页面组件
const HomePage = () => import('@/views/HomePage.vue')
const GuidePage = () => import('@/views/GuidePage.vue')
const GuideDetailPage = () => import('@/views/GuideDetailPage.vue')
const ExamplesPage = () => import('@/views/ExamplesPage.vue')
const ExampleDetailPage = () => import('@/views/ExampleDetailPage.vue')
const ApiPage = () => import('@/views/ApiPage.vue')
const ApiDetailPage = () => import('@/views/ApiDetailPage.vue')
const EcosystemPage = () => import('@/views/EcosystemPage.vue')
const AboutPage = () => import('@/views/AboutPage.vue')
const NotFoundPage = () => import('@/views/NotFoundPage.vue')

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: HomePage,
    meta: {
      title: '首页',
      description: 'Vue3使用指南 - 现代化Vue3学习平台',
      icon: 'home'
    }
  },
  {
    path: '/guide',
    name: 'Guide',
    component: GuidePage,
    meta: {
      title: '使用指南',
      description: '全面的Vue3使用指南和教程',
      icon: 'book'
    }
  },
  {
    path: '/guide/:category',
    name: 'GuideCategory',
    component: GuidePage,
    meta: {
      title: '指南分类',
      description: 'Vue3指南分类页面',
      icon: 'book'
    }
  },
  {
    path: '/guide/:category/:id',
    name: 'GuideDetail',
    component: GuideDetailPage,
    meta: {
      title: '指南详情',
      description: 'Vue3指南详细内容',
      icon: 'book'
    }
  },
  {
    path: '/examples',
    name: 'Examples',
    component: ExamplesPage,
    meta: {
      title: '示例展示',
      description: 'Vue3代码示例和实战案例',
      icon: 'code'
    }
  },
  {
    path: '/examples/:category',
    name: 'ExampleCategory',
    component: ExamplesPage,
    meta: {
      title: '示例分类',
      description: 'Vue3示例分类页面',
      icon: 'code'
    }
  },
  {
    path: '/examples/:category/:id',
    name: 'ExampleDetail',
    component: ExampleDetailPage,
    meta: {
      title: '示例详情',
      description: 'Vue3示例详细内容',
      icon: 'code'
    }
  },
  {
    path: '/api',
    name: 'Api',
    component: ApiPage,
    meta: {
      title: 'API文档',
      description: 'Vue3 API完整参考文档',
      icon: 'api'
    }
  },
  {
    path: '/api/:category',
    name: 'ApiCategory',
    component: ApiPage,
    meta: {
      title: 'API分类',
      description: 'Vue3 API分类页面',
      icon: 'api'
    }
  },
  {
    path: '/api/:category/:id',
    name: 'ApiDetail',
    component: ApiDetailPage,
    meta: {
      title: 'API详情',
      description: 'Vue3 API详细文档',
      icon: 'api'
    }
  },
  {
    path: '/ecosystem',
    name: 'Ecosystem',
    component: EcosystemPage,
    meta: {
      title: '生态系统',
      description: 'Vue3生态系统和相关工具',
      icon: 'ecosystem'
    }
  },
  {
    path: '/ecosystem/:tool',
    name: 'EcosystemTool',
    component: EcosystemPage,
    meta: {
      title: '生态工具',
      description: 'Vue3生态系统工具详情',
      icon: 'ecosystem'
    }
  },
  {
    path: '/about',
    name: 'About',
    component: AboutPage,
    meta: {
      title: '关于',
      description: '关于Vue3使用指南网站',
      icon: 'info'
    }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/SearchPage.vue'),
    meta: {
      title: '搜索结果',
      description: '搜索Vue3相关内容',
      icon: 'search'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundPage,
    meta: {
      title: '页面未找到',
      description: '抱歉，您访问的页面不存在',
      hideFromNav: true
    }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // 如果有保存的位置（如浏览器前进/后退），恢复到该位置
    if (savedPosition) {
      return savedPosition
    }
    
    // 如果有锚点，滚动到锚点位置
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth'
      }
    }
    
    // 默认滚动到顶部
    return { top: 0, behavior: 'smooth' }
  }
})

// 全局前置守卫
router.beforeEach(async (to, from, next) => {
  const navigationStore = useNavigationStore()
  const userStore = useUserStore()
  
  try {
    // 更新当前路由
    navigationStore.setCurrentRoute(to.path)
    
    // 记录访问历史
    if (to.meta.title) {
      userStore.addToHistory(to.path, to.meta.title as string)
    }
    
    // 更新页面标题
    const title = to.meta.title as string
    const baseTitle = 'Vue3使用指南'
    document.title = title ? `${title} - ${baseTitle}` : baseTitle
    
    // 更新页面描述
    const description = to.meta.description as string
    if (description) {
      const metaDescription = document.querySelector('meta[name="description"]')
      if (metaDescription) {
        metaDescription.setAttribute('content', description)
      }
    }
    
    next()
  } catch (error) {
    console.error('Router navigation error:', error)
    next()
  }
})

// 全局后置钩子
router.afterEach((to, from) => {
  const userStore = useUserStore()
  
  // 记录页面停留时间
  if (from.path && from.path !== to.path) {
    const timeSpent = Date.now() - (router as any)._enterTime
    if (timeSpent > 1000) { // 超过1秒才记录
      userStore.addReadingTime(from.path, Math.floor(timeSpent / 1000))
    }
  }
  
  // 记录当前页面进入时间
  ;(router as any)._enterTime = Date.now()
})

// 路由错误处理
router.onError((error) => {
  console.error('Router error:', error)
  
  // 可以在这里添加错误上报逻辑
  if (import.meta.env.PROD) {
    // 生产环境错误上报
    console.error('Production router error:', error)
  }
})

export default router

// 路由工具函数
export const routeHelpers = {
  // 判断是否为当前路由
  isActive: (path: string, currentPath: string): boolean => {
    return currentPath === path || currentPath.startsWith(path + '/')
  },
  
  // 获取面包屑路径
  getBreadcrumbs: (path: string): Array<{ name: string; path: string }> => {
    const segments = path.split('/').filter(Boolean)
    const breadcrumbs = [{ name: '首页', path: '/' }]
    
    let currentPath = ''
    segments.forEach(segment => {
      currentPath += `/${segment}`
      const route = router.resolve(currentPath).matched[0]
      if (route && route.meta?.title) {
        breadcrumbs.push({
          name: route.meta.title as string,
          path: currentPath
        })
      }
    })
    
    return breadcrumbs
  },
  
  // 生成路由路径
  generatePath: (name: string, params?: Record<string, string>): string => {
    try {
      return router.resolve({ name, params }).path
    } catch (error) {
      console.error('Failed to generate path:', error)
      return '/'
    }
  },
  
  // 安全导航
  safeNavigate: (to: string | { name: string; params?: Record<string, string> }) => {
    try {
      router.push(to)
    } catch (error) {
      console.error('Navigation failed:', error)
      router.push('/')
    }
  }
}