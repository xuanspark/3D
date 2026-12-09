const startupMessage =
  'Printer is not ready The klippy host software is attempting to connect. Please retry in a few moments.'

const normalizeMessage = (message: string): string => message.replace(/\s+/g, '')

// 仅识别完整的固定提示，额外故障信息和未知消息均保留原文。
export const getKlippyMessageKey = (message: string): string | undefined => {
  const normalized = normalizeMessage(message)

  if (normalized === normalizeMessage(startupMessage)) return 'app.klippy.msg.startup'
  if (normalized === 'Klippynotconnected.') return 'app.klippy.msg.disconnected'
  if (normalized === 'Printerisready') return 'app.klippy.msg.ready'
  if (normalized === 'Unknown') return 'app.klippy.msg.unknown'

  return undefined
}

export const getKlippyStateKey = (state: string): string | undefined => {
  const normalized = state.toLowerCase()

  if (['startup', 'ready', 'disconnected', 'shutdown', 'error'].includes(normalized)) {
    return `app.klippy.state.${normalized}`
  }

  return undefined
}
