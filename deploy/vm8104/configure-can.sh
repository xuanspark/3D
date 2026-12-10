#!/usr/bin/env bash
set -euo pipefail

# 操作前停止Klipper，避免总线重配置期间访问控制板。
test "$(id -u)" = 0
systemctl is-active --quiet systemd-networkd
if systemctl is-active --quiet klipper; then
    printf '%s\n' '请先确认打印机空闲并停止Klipper，再配置CAN接口。' >&2
    exit 1
fi

source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
backup_dir="$(mktemp -d /opt/3d/backups/can-XXXXXXXX)"
printf '备份位置：%s\n' "$backup_dir"
for name in 60-can0.link 60-can0.network; do
    if test -e "/etc/systemd/network/$name"; then
        cp -a "/etc/systemd/network/$name" "$backup_dir/$name"
    fi
    install -m 0644 "$source_dir/$name" "/etc/systemd/network/$name"
done
cp -a /home/klipper/printer_data/config/printer.cfg "$backup_dir/printer.cfg"
ip -details -statistics link show > "$backup_dir/interfaces-before.txt"

udevadm control --reload
networkctl reload
if test -e /sys/class/net/can0; then
    # 当前已存在的设备直接设置队列；下次枚举由.link文件设置。
    ip link set dev can0 txqueuelen 128
    # USB首次控制请求可能超时，有限重试后仍失败则退出并保留日志。
    for retry in {1..3}; do
        if ! networkctl reconfigure can0; then
            printf '%s\n' 'CAN重配置请求失败，将在有限次数内重试。' >&2
        fi
        for attempt in {1..20}; do
            if ip -json link show can0 | python3 -c 'import json,sys; sys.exit(0 if "UP" in json.load(sys.stdin)[0]["flags"] else 1)'; then
                break 2
            fi
            sleep 0.5
        done
    done
    ip -details -statistics link show can0
    networkctl status can0 --no-pager
    ip -json link show can0 | python3 -c 'import json,sys; sys.exit(0 if "UP" in json.load(sys.stdin)[0]["flags"] else 1)'
fi
# 连接验证由运维人员进行，不自动启动打印、加热或恢复历史任务。
