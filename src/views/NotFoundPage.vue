<template>
  <div class="not-found-page">
    <div class="error-content">
      <div class="error-icon">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z"/>
        </svg>
      </div>
      <h1 class="error-title">404</h1>
      <h2 class="error-subtitle">页面未找到</h2>
      <p class="error-description">
        抱歉，您访问的页面不存在或已被移动。
      </p>
      <div class="error-actions">
        <router-link to="/" class="btn btn-primary">
          返回首页
        </router-link>
        <button @click="goBack" class="btn btn-secondary">
          返回上页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.back()
}
</script>

<style lang="scss" scoped>
.not-found-page {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl);
}

.error-content {
  text-align: center;
  max-width: 500px;
  
  .error-icon {
    width: 120px;
    height: 120px;
    margin: 0 auto var(--spacing-xl);
    color: var(--color-text-tertiary);
    opacity: 0.5;
    
    svg {
      width: 100%;
      height: 100%;
    }
  }
  
  .error-title {
    font-size: 6rem;
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
    margin-bottom: var(--spacing-md);
    line-height: 1;
  }
  
  .error-subtitle {
    font-size: var(--font-size-3xl);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-md);
  }
  
  .error-description {
    font-size: var(--font-size-lg);
    color: var(--color-text-secondary);
    margin-bottom: var(--spacing-2xl);
    line-height: var(--line-height-relaxed);
  }
  
  .error-actions {
    display: flex;
    gap: var(--spacing-md);
    justify-content: center;
    
    @media (max-width: 480px) {
      flex-direction: column;
    }
  }
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-xl);
  border-radius: var(--radius-lg);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  border: none;
  cursor: pointer;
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