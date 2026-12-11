# Architecture and Ownership

**Project status: Completed — Integrated hardware demonstrated.** The team reports an integrated physical demonstration of the Raspberry Pi 5, STM32F401, UART, three servos, camera face tracking and Gemini Live conversation. This owner-provided confirmation is separate from repository tests and has no detailed stage-by-stage result log in the repository. The architecture components listed below are implemented; specialized measurements and safety certification are not inferred from this demo.

| Domain | Owner | Boundary |
| --- | --- | --- |
| AI/LLM, conversation, speech | Raspberry Pi 5 | brain, llm, audio |
| Camera, face detection/tracking | Raspberry Pi 5 | vision produces normalized targets |
| Eyes, pupils, mouth, expressions, screen | Raspberry Pi 5 | face renders only |
| High-level behavior | Raspberry Pi 5 | allowlisted behavior requests named-joint goals through the motion gate |
| UART bridge and telemetry server | Raspberry Pi 5 | sole UART owner, V2 commands/ACKs, reconnect without rearming, optional read-only local status API |
| PWM, servos, physical movement | STM32F401 Black Pill | FreeRTOS trajectories and profile-gated PWM for the three active channels |
| Optional sensor diagnostics | STM32F401 Black Pill | future timestamped telemetry only; no IMU feedback or body control in the fixed-base design |
| Dashboard and digital twin | Web | local visualization; status API is not connected by default |
| Mechanical sources | CAD | native SolidWorks files |
| PCB sources | Electronics | native KiCad files |

## Target flow

Camera → detector → tracker → normalized X/Y target.

- Face consumes it for pupil rendering.
- Optional head following consumes the same target through a bounded PID → local Unix socket → sole UART owner → V2 → STM32. Physical following requires explicit opt-in, a confirmed profile, a live DISARMED link and a manual touchscreen action to arm.
- Voice/behavior requests pass through an explicit action allowlist and the shared motion gate/executor → UART → STM32. Simulation is the default and does not open UART.
- Future IMU data may feed diagnostics after sensor selection and calibration; it does not feed the three-joint actuator control path.
- Raspberry audio and LLM → expression + lip-sync level over local UDP → face.
- Raspberry can aggregate subsystem and STM32 status for read-only web observation.

Vision, face rendering and the dashboard never generate PWM. The head-follow PID is a Raspberry-side face-position controller for the PAN target; the former body-stabilization PID was removed. No body PID or active IMU feedback is implemented. Keep AI expression tool events distinct from UART records.

## Current versus planned

Implemented: Raspberry touchscreen menu/Wi-Fi and animated face; camera capture, face detection and visual tracking; voice conversation and Gemini hands-free sessions; UART V2 bridge, named-axis independent and coordinated goals, cancellation/stop, simulation/test/robot gates, voice action allowlist, one-axis manual calibration, generated-profile firmware build, optional physical head-follow adapter and read-only telemetry.

Physical demonstration (team-confirmed): Raspberry Pi 5 and STM32F401 communicated over UART while the three servos, camera face tracking and Gemini Live conversation operated together. This statement reflects the team confirmation, not a repository-generated test report. The [19-stage physical validation guide](guides/robot-validation.md) remains a procedure; its individual pass criteria are not recorded as passed here.

PCB design: [carrier v1.1](../hardware/electronics/kicad/cuty_carrier/README.md) includes native KiCad sources, Gerbers, BOM and schematic exports for Pi 5, STM32F401 Black Pill, Display-G, ReSpeaker and five servo connectors. The KiCad files document the board design and manufacturing outputs; this repository does not claim electrical-safety measurements or a board-validation certification.

Implemented in software: consent-based local face templates and unknown-safe matching, plus on-demand still-image description through the existing Gemini key/session voice path. SFace model installation and threshold calibration, dashboard connection to live telemetry, local LLM fallback, standalone STT/TTS, persistent memory/behavior and optional IMU diagnostics remain optional follow-up work; see [vision privacy/setup](raspberry/face-vision.md). The team-confirmed integrated demonstration is documented separately above.

Python TODO modules and C/H comment templates define locations only; they are not functional interfaces. Existing dependencies and provider selection are preserved. The [migration inventory](history/reorganization.md) explains compatibility and untouched local files.

## Compact repository

Five code and design areas: `raspberry/`, `stm32/`, `hardware/` (CAD/electronics), `web/` and `docs/` (guides, protocol and subsystem notes, indexed in [docs/README.md](README.md)), plus `media/` for videos. Setup scripts live in `raspberry/scripts/`. The root holds only documentation, licensing and repository configuration; the old launcher wrappers were removed (see [history](history/reorganization.md)).
