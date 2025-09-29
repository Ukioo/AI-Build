<template>
  <div class="home-page">
    <!-- 英雄区域 -->
    <section class="hero-section">
      <div class="hero-container">
        <div class="hero-content">
          <h1 class="hero-title">
            现代化的<span class="gradient-text">Vue3</span>学习平台
          </h1>
          <p class="hero-description">
            全面掌握Vue3技术栈，从基础概念到高级特性
          </p>
          <div class="hero-actions">
            <router-link to="/guide/basics" class="btn btn-primary">
              开始学习
            </router-link>
            <router-link to="/examples" class="btn btn-secondary">
              查看示例
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

onMounted(() => {
  userStore.addToHistory('/', '首页')
})
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  padding: var(--spacing-2xl);
}

.hero-section {
  text-align: center;
  padding: var(--spacing-2xl) 0;
}

.hero-title {
  font-size: 3rem;
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--spacing-lg);
  
  .gradient-text {
    background: var(--color-primary-gradient);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
}

.hero-description {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-2xl);
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.hero-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-xl);
  border-radius: var(--radius-lg);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: all var(--transition-normal);
  
  &.btn-primary {
    background: var(--color-primary-gradient);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: var(--glow-primary);
    }
  }
  
  &.btn-secondary {
    background: transparent;
    color: var(--color-text-primary);
    border: 2px solid var(--color-border-primary);
    
    &:hover {
      background: var(--color-bg-secondary);
    }
  }
}
</style>