<template>
  <div class="guide-page">
    <div class="page-header">
      <h1>使用指南</h1>
      <p>全面的Vue3学习教程和最佳实践</p>
    </div>
    
    <div class="page-content">
      <div class="guides-grid">
        <div v-for="guide in guides" :key="guide.id" class="guide-card tech-card">
          <div class="guide-meta">
            <span class="guide-level" :class="guide.level">{{ guide.level }}</span>
            <span class="guide-time">{{ guide.readingTime }}分钟</span>
          </div>
          <h3 class="guide-title">{{ guide.title }}</h3>
          <p class="guide-description">{{ guide.description }}</p>
          <div class="guide-tags">
            <span v-for="tag in guide.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <router-link :to="`/guide/${guide.category}/${guide.id}`" class="guide-link">
            查看详情 →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useContentStore } from '@/stores/content'

const contentStore = useContentStore()
const guides = computed(() => contentStore.guides)
</script>

<style lang="scss" scoped>
.guide-page {
  padding: var(--spacing-xl);
}

.page-header {
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  
  h1 {
    font-size: var(--font-size-4xl);
    margin-bottom: var(--spacing-md);
  }
  
  p {
    font-size: var(--font-size-lg);
    color: var(--color-text-secondary);
  }
}

.guides-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--spacing-xl);
}

.guide-card {
  .guide-meta {
    display: flex;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    
    .guide-level {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      
      &.beginner { background: var(--color-success); color: white; }
      &.intermediate { background: var(--color-warning); color: white; }
      &.advanced { background: var(--color-error); color: white; }
    }
    
    .guide-time {
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
    }
  }
  
  .guide-title {
    font-size: var(--font-size-xl);
    margin-bottom: var(--spacing-sm);
  }
  
  .guide-description {
    color: var(--color-text-secondary);
    margin-bottom: var(--spacing-md);
  }
  
  .guide-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-md);
    
    .tag {
      background: var(--color-bg-secondary);
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      color: var(--color-text-tertiary);
    }
  }
  
  .guide-link {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: var(--font-weight-medium);
    
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>