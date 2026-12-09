import csv
import datetime
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import fitz
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
TZ = datetime.timezone(datetime.timedelta(hours=8))
HOSTS = [
    ("192.168.2.3", ROOT / "raw", "home/klipper"),
    ("192.168.1.209", ROOT / "raw/host_192.168.1.209", "home/ikun"),
]


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def decode_responses(path):
    text = read_json(path)["stdout"]
    decoder = json.JSONDecoder()
    output = []
    while text.strip():
        text = text.lstrip()
        item, count = decoder.raw_decode(text)
        output.append(item)
        text = text[count:]
    return output


def write_csv(name, fields, rows):
    with (DATA / name).open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def time_string(value):
    if value is None:
        return ""
    return datetime.datetime.fromtimestamp(value, TZ).isoformat()


def export_settings_and_history():
    settings_rows = []
    job_rows = []
    summary = {}
    for host, base, home in HOSTS:
        api = decode_responses(base / "api_info.json")
        settings = api[2]["result"]["status"]["configfile"]["settings"]
        for section, values in settings.items():
            for key, value in values.items():
                settings_rows.append({
                    "host": host,
                    "section": section,
                    "key": key,
                    "value": json.dumps(value, ensure_ascii=False),
                    "source": (base / "api_info.json").relative_to(ROOT).as_posix(),
                })
        history = read_json(base / "history_decoded.json")
        jobs = history[0]["result"]["jobs"]
        summary[host] = {
            "jobs": len(jobs),
            "completed": sum(job["status"] == "completed" for job in jobs),
            "total_duration_s": sum(job["total_duration"] for job in jobs),
            "print_duration_s": sum(job["print_duration"] for job in jobs),
            "history_totals": history[1]["result"],
        }
        for job in sorted(jobs, key=lambda item: item["start_time"]):
            meta = job.get("metadata", {})
            job_rows.append({
                "host": host,
                "job_id": job["job_id"],
                "filename": job["filename"],
                "status": job["status"],
                "start_beijing": time_string(job["start_time"]),
                "end_beijing": time_string(job.get("end_time")),
                "start_epoch": job["start_time"],
                "end_epoch": job.get("end_time"),
                "total_duration_s": job["total_duration"],
                "print_duration_s": job["print_duration"],
                "filament_used_mm": job["filament_used"],
                "slicer": meta.get("slicer", ""),
                "slicer_version": meta.get("slicer_version", ""),
                "estimated_time_s": meta.get("estimated_time", ""),
                "source": (base / "history_decoded.json").relative_to(ROOT).as_posix(),
            })
    write_csv("两台配置参数对照.csv", list(settings_rows[0]), settings_rows)
    write_csv("两台历史任务记录.csv", list(job_rows[0]), job_rows)
    (ROOT / "raw/export_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return summary


def export_gcode():
    wanted = re.compile(
        r"(slicer|filament_(type|diameter|vendor)|nozzle_diameter|layer_height|"
        r"first_layer_height|initial_layer_print_height|nozzle_temperature|"
        r"temperature|bed_temperature|hot_plate_temp|first_layer_speed|"
        r"initial_layer_speed|inner_wall_speed|outer_wall_speed|travel_speed|"
        r"retraction_length|retraction_speed|deretraction_speed|retract_length|"
        r"retract_speed|deretract_speed|sparse_infill_density|fill_density|"
        r"sparse_infill_pattern|fill_pattern|wall_loops|perimeters|line_width|"
        r"outer_wall_line_width|inner_wall_line_width|estimated printing time.*)$"
    )
    rows = []
    for host, base, home in HOSTS:
        for path in (base / "server" / home / "printer_data/gcodes").glob("*.gcode"):
            with path.open(encoding="utf-8", errors="replace") as stream:
                for line_number, line in enumerate(stream, 1):
                    match = re.match(r";\s*([^=]+?)\s*=\s*(.*)", line)
                    if match and wanted.fullmatch(match[1].strip()):
                        rows.append({
                            "host": host,
                            "source": path.relative_to(ROOT).as_posix(),
                            "source_line": line_number,
                            "parameter": match[1].strip(),
                            "value": match[2].strip(),
                        })
    write_csv("切片参数摘录.csv", ["host", "source", "source_line", "parameter", "value"], rows)


def export_events():
    rows = []
    base = HOSTS[1][1]
    pattern = re.compile(
        r"Start printer|Starting Klippy|Unable to connect|Transition to shutdown|"
        r"Loaded MCU|Configured MCU|not heating|ADC out of range|Lost communication"
    )
    for path in (base / "server/home/ikun/printer_data/logs").glob("klippy.log*"):
        for number, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            if pattern.search(line):
                rows.append({
                    "host": "192.168.1.209",
                    "source": path.relative_to(ROOT).as_posix(),
                    "source_line": number,
                    "event": line,
                })
    write_csv("第二台历史事件摘录.csv", ["host", "source", "source_line", "event"], rows)


def export_source_index():
    selectors = {
        "klippy/extras/adc_temperature.py": r"SAMPLE_TIME|SAMPLE_COUNT|REPORT_TIME|RANGE_CHECK_COUNT",
        "src/adccmds.c": r"a->value >=|invalid_count|try_shutdown|next_begin_time \+=",
        "klippy/extras/heaters.py": r"MAX_HEAT_TIME|MAX_MAINTHREAD_TIME|QUELL_STALE_TIME|PID_PARAM_BASE|temperature_update|bounded_co|PID_SETTLE|temp_integ|temp_deriv|self.K[pdi]",
        "klippy/extras/verify_heater.py": r"check_gain_time|heating_gain|max_error|hysteresis|eventtime \+",
        "klippy/extras/thermistor.py": r"def calc_temp|def calc_adc|adc = max|return r /",
        "klippy/extras/temperature_sensors.cfg": r"EPCOS|1641.9|226.15",
        "klippy/mcu.py": r"min_sample =|max_sample =|_pwm_max|_hardware_pwm|query_analog_in|Lost communication",
        "klippy/stepper.py": r"step_pulse_duration|def generate_steps|active_callbacks",
        "src/stepper.c": r"step_pulse_ticks|SF_SINGLE_SCHED|STEPPER_OPTIMIZED|STEPPER_STEP_BOTH",
        "klippy/extras/tmc.py": r"setup_default_pulse_duration|1.e-7|stepper_enable",
        "klippy/toolhead.py": r"LOOKAHEAD_FLUSH_TIME|BUFFER_TIME|def wait_moves|def cmd_M400|minimum_cruise_ratio|square_corner_velocity",
        "klippy/kinematics/corexy.py": r"position_max|homing_speed|forcepos|1.5|alloc_itersolve",
        "klippy/extras/homing.py": r"HOMING_|def home_rails|homing_retract|second_homing_speed|homing_speed",
        "klippy/extras/pause_resume.py": r"def cmd_|SAVE_GCODE_STATE|RESTORE_GCODE_STATE|recover_velocity|send_pause_command",
        "klippy/gcode.py": r"def ack|gcmd.ack|checksum|4096|len\(pending_commands\)|unregister_fd",
        "klippy/msgproto.py": r"MESSAGE_|def crc16|0xffff",
        "klippy/chelper/serialqueue.c": r"MAX_PENDING_BLOCKS|MIN_RTO|MAX_RTO|receive_window",
        "src/command.c": r"crc16|send_ack|next_sequence|msglen",
        "src/basecmd.c": r"1024|Move queue overflow|move_count",
        "src/generic/canserial.c": r"admin_queue\[|transmit_buf\[|receive_buf\[|send_ack|command_find_and_dispatch",
        "src/generic/usb_cdc.c": r"receive_buf\[|transmit_buf\[|DECL_CONSTANT.*RECEIVE_WINDOW|usb_read_bulk_out",
        "src/stm32/Makefile": r"timer-src",
        "src/generic/armcm_timer.c": r"DWT|SysTick|timer_from_us|sched_timer_dispatch",
        "klippy/clocksync.py": r"0.9839|queries_pending|is_active",
        "klippy/webhooks.py": r"0.25|SUBSCRIPTION|class PrinterStatus",
    }
    rows = []
    base = ROOT / "raw/runtime_source/klipper"
    extra = {
        ROOT / "raw/runtime_source/moonraker/moonraker/components/data_store.py": r"1200|1000|SAMPLE_TIME|deque|temperature_store_size|gcode_store_size",
        ROOT / "raw/runtime_source/moonraker/moonraker/components/application.py": r"websocket_ping_interval",
        ROOT / "raw/reference_source/fluidd-v1.37.7/src/plugins/socketClient.ts": r"ALLOWED_RETRIES|EXPONENTIAL_BACKOFF|1000|motion_report|clearCacheAndRequests",
    }
    for relative, pattern in selectors.items():
        extra[base / relative] = pattern
    for path, pattern in extra.items():
        if not path.exists():
            continue
        for number, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            if re.search(pattern, line):
                rows.append({"source": path.relative_to(ROOT).as_posix(), "source_line": number, "text": line})
    write_csv("源码证据定位.csv", ["source", "source_line", "text"], rows)


def add_runs(paragraph, text):
    parts = re.split(r"(\*\*.*?\*\*|`[^`]+`)", text)
    for part in parts:
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(9)
        else:
            paragraph.add_run(part)


def render_figures():
    styles = {
        "title": {"font-size": "30", "font-weight": "bold"},
        "sub": {"font-size": "22", "font-weight": "bold"},
        "note": {"font-size": "17", "fill": "#526675"},
        "box": {"fill": "#f2f7fb", "stroke": "#33789b", "stroke-width": "2", "rx": "10"},
        "wire": {"fill": "none", "stroke": "#236987", "stroke-width": "3"},
        "power": {"fill": "none", "stroke": "#b35c38", "stroke-width": "3"},
    }
    for path in (ROOT / "figures").glob("*.svg"):
        tree = ET.parse(path)
        for element in tree.iter():
            if element.tag.endswith("}text"):
                element.set("font-family", "Microsoft YaHei")
                element.set("font-size", "19")
                element.set("fill", "#183045")
            for key, value in styles.get(element.get("class"), {}).items():
                element.set(key, value)
        source = ET.tostring(tree.getroot(), encoding="utf-8")
        with fitz.open(stream=source, filetype="svg") as image:
            image[0].get_pixmap(matrix=fitz.Matrix(1.5, 1.5)).save(path.with_suffix(".png"))


def build_docx():
    document = Document()
    section = document.sections[0]
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = section.bottom_margin = Cm(1.8)
    section.left_margin = section.right_margin = Cm(1.6)
    for name in ["Normal", "Title", "Heading 1", "Heading 2", "Heading 3"]:
        style = document.styles[name]
        style.font.name = "Microsoft YaHei"
        style._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "微软雅黑")
    document.styles["Normal"].font.size = Pt(10)
    document.styles["Normal"].paragraph_format.space_after = Pt(6)
    lines = (ROOT / "工程资料与参数核对报告.md").read_text(encoding="utf-8").splitlines()
    index = 0
    while index < len(lines):
        line = lines[index]
        if line.startswith("|"):
            table_lines = []
            while index < len(lines) and lines[index].startswith("|"):
                if not re.fullmatch(r"[|:\-\s]+", lines[index]):
                    table_lines.append([item.strip() for item in lines[index].strip("|").split("|")])
                index += 1
            columns = max(map(len, table_lines))
            table = document.add_table(rows=0, cols=columns)
            table.style = "Table Grid"
            for row_index, values in enumerate(table_lines):
                cells = table.add_row().cells
                for column, value in enumerate(values):
                    add_runs(cells[column].paragraphs[0], value)
                    for run in cells[column].paragraphs[0].runs:
                        run.font.size = Pt(8.5)
                        if row_index == 0:
                            run.bold = True
                properties = cells[0]._tc.getparent().get_or_add_trPr()
                properties.append(OxmlElement("w:cantSplit"))
                if row_index == 0:
                    properties.append(OxmlElement("w:tblHeader"))
            document.add_paragraph()
            continue
        image_match = re.fullmatch(r"!\[([^]]*)\]\(([^)]+)\)", line)
        if image_match:
            image_path = ROOT / image_match[2]
            if image_path.suffix == ".svg":
                image_path = image_path.with_suffix(".png")
            document.add_picture(str(image_path), width=Cm(17.5))
            document.add_paragraph(image_match[1])
        elif line.startswith("# "):
            document.add_heading(line[2:], 0)
        elif line.startswith("### "):
            document.add_heading(line[4:], 2)
        elif line.startswith("## "):
            document.add_heading(line[3:], 1)
        elif line.strip():
            add_runs(document.add_paragraph(), line[2:] if line.startswith("> ") else line)
        index += 1
    footer = section.footer.paragraphs[0]
    footer.add_run("工程资料核对 · 2026-12-09 · ")
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    footer._p.append(field)
    document.save(ROOT / "工程资料与参数核对报告.docx")


def validate():
    required = {
        "历史温度与通信采样.csv": 1434,
        "历史事件摘录.csv": 209,
        "两台历史任务记录.csv": 31,
    }
    counts = {}
    for name, expected in required.items():
        with (DATA / name).open(encoding="utf-8-sig", newline="") as stream:
            count = sum(1 for row in csv.DictReader(stream))
        assert count == expected, (name, count, expected)
        counts[name] = count
    missing_links = []
    for path in ROOT.glob("*.md"):
        text = path.read_text(encoding="utf-8")
        assert "\ufffd" not in text, path.name
        for target in re.findall(r"\]\(([^)]+)\)", text):
            if not target.startswith(("http:", "https:", "#")) and not (path.parent / target).exists():
                missing_links.append({"document": path.name, "target": target})
    assert not missing_links, missing_links
    report = Document(ROOT / "工程资料与参数核对报告.docx")
    assert len(report.tables) >= 15
    result = {
        "checked_at_beijing": datetime.datetime.now(TZ).isoformat(),
        "csv_rows": counts,
        "missing_links": missing_links,
        "docx_tables": len(report.tables),
        "docx_paragraphs": len(report.paragraphs),
        "scope": "offline artifact consistency only; no device performance tests",
    }
    (ROOT / "raw/artifact_validation.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


def write_manifest():
    target = ROOT / "文件校验清单.csv"
    with target.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["relative_path", "bytes", "sha256"])
        for path in sorted(ROOT.rglob("*")):
            if path.is_file() and path != target:
                writer.writerow([
                    path.relative_to(ROOT).as_posix(),
                    path.stat().st_size,
                    hashlib.sha256(path.read_bytes()).hexdigest(),
                ])


if __name__ == "__main__":
    export_settings_and_history()
    export_gcode()
    export_events()
    export_source_index()
    render_figures()
    build_docx()
    print(json.dumps(validate(), ensure_ascii=False, indent=2))
    write_manifest()
