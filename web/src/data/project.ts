export type Locale = "en" | "es";
export type Copy = { en: string; es: string };
export const bi = (en: string, es: string): Copy => ({ en, es });
export const repo = "https://github.com/santi-bnt/C.U.T.Y";
export const source = (path: string) =>
  `${repo}/${path.split("/").at(-1)?.includes(".") ? "blob" : "tree"}/main/${path}`;
export type Stage = "implemented" | "validation" | "planned" | "fabrication";
export const stageNames: Record<Stage, Copy> = {
  implemented: bi("Implemented", "Implementado"),
  validation: bi("In validation", "En validación"),
  planned: bi("Planned", "Planeado"),
  fabrication: bi("THT assembly ordered", "Ensamble THT solicitado"),
};
export const components = [
  {
    id: "pi",
    name: "Raspberry Pi 5",
    tag: bi("COMPUTE", "CÓMPUTO"),
    stage: "implemented",
    detail: bi(
      "The high-level brain: AI sessions, audio, camera processing, face rendering and behavior. Basic voice conversation has been physically tested; sustained runtime remains in validation.",
      "El cerebro de alto nivel: sesiones de IA, audio, cámara, cara y comportamiento. La conversación básica se probó físicamente; la estabilidad sostenida sigue en validación.",
    ),
    interface: "Linux · Python · GPIO",
    path: "raspberry/src/cuty",
    spec: "Raspberry Pi 5",
  },
  {
    id: "display",
    name: "Display-G 3.5″",
    tag: bi("INTERFACE", "INTERFAZ"),
    stage: "implemented",
    detail: bi(
      "480 × 320 SPI touchscreen with ADS7846 touch. Renders the face and launches conversations from the menu. The builder confirmed operation together with ReSpeaker using the documented modified GPIO assignments.",
      "Pantalla táctil SPI de 480 × 320 con ADS7846. Muestra la cara e inicia conversaciones desde el menú. El constructor confirmó su funcionamiento junto al ReSpeaker con las asignaciones GPIO modificadas documentadas.",
    ),
    interface: "SPI0 · /dev/fb1 · ADS7846",
    path: "raspberry/touchscreen",
    spec: "480 × 320 · SPI",
  },
  {
    id: "audio",
    name: "ReSpeaker 2-Mics",
    tag: bi("AUDIO", "AUDIO"),
    stage: "implemented",
    detail: bi(
      "Pi HAT V2.0 with TLV320AIC3104. The builder confirmed microphone capture and speaker playback with Gemini replies, operating alongside the SPI display. Optional acoustic tuning is separate from this functional confirmation.",
      "Pi HAT V2.0 con TLV320AIC3104. El constructor confirmó captura de micrófono y reproducción con respuestas de Gemini, junto a la pantalla SPI. Los ajustes acústicos opcionales son independientes de esta confirmación funcional.",
    ),
    interface: "I²C 0x18 · I²S · ALSA",
    path: "docs/raspberry/audio.md",
    spec: "2 microphones · I²S",
  },
  {
    id: "camera",
    name: "Arducam OV5647",
    tag: bi("VISION", "VISIÓN"),
    stage: "implemented",
    detail: bi(
      "The builder confirmed OV5647 camera operation and facial tracking on the robot. Picamera2/OpenCV feed face detection and expressive gaze tracking.",
      "El constructor confirmó el funcionamiento de la cámara OV5647 y el seguimiento facial en el robot. Picamera2/OpenCV alimentan la detección y el seguimiento expresivo de la mirada.",
    ),
    interface: "CSI · Picamera2 · OpenCV",
    path: "raspberry/src/cuty/vision",
    spec: "OV5647 · CSI",
  },
  {
    id: "stm",
    name: "STM32F401 Black Pill",
    tag: bi("MOTION", "MOVIMIENTO"),
    stage: "validation",
    detail: bi(
      "STM32F401CCU6 firmware integrates USART2, FreeRTOS motion control, V2 telemetry and profile-gated PWM on PB6/J7, PB7/J8 and PB8/J9. UART was tested physically; the calibrated firmware image and safety behavior still need supervised validation.",
      "El firmware STM32F401CCU6 integra USART2, control FreeRTOS, telemetr\u00eda V2 y PWM protegido por perfil en PB6/J7, PB7/J8 y PB8/J9. UART se prob\u00f3 f\u00edsicamente; falta validar bajo supervisi\u00f3n la imagen calibrada y su seguridad.",
    ),
    interface: "UART 115200 8N1 \u00b7 TIM4 PWM",
    path: "stm32",
    spec: "STM32F401CCU6",
  },
  {
    id: "servo",
    name: "MG996R servos",
    tag: bi("ACTUATION", "ACTUACI\u00d3N"),
    stage: "validation",
    detail: bi(
      "The builder physically moved all three active carrier channels: HEAD_PAN PB6/J7, LEFT_ARM PB7/J8 and RIGHT_ARM PB8/J9. J10/J11 are reserved. Per-axis neutral, direction and safe limits still require calibration. This viewer does not control servos.",
      "El constructor movi\u00f3 f\u00edsicamente los tres canales activos: HEAD_PAN PB6/J7, LEFT_ARM PB7/J8 y RIGHT_ARM PB8/J9. J10/J11 est\u00e1n reservados. A\u00fan hace falta calibrar neutro, sentido y l\u00edmites seguros por eje. Este visor no controla servos.",
    ),
    interface: "TIM4 CH1/2/3 \u00b7 50 Hz",
    path: "hardware/electronics/kicad/cuty_carrier",
    spec: "3 active channels \u00b7 2 reserved",
  },
  {
    id: "pcb",
    name: "Carrier PCB V1.1",
    tag: bi("ELECTRONICS", "ELECTRÓNICA"),
    stage: "implemented",
    detail: bi(
      "100 × 92 mm, two-layer KiCad carrier, assembled by JLCPCB (37 THT components) with the fuse holders, fuses and JP1 shunt fitted by hand. It passed the short test and the 6 V / 5 V power checks and is installed in the fixed robot.",
      "Carrier KiCad de dos capas, 100 × 92 mm, ensamblada por JLCPCB (37 componentes THT) con los portafusibles, fusibles y el puente JP1 montados a mano. Pasó la prueba de cortos y las revisiones de 6 V y 5 V y está instalada en el robot fijo.",
    ),
    interface: "KiCad · 2 layers · THT",
    path: "hardware/electronics/kicad/cuty_carrier",
    spec: "100 × 92 mm · 2 layers",
  },
] as const;
export type ComponentId = (typeof components)[number]["id"];
export const capabilities = [
  {
    id: "voice",
    title: bi(
      "A conversation, not a command line.",
      "Una conversación, no una terminal.",
    ),
    label: bi("Conversational AI", "IA conversacional"),
    detail: bi(
      "Gemini Live and OpenAI Realtime adapters exchange audio, transcripts and tool events. Gemini hands-free conversation starts from the touchscreen.",
      "Los adaptadores Gemini Live y OpenAI Realtime intercambian audio, transcripciones y herramientas. Gemini manos libres inicia desde la pantalla.",
    ),
    evidence: bi(
      "Gemini voice turns observed on Raspberry Pi. OpenAI adapter implemented; Pi validation not documented.",
      "Se observaron turnos de Gemini en Raspberry Pi. Adaptador OpenAI implementado; sin validación documentada en la Pi.",
    ),
    path: "raspberry/src/cuty/llm",
    icon: "voice",
  },
  {
    id: "vision",
    title: bi("A little more eye contact.", "Un poco más de contacto visual."),
    label: bi(
      "Computer vision + facial tracking",
      "Visión + seguimiento facial",
    ),
    detail: bi(
      "OpenCV and YuNet, with a Haar fallback, detect faces. Target selection and smoothing turn camera coordinates into expressive eye movements.",
      "OpenCV y YuNet, con alternativa Haar, detectan caras. La selección y el suavizado convierten coordenadas de cámara en movimientos de ojos.",
    ),
    evidence: bi(
      "Camera operation and facial tracking physically confirmed by the builder. Face detection and gaze tracking, without identity recognition.",
      "Funcionamiento de cámara y seguimiento facial confirmados físicamente por el constructor. Detección y seguimiento de mirada, sin reconocimiento de identidad.",
    ),
    path: "raspberry/src/cuty/vision",
    icon: "vision",
  },
  {
    id: "face",
    title: bi("Personality, in pixels.", "Personalidad en píxeles."),
    label: bi(
      "Expressions + lip synchronization",
      "Expresiones + sincronización labial",
    ),
    detail: bi(
      "Animated eyes, blinks and a mouth respond to conversation state. Lip sync follows the playback audio envelope through a local UDP link.",
      "Ojos, parpadeos y boca responden al estado de conversación. La boca sigue la envolvente de audio reproducido mediante un enlace UDP local.",
    ),
    evidence: bi(
      "Rendering and audio-linked animation implemented. Sustained display reliability and lip-sync tuning remain in validation.",
      "Renderizado y animación con audio implementados. Estabilidad de pantalla y ajuste de sincronización en validación.",
    ),
    path: "raspberry/src/cuty/face",
    icon: "face",
  },
  {
    id: "tools",
    title: bi("Curiosity, with a toolkit.", "Curiosidad con herramientas."),
    label: bi("Local VAD + web search", "VAD local + búsqueda web"),
    detail: bi(
      "Local energy-based voice activity detection segments speech. A web-search tool can add external context to the robot’s conversation.",
      "La detección local por energía segmenta la voz. Una herramienta de búsqueda web puede añadir contexto externo a la conversación del robot.",
    ),
    evidence: bi(
      "Both paths exist in the Python application. This website runs neither AI inference nor live web searches.",
      "Ambas funciones existen en Python. Esta web no ejecuta inferencia de IA ni búsquedas en vivo.",
    ),
    path: "raspberry/src/cuty/audio/activity.py",
    icon: "tools",
  },
];
export const milestones: { stage: Stage; title: Copy; items: Copy[] }[] = [
  {
    stage: "implemented",
    title: bi("Built and working.", "Desarrollado y funcionando."),
    items: [
      bi(
        "Gemini Live + OpenAI Realtime adapters",
        "Adaptadores Gemini Live + OpenAI Realtime",
      ),
      bi(
        "Voice conversation, local VAD and web search",
        "Conversación, VAD local y búsqueda web",
      ),
      bi(
        "Camera + facial tracking: builder-confirmed on the robot",
        "Cámara y seguimiento facial: confirmados en el robot",
      ),
      bi(
        "Animated face, expressions and lip sync",
        "Cara animada, expresiones y sincronización",
      ),
      bi(
        "Touchscreen menu and carrier PCB design",
        "Menú táctil y diseño de PCB carrier",
      ),
      bi(
        "Fixed V17 robot printed and assembled; carrier PCB short-tested and installed",
        "Robot V17 fijo impreso y armado; carrier probada contra cortos e instalada",
      ),
      bi(
        "STM32 FreeRTOS firmware with the UART V2 link to the Pi",
        "Firmware FreeRTOS en la STM32 con el enlace UART V2 a la Pi",
      ),
      bi(
        "Battery power: 6 V servo rail and independent 5 V Pi converter",
        "Batería: riel de 6 V para servos y convertidor de 5 V independiente para la Pi",
      ),
    ],
  },
  {
    stage: "validation",
    title: bi("On the workbench.", "En el banco de pruebas."),
    items: [
      bi(
        "Long-session audio and lip-sync tuning",
        "Ajustes de audio y sincronización en sesiones largas",
      ),
      bi(
        "Final backlight mapping and overlay documentation",
        "Documentación final de retroiluminación y overlay",
      ),
      bi(
        "Per-axis servo calibration profile and the 19-stage physical validation",
        "Perfil de calibración por eje y la validación física de 19 etapas",
      ),
    ],
  },
  {
    stage: "planned",
    title: bi("The next frontier.", "Lo que sigue."),
    items: [
      bi(
        "Optional IMU diagnostics for future telemetry; body control is outside the fixed-base design",
        "Diagnóstico IMU opcional para telemetría futura; el control del cuerpo queda fuera del diseño de base fija",
      ),
      bi(
        "Live telemetry and connected dashboard",
        "Telemetría en vivo y dashboard conectado",
      ),
      bi(
        "Local AI fallback and identity recognition",
        "IA local alternativa y reconocimiento de identidad",
      ),
    ],
  },
];
