<template>
  <div class="theme-toggle" :class="[`size-${size}`, { 'with-label': showLabel }]">
    <button
      class="toggle-button"
      @click="toggleTheme"
      :aria-label="isDark ? '切换到亮色主题' : '切换到暗色主题'"
      :title="isDark ? '切换到亮色主题' : '切换到暗色主题'"
    >
      <!-- 主题图标 -->
      <div class="icon-container">
        <Transition name="icon" mode="out-in">
          <svg
            v-if="isDark"
            key="moon"
            class="theme-icon moon-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95Z"/>
          </svg>
          <svg
            v-else
            key="sun"
            class="theme-icon sun-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M12,2A1,1 0 0,1 13,3V5A1,1 0 0,1 11,5V3A1,1 0 0,1 12,2M5.64,4.64A1,1 0 0,1 6.34,4.64L7.76,6.05A1,1 0 0,1 6.34,7.46L5.64,6.76A1,1 0 0,1 5.64,4.64M2,11A1,1 0 0,1 3,12A1,1 0 0,1 2,13H4A1,1 0 0,1 4,11H2M18.36,4.64A1,1 0 0,1 19.07,5.34L18.36,6.05A1,1 0 0,1 17.66,4.64L18.36,4.64M22,11V13A1,1 0 0,1 21,12A1,1 0 0,1 22,11M17.66,18.36A1,1 0 0,1 18.36,19.07L17.66,18.36A1,1 0 0,1 16.95,17.66L17.66,18.36M12.76,17.66A1,1 0 0,1 11.76,18.36L12.76,17.66A1,1 0 0,1 13.46,16.95L12.76,17.66M7.05,17.66A1,1 0 0,1 6.34,18.36L7.05,17.66A1,1 0 0,1 7.76,16.95L7.05,17.66Z"/>
          </svg>
        </Transition>
      </div>
      
      <!-- 标签文字 -->
      <span v-if="showLabel" class="toggle-label">
        {{ isDark ? '深色' : '浅色' }}
      </span>
    </button>
    
    <!-- 主题选择下拉菜单 -->
    <Transition name="dropdown">
      <div v-if="showDropdown" class="theme-dropdown" ref="dropdown">
        <div class="dropdown-header">
          <h4>选择主题</h4>
        </div>
        
        <div class="theme-options">
          <button
            v-for="option in themeOptions"
            :key="option.value"
            class="theme-option"
            :class="{ active: currentTheme === option.value }"
            @click="selectTheme(option.value)"
          >
            <div class="option-icon">
              <component :is="option.icon" />
            </div>
            <div class="option-content">
              <div class="option-title">{{ option.title }}</div>
              <div class="option-description">{{ option.description }}</div>
            </div>
            <div v-if="currentTheme === option.value" class="option-check">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
              </svg>
            </div>
          </button>
        </div>
        
        <!-- 自定义选项 -->
        <div class="dropdown-section">
          <h5>个性化设置</h5>
          <div class="custom-options">
            <label class="option-item">
              <input
                type="checkbox"
                v-model="animationsEnabled"
                @change="updateAnimations"
              />
              <span class="checkbox-custom"></span>
              <span>启用动画效果</span>
            </label>
            
            <div class="option-item">
              <span class="option-label">字体大小</span>
              <select v-model="fontSize" @change="updateFontSize" class="font-size-select">
                <option value="small">小</option>
                <option value="medium">中</option>
                <option value="large">大</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useThemeStore } from '@/stores/theme'
import type { Theme } from '@/types'

interface Props {
  size?: 'small' | 'medium' | 'large'
  showLabel?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  showLabel: false
})

const themeStore = useThemeStore()

// 响应式状态
const showDropdown = ref(false)
const dropdown = ref<HTMLElement>()
const animationsEnabled = ref(true)
const fontSize = ref<'small' | 'medium' | 'large'>('medium')

// 计算属性
const isDark = computed(() => themeStore.isDark)
const currentTheme = computed(() => themeStore.currentTheme)

// 主题选项
const themeOptions = [
  {
    value: 'light' as Theme,
    title: '浅色主题',
    description: '经典的浅色界面',
    icon: () => '☀️'
  },
  {
    value: 'dark' as Theme,
    title: '深色主题', 
    description: '护眼的深色界面',
    icon: () => '🌙'
  }
]

// 方法
const toggleTheme = () => {
  themeStore.toggleTheme()
}

const selectTheme = (theme: Theme) => {
  themeStore.setTheme(theme)
  showDropdown.value = false
}

const updateAnimations = () => {
  themeStore.updatePreferences({ animations: animationsEnabled.value })
}

const updateFontSize = () => {
  themeStore.updatePreferences({ fontSize: fontSize.value })
}

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event: Event) => {
  if (showDropdown.value && 
      dropdown.value && 
      !dropdown.value.contains(event.target as Node)) {
    showDropdown.value = false
  }
}

// 监听主题变化，同步动画和字体设置
watch(() => themeStore.preferences, (preferences) => {
  animationsEnabled.value = preferences.animations
  fontSize.value = preferences.fontSize
}, { immediate: true })

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // 右键点击显示详细设置
  const handleContextMenu = (e: Event) => {
    e.preventDefault()
    showDropdown.value = true
  }
  
  document.querySelector('.toggle-button')?.addEventListener('contextmenu', handleContextMenu)
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
    document.querySelector('.toggle-button')?.removeEventListener('contextmenu', handleContextMenu)
  })
})
</script>

<style lang="scss" scoped>
.theme-toggle {
  position: relative;
  
  &.size-small {
    .toggle-button {
      width: 32px;
      height: 32px;
      
      .theme-icon {
        width: 16px;
        height: 16px;
      }
    }
  }
  
  &.size-medium {
    .toggle-button {
      width: 40px;
      height: 40px;
      
      .theme-icon {
        width: 20px;
        height: 20px;
      }
    }
  }
  
  &.size-large {
    .toggle-button {
      width: 48px;
      height: 48px;
      
      .theme-icon {
        width: 24px;
        height: 24px;
      }
    }
  }
  
  &.with-label {
    .toggle-button {
      width: auto;
      padding: 0 var(--spacing-md);
      gap: var(--spacing-sm);
    }
  }
}

.toggle-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-lg);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--transition-normal);
  position: relative;
  overflow: hidden;
  
  &:hover {
    background: var(--color-bg-secondary);
    border-color: var(--color-border-secondary);
    color: var(--color-text-primary);
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  // 科技风格发光效果
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
    transition: left var(--transition-slow);
  }
  
  &:hover::before {
    left: 100%;
  }
  
  .icon-container {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .theme-icon {
    transition: all var(--transition-normal);
    
    &.sun-icon {
      color: var(--color-warning);
      filter: drop-shadow(0 0 8px rgba(245, 158, 11, 0.3));
    }
    
    &.moon-icon {
      color: var(--color-info);
      filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.3));
    }
  }
  
  .toggle-label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    white-space: nowrap;
  }
}

.theme-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: var(--spacing-sm);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  min-width: 280px;
  z-index: var(--z-dropdown);
  overflow: hidden;
  
  .dropdown-header {
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--color-border-primary);
    background: var(--color-bg-secondary);
    
    h4 {
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0;
    }
  }
  
  .theme-options {
    padding: var(--spacing-sm);
    
    .theme-option {
      display: flex;
      align-items: center;
      width: 100%;
      padding: var(--spacing-md);
      background: transparent;
      border: none;
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all var(--transition-fast);
      text-align: left;
      
      &:hover {
        background: var(--color-bg-secondary);
      }
      
      &.active {
        background: var(--color-primary-light);
        border: 1px solid var(--color-primary);
      }
      
      .option-icon {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--color-bg-primary);
        border-radius: var(--radius-lg);
        margin-right: var(--spacing-md);
        font-size: var(--font-size-xl);
      }
      
      .option-content {
        flex: 1;
        
        .option-title {
          font-weight: var(--font-weight-medium);
          color: var(--color-text-primary);
          margin-bottom: 2px;
        }
        
        .option-description {
          font-size: var(--font-size-sm);
          color: var(--color-text-secondary);
        }
      }
      
      .option-check {
        width: 20px;
        height: 20px;
        color: var(--color-primary);
        
        svg {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
  
  .dropdown-section {
    padding: var(--spacing-md) var(--spacing-lg);
    border-top: 1px solid var(--color-border-primary);
    
    h5 {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0 0 var(--spacing-md) 0;
    }
    
    .custom-options {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      
      .option-item {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        font-size: var(--font-size-sm);
        
        input[type="checkbox"] {
          display: none;
          
          &:checked + .checkbox-custom {
            background: var(--color-primary);
            border-color: var(--color-primary);
            
            &::after {
              opacity: 1;
            }
          }
        }
        
        .checkbox-custom {
          width: 16px;
          height: 16px;
          border: 2px solid var(--color-border-secondary);
          border-radius: var(--radius-sm);
          position: relative;
          cursor: pointer;
          transition: all var(--transition-fast);
          
          &::after {
            content: '';
            position: absolute;
            top: 1px;
            left: 4px;
            width: 4px;
            height: 8px;
            border: solid white;
            border-width: 0 2px 2px 0;
            transform: rotate(45deg);
            opacity: 0;
            transition: opacity var(--transition-fast);
          }
        }
        
        .option-label {
          color: var(--color-text-secondary);
          margin-right: auto;
        }
        
        .font-size-select {
          background: var(--color-bg-primary);
          border: 1px solid var(--color-border-primary);
          border-radius: var(--radius-md);
          padding: var(--spacing-xs) var(--spacing-sm);
          color: var(--color-text-primary);
          font-size: var(--font-size-sm);
          cursor: pointer;
          
          &:focus {
            outline: none;
            border-color: var(--color-primary);
          }
        }
      }
    }
  }
}

// 图标过渡动画
.icon-enter-active,
.icon-leave-active {
  transition: all var(--transition-normal);
}

.icon-enter-from {
  opacity: 0;
  transform: scale(0.8) rotate(-180deg);
}

.icon-leave-to {
  opacity: 0;
  transform: scale(0.8) rotate(180deg);
}

.icon-enter-to,
.icon-leave-from {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

// 下拉菜单动画
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all var(--transition-normal);
  transform-origin: top right;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: scale(1) translateY(0);
}

// 响应式适配
@media (max-width: 768px) {
  .theme-dropdown {
    right: auto;
    left: 0;
    min-width: 260px;
  }
}

// 深色主题特殊样式
.theme-dark {
  .toggle-button {
    &:hover {
      box-shadow: var(--shadow-md), var(--glow-accent);
    }
  }
  
  .theme-dropdown {
    backdrop-filter: blur(12px);
  }
}

// 无障碍支持
@media (prefers-reduced-motion: reduce) {
  .toggle-button,
  .theme-icon,
  .icon-enter-active,
  .icon-leave-active,
  .dropdown-enter-active,
  .dropdown-leave-active {
    transition: none !important;
  }
  
  .toggle-button::before {
    display: none;
  }
}

// 高对比度模式
@media (prefers-contrast: high) {
  .toggle-button {
    border-width: 2px;
  }
  
  .theme-dropdown {
    border-width: 2px;
  }
}
</style>