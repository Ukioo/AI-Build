<template>
  <div class="about-page">
    <div class="page-header">
      <h1>关于Vue3使用指南</h1>
      <p>现代化的Vue3学习平台</p>
    </div>
    
    <div class="page-content">
      <div class="about-section">
        <h2>项目简介</h2>
        <p>Vue3使用指南是一个专门为Vue3开发者打造的现代化学习平台，提供全面的教程、实战案例和API文档。</p>
        
        <h2>技术栈</h2>
        <ul>
          <li>Vue 3.4+ - 渐进式JavaScript框架</li>
          <li>TypeScript 5.3+ - 类型安全的JavaScript</li>
          <li>Vite 5.0+ - 现代化构建工具</li>
          <li>Pinia 2.x - 状态管理</li>
          <li>Vue Router 4.x - 路由管理</li>
        </ul>
        
        <h2>特性</h2>
        <ul>
          <li>📖 详细的教程和指南</li>
          <li>💻 交互式代码示例</li>
          <li>🔧 完整的API文档</li>
          <li>🌙 深色/浅色主题</li>
          <li>📱 响应式设计</li>
          <li>⚡ 快速搜索</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.about-page {
  padding: var(--spacing-xl);
  max-width: 800px;
  margin: 0 auto;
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

.about-section {
  h2 {
    font-size: var(--font-size-2xl);
    margin: var(--spacing-xl) 0 var(--spacing-md) 0;
    color: var(--color-text-primary);
  }
  
  p {
    color: var(--color-text-secondary);
    line-height: var(--line-height-relaxed);
    margin-bottom: var(--spacing-md);
  }
  
  ul {
    list-style: none;
    padding: 0;
    
    li {
      padding: var(--spacing-sm) 0;
      color: var(--color-text-secondary);
      line-height: var(--line-height-relaxed);
      
      &::before {
        content: "•";
        color: var(--color-primary);
        margin-right: var(--spacing-sm);
      }
    }
  }
}
</style>