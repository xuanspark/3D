import i18n, { loadLocaleMessagesAsync } from '@/plugins/i18n'
import { localizeKlippyMessage } from '../klippy-status'

describe('Backend diagnostic translations', () => {
  beforeEach(async () => {
    await loadLocaleMessagesAsync('zh-CN')
  })
  afterEach(async () => {
    await loadLocaleMessagesAsync('en')
  })

  const translate = (message: string) =>
    localizeKlippyMessage(message, 'zh-CN', (key, values) => i18n.t(key, values).toString())

  it('translates the complete heater shutdown shown in the screenshot', () => {
    const message = `Heater heater_bed not heating at expected rate
See the 'verify_heater' section in docs/Config_Reference.md
for the parameters that control this check.

Once the underlying issue is corrected, use the
"FIRMWARE_RESTART" command to reset the firmware, reload the
config, and restart the host software.
Printer is shutdown`
    const expected = `热床（heater_bed）未按预期升温，加热验证失败。
此检查的参数说明见 docs/Config_Reference.md 中的 verify_heater（加热器验证）章节。

排除故障后，使用“重启固件”（FIRMWARE_RESTART）重置固件、重新加载配置并重启控制服务。
打印机已故障停机。`
    expect(translate(message)).toBe(expected)
    expect(translate(message.replace(/\n/g, '\r\n')).replace(/\r\n/g, '\n')).toBe(expected)
  })

  it.each([
    [
      'Heater extruder not heating at expected rate',
      '喷头（extruder）未按预期升温，加热验证失败。'
    ],
    ['Heater chamber not heating at expected rate', '加热器“chamber”未按预期升温，加热验证失败。'],
    [
      'Requested temperature (300.0) out of range (0.0:275.0)',
      '请求温度（300.0）超出允许范围（0.0:275.0）。'
    ],
    ['Extrude below minimum temp', '当前温度低于最低挤出温度，无法挤出。'],
    [
      'Extrude only move too long (101.000mm vs 100.000mm)',
      '仅挤出动作的距离过长（请求：101.000mm，上限：100.000mm）。'
    ],
    [
      'Move exceeds maximum extrusion (0.800mm^2 vs 0.640mm^2)',
      '运动所需挤出截面积超过上限（请求：0.800mm^2，上限：0.640mm^2）。'
    ],
    [
      "See the 'min_extrude_temp' config option for details",
      '详细说明见配置参数“min_extrude_temp”。'
    ],
    [
      "Unable to read tmc uart 'stepper_x' register IFCNT",
      '无法通过 UART 读取驱动器“stepper_x”的寄存器 IFCNT。'
    ],
    [
      "Unable to write tmc uart 'stepper_y' register GCONF",
      '无法通过 UART 写入驱动器“stepper_y”的寄存器 GCONF。'
    ],
    [
      "Unable to write tmc spi 'stepper_z' register CHOPCONF",
      '无法通过 SPI 写入驱动器“stepper_z”的寄存器 CHOPCONF。'
    ],
    [
      "TMC 'stepper_x' reports error: DRV_STATUS: 00000002 ot=1",
      '驱动器“stepper_x”报告故障：DRV_STATUS: 00000002 ot=1'
    ],
    ["Option 'serial' in section 'mcu' must be specified", '必须填写配置节“mcu”中的参数“serial”。'],
    [
      "Unable to parse option 'max_temp' in section 'extruder'",
      '无法解析配置节“extruder”中的参数“max_temp”。'
    ],
    ["Option 'test' is not valid in section 'extruder'", '参数“test”不适用于配置节“extruder”。'],
    [
      "Option 'max_temp' in section 'extruder' must have minimum of 0",
      '配置节“extruder”中的参数“max_temp”必须大于或等于 0。'
    ],
    [
      "Option 'max_temp' in section 'extruder' must have maximum of 400",
      '配置节“extruder”中的参数“max_temp”必须小于或等于 400。'
    ],
    [
      "Option 'max_power' in section 'heater_bed' must be above 0",
      '配置节“heater_bed”中的参数“max_power”必须大于 0。'
    ],
    [
      "Option 'min_temp' in section 'extruder' must be below 300",
      '配置节“extruder”中的参数“min_temp”必须小于 300。'
    ],
    ["Section 'custom' is not a valid config section", '配置节“custom”无效。'],
    ["Include file '/tmp/设备.cfg' does not exist", '包含的配置文件“/tmp/设备.cfg”不存在。'],
    ["Recursive include of config file '/tmp/test.cfg'", '配置文件“/tmp/test.cfg”被循环引用。'],
    ['pin PA1 used multiple times in config', '引脚 PA1 在配置中被重复使用。'],
    ["Unknown pin chip name 'toolhead'", '未知的引脚芯片名称“toolhead”。'],
    [
      'Must home axis first: 10.000 20.000 0.000 [0.000]',
      '必须先对相应轴执行回零: 10.000 20.000 0.000 [0.000]'
    ],
    [
      'Move out of range: 400.000 0.000 0.000 [0.000]',
      '目标位置超出运动范围: 400.000 0.000 0.000 [0.000]'
    ],
    ['No trigger on x after full movement', '完成全部寻位行程后，“x”仍未触发。'],
    ['Endstop z still triggered after retract', '回退后限位开关“z”仍处于触发状态。'],
    ['Error during homing z: vendor fault 42', '“z”回零过程中发生错误：vendor fault 42'],
    ["MCU 'mcu' spontaneous restart", '控制板“mcu”发生意外重启。'],
    ["Attempt MCU 'mcu' restart failed", '尝试重启控制板“mcu”失败。'],
    ["Unable to configure MCU 'toolhead'", '无法配置控制板“toolhead”。'],
    ["MCU 'mcu' CRC does not match config", '控制板“mcu”的 CRC 校验值与配置不一致。'],
    ['Unknown command:"M999"', '未知指令：“M999”。'],
    ['Klippy not connected', '控制服务未连接。']
  ])('preserves diagnostic values: %s', (message, expected) => {
    expect(translate(message)).toBe(expected)
    expect(translate(message)).toBe(expected)
  })

  it('preserves unknown prefixes, custom diagnostic suffixes and other languages', () => {
    const message = 'Heater chamber not heating at expected rate: custom condition'
    expect(translate(message)).toBe(message)
    const original = "Unable to read tmc uart '<toolhead>' register IFCNT"
    expect(translate(original)).toContain('<toolhead>')
    expect(localizeKlippyMessage(original, 'en', () => 'unused')).toBe(original)
  })
})
