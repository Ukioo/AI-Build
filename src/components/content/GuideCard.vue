<template>
  <div class="guide-card tech-card" :class="{ compact }">
    <div class="card-header">
      <div class="guide-meta">
        <span class="level-badge" :class="guide.level">
          {{ getLevelText(guide.level) }}
        </span>
        <span class="reading-time">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"/>
          </svg>
          {{ guide.readingTime }}分钟
        </span>
      </div>
      <div class="card-actions">
        <button
          class="bookmark-btn"
          :class="{ active: isBookmarked }"
          @click="toggleBookmark"
          :title="isBookmarked ? '取消收藏' : '收藏'"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="card-content">
      <h3 class="guide-title">
        <router-link :to="guideLink" class="title-link">
          {{ guide.title }}
        </router-link>
      </h3>
      
      <p class="guide-description">{{ guide.description }}</p>
      
      <div class="guide-tags" v-if="guide.tags.length > 0">
        <span
          v-for="tag in guide.tags.slice(0, 3)"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </span>
        <span v-if="guide.tags.length > 3" class="tag-more">
          +{{ guide.tags.length - 3 }}
        </span>
      </div>
    </div>
    
    <div class="card-footer">
      <div class="progress-info" v-if="userProgress">
        <div class="progress-bar">
          <div 
            class="progress-fill"
            :style="{ width: `${userProgress.completed ? 100 : 30}%` }"
          />
        </div>
        <span class="progress-text">
          {{ userProgress.completed ? '已完成' : '进行中' }}
        </span>
      </div>
      
      <router-link :to="guideLink" class="read-btn">
        {{ userProgress?.completed ? '重新阅读' : '开始阅读' }}
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
        </svg>
      </router-link>
    </div>
    
    <div class="card-overlay" v-if="guide.tags.includes('featured')">
      <div class="featured-badge">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.46,13.97L5.82,21L12,17.27Z"/>
        </svg>
        推荐
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import type { GuideCardProps, Level } from '@/types'

const props = withDefaults(defineProps<GuideCardProps>(), {
  compact: false
})

const userStore = useUserStore()

// 计算属性
const isBookmarked = computed(() => userStore.isBookmarked(props.guide.id))
const userProgress = computed(() => userStore.getProgress(props.guide.id))

const guideLink = computed(() => `/guide/${props.guide.category}/${props.guide.id}`)

// 方法
const getLevelText = (level: Level): string => {
  const levelMap = {
    beginner: '入门',
    intermediate: '进阶', 
    advanced: '高级'
  }
  return levelMap[level]
}

const toggleBookmark = () => {
  userStore.toggleBookmark(props.guide.id)
}
</script>

<style lang="scss" scoped>
.guide-card {
  position: relative;
  cursor: pointer;
  transition: all var(--transition-normal);
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-xl);
    
    .title-link {
      color: var(--color-primary);
    }
  }
  
  &.compact {
    .card-content {
      padding: var(--spacing-md);
    }
    
    .guide-title {
      font-size: var(--font-size-lg);
    }
    
    .guide-description {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-md);
  
  .guide-meta {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    
    .level-badge {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      
      &.beginner {
        background: var(--color-success);
        color: white;
      }
      
      &.intermediate {
        background: var(--color-warning);
        color: white;
      }
      
      &.advanced {
        background: var(--color-error);
        color: white;
      }
    }
    
    .reading-time {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      color: var(--color-text-tertiary);
      font-size: var(--font-size-sm);
      
      svg {
        width: 14px;
        height: 14px;
      }
    }
  }
  
  .card-actions {
    .bookmark-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--color-text-tertiary);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-secondary);
        color: var(--color-text-primary);
      }
      
      &.active {
        color: var(--color-warning);
      }
      
      svg {
        width: 18px;
        height: 18px;
      }
    }
  }
}

.card-content {
  .guide-title {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    margin-bottom: var(--spacing-sm);
    line-height: var(--line-height-tight);
    
    .title-link {
      color: var(--color-text-primary);
      text-decoration: none;
      transition: color var(--transition-fast);
    }
  }
  
  .guide-description {
    color: var(--color-text-secondary);
    line-height: var(--line-height-relaxed);
    margin-bottom: var(--spacing-md);
  }
  
  .guide-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-md);
    
    .tag {
      background: var(--color-bg-secondary);
      color: var(--color-text-tertiary);
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
    }
    
    .tag-more {
      background: var(--color-primary-light);
      color: var(--color-primary);
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
    }
  }
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .progress-info {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    flex: 1;
    
    .progress-bar {
      flex: 1;
      height: 4px;
      background: var(--color-bg-tertiary);
      border-radius: var(--radius-full);
      overflow: hidden;
      
      .progress-fill {
        height: 100%;
        background: var(--color-primary-gradient);
        border-radius: var(--radius-full);
        transition: width var(--transition-slow);
      }
    }
    
    .progress-text {
      color: var(--color-text-tertiary);
      font-size: var(--font-size-xs);
      white-space: nowrap;
    }
  }
  
  .read-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-xs);
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--color-primary);
    color: white;
    text-decoration: none;
    border-radius: var(--radius-lg);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    transition: all var(--transition-fast);
    
    &:hover {
      background: var(--color-primary-hover);
      transform: translateX(2px);
    }
    
    svg {
      width: 14px;
      height: 14px;
    }
  }
}

.card-overlay {
  position: absolute;
  top: 0;
  right: 0;
  
  .featured-badge {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    background: var(--color-accent-gradient);
    color: white;
    padding: var(--spacing-xs) var(--spacing-sm);
    border-radius: 0 var(--radius-lg) 0 var(--radius-lg);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    
    svg {
      width: 12px;
      height: 12px;
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .card-footer {
    flex-direction: column;
    gap: var(--spacing-sm);
    align-items: stretch;
    
    .read-btn {
      justify-content: center;
    }
  }
}
</style>