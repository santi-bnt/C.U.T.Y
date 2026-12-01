# C.U.T.Y documentation

Everything that is not code lives here, grouped by subsystem. Some pages are in English and some in Spanish (marked ES); the assembly guides are written in Spanish for the people who built the robot.

## Start here

| Page | What it covers |
| --- | --- |
| [Architecture](architecture.md) | Who owns what: Raspberry Pi 5 brain, STM32 motion, web, CAD and PCB, and how data flows between them |
| [Roadmap](roadmap.md) | What is implemented, what was observed on hardware and what is still pending, phase by phase |
| [Guides](guides/README.md) (ES) | Step-by-step assembly, electrical bring-up and final validation |

## Guides (ES)

- [Cómo armar a C.U.T.Y · versión fija](guides/armado-cuty-fijo/README.md): 44 illustrated steps, plus an offline [interactive version](guides/armado-cuty-fijo/index.html)
- [Puesta en marcha eléctrica](guides/puesta-en-marcha-electrica/README.md): short test, 6 V buck adjustment, 5 V converter, switches and battery budget, with annotated photos
- [Validación física final](guides/robot-validation.md): the 19 supervised integration stages

## Hardware

- [Bill of materials](hardware/bom.md): what was bought and what the team already had
- [Wiring](hardware/wiring.md): rails, grounds, UART and servo connections
- [Interactive connection map](hardware/conexiones.html) (ES): block diagram of the carrier, with [signal](assets/conexiones-senales.svg) and [power](assets/conexiones-alimentacion.svg) SVGs
- [Fixed V17 STL and web model](hardware/cad-v17-fijo.md) (ES)
- Sources: [CAD](../hardware/cad/README.md) · [carrier PCB](../hardware/electronics/kicad/cuty_carrier/README.md)

## Firmware (STM32F401 Black Pill)

- [FreeRTOS motion control](firmware/freertos-motion-control.md): tasks, queues, safety layers, timings and bring-up ([diagram](assets/freertos-firmware-architecture.svg))
- [Three-joint body control](firmware/body-control.md): HEAD_PAN, LEFT_ARM and RIGHT_ARM
- [Manual servo calibration](firmware/servo-calibration.md) (ES): moving one servo at a time from the Raspberry
- Protocol: [UART V2](protocol/protocol.md) (ES) · [telemetry](protocol/telemetry.md) (ES) · [contracts and history](protocol/README.md)

## Raspberry Pi software

- [Face](raspberry/face.md): eyes, mouth, expressions and lip sync
- [Vision](raspberry/vision.md) and [performance diagnosis](raspberry/vision-performance.md)
- [Voice-triggered vision and local face recognition](raspberry/face-vision.md)
- [Head follow](raspberry/head-follow.md) (ES): camera target → PAN servo
- [Audio](raspberry/audio.md), [voice and music volume](raspberry/voice-volume.md) and [Music Mode](raspberry/music-mode.md) (ES)
- [FIR filters for PAN tracking and voice](raspberry/digital-signal-processing-fir.md) (ES)

## History

- [Raspberry integration and repository cleanup, Nov 2026](history/reorganization.md) (ES)

## Assets

- [`assets/brand/`](assets/brand): logo, app icon and social preview. Regenerate them with [`assets/brand/make_brand.py`](assets/brand/make_brand.py).
