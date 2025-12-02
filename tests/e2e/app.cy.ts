describe('Vue3 Guide Website E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display homepage correctly', () => {
    cy.contains('现代化的Vue3学习平台')
    cy.contains('开始学习')
    cy.contains('查看示例')
  })

  it('should navigate to guide page', () => {
    cy.contains('开始学习').click()
    cy.url().should('include', '/guide')
    cy.contains('使用指南')
  })

  it('should toggle theme', () => {
    // 找到主题切换按钮
    cy.get('[title*="切换"]').first().click()
    
    // 验证主题变化
    cy.get('html').should('have.class', 'theme-dark')
    
    // 再次点击切换回来
    cy.get('[title*="切换"]').first().click()
    cy.get('html').should('have.class', 'theme-light')
  })

  it('should open and close sidebar', () => {
    // 测试侧边栏切换
    cy.get('.sidebar-toggle').click()
    cy.get('.app-layout').should('have.class', 'sidebar-collapsed')
    
    cy.get('.sidebar-toggle').click()
    cy.get('.app-layout').should('not.have.class', 'sidebar-collapsed')
  })

  it('should search functionality work', () => {
    // 测试搜索功能
    cy.get('.search-input').type('Vue3')
    cy.get('.search-results').should('be.visible')
  })

  it('should navigate through different pages', () => {
    // 测试导航
    const pages = [
      { link: '/guide', title: '使用指南' },
      { link: '/examples', title: '代码示例' },
      { link: '/api', title: 'API文档' },
      { link: '/about', title: '关于' }
    ]

    pages.forEach(page => {
      cy.visit(page.link)
      cy.contains(page.title)
    })
  })

  it('should handle 404 page', () => {
    cy.visit('/non-existent-page')
    cy.contains('404')
    cy.contains('页面未找到')
    cy.contains('返回首页').click()
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('should be responsive', () => {
    // 测试响应式设计
    cy.viewport('iphone-6')
    cy.get('.app-layout').should('be.visible')
    
    cy.viewport('ipad-2')
    cy.get('.app-layout').should('be.visible')
    
    cy.viewport(1920, 1080)
    cy.get('.app-layout').should('be.visible')
  })
})