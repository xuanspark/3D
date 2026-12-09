import i18n, { loadLocaleMessagesAsync } from '@/plugins/i18n'
import { getKlippyMessageKey, getKlippyStateKey, localizeKlippyMessage } from '../klippy-status'

describe('Klippy connection messages', () => {
  const startup = `
Printer is not ready
The klippy host software is attempting to connect.  Please
retry in a few moments.
`

  it('recognizes the multiline startup message', () => {
    expect(getKlippyMessageKey(startup)).toBe('app.klippy.msg.startup')
  })

  it('recognizes startup text with missing whitespace', () => {
    expect(getKlippyMessageKey(startup.replace(/\s+/g, ''))).toBe('app.klippy.msg.startup')
  })

  it('keeps additional diagnostic details instead of replacing the whole message', () => {
    expect(getKlippyMessageKey(`${startup}\nMCU shutdown: ADC out of range`)).toBeUndefined()
    expect(getKlippyMessageKey("Unable to connect to MCU 'mcu'\nCheck CAN wiring")).toBeUndefined()
  })

  it('handles formatted state names without translating unknown states', () => {
    expect(getKlippyStateKey('Startup')).toBe('app.klippy.state.startup')
    expect(getKlippyStateKey('Shutdown')).toBe('app.klippy.state.shutdown')
    expect(getKlippyStateKey('Custom state')).toBeUndefined()
  })
})

describe('Chinese backend diagnostics', () => {
  beforeEach(async () => {
    await loadLocaleMessagesAsync('zh-CN')
  })
  afterEach(async () => {
    await loadLocaleMessagesAsync('en')
  })

  const translate = (key: string, values?: Record<string, string>) => i18n.t(key, values).toString()
  const connectionError = `mcu 'mcu': Unable to connect
Once the underlying issue is corrected, use the
"FIRMWARE_RESTART" command to reset the firmware, reload the
config, and restart the host software.
Error configuring printer`

  it('translates the real connection error and retains the restart command', () => {
    expect(localizeKlippyMessage(connectionError, 'zh-CN', translate)).toBe(
      '无法连接控制板“mcu”。\n排除故障后，使用“重启固件”（FIRMWARE_RESTART）重置固件、重新加载配置并重启控制服务。\n打印机配置失败。'
    )
  })

  it('keeps the original diagnostics when using another language', () => {
    expect(localizeKlippyMessage(connectionError, 'en', translate)).toBe(connectionError)
  })

  it('preserves additional unknown diagnostics and device identifiers verbatim', () => {
    const original = "Lost communication with MCU '<toolhead>'\nCAN_UUID=abc123\nVendor error 42"
    expect(localizeKlippyMessage(original, 'zh-CN', translate)).toBe(
      '与控制板“<toolhead>”的通信已中断。\nCAN_UUID=abc123\nVendor error 42'
    )
  })

  it('translates shutdown reasons and keeps temperature limits', () => {
    const message =
      "MCU 'mcu' shutdown: ADC out of range\nThis generally occurs when a heater temperature exceeds\nits configured min_temp or max_temp.\nPrinter is shutdown"
    expect(localizeKlippyMessage(message, 'zh-CN', translate)).toBe(
      '控制板“mcu”已停机：温度采样值超出范围\n这通常发生在加热器温度超出所配置的 min_temp 或 max_temp 范围时。\n打印机已故障停机。'
    )
  })

  it('does not corrupt unrecognized messages', () => {
    const message = 'Custom diagnostic <none> at /tmp/error.log\nError 123'
    expect(localizeKlippyMessage(message, 'zh-CN', translate)).toBe(message)
  })
})
