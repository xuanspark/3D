"""从已有归档生成论文补充表、摘录和 Word，不连接打印设备。"""

from pathlib import Path
import csv
import datetime
import hashlib
import json
import re
import urllib.error
import urllib.request
import zipfile

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt


ROOT = Path(__file__).resolve().parent
BASE = ROOT.parent / "工程资料_20261209"
TZ = datetime.timezone(datetime.timedelta(hours=8))
K = "raw/runtime_source/klipper/"
F = "raw/reference_source/fluidd-v1.37.7/"
M = "raw/runtime_source/moonraker/"
SOURCES = [
    ("S01", "主工程生效配置及宏", "raw/server/home/klipper/printer_data/config/printer.cfg"),
    ("S01", "两台 API 解析参数对照", "data/两台配置参数对照.csv"),
    ("S02", "主 MCU 构建配置", "raw/server/home/klipper/klipper/.config"),
    ("S02", "MCU 构建头文件", "raw/server/home/klipper/klipper/out/autoconf.h"),
    ("S02", "MCU 协议与常量字典", "raw/server/home/klipper/klipper/out/klipper.dict"),
    ("S03", "主机步进参数协商", K + "klippy/stepper.py"),
    ("S04", "MCU 步进执行", K + "src/stepper.c"),
    ("S04", "MCU 步进接口", K + "src/stepper.h"),
    ("S05", "ARM 定时调度", K + "src/generic/armcm_timer.c"),
    ("S06", "主机运动前瞻", K + "klippy/toolhead.py"),
    ("S07", "CoreXY 运动学", K + "klippy/kinematics/corexy.py"),
    ("S07", "轨迹队列", K + "klippy/chelper/trapq.c"),
    ("S07", "步进时刻求解", K + "klippy/chelper/itersolve.c"),
    ("S07", "步进压缩", K + "klippy/chelper/stepcompress.c"),
    ("S08", "ADC 回调与采样参数", K + "klippy/extras/adc_temperature.py"),
    ("S09", "PID 状态与输出", K + "klippy/extras/heaters.py"),
    ("S09", "热床温度等待命令", K + "klippy/extras/heater_bed.py"),
    ("S10", "PID 自动整定实现", K + "klippy/extras/pid_calibrate.py"),
    ("S11", "热敏电阻模型实现", K + "klippy/extras/thermistor.py"),
    ("S11", "热敏电阻三点参数", K + "klippy/extras/temperature_sensors.cfg"),
    ("S12", "MCU ADC 采样与越界", K + "src/adccmds.c"),
    ("S12", "STM32 ADC 驱动", K + "src/stm32/adc.c"),
    ("S13", "文本 G 代码与确认", K + "klippy/gcode.py"),
    ("S14", "CAN 接收与协议分派", K + "src/generic/canserial.c"),
    ("S15", "MCU 协议校验与序号", K + "src/command.c"),
    ("S16", "主机协议编码与 CRC", K + "klippy/msgproto.py"),
    ("S17", "TMC2209 驱动", K + "klippy/extras/tmc2209.py"),
    ("S18", "TMC 电流换算", K + "klippy/extras/tmc2130.py"),
    ("S19", "TMC 脉宽与双沿协商", K + "klippy/extras/tmc.py"),
    ("S20", "电机使能", K + "klippy/extras/stepper_enable.py"),
    ("S21", "挤出运动同步", K + "klippy/kinematics/extruder.py"),
    ("S21", "额外挤出步进同步", K + "klippy/extras/extruder_stepper.py"),
    ("S22", "GPIO/PWM 输出与期限", K + "src/gpiocmds.c"),
    ("S23", "加热响应异常检测", K + "klippy/extras/verify_heater.py"),
    ("S24", "Moonraker 本机 Klippy 连接", M + "moonraker/components/klippy_connection.py"),
    ("S24", "Moonraker 任务历史", M + "moonraker/components/history.py"),
    ("S24", "Moonraker WebSocket", M + "moonraker/components/websockets.py"),
    ("S25", "Fluidd 网络与重连参考", F + "src/plugins/socketClient.ts"),
    ("S26", "MCU USB 通信", K + "src/generic/usb_cdc.c"),
    ("S27", "MCU CRC 位运算", K + "src/generic/crc16_ccitt.c"),
    ("S28", "发送窗口与重传", K + "klippy/chelper/serialqueue.c"),
    ("S29", "MCU 调度", K + "src/sched.c"),
    ("S29", "MCU 运动池与溢出", K + "src/basecmd.c"),
    ("S30", "文件任务状态", K + "klippy/extras/virtual_sdcard.py"),
    ("S30", "暂停恢复基础行为", K + "klippy/extras/pause_resume.py"),
    ("S30", "任务统计状态", K + "klippy/extras/print_stats.py"),
    ("S31", "中文界面文案参考", F + "src/locales/zh-CN.yaml"),
    ("S31", "断开提示组件参考", F + "src/components/common/SocketDisconnected.vue"),
    ("S31", "前端依赖版本参考", F + "package.json"),
    ("S32", "ARM 启动", K + "src/generic/armcm_boot.c"),
    ("S32", "F4 启动入口", K + "src/stm32/stm32f4.c"),
]


def write_csv(name, fields, rows):
    with (ROOT / name).open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(fields)
        writer.writerows(rows)


def verify_original():
    with (BASE / "文件校验清单.csv").open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    for row in rows:
        path = BASE / row["relative_path"]
        data = path.read_bytes()
        assert len(data) == int(row["bytes"]), path
        assert hashlib.sha256(data).hexdigest() == row["sha256"], path
    return len(rows)


def export_sources():
    index = []
    excerpts = []
    marker = re.compile(
        r"SAMPLE|REPORT_TIME|RANGE_CHECK|PID_PARAM|pid_K|pid_k|smooth_time|pwm_cycle|"
        r"min_temp|max_temp|min_extrude|run_current|hold_current|sense_resistor|"
        r"rotation_distance|microsteps|gear_ratio|max_velocity|max_accel|"
        r"step_pulse|both_edge|DWT|SysTick|CLOCK_FREQ|ADC_MAX|"
        r"MAX_PENDING|RECEIVE_WINDOW|MESSAGE_|crc16|next_sequence|"
        r"command_send_ack|command_dispatch|receive_buf|admin_queue|"
        r"pending_commands|FIRMWARE_NAME|ok %s|cmd_M110|split\('|"
        r"Ku =|Tu =|Ti =|Td =|amplitude|Autotune|calc_final_pid|WRITE_FILE|"
        r"vref =|sense_resistor =|cs =|set_pwm|temp_integ|temp_deriv|time_diff|"
        r"B57560|1641\.9|226\.15|range_count|range_check|sample_count|"
        r"check_gain_time|heating_gain|MAX_HEAT_TIME|Move queue overflow|"
        r"1024|192|connecting:|no_connection:|armcm_main|sched_main|"
        r"LOOKAHEAD|BUFFER_TIME|cmd_M400|cmd_M109|cmd_M190|"
        r"sync_to_extruder|trapq|recover_velocity|cmd_PAUSE|cmd_RESUME"
    )
    for source_id, purpose, relative in SOURCES:
        path = BASE / relative
        data = path.read_bytes()
        lines = data.decode("utf-8").splitlines()
        index.append([source_id, purpose, relative, len(lines), hashlib.sha256(data).hexdigest()])
        selected = set()
        for number, line in enumerate(lines):
            if marker.search(line):
                selected.update(range(max(0, number - 2), min(len(lines), number + 4)))
        for number in sorted(selected):
            excerpts.append([source_id, relative, number + 1, lines[number]])
    write_csv("源码文件对应表.csv", ["证据编号", "用途", "原归档相对路径", "总行数", "SHA256"], index)
    write_csv("源码证据摘录.csv", ["证据编号", "原归档相对路径", "行号", "原文"], excerpts)
    return len(index), len(excerpts)


def export_logs():
    relative = "raw/server/home/klipper/printer_data/logs/"
    targets = [
        ("klippy.log.2026-10-23", 6710, "Moonraker 到 Klippy 本机 API", "gcode/script"),
        ("klippy.log.2026-10-23", 6807, "主机到 MCU 二进制解码", "queue_step"),
        ("klippy.log.2026-10-23", 6808, "主机到 MCU 二进制解码", "queue_step"),
        ("klippy.log.2026-10-20", 1746, "主机到 MCU 二进制解码", "get_clock"),
        ("klippy.log.2026-10-20", 1846, "MCU 到主机二进制解码", "clock clock="),
        ("klippy.log.2026-10-20", 4856, "MCU ADC 状态解码", "analog_in_state"),
        ("klippy.log.2026-10-20", 8988, "MCU 停机状态解码", "shutdown clock="),
        ("klippy.log.2026-11-16", 706, "Klippy 异常事件", "not heating at expected rate"),
    ]
    rows = []
    text = ["真实通信日志摘录", "各片段来自不同历史时刻，不是本轮发送，也不组成完整测试；二进制解码文本不等于线上 ASCII。", ""]
    for name, number, layer, expected in targets:
        path = BASE / relative / name
        line = path.read_text(encoding="utf-8").splitlines()[number - 1]
        assert expected in line, (name, number, line)
        source = relative + name
        rows.append([source, number, layer, line])
        text.extend([f"来源：{source}；行号：{number}；层级：{layer}", line, ""])
    write_csv("真实通信日志摘录.csv", ["原归档相对路径", "行号", "通信层级", "原文"], rows)
    (ROOT / "真实通信日志摘录.txt").write_text("\n".join(text), encoding="utf-8")
    terms = ["STM32_3D_V1.0", "rs:Error Checksum", "rs:ErrorChecksum", "Autotune: final", "PID parameters:"]
    paths = sorted((BASE / "raw/server/home/klipper/printer_data/logs").glob("klippy.log*"))
    paths += sorted((BASE / "raw/host_192.168.1.209/server/home/ikun/printer_data/logs").glob("klippy.log*"))
    results = {term: [] for term in terms}
    for path in paths:
        for number, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            for term in terms:
                if term in line:
                    results[term].append({"file": path.relative_to(BASE).as_posix(), "line": number, "text": line})
    record = {"范围": [p.relative_to(BASE).as_posix() for p in paths], "结果": results,
              "边界": "零匹配只代表所列保留日志未命中，不证明历史上从未整定或从未运行其他固件。"}
    (ROOT / "日志检索结果.json").write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    return len(rows)


def check_repository():
    checks = []
    for url in ["https://github.com/xuanspark/3D", "https://api.github.com/repos/xuanspark/3D"]:
        item = {"url": url, "检查时间北京时间": datetime.datetime.now(TZ).isoformat(), "认证": "未提供认证头"}
        request = urllib.request.Request(url, headers={"User-Agent": "Engineering-Evidence-Check"})
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                body = response.read()
                item.update({"HTTP状态": response.status, "最终地址": response.url, "字节数": len(body), "SHA256": hashlib.sha256(body).hexdigest()})
                if "api.github.com" in url:
                    data = json.loads(body)
                    item["仓库信息"] = {key: data.get(key) for key in ["full_name", "private", "default_branch", "html_url"]}
                else:
                    item["包含仓库标题"] = "xuanspark/3D" in body.decode("utf-8", errors="replace")
        except urllib.error.HTTPError as error:
            item.update({"HTTP状态": error.code, "错误响应": error.read(2000).decode("utf-8", errors="replace")})
        except Exception as error:
            item["错误"] = str(error)
        checks.append(item)
    (ROOT / "仓库访问核查.json").write_text(json.dumps(checks, ensure_ascii=False, indent=2), encoding="utf-8")
    return checks


def parse_tables(lines):
    section = ""
    rows = []
    for line in lines:
        if line.startswith("## "):
            section = line[3:]
        elif line.startswith("|") and not re.fullmatch(r"[|:\-\s]+", line):
            values = [value.strip() for value in line.strip("|").split("|")]
            if values[0] not in {"所需项", "所需图", "文稿期望文件"}:
                rows.append([section] + values)
    write_csv("关键参数与证据.csv", ["章节", "核对项", "可补内容", "证据与边界"], rows)
    return len(rows)


def add_text(paragraph, value):
    # 保留技术标识原文，将 Markdown 的行内样式转为 Word 样式。
    parts = re.split(r"(`[^`]+`|\*\*[^*]+\*\*)", value)
    for part in parts:
        if part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
        elif part.startswith("**") and part.endswith("**"):
            paragraph.add_run(part[2:-2]).bold = True
        else:
            paragraph.add_run(part)


def build_docx(lines):
    document = Document()
    section = document.sections[0]
    section.page_width, section.page_height = Cm(21), Cm(29.7)
    section.left_margin = section.right_margin = Cm(1.7)
    section.top_margin = section.bottom_margin = Cm(1.8)
    for name in ["Normal", "Title", "Heading 1", "Heading 2"]:
        style = document.styles[name]
        style.font.name = "Microsoft YaHei"
        style._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "微软雅黑")
    document.styles["Normal"].font.size = Pt(10)
    document.styles["Normal"].paragraph_format.space_after = Pt(6)
    index, fenced = 0, False
    while index < len(lines):
        line = lines[index]
        if line.startswith("```"):
            fenced = not fenced
        elif fenced:
            paragraph = document.add_paragraph()
            run = paragraph.add_run(line)
            run.font.name = "Consolas"
            run.font.size = Pt(9)
        elif line.startswith("|"):
            values = []
            while index < len(lines) and lines[index].startswith("|"):
                if not re.fullmatch(r"[|:\-\s]+", lines[index]):
                    values.append([v.strip() for v in lines[index].strip("|").split("|")])
                index += 1
            table = document.add_table(rows=0, cols=3)
            table.style = "Table Grid"
            for row_number, row in enumerate(values):
                assert len(row) == 3, row
                cells = table.add_row().cells
                for cell, value in zip(cells, row):
                    add_text(cell.paragraphs[0], value)
                    for run in cell.paragraphs[0].runs:
                        run.font.size = Pt(8.5)
                        run.bold = row_number == 0
                properties = cells[0]._tc.getparent().get_or_add_trPr()
                properties.append(OxmlElement("w:cantSplit"))
                if row_number == 0:
                    properties.append(OxmlElement("w:tblHeader"))
            document.add_paragraph()
            continue
        elif line.startswith("# "):
            document.add_heading(line[2:], 0)
        elif line.startswith("## "):
            document.add_heading(line[3:], 1)
        elif line.strip():
            # Word 保留可读的资料文件名，具体跳转使用配套 Markdown。
            value = re.sub(r"\[([^]]+)\]\(([^)]+)\)", r"\1（\2）", line)
            add_text(document.add_paragraph(), value)
        index += 1
    footer = section.footer.paragraphs[0]
    footer.add_run("论文补证资料 · 2026-12-09 · ")
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    footer._p.append(field)
    document.save(ROOT / "论文补证逐项答复.docx")
    return len(document.tables)


def validate_and_package(counts):
    for path in ROOT.glob("*.md"):
        value = path.read_text(encoding="utf-8")
        assert "\ufffd" not in value and "&#x" not in value, path
        for link in re.findall(r"\]\(([^)]+)\)", value):
            if not link.startswith(("http:", "https:", "#")):
                assert (path.parent / link).exists(), (path, link)
    report = Document(ROOT / "论文补证逐项答复.docx")
    assert len(report.tables) == 13
    full_text = "\n".join(p.text for p in report.paragraphs)
    for number in range(1, 14):
        assert f"{number}. " in full_text, number
    assert "\ufffd" not in full_text
    result = {"核验时间北京时间": datetime.datetime.now(TZ).isoformat(), **counts,
              "核验范围": "文件存在、原证据哈希、摘录逐行一致、13 类覆盖、文档结构、中文编码及本地链接",
              "未核验": "Word 分页视觉效果；硬件时序、温度、运动和安全性能；中文断网截图",
              "原归档变更": "无"}
    (ROOT / "交付核验.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    manifest = []
    for path in sorted(ROOT.rglob("*")):
        if path.is_file() and path.name != "文件校验清单.csv":
            data = path.read_bytes()
            manifest.append([path.relative_to(ROOT).as_posix(), len(data), hashlib.sha256(data).hexdigest()])
    write_csv("文件校验清单.csv", ["relative_path", "bytes", "sha256"], manifest)
    archive = ROOT.with_suffix(".zip")
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as bundle:
        for path in sorted(ROOT.rglob("*")):
            if path.is_file():
                bundle.write(path, path.relative_to(ROOT.parent))
    with zipfile.ZipFile(archive) as bundle:
        assert bundle.testzip() is None
        for path in ROOT.rglob("*"):
            if path.is_file():
                assert bundle.read(path.relative_to(ROOT.parent).as_posix()) == path.read_bytes()
    result["压缩包文件数"] = len(manifest) + 1
    result["压缩包SHA256"] = hashlib.sha256(archive.read_bytes()).hexdigest()
    return result


if __name__ == "__main__":
    original_count = verify_original()
    source_count, excerpt_count = export_sources()
    log_count = export_logs()
    checks = check_repository()
    lines = (ROOT / "论文补证逐项答复.md").read_text(encoding="utf-8").splitlines()
    parameter_count = parse_tables(lines)
    table_count = build_docx(lines)
    result = validate_and_package({"原归档哈希通过文件数": original_count,
                                   "源码路径数": source_count, "源码摘录行数": excerpt_count,
                                   "真实日志片段数": log_count, "参数核对行数": parameter_count,
                                   "Word表格数": table_count})
    print(json.dumps({"核验": result, "仓库访问": checks}, ensure_ascii=False, indent=2))
