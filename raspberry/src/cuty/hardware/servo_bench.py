"""Prueba manual V2 para firmware compilado con --bench-channel; solo servo suelto."""
import argparse
import math
import time

from .robot_commands import command, parse_response, target
from .stm32_bridge import STM32Bridge

CHANNEL_AXES = {1: "HEAD_PAN", 2: "LEFT_ARM", 3: "RIGHT_ARM"}


def require_ack(bridge, wire):
    reply = bridge.exchange(wire, timeout=0.3)
    print(reply)
    parsed = parse_response(reply)
    if not parsed.accepted:
        raise RuntimeError(f"STM32 rechazo la prueba: {reply}")
    return parsed


def _hold_active_position(bridge, duration_seconds):
    """Mantiene vivo ACTIVE durante una pausa y aborta si cambia el estado."""
    deadline = time.monotonic() + duration_seconds
    while deadline - time.monotonic() > 1e-6:
        response = require_ack(bridge, command("V2,HB"))
        if response.fields[-1] != "ACTIVE":
            raise RuntimeError("STM32 salio de ACTIVE durante la prueba")
        time.sleep(min(0.1, max(0.0, deadline - time.monotonic())))


def run_test(bridge, channel, milli_units, seconds, center_seconds=1.0):
    """Mantiene una sola sesión y HB; el llamador debe cerrar/desarmar al salir."""
    if channel not in CHANNEL_AXES or not -1000 <= milli_units <= 1000:
        raise ValueError("Canal o consigna fuera de rango")
    if not math.isfinite(seconds) or not 0 < seconds <= 10:
        raise ValueError("La prueba debe durar mas de 0 y hasta 10 segundos")
    if not math.isfinite(center_seconds) or not 0 <= center_seconds <= 5:
        raise ValueError("La pausa en cero debe estar entre 0 y 5 segundos")
    response = require_ack(bridge, command("V2,HB"))
    if response.fields[-1] == "FAULT":
        require_ack(bridge, command("V2,RESET"))
    require_ack(bridge, command("V2,DISARM"))
    require_ack(bridge, command("V2,HB"))
    require_ack(bridge, command("V2,ARM"))
    require_ack(bridge, command("V2,START"))
    # START habilita el canal seleccionado en 1500 us (consigna normalizada 0).
    # Sostenerlo un momento permite observar el punto de referencia antes del objetivo.
    _hold_active_position(bridge, center_seconds)
    require_ack(bridge, target(CHANNEL_AXES[channel], milli_units))
    _hold_active_position(bridge, seconds)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", required=True)
    parser.add_argument("--channel", required=True, type=int, choices=(1, 2, 3),
                        help="Debe coincidir con el canal seleccionado al compilar")
    parser.add_argument("--target", required=True, type=int,
                        help="-1000..1000: 1400..1600 us en firmware de banco")
    parser.add_argument("--seconds", type=float, default=3)
    parser.add_argument("--center-seconds", type=float, default=1.0,
                        help="Tiempo en 0 (1500 us) antes del objetivo; 0..5 s")
    args = parser.parse_args(argv)
    if not -1000 <= args.target <= 1000:
        parser.error("--target debe estar entre -1000 y 1000")
    if not math.isfinite(args.seconds) or not 0 < args.seconds <= 10:
        parser.error("--seconds debe estar entre mas de 0 y 10")
    if not math.isfinite(args.center_seconds) or not 0 <= args.center_seconds <= 5:
        parser.error("--center-seconds debe estar entre 0 y 5")
    try:
        bridge = STM32Bridge(args.port)
        try:
            run_test(bridge, args.channel, args.target, args.seconds, args.center_seconds)
        finally:
            # También desarma ante NACK, timeout o Ctrl+C; no corta alimentación.
            bridge.close()
    except KeyboardInterrupt:
        print("Prueba interrumpida; se intento desarmar.")
        return 130
    except (OSError, RuntimeError, ConnectionError, ValueError) as exc:
        print(f"Error: {exc}")
        return 2
    print("Prueba terminada; PWM desarmado.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
