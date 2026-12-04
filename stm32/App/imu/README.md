# STM32 IMU

This directory reserves an interface for optional sensor diagnostics such as timestamped measurements and validity reporting. Measurements are not connected to the actuator command or feedback path.

No sensor model, driver, sample rate, or coordinate frame is selected. imu.h declares only a future timestamped sample/read interface; imu.c remains a TODO. No task is created. If diagnostics are implemented, measurements may be reported as telemetry without becoming feedback for HEAD_PAN, LEFT_ARM or RIGHT_ARM.
