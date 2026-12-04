import { bi, type Copy } from "./project";
export interface MotionTask {
  id: string;
  name: string;
  priority: string;
  condition: Copy;
  summary: Copy;
  implementation: Copy;
  activation: Copy;
  responsibility: Copy;
  io: Copy;
  resources: Copy;
  files: string[];
  status: Copy;
}
export const motionTasks: MotionTask[] = [
  {
    id: "communication",
    name: "CommunicationTask",
    priority: "AboveNormal / 1536 B",
    condition: bi("USART2 RX interrupt", "Interrupción RX de USART2"),
    summary: bi(
      "Validates frames and publishes the latest joint goals.",
      "Valida tramas y publica los objetivos articulares más recientes.",
    ),
    implementation: bi(
      "HAL RX hook and portable V2 parser integrated",
      "Recepción HAL y parser V2 portable integrados",
    ),
    activation: bi(
      "RX queue event; batches up to 64 bytes, then yield",
      "Evento de cola RX; lotes de hasta 64 bytes y cede CPU",
    ),
    responsibility: bi(
      "Consume timestamped RX bytes, parse strict LF/CRLF V2 commands, reject stale or malformed input, and replace each axis mailbox with its newest goal.",
      "Consume bytes RX con marca de tiempo, analiza comandos V2 estrictos LF/CRLF, rechaza entradas inválidas o tardías y conserva el objetivo más reciente por eje.",
    ),
    io: bi(
      "USART2 IRQ → RX queue → command queue / axis mailboxes",
      "IRQ USART2 → cola RX → cola de comandos / buzones por eje",
    ),
    resources: bi(
      "RX queue (256 timestamped bytes), control queue (8), three one-entry target mailboxes. ISR enqueues with zero timeout.",
      "Cola RX (256 bytes con tiempo), cola de control (8) y tres buzones de una entrada. La ISR encola sin espera.",
    ),
    files: [
      "stm32/App/communication/uart_protocol.c",
      "stm32/App/rtos/motion_tasks.c",
    ],
    status: bi(
      "V2 UART replies were received on the physical Pi/STM32 link; parser and queue edge cases have host tests.",
      "Se recibieron respuestas V2 por UART Pi/STM32; el parser y los bordes de cola tienen pruebas host.",
    ),
  },
  {
    id: "servo",
    name: "ServoControlTask",
    priority: "High / 1536 B",
    condition: bi(
      "10 ms poll · 20 ms trajectory step",
      "Consulta cada 10 ms · trayectoria cada 20 ms",
    ),
    summary: bi(
      "Owns controller state, applies the five-tap HEAD_PAN FIR and prepares bounded setpoints for three axes.",
      "Posee el estado del control, aplica FIR de cinco coeficientes a HEAD_PAN y calcula consignas limitadas para tres ejes.",
    ),
    implementation: bi(
      "Portable control, FIR and trajectory integrated",
      "Control portable, FIR y trayectoria integrados",
    ),
    activation: bi(
      "10 ms absolute poll; update after 20 ms elapsed",
      "Consulta absoluta cada 10 ms; actualiza al acumular 20 ms",
    ),
    responsibility: bi(
      "Consumes fresh goals, bounds velocity and acceleration, and updates commanded positions. A physical output callback is compiled only in the separate bench/profile/calibration modes.",
      "Consume objetivos recientes, limita velocidad y aceleración y actualiza posiciones comandadas. La salida física solo se enlaza en modos separados de banco, perfil o calibración.",
    ),
    io: bi(
      "Latest normalized target → commanded position (never measured position)",
      "Último objetivo normalizado → posición comandada (nunca medida)",
    ),
    resources: bi(
      "Three latest-goal mailboxes; absolute 10 ms deadline; snapshot queue (1)",
      "Tres buzones de objetivo reciente; plazo absoluto de 10 ms; cola de instantánea (1)",
    ),
    files: [
      "stm32/App/control/body_control.c",
      "stm32/App/servos/servo.c",
      "stm32/App/rtos/motion_tasks.c",
    ],
    status: bi(
      "Each carrier channel has moved in a single-channel bench test; coordinated profile output and mechanical limits remain unverified.",
      "Cada canal de la carrier se movió en una prueba individual; la salida coordinada por perfil y los límites mecánicos siguen sin validar.",
    ),
  },
  {
    id: "safety",
    name: "SafetyTask",
    priority: "High1 / 768 B",
    condition: bi(
      "10 ms monitor · 100 ms liveness threshold",
      "Monitor cada 10 ms · umbral de actividad de 100 ms",
    ),
    summary: bi(
      "Monitors control-task progress and stops feeding the IWDG after a stall.",
      "Supervisa el avance de la tarea de control y deja de refrescar IWDG si se bloquea.",
    ),
    implementation: bi(
      "State machine and task-liveness supervision integrated",
      "Máquina de estados y supervisión de actividad integradas",
    ),
    activation: bi(
      "SafetyTask runs every 10 ms; heartbeat timeout is 500 ms",
      "SafetyTask corre cada 10 ms; el timeout heartbeat es 500 ms",
    ),
    responsibility: bi(
      "Signals the controller and checks its progress. If it stalls for 100 ms, outputs are disabled and the independent watchdog is allowed to reset the MCU. Heartbeat FAULT recovery still requires RESET and explicit re-arming.",
      "Notifica al control y revisa su avance. Si se bloquea 100 ms, deshabilita salidas y permite que el watchdog independiente reinicie el MCU. Recuperar FAULT por heartbeat exige RESET y armado explícito.",
    ),
    io: bi(
      "Controller progress / heartbeat age → latched fault path",
      "Avance del control / edad de heartbeat → ruta de fallo enclavado",
    ),
    resources: bi(
      "Task flags, output-disable callback and IWDG refresh callback",
      "Flags de tarea, callback de deshabilitación y callback de refresh IWDG",
    ),
    files: ["stm32/App/safety/safety.c", "stm32/App/rtos/motion_tasks.c"],
    status: bi(
      "Source implements the monitor and reset path; fault injection, reset pin behavior and mechanism safety still need hardware validation.",
      "El código implementa monitor y ruta de reinicio; faltan pruebas de fallo, señal durante reset y seguridad mecánica en hardware.",
    ),
  },
  {
    id: "diagnostics",
    name: "DiagnosticsTask",
    priority: "Low / 1024 B",
    condition: bi(
      "200 ms snapshot interval",
      "Intervalo de instantánea de 200 ms",
    ),
    summary: bi(
      "Moves the latest controller snapshot to a bounded telemetry queue without blocking motion control.",
      "Mueve la instantánea reciente a la cola de telemetría sin bloquear el control de movimiento.",
    ),
    implementation: bi(
      "V2 UART telemetry implemented",
      "Telemetría UART V2 implementada",
    ),
    activation: bi(
      "200 ms / 5 Hz snapshot production",
      "Instantánea cada 200 ms / 5 Hz",
    ),
    responsibility: bi(
      "Copies the single-slot snapshot into a single-slot telemetry queue; drops it if TX is behind. Positions are commanded values, not servo measurements.",
      "Copia la instantánea de una entrada a la cola de telemetría; la descarta si TX se atrasa. Son consignas, no mediciones del servo.",
    ),
    io: bi(
      "Snapshot → telemetry queue → UartTxTask",
      "Instantánea → cola de telemetría → UartTxTask",
    ),
    resources: bi(
      "Snapshot queue (1) and telemetry queue (1); drop on congestion",
      "Colas de instantánea (1) y telemetría (1); descarta con congestión",
    ),
    files: ["stm32/App/rtos/motion_tasks.c"],
    status: bi(
      "UartTxTask sends V2 TELEM snapshots; execution time and stack high-water marks have not been measured.",
      "UartTxTask envía instantáneas V2 TELEM; faltan mediciones de ejecución y margen de pila.",
    ),
  },
  {
    id: "tx",
    name: "UartTxTask",
    priority: "BelowNormal / 768 B",
    condition: bi("10 ms poll", "Consulta cada 10 ms"),
    summary: bi(
      "Serializes replies and telemetry as the only UART transmitter.",
      "Serializa respuestas y telemetría; es el único transmisor UART.",
    ),
    implementation: bi(
      "Board-layer TX task integrated",
      "Tarea TX de placa integrada",
    ),
    activation: bi(
      "Polls reply/event queues every 10 ms",
      "Consulta colas de respuesta cada 10 ms",
    ),
    responsibility: bi(
      "Drains replies and telemetry, formats V2 ACK/NACK, STATE and TELEM records, then transmits complete lines through HAL.",
      "Drena respuestas y telemetría, forma registros V2 ACK/NACK, STATE y TELEM y transmite líneas completas con HAL.",
    ),
    io: bi(
      "Reply queues / telemetry → USART2 TX",
      "Colas de respuesta / telemetría → USART2 TX",
    ),
    resources: bi(
      "Single UART writer; blocking HAL transmit with a 100 ms call timeout.",
      "Único escritor UART; HAL transmit bloqueante con timeout de llamada de 100 ms.",
    ),
    files: ["stm32/Board/cuty_board.c", "stm32/blackpill_uart/Core/Src/main.c"],
    status: bi(
      "UART command acknowledgements were received physically; telemetry cadence and congestion behavior still need bench characterization.",
      "Se recibieron ACK UART en la prueba física; falta caracterizar telemetría y congestión en banco.",
    ),
  },
  {
    id: "imu",
    name: "IMU diagnostics",
    priority: "TBD",
    condition: bi("Future · sensor-dependent", "Futura · depende del sensor"),
    summary: bi(
      "An optional sensor diagnostics interface, kept outside motion control.",
      "Interfaz opcional para diagnóstico de sensores, separada del control de movimiento.",
    ),
    implementation: bi("Not implemented", "No implementada"),
    activation: bi("Future; sensor-dependent", "Futura; depende del sensor"),
    responsibility: bi(
      "Reserve timestamped sensor measurements for future telemetry; do not feed actuator targets or motion feedback.",
      "Reservar mediciones de sensores con timestamp para telemetría futura; no alimentar objetivos ni realimentación de actuadores.",
    ),
    io: bi(
      "Future sensor → diagnostic telemetry",
      "Sensor futuro → telemetría de diagnóstico",
    ),
    resources: bi(
      "Planned only; no task allocated",
      "Sólo planeado; sin tarea creada",
    ),
    files: ["stm32/App/imu/imu.h"],
    status: bi(
      "Planned: interface declaration only.",
      "Planned: sólo declaración de interfaz.",
    ),
  },
];
export const motionSteps = [
  bi(
    "Raspberry generates PAN +0.35 in normalized demo units.",
    "Raspberry genera PAN +0.35 en unidades normalizadas de demostración.",
  ),
  bi(
    "UART delivers V2,TARGET,HEAD_PAN,350 followed by LF.",
    "UART entrega V2,TARGET,HEAD_PAN,350 seguido de LF.",
  ),
  bi(
    "CommunicationTask validates the frame and range.",
    "CommunicationTask valida la trama y el rango.",
  ),
  bi(
    "The joint's single-slot mailbox replaces its obsolete goal.",
    "El buzón de la articulación reemplaza sus objetivos obsoletos.",
  ),
  bi(
    "ServoControlTask computes a velocity- and acceleration-limited transition.",
    "ServoControlTask calcula una transición limitada en velocidad y aceleración.",
  ),
  bi(
    "TIM4 would latch the PAN pulse width. No hardware output occurs here.",
    "TIM4 aplicaría el ancho de pulso PAN. Aquí no se genera salida física.",
  ),
  bi(
    "DiagnosticsTask returns commanded-position telemetry, not a measurement.",
    "DiagnosticsTask devuelve telemetría de posición comandada, no una medición.",
  ),
  bi(
    "Heartbeat is lost: after the illustrative 500 ms timeout, ACTIVE → FAULT; freeze the commanded setpoint, never auto-center. Physical policy remains unverified.",
    "Se pierde el heartbeat: tras el timeout ilustrativo de 500 ms, ACTIVE → FAULT; congelar la consigna, nunca centrar automáticamente. La política física aún no está validada.",
  ),
];
export const motionStepLabels = [
  bi("Step 1 · Raspberry Pi 5", "Paso 1 · Raspberry Pi 5"),
  bi("Step 2 · UART link", "Paso 2 · Enlace UART"),
  bi("Step 3 · CommunicationTask", "Paso 3 · CommunicationTask"),
  bi("Step 4 · FreeRTOS goal queue", "Paso 4 · Cola de objetivos FreeRTOS"),
  bi("Step 5 · ServoControlTask", "Paso 5 · ServoControlTask"),
  bi(
    "Step 6 · Timer output proposal",
    "Paso 6 · Propuesta de salida por timer",
  ),
  bi("Step 7 · DiagnosticsTask", "Paso 7 · DiagnosticsTask"),
  bi(
    "Step 8 · SafetyTask / heartbeat loss",
    "Paso 8 · SafetyTask / pérdida de heartbeat",
  ),
];
export const motionStepNodes = [
  "raspberry",
  "raspberry",
  "stm32",
  "stm32",
  "stm32",
  "servos",
  "stm32",
  "stm32",
] as const;
export const motionStepTasks = [
  undefined,
  undefined,
  "communication",
  "communication",
  "servo",
  undefined,
  "diagnostics",
  "safety",
] as const;
