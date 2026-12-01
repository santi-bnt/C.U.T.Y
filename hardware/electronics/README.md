# C.U.T.Y Electronics

KiCad is the PCB source of truth. [`kicad/cuty_carrier`](kicad/cuty_carrier/README.md) holds the carrier project, its schematic and its `fab/` exports (Gerbers, BOM, placement files).

The carrier v1.1 documents the STM32F401 Black Pill, Raspberry UART connection, servo connectors, future IMU connector, display/audio and power distribution. The board was ordered assembled from JLCPCB and is installed in the fixed robot; the continuity checks and power bring-up are in the [electrical bring-up guide](../../docs/guides/puesta-en-marcha-electrica/README.md). Coordinate wiring, rails and grounding with [wiring](../../docs/hardware/wiring.md) before hardware integration.


## Carrier board v1.1

[`kicad/cuty_carrier`](kicad/cuty_carrier/README.md): 2-layer, 100 × 92 mm carrier for Raspberry Pi 5, STM32F401 Black Pill, Display-G, ReSpeaker and five servo connectors. Native KiCad files, Gerbers, BOM, schematic PDF and previews are in that project. Order files and placement corrections for the documented JLCPCB order are in `kicad/cuty_carrier/fab/jlcpcb/`; PCBWay PCBA files are retained as an alternative in `kicad/cuty_carrier/fab/pcba/`. The saved DRC report lists 50 silkscreen warnings, zero severity-error entries and zero unconnected pads; this is a saved report, not a new hardware validation.
