import { getKlippyMessageKey, getKlippyStateKey } from '../klippy-status'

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
