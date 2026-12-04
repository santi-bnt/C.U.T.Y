# STM32 Control

The fixed version controls head PAN and left/right arm motion. Body/base movement is not part of this configuration.

Inputs: validated high-level targets for HEAD_PAN, LEFT_ARM and RIGHT_ARM. Outputs: servo goals through the servos/safety boundaries, plus target/measured/error telemetry. The fixed base and torso have no actuator feedback loop; optional IMU diagnostics remain outside motion control.

`fir_filter.c/.h` provide a fixed-buffer, sample-by-sample FIR. `body_control.c/.h` apply a five-tap moving average to HEAD_PAN once per nominal 20 ms tick before the velocity/acceleration-limited trajectory; LEFT_ARM and RIGHT_ARM retain their path. The CubeIDE board application connects this controller to V2 UART and profile-gated TIM4 PWM. A/B enable is serialized and primes filter history to the current target. Existing safety states reset stale filter history. See [FIR DSP and tests](../../../docs/raspberry/digital-signal-processing-fir.md) and [motion architecture](../../../docs/firmware/freertos-motion-control.md).
