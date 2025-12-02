<template>
  <div class="progress-tracker">
    <div class="tracker-header">
      <h3 class="tracker-title">学习进度</h3>
      <div class="overall-progress">
        <span class="progress-text">{{ totalProgress }}%</span>
        <div class="progress-ring">
          <svg width="60" height="60" viewBox="0 0 60 60">
            <circle
              class="progress-ring-bg"
              cx="30"
              cy="30"
              r="25"
              stroke="var(--color-border-secondary)"
              stroke-width="4"
              fill="transparent"
            />
            <circle
              class="progress-ring-fill"
              cx="30"
              cy="30"
              r="25"
              stroke="var(--color-primary)"
              stroke-width="4"
              fill="transparent"
              :stroke-dasharray="circumference"
              :stroke-dashoffset="progressOffset"
              transform="rotate(-90 30 30)"
            />
          </svg>
          <div class="progress-center">
            <span class="progress-percentage">{{ totalProgress }}%</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="tracker-content">
      <!-- 分类进度 -->
      <div class="category-progress">
        <h4 class="section-title">分类进度</h4>
        <div class="category-list">
          <div
            v-for="category in categoryProgress"
            :key="category.name"
            class="category-item"
          >
            <div class="category-info">
              <span class="category-name">{{ category.name }}</span>
              <span class="category-stats">{{ category.completed }}/{{ category.total }}</span>
            </div>
            <div class="category-bar">
              <div
                class="category-fill"
                :style="{ width: `${category.percentage}%` }"
              />
            </div>
            <span class="category-percentage">{{ category.percentage }}%</span>
          </div>
        </div>
      </div>
      
      <!-- 最近学习 -->
      <div class="recent-activity">
        <h4 class="section-title">最近学习</h4>
        <div class="activity-list">
          <div
            v-for="activity in recentActivities"
            :key="activity.id"
            class="activity-item"
          >
            <div class="activity-icon" :class="activity.type">
              <component :is="getActivityIcon(activity.type)" />
            </div>
            <div class="activity-content">
              <div class="activity-title">{{ activity.title }}</div>
              <div class="activity-meta">
                <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
                <span class="activity-type">{{ getActivityTypeText(activity.type) }}</span>
              </div>
            </div>
            <div class="activity-status" :class="activity.status">
              <component :is="getStatusIcon(activity.status)" />
            </div>
          </div>
        </div>
      </div>
      
      <!-- 学习统计 -->
      <div class="learning-stats">
        <h4 class="section-title">学习统计</h4>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">🔥</div>
            <div class="stat-content">
              <div class="stat-value">{{ learningStreak }}</div>
              <div class="stat-label">连续天数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏰</div>
            <div class="stat-content">
              <div class="stat-value">{{ totalTime }}</div>
              <div class="stat-label">学习时长</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-content">
              <div class="stat-value">{{ completedCount }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⭐</div>
            <div class="stat-content">
              <div class="stat-value">{{ bookmarkCount }}</div>
              <div class="stat-label">收藏</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="tracker-actions">
        <button class="action-btn primary" @click="viewDetailedProgress">
          查看详细进度
        </button>
        <button class="action-btn secondary" @click="exportProgress">
          导出进度
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useContentStore } from '@/stores/content'

const router = useRouter()
const userStore = useUserStore()
const contentStore = useContentStore()

// 计算属性
const totalProgress = computed(() => userStore.totalProgress)
const completedCount = computed(() => userStore.completedGuides.length)
const bookmarkCount = computed(() => userStore.bookmarkedCount)
const learningStreak = computed(() => userStore.getLearningStreak())
const totalTime = computed(() => userStore.totalReadingTimeFormatted)

// 进度环计算
const circumference = 2 * Math.PI * 25
const progressOffset = computed(() => 
  circumference - (totalProgress.value / 100) * circumference
)

// 分类进度
const categoryProgress = computed(() => {
  const categories = ['基础教程', '组件开发', '高级特性', 'API文档']
  return categories.map(category => {
    // 这里应该根据实际数据计算，暂时使用模拟数据
    const total = Math.floor(Math.random() * 20) + 10
    const completed = Math.floor(Math.random() * total)
    const percentage = Math.round((completed / total) * 100)
    
    return {
      name: category,
      total,
      completed,
      percentage
    }
  })
})

// 最近活动
const recentActivities = computed(() => {
  return userStore.recentHistory.slice(0, 5).map(item => ({
    id: item.path,
    title: item.title,
    timestamp: item.timestamp,
    type: getActivityType(item.path),
    status: userStore.isCompleted(item.path) ? 'completed' : 'in-progress'
  }))
})

// 方法
const getActivityType = (path: string) => {
  if (path.includes('/guide/')) return 'guide'
  if (path.includes('/examples/')) return 'example'
  if (path.includes('/api/')) return 'api'
  return 'other'
}

const getActivityIcon = (type: string) => {
  const icons = {
    guide: () => '📖',
    example: () => '💻',
    api: () => '🔧',
    other: () => '📄'
  }
  return icons[type as keyof typeof icons] || icons.other
}

const getStatusIcon = (status: string) => {
  const icons = {
    completed: () => '✅',
    'in-progress': () => '⏳',
    pending: () => '⭕'
  }
  return icons[status as keyof typeof icons] || icons.pending
}

const getActivityTypeText = (type: string) => {
  const texts = {
    guide: '指南',
    example: '示例',
    api: 'API',
    other: '其他'
  }
  return texts[type as keyof typeof texts] || '其他'
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  if (minutes > 0) return `${minutes}分钟前`
  return '刚刚'
}

const viewDetailedProgress = () => {
  // 可以跳转到详细进度页面
  router.push('/progress')
}

const exportProgress = () => {
  const data = userStore.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learning-progress-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<style lang="scss" scoped>
.progress-tracker {
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.tracker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border-primary);
  
  .tracker-title {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin: 0;
  }
  
  .overall-progress {
    position: relative;
    
    .progress-ring {
      position: relative;
      
      .progress-ring-fill {
        transition: stroke-dashoffset var(--transition-slow);
      }
    }
    
    .progress-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      
      .progress-percentage {
        font-size: var(--font-size-sm);
        font-weight: var(--font-weight-bold);
        color: var(--color-primary);
      }
    }
  }
}

.tracker-content {
  padding: var(--spacing-lg);
}

.section-title {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin: 0 0 var(--spacing-md) 0;
}

.category-progress {
  margin-bottom: var(--spacing-xl);
  
  .category-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    
    .category-item {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: var(--spacing-md);
      
      .category-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .category-name {
          color: var(--color-text-primary);
          font-weight: var(--font-weight-medium);
        }
        
        .category-stats {
          color: var(--color-text-tertiary);
          font-size: var(--font-size-sm);
        }
      }
      
      .category-bar {
        flex: 1;
        height: 6px;
        background: var(--color-bg-tertiary);
        border-radius: var(--radius-full);
        overflow: hidden;
        min-width: 100px;
        
        .category-fill {
          height: 100%;
          background: var(--color-primary-gradient);
          border-radius: var(--radius-full);
          transition: width var(--transition-slow);
        }
      }
      
      .category-percentage {
        color: var(--color-text-secondary);
        font-size: var(--font-size-sm);
        font-weight: var(--font-weight-medium);
        min-width: 40px;
        text-align: right;
      }
    }
  }
}

.recent-activity {
  margin-bottom: var(--spacing-xl);
  
  .activity-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    
    .activity-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-sm);
      border-radius: var(--radius-lg);
      transition: background var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-secondary);
      }
      
      .activity-icon {
        width: 32px;
        height: 32px;
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-lg);
        
        &.guide { background: var(--color-primary-light); }
        &.example { background: var(--color-secondary-light); }
        &.api { background: var(--color-accent-light); }
        &.other { background: var(--color-bg-tertiary); }
      }
      
      .activity-content {
        flex: 1;
        min-width: 0;
        
        .activity-title {
          color: var(--color-text-primary);
          font-weight: var(--font-weight-medium);
          margin-bottom: 2px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .activity-meta {
          display: flex;
          gap: var(--spacing-sm);
          
          .activity-time,
          .activity-type {
            color: var(--color-text-tertiary);
            font-size: var(--font-size-xs);
          }
        }
      }
      
      .activity-status {
        font-size: var(--font-size-lg);
        
        &.completed { color: var(--color-success); }
        &.in-progress { color: var(--color-warning); }
        &.pending { color: var(--color-text-tertiary); }
      }
    }
  }
}

.learning-stats {
  margin-bottom: var(--spacing-xl);
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: var(--spacing-md);
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      padding: var(--spacing-md);
      background: var(--color-bg-secondary);
      border-radius: var(--radius-lg);
      
      .stat-icon {
        font-size: var(--font-size-2xl);
      }
      
      .stat-content {
        .stat-value {
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-bold);
          color: var(--color-text-primary);
          line-height: 1;
        }
        
        .stat-label {
          font-size: var(--font-size-xs);
          color: var(--color-text-tertiary);
          margin-top: 2px;
        }
      }
    }
  }
}

.tracker-actions {
  display: flex;
  gap: var(--spacing-sm);
  
  .action-btn {
    flex: 1;
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-lg);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: all var(--transition-fast);
    border: none;
    
    &.primary {
      background: var(--color-primary-gradient);
      color: white;
      
      &:hover {
        transform: translateY(-1px);
        box-shadow: var(--glow-primary);
      }
    }
    
    &.secondary {
      background: transparent;
      color: var(--color-text-secondary);
      border: 1px solid var(--color-border-primary);
      
      &:hover {
        background: var(--color-bg-secondary);
        color: var(--color-text-primary);
      }
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .category-item {
    grid-template-columns: 1fr !important;
    gap: var(--spacing-sm) !important;
    
    .category-bar {
      min-width: auto !important;
    }
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }
  
  .tracker-actions {
    flex-direction: column;
  }
}
</style>