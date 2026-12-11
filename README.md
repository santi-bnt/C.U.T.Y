<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/logo-dark.svg">
    <img src="docs/assets/brand/logo-light.svg" alt="C.U.T.Y — Companion Unit That Yaps" width="560">
  </picture>
</p>

<p align="center">
  <b>An expressive desk companion robot that talks, sees you and moves.</b><br>
  Raspberry Pi 5 brain · STM32 + FreeRTOS motion · custom KiCad carrier board · 3D-printed body
</p>

<p align="center">
  <a href="https://github.com/santi-bnt/C.U.T.Y/actions/workflows/ci.yml"><img src="https://github.com/santi-bnt/C.U.T.Y/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2f6f4f" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/Raspberry%20Pi-5-C51A4A?logo=raspberrypi&logoColor=white" alt="Raspberry Pi 5">
  <img src="https://img.shields.io/badge/STM32F401-FreeRTOS-03234B?logo=stmicroelectronics&logoColor=white" alt="STM32F401 with FreeRTOS">
  <img src="https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white" alt="Python 3.11+">
  <img src="https://img.shields.io/badge/PCB-KiCad-314CB0?logo=kicad&logoColor=white" alt="KiCad">
  <img src="https://img.shields.io/badge/web-React%20%2B%20Three.js-20232A?logo=react&logoColor=61DAFB" alt="React and Three.js">
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#build-your-own">Build your own</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="docs/README.md">Docs</a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">
  <img src="web/public/assembly/cuty-real.png" width="44%" alt="The real C.U.T.Y robot assembled on a desk">
  <img src="hardware/cad/carcasa_v17_fija/renders/frente_34.png" width="32%" alt="C.U.T.Y, front three-quarter view">
  <img src="hardware/cad/carcasa_v17_fija/renders/rayos_x.png" width="32%" alt="C.U.T.Y, X-ray view showing the electronics">
  <img src="hardware/cad/carcasa_v17_fija/renders/espalda_34.png" width="32%" alt="C.U.T.Y, back three-quarter view">
</p>

<p align="center">
</p>

## Overview

C.U.T.Y — **Companion Unit That Yaps** — is a completed team project from the Robotics Engineering program at Tecnológico de Monterrey, Campus Guadalajara. The team reports a physical integrated demonstration of Raspberry Pi 5 and STM32F401 over UART, all three servos, camera-based face tracking, and Gemini Live conversation working together. This owner-provided confirmation is separate from the repository's automated and written test evidence; the 19-stage guide is a test procedure, not a claim that every stage was recorded as passed.

| Capability | What it does |
| --- | --- |
| **Talks** | Hands-free conversation with Gemini Live, web lookup, session context and multilingual replies. An OpenAI Realtime adapter is optional and is not part of the team-confirmed physical demonstration. |
| **Sees** | Camera face detection (YuNet with Haar fallback), target tracking, and on-request scene descriptions. Optional local face recognition is consent-based. |
| **Expresses** | Animated eyes, blinking, expressions driven by the conversation, and a mouth that moves with the voice. |
| **Moves** | Head pan (±90°) and both arms (±120°) on three MG996R servos, with smooth trajectories, gestures and optional head-follow. |
| **Plays music** | Local music mode controlled by voice. |
| **Constrains motion** | The firmware implements heartbeat timeout, explicit ARM/START, profile-based limits, fault handling and PWM output gating. These controls are not a claim of certified electrical safety. |

<p align="center">
  <a href="https://drive.google.com/file/d/18gS6-x06Or9xOns-f3th8akWCQ4lYdX0/view?usp=sharing"><img src="media/initial-tests/thumb-menu.jpg" width="180" alt="Video: touchscreen menu"></a>
  &nbsp;
  <a href="https://drive.google.com/file/d/18wS_ljNYKt5sPT36ad47nEqohMF8MrIP/view?usp=sharing"><img src="media/initial-tests/thumb-face.jpg" width="180" alt="Video: animated face"></a>
  <br><sub>First tests on the Raspberry Pi: touchscreen menu and animated face. More in <a href="media/README.md">media/</a>.</sub>
</p>

## How it works.

The Raspberry Pi is the brain: voice, vision, the face and behaviour. The STM32 owns everything physical: it receives named joint goals over UART, plans the trajectories in FreeRTOS tasks and drives the servos. Vision and the face never generate PWM directly.

```mermaid
flowchart LR
    subgraph PI["Raspberry Pi 5 · brain"]
        direction TB
        MIC["ReSpeaker mics"] --> VOICE["Voice + Gemini Live"]
        CAM["Camera"] --> VISION["Face detection<br/>+ tracking"]
        VOICE --> FACE["Animated face<br/>+ lip sync"]
        VISION --> FACE
        VOICE --> GATE["Motion gate<br/>(allowlist)"]
        VISION --> GATE
        GATE --> BRIDGE["UART bridge"]
    end
    FACE --> LCD["3.5″ touchscreen"]
    VOICE --> SPK["Speaker"]
    BRIDGE <-->|"UART V2 · 115200 8N1"| STM["STM32F401 Black Pill<br/>FreeRTOS"]
    STM -->|"PWM"| HEAD["Head pan"]
    STM -->|"PWM"| LARM["Left arm"]
    STM -->|"PWM"| RARM["Right arm"]
```

| Layer | Details |
| --- | --- |
| **Raspberry Pi software** · [`raspberry/`](raspberry/README.md) | Python 3.11+. Voice and conversation (`brain/`, `llm/`, `audio/`), face rendering (`face/`), vision (`vision/`), UART bridge, motion gate and calibration (`hardware/`), read-only telemetry (`telemetry/`), touchscreen menu and Wi-Fi panel (`touchscreen/`). |
| **Firmware** · [`stm32/`](stm32/README.md) | STM32F401CCU6 Black Pill, STM32CubeIDE project with HAL, CMSIS-RTOS2 and FreeRTOS. Interrupt-driven USART2, V2 protocol, trajectory control with rate limits, TIM4 PWM on PB6/PB7/PB8. Separate builds for normal, manual calibration, single-servo bench and calibrated-profile operation. |
| **Protocol** · [`docs/protocol/`](docs/protocol/protocol.md) | Text records `V2,HB` / `ARM` / `START` / `DISARM` / `RESET` / joint targets; replies `V2,ACK`, `NACK`, `STATE`, `TELEM`. A 500 ms heartbeat timeout removes PWM if the link drops. |
| **Website** · [`web/`](web/README.md) | React 19, TypeScript, Vite, React Three Fiber and GSAP: interactive 3D robot, PCB explorer with the real KiCad netlist, FreeRTOS and DSP explainers |

More detail in [architecture](docs/architecture.md) and the [FreeRTOS motion control](docs/firmware/freertos-motion-control.md) write-up.

## Hardware at a glance

| Part | Details |
| --- | --- |
| **Compute** | Raspberry Pi 5 · STM32F401CCU6 “Black Pill” |
| **Actuators** | 3 × MG996R servos: head pan, left arm, right arm |
| **Display** | 3.5″ SPI touchscreen, 480 × 320, XPT2046 touch |
| **Audio** | ReSpeaker 2-Mics Pi HAT + speaker |
| **Camera** | OV5647 camera module |
| **Carrier PCB** | [v1.1](hardware/electronics/kicad/cuty_carrier/README.md), 2 layers, 100 × 92 mm, designed in KiCad and assembled by JLCPCB. Hosts the Black Pill, Pi header, display and ReSpeaker connectors, five servo outputs, fuses and power distribution. |
| **Power** | LiPo 3S 2200 mAh → main switch → 10 A fuse → servo switch → XL4015 buck at 6.0 V for the servos, and 5 A fuse → 5 V 5 A USB‑C converter for the Pi |
| **Enclosure** | [27 PLA parts](hardware/cad/carcasa_v17_fija/LEEME.md) from a parametric CadQuery model; every part fits a 180 × 180 mm bed and assembles without glue |

<p align="center">
  <img src="hardware/electronics/kicad/cuty_carrier/fab/preview/cuty_carrier_top.png" width="46%" alt="Carrier PCB v1.1, top">
  <img src="hardware/electronics/kicad/cuty_carrier/fab/preview/cuty_carrier_bottom.png" width="46%" alt="Carrier PCB v1.1, bottom">
</p>

Full [bill of materials](docs/hardware/bom.md) and [wiring](docs/hardware/wiring.md).

## Build your own

The guides are in Spanish and written for someone with no electronics experience.

| Guide | What it covers |
| --- | --- |
| [**Assembly guide · fixed version**](docs/guides/armado-cuty-fijo/README.md) | 44 illustrated steps from the boxes to the finished robot. Also as an offline [interactive version](docs/guides/armado-cuty-fijo/index.html) with animations and a 3D view. |
| [**Electrical bring-up**](docs/guides/puesta-en-marcha-electrica/README.md) | Short test, 6 V buck adjustment, 5 V converter, switches and battery budget, with annotated photos of the real board. |
| [**Enclosure: parts, printing and screws**](hardware/cad/carcasa_v17_fija/LEEME.md) | The 27 parts, print settings, the screw list and the body assembly order. |
| [**Final physical validation**](docs/guides/robot-validation.md) | 19 supervised stages: link, calibration, motion and the whole robot. |

## Getting started

<details>
<summary><b>Voice on a desktop (Windows, macOS or Linux)</b></summary>

```sh
cd raspberry
python -m venv .venv
.venv/bin/pip install -r requirements.txt      # Windows: .\.venv\Scripts\pip
cp .env.example .env                            # add your GEMINI_API_KEY
.venv/bin/python -m cuty                        # push-to-talk; --hands-free for continuous mode
```

On Windows, `./raspberry/scripts/dev_setup.ps1` prepares the environment. See the [Raspberry README](raspberry/README.md) for audio devices and providers. Never commit `.env`.
</details>

<details>
<summary><b>Touchscreen, face and voice on the Raspberry Pi</b></summary>

```sh
bash raspberry/scripts/setup_raspberry.sh            # raspberry/.venv with the voice app
sudo python3 raspberry/touchscreen/cuty_launcher.py  # run the menu by hand
bash raspberry/touchscreen/install.sh                # install it as a service once it works
```

The screen needs Linux with the framebuffer and ADS7846 touch configured, plus `raspberry/touchscreen/requirements.txt`. The menu's C.U.T.Y button starts hands-free conversation with expressions and lip sync. Details in the [touchscreen README](raspberry/touchscreen/README.md).
</details>

<details>
<summary><b>STM32 firmware</b></summary>

```sh
python stm32/blackpill_uart/build.py                  # normal build: outputs stay disabled
python stm32/blackpill_uart/build.py --calibration    # manual calibration, one axis at a time
python stm32/blackpill_uart/build.py --profile perfil-confirmado.json   # calibrated three-axis build
python stm32/tests/run_host_tests.py                  # host tests of the controller and tasks
```

Needs `arm-none-eabi-gcc` on the PATH (or STM32CubeIDE). Flash the ELF or BIN with STM32CubeProgrammer over ST-Link/SWD. Start with the [manual calibration guide](docs/firmware/servo-calibration.md) and the [firmware README](stm32/blackpill_uart/README.md).
</details>

<details>
<summary><b>Website</b></summary>

```sh
cd web
npm ci
npm run dev
```

Requires Node.js 22.12+. The site is frontend-only and works without the robot. See the [web README](web/README.md).
</details>

<details>
<summary><b>Enclosure (CadQuery)</b></summary>

```sh
cd hardware/cad/carcasa_v17/fuente_cad/v17
pip install cadquery==2.8.0 trimesh manifold3d
CUTY_FIJO=1 python3 build.py --rebuild
```

The ready-to-print STL are already in [`carcasa_v17_fija/STL_imprimir/`](hardware/cad/carcasa_v17_fija/STL_imprimir). See the [CAD README](hardware/cad/README.md).
</details>

## Repository layout

```text
C.U.T.Y/
├── raspberry/          Python: voice, LLM, face, vision, touchscreen menu, UART bridge
├── stm32/
│   ├── blackpill_uart/ STM32CubeIDE project: FreeRTOS firmware for the Black Pill
│   ├── App/  Board/    Portable control, protocol and safety code + HAL adapters
│   └── tests/          Host tests for the firmware
├── hardware/
│   ├── cad/            CadQuery enclosure, STL ready to print, renders
│   └── electronics/    Carrier PCB v1.1 in KiCad, Gerbers, BOM, JLCPCB order files
├── web/                Interactive portfolio site (React + Three.js)
├── docs/               Architecture, roadmap, guides, protocol, hardware/firmware/Pi notes
└── media/              Videos of the first tests
```

## Testing

| Suite | Command | Checks |
| --- | --- | --- |
| Raspberry Pi software | `cd raspberry && python -m pytest -q` | Automated tests for conversation, face, vision, motion gate, UART bridge, calibration and music |
| Firmware on the host | `python stm32/tests/run_host_tests.py` | Parser, trajectories, safety, calibration and the RTOS adapter |
| Firmware for the MCU | `python stm32/blackpill_uart/build.py` | Full ARM build of the Black Pill image |
| Website | `cd web && npm run lint && npm test && npm run build` | Lint, unit tests (including PCB data integrity) and production build |

All four run in [CI](.github/workflows/ci.yml) on every push and pull request. Passing tests and builds do not certify the assembled robot; the hardware checks are in the [validation guide](docs/guides/robot-validation.md).

## Project status

**Completed — Integrated hardware demonstrated.** The project team confirms that the Raspberry Pi 5, STM32F401, UART link, three servos, camera face tracking and Gemini Live conversation were demonstrated together on the physical robot. Repository CI and documented checks are listed separately in the [roadmap](docs/roadmap.md). This confirmation does not mark all 19 stages as passed or assert runtime duration, electrical safety measurements, or other unrecorded results. Optional further characterization does not change the project’s completed status.

## Team

**Santiago Benavent** · **Joshua Menchaca** · **Andre Pinto**

Robotics Engineering, Tecnológico de Monterrey, Campus Guadalajara, 2026. Contributions are welcome; see [CONTRIBUTING](CONTRIBUTING.md).

## AI disclosure

The project website received help from AI tools; the team directed and reviewed the work.

## Acknowledgements

Built on [FreeRTOS](https://www.freertos.org/), STM32Cube HAL, [KiCad](https://www.kicad.org/), [CadQuery](https://cadquery.readthedocs.io/), [OpenCV](https://opencv.org/) (YuNet), the [Gemini API](https://ai.google.dev/), [React Three Fiber](https://r3f.docs.pmnd.rs/) and [Three.js](https://threejs.org/).

## License

[MIT](LICENSE). Vendor code inside `stm32/blackpill_uart/` (ST HAL/CMSIS and FreeRTOS) keeps its own licenses.
