/** @vitest-environment jsdom */
import { shallowMount } from '@vue/test-utils'
import i18n, { loadLocaleMessagesAsync } from '@/plugins/i18n'
import FlashMessage from '../FlashMessage.vue'

describe('Localized error notifications', () => {
  beforeEach(async () => {
    await loadLocaleMessagesAsync('zh-CN')
  })
  afterEach(async () => {
    await loadLocaleMessagesAsync('en')
  })

  it('renders Chinese error text and preserves collapsed plain-text diagnostics', () => {
    const text = "Unable to read tmc uart '<toolhead>' register IFCNT"
    const wrapper = shallowMount(FlashMessage, {
      i18n,
      propsData: { type: 'error', text },
      stubs: ['v-snackbar', 'app-btn']
    })
    expect(wrapper.find('span').text()).toBe('无法通过 UART 读取驱动器“<toolhead>”的寄存器 IFCNT。')
    expect(wrapper.find('details span').text()).toBe(text)
    expect(wrapper.find('details').attributes('open')).toBeUndefined()
    expect(wrapper.find('toolhead').exists()).toBe(false)
    wrapper.destroy()
  })

  it.each(['success', 'warning'])('keeps %s notifications unchanged', type => {
    const text = 'Heater heater_bed not heating at expected rate'
    const wrapper = shallowMount(FlashMessage, {
      i18n,
      propsData: { type, text },
      stubs: ['v-snackbar', 'app-btn']
    })
    expect(wrapper.find('span').text()).toBe(text)
    expect(wrapper.find('details').exists()).toBe(false)
    wrapper.destroy()
  })
})
