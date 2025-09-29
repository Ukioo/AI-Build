import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '@/stores/theme'

describe('ThemeStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should have default theme as light', () => {
    const themeStore = useThemeStore()
    expect(themeStore.currentTheme).toBe('light')
    expect(themeStore.isDark).toBe(false)
  })

  it('should toggle theme correctly', () => {
    const themeStore = useThemeStore()
    
    expect(themeStore.currentTheme).toBe('light')
    
    themeStore.toggleTheme()
    expect(themeStore.currentTheme).toBe('dark')
    expect(themeStore.isDark).toBe(true)
    
    themeStore.toggleTheme()
    expect(themeStore.currentTheme).toBe('light')
    expect(themeStore.isDark).toBe(false)
  })

  it('should set theme correctly', () => {
    const themeStore = useThemeStore()
    
    themeStore.setTheme('dark')
    expect(themeStore.currentTheme).toBe('dark')
    expect(themeStore.isDark).toBe(true)
    
    themeStore.setTheme('light')
    expect(themeStore.currentTheme).toBe('light')
    expect(themeStore.isDark).toBe(false)
  })

  it('should update preferences correctly', () => {
    const themeStore = useThemeStore()
    
    themeStore.updatePreferences({
      theme: 'dark',
      fontSize: 'large',
      animations: false
    })
    
    expect(themeStore.currentTheme).toBe('dark')
    expect(themeStore.preferences.fontSize).toBe('large')
    expect(themeStore.preferences.animations).toBe(false)
  })

  it('should toggle animations correctly', () => {
    const themeStore = useThemeStore()
    
    expect(themeStore.animations).toBe(true)
    
    themeStore.toggleAnimations()
    expect(themeStore.animations).toBe(false)
    
    themeStore.toggleAnimations()
    expect(themeStore.animations).toBe(true)
  })

  it('should reset to defaults correctly', () => {
    const themeStore = useThemeStore()
    
    // 修改一些设置
    themeStore.setTheme('dark')
    themeStore.updatePreferences({ fontSize: 'large', animations: false })
    
    // 重置
    themeStore.resetToDefaults()
    
    expect(themeStore.currentTheme).toBe('light')
    expect(themeStore.preferences.fontSize).toBe('medium')
    expect(themeStore.preferences.animations).toBe(true)
  })
})