<template>
  <div class="examples-page">
    <div class="page-header">
      <h1>代码示例</h1>
      <p>交互式的Vue3代码示例和实战案例</p>
    </div>
    
    <div class="page-content">
      <div class="examples-grid">
        <div v-for="example in examples" :key="example.id" class="example-card tech-card">
          <div class="example-meta">
            <span class="example-difficulty" :class="example.difficulty">{{ example.difficulty }}</span>
            <span class="example-category">{{ example.category }}</span>
          </div>
          <h3 class="example-title">{{ example.title }}</h3>
          <p class="example-description">{{ example.description }}</p>
          <div class="example-preview">
            <pre><code>{{ example.template.slice(0, 100) }}...</code></pre>
          </div>
          <router-link :to="`/examples/${example.category}/${example.id}`" class="example-link">
            运行示例 →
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
const examples = computed(() => contentStore.examples)
</script>

<style lang="scss" scoped>
.examples-page {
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

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--spacing-xl);
}

.example-card {
  .example-meta {
    display: flex;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    
    .example-difficulty {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      
      &.beginner { background: var(--color-success); color: white; }
      &.intermediate { background: var(--color-warning); color: white; }
      &.advanced { background: var(--color-error); color: white; }
    }
    
    .example-category {
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
    }
  }
  
  .example-title {
    font-size: var(--font-size-xl);
    margin-bottom: var(--spacing-sm);
  }
  
  .example-description {
    color: var(--color-text-secondary);
    margin-bottom: var(--spacing-md);
  }
  
  .example-preview {
    background: var(--color-bg-secondary);
    border-radius: var(--radius-md);
    padding: var(--spacing-md);
    margin-bottom: var(--spacing-md);
    
    pre {
      margin: 0;
      font-family: var(--font-family-mono);
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      overflow: hidden;
    }
  }
  
  .example-link {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: var(--font-weight-medium);
    
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>