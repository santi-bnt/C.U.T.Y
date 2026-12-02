/**
 * Movimiento del gemelo digital: los mismos tres ejes del robot real.
 * Ángulos en grados. HEAD_PAN positivo gira la cara hacia el lado de LEFT_ARM
 * (izquierda de quien mira de frente). Los brazos giran sobre el eje del hombro:
 * 0 = colgando, positivo = se levanta hacia el frente.
 * Solo es simulación visual: no envía comandos al STM32 y los límites no son
 * los del perfil de calibración físico.
 */
export type Axis = "HEAD_PAN" | "LEFT_ARM" | "RIGHT_ARM";
export type Pose = Record<Axis, number>;
export const AXES: readonly Axis[] = ["HEAD_PAN", "LEFT_ARM", "RIGHT_ARM"];
export const REST: Pose = { HEAD_PAN: 0, LEFT_ARM: 0, RIGHT_ARM: 0 };
export const LIMITS: Record<Axis, readonly [number, number]> = {
  HEAD_PAN: [-45, 45],
  LEFT_ARM: [-20, 165],
  RIGHT_ARM: [-20, 165],
};
/** Velocidad máxima tipo MG996R a 6 V (≈0.17 s / 60°), en grados por segundo. */
export const MAX_SPEED = 330;

/** [milisegundos desde el inicio, objetivos]; el último cuadro solo marca el fin. */
type Keyframe = readonly [number, Partial<Pose>?];

const R = (RIGHT_ARM: number): Partial<Pose> => ({ RIGHT_ARM });
const L = (LEFT_ARM: number): Partial<Pose> => ({ LEFT_ARM });
const both = (angle: number, head?: number): Partial<Pose> => ({
  LEFT_ARM: angle,
  RIGHT_ARM: angle,
  ...(head === undefined ? {} : { HEAD_PAN: head }),
});

export const GESTURES = {
  wave: [
    [0, R(150)],
    [430, R(118)],
    [700, R(150)],
    [970, R(118)],
    [1240, R(150)],
    [1510, R(124)],
    [1800, R(0)],
    [2150],
  ],
  waveBoth: [
    [0, both(150)],
    [430, both(118)],
    [700, both(150)],
    [970, both(118)],
    [1240, both(150)],
    [1600, both(0)],
    [1950],
  ],
  armsUp: [
    [0, both(160)],
    [600, both(140)],
    [850, both(160)],
    [1100, both(140)],
    [1350, both(160)],
    [2000, both(0)],
    [2400],
  ],
  dance: [
    [0, { RIGHT_ARM: 130, LEFT_ARM: 30, HEAD_PAN: -22 }],
    [450, { RIGHT_ARM: 30, LEFT_ARM: 130, HEAD_PAN: 22 }],
    [900, { RIGHT_ARM: 130, LEFT_ARM: 30, HEAD_PAN: -22 }],
    [1350, { RIGHT_ARM: 30, LEFT_ARM: 130, HEAD_PAN: 22 }],
    [1800, both(155, 0)],
    [2250, both(80, -18)],
    [2700, both(155, 18)],
    [3150, both(80, -18)],
    [3600, both(0, 0)],
    [4000],
  ],
  sway: [
    [0, { HEAD_PAN: -15, RIGHT_ARM: 45, LEFT_ARM: 15 }],
    [750, { HEAD_PAN: 15, RIGHT_ARM: 15, LEFT_ARM: 45 }],
    [1500, { HEAD_PAN: -15, RIGHT_ARM: 45, LEFT_ARM: 15 }],
    [2250, { HEAD_PAN: 15, RIGHT_ARM: 15, LEFT_ARM: 45 }],
    [3000, both(0, 0)],
    [3400],
  ],
  lookLeft: [[0, { HEAD_PAN: 38 }], [2600, { HEAD_PAN: 0 }], [3000]],
  lookRight: [[0, { HEAD_PAN: -38 }], [2600, { HEAD_PAN: 0 }], [3000]],
  center: [[0, { HEAD_PAN: 0 }], [500]],
  shakeNo: [
    [0, { HEAD_PAN: -20 }],
    [280, { HEAD_PAN: 20 }],
    [560, { HEAD_PAN: -20 }],
    [840, { HEAD_PAN: 20 }],
    [1120, { HEAD_PAN: 0 }],
    [1400],
  ],
  ack: [[0, both(35)], [350, both(0)], [700]],
  bounce: [
    [0, both(60)],
    [320, both(25)],
    [640, both(60)],
    [960, both(0)],
    [1300],
  ],
  hug: [[0, both(85)], [1900, both(70)], [2400, both(0)], [2800]],
  present: [[0, both(70)], [1900, both(0)], [2300]],
  proud: [[0, both(130)], [1600, both(0)], [2000]],
  shrug: [[0, both(40)], [900, both(0)], [1200]],
  raiseLeft: [[0, L(160)], [2100, L(0)], [2500]],
  raiseRight: [[0, R(160)], [2100, R(0)], [2500]],
  pointLeft: [
    [0, { LEFT_ARM: 90, HEAD_PAN: 25 }],
    [2100, { LEFT_ARM: 0, HEAD_PAN: 0 }],
    [2500],
  ],
  pointRight: [
    [0, { RIGHT_ARM: 90, HEAD_PAN: -25 }],
    [2100, { RIGHT_ARM: 0, HEAD_PAN: 0 }],
    [2500],
  ],
  scared: [[0, both(150)], [800, both(0)], [1100]],
  think: [[0, { HEAD_PAN: 14 }], [1900, { HEAD_PAN: 0 }], [2300]],
  sleep: [[0, both(0, 0)], [600]],
  wake: [[0, both(160)], [750, both(0)], [1100]],
  stop: [[0, both(0, 0)], [500]],
} satisfies Record<string, readonly Keyframe[]>;
export type GestureName = keyof typeof GESTURES;

export const clampAxis = (axis: Axis, value: number) =>
  Math.min(LIMITS[axis][1], Math.max(LIMITS[axis][0], value));

export interface TargetChange {
  axis: Axis;
  degrees: number;
}

/**
 * Reproduce gestos por cuadros clave y mueve cada eje hacia su objetivo como un
 * servo: aproximación exponencial con velocidad máxima limitada.
 */
export class MotionPlayer {
  readonly pose: Pose = { ...REST };
  readonly target: Pose = { ...REST };
  private gesture: {
    frames: readonly Keyframe[];
    start: number;
    index: number;
  } | null = null;
  gestureName: GestureName | null = null;

  play(name: GestureName, nowMs: number) {
    this.gesture = { frames: GESTURES[name], start: nowMs, index: -1 };
    this.gestureName = name;
  }

  /** Vuelve a reposo los ejes que el siguiente gesto no mencione. */
  rest() {
    Object.assign(this.target, REST);
  }

  get busy() {
    return this.gesture !== null;
  }

  step(nowMs: number, dtSeconds: number): TargetChange[] {
    const changes: TargetChange[] = [];
    const gesture = this.gesture;
    if (gesture) {
      const elapsed = nowMs - gesture.start;
      while (
        gesture.index + 1 < gesture.frames.length &&
        elapsed >= gesture.frames[gesture.index + 1][0]
      ) {
        gesture.index++;
        const goal = gesture.frames[gesture.index][1];
        if (!goal) continue;
        for (const axis of AXES) {
          const value = goal[axis];
          if (value === undefined) continue;
          const clamped = clampAxis(axis, value);
          if (Math.round(clamped) !== Math.round(this.target[axis]))
            changes.push({ axis, degrees: Math.round(clamped) });
          this.target[axis] = clamped;
        }
      }
      if (gesture.index >= gesture.frames.length - 1) {
        this.gesture = null;
        this.gestureName = null;
      }
    }
    // Tolera cuadros lentos (hasta 0.5 s) para que el gesto siga el reloj real.
    const dt = Math.min(Math.max(dtSeconds, 0), 0.5);
    const follow = 1 - Math.exp(-dt * 10);
    for (const axis of AXES) {
      const wanted = (this.target[axis] - this.pose[axis]) * follow;
      const limit = MAX_SPEED * dt;
      this.pose[axis] += Math.max(-limit, Math.min(limit, wanted));
    }
    return changes;
  }
}
