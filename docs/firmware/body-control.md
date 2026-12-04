# Body control

# Three-joint motion control

The current mechanical design has a fixed base, pedestal and torso. Only three joints are active: HEAD_PAN, LEFT_ARM and RIGHT_ARM. The carrier retains five servo connectors; J7, J8 and J9 are assigned by the CAD design to those three joints, while J10 and J11 remain reserved. Electrical pin mapping, calibration, physical fit and motion safety remain unverified. Motion control commands only the three active joints; it does not estimate or correct base or torso movement. See [FreeRTOS motion control](freertos-motion-control.md).
