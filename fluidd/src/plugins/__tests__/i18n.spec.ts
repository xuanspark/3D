import i18n, { getStartingLocale, loadLocaleMessagesAsync } from '../i18n'

describe('getStartingLocale', () => {
  const originalLanguages = Object.getOwnPropertyDescriptor(
    navigator.constructor.prototype,
    'languages'
  )

  const setNavigatorLanguages = (languages: string[]) => {
    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      value: languages
    })
  }

  afterEach(() => {
    if (originalLanguages) {
      Object.defineProperty(navigator.constructor.prototype, 'languages', originalLanguages)
    }

    Reflect.deleteProperty(navigator, 'languages')
  })

  it.each([
    [['zh-CN', 'en-US'], 'zh-CN'],
    [['zh-HK'], 'zh-HK'],
    [['pt-BR'], 'pt-BR'],
    [['de'], 'de'],
    [['fr-CA'], 'fr']
  ])('matches the full locale code before the language (%j)', (languages, expected) => {
    setNavigatorLanguages(languages)

    expect(getStartingLocale()).toBe(expected)
  })

  it('falls back to the language when the full code is unsupported', () => {
    setNavigatorLanguages(['pt-PT'])

    expect(getStartingLocale()).toBe('pt')
  })

  it('normalizes the casing of the matched code', () => {
    setNavigatorLanguages(['zh-hk'])

    expect(getStartingLocale()).toBe('zh-HK')
  })

  it.each([
    [['pt_BR'], 'pt-BR'],
    [['zh_CN'], 'zh-CN']
  ])('takes the underscore form of a locale code (%j)', (languages, expected) => {
    setNavigatorLanguages(languages)

    expect(getStartingLocale()).toBe(expected)
  })

  it('walks the preferences in order until one is supported', () => {
    setNavigatorLanguages(['nb-NO', 'de-DE'])

    expect(getStartingLocale()).toBe('de')
  })

  it.each([[['xx-YY']], [[]]])(
    'falls back to english when nothing is supported (%j)',
    languages => {
      setNavigatorLanguages(languages)

      expect(getStartingLocale()).toBe('en')
    }
  )
})

describe('project connection translations', () => {
  afterEach(async () => {
    await loadLocaleMessagesAsync('en')
  })

  it('loads Chinese connection messages and keeps upstream translations', async () => {
    await loadLocaleMessagesAsync('zh-CN')

    expect(i18n.t('app.socket.msg.retrying_in', { seconds: 5 })).toBe(
      '暂时无法连接通信服务，将在 5 秒后重试。'
    )
    expect(i18n.t('app.general.btn.socket_retry_now')).toBe('立即重试')
    expect(i18n.t('app.general.btn.socket_reconnect')).toBe('重新连接')
    expect(i18n.t('app.klippy.msg.startup')).toBe(
      '打印机未就绪，Klipper 正在尝试连接，请稍后重试。'
    )
  })

  it('preserves translations across locale switches', async () => {
    await loadLocaleMessagesAsync('zh-CN')
    await loadLocaleMessagesAsync('en')
    expect(i18n.t('app.klippy.state.ready')).toBe('Ready')
    await loadLocaleMessagesAsync('zh-CN')
    expect(i18n.t('app.klippy.state.ready')).toBe('已就绪')
  })
})
