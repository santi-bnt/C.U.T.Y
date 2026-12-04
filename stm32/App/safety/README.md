# STM32 Safety

The portable control path enforces DISARMED/READY/ACTIVE/FAULT transitions, heartbeat
expiry and latched fault recovery. The command/controller layers reject invalid or
out-of-range goals; the trajectory controller bounds position, velocity and
acceleration. The default firmware build leaves PWM callbacks disabled, and physical
output requires the separate profile build plus explicit ARM/START.

All physical movement must pass STM32 safety checks. Sleep/wake or connection loss
must not bypass limits. The board-level electrical interlock and power-cut behavior
are not implemented here and require hardware review.

These software checks do not establish physical safety. Interlocks, task-liveness
watchdog validation and mechanical fault policy remain pending. See
[states, risks and testing](../../../docs/firmware/freertos-motion-control.md).
