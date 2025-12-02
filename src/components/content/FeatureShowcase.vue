<template>
  <div class="feature-showcase">
    <div class="showcase-container">
      <div class="section-header">
        <h2 class="section-title">{{ title }}</h2>
        <p class="section-description">{{ description }}</p>
      </div>
      
      <div class="features-grid">
        <div
          v-for="feature in features"
          :key="feature.id"
          class="feature-item"
          @click="selectFeature(feature)"
          :class="{ active: selectedFeature?.id === feature.id }"
        >
          <div class="feature-icon">
            <component :is="feature.icon" />
          </div>
          <h3 class="feature-title">{{ feature.title }}</h3>
          <p class="feature-summary">{{ feature.summary }}</p>
        </div>
      </div>
      
      <Transition name="feature-detail" mode="out-in">
        <div v-if="selectedFeature" class="feature-detail">
          <div class="detail-header">
            <div class="detail-icon">
              <component :is="selectedFeature.icon" />
            </div>
            <div class="detail-info">
              <h3 class="detail-title">{{ selectedFeature.title }}</h3>
              <p class="detail-description">{{ selectedFeature.description }}</p>
            </div>
          </div>
          
          <div class="detail-content">
            <div class="code-demo" v-if="selectedFeature.codeExample">
              <h4 class="demo-title">代码示例</h4>
              <CodeEditor
                :code="selectedFeature.codeExample"
                :language="selectedFeature.language || 'javascript'"
                :editable="false"
                height="200px"
              />
            </div>
            
            <div class="feature-benefits" v-if="selectedFeature.benefits">
              <h4 class="benefits-title">主要优势</h4>
              <ul class="benefits-list">
                <li v-for="benefit in selectedFeature.benefits" :key="benefit">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
                  </svg>
                  {{ benefit }}
                </li>
              </ul>
            </div>
            
            <div class="feature-links" v-if="selectedFeature.links">
              <h4 class="links-title">相关资源</h4>
              <div class="links-grid">
                <a
                  v-for="link in selectedFeature.links"
                  :key="link.title"
                  :href="link.url"
                  class="feature-link"
                  :target="link.external ? '_blank' : '_self'"
                  :rel="link.external ? 'noopener' : ''"
                >
                  <span class="link-title">{{ link.title }}</span>
                  <svg v-if="link.external" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CodeEditor from '@/components/functional/CodeEditor.vue'

interface FeatureLink {
  title: string
  url: string
  external?: boolean
}

interface Feature {
  id: string
  title: string
  summary: string
  description: string
  icon: any
  codeExample?: string
  language?: string
  benefits?: string[]
  links?: FeatureLink[]
}

interface Props {
  title?: string
  description?: string
  features?: Feature[]
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Vue3 核心特性',
  description: '探索Vue3带来的强大功能和改进',
  features: () => []
})

// 响应式状态
const selectedFeature = ref<Feature | null>(null)

// 默认特性数据
const defaultFeatures: Feature[] = [
  {
    id: 'composition-api',
    title: 'Composition API',
    summary: '更灵活的逻辑复用方式',
    description: 'Composition API 提供了一种更灵活的方式来组织组件逻辑，让代码更容易复用和测试。',
    icon: () => '🧩',
    codeExample: `import { ref, computed } from 'vue'

export default {
  setup() {
    const count = ref(0)
    const doubledCount = computed(() => count.value * 2)
    
    const increment = () => {
      count.value++
    }
    
    return {
      count,
      doubledCount,
      increment
    }
  }
}`,
    language: 'javascript',
    benefits: [
      '更好的代码组织和复用',
      '更好的TypeScript支持',
      '更容易进行单元测试',
      '更灵活的逻辑抽取'
    ],
    links: [
      { title: 'Composition API 指南', url: '/guide/composition' },
      { title: '官方文档', url: 'https://cn.vuejs.org/guide/composition-api-introduction.html', external: true }
    ]
  },
  {
    id: 'reactivity',
    title: '响应式系统',
    summary: '基于Proxy的高性能响应式',
    description: 'Vue3使用Proxy重写了响应式系统，提供了更好的性能和更完整的监听能力。',
    icon: () => '⚡',
    codeExample: `import { reactive, ref, watch } from 'vue'

const state = reactive({
  name: 'Vue3',
  version: '3.4'
})

const count = ref(0)

watch(count, (newValue, oldValue) => {
  console.log(\`Count changed from \${oldValue} to \${newValue}\`)
})`,
    language: 'javascript',
    benefits: [
      '完整的监听数组和对象变化',
      '更好的性能表现',
      '支持Map、Set等数据结构',
      '更精确的依赖收集'
    ],
    links: [
      { title: '响应式原理', url: '/guide/reactivity' },
      { title: 'API参考', url: '/api/reactivity' }
    ]
  },
  {
    id: 'performance',
    title: '性能优化',
    summary: '显著的性能提升',
    description: 'Vue3在包体积、运行时性能等方面都有显著提升，同时支持tree-shaking。',
    icon: () => '🚀',
    benefits: [
      '更小的包体积',
      '更快的渲染性能',
      '支持tree-shaking',
      '更好的内存使用'
    ],
    links: [
      { title: '性能对比', url: '/guide/performance' },
      { title: '优化技巧', url: '/guide/optimization' }
    ]
  },
  {
    id: 'typescript',
    title: 'TypeScript支持',
    summary: '原生TypeScript支持',
    description: 'Vue3从头开始就用TypeScript编写，提供了更好的类型推断和开发体验。',
    icon: () => '🔷',
    codeExample: `interface User {
  id: number
  name: string
  email: string
}

import { ref, Ref } from 'vue'

const user: Ref<User | null> = ref(null)
const loading = ref<boolean>(false)

async function fetchUser(id: number): Promise<void> {
  loading.value = true
  try {
    const response = await api.getUser(id)
    user.value = response.data
  } finally {
    loading.value = false
  }
}`,
    language: 'typescript',
    benefits: [
      '更好的开发体验',
      '减少运行时错误',
      '更好的IDE支持',
      '代码重构更安全'
    ],
    links: [
      { title: 'TypeScript指南', url: '/guide/typescript' },
      { title: '类型定义', url: '/api/types' }
    ]
  }
]

// 使用传入的features或默认features
const features = props.features.length > 0 ? props.features : defaultFeatures

// 方法
const selectFeature = (feature: Feature) => {
  selectedFeature.value = selectedFeature.value?.id === feature.id ? null : feature
}

onMounted(() => {
  // 默认选中第一个特性
  if (features.length > 0) {
    selectedFeature.value = features[0]
  }
})
</script>

<style lang="scss" scoped>
.feature-showcase {
  padding: var(--spacing-2xl) 0;
}

.showcase-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
}

.section-header {
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  
  .section-title {
    font-size: var(--font-size-4xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-md);
  }
  
  .section-description {
    font-size: var(--font-size-lg);
    color: var(--color-text-secondary);
    max-width: 600px;
    margin: 0 auto;
  }
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-2xl);
}

.feature-item {
  background: var(--color-bg-elevated);
  border: 2px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-normal);
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-xl);
    border-color: var(--color-primary);
  }
  
  &.active {
    border-color: var(--color-primary);
    background: var(--color-primary-light);
    
    .feature-icon {
      transform: scale(1.1);
    }
  }
  
  .feature-icon {
    font-size: 3rem;
    margin-bottom: var(--spacing-lg);
    transition: transform var(--transition-normal);
  }
  
  .feature-title {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-sm);
  }
  
  .feature-summary {
    color: var(--color-text-secondary);
    line-height: var(--line-height-relaxed);
  }
}

.feature-detail {
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
  
  .detail-header {
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-lg);
    margin-bottom: var(--spacing-2xl);
    
    .detail-icon {
      font-size: 4rem;
      flex-shrink: 0;
    }
    
    .detail-info {
      flex: 1;
      
      .detail-title {
        font-size: var(--font-size-3xl);
        font-weight: var(--font-weight-bold);
        color: var(--color-text-primary);
        margin-bottom: var(--spacing-md);
      }
      
      .detail-description {
        font-size: var(--font-size-lg);
        color: var(--color-text-secondary);
        line-height: var(--line-height-relaxed);
      }
    }
  }
  
  .detail-content {
    display: grid;
    gap: var(--spacing-2xl);
    
    .code-demo,
    .feature-benefits,
    .feature-links {
      .demo-title,
      .benefits-title,
      .links-title {
        font-size: var(--font-size-xl);
        font-weight: var(--font-weight-semibold);
        color: var(--color-text-primary);
        margin-bottom: var(--spacing-md);
      }
    }
    
    .benefits-list {
      list-style: none;
      display: grid;
      gap: var(--spacing-sm);
      
      li {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        color: var(--color-text-secondary);
        
        svg {
          width: 20px;
          height: 20px;
          color: var(--color-success);
          flex-shrink: 0;
        }
      }
    }
    
    .links-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--spacing-md);
      
      .feature-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--spacing-md);
        background: var(--color-bg-secondary);
        border: 1px solid var(--color-border-primary);
        border-radius: var(--radius-lg);
        text-decoration: none;
        color: var(--color-text-primary);
        transition: all var(--transition-fast);
        
        &:hover {
          background: var(--color-bg-tertiary);
          border-color: var(--color-primary);
          transform: translateX(4px);
        }
        
        .link-title {
          font-weight: var(--font-weight-medium);
        }
        
        svg {
          width: 16px;
          height: 16px;
          color: var(--color-text-tertiary);
        }
      }
    }
  }
}

// 过渡动画
.feature-detail-enter-active,
.feature-detail-leave-active {
  transition: all var(--transition-normal);
}

.feature-detail-enter-from,
.feature-detail-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.feature-detail-enter-to,
.feature-detail-leave-from {
  opacity: 1;
  transform: translateY(0);
}

// 响应式适配
@media (max-width: 768px) {
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-header {
    flex-direction: column;
    text-align: center;
    
    .detail-info {
      text-align: left;
    }
  }
  
  .links-grid {
    grid-template-columns: 1fr !important;
  }
}
</style>