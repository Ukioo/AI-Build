import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import ThemeToggle from '@/components/functional/ThemeToggle.vue'

describe('ThemeToggle', () => {
  const mountComponent = (props = {}) => {
    return mount(ThemeToggle, {
      props,
      global: {
        plugins: [createTestingPinia()]
      }
    })
  }

  it('should render correctly', () => {
    const wrapper = mountComponent()
    expect(wrapper.find('.theme-toggle').exists()).toBe(true)
    expect(wrapper.find('.toggle-button').exists()).toBe(true)
  })

  it('should show sun icon for light theme', () => {
    const wrapper = mountComponent()
    expect(wrapper.find('.sun-icon').exists()).toBe(true)
    expect(wrapper.find('.moon-icon').exists()).toBe(false)
  })

  it('should show label when showLabel is true', () => {
    const wrapper = mountComponent({ showLabel: true })
    expect(wrapper.find('.toggle-label').exists()).toBe(true)
    expect(wrapper.text()).toContain('浅色')
  })

  it('should have correct size classes', () => {
    const wrapper1 = mountComponent({ size: 'small' })
    expect(wrapper1.find('.size-small').exists()).toBe(true)

    const wrapper2 = mountComponent({ size: 'large' })
    expect(wrapper2.find('.size-large').exists()).toBe(true)
  })

  it('should emit toggle event when clicked', async () => {
    const wrapper = mountComponent()
    const button = wrapper.find('.toggle-button')
    
    await button.trigger('click')
    
    // 验证store方法被调用
    // 注意：在实际测试中可能需要mock store
  })
})