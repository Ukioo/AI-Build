import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Theme, UserPreferences } from '@/types'

export const useThemeStore = defineStore('theme', () => {
  // 状态
  const currentTheme = ref<Theme>('light')
  const customColors = ref<Record<string, string>>({})
  const animations = ref(true)
  const preferences = ref<UserPreferences>({
    theme: 'light',
    fontSize: 'medium',
    animations: true,
    autoSave: true,
    showLineNumbers: true,
    wordWrap: true
  })

  // 计算属性
  const isDark = computed(() => currentTheme.value === 'dark')
  const themeClass = computed(() => `theme-${currentTheme.value}`)

  // 操作方法
  const toggleTheme = () => {
    currentTheme.value = currentTheme.value === 'light' ? 'dark' : 'light'
    preferences.value.theme = currentTheme.value
    saveToLocalStorage()
    applyTheme()
  }

  const setTheme = (theme: Theme) => {
    currentTheme.value = theme
    preferences.value.theme = theme
    saveToLocalStorage()
    applyTheme()
  }

  const setCustomColor = (key: string, color: string) => {
    customColors.value[key] = color
    saveToLocalStorage()
    applyCustomColors()
  }

  const toggleAnimations = () => {
    animations.value = !animations.value
    preferences.value.animations = animations.value
    saveToLocalStorage()
    applyAnimations()
  }

  const updatePreferences = (newPreferences: Partial<UserPreferences>) => {
    preferences.value = { ...preferences.value, ...newPreferences }
    
    // 同步相关状态
    if (newPreferences.theme) {
      currentTheme.value = newPreferences.theme
    }
    if (newPreferences.animations !== undefined) {
      animations.value = newPreferences.animations
    }
    
    saveToLocalStorage()
    applyPreferences()
  }

  // 私有方法
  const applyTheme = () => {
    const html = document.documentElement
    html.className = html.className.replace(/theme-\w+/g, '')
    html.classList.add(themeClass.value)
  }

  const applyCustomColors = () => {
    const root = document.documentElement
    Object.entries(customColors.value).forEach(([key, value]) => {
      root.style.setProperty(`--color-custom-${key}`, value)
    })
  }

  const applyAnimations = () => {
    const root = document.documentElement
    root.style.setProperty('--animation-duration', animations.value ? '0.3s' : '0s')
  }

  const applyFontSize = () => {
    const root = document.documentElement
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px'
    }
    root.style.setProperty('--font-size-base', fontSizeMap[preferences.value.fontSize])
  }

  const applyPreferences = () => {
    applyTheme()
    applyCustomColors()
    applyAnimations()
    applyFontSize()
  }

  const saveToLocalStorage = () => {
    try {
      const data = {
        currentTheme: currentTheme.value,
        customColors: customColors.value,
        animations: animations.value,
        preferences: preferences.value
      }
      localStorage.setItem('vue3-guide-theme', JSON.stringify(data))
    } catch (error) {
      console.warn('Failed to save theme settings to localStorage:', error)
    }
  }

  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('vue3-guide-theme')
      if (saved) {
        const data = JSON.parse(saved)
        currentTheme.value = data.currentTheme || 'light'
        customColors.value = data.customColors || {}
        animations.value = data.animations !== undefined ? data.animations : true
        preferences.value = {
          ...preferences.value,
          ...data.preferences
        }
        applyPreferences()
      } else {
        // 检测系统偏好
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        if (prefersDark) {
          setTheme('dark')
        }
      }
    } catch (error) {
      console.warn('Failed to load theme settings from localStorage:', error)
    }
  }

  const resetToDefaults = () => {
    currentTheme.value = 'light'
    customColors.value = {}
    animations.value = true
    preferences.value = {
      theme: 'light',
      fontSize: 'medium',
      animations: true,
      autoSave: true,
      showLineNumbers: true,
      wordWrap: true
    }
    saveToLocalStorage()
    applyPreferences()
  }

  // 监听系统主题变化
  const initSystemThemeListener = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('vue3-guide-theme')) {
        setTheme(e.matches ? 'dark' : 'light')
      }
    }
    mediaQuery.addEventListener('change', handleChange)
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }

  return {
    // 状态
    currentTheme,
    customColors,
    animations,
    preferences,
    
    // 计算属性
    isDark,
    themeClass,
    
    // 操作方法
    toggleTheme,
    setTheme,
    setCustomColor,
    toggleAnimations,
    updatePreferences,
    resetToDefaults,
    loadFromLocalStorage,
    initSystemThemeListener
  }
})