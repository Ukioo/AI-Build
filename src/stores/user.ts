import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserProgress, UserPreferences } from '@/types'

export const useUserStore = defineStore('user', () => {
  // 状态
  const progress = ref<Record<string, UserProgress>>({})
  const bookmarks = ref<string[]>([])
  const preferences = ref<UserPreferences>({
    theme: 'light',
    fontSize: 'medium',
    animations: true,
    autoSave: true,
    showLineNumbers: true,
    wordWrap: true
  })
  const visitHistory = ref<Array<{ path: string; timestamp: Date; title: string }>>([])
  const readingTime = ref<Record<string, number>>({}) // 各页面的阅读时间（秒）
  
  // 学习统计
  const studyStats = ref({
    totalReadingTime: 0,
    completedGuides: 0,
    totalVisits: 0,
    favoriteCategories: [] as string[]
  })

  // 计算属性
  const totalProgress = computed(() => {
    const completed = Object.values(progress.value).filter(p => p.completed).length
    const total = Object.keys(progress.value).length
    return total > 0 ? Math.round((completed / total) * 100) : 0
  })

  const completedGuides = computed(() => 
    Object.values(progress.value).filter(p => p.completed)
  )

  const bookmarkedCount = computed(() => bookmarks.value.length)

  const recentHistory = computed(() => 
    [...visitHistory.value]
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10)
  )

  const totalReadingTimeFormatted = computed(() => {
    const total = studyStats.value.totalReadingTime
    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    }
    return `${minutes}分钟`
  })

  // 操作方法
  const updateProgress = (guideId: string, data: Partial<UserProgress>) => {
    const existing = progress.value[guideId] || {
      guideId,
      completed: false,
      lastVisited: new Date(),
      timeSpent: 0,
      bookmarked: false
    }

    progress.value[guideId] = {
      ...existing,
      ...data,
      lastVisited: new Date()
    }

    // 更新统计
    if (data.completed && !existing.completed) {
      studyStats.value.completedGuides++
    }

    saveToLocalStorage()
  }

  const markAsCompleted = (guideId: string) => {
    updateProgress(guideId, { completed: true })
  }

  const markAsIncomplete = (guideId: string) => {
    const existing = progress.value[guideId]
    if (existing && existing.completed) {
      studyStats.value.completedGuides--
    }
    updateProgress(guideId, { completed: false })
  }

  const addBookmark = (contentId: string) => {
    if (!bookmarks.value.includes(contentId)) {
      bookmarks.value.push(contentId)
      updateProgress(contentId, { bookmarked: true })
      saveToLocalStorage()
    }
  }

  const removeBookmark = (contentId: string) => {
    const index = bookmarks.value.indexOf(contentId)
    if (index > -1) {
      bookmarks.value.splice(index, 1)
      updateProgress(contentId, { bookmarked: false })
      saveToLocalStorage()
    }
  }

  const toggleBookmark = (contentId: string) => {
    if (isBookmarked(contentId)) {
      removeBookmark(contentId)
    } else {
      addBookmark(contentId)
    }
  }

  const isBookmarked = (contentId: string): boolean => {
    return bookmarks.value.includes(contentId)
  }

  const isCompleted = (guideId: string): boolean => {
    return progress.value[guideId]?.completed || false
  }

  const getProgress = (guideId: string): UserProgress | null => {
    return progress.value[guideId] || null
  }

  const addToHistory = (path: string, title: string) => {
    // 移除重复项
    visitHistory.value = visitHistory.value.filter(item => item.path !== path)
    
    // 添加到开头
    visitHistory.value.unshift({
      path,
      title,
      timestamp: new Date()
    })

    // 限制历史记录数量
    if (visitHistory.value.length > 50) {
      visitHistory.value = visitHistory.value.slice(0, 50)
    }

    studyStats.value.totalVisits++
    saveToLocalStorage()
  }

  const addReadingTime = (contentId: string, seconds: number) => {
    readingTime.value[contentId] = (readingTime.value[contentId] || 0) + seconds
    studyStats.value.totalReadingTime += seconds
    
    updateProgress(contentId, { 
      timeSpent: readingTime.value[contentId] 
    })
  }

  const updatePreferences = (newPreferences: Partial<UserPreferences>) => {
    preferences.value = { ...preferences.value, ...newPreferences }
    saveToLocalStorage()
  }

  const clearHistory = () => {
    visitHistory.value = []
    saveToLocalStorage()
  }

  const clearProgress = () => {
    progress.value = {}
    bookmarks.value = []
    readingTime.value = {}
    studyStats.value = {
      totalReadingTime: 0,
      completedGuides: 0,
      totalVisits: 0,
      favoriteCategories: []
    }
    saveToLocalStorage()
  }

  const exportData = () => {
    return {
      progress: progress.value,
      bookmarks: bookmarks.value,
      preferences: preferences.value,
      visitHistory: visitHistory.value,
      readingTime: readingTime.value,
      studyStats: studyStats.value,
      exportDate: new Date().toISOString()
    }
  }

  const importData = (data: any) => {
    try {
      if (data.progress) progress.value = data.progress
      if (data.bookmarks) bookmarks.value = data.bookmarks
      if (data.preferences) preferences.value = { ...preferences.value, ...data.preferences }
      if (data.visitHistory) {
        visitHistory.value = data.visitHistory.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }))
      }
      if (data.readingTime) readingTime.value = data.readingTime
      if (data.studyStats) studyStats.value = { ...studyStats.value, ...data.studyStats }
      
      saveToLocalStorage()
      return true
    } catch (error) {
      console.error('Failed to import user data:', error)
      return false
    }
  }

  const getProgressByCategory = (category: string) => {
    return Object.values(progress.value).filter(p => {
      // 这里需要根据实际的内容数据来判断分类
      // 临时实现，实际使用时需要与content store协作
      return true
    })
  }

  const getLearningStreak = (): number => {
    if (visitHistory.value.length === 0) return 0

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    let streak = 0
    let currentDate = new Date(today)

    while (true) {
      const hasVisitOnDate = visitHistory.value.some(visit => {
        const visitDate = new Date(visit.timestamp)
        visitDate.setHours(0, 0, 0, 0)
        return visitDate.getTime() === currentDate.getTime()
      })

      if (hasVisitOnDate) {
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    return streak
  }

  const getWeeklyStats = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    const weeklyVisits = visitHistory.value.filter(
      visit => visit.timestamp >= oneWeekAgo
    ).length

    const weeklyReadingTime = Object.entries(readingTime.value)
      .filter(([_, time]) => {
        // 简化实现，实际需要根据访问时间来计算
        return true
      })
      .reduce((total, [_, time]) => total + time, 0)

    return {
      visits: weeklyVisits,
      readingTime: weeklyReadingTime,
      streak: getLearningStreak()
    }
  }

  // 私有方法
  const saveToLocalStorage = () => {
    try {
      const data = {
        progress: progress.value,
        bookmarks: bookmarks.value,
        preferences: preferences.value,
        visitHistory: visitHistory.value,
        readingTime: readingTime.value,
        studyStats: studyStats.value
      }
      localStorage.setItem('vue3-guide-user', JSON.stringify(data))
    } catch (error) {
      console.warn('Failed to save user data to localStorage:', error)
    }
  }

  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('vue3-guide-user')
      if (saved) {
        const data = JSON.parse(saved)
        
        progress.value = data.progress || {}
        bookmarks.value = data.bookmarks || []
        preferences.value = { ...preferences.value, ...data.preferences }
        readingTime.value = data.readingTime || {}
        studyStats.value = { ...studyStats.value, ...data.studyStats }
        
        if (data.visitHistory) {
          visitHistory.value = data.visitHistory.map((item: any) => ({
            ...item,
            timestamp: new Date(item.timestamp)
          }))
        }
      }
    } catch (error) {
      console.warn('Failed to load user data from localStorage:', error)
    }
  }

  // 初始化
  const initialize = () => {
    loadFromLocalStorage()
  }

  return {
    // 状态
    progress,
    bookmarks,
    preferences,
    visitHistory,
    readingTime,
    studyStats,
    
    // 计算属性
    totalProgress,
    completedGuides,
    bookmarkedCount,
    recentHistory,
    totalReadingTimeFormatted,
    
    // 操作方法
    updateProgress,
    markAsCompleted,
    markAsIncomplete,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    isCompleted,
    getProgress,
    addToHistory,
    addReadingTime,
    updatePreferences,
    clearHistory,
    clearProgress,
    exportData,
    importData,
    getProgressByCategory,
    getLearningStreak,
    getWeeklyStats,
    initialize
  }
})