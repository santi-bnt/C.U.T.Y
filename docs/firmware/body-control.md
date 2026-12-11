# Fixed-base three-joint motion control

The legacy body-stabilization PID was removed. This module does not estimate or correct base or torso movement; it plans bounded commands for the three active joints only.

The current mechanical design has a fixed base, pedestal and torso. HEAD_PAN, LEFT_ARM and RIGHT_ARM are the active joints. The carrier retains five servo connectors; J7, J8 and J9 are assigned by the CAD design to those joints, while J10 and J11 are reserved. Endpoint calibration and physical fault-response measurements are not documented as completed validation results. See [FreeRTOS motion control](freertos-motion-control.md).
