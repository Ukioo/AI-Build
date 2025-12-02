import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Guide, CodeExample, ApiDoc, LoadingState } from '@/types'

export const useContentStore = defineStore('content', () => {
  // 状态
  const guides = ref<Guide[]>([])
  const examples = ref<CodeExample[]>([])
  const apiDocs = ref<ApiDoc[]>([])
  const loadingState = ref<LoadingState>('idle')
  const error = ref<string | null>(null)
  
  // 缓存相关
  const cache = ref(new Map<string, unknown>())
  const lastFetch = ref(new Map<string, number>())
  const cacheExpiry = 5 * 60 * 1000 // 5分钟过期时间

  // 计算属性
  const allContent = computed(() => [...guides.value, ...examples.value, ...apiDocs.value])
  
  const guidesByCategory = computed(() => {
    const categories = guides.value.reduce((acc, guide) => {
      if (!acc[guide.category]) {
        acc[guide.category] = []
      }
      acc[guide.category].push(guide)
      return acc
    }, {} as Record<string, Guide[]>)
    
    // 按order排序
    Object.keys(categories).forEach(category => {
      categories[category].sort((a, b) => a.order - b.order)
    })
    
    return categories
  })

  const examplesByCategory = computed(() => {
    const categories = examples.value.reduce((acc, example) => {
      if (!acc[example.category]) {
        acc[example.category] = []
      }
      acc[example.category].push(example)
      return acc
    }, {} as Record<string, CodeExample[]>)
    
    return categories
  })

  const apiDocsByCategory = computed(() => {
    const categories = apiDocs.value.reduce((acc, doc) => {
      if (!acc[doc.category]) {
        acc[doc.category] = []
      }
      acc[doc.category].push(doc)
      return acc
    }, {} as Record<string, ApiDoc[]>)
    
    return categories
  })

  const featuredGuides = computed(() => 
    guides.value
      .filter(guide => guide.tags.includes('featured'))
      .slice(0, 6)
  )

  const latestGuides = computed(() => 
    [...guides.value]
      .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
      .slice(0, 5)
  )

  const popularExamples = computed(() => 
    examples.value
      .filter(example => example.tags.includes('popular'))
      .slice(0, 8)
  )

  const isLoading = computed(() => loadingState.value === 'loading')

  // 操作方法
  const setLoadingState = (state: LoadingState) => {
    loadingState.value = state
  }

  const setError = (errorMessage: string | null) => {
    error.value = errorMessage
  }

  const setGuides = (newGuides: Guide[]) => {
    guides.value = newGuides
    cacheData('guides', newGuides)
  }

  const setExamples = (newExamples: CodeExample[]) => {
    examples.value = newExamples
    cacheData('examples', newExamples)
  }

  const setApiDocs = (newApiDocs: ApiDoc[]) => {
    apiDocs.value = newApiDocs
    cacheData('apiDocs', newApiDocs)
  }

  const getGuideById = (id: string): Guide | undefined => {
    return guides.value.find(guide => guide.id === id)
  }

  const getExampleById = (id: string): CodeExample | undefined => {
    return examples.value.find(example => example.id === id)
  }

  const getApiDocById = (id: string): ApiDoc | undefined => {
    return apiDocs.value.find(doc => doc.id === id)
  }

  const searchContent = (query: string, type?: 'guide' | 'example' | 'api') => {
    const normalizedQuery = query.toLowerCase().trim()
    if (!normalizedQuery) return []

    const searchInText = (text: string) => 
      text.toLowerCase().includes(normalizedQuery)

    const searchResults = []

    // 搜索指南
    if (!type || type === 'guide') {
      const matchedGuides = guides.value.filter(guide => 
        searchInText(guide.title) ||
        searchInText(guide.description) ||
        searchInText(guide.content) ||
        guide.tags.some(tag => searchInText(tag))
      )
      searchResults.push(...matchedGuides.map(guide => ({
        id: guide.id,
        title: guide.title,
        description: guide.description,
        type: 'guide' as const,
        path: `/guide/${guide.id}`,
        matches: [],
        score: calculateRelevanceScore(guide, normalizedQuery)
      })))
    }

    // 搜索示例
    if (!type || type === 'example') {
      const matchedExamples = examples.value.filter(example => 
        searchInText(example.title) ||
        searchInText(example.description) ||
        searchInText(example.template) ||
        searchInText(example.script) ||
        example.tags.some(tag => searchInText(tag))
      )
      searchResults.push(...matchedExamples.map(example => ({
        id: example.id,
        title: example.title,
        description: example.description,
        type: 'example' as const,
        path: `/examples/${example.id}`,
        matches: [],
        score: calculateRelevanceScore(example, normalizedQuery)
      })))
    }

    // 搜索API文档
    if (!type || type === 'api') {
      const matchedApiDocs = apiDocs.value.filter(doc => 
        searchInText(doc.name) ||
        searchInText(doc.description) ||
        searchInText(doc.signature)
      )
      searchResults.push(...matchedApiDocs.map(doc => ({
        id: doc.id,
        title: doc.name,
        description: doc.description,
        type: 'api' as const,
        path: `/api/${doc.id}`,
        matches: [],
        score: calculateRelevanceScore(doc, normalizedQuery)
      })))
    }

    // 按相关性评分排序
    return searchResults.sort((a, b) => b.score - a.score)
  }

  const getRelatedContent = (contentId: string, type: 'guide' | 'example' | 'api', limit = 5) => {
    let targetContent: Guide | CodeExample | ApiDoc | undefined
    let sourceArray: (Guide | CodeExample | ApiDoc)[]

    switch (type) {
      case 'guide':
        targetContent = getGuideById(contentId)
        sourceArray = guides.value
        break
      case 'example':
        targetContent = getExampleById(contentId)
        sourceArray = examples.value
        break
      case 'api':
        targetContent = getApiDocById(contentId)
        sourceArray = apiDocs.value
        break
    }

    if (!targetContent) return []

    // 基于标签和分类计算相关性
    const related = sourceArray
      .filter(item => item.id !== contentId)
      .map(item => {
        let score = 0
        
        // 相同分类得分
        if ('category' in item && 'category' in targetContent && item.category === targetContent.category) {
          score += 3
        }
        
        // 共同标签得分
        if ('tags' in item && 'tags' in targetContent) {
          const commonTags = item.tags.filter(tag => targetContent.tags.includes(tag))
          score += commonTags.length * 2
        }
        
        return { item, score }
      })
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(result => result.item)

    return related
  }

  // 缓存相关方法
  const cacheData = (key: string, data: unknown) => {
    cache.value.set(key, data)
    lastFetch.value.set(key, Date.now())
  }

  const getCachedData = <T>(key: string): T | null => {
    const lastFetchTime = lastFetch.value.get(key)
    if (!lastFetchTime || Date.now() - lastFetchTime > cacheExpiry) {
      cache.value.delete(key)
      lastFetch.value.delete(key)
      return null
    }
    return cache.value.get(key) as T || null
  }

  const clearCache = () => {
    cache.value.clear()
    lastFetch.value.clear()
  }

  // 数据加载方法
  const loadGuides = async () => {
    // 检查缓存
    const cached = getCachedData<Guide[]>('guides')
    if (cached) {
      guides.value = cached
      return
    }

    setLoadingState('loading')
    setError(null)

    try {
      // 加载真实数据
      const response = await fetch('/docs/content/guides.json')
      const data = await response.json()
      
      const loadedGuides: Guide[] = data.map((item: any) => ({
        ...item,
        lastUpdated: new Date(item.lastUpdated)
      }))

      setGuides(loadedGuides)
      setLoadingState('success')
    } catch (error) {
      setError('加载指南内容失败')
      setLoadingState('error')
      console.error('Failed to load guides:', error)
    }
  }

  const loadExamples = async () => {
    const cached = getCachedData<CodeExample[]>('examples')
    if (cached) {
      examples.value = cached
      return
    }

    setLoadingState('loading')
    setError(null)

    try {
      const response = await fetch('/docs/examples/examples.json')
      const data = await response.json()
      
      const loadedExamples: CodeExample[] = data.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt)
      }))

      setExamples(loadedExamples)
      setLoadingState('success')
    } catch (error) {
      setError('加载示例失败')
      setLoadingState('error')
      console.error('Failed to load examples:', error)
    }
  }

  const loadApiDocs = async () => {
    const cached = getCachedData<ApiDoc[]>('apiDocs')
    if (cached) {
      apiDocs.value = cached
      return
    }

    setLoadingState('loading')
    setError(null)

    try {
      const response = await fetch('/docs/api/api-docs.json')
      const data = await response.json()

      setApiDocs(data)
      setLoadingState('success')
    } catch (error) {
      setError('加载API文档失败')
      setLoadingState('error')
      console.error('Failed to load API docs:', error)
    }
  }

  const loadAllContent = async () => {
    await Promise.all([
      loadGuides(),
      loadExamples(),
      loadApiDocs()
    ])
  }

  // 辅助函数
  const calculateRelevanceScore = (content: any, query: string): number => {
    let score = 0
    const queryLower = query.toLowerCase()

    // 标题匹配得分最高
    if (content.title && content.title.toLowerCase().includes(queryLower)) {
      score += 10
    }

    // 描述匹配
    if (content.description && content.description.toLowerCase().includes(queryLower)) {
      score += 5
    }

    // 标签匹配
    if (content.tags) {
      content.tags.forEach((tag: string) => {
        if (tag.toLowerCase().includes(queryLower)) {
          score += 3
        }
      })
    }

    // 内容匹配
    if (content.content && content.content.toLowerCase().includes(queryLower)) {
      score += 2
    }

    return score
  }

  return {
    // 状态
    guides,
    examples,
    apiDocs,
    loadingState,
    error,
    
    // 计算属性
    allContent,
    guidesByCategory,
    examplesByCategory,
    apiDocsByCategory,
    featuredGuides,
    latestGuides,
    popularExamples,
    isLoading,
    
    // 操作方法
    setLoadingState,
    setError,
    setGuides,
    setExamples,
    setApiDocs,
    getGuideById,
    getExampleById,
    getApiDocById,
    searchContent,
    getRelatedContent,
    clearCache,
    loadGuides,
    loadExamples,
    loadApiDocs,
    loadAllContent
  }
})