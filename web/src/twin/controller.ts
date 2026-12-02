import { MotionPlayer, type GestureName, type Pose } from "./motion";
import type { Mood } from "./brain";

/** Estados con los mismos nombres que registra la app de la Raspberry Pi. */
export type TwinState =
  "IDLE" | "LISTENING" | "THINKING" | "SPEAKING" | "SLEEPING";
/** Atlas de cara reales en public/face (render original del robot). */
export type FaceAtlas = "idle" | "happy" | "listening" | "surprised";
export interface FaceFrame {
  atlas: FaceAtlas;
  /** Índice en el atlas 5×8: mirada (0–8, 9 = ojos cerrados) × 4 + boca (0–3). */
  index: number;
}
export interface LogLine {
  id: number;
  kind: "state" | "motion" | "face" | "voice" | "info";
  text: string;
}

const ATLAS: Record<Mood, FaceAtlas> = {
  idle: "idle",
  happy: "happy",
  surprised: "surprised",
  listening: "listening",
  thinking: "idle",
  sad: "idle",
  sleepy: "idle",
};
/* Mirada en una cuadrícula 3×3: fila (0 arriba, 1 centro, 2 abajo) × 3 + columna
 * (0 hacia la izquierda de quien mira, 2 hacia la derecha). 4 = al frente. */
const gazeIndex = (row: number, column: number) => row * 3 + column;
const MOUTH_CYCLE = [0, 1, 3, 2, 1, 2, 3, 1];

/**
 * Lado "robot" del gemelo: estado, cara, mirada, parpadeo y servos simulados.
 * No conoce React ni three.js; la escena llama a step() en cada cuadro.
 */
export class TwinController {
  readonly motion = new MotionPlayer();
  state: TwinState = "IDLE";
  mood: Mood = "idle";
  talking = false;
  private pointer: { x: number; at: number } = { x: 0, at: -Infinity };
  private gaze = 4;
  private nextSaccade = 0;
  private blinkUntil = 0;
  private nextBlink = -1;
  private talkStart = 0;
  private lastStep = -1;
  private lines: LogLine[] = [];
  private lineId = 0;
  private listeners = new Set<() => void>();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  get log(): readonly LogLine[] {
    return this.lines;
  }
  private write(kind: LogLine["kind"], text: string) {
    this.lines = [...this.lines.slice(-79), { id: ++this.lineId, kind, text }];
    this.emit();
  }
  info(text: string) {
    this.write("info", text);
  }
  heard(text: string, label: string) {
    this.write("voice", `[CUTY] ${label}: ${text}`);
  }

  setState(state: TwinState) {
    if (state === this.state) return;
    this.state = state;
    this.write("state", `[CUTY] STATE -> ${state}`);
  }
  setMood(mood: Mood) {
    if (mood === this.mood) return;
    this.mood = mood;
    this.write("face", `[CUTY FACE] ${mood.toUpperCase()}`);
  }
  setTalking(talking: boolean, nowMs: number) {
    this.talking = talking;
    if (talking) this.talkStart = nowMs;
  }
  play(gesture: GestureName, nowMs: number, fromRest = true) {
    if (fromRest) this.motion.rest();
    this.motion.play(gesture, nowMs);
    this.write("motion", `[MOTION] gesture ${gesture}`);
  }
  /** Posición horizontal del puntero sobre el visor, de -1 (izquierda) a 1. */
  setPointer(x: number, nowMs: number) {
    this.pointer = { x: Math.max(-1, Math.min(1, x)), at: nowMs };
  }

  get pose(): Readonly<Pose> {
    return this.motion.pose;
  }

  /**
   * La escena solo dibuja cuando hace falta; al reanudar tras una pausa se
   * reinicia el reloj para que el primer paso no salte de golpe.
   */
  wake(nowMs: number) {
    this.lastStep = nowMs;
  }

  /** ¿Hay algo que dibujar? Servos en movimiento, voz o un cuadro de cara nuevo. */
  needsFrame(nowMs: number, shownFace: string) {
    if (this.motion.busy || this.talking) return true;
    for (const axis of ["HEAD_PAN", "LEFT_ARM", "RIGHT_ARM"] as const)
      if (Math.abs(this.motion.target[axis] - this.motion.pose[axis]) > 0.05)
        return true;
    this.updateTimers(nowMs);
    const face = this.face(nowMs);
    return `${face.atlas}:${face.index}` !== shownFace;
  }

  step(nowMs: number) {
    const dtSeconds = this.lastStep < 0 ? 0 : (nowMs - this.lastStep) / 1000;
    this.lastStep = nowMs;
    for (const change of this.motion.step(nowMs, dtSeconds))
      this.write("motion", `[MOTION] ${change.axis} → ${change.degrees}°`);
    this.updateTimers(nowMs);
  }

  /** Parpadeo y mirada avanzan con el reloj aunque la escena no esté dibujando. */
  private updateTimers(nowMs: number) {
    if (this.nextBlink < 0) this.nextBlink = nowMs + 2500;
    if (nowMs > this.nextBlink) {
      this.blinkUntil = nowMs + 140;
      this.nextBlink = nowMs + 2600 + Math.random() * 3200;
    }
    this.updateGaze(nowMs);
  }

  private updateGaze(nowMs: number) {
    const pan = this.motion.pose.HEAD_PAN;
    let column = 1;
    let row = 1;
    if (nowMs - this.pointer.at < 2500) {
      column = this.pointer.x < -0.33 ? 0 : this.pointer.x > 0.33 ? 2 : 1;
    } else if (Math.abs(pan) > 12) {
      // Los ojos acompañan el giro de la cabeza (HEAD_PAN positivo = izquierda).
      column = pan > 0 ? 0 : 2;
    } else if (nowMs > this.nextSaccade) {
      this.nextSaccade = nowMs + 1600 + Math.random() * 2600;
      const roll = Math.random();
      this.gaze =
        roll < 0.55 ? 4 : gazeIndex(roll < 0.8 ? 1 : 0, roll < 0.68 ? 0 : 2);
      return;
    } else return;
    if (this.mood === "thinking") row = 0;
    if (this.mood === "sad") row = 2;
    this.gaze = gazeIndex(row, column);
  }

  /** Cuadro de cara que debe mostrar la pantalla LCD del modelo. */
  face(nowMs: number): FaceFrame {
    const atlas = ATLAS[this.mood];
    const closed =
      this.mood === "sleepy" ||
      this.state === "SLEEPING" ||
      nowMs < this.blinkUntil;
    let gaze = closed ? 9 : this.gaze;
    if (!closed && this.mood === "thinking") gaze = gazeIndex(0, 2);
    if (!closed && this.mood === "sad") gaze = gazeIndex(2, 1);
    const mouth = this.talking
      ? MOUTH_CYCLE[
          Math.floor((nowMs - this.talkStart) / 110) % MOUTH_CYCLE.length
        ]
      : 0;
    return { atlas, index: gaze * 4 + mouth };
  }
}
