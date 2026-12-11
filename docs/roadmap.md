# Roadmap and project status

Status reviewed on 2026-12-11. **Completed — Integrated hardware demonstrated.** The team confirms the physical integrated demonstration described below. This is owner-provided confirmation and is not a repository test log. Repository-backed implementation and automated checks are listed separately. Optional characterization and future enhancements are not completion blockers.

## Completed implementation

- Raspberry Pi 5 Python application for Gemini Live conversation, audio, touchscreen expressions, camera capture, OpenCV YuNet face detection with Haar fallback, target tracking, smoothing and lost-target handling.
- STM32F401 Black Pill firmware using FreeRTOS/CMSIS-RTOS2, interrupt-driven UART V2, named-axis goals, trajectory limits, heartbeat/fault handling, and profile-gated PWM for HEAD_PAN, LEFT_ARM and RIGHT_ARM.
- Raspberry-to-STM32 UART bridge, high-level motion gate and optional face-follow adapter. Raspberry vision does not generate PWM.
- Five-tap FIR filter on the STM32 HEAD_PAN command path. A separate 511-tap microphone band-pass exists on Raspberry Pi and is disabled by default; no speech-recognition improvement is claimed.
- KiCad carrier-board design package, mechanical CAD/print files, assembly/electrical guides, and the React/Three.js website and digital-twin visualization.

## Team-confirmed physical integration

The project team reports that these components were physically tested working together on the assembled robot:

- Raspberry Pi 5 and STM32F401, communicating over UART.
- Head, left-arm and right-arm servos.
- Camera-based face detection/tracking.
- Gemini Live conversation.
- Integrated operation of those subsystems.

The repository does not contain a dated, stage-by-stage record for this confirmation. It does not establish a specific runtime duration, current or temperature measurements, electrical-safety certification, or completion of every item in the [19-stage validation procedure](guides/robot-validation.md).

## Repository evidence

- Automated checks cover Raspberry Pi software, portable STM32 logic, firmware builds and website checks. Their results validate software/build artifacts, not the physical assembly.
- The repository contains the implementation and design artifacts linked from [architecture](architecture.md), [firmware motion control](firmware/freertos-motion-control.md), and [hardware](hardware/README.md).
- Historical test videos show early Raspberry Pi menu and animated-face tests; they are not evidence of the later integrated demonstration.

## Optional follow-up work

- Record repeatable per-axis neutral/direction/limit calibration and supervised fault-response results if those measurements are needed for a future safety or reliability claim.
- Add dated duration, current, temperature and restart observations before making endurance claims.
- Reproduce saved KiCad DRC/ERC checks and record fabrication/electrical measurements if a formal board-validation report is needed.
- Optional software extensions: compatible local SFace model and consented threshold evaluation, local LLM fallback, standalone STT/TTS, live dashboard telemetry, and IMU diagnostics after sensor selection.

These are optional characterization or extensions; they do not change the completed project status or the team's confirmed integrated demonstration.
