<template>
  <div class="api-page">
    <div class="page-header">
      <h1>API文档</h1>
      <p>Vue3完整的API参考文档</p>
    </div>
    
    <div class="page-content">
      <div class="api-grid">
        <div v-for="doc in apiDocs" :key="doc.id" class="api-card tech-card">
          <div class="api-meta">
            <span class="api-type" :class="doc.type">{{ doc.type }}</span>
            <span class="api-category">{{ doc.category }}</span>
          </div>
          <h3 class="api-name">{{ doc.name }}</h3>
          <div class="api-signature">
            <code>{{ doc.signature }}</code>
          </div>
          <p class="api-description">{{ doc.description }}</p>
          <router-link :to="`/api/${doc.category}/${doc.id}`" class="api-link">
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
const apiDocs = computed(() => contentStore.apiDocs)
</script>

<style lang="scss" scoped>
.api-page {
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

.api-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--spacing-xl);
}

.api-card {
  .api-meta {
    display: flex;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    
    .api-type {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      
      &.function { background: var(--color-primary); color: white; }
      &.component { background: var(--color-secondary); color: white; }
      &.directive { background: var(--color-accent); color: white; }
      &.composable { background: var(--color-success); color: white; }
    }
    
    .api-category {
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
    }
  }
  
  .api-name {
    font-size: var(--font-size-xl);
    margin-bottom: var(--spacing-sm);
    font-family: var(--font-family-mono);
  }
  
  .api-signature {
    background: var(--color-bg-secondary);
    border-radius: var(--radius-md);
    padding: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    
    code {
      font-family: var(--font-family-mono);
      font-size: var(--font-size-sm);
      color: var(--color-text-primary);
    }
  }
  
  .api-description {
    color: var(--color-text-secondary);
    margin-bottom: var(--spacing-md);
  }
  
  .api-link {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: var(--font-weight-medium);
    
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>