# 8104 主控连接修复说明

主机通过 USB 接口连接控制板。

## 需求与任务状态

用户已确认补齐8104主控连接所需配置，目标地址为192.168.2.6。

- [✓] 核对USB透传、CAN接口及Klipper连接错误。
- [✓] 安装持久化CAN配置，恢复主控连接。
- [✓] 通过驱动重新绑定验证接口自动启用。
- [✓] 验证后端ready及网页连接状态。
- [!] X/Y驱动器UART与喷头温度异常仍需核对接线和供电；未验收运动、加热或打印。

## 原因及修复

USB设备已透传到8104，USB ID为`1d50:606f`，序列号为`1E0030000F51323438323636`，驱动为`gs_usb`。原先`can0`没有networkd配置，处于DOWN、STOPPED、unmanaged状态，Klipper报`Network is down`。

部署文件为`deploy/vm8104/60-can0.link`、`60-can0.network`和`configure-can.sh`。前两项安装到`/etc/systemd/network/`，限定匹配can0和gs_usb，配置1 Mbit/s、75%采样点、128帧发送队列及100 ms总线恢复时间。原始备份位于`/opt/3d/backups/can-dM6SSR3Y`。

首次重配置出现`Couldn't set bittimings (err=-110)`超时，随后手动启用接口并重新配置成功。脚本增加有限重试；最终重试版本仅做语法检查，未再次执行配置流程。networkd reload期间管理网卡ens33重新获取DHCP，SSH连接保持可用。

## 验证结果与范围

停止Klipper后，对USB接口`2-2.1:1.0`执行一次gs_usb驱动解绑和重新绑定。can0的ifindex由3变为4，无需手动启用即可恢复UP，自动应用上述参数。恢复Klipper后，`/printer/info`报告`ready`。重新枚举记录见`接口重新枚举验证.json`。

MCU报告`stm32f446xx`、180 MHz、固件`v0.13.0-768-gad425fc2`，原配置UUID为`e6c770aa342b`，没有更换。原printer.cfg未修改，其SHA256为`e24eef8cab8593c50c0c2d2f957aa88cd36013b88a98df42c133491b416215da`。

最终只读采样与服务、接口、日志状态见`最终状态采样.json`。浏览器实际显示“空闲”，WebSocket状态为`ready`。没有执行整机重启或物理拔插验收，没有运动、加热、刷写固件或清理任务历史。

北京时间16:48:27至16:48:58的两次采样均为ready，MCU累计读取字节由37085增至43069、写入字节由3496增至3862，重传字节维持9、无效字节维持0。打印状态为standby，两路加热目标与功率均为0。最终配置脚本通过远端`bash -n`语法检查。

Linux can0的ERROR-ACTIVE为CAN状态名称；本次接口统计收发errors和dropped为0。但MCU日志另有物理CAN的off/passive状态及异常错误计数，不能据此宣称外部物理CAN链路完全正常。USB-CAN桥内MCU连接成功不替代外部CAN设备验收。连接后存在少量重传，未宣称零重传。

## 待处理外围问题

X/Y驱动器初始化存在`Unable to read tmc uart`及`IFCNT`错误。喷头反馈温度约−50 ℃，热床约14 ℃，两路目标温度与加热功率均为0。尚需确认接入的是单独主控板还是整机，以及主电源、驱动器和热敏电阻是否已连接。未通过更改引脚、放宽温度阈值或隐藏错误消除这些现象。

## 后续复用

复用配置前先确认打印机空闲、加热关闭，再停止Klipper，将三个部署文件放在同一目录，以root运行`bash configure-can.sh`，完成后启动Klipper并检查接口及API。脚本不触发打印或加热。已有文件会先备份；回退时应先停止Klipper，依据对应备份恢复网络配置，重新加载networkd后检查管理网络和CAN状态。
