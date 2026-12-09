#!/usr/bin/env bash
set -euo pipefail

# 仅用于本次已确认的空白8104虚拟机；已有部署时停止，避免覆盖。
test "$(id -u)" = 0
test ! -e /opt/3d/source
test ! -e /etc/systemd/system/klipper.service
test ! -e /etc/systemd/system/moonraker.service
test ! -e /etc/nginx/conf.d/3d.conf

id klipper >/dev/null 2>&1 || useradd --create-home --shell /bin/bash klipper
groupadd -f moonraker-admin
usermod -aG dialout,tty,moonraker-admin klipper
install -d -o klipper -g klipper /opt/3d /opt/3d/source /opt/3d/venvs
install -d -o klipper -g klipper /home/klipper/printer_data
for item in config logs comms gcodes database systemd; do
    install -d -o klipper -g klipper "/home/klipper/printer_data/$item"
done
tar -xzf /tmp/8104-backend.tar.gz -C /opt/3d/source
chown -R klipper:klipper /opt/3d/source

runuser -u klipper -- python3 -m venv /opt/3d/venvs/klipper
runuser -u klipper -- python3 -m venv /opt/3d/venvs/moonraker
runuser -u klipper -- /opt/3d/venvs/klipper/bin/pip install -r /opt/3d/source/klipper/scripts/klippy-requirements.txt
runuser -u klipper -- /opt/3d/venvs/moonraker/bin/pip install -r /opt/3d/source/moonraker/scripts/moonraker-requirements.txt

# 保留原实机配置字节；未连接MCU时由Klipper报告实际状态。
install -o klipper -g klipper -m 0644 /tmp/8104-printer.cfg /home/klipper/printer_data/config/printer.cfg
install -o klipper -g klipper -m 0644 /tmp/8104-deploy/moonraker.conf /home/klipper/printer_data/config/moonraker.conf
install -m 0644 /tmp/8104-deploy/klipper.service /etc/systemd/system/klipper.service
install -m 0644 /tmp/8104-deploy/moonraker.service /etc/systemd/system/moonraker.service
install -m 0644 /tmp/8104-deploy/moonraker.pkla /etc/polkit-1/localauthority/50-local.d/10-3d-moonraker.pkla
install -m 0644 /tmp/8104-deploy/nginx.conf /etc/nginx/conf.d/3d.conf
systemctl daemon-reload
systemctl enable --now klipper moonraker
nginx -t
systemctl reload nginx
