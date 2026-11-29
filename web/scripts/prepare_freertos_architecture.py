"""Create localized, source-audited web copies of the historical RTOS SVG."""

from pathlib import Path
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "docs/assets/freertos-firmware-architecture.svg"
OUTPUT = ROOT / "web/public/diagrams"
SVG_NS = "http://www.w3.org/2000/svg"
XLINK_NS = "http://www.w3.org/1999/xlink"

# Preserve task/API names and replace historical values with the current
# CubeIDE firmware configuration. Each text slot stays at its original position.
COPY = {
    "C.U.T.Y STM32F401 firmware: FreeRTOS task architecture": (
        "C.U.T.Y STM32F401: current FreeRTOS task architecture",
        "C.U.T.Y STM32F401: arquitectura actual de tareas FreeRTOS",
    ),
    "Hardware timers make the pulses; tasks only decide them. Arrows are data flow, dashed lines are supervision.": (
        "TIM4 generates pulses; tasks manage setpoints. Dashed arrows show supervision.",
        "TIM4 genera los pulsos; las tareas gestionan consignas. Las flechas discontinuas indican supervisiÃ³n.",
    ),
    "STM32F401CC Black Pill: FreeRTOS V11.1 + CMSIS-RTOS2, 84 MHz, 1 kHz tick": (
        "STM32F401CC Black Pill: FreeRTOS 10.3.1 + CMSIS-RTOS2 | HSI 16 MHz | tick 1 kHz",
        "STM32F401CC Black Pill: FreeRTOS 10.3.1 + CMSIS-RTOS2 | HSI 16 MHz | tick de 1 kHz",
    ),
    "Raspberry Pi 5": ("Raspberry Pi 5", "Raspberry Pi 5"),
    "stm32_bridge.py": ("stm32_bridge.py", "stm32_bridge.py"),
    "sends": ("sends", "envÃ­a"),
    "V2,HB every 100 ms": ("V2,HB while connected", "V2,HB mientras hay enlace"),
    "V2,ARM V2,START": ("V2,ARM / V2,START", "V2,ARM / V2,START"),
    "V2,TARGET,joint,milli": ("V2,TARGET,axis,milli", "V2,TARGET,eje,milÃ©simas"),
    "reads": ("reads", "recibe"),
    "ACK / NAK per frame": ("ACK / NACK per command", "ACK / NACK por comando"),
    "TEL every 200 ms": ("TELEM about every 200 ms", "TELEM cada ~200 ms"),
    "BOOT, DIAG every 5 s": ("INFO profile ID", "INFO: ID del perfil"),
    "pin 8 → PA3": ("Pi pin 8 TX → PA3 RX", "Pi pin 8 TX → PA3 RX"),
    "PA2 → pin 10": ("PA2 TX → Pi pin 10 RX", "PA2 TX → Pi pin 10 RX"),
    "USART2": ("USART2", "USART2"),
    "115200 8N1": ("115200 · 8N1", "115200 · 8N1"),
    "USART2 IRQ": ("USART2 IRQ", "IRQ de USART2"),
    "NVIC priority 6": ("NVIC priority 6", "Prioridad NVIC 6"),
    "RX": ("RX", "RX"),
    "byte + ms stamp": ("byte + RX timestamp", "byte + marca de recepciÃ³n"),
    "errors: resync": ("errors: fault flag", "errores: aviso de fallo"),
    "marker": ("to control task", "a la tarea de control"),
    "TX": ("TX", "TX"),
    "TXE drains the": ("UartTxTask sends", "UartTxTask transmite"),
    "1 KB ring": ("HAL UART lines", "lÃ­neas por HAL UART"),
    "rx queue": ("RX queue", "Cola RX"),
    "256 x 8 B": ("256 timestamped bytes", "256 bytes con tiempo"),
    "CommunicationTask": ("CommunicationTask", "CommunicationTask"),
    "AboveNormal (32), on RX": ("AboveNormal · 1536 B", "AboveNormal · 1536 B"),
    "V2 parser, resync": ("V2 parser / validation", "Parser V2 / validaciÃ³n"),
    "50 ms gap rule": ("No frame-gap timer", "Sin timeout entre bytes"),
    "max 64 bytes, then yield": ("batch ≤64 bytes; yield 1 tick", "lote ≤64 bytes; cede 1 tick"),
    "commands": ("commands", "comandos"),
    "8 entries": ("8 entries", "8 entradas"),
    "targets": ("targets", "objetivos"),
    "3 x 1, latest": ("3 mailboxes · latest wins", "3 buzones · gana el reciente"),
    "ServoControlTask": ("ServoControlTask", "ServoControlTask"),
    "High (40), 10 / 20 ms": ("High · 1536 B · 10/20 ms", "High · 1536 B · 10/20 ms"),
    "only controller owner": ("sole controller owner", "dueÃ±o Ãºnico del control"),
    "states, HEAD_PAN FIR": ("states + HEAD_PAN FIR", "estados + FIR de HEAD_PAN"),
    "trajectory + limits": ("bounded setpoint path", "trayectoria con lÃ­mites"),
    "pulses + output gate": ("profile-gated output", "salida protegida por perfil"),
    "SafetyTask: High1 (41), every 10 ms, never touches controller state": (
        "SafetyTask: High1 · 768 B · checks every 10 ms",
        "SafetyTask: High1 · 768 B · revisa cada 10 ms",
    ),
    "ServoControlTask beat older than 50 ms: kill PWM pins, stop refreshing IWDG": (
        "No controller progress for 100 ms: lower outputs; stop IWDG refresh",
        "Sin progreso por 100 ms: baja salidas; deja de refrescar IWDG",
    ),
    "Battery at 10 Hz: below 9.9 V for 1 s = BATTERY_LOW (latched until 11.0 V)": (
        "Heartbeat timeout: 500 ms; invalid input also latches FAULT",
        "Heartbeat vence a 500 ms; una entrada invÃ¡lida tambiÃ©n enclava FAULT",
    ),
    "beat": ("progress", "progreso"),
    "flags": ("task flag", "flag de tarea"),
    "IWDG": ("IWDG", "IWDG"),
    "about 250 ms": ("about 2 s*", "aprox. 2 s*"),
    "ADC1 PA1": ("Battery ADC", "ADC de baterÃ­a"),
    "122/22 divider": ("not implemented", "no implementado"),
    "kill": ("disable", "deshabilitar"),
    "TIM4 PWM": ("TIM4 PWM", "PWM de TIM4"),
    "50 Hz, 1 us steps": ("50 Hz · 1 µs ticks", "50 Hz · ticks de 1 µs"),
    "PB6 J7 head": ("PB6 / J7 · HEAD_PAN*", "PB6 / J7 · HEAD_PAN*"),
    "PB7 J8 left arm": ("PB7 / J8 · LEFT_ARM*", "PB7 / J8 · LEFT_ARM*"),
    "PB8 J9 right arm": ("PB8 / J9 · RIGHT_ARM*", "PB8 / J9 · RIGHT_ARM*"),
    "J10, J11 held low": ("J10 / J11 reserved", "J10 / J11 reservados"),
    "LED PC13": ("Status LED", "LED de estado"),
    "state blink": ("not configured", "no configurado"),
    "replies": ("replies", "respuestas"),
    "snapshot": ("snapshot", "instantÃ¡nea"),
    "1, latest": ("1 · latest wins", "1 · reemplaza anterior"),
    "DiagnosticsTask": ("DiagnosticsTask", "DiagnosticsTask"),
    "Low (8), every 200 ms": ("Low · 1024 B · 200 ms", "Low · 1024 B · 200 ms"),
    "snapshot to telemetry, LED, DIAG 5 s": ("snapshot to telemetry queue", "instantÃ¡nea a cola de telemetrÃ­a"),
    "telemetry": ("telemetry", "telemetrÃ­a"),
    "1 entry": ("1 entry", "1 entrada"),
    "diag": ("frame errors", "errores de trama"),
    "TxTask": ("UartTxTask", "UartTxTask"),
    "Normal (24), every 5 ms": ("BelowNormal · 768 B · 10 ms", "BelowNormal · 768 B · 10 ms"),
    "the only UART writer": ("sole UART writer", "Ãºnico escritor UART"),
    "BOOT, ACK/NAK, TEL, DIAG": ("ACK/NACK, STATE, TELEM", "ACK/NACK, STATE, TELEM"),
    "Controller states (faults latch, first reason is kept)": (
        "Controller states · FAULT is latched",
        "Estados del control · FAULT queda enclavado",
    ),
    "DISARMED": ("DISARMED", "DISARMED"),
    "READY": ("READY", "READY"),
    "ACTIVE": ("ACTIVE", "ACTIVE"),
    "FAULT": ("FAULT", "FAULT"),
    "HB+ARM": ("HB + ARM", "HB + ARM"),
    "START": ("START", "START"),
    "heartbeat, RX,": ("heartbeat timeout,", "timeout heartbeat,"),
    "stale, overrun,": ("invalid frame/goal,", "trama/objetivo invÃ¡lido,"),
    "limit, battery": ("limit or timing fault", "lÃ­mite o tiempo invÃ¡lido"),
    "RESET": ("RESET", "RESET"),
    "PWM only in ACTIVE. FAULT releases the servos; RESET clears it; DISARM always works.": (
        "Default build: PWM off. Bench/profile builds have separate gates; safety is not hardware-certified.",
        "Build normal: PWM apagado. Banco/perfil usan compuertas separadas; seguridad no certificada en hardware.",
    ),
    "Four independent safety layers": (
        "Safety mechanisms in firmware and carrier design",
        "Mecanismos de seguridad en firmware y diseÃ±o de la carrier",
    ),
    "1": ("1", "1"),
    "Controller FAULT": ("Controller FAULT", "FAULT del control"),
    "500 ms without HB, bad frame, limit, low battery: released": (
        "500 ms HB timeout / invalid input: FAULT is latched",
        "Timeout HB de 500 ms / entrada invÃ¡lida: FAULT enclavado",
    ),
    "2": ("2", "2"),
    "SafetyTask kill": ("SafetyTask output inhibit", "SafetyTask inhibe salida"),
    "control task stuck > 50 ms: PWM pins forced low, latched": (
        "No progress for 100 ms: outputs low; IWDG refresh stops",
        "100 ms sin progreso: salidas bajas; cesa refresh del IWDG",
    ),
    "3": ("3", "3"),
    "IWDG reset": ("IWDG restart", "Reinicio por IWDG"),
    "safety task or scheduler stuck: MCU resets, outputs off": (
        "IWDG timeout ≈2 s*; reset signal behavior needs measurement",
        "Timeout IWDG ≈2 s*; medir señal durante reset",
    ),
    "4": ("4", "4"),
    "J3 servo switch": ("J3 servo-rail switch", "Interruptor de servos J3"),
    "hardware cut of the 6 V servo rail, always available": (
        "carrier design; assembly and power cut require verification",
        "diseño carrier; verificar ensamble y corte de potencia",
    ),
}


def audit_svg(root: ET.Element) -> None:
    for element in root.iter():
        tag = element.tag.rsplit("}", 1)[-1].lower()
        if tag == "script":
            raise ValueError("The source SVG contains a script element")
        for name, value in element.attrib.items():
            if name.lower().startswith("on"):
                raise ValueError(f"The source SVG contains an event handler: {name}")
            if name.rsplit("}", 1)[-1].lower() == "href":
                if not value.startswith("#"):
                    raise ValueError(f"The source SVG contains an external href: {value}")
    for style in root.iter():
        css = style.attrib.get("style", "")
        if "url(" in css and "url(#" not in css:
            raise ValueError("The source SVG contains an external CSS resource")


def create_copy(locale_index: int) -> bytes:
    root = ET.fromstring(SOURCE.read_bytes())
    audit_svg(root)
    title = root.find(f"{{{SVG_NS}}}title")
    description = root.find(f"{{{SVG_NS}}}desc")
    if title is None or description is None:
        raise ValueError("Expected an SVG title and accessible description")
    if locale_index == 0:
        title.text = "C.U.T.Y current FreeRTOS architecture"
        description.text = (
            "Current STM32F401 CubeIDE firmware: Raspberry Pi 5 communicates over USART2 V2; "
            "FreeRTOS tasks route validated goals through queues; the default build keeps TIM4 "
            "PWM off. Bench and profile builds have separate explicit gates. Watchdog and "
            "fault behavior still need supervised hardware validation."
        )
    else:
        title.text = "Arquitectura FreeRTOS actual de C.U.T.Y"
        description.text = (
            "Firmware actual CubeIDE del STM32F401: Raspberry Pi 5 se comunica por USART2 V2; "
            "las tareas FreeRTOS procesan objetivos validados mediante colas; el build normal "
            "mantiene apagado el PWM de TIM4. Los builds de banco y perfil tienen compuertas "
            "explÃ­citas. El watchdog y los fallos aÃºn requieren validaciÃ³n supervisada en hardware."
        )

    text_nodes = root.findall(f".//{{{SVG_NS}}}text")
    missing = []
    for node in text_nodes:
        current = " ".join("".join(node.itertext()).split())
        if not current:
            continue
        replacement = COPY.get(current)
        if replacement is None:
            missing.append(current)
            continue
        node.text = replacement[locale_index]
        for child in list(node):
            node.remove(child)
    if missing:
        raise ValueError("Unreviewed SVG text remains: " + "; ".join(sorted(set(missing))))
    ET.register_namespace("", SVG_NS)
    ET.register_namespace("xlink", XLINK_NS)
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "freertos-architecture-en.svg").write_bytes(create_copy(0))
    (OUTPUT / "freertos-architecture-es.svg").write_bytes(create_copy(1))
    print("Generated audited English and Spanish FreeRTOS SVG assets.")


if __name__ == "__main__":
    main()
