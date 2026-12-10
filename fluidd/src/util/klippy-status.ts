import { diagnosticRules } from './klippy-diagnostic-rules'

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

type TranslateMessage = (key: string, values?: Record<string, string>) => string

// 只转换已确认语义的后端提示；设备名称、参数、错误码和未知诊断保持原样。
const messageRules: [RegExp, string][] = [
  ...diagnosticRules,
  [
    /Once the underlying issue is corrected, use the\s+"FIRMWARE_RESTART" command to reset the firmware, reload the\s+config, and restart the host software\./g,
    'firmware_restart'
  ],
  [
    /Once the underlying issue is corrected, use the "RESTART"\s+command to reload the config and restart the host software\./g,
    'host_restart'
  ],
  [/^mcu '([^'\r\n]+)': Unable to connect[ \t\r]*$/gm, 'mcu_connect'],
  [/^Unable to connect to MCU '([^'\r\n]+)'[ \t\r]*$/gm, 'mcu_connect'],
  [/^Lost communication with MCU '([^'\r\n]+)'[ \t\r]*$/gm, 'mcu_lost'],
  [/^Error configuring printer[ \t\r]*$/gm, 'configuration_error'],
  [/^Printer is shutdown[ \t\r]*$/gm, 'shutdown'],
  [/^Printer is halted[ \t\r]*$/gm, 'halted'],
  [/^MCU Protocol error[ \t\r]*$/gm, 'protocol_error'],
  [/^MCU '([^'\r\n]+)' shutdown: /gm, 'mcu_shutdown'],
  [/^Previous MCU '([^'\r\n]+)' shutdown: /gm, 'mcu_previous_shutdown'],
  [/\bADC out of range\b/g, 'adc_range'],
  [/\bTimer too close\b/g, 'timer_close'],
  [/\bRescheduled timer in the past\b/g, 'timer_past'],
  [/\bStepper too far in past\b/g, 'stepper_past'],
  [/\bCommand request\b/g, 'command_request'],
  [
    /This is frequently caused by running an older version of the\s+firmware on the MCU\(s\)\. Fix by recompiling and flashing the\s+firmware\./g,
    'protocol_hint'
  ],
  [
    /This often indicates the host computer is overloaded\. Check\s+for other processes consuming excessive CPU time, high swap\s+usage, disk errors, overheating, unstable voltage, or\s+similar system problems on the host computer\./g,
    'overload_hint'
  ],
  [
    /This is generally indicative of an intermittent\s+communication failure between micro-controller and host\./g,
    'connection_hint'
  ],
  [
    /This generally occurs when a heater temperature exceeds\s+its configured min_temp or max_temp\./g,
    'temperature_hint'
  ],
  [
    /This generally occurs when the micro-controller has been\s+requested to step at a rate higher than it is capable of\s+obtaining\./g,
    'stepper_hint'
  ],
  [
    /This generally occurs in response to an M112 G-Code command\s+or in response to an internal error in the host software\./g,
    'shutdown_hint'
  ],
  [/^Your Klipper version is: (.+)$/gm, 'host_version'],
  [/^MCU\(s\) which should be updated:[ \t\r]*$/gm, 'update_mcus'],
  [/^Up-to-date MCU\(s\):[ \t\r]*$/gm, 'updated_mcus']
]

export const localizeKlippyMessage = (
  message: string,
  locale: string,
  translate: TranslateMessage
): string => {
  const key = getKlippyMessageKey(message)
  if (key) return translate(key)
  if (locale !== 'zh-CN') return message

  return messageRules.reduce((text, [pattern, name]) => {
    return text.replace(pattern, (...args: (string | number)[]) => {
      const values: Record<string, string> = {}
      args.slice(1, -2).forEach((value, index) => {
        values[index === 0 ? 'value' : `value${index + 1}`] = String(value)
      })
      return translate(`app.klippy.diagnostic.${name}`, values)
    })
  }, message)
}
