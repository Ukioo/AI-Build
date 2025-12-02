<template>
  <div class="ecosystem-page">
    <div class="page-container">
      <header class="page-header">
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <span>生态系统</span>
        </div>
        
        <div class="header-content">
          <h1>Vue 3 生态系统</h1>
          <p>探索 Vue 3 的丰富生态系统，包括官方工具、社区插件和开发工具</p>
        </div>
      </header>
      
      <main class="ecosystem-content">
        <section class="official-tools">
          <h2>官方工具</h2>
          <div class="tools-grid">
            <div v-for="tool in officialTools" :key="tool.name" class="tool-card">
              <div class="tool-icon">
                <img :src="tool.icon" :alt="tool.name" />
              </div>
              <div class="tool-info">
                <h3>{{ tool.name }}</h3>
                <p>{{ tool.description }}</p>
                <div class="tool-meta">
                  <span class="version">{{ tool.version }}</span>
                  <span class="category">{{ tool.category }}</span>
                </div>
                <div class="tool-actions">
                  <a :href="tool.docs" target="_blank" class="docs-link">文档</a>
                  <a :href="tool.github" target="_blank" class="github-link">GitHub</a>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        <section class="community-tools">
          <h2>社区工具</h2>
          <div class="tools-grid">
            <div v-for="tool in communityTools" :key="tool.name" class="tool-card">
              <div class="tool-icon">
                <img :src="tool.icon" :alt="tool.name" />
              </div>
              <div class="tool-info">
                <h3>{{ tool.name }}</h3>
                <p>{{ tool.description }}</p>
                <div class="tool-meta">
                  <span class="downloads">{{ tool.downloads }}</span>
                  <span class="stars">⭐ {{ tool.stars }}</span>
                </div>
                <div class="tool-actions">
                  <a :href="tool.npm" target="_blank" class="npm-link">NPM</a>
                  <a :href="tool.github" target="_blank" class="github-link">GitHub</a>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        <section class="dev-tools">
          <h2>开发工具</h2>
          <div class="tools-grid">
            <div v-for="tool in devTools" :key="tool.name" class="tool-card">
              <div class="tool-icon">
                <img :src="tool.icon" :alt="tool.name" />
              </div>
              <div class="tool-info">
                <h3>{{ tool.name }}</h3>
                <p>{{ tool.description }}</p>
                <div class="tool-meta">
                  <span class="platform">{{ tool.platform }}</span>
                  <span class="type">{{ tool.type }}</span>
                </div>
                <div class="tool-actions">
                  <a :href="tool.website" target="_blank" class="website-link">官网</a>
                  <a v-if="tool.install" :href="tool.install" target="_blank" class="install-link">安装</a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface EcoTool {
  name: string
  description: string
  icon: string
  category?: string
  version?: string
  downloads?: string
  stars?: string
  platform?: string
  type?: string
  docs?: string
  github?: string
  npm?: string
  website?: string
  install?: string
}

const officialTools = ref<EcoTool[]>([
  {
    name: 'Vue Router',
    description: 'Vue.js 的官方路由管理器',
    icon: '/icons/vue-router.svg',
    version: '4.x',
    category: '路由',
    docs: 'https://router.vuejs.org/',
    github: 'https://github.com/vuejs/router'
  },
  {
    name: 'Pinia',
    description: 'Vue 的直观、类型安全、轻量级状态管理库',
    icon: '/icons/pinia.svg',
    version: '2.x',
    category: '状态管理',
    docs: 'https://pinia.vuejs.org/',
    github: 'https://github.com/vuejs/pinia'
  },
  {
    name: 'Vite',
    description: '下一代前端构建工具',
    icon: '/icons/vite.svg',
    version: '5.x',
    category: '构建工具',
    docs: 'https://vitejs.dev/',
    github: 'https://github.com/vitejs/vite'
  },
  {
    name: 'Vue Devtools',
    description: '用于调试 Vue.js 应用的浏览器开发者工具',
    icon: '/icons/vue-devtools.svg',
    version: '6.x',
    category: '开发工具',
    docs: 'https://devtools.vuejs.org/',
    github: 'https://github.com/vuejs/devtools'
  }
])

const communityTools = ref<EcoTool[]>([
  {
    name: 'Vuetify',
    description: 'Vue.js 的 Material Design 组件库',
    icon: '/icons/vuetify.svg',
    downloads: '2M+/周',
    stars: '39k',
    npm: 'https://www.npmjs.com/package/vuetify',
    github: 'https://github.com/vuetifyjs/vuetify'
  },
  {
    name: 'Quasar',
    description: '高性能的 Vue.js 跨平台开发框架',
    icon: '/icons/quasar.svg',
    downloads: '100k+/周',
    stars: '25k',
    npm: 'https://www.npmjs.com/package/quasar',
    github: 'https://github.com/quasarframework/quasar'
  },
  {
    name: 'Element Plus',
    description: '基于 Vue 3 的桌面端组件库',
    icon: '/icons/element-plus.svg',
    downloads: '500k+/周',
    stars: '24k',
    npm: 'https://www.npmjs.com/package/element-plus',
    github: 'https://github.com/element-plus/element-plus'
  },
  {
    name: 'Ant Design Vue',
    description: 'Ant Design 的 Vue 实现',
    icon: '/icons/antdv.svg',
    downloads: '200k+/周',
    stars: '19k',
    npm: 'https://www.npmjs.com/package/ant-design-vue',
    github: 'https://github.com/vueComponent/ant-design-vue'
  }
])

const devTools = ref<EcoTool[]>([
  {
    name: 'VS Code',
    description: '支持 Vue 开发的轻量级代码编辑器',
    icon: '/icons/vscode.svg',
    platform: '跨平台',
    type: '编辑器',
    website: 'https://code.visualstudio.com/',
    install: 'https://code.visualstudio.com/Download'
  },
  {
    name: 'Vetur',
    description: 'VS Code 的 Vue 工具扩展',
    icon: '/icons/vetur.svg',
    platform: 'VS Code',
    type: '扩展',
    website: 'https://vuejs.github.io/vetur/',
    install: 'https://marketplace.visualstudio.com/items?itemName=octref.vetur'
  },
  {
    name: 'WebStorm',
    description: 'JetBrains 出品的智能 JavaScript IDE',
    icon: '/icons/webstorm.svg',
    platform: '跨平台',
    type: 'IDE',
    website: 'https://www.jetbrains.com/webstorm/',
    install: 'https://www.jetbrains.com/webstorm/download/'
  },
  {
    name: 'Nuxt.js',
    description: '直观的 Vue.js 框架',
    icon: '/icons/nuxt.svg',
    platform: '跨平台',
    type: '框架',
    website: 'https://nuxtjs.org/',
    github: 'https://github.com/nuxt/nuxt.js'
  }
])
</script>

<style lang="scss" scoped>
.ecosystem-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  color: var(--text-secondary);
  
  a {
    color: inherit;
    text-decoration: none;
    
    &:hover {
      color: var(--color-primary);
    }
  }
}

.header-content {
  text-align: center;
  margin-bottom: 3rem;
  
  h1 {
    font-size: 3rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 1rem;
  }
  
  p {
    font-size: 1.25rem;
    color: var(--text-secondary);
  }
}

.ecosystem-content {
  section {
    margin-bottom: 4rem;
    
    h2 {
      font-size: 2rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 2rem;
    }
  }
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
}

.tool-card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: var(--bg-secondary);
  border-radius: 0.75rem;
  border: 1px solid var(--border-color);
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
  
  .tool-icon {
    flex-shrink: 0;
    
    img {
      width: 64px;
      height: 64px;
      border-radius: 0.5rem;
    }
  }
  
  .tool-info {
    flex: 1;
    
    h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    
    p {
      color: var(--text-secondary);
      margin-bottom: 1rem;
      line-height: 1.5;
    }
    
    .tool-meta {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
      
      span {
        padding: 0.25rem 0.5rem;
        background: var(--bg-tertiary);
        border-radius: 0.25rem;
        font-size: 0.75rem;
        color: var(--text-secondary);
      }
    }
    
    .tool-actions {
      display: flex;
      gap: 0.5rem;
      
      a {
        padding: 0.5rem 1rem;
        background: var(--color-primary);
        color: white;
        text-decoration: none;
        border-radius: 0.375rem;
        font-size: 0.875rem;
        font-weight: 500;
        transition: background 0.2s;
        
        &:hover {
          background: var(--color-primary-dark);
        }
        
        &.github-link {
          background: #333;
          
          &:hover {
            background: #000;
          }
        }
        
        &.npm-link {
          background: #cb3837;
          
          &:hover {
            background: #a02622;
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .page-container {
    padding: 1rem;
  }
  
  .header-content h1 {
    font-size: 2rem;
  }
  
  .tools-grid {
    grid-template-columns: 1fr;
  }
  
  .tool-card {
    flex-direction: column;
    text-align: center;
    
    .tool-actions {
      justify-content: center;
    }
  }
}
</style>