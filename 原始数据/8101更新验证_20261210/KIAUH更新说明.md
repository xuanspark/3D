# 8101 KIAUH更新说明

2026年12月10日，按用户要求通过KIAUH更新192.168.2.3（主机名8101）。

## 任务清单

- [✓] 确认目标主机、实际安装目录和空闲状态。
- [✓] 备份软件、Python环境、配置、数据库及服务配置。
- [✓] 更新KIAUH，并通过KIAUH更新Fluidd、Moonraker、Klipper。
- [✓] 核验服务运行、配置哈希和前端版本。
- [!] 更新前MCU已无法连接，主控通信与打印未验收。

## 版本

|组件|更新前|更新后|
|---|---|---|
|KIAUH|d3e538d|v6.3.4，8f5b212|
|Fluidd|v1.37.7|v1.38.2，页面构建号875468a|
|Moonraker|v0.11.0-3-g9e676eb|v0.11.0-11-g73e8d79|
|Klipper主机端|v0.13.0-768-gad425fc2|v0.14.0-11-g716ec7c2|

实际执行KIAUH的`update fluidd`、`update moonraker`、`update klipper`命令。KIAUH自身以干净工作区快进更新。Fluidd使用官方稳定发布包，后端按各自配置的master分支更新。本次不是部署8104的项目定制中文版本。

## 安装路径与处理

网页实际目录为`/root/fluidd`，Moonraker为`/root/moonraker`及`/root/moonraker-env`，Klipper为`/home/klipper/klipper`及`/home/klipper/klippy-env`。没有更新闲置副本来代替实际服务。

Klipper账户不具备无密码sudo权限，因此Klipper更新由root执行KIAUH，临时将HOME限定为`/home/klipper`，并通过进程级Git配置信任该单一仓库。事前确认Klipper源码和环境文件全部属于klipper账户，更新结束后恢复对应目录属主，服务仍以klipper账户运行。

Moonraker运行账户为klipper，而源码属于root，原来Git属主校验导致版本显示为“?”。已为klipper账户精确配置`/root/moonraker`、`/root/fluidd-config`两个安全目录，重启Moonraker后版本识别恢复。原用户Git配置存在时已备份。

## 备份与验收

备份目录：`/root/8101-kiauh-backup-20261210-NgdKWpAj`。

其中`software-and-config.tar.gz`包含更新前的软件、Python环境、KIAUH、打印配置、数据库、systemd与Nginx配置。数据库备份期间短暂停止Moonraker，备份后恢复。三个组件的更新日志与版本核对结果也保存在该目录。

`printer.cfg`和Fluidd的`config.json`更新前后SHA256一致。Nginx、Moonraker、Klipper服务均为active；浏览器实际显示`v1.38.2-875468a`，原“天工开物”名称及任务文件可见，WebSocket连接正常。版本及API详情见同目录的`更新核验.json`。

未清空打印历史、未进行运动或加热、未刷写MCU固件，也未更改8104。主机软件更新不等同于MCU通信或整机打印验收；恢复主控连接后仍需核对固件兼容性。

最终主控状态仍为`mcu 'mcu': Unable to connect`，8101当前不存在`can0`接口，与更新前无法连接的状态一致。见`主控最终状态.json`。

更新列表仍有独立限制：Fluidd远程版本查询受GitHub API限流影响，返回HTTP 403；Moonraker及fluidd-config的更新管理条目仍返回未知版本。Moonraker运行API已正确报告新版本，源码提交也已独立核对。没有把这些更新列表异常描述为全部修复。
