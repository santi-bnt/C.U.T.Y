import { MathUtils, Mesh, Quaternion, Vector3, type Object3D } from "three";
import nido from "../data/nido.generated.json";
import type { Axis, Pose } from "../twin/motion";

/**
 * Articulación del modelo Nido para el gemelo digital. prepareRobot hornea cada
 * pieza en coordenadas del modelo (mm), así que cada eje gira sus piezas
 * alrededor del pivote del CAD: posición = pivote − R·pivote.
 * Mismas piezas por eje que la demo de pose existente (assembly.ts).
 */
const PARTS: Record<Axis, RegExp> = {
  HEAD_PAN: /^(H[1-8]_|lcd_|camera_|servo_head_case)/,
  LEFT_ARM: /^(A[135]_|servo_arm_L_spline)/,
  RIGHT_ARM: /^(A[246]_|servo_arm_R_spline)/,
};

export interface TwinRig {
  joints: Record<Axis, { meshes: Mesh[]; pivot: Vector3; axis: Vector3 }>;
}

export function rigTwin(object: Object3D): TwinRig {
  const joint = (axis: Axis) => ({
    meshes: [] as Mesh[],
    pivot: new Vector3().fromArray(nido.pivots[axis].point),
    axis: new Vector3().fromArray(nido.pivots[axis].axis).normalize(),
  });
  const joints = {
    HEAD_PAN: joint("HEAD_PAN"),
    LEFT_ARM: joint("LEFT_ARM"),
    RIGHT_ARM: joint("RIGHT_ARM"),
  };
  object.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    for (const axis of Object.keys(PARTS) as Axis[])
      if (PARTS[axis].test(child.name)) joints[axis].meshes.push(child);
  });
  return { joints };
}

/**
 * Signo de cada eje en el modelo: la cara mira a +Z y LEFT_ARM está en −X.
 * HEAD_PAN positivo gira hacia −X; los brazos positivos suben hacia +Z (frente).
 */
const SIGN: Record<Axis, number> = {
  HEAD_PAN: -1,
  LEFT_ARM: -1,
  RIGHT_ARM: -1,
};
const rotation = new Quaternion();
const turned = new Vector3();

export function applyTwinPose(rig: TwinRig, pose: Pose) {
  for (const axis of Object.keys(rig.joints) as Axis[]) {
    const { meshes, pivot, axis: direction } = rig.joints[axis];
    rotation.setFromAxisAngle(
      direction,
      SIGN[axis] * MathUtils.degToRad(pose[axis]),
    );
    turned.copy(pivot).applyQuaternion(rotation);
    for (const mesh of meshes) {
      mesh.quaternion.copy(rotation);
      mesh.position.copy(pivot).sub(turned);
    }
  }
}
