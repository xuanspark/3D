import type { LocaleMessages } from 'vue-i18n'

// 本项目的补充翻译独立维护，保留上游语言文件。
export const projectMessages: LocaleMessages = {
  en: {
    app: {
      general: {
        msg: { saved: 'Saved!' },
        btn: { klippy_log: 'Download Klipper log', moonraker_log: 'Download Moonraker log' },
        label: { part_fan: 'Part fan' }
      },
      mmu: { label: { guard: 'Guard' } },
      peripherals: {
        serial: 'Serial', usb: 'USB', video: 'Video', can: 'CAN',
        device_path: 'Device path', path_by_id: 'Path by ID', path_by_hardware: 'Hardware path',
        driver_name: 'Driver name', usb_location: 'USB location', protocol: 'Protocol',
        class: 'Device class', device_name: 'Device name', libcamera_id: 'Libcamera ID'
      },
      klippy: {
        title: 'Klipper status',
        original_message: 'Original diagnostic message',
        state: {
          startup: 'Connecting',
          ready: 'Ready',
          disconnected: 'Disconnected',
          shutdown: 'Shutdown',
          error: 'Error'
        },
        msg: {
          startup: 'Printer is not ready. Klipper is attempting to connect. Please retry shortly.',
          disconnected: 'Klipper is disconnected. Please check the printer connection.',
          ready: 'Printer is ready',
          unknown: 'Printer status is unknown.'
        }
      }
    }
  },
  'zh-CN': {
    app: {
      general: {
        btn: {
          socket_retry_now: '立即重试'
        }
      },
      socket: {
        msg: {
          connecting: '正在连接通信服务，请稍候…',
          no_connection: '通信连接已断开，请检查通信服务和网络后重新连接。',
          retrying_in: '暂时无法连接通信服务，将在 {seconds} 秒后重试。',
          stalled: '正在等待通信服务响应…',
          unable_to_connect: '无法连接通信服务，请检查服务状态和网络后重试。'
        }
      },
      klippy: {
        state: {
          startup: '正在连接',
          ready: '已就绪',
          disconnected: '未连接',
          shutdown: '故障停机',
          error: '发生错误'
        },
        msg: {
          startup: '打印机未就绪，Klipper 正在尝试连接，请稍后重试。',
          disconnected: '打印机未连接，请检查 Klipper 服务及设备连接。',
          ready: '打印机已就绪',
          unknown: '暂时无法获取打印机状态。'
        }
      }
    }
  }
}
