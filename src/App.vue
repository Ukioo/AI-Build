<template>
  <div id="app" :class="['app', `theme-${currentTheme}`]">
    <AppLayout />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { initializeStores } from '@/stores'
import AppLayout from '@/components/layout/AppLayout.vue'

const themeStore = useThemeStore()
const currentTheme = computed(() => themeStore.currentTheme)

// 初始化应用
onMounted(() => {
  const cleanup = initializeStores()
  
  // 在组件卸载时清理
  onUnmounted(() => {
    if (cleanup) cleanup()
  })
})
</script>

<style lang="scss">
.app {
  min-height: 100vh;
  font-family: var(--font-family-base);
  color: var(--color-text-primary);
  background: var(--color-bg-primary);
  transition: all 0.3s ease;
}
</style>