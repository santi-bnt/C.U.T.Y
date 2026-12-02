"""Genera el diagrama FreeRTOS del sitio (inglés y español) con texto medido.

Cada caja se dimensiona con las métricas reales de Inter y el texto que no cabe se
parte en renglones; si algo todavía se sale, el script falla en vez de escribir el SVG.
Inter va incrustada (subconjunto WOFF2) para que todos los navegadores midan igual.
Si un navegador ignora la fuente incrustada, Helvetica/Arial son más angostas y el
texto sigue cabiendo.

Contenido: firmware CubeIDE actual en main (reemplaza a prepare_freertos_architecture.py).
Uso, desde la raíz del repositorio:
    pip install fonttools brotli uharfbuzz
    python web/scripts/build_freertos_diagram.py [carpeta_de_Inter]
"""

from __future__ import annotations

import base64
import io
import sys
from dataclasses import dataclass, field
from pathlib import Path
from xml.sax.saxutils import escape

import uharfbuzz as hb
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "web/public/diagrams"
FONT_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/usr/share/fonts/opentype/inter")
FAMILY = "CUTY Inter"
STACK = f"'{FAMILY}', Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"

# Paleta del diagrama anterior: mismos colores por tipo de bloque.
KIND = {
    "pi": ("#EEEDFE", "#534AB7", "#26215C", "#3C3489"),
    "irq": ("#FAECE7", "#993C1D", "#4A1B0C", "#712B13"),
    "task": ("#E1F5EE", "#0F6E56", "#04342C", "#085041"),
    "queue": ("#F1EFE8", "#888780", "#2C2C2A", "#444441"),
    "hw": ("#FAEEDA", "#854F0B", "#412402", "#633806"),
    "safety": ("#FCEBEB", "#A32D2D", "#501313", "#791F1F"),
    "panel": ("#FFFFFF", "#D3D1C7", "#2C2C2A", "#5F5E5A"),
}
INK, MUTED, GRAY = "#2C2C2A", "#5F5E5A", "#5F5E5A"
RED, AMBER, PURPLE = "#A32D2D", "#854F0B", "#534AB7"

# (inglés, español). Los nombres de tareas, APIs y registros no se traducen.
C = {
    "title": (
        "C.U.T.Y STM32F401: current FreeRTOS task architecture",
        "C.U.T.Y STM32F401: arquitectura actual de tareas FreeRTOS",
    ),
    "subtitle": (
        "TIM4 generates the pulses; tasks only manage setpoints. Solid arrows carry data, dashed arrows supervise.",
        "TIM4 genera los pulsos; las tareas solo gestionan consignas. Las flechas continuas llevan datos y las discontinuas supervisan.",
    ),
    "legend": ("How to read it", "Cómo leerlo"),
    "lg_task": ("FreeRTOS task", "Tarea FreeRTOS"),
    "lg_queue": ("Queue or mailbox", "Cola o buzón"),
    "lg_irq": ("Interrupt", "Interrupción"),
    "lg_hw": ("Peripheral", "Periférico"),
    "lg_safety": ("Safety supervisor", "Supervisor de seguridad"),
    "lg_data": ("data", "datos"),
    "lg_sup": ("supervision", "supervisión"),
    "lg_star": ("* still to be measured or calibrated on the robot", "* falta medirlo o calibrarlo en el robot"),
    "pi": ("Raspberry Pi 5", "Raspberry Pi 5"),
    "pi_file": ("stm32_bridge.py", "stm32_bridge.py"),
    "sends": ("sends", "envía"),
    "send1": ("V2,HB while connected", "V2,HB mientras hay enlace"),
    "send2": ("V2,ARM / V2,START", "V2,ARM / V2,START"),
    "send3": ("V2,TARGET,axis,milli", "V2,TARGET,eje,milésimas"),
    "reads": ("reads", "recibe"),
    "read1": ("ACK / NACK per command", "ACK / NACK por comando"),
    "read2": ("TELEM about every 200 ms", "TELEM cada ~200 ms"),
    "read3": ("INFO profile ID", "INFO: ID del perfil"),
    "uart": ("USART2 · 115200 · 8N1", "USART2 · 115200 · 8N1"),
    "rx_pin": ("↓ Pi pin 8 TX → PA3 RX", "↓ Pi pin 8 TX → PA3 RX"),
    "tx_pin": ("↑ PA2 TX → Pi pin 10 RX", "↑ PA2 TX → Pi pin 10 RX"),
    "stm32": (
        "STM32F401CC Black Pill · FreeRTOS 10.3.1 + CMSIS-RTOS2 · HSI 16 MHz · tick 1 kHz",
        "STM32F401CC Black Pill · FreeRTOS 10.3.1 + CMSIS-RTOS2 · HSI 16 MHz · tick de 1 kHz",
    ),
    "irq": ("USART2 IRQ", "IRQ de USART2"),
    "irq1": ("NVIC priority 6", "Prioridad NVIC 6"),
    "rx": ("RX", "RX"),
    "rx1": ("byte + RX timestamp", "byte + marca de recepción"),
    "rx2": ("errors: fault flag", "errores: aviso de fallo"),
    "rx3": ("to control task", "a la tarea de control"),
    "tx": ("TX", "TX"),
    "tx1": ("UartTxTask sends", "UartTxTask transmite"),
    "tx2": ("HAL UART lines", "líneas por HAL UART"),
    "rxq": ("RX queue", "Cola RX"),
    "rxq1": ("256 timestamped bytes", "256 bytes con tiempo"),
    "comm": ("CommunicationTask", "CommunicationTask"),
    "comm1": ("AboveNormal · 1536 B", "AboveNormal · 1536 B"),
    "comm2": ("V2 parser / validation", "Parser V2 / validación"),
    "comm3": ("No frame-gap timer", "Sin timeout entre bytes"),
    "comm4": ("batch ≤64 bytes; yield 1 tick", "lote ≤64 bytes; cede 1 tick"),
    "cmd": ("commands", "comandos"),
    "cmd1": ("8 entries", "8 entradas"),
    "tgt": ("targets", "objetivos"),
    "tgt1": ("3 mailboxes · latest wins", "3 buzones · gana el reciente"),
    "servo": ("ServoControlTask", "ServoControlTask"),
    "servo1": ("High · 1536 B · 10/20 ms", "High · 1536 B · 10/20 ms"),
    "servo2": ("sole controller owner", "dueño único del control"),
    "servo3": ("states + HEAD_PAN FIR", "estados + FIR de HEAD_PAN"),
    "servo4": ("bounded setpoint path", "trayectoria con límites"),
    "servo5": ("profile-gated output", "salida protegida por perfil"),
    "safety": ("SafetyTask · High1 · 768 B · checks every 10 ms", "SafetyTask · High1 · 768 B · revisa cada 10 ms"),
    "safety1": (
        "No controller progress for 100 ms: lower the outputs and stop refreshing the IWDG",
        "Sin progreso del control por 100 ms: baja las salidas y deja de refrescar el IWDG",
    ),
    "safety2": (
        "Heartbeat timeout of 500 ms; invalid input also latches FAULT",
        "El heartbeat vence a los 500 ms; una entrada inválida también enclava FAULT",
    ),
    "progress": ("progress", "progreso"),
    "taskflag": ("task flag", "flag de tarea"),
    "disable": ("disable", "deshabilitar"),
    "iwdg": ("IWDG", "IWDG"),
    "iwdg1": ("about 2 s*", "aprox. 2 s*"),
    "bat": ("Battery ADC", "ADC de batería"),
    "bat1": ("not implemented", "no implementado"),
    "tim": ("TIM4 PWM", "PWM de TIM4"),
    "tim1": ("50 Hz · 1 µs ticks", "50 Hz · ticks de 1 µs"),
    "tim2": ("PB6 / J7 · HEAD_PAN*", "PB6 / J7 · HEAD_PAN*"),
    "tim3": ("PB7 / J8 · LEFT_ARM*", "PB7 / J8 · LEFT_ARM*"),
    "tim4": ("PB8 / J9 · RIGHT_ARM*", "PB8 / J9 · RIGHT_ARM*"),
    "tim5": ("J10 / J11 reserved", "J10 / J11 reservados"),
    "led": ("Status LED", "LED de estado"),
    "led1": ("not configured", "no configurado"),
    "rep": ("replies", "respuestas"),
    "rep1": ("8 entries", "8 entradas"),
    "snap": ("snapshot", "instantánea"),
    "snap1": ("1 · latest wins", "1 · reemplaza la anterior"),
    "diag": ("DiagnosticsTask", "DiagnosticsTask"),
    "diag1": ("Low · 1024 B · 200 ms", "Low · 1024 B · 200 ms"),
    "diag2": ("snapshot to telemetry queue", "instantánea a la cola de telemetría"),
    "tel": ("telemetry", "telemetría"),
    "tel1": ("1 entry", "1 entrada"),
    "ferr": ("frame errors", "errores de trama"),
    "ferr1": ("1 entry", "1 entrada"),
    "utx": ("UartTxTask", "UartTxTask"),
    "utx1": ("BelowNormal · 768 B · 10 ms", "BelowNormal · 768 B · 10 ms"),
    "utx2": ("sole UART writer", "único escritor UART"),
    "utx3": ("ACK/NACK, STATE, TELEM", "ACK/NACK, STATE, TELEM"),
    "states": ("Controller states · FAULT is latched", "Estados del control · FAULT queda enclavado"),
    "hbarm": ("HB + ARM", "HB + ARM"),
    "start": ("START", "START"),
    "reset": ("RESET", "RESET"),
    "f1": ("heartbeat timeout,", "timeout del heartbeat,"),
    "f2": ("invalid frame or goal,", "trama u objetivo inválido,"),
    "f3": ("limit or timing fault", "límite o tiempo inválido"),
    "states_note": (
        "Default build: PWM off. Bench and profile builds have separate gates; safety is not hardware-certified.",
        "Build normal: PWM apagado. Banco y perfil usan compuertas separadas; la seguridad no está certificada en hardware.",
    ),
    "layers": (
        "Safety mechanisms in firmware and carrier design",
        "Mecanismos de seguridad en el firmware y la carrier",
    ),
    "l1": ("Controller FAULT", "FAULT del control"),
    "l1d": (
        "500 ms heartbeat timeout or invalid input: FAULT is latched",
        "Timeout de heartbeat de 500 ms o entrada inválida: FAULT enclavado",
    ),
    "l2": ("SafetyTask output inhibit", "SafetyTask inhibe las salidas"),
    "l2d": (
        "No progress for 100 ms: outputs low; IWDG refresh stops",
        "100 ms sin progreso: salidas en bajo; deja de refrescar el IWDG",
    ),
    "l3": ("IWDG restart", "Reinicio por IWDG"),
    "l3d": (
        "IWDG timeout ≈2 s*; reset signal behaviour still to be measured",
        "Timeout del IWDG ≈2 s*; falta medir la señal durante el reset",
    ),
    "l4": ("J3 servo-rail switch", "Interruptor de servos J3"),
    "l4d": (
        "Carrier design: cuts the 6 V servo rail; power cut still to be verified",
        "Diseño de la carrier: corta el riel de 6 V; falta verificar el corte",
    ),
}
META = {
    "en": (
        "C.U.T.Y current FreeRTOS architecture",
        (
            "Current STM32F401 CubeIDE firmware: Raspberry Pi 5 talks over USART2 V2; FreeRTOS tasks route validated goals "
            "through queues; the default build keeps TIM4 PWM off. Bench and profile builds have separate explicit gates. "
            "Watchdog and fault behaviour still need supervised hardware validation."
        ),
    ),
    "es": (
        "Arquitectura FreeRTOS actual de C.U.T.Y",
        (
            "Firmware CubeIDE actual del STM32F401: la Raspberry Pi 5 se comunica por USART2 V2; las tareas FreeRTOS "
            "procesan objetivos validados mediante colas; el build normal mantiene apagado el PWM de TIM4. Los builds de "
            "banco y perfil tienen compuertas explícitas. El watchdog y los fallos aún requieren validación supervisada."
        ),
    ),
}


class Fonts:
    """Mide texto con HarfBuzz usando los mismos archivos que se incrustan."""

    def __init__(self, folder: Path):
        self.paths = {400: folder / "Inter-Regular.otf", 600: folder / "Inter-SemiBold.otf"}
        self.hb = {w: hb.Font(hb.Face(hb.Blob.from_file_path(str(p)))) for w, p in self.paths.items()}
        self.upem = {w: TTFont(p)["head"].unitsPerEm for w, p in self.paths.items()}

    def width(self, text: str, size: float, weight: int = 400) -> float:
        if not text.strip():
            return 0.0
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb[weight], buf, {"kern": True})
        return sum(p.x_advance for p in buf.glyph_positions) * size / self.upem[weight]

    def wrap(self, text: str, size: float, weight: int, max_width: float) -> list[str]:
        words, lines, line = text.split(" "), [], ""
        for word in words:
            trial = f"{line} {word}".strip()
            if line and self.width(trial, size, weight) > max_width:
                lines.append(line)
                line = word
            else:
                line = trial
        lines.append(line)
        return lines

    def embedded_css(self, text: str) -> str:
        chars = "".join(sorted(set(text + "0123456789 ·→←↑↓*≈≤µ")))
        rules = []
        for weight, path in self.paths.items():
            font = TTFont(path, recalcTimestamp=False)
            options = subset.Options()
            options.flavor = "woff2"
            options.layout_features = ["kern", "liga", "calt"]
            options.name_IDs = ["*"]
            subsetter = subset.Subsetter(options)
            subsetter.populate(text=chars)
            subsetter.subset(font)
            data = io.BytesIO()
            font.save(data)
            b64 = base64.b64encode(data.getvalue()).decode()
            rules.append(
                f"@font-face{{font-family:'{FAMILY}';font-weight:{weight};"
                f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}"
            )
        return "".join(rules)


@dataclass
class Line:
    text: str
    size: float = 12.5
    weight: int = 400
    color: str | None = None  # None: color secundario del tipo de caja
    gap: float = 0  # espacio extra antes del renglón


@dataclass
class Box:
    key: str
    x: float
    y: float
    w: float
    kind: str
    lines: list[Line]
    center: bool = False
    min_h: float = 0
    pad: float = 14
    rendered: list[tuple[str, float, float, int, str]] = field(default_factory=list)
    h: float = 0

    @property
    def right(self):
        return self.x + self.w

    @property
    def bottom(self):
        return self.y + self.h

    @property
    def cx(self):
        return self.x + self.w / 2

    @property
    def cy(self):
        return self.y + self.h / 2


class Diagram:
    def __init__(self, fonts: Fonts, lang: str):
        self.f, self.lang = fonts, lang
        self.i = 0 if lang == "en" else 1
        self.parts: list[str] = []
        self.overflow: list[str] = []
        self.texts: list[str] = []

    def t(self, key: str) -> str:
        return C[key][self.i]

    # ---- texto y cajas
    def text(self, x, y, s, size=12.5, weight=400, color=INK, anchor="start", halo=False):
        self.texts.append(s)
        extra = ' stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" paint-order="stroke"' if halo else ""
        self.parts.append(
            f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" font-weight="{weight}" fill="{color}" '
            f'text-anchor="{anchor}"{extra}>{escape(s)}</text>'
        )

    def box(self, key, x, y, w, kind, lines, center=False, min_h=0, pad=14) -> Box:
        b = Box(key, x, y, w, kind, lines, center, min_h, pad)
        title_color, body_color = KIND[kind][2:]
        avail = w - 2 * pad
        cursor = pad
        for line in lines:
            color = line.color or (title_color if line.weight == 600 else body_color)
            cursor += line.gap
            for part in self.f.wrap(line.text, line.size, line.weight, avail):
                if self.f.width(part, line.size, line.weight) > avail + 0.5:
                    self.overflow.append(f"{self.lang}:{key}: '{part}'")
                b.rendered.append((part, cursor + line.size * 1.05, line.size, line.weight, color))
                cursor += line.size * 1.5
        b.h = max(min_h, cursor + pad - 4)
        return b

    def draw(self, b: Box, rx=10):
        fill, stroke, *_ = KIND[b.kind]
        self.parts.append(
            f'<rect x="{b.x:.1f}" y="{b.y:.1f}" width="{b.w:.1f}" height="{b.h:.1f}" rx="{rx}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>'
        )
        for s, baseline, size, weight, color in b.rendered:
            if b.center:
                self.text(b.cx, b.y + baseline, s, size, weight, color, "middle")
            else:
                self.text(b.x + b.pad, b.y + baseline, s, size, weight, color)

    def arrow(self, points, color=GRAY, dashed=False, label=None, label_at=None, label_anchor="start", both=False):
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in points)
        marker = {GRAY: "g", RED: "r", AMBER: "a", PURPLE: "p"}[color]
        dash = ' stroke-dasharray="5 4"' if dashed else ""
        start = f' marker-start="url(#{marker})"' if both else ""
        self.parts.append(
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.5"{dash}{start} '
            f'marker-end="url(#{marker})" stroke-linejoin="round"/>'
        )
        if label:
            lx, ly = label_at
            self.text(lx, ly, label, 11.5, 400, color, label_anchor, halo=True)


def queue(d: Diagram, key, x, y, w, title, sub):
    return d.box(key, x, y, w, "queue", [Line(d.t(title), 13.5, 600), Line(d.t(sub), 12)], center=True, pad=12)


def build(fonts: Fonts, lang: str) -> str:
    d = Diagram(fonts, lang)
    t = d.t
    W, L = 1360, 32

    # Encabezado
    d.text(L, 44, t("title"), 22, 600, INK)
    sub = fonts.wrap(t("subtitle"), 13.5, 400, W - 2 * L)
    for k, s in enumerate(sub):
        d.text(L, 70 + k * 20, s, 13.5, 400, MUTED)
    top = 70 + len(sub) * 20 + 14

    # Raspberry Pi (arriba a la izquierda) y leyenda (arriba a la derecha)
    pi_w = 560
    pi = Box("pi", L, top, pi_w, "pi", [])
    col = (pi_w - 28) / 2
    left = d.box(
        "pi_l",
        L,
        top,
        col + 14,
        "pi",
        [
            Line(t("pi"), 15, 600),
            Line(t("pi_file"), 12.5, 400, PURPLE),
            Line(t("sends"), 11.5, 400, MUTED, 8),
            Line(t("send1")),
            Line(t("send2")),
            Line(t("send3")),
        ],
    )
    right = d.box(
        "pi_r",
        L + col,
        top,
        col + 14,
        "pi",
        [
            Line(" ", 15),
            Line(" ", 12.5),
            Line(t("reads"), 11.5, 400, MUTED, 8),
            Line(t("read1")),
            Line(t("read2")),
            Line(t("read3")),
        ],
    )
    pi.h = max(left.h, right.h)
    d.draw(pi)
    for b in (left, right):
        for s, baseline, size, weight, color in b.rendered:
            if s.strip():
                d.text(b.x + 14, top + baseline, s, size, weight, color)

    legend_x = W - L - 470
    lg = Box("legend", legend_x, top, 470, "panel", [])
    lg.h = pi.h
    d.draw(lg)
    d.text(legend_x + 16, top + 26, t("legend"), 13, 600, INK)
    swatches = [("task", "lg_task"), ("queue", "lg_queue"), ("irq", "lg_irq"), ("hw", "lg_hw"), ("safety", "lg_safety")]
    for k, (kind, key) in enumerate(swatches):
        cx = legend_x + 16 + (k % 2) * 220
        cy = top + 44 + (k // 2) * 24
        fill, stroke, *_ = KIND[kind]
        d.parts.append(
            f'<rect x="{cx}" y="{cy}" width="22" height="14" rx="4" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>'
        )
        d.text(cx + 30, cy + 11.5, t(key), 12, 400, INK)
    ay = top + 44 + 2 * 24 + 7
    ax = legend_x + 16 + 220
    d.arrow([(ax, ay), (ax + 34, ay)])
    d.text(ax + 42, ay + 4, t("lg_data"), 12, 400, INK)
    d.arrow([(ax + 100, ay), (ax + 134, ay)], RED, dashed=True)
    d.text(ax + 142, ay + 4, t("lg_sup"), 12, 400, INK)
    for k, s in enumerate(fonts.wrap(t("lg_star"), 11.5, 400, 438)):
        d.text(
            legend_x + 16,
            top + pi.h - 12 - (len(fonts.wrap(t("lg_star"), 11.5, 400, 438)) - 1 - k) * 16,
            s,
            11.5,
            400,
            MUTED,
        )

    # Contenedor STM32
    cy0 = pi.bottom + 72
    cx0, cx1 = L, W - L
    x0 = cx0 + 24
    col_w = [160, 170, 218, 196, 220, 172]
    xs, x = [], x0
    for w in col_w:
        xs.append(x)
        x += w + 22
    c1, c2, c3, c4, c5, c6 = zip(xs, col_w)

    # Seguridad (fila superior)
    sy = cy0 + 54
    safety = d.box(
        "safety",
        c3[0],
        sy,
        c5[0] + c5[1] - c3[0],
        "safety",
        [Line(t("safety"), 14, 600), Line(t("safety1"), 12.5, 400, None, 4), Line(t("safety2"))],
    )
    iwdg = d.box("iwdg", c6[0], sy, c6[1], "hw", [Line(t("iwdg"), 14, 600), Line(t("iwdg1"), 12)], center=True, pad=10)
    bat = d.box(
        "bat", c6[0], iwdg.bottom + 10, c6[1], "hw", [Line(t("bat"), 14, 600), Line(t("bat1"), 12)], center=True, pad=10
    )
    safety.h = max(safety.h, bat.bottom - sy)

    # Fila principal
    ay0 = safety.bottom + 66
    rxq = queue(d, "rxq", c2[0], ay0 + 30, c2[1], "rxq", "rxq1")
    comm = d.box(
        "comm",
        c3[0],
        ay0,
        c3[1],
        "task",
        [
            Line(t("comm"), 14, 600),
            Line(t("comm1"), 12.5, 400, None, 2),
            Line(t("comm2")),
            Line(t("comm3")),
            Line(t("comm4")),
        ],
    )
    cmd = queue(d, "cmd", c4[0], ay0, c4[1], "cmd", "cmd1")
    tgt = queue(d, "tgt", c4[0], cmd.bottom + 14, c4[1], "tgt", "tgt1")
    servo = d.box(
        "servo",
        c5[0],
        ay0,
        c5[1],
        "task",
        [
            Line(t("servo"), 14, 600),
            Line(t("servo1"), 12.5, 400, None, 2),
            Line(t("servo2")),
            Line(t("servo3")),
            Line(t("servo4")),
            Line(t("servo5")),
        ],
    )
    tim = d.box(
        "tim",
        c6[0],
        ay0,
        c6[1],
        "hw",
        [
            Line(t("tim"), 14, 600),
            Line(t("tim1"), 12.5, 400, None, 2),
            Line(t("tim2")),
            Line(t("tim3")),
            Line(t("tim4")),
            Line(t("tim5")),
        ],
    )
    row_h = max(comm.h, servo.h, tim.h, tgt.bottom - ay0)
    comm.h = servo.h = tim.h = row_h
    rxq.y = ay0 + (row_h - rxq.h) / 2

    # Fila de respuestas y salida
    ry0 = ay0 + row_h + 42
    utx = d.box(
        "utx",
        c2[0],
        ry0,
        c3[0] + c3[1] - c2[0],
        "task",
        [Line(t("utx"), 14, 600), Line(t("utx1"), 12.5, 400, None, 2), Line(t("utx2")), Line(t("utx3"))],
    )
    rep = queue(d, "rep", c4[0], ry0, c4[1], "rep", "rep1")
    snap = queue(d, "snap", c5[0] + 20, ry0, c5[1] - 40, "snap", "snap1")
    led = d.box("led", c6[0], ry0, c6[1], "hw", [Line(t("led"), 14, 600), Line(t("led1"), 12)], center=True, pad=10)
    rep.y = snap.y = ry0 + (utx.h - max(rep.h, snap.h)) / 2

    # Diagnóstico
    dy0 = ry0 + max(utx.h, rep.h, snap.h, led.h) + 42
    diag = d.box(
        "diag",
        c4[0],
        dy0,
        c5[0] + c5[1] - c4[0],
        "task",
        [Line(t("diag"), 14, 600), Line(t("diag1"), 12.5, 400, None, 2), Line(t("diag2"))],
    )
    tel = queue(d, "tel", c3[0] + 20, dy0, c3[1] - 40, "tel", "tel1")
    ferr = queue(d, "ferr", c3[0] + 20, tel.bottom + 12, c3[1] - 40, "ferr", "ferr1")
    diag.h = max(diag.h, ferr.bottom - dy0)

    # IRQ de USART2: abarca desde la fila principal hasta la de salida
    irq = Box("irq", c1[0], ay0, c1[1], "irq", [])
    irq.h = utx.bottom - ay0
    rx_part = d.box(
        "irq_rx",
        c1[0],
        ay0,
        c1[1],
        "irq",
        [
            Line(t("irq"), 14, 600),
            Line(t("irq1"), 12.5, 400, None, 2),
            Line(t("rx"), 12.5, 600, None, 10),
            Line(t("rx1")),
            Line(t("rx2")),
            Line(t("rx3")),
        ],
    )
    tx_part = d.box("irq_tx", c1[0], ry0, c1[1], "irq", [Line(t("tx"), 12.5, 600), Line(t("tx1")), Line(t("tx2"))])
    if rx_part.bottom > ry0 - 4:
        d.overflow.append(f"{lang}:irq: RX text runs into the TX section")
    d.draw(irq)
    for part, origin in ((rx_part, ay0), (tx_part, ry0)):
        for s, baseline, size, weight, color in part.rendered:
            d.text(c1[0] + 14, origin + baseline, s, size, weight, color)

    for b in (safety, iwdg, bat, rxq, comm, cmd, tgt, servo, tim, utx, rep, snap, led, diag, tel, ferr):
        d.draw(b)

    # Panel inferior: estados y capas de seguridad
    py0 = diag.bottom + 36
    half = (cx1 - cx0 - 48 - 24) / 2
    st_x, ly_x = x0, x0 + half + 24
    panels_at = len(d.parts)  # los paneles van debajo de sus títulos
    d.text(st_x + 18, py0 + 30, t("states"), 14, 600, INK)
    bw, gap = 122, 56
    sx = [st_x + 18 + k * (bw + gap) for k in range(3)]
    srow = py0 + 70
    states = [
        d.box(n, sx[k], srow, bw, "queue" if k < 2 else "task", [Line(n, 13.5, 600)], center=True, pad=12)
        for k, n in enumerate(("DISARMED", "READY", "ACTIVE"))
    ]
    fault = d.box("FAULT", sx[1], srow + 120, bw, "safety", [Line("FAULT", 13.5, 600)], center=True, pad=12)
    fx = sx[2] + bw / 2
    flines = [t("f1"), t("f2"), t("f3")]
    flen = max(fonts.width(s, 11.5) for s in flines)
    note = fonts.wrap(t("states_note"), 11.5, 400, half - 36)
    panel_h = (fault.bottom - py0) + 22 + len(note) * 17 + 14
    if fx + 10 + flen > st_x + half - 12:
        d.overflow.append(f"{lang}:states: fault conditions do not fit")

    # Capas de seguridad (derecha)
    layer_rows = []
    yy = py0 + 58
    for k in range(1, 5):
        title = t(f"l{k}")
        desc = fonts.wrap(t(f"l{k}d"), 11.5, 400, half - 80)
        layer_rows.append((k, yy, title, desc))
        yy += 22 + len(desc) * 16 + 12
    panel_h = max(panel_h, yy - py0 + 4)
    for x in (st_x, ly_x):
        d.parts.insert(
            panels_at,
            f'<rect x="{x:.1f}" y="{py0:.1f}" width="{half:.1f}" height="{panel_h:.1f}" rx="12" '
            f'fill="#FFFFFF" stroke="#D3D1C7" stroke-width="1"/>',
        )

    # Contenedor (se dibuja detrás de todo)
    cbottom = py0 + panel_h + 24
    container = (
        f'<rect x="{cx0}" y="{cy0}" width="{cx1 - cx0}" height="{cbottom - cy0:.1f}" rx="18" '
        f'fill="#FAFAF8" stroke="#B4B2A9" stroke-width="1"/>'
    )
    d.parts.insert(0, container)
    d.text(c1[0] + 140, cy0 + 32, t("stm32"), 14, 600, INK)  # a la derecha de las flechas USART2

    # Estados
    for b in states + [fault]:
        d.draw(b)
    d.arrow(
        [(states[0].right, states[0].cy), (states[1].x, states[1].cy)],
        label=t("hbarm"),
        label_at=((states[0].right + states[1].x) / 2, states[0].y - 8),
        label_anchor="middle",
    )
    d.arrow(
        [(states[1].right, states[1].cy), (states[2].x, states[2].cy)],
        label=t("start"),
        label_at=((states[1].right + states[2].x) / 2, states[1].y - 8),
        label_anchor="middle",
    )
    d.arrow([(fx, states[2].bottom), (fx, fault.cy), (fault.right, fault.cy)], RED)
    for k, s in enumerate(flines):
        d.text(fx + 10, states[2].bottom + 22 + k * 16, s, 11.5, 400, RED)
    d.arrow([(fault.x, fault.cy), (states[0].cx, fault.cy), (states[0].cx, states[0].bottom)])
    d.text((states[0].cx + fault.x) / 2, fault.cy - 8, t("reset"), 11.5, 400, MUTED, "middle")
    for k, s in enumerate(note):
        d.text(st_x + 18, fault.bottom + 28 + k * 17, s, 11.5, 400, MUTED)

    d.text(ly_x + 18, py0 + 30, t("layers"), 14, 600, INK)
    for k, yy, title, desc in layer_rows:
        d.parts.append(
            f'<circle cx="{ly_x + 32}" cy="{yy + 6}" r="12" fill="#FCEBEB" stroke="{RED}" stroke-width="1.2"/>'
        )
        d.text(ly_x + 32, yy + 10.5, str(k), 12.5, 600, RED, "middle")
        d.text(ly_x + 56, yy + 11, title, 13.5, 600, INK)
        for j, s in enumerate(desc):
            d.text(ly_x + 56, yy + 30 + j * 16, s, 11.5, 400, MUTED)

    # Flechas de datos
    def mid(a, b):
        return (a + b) / 2

    # USART2 entre la Pi y la IRQ
    rx_x, tx_x = c1[0] + 46, c1[0] + 112
    d.arrow([(rx_x, pi.bottom), (rx_x, irq.y)], PURPLE)
    d.arrow([(tx_x, irq.y), (tx_x, pi.bottom)], PURPLE)
    lx = tx_x + 18
    d.text(lx, pi.bottom + 22, t("uart"), 12.5, 600, PURPLE)
    d.text(lx, pi.bottom + 40, t("rx_pin"), 11.5, 400, PURPLE)
    d.text(lx, pi.bottom + 56, t("tx_pin"), 11.5, 400, PURPLE)

    rx_y = rxq.cy
    d.arrow([(irq.right, rx_y), (rxq.x, rx_y)])
    d.arrow([(rxq.right, rx_y), (comm.x, rx_y)])
    d.arrow([(comm.right, cmd.cy), (cmd.x, cmd.cy)])
    d.arrow([(comm.right, tgt.cy), (tgt.x, tgt.cy)])
    d.arrow([(cmd.right, cmd.cy), (servo.x, cmd.cy)])
    d.arrow([(tgt.right, tgt.cy), (servo.x, tgt.cy)])
    d.arrow([(servo.right, servo.cy), (tim.x, servo.cy)])
    # Respuestas e instantánea
    sx_rep = servo.x + 28
    d.arrow(
        [
            (sx_rep, servo.bottom),
            (sx_rep, mid(servo.bottom, rep.y)),
            (rep.cx, mid(servo.bottom, rep.y)),
            (rep.cx, rep.y),
        ]
    )
    d.arrow([(snap.cx, servo.bottom), (snap.cx, snap.y)])
    d.arrow([(rep.x, rep.cy), (utx.right, rep.cy)])
    d.arrow([(utx.x, utx.cy), (irq.right, utx.cy)])
    d.arrow([(snap.cx, snap.bottom), (snap.cx, diag.y)])
    # Diagnóstico hacia telemetría, errores, LED y salida UART
    d.arrow([(diag.x, tel.cy), (tel.right, tel.cy)])
    d.arrow([(diag.x, ferr.cy), (ferr.right, ferr.cy)])
    d.arrow([(tel.cx, tel.y), (tel.cx, utx.bottom)])
    fx_up = c2[0] + c2[1] / 2
    d.arrow([(ferr.x, ferr.cy), (fx_up, ferr.cy), (fx_up, utx.bottom)])
    d.arrow([(diag.right, diag.cy), (led.cx, diag.cy), (led.cx, led.bottom)], AMBER)
    # Supervisión
    gap_y = safety.bottom + 30
    d.arrow(
        [(servo.x + 40, servo.y), (servo.x + 40, safety.bottom)],
        RED,
        dashed=True,
        label=t("progress"),
        label_at=(servo.x + 48, gap_y + 4),
    )
    d.arrow(
        [(servo.right - 70, safety.bottom), (servo.right - 70, servo.y)],
        RED,
        dashed=True,
        label=t("taskflag"),
        label_at=(servo.right - 62, gap_y + 4),
    )
    turn = safety.bottom + 16
    d.arrow(
        [(safety.right - 20, safety.bottom), (safety.right - 20, turn), (tim.cx, turn), (tim.cx, tim.y)],
        RED,
        dashed=True,
        label=t("disable"),
        label_at=(tim.cx + 8, gap_y + 4),
    )
    d.arrow([(safety.right, iwdg.cy), (iwdg.x, iwdg.cy)], RED, dashed=True)
    d.arrow([(bat.x, bat.cy), (safety.right, bat.cy)], AMBER)

    H = int(cbottom + 32)
    markers = "".join(
        f'<marker id="{k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M1.5 1L8.5 5L1.5 9" fill="none" stroke="{c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></marker>'
        for k, c in (("g", GRAY), ("r", RED), ("a", AMBER), ("p", PURPLE))
    )
    if d.overflow:
        raise SystemExit("Text does not fit:\n  " + "\n  ".join(d.overflow))
    title, desc = META[lang]
    css = fonts.embedded_css("".join(d.texts))
    body = "".join(d.parts)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
        f'lang="{lang}" font-family="{escape(STACK, {chr(39): "&apos;"})}">'
        f"<title>{escape(title)}</title><desc>{escape(desc)}</desc>"
        f"<defs><style>{css}</style>{markers}</defs>"
        f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>{body}</svg>\n'
    )


def main():
    fonts = Fonts(FONT_DIR)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for lang in ("en", "es"):
        svg = build(fonts, lang)
        (OUTPUT / f"freertos-architecture-{lang}.svg").write_text(svg, encoding="utf-8")
        print(f"freertos-architecture-{lang}.svg: {len(svg) // 1024} KB")


if __name__ == "__main__":
    main()
