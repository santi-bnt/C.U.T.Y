<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/logo-dark.svg">
    <img src="docs/assets/brand/logo-light.svg" alt="C.U.T.Y — Companion Unit That Yaps" width="560">
  </picture>
</p>

<p align="center">
  <b>Un robot compañero de escritorio que platica, te ve y se mueve.</b><br>
  Raspberry Pi 5 como cerebro · STM32 + FreeRTOS para el movimiento · placa propia en KiCad · cuerpo impreso en 3D
</p>

<p align="center">
  <a href="https://github.com/santi-bnt/C.U.T.Y/actions/workflows/ci.yml"><img src="https://github.com/santi-bnt/C.U.T.Y/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-2f6f4f" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/Raspberry%20Pi-5-C51A4A?logo=raspberrypi&logoColor=white" alt="Raspberry Pi 5">
  <img src="https://img.shields.io/badge/STM32F401-FreeRTOS-03234B?logo=stmicroelectronics&logoColor=white" alt="STM32F401 con FreeRTOS">
  <img src="https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white" alt="Python 3.11+">
  <img src="https://img.shields.io/badge/PCB-KiCad-314CB0?logo=kicad&logoColor=white" alt="KiCad">
  <img src="https://img.shields.io/badge/web-React%20%2B%20Three.js-20232A?logo=react&logoColor=61DAFB" alt="React y Three.js">
</p>

<p align="center">
  <a href="#qué-es">Qué es</a> ·
  <a href="#cómo-funciona">Cómo funciona</a> ·
  <a href="#constrúyelo">Constrúyelo</a> ·
  <a href="#para-empezar">Para empezar</a> ·
  <a href="docs/README.md">Documentación</a> ·
  <a href="README.md">English</a>
</p>

<p align="center">
  <img src="hardware/cad/carcasa_v17_fija/renders/frente_34.png" width="32%" alt="C.U.T.Y visto de frente">
  <img src="hardware/cad/carcasa_v17_fija/renders/rayos_x.png" width="32%" alt="C.U.T.Y en rayos X con la electrónica por dentro">
  <img src="hardware/cad/carcasa_v17_fija/renders/espalda_34.png" width="32%" alt="C.U.T.Y visto de atrás">
</p>

<p align="center">
  <img src="web/public/assembly/cuty-real.png" width="44%" alt="C.U.T.Y real ensamblado sobre un escritorio">
</p>

## Qué es

C.U.T.Y (*Companion Unit That Yaps*) es un robot de escritorio de 31.6 cm, hecho como proyecto de Ingeniería en Robótica en el Tecnológico de Monterrey, Campus Guadalajara. Le hablas y te contesta en voz alta, sus ojos animados te siguen con una cámara, y gira la cabeza y mueve los brazos. Todo está en este repositorio: el software en Python de la Raspberry Pi, el firmware FreeRTOS de la STM32, la placa base, la carcasa imprimible, una página web interactiva y las guías para armarlo paso a paso.

| Capacidad | Qué hace |
| --- | --- |
| **Platica** | Conversación manos libres con Gemini Live (OpenAI opcional), búsqueda en la web, contexto de la sesión y respuestas en el idioma en que le hables. |
| **Ve** | Detección de caras con la cámara (YuNet, con Haar de respaldo), seguimiento y descripción de la escena cuando se le pide. El reconocimiento facial local es opcional y con consentimiento. |
| **Expresa** | Ojos animados que parpadean, expresiones que siguen la conversación y una boca que se mueve con la voz. |
| **Se mueve** | Cabeza (±90°) y los dos brazos (±120°) con tres servos MG996R: trayectorias suaves, gestos y seguimiento de cabeza opcional. |
| **Pone música** | Modo música local controlado con la voz. |
| **Es seguro** | El movimiento se habilita a propósito: heartbeat con tiempo límite, ARM/START explícitos, límites por articulación desde un perfil de calibración y dos interruptores físicos. |

<p align="center">
  <a href="media/initial-tests/initial_test1.mp4"><img src="media/initial-tests/thumb-menu.jpg" width="180" alt="Video: menú táctil"></a>
  &nbsp;
  <a href="media/initial-tests/initial_test2.mp4"><img src="media/initial-tests/thumb-face.jpg" width="180" alt="Video: cara animada"></a>
  <br><sub>Primeras pruebas en la Raspberry Pi: menú táctil y cara animada. Más en <a href="media/README.md">media/</a>.</sub>
</p>

## Cómo funciona

La Raspberry Pi es el cerebro: voz, visión, la cara y el comportamiento. La STM32 se encarga de todo lo físico: recibe objetivos por articulación por UART, calcula las trayectorias en tareas de FreeRTOS y mueve los servos. La visión y la cara nunca generan PWM directamente.

```mermaid
flowchart LR
    subgraph PI["Raspberry Pi 5 · cerebro"]
        direction TB
        MIC["Micrófonos ReSpeaker"] --> VOICE["Voz + Gemini Live"]
        CAM["Cámara"] --> VISION["Detección<br/>y seguimiento"]
        VOICE --> FACE["Cara animada<br/>+ boca"]
        VISION --> FACE
        VOICE --> GATE["Compuerta de<br/>movimiento"]
        VISION --> GATE
        GATE --> BRIDGE["Puente UART"]
    end
    FACE --> LCD["Pantalla táctil 3.5″"]
    VOICE --> SPK["Bocina"]
    BRIDGE <-->|"UART V2 · 115200 8N1"| STM["STM32F401 Black Pill<br/>FreeRTOS"]
    STM -->|"PWM"| HEAD["Cabeza"]
    STM -->|"PWM"| LARM["Brazo izquierdo"]
    STM -->|"PWM"| RARM["Brazo derecho"]
```

| Capa | Detalles |
| --- | --- |
| **Software de la Raspberry** · [`raspberry/`](raspberry/README.md) | Python 3.11+. Voz y conversación (`brain/`, `llm/`, `audio/`), cara (`face/`), visión (`vision/`), puente UART, compuerta de movimiento y calibración (`hardware/`), telemetría de solo lectura (`telemetry/`), menú táctil y panel de Wi-Fi (`touchscreen/`). |
| **Firmware** · [`stm32/`](stm32/README.md) | STM32F401CCU6 Black Pill, proyecto de STM32CubeIDE con HAL, CMSIS-RTOS2 y FreeRTOS. USART2 por interrupción, protocolo V2, control de trayectoria con límites de velocidad y PWM de TIM4 en PB6/PB7/PB8. Builds separados: normal, calibración manual, banco de un servo y perfil calibrado. |
| **Protocolo** · [`docs/protocol/`](docs/protocol/protocol.md) | Registros de texto `V2,HB` / `ARM` / `START` / `DISARM` / `RESET` / objetivos por articulación; respuestas `V2,ACK`, `NACK`, `STATE`, `TELEM`. Si el enlace se pierde 500 ms, se quita el PWM. |
| **Web** · [`web/`](web/README.md) | React 19, TypeScript, Vite, React Three Fiber y GSAP: robot 3D interactivo, explorador de la placa con el netlist real de KiCad y explicaciones de FreeRTOS y DSP. |

Más detalle en la [arquitectura](docs/architecture.md) y en [control de movimiento con FreeRTOS](docs/firmware/freertos-motion-control.md).

## El hardware

| Parte | Detalle |
| --- | --- |
| **Cómputo** | Raspberry Pi 5 · STM32F401CCU6 «Black Pill» |
| **Actuadores** | 3 servos MG996R: cabeza, brazo izquierdo y brazo derecho |
| **Pantalla** | Táctil SPI de 3.5″, 480 × 320, táctil XPT2046 |
| **Audio** | ReSpeaker 2-Mics Pi HAT + bocina |
| **Cámara** | Módulo OV5647 |
| **Placa base** | [v1.1](hardware/electronics/kicad/cuty_carrier/README.md), 2 capas, 100 × 92 mm, diseñada en KiCad y ensamblada por JLCPCB. Lleva la Black Pill, el conector de la Pi, los de la pantalla y el ReSpeaker, cinco salidas de servo, fusibles y la distribución de energía. |
| **Energía** | LiPo 3S 2200 mAh → interruptor principal → fusible de 10 A → interruptor de servos → buck XL4015 a 6.0 V para los servos; y fusible de 5 A → convertidor de 5 V 5 A con USB‑C para la Pi |
| **Carcasa** | [27 piezas de PLA](hardware/cad/carcasa_v17_fija/LEEME.md) de un modelo paramétrico en CadQuery; todas caben en una cama de 180 × 180 mm y se arman sin pegamento |

<p align="center">
  <img src="hardware/electronics/kicad/cuty_carrier/fab/preview/cuty_carrier_top.png" width="46%" alt="Placa base v1.1, cara superior">
  <img src="hardware/electronics/kicad/cuty_carrier/fab/preview/cuty_carrier_bottom.png" width="46%" alt="Placa base v1.1, cara inferior">
</p>

[Lista de materiales](docs/hardware/bom.md) completa y [cableado](docs/hardware/wiring.md).

## Constrúyelo

Las guías están escritas para alguien sin experiencia en electrónica.

| Guía | Qué cubre |
| --- | --- |
| [**Guía de armado · versión fija**](docs/guides/armado-cuty-fijo/README.md) | 44 pasos ilustrados, de las cajas al robot terminado. También como [versión interactiva](docs/guides/armado-cuty-fijo/index.html) sin internet, con animaciones y vista 3D. |
| [**Puesta en marcha eléctrica**](docs/guides/puesta-en-marcha-electrica/README.md) | Prueba de cortos, ajuste del buck a 6 V, convertidor de 5 V, interruptores y consumo de la batería, con fotos anotadas de la placa real. |
| [**Carcasa: piezas, impresión y tornillos**](hardware/cad/carcasa_v17_fija/LEEME.md) | Las 27 piezas, cómo imprimirlas, la lista de tornillos y el orden de armado del cuerpo. |
| [**Validación física final**](docs/guides/robot-validation.md) | 19 etapas supervisadas: enlace, calibración, movimiento y el robot completo. |

## Para empezar

<details>
<summary><b>Voz en una computadora (Windows, macOS o Linux)</b></summary>

```sh
cd raspberry
python -m venv .venv
.venv/bin/pip install -r requirements.txt      # Windows: .\.venv\Scripts\pip
cp .env.example .env                            # pon tu GEMINI_API_KEY
.venv/bin/python -m cuty                        # push-to-talk; --hands-free para modo continuo
```

En Windows, `./raspberry/scripts/dev_setup.ps1` prepara el entorno. Dispositivos de audio y proveedores en el [README de la Raspberry](raspberry/README.md). Nunca subas el `.env`.
</details>

<details>
<summary><b>Pantalla, cara y voz en la Raspberry Pi</b></summary>

```sh
bash raspberry/scripts/setup_raspberry.sh            # raspberry/.venv con la app de voz
sudo python3 raspberry/touchscreen/cuty_launcher.py  # abre el menú a mano
bash raspberry/touchscreen/install.sh                # instálalo como servicio cuando funcione
```

La pantalla necesita Linux con el framebuffer y el táctil ADS7846 configurados, y `raspberry/touchscreen/requirements.txt`. El botón C.U.T.Y del menú inicia la conversación manos libres con expresiones y boca. Detalles en el [README de la pantalla](raspberry/touchscreen/README.md).
</details>

<details>
<summary><b>Firmware de la STM32</b></summary>

```sh
python stm32/blackpill_uart/build.py                  # build normal: salidas deshabilitadas
python stm32/blackpill_uart/build.py --calibration    # calibración manual, un eje a la vez
python stm32/blackpill_uart/build.py --profile perfil-confirmado.json   # build calibrado de tres ejes
python stm32/tests/run_host_tests.py                  # pruebas en la computadora del control y las tareas
```

Necesita `arm-none-eabi-gcc` en el PATH (o STM32CubeIDE). Graba el ELF o el BIN con STM32CubeProgrammer por ST-Link/SWD. Empieza con la [calibración manual](docs/firmware/servo-calibration.md) y el [README del firmware](stm32/blackpill_uart/README.md).
</details>

<details>
<summary><b>Página web</b></summary>

```sh
cd web
npm ci
npm run dev
```

Requiere Node.js 22.12+. La página es solo frontend y funciona sin el robot. Ver el [README de la web](web/README.md).
</details>

<details>
<summary><b>Carcasa (CadQuery)</b></summary>

```sh
cd hardware/cad/carcasa_v17/fuente_cad/v17
pip install cadquery==2.8.0 trimesh manifold3d
CUTY_FIJO=1 python3 build.py --rebuild
```

Los STL listos para imprimir ya están en [`carcasa_v17_fija/STL_imprimir/`](hardware/cad/carcasa_v17_fija/STL_imprimir). Ver el [README del CAD](hardware/cad/README.md).
</details>

## Estructura del repositorio

```text
C.U.T.Y/
├── raspberry/          Python: voz, LLM, cara, visión, menú táctil, puente UART
├── stm32/
│   ├── blackpill_uart/ Proyecto de STM32CubeIDE: firmware FreeRTOS de la Black Pill
│   ├── App/  Board/    Control, protocolo y seguridad portables + adaptadores HAL
│   └── tests/          Pruebas del firmware en la computadora
├── hardware/
│   ├── cad/            Carcasa en CadQuery, STL listos para imprimir, renders
│   └── electronics/    Placa base v1.1 en KiCad, Gerbers, BOM, archivos del pedido a JLCPCB
├── web/                Página interactiva (React + Three.js)
├── docs/               Arquitectura, roadmap, guías, protocolo, notas de hardware/firmware/Pi
└── media/              Videos de las primeras pruebas
```

## Pruebas

| Conjunto | Comando | Qué revisa |
| --- | --- | --- |
| Software de la Raspberry | `cd raspberry && python -m pytest -q` | 327 pruebas: conversación, cara, visión, compuerta de movimiento, puente UART, calibración, música |
| Firmware en la computadora | `python stm32/tests/run_host_tests.py` | Parser, trayectorias, seguridad, calibración y el adaptador del RTOS |
| Firmware para el MCU | `python stm32/blackpill_uart/build.py` | Build ARM completo de la imagen de la Black Pill |
| Web | `cd web && npm run lint && npm test && npm run build` | Lint, pruebas unitarias (incluida la integridad de los datos de la placa) y build de producción |

Las cuatro corren en [CI](.github/workflows/ci.yml) en cada push y pull request. Que pasen las pruebas y los builds no certifica el robot armado; las revisiones de hardware están en la [guía de validación](docs/guides/robot-validation.md).

## Estado

La versión fija está construida: cuerpo impreso, placa base ensamblada, software de la Raspberry Pi y firmware de la STM32. El estado punto por punto, con lo observado en el hardware y lo que falta validar, está en el [roadmap](docs/roadmap.md).

## Equipo

**Santiago Benavent** · **Joshua Menchaca** · **Andre Pinto**

Ingeniería en Robótica, Tecnológico de Monterrey, Campus Guadalajara, 2026. Las contribuciones son bienvenidas; ver [CONTRIBUTING](CONTRIBUTING.md).

## Uso de IA

La página web del proyecto en `web/` (diseño, textos, la sección de la guía de armado, los diagramas y el gemelo digital 3D) se escribió con ayuda sustancial de un asistente de programación con IA (Claude, de Anthropic). El equipo dirigió el trabajo, revisó cada cambio, corrió las pruebas de lint, unitarias y de navegador, y aplicó y publicó cada actualización. El hardware, el firmware y el software de la Raspberry Pi del robot son trabajo propio del equipo; ahí la IA solo se usó para revisiones puntuales y apoyo con la documentación. El gemelo digital del sitio también puede responder con Gemini o con un modelo local de Ollama, pero solo si quien lo visita escribe su propia clave o tiene Ollama en su computadora.

## Agradecimientos

Hecho con [FreeRTOS](https://www.freertos.org/), STM32Cube HAL, [KiCad](https://www.kicad.org/), [CadQuery](https://cadquery.readthedocs.io/), [OpenCV](https://opencv.org/) (YuNet), la [API de Gemini](https://ai.google.dev/), [React Three Fiber](https://r3f.docs.pmnd.rs/) y [Three.js](https://threejs.org/).

## Licencia

[MIT](LICENSE). El código de terceros dentro de `stm32/blackpill_uart/` (HAL/CMSIS de ST y FreeRTOS) conserva sus propias licencias.
