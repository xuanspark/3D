// 补齐上游简体中文缺项，协议名、设备标识及占位参数保持不变。
export const chineseMessages = {
  app: {
    peripherals: {
      serial: '串口', usb: 'USB 设备', video: '视频设备', can: 'CAN 设备',
      device_path: '设备路径', path_by_id: '设备标识路径', path_by_hardware: '硬件路径',
      driver_name: '驱动名称', usb_location: 'USB 位置', protocol: '协议',
      class: '设备类别', device_name: '设备名称', libcamera_id: '摄像头标识'
    },
    klippy: {
      title: '打印机状态',
      original_message: '查看原始诊断信息',
      diagnostic: {
        bed_heating: '热床（heater_bed）未按预期升温，加热验证失败。',
        extruder_heating: '喷头（extruder）未按预期升温，加热验证失败。',
        heater_heating: '加热器“{value}”未按预期升温，加热验证失败。',
        verify_heater_hint: '此检查的参数说明见 docs/Config_Reference.md 中的 verify_heater（加热器验证）章节。',
        temperature_range: '请求温度（{value}）超出允许范围（{value2}）。',
        cold_extrusion: '当前温度低于最低挤出温度，无法挤出。',
        extrusion_distance: '仅挤出动作的距离过长（请求：{value}，上限：{value2}）。',
        extrusion_limit: '运动所需挤出截面积超过上限（请求：{value}，上限：{value2}）。',
        config_hint: '详细说明见配置参数“{value}”。',
        tmc_uart_read: '无法通过 UART 读取驱动器“{value}”的寄存器 {value2}。',
        tmc_uart_write: '无法通过 UART 写入驱动器“{value}”的寄存器 {value2}。',
        tmc_spi_write: '无法通过 SPI 写入驱动器“{value}”的寄存器 {value2}。',
        tmc_error: '驱动器“{value}”报告故障：{value2}',
        option_missing: '必须填写配置节“{value2}”中的参数“{value}”。',
        option_parse: '无法解析配置节“{value2}”中的参数“{value}”。',
        option_invalid: '参数“{value}”不适用于配置节“{value2}”。',
        option_min: '配置节“{value2}”中的参数“{value}”必须大于或等于 {value3}。',
        option_max: '配置节“{value2}”中的参数“{value}”必须小于或等于 {value3}。',
        option_above: '配置节“{value2}”中的参数“{value}”必须大于 {value3}。',
        option_below: '配置节“{value2}”中的参数“{value}”必须小于 {value3}。',
        section_invalid: '配置节“{value}”无效。',
        include_missing: '包含的配置文件“{value}”不存在。',
        include_recursive: '配置文件“{value}”被循环引用。',
        pin_duplicate: '引脚 {value} 在配置中被重复使用。',
        pin_chip: '未知的引脚芯片名称“{value}”。',
        home_first: '必须先对相应轴执行回零',
        move_range: '目标位置超出运动范围',
        home_no_trigger: '完成全部寻位行程后，“{value}”仍未触发。',
        home_still_triggered: '回退后限位开关“{value}”仍处于触发状态。',
        home_error: '“{value}”回零过程中发生错误：',
        mcu_spontaneous: '控制板“{value}”发生意外重启。',
        mcu_restart_failed: '尝试重启控制板“{value}”失败。',
        mcu_configure: '无法配置控制板“{value}”。',
        mcu_crc: '控制板“{value}”的 CRC 校验值与配置不一致。',
        unknown_command: '未知指令：“{value}”。',
        klippy_disconnected: '控制服务未连接。',
        firmware_restart: '排除故障后，使用“重启固件”（FIRMWARE_RESTART）重置固件、重新加载配置并重启控制服务。',
        host_restart: '排除故障后，使用“重启控制服务”（RESTART）重新加载配置并重启控制服务。',
        mcu_connect: '无法连接控制板“{value}”。',
        mcu_lost: '与控制板“{value}”的通信已中断。',
        configuration_error: '打印机配置失败。',
        shutdown: '打印机已故障停机。',
        halted: '打印机已停止。',
        protocol_error: '控制板通信协议不兼容。',
        mcu_shutdown: '控制板“{value}”已停机：',
        mcu_previous_shutdown: '控制板“{value}”此前已停机：',
        adc_range: '温度采样值超出范围',
        timer_close: '定时任务间隔过短',
        timer_past: '重新调度的定时任务已过期',
        stepper_past: '步进任务调度严重超时',
        command_request: '收到停机请求',
        protocol_hint: '这通常是因为控制板固件版本过旧，请核对版本后重新编译并刷写匹配的固件。',
        overload_hint: '这通常表示主机负载过高。请检查处理器占用、交换空间使用、磁盘错误、过热或电压不稳定等问题。',
        connection_hint: '这通常表示控制板与主机之间发生间歇性通信故障。',
        temperature_hint: '这通常发生在加热器温度超出所配置的 min_temp 或 max_temp 范围时。',
        stepper_hint: '这通常表示请求的步进频率超过了控制板的处理能力。',
        shutdown_hint: '这通常由 M112 急停指令或控制服务内部错误触发。',
        host_version: '当前 Klipper 版本：{value}',
        update_mcus: '需要更新的控制板：',
        updated_mcus: '已是最新版本的控制板：'
      }
    },
    afc: {
      AfcSettings: '自动换料设置',
      BedTemp: '热床温度',
      BedTempSubtitle: '此耗材的热床温度，单位为 ℃。',
      BrushNozzle: '清洁喷嘴',
      BufferDisabled: '缓冲器未启用',
      BypassActive: '旁路中已装入耗材，换料功能已停用！',
      Calibrate: '校准',
      Cancel: '取消',
      CaptureTd: '采集透光距离',
      ClearSpoolId: '清除已分配的料盘编号',
      DebugJson: '调试数据（JSON）',
      Detected: '已检测到',
      EjectFilament: '退出耗材',
      Ejecting: '正在退料',
      Empty: '空',
      Error: '错误',
      ExtruderTemp: '挤出机温度',
      ExtruderTempSubtitle: '此耗材的挤出机温度，单位为 ℃。',
      FilamentForLane: '{name} 的耗材',
      Functions: '功能',
      Headline: '自动换料',
      Hub: '汇流器',
      HubLoad: '汇流器进料',
      Idle: '空闲',
      InfiniteSpoolDescription: '{name} 耗尽后接续进料的通道',
      InfiniteSpoolHeadline: '自动续料',
      Initialized: '已初始化',
      LaneControls: '通道控制',
      LaneLoaded: '已进料通道',
      LaneLoadedNone: '无',
      LaneMapping: '通道映射',
      LaneMappingToCommand: '将 {name} 重新映射到工具指令',
      LedOff: '关闭指示灯',
      LedOn: '开启指示灯',
      LoadedInLane: '已装入 {lane}',
      Loading: '正在进料',
      LoadLane: '通道进料',
      ManualEntry: '手动输入',
      Material: '材料',
      MaterialSubtitle: '例如 ABS、PETG、PLA 等。',
      Moving: '正在移动',
      ParkNozzle: '停放喷嘴',
      PostExtruderSensor: '挤出机后传感器',
      PreExtruderSensor: '挤出机前传感器',
      PrepDetected: '已检测到耗材，尚未进料',
      Printing: '正在打印',
      PrintStartDialog: {
        AutoMap: '自动映射',
        AutoMapNoLanes: '没有已装入耗材的通道',
        AutoMapUnchanged: '通道已与文件匹配',
        AutoMapUnmapped: '没有可分配给 {tools} 的已装料通道',
        StartJob: '开始任务',
        Title: '自动换料通道分配',
        NoLane: '无通道',
        NoLaneMapped: '尚未为 {tool} 映射通道',
        NoFilamentLoaded: '{lane} 中尚未装入耗材',
        FilamentTypeMismatch: '耗材类型不匹配：文件需要 {file}，通道中为 {lane}',
        FilamentWeightNotEnough: '通道 {lane} 耗材不足：需要 {required}，剩余 {available}',
        Question: '是否开始打印 {filename}？',
        QuestionWithSpool: '是否使用当前料盘开始打印 {filename}？',
        SpoolId: '编号 #{id}',
        SpoolWeightRemaining: '剩余 {remaining} g（已用 {used} g）',
        LaneWeightRemaining: '剩余重量 {weight} g'
      },
      RammingSensor: '压料传感器',
      Restoring: '正在恢复',
      SelectTool: '选择工具',
      SetSpool: '设置料盘',
      Settings: '设置',
      SettingsDialog: {
        BowdenLength: '导料管长度',
        BowdenLengthDescription: '汇流器与工具头之间的导料管长度。',
        DistHub: '到汇流器的距离',
        DistHubDescription: '通道挤出齿轮到汇流器的距离，单位为 mm。',
        Help: '帮助',
        Length: '长度',
        LoadUnloadLane: '通道进料／退料',
        LoadUnloadLaneDescription: '点击按钮，将耗材从通道送入挤出机或从挤出机退出。',
        SaveExtruderValues: '保存挤出机参数',
        SaveExtruderValuesDescription: '将当前挤出机参数写入对应配置文件。',
        SaveHubDist: '保存通道参数',
        SaveHubDistDescription: '将此通道的参数保存到配置文件。',
        SensorAfterExtruder: '挤出机后传感器',
        SettingsForTitle: '{name} 的设置',
        ToolSensorAfterExtruder: '挤出机后工具传感器',
        ToolSensorAfterExtruderDescription: '挤出齿轮到 tool_end 传感器的距离，单位为 mm；用于传感器不再触发后，将耗材退出挤出齿轮。',
        ToolStn: '工具进料长度',
        ToolStnDescriptionWithEndSensor: 'tool_end 传感器到熔融区起点的距离，单位为 mm。',
        ToolStnDescriptionWithoutEndSensor: 'tool_start 传感器到熔融区起点的距离，单位为 mm。',
        ToolStnDescriptionWithRamming: '挤出齿轮到熔融区起点的距离，单位为 mm。',
        ToolStnUnload: '工具退料长度',
        ToolStnUnloadDescription: '从工具退出耗材所需的回抽距离，单位为 mm。',
        WriteToFile: '写入文件'
      },
      SettingsForLane: '{lane} 的设置',
      ShowFilamentName: '显示耗材名称',
      ShowLaneInfinite: '显示自动续料按钮',
      ShowTool: '显示工具“{name}”',
      ShowUnit: '显示单元“{name}”',
      ShowUnitIcons: '显示单元图标',
      ShowTd1Color: '显示 TD-1 颜色',
      ToolSwap: '正在切换工具头',
      ToolPickup: '正在拾取工具头',
      ToolDock: '正在停靠工具头',
      Unloading: '正在退料',
      UnloadLane: '通道退料',
      UnselectTool: '取消选择工具',
      Weight: '重量',
      WeightRemaining: '剩余 {weight} g',
      WeightSubtitle: '耗材重量，单位为 g（不含料盘）。',
      WeightUsed: '已用 {weight} g'
    },
    bedmesh: { label: { base: '基准' } },
    endpoint: {
      error: {
        mixed_content: '当前页面使用 HTTPS，但此地址使用 HTTP，浏览器会阻止不安全的混合连接。请使用 HTTPS 地址，或通过 HTTP 打开本界面。',
        websocket_failed: '服务器的 HTTP 响应正常，但 WebSocket 连接失败。若使用反向代理，请检查是否正确转发 WebSocket 升级请求。'
      }
    },
    file_system: {
      msg: { upload_failed: '无法上传 {filepath}' },
      title: { save_as: '另存为' },
      tooltip: { items_count: '{count} 项 | {count} 项' }
    },
    gcode: {
      label: {
        color_by_fan: '风扇转速（%）',
        color_by_feature: '特征类型',
        color_by_speed: '速度（mm/s）',
        color_by_temp: '温度（℃）',
        color_by_tool: '工具'
      },
      role: {
        bridge_infill: '桥接填充', custom: '自定义', external_perimeter: '外壁',
        gap_fill: '缝隙填充', internal_infill: '内部填充', ironing: '熨烫',
        none: '未知', overhang_perimeter: '悬垂轮廓', perimeter: '轮廓',
        skirt: '裙边／边缘', solid_infill: '实心填充', support_material: '支撑',
        support_material_interface: '支撑接触面', top_solid_infill: '顶部实心填充',
        wipe_tower: '擦拭塔'
      }
    },
    general: {
      btn: {
        clear: '清除', export_csv: '导出 CSV', multiply: '增加副本',
        open_online_docs: '打开在线文档', reset_to_default: '恢复默认',
        scroll_to_latest: '滚动到最新内容', socket_retry_now: '立即重试',
        restart_firmware: '重启固件', restart_service_klipper: '重启控制服务',
        klippy_log: '下载控制服务日志', moonraker_log: '下载通信服务日志'
      },
      label: {
        environment_facing: '后置摄像头', minimum_cruise_ratio: '最小巡航比例',
        no_data: '暂无数据', park_toolhead: '停放工具头', toolchange: '更换工具', part_fan: '模型冷却风扇',
        moonraker: '通信服务'
      },
      msg: {
        saved: '已保存！',
        gcode_preview_failed: 'G-code 文件预览失败！',
        gcode_preview_truncated: 'G-code 文件过大，仅预览部分内容',
        throttled_warning: '这可能导致系统降频，并造成打印失败'
      },
      table: {
        footer: {
          item_range: '第 %{pageStart}—%{pageStop} 项，共 %{itemsLength} 项',
          item_range_loaded: '第 %{pageStart}—%{pageStop} 项，已加载 %{itemsLength} 项'
        },
        header: {
          printer_model: '打印机型号', printer_variant: '打印机变型',
          printer_vendor: '打印机厂商', profile_version: '配置版本'
        }
      }
    },
    history: {
      msg: { export_failed: '打印历史导出失败' },
      tooltip: { help: '连接时仅加载最近的任务，点击“加载全部”可获取完整历史。' }
    },
    job_queue: {
      title: { multiply_job: '增加任务副本 | 增加任务副本' },
      tooltip: { help: '从任务列表拖入文件可加入队列<br>上下拖动任务可调整队列顺序' }
    },
    setting: {
      camera_type_options: {
        html_video: 'HTML 视频', jmuxer_stream: '原始 H.264 视频流（jMuxer）',
        uv4l_mjpeg_stream: 'UV4L-MJPEG 视频流',
        webrtc_mediamtx: 'WebRTC 视频（MediaMTX）',
        webrtc_camera_streamer: 'WebRTC 视频（camera-streamer）',
        webrtc_go2rtc: 'WebRTC 视频（go2rtc）'
      },
      label: {
        sensor_color: '传感器颜色', thermal_chart_smoothing: '温度曲线平滑',
        fps_target: '目标帧率', thermal_preset_gcode: 'G-code 指令'
      },
      tooltip: {
        theme_disclaimer: '主题中的品牌名称与标志归相应权利人所有，并已获得使用许可。<br>这些主题并非由品牌官方维护；相关问题请联系 Fluidd 团队。<br>品牌名称和标志仅用于装饰，不代表官方关联或背书。'
      }
    },
    socket: {
      msg: {
        retrying_in: '暂时无法连接通信服务，将在 {seconds} 秒后重试。',
        stalled: '正在等待通信服务响应…',
        unable_to_connect: '无法连接通信服务，请检查服务状态和网络后重试。'
      }
    },
    system_info: {
      label: {
        application: '应用程序', constants: '常量', devices: '设备', last_stats: '最近统计',
        build_configuration: '编译配置', non_critical_connection: '非关键连接', cpu_desc: '处理器'
      }
    },
    tool: {
      title: { screws_tilt_adjust: '调平螺丝调整' },
      tooltip: { extruding: '正在挤出', retracting: '正在回抽', select_tool: '选择工具 %{tool}' }
    },
    firmware: {
      btn: { refresh: '刷新', update: '更新', update_all: '全部更新', view: '查看固件' },
      label: {
        enable_notifications: '启用通知', host: '控制服务',
        host_hint: '将 MCU 固件与此版本进行比较', loading: '正在检查固件…',
        malformed_status: '固件代理返回了无法识别的状态数据。',
        not_running: 'aldis 固件代理尚未运行，请从主机菜单的服务列表中启动 aldis 服务。',
        restart_pending_hint: '请从主机菜单的服务列表中重启 Klipper。',
        status_error: '无法读取固件状态：%{message}。请刷新重试。', unknown_version: '未知',
        unsupported_api: '当前 Fluidd 不支持 aldis API 版本 %{version}。',
        updates_available: '有可用固件更新'
      },
      state: {
        current: '已是最新', externally_managed: '外部管理', indeterminate: '无法确定',
        not_identified: '未识别', not_responding: '未响应', unsupported_legacy: '旧版固件',
        unsupported_mcu: '不支持', update_available: '可更新'
      },
      status: {
        finished: '固件更新完成', lost_run: '无法继续跟踪更新任务，请查看 logs/aldis 下的运行日志。',
        updating: '正在更新固件…'
      },
      title: '固件更新'
    },
    version: { label: { packages: '{count} 个软件包 | {count} 个软件包' } },
    spoolman: {
      btn: { select: '选择 | 为 {macro} 选择' },
      title: { spool_selection: '选择料盘 | 为宏 {macro} 选择料盘', spoolman: '耗材管理' },
      label: { active_spool: '当前料盘' },
      msg: {
        live_updates: {
          cors: '耗材管理实时更新不可用：Spoolman 拒绝了当前页面来源，请调整其跨域访问配置。',
          mixed_content: '耗材管理实时更新不可用：当前页面使用 HTTPS，但 Spoolman 地址使用 HTTP，浏览器阻止了连接。',
          unreachable: '耗材管理实时更新不可用：浏览器无法直接访问 Spoolman 服务器。',
          failed: '耗材管理实时更新不可用：连接 Spoolman 失败，原因未知。'
        }
      }
    },
    mmu: {
      btn: {
        change_tool: '更换工具', unlock: '解锁', up: '上移', down: '下移', move: '移动',
        grip: '夹紧', release: '松开', reset: '重置'
      },
      title: { headline: '多耗材单元', recover_state: '修复多耗材单元状态（故障恢复）' },
      label: {
        clog_tangle_detection: '堵塞／缠绕检测', reset: '重置', leds: '指示灯', guard: '保护',
        all_tools: '全部工具', ok: '正常', drying: '正在烘干', heater: '加热器',
        drying_queued: '等待烘干', drying_complete: '烘干完成', drying_cancelled: '烘干已取消',
        active: '已启用', auto: '自动', bypass: '旁路', clog: '堵塞', compression: '压缩',
        encoder: '编码器', entry: '入口', exit: '出口', extruder: '挤出机',
        filament_position: '耗材位置', flow: '流量', gear: '齿轮', last_error: '最近错误',
        neutral: '中立', pre_gate: '入口前', status: '状态', tangle: '缠绕', tension: '张力',
        tool: '工具', toolhead: '工具头', tools: '工具', spoolman: '耗材管理', spoolman_id: '料盘编号'
      },
      msg: { recover_filament_position: '恢复耗材位置' },
      setting: {
        large_filament_status: '放大耗材状态', show_name: '显示单元名称', show_climate: '显示温湿度信息'
      }
    },
    beacon: {
      label: { active: '已启用', model_name: '模型名称', remove_model: '移除 %{name} 模型' },
      msg: {
        hint: '另存为 %{name} 以外的名称时，可同时移除原有的 %{name} 模型',
        not_found: '未找到已有的 Beacon 模型。'
      },
      tooltip: { delete: '删除模型', load: '加载模型' }
    },
    database: { msg: { not_found: '未找到数据库备份。' } }
  }
}
