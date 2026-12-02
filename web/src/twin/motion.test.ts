import { describe, expect, it } from "vitest";
import { GESTURES, LIMITS, MAX_SPEED, MotionPlayer } from "./motion";

describe("twin motion", () => {
  it("raises the right arm for a wave and returns to rest", () => {
    const motion = new MotionPlayer();
    motion.play("wave", 0);
    const changes = motion.step(0, 0.016);
    expect(changes).toContainEqual({ axis: "RIGHT_ARM", degrees: 150 });
    let peak = 0;
    for (let t = 16; t <= 2400; t += 16) {
      motion.step(t, 0.016);
      peak = Math.max(peak, motion.pose.RIGHT_ARM);
    }
    expect(peak).toBeGreaterThan(110);
    expect(motion.busy).toBe(false);
    expect(Math.abs(motion.pose.RIGHT_ARM)).toBeLessThan(2);
  });

  it("never moves faster than a real servo", () => {
    const motion = new MotionPlayer();
    motion.play("armsUp", 0);
    motion.step(0, 0.1);
    expect(motion.pose.LEFT_ARM).toBeLessThanOrEqual(MAX_SPEED * 0.1 + 1e-9);
  });

  it("keeps every keyframe inside the axis limits", () => {
    for (const frames of Object.values(GESTURES))
      for (const [, goal] of frames)
        for (const [axis, value] of Object.entries(goal ?? {}))
          expect(value).toBeGreaterThanOrEqual(
            LIMITS[axis as keyof typeof LIMITS][0],
          );
  });
});

describe("twin controller", async () => {
  const { TwinController } = await import("./controller");
  it("draws every frame while moving and only on blinks or glances when idle", () => {
    const twin = new TwinController();
    twin.step(0);
    const shown = (t: number) => {
      const face = twin.face(t);
      return `${face.atlas}:${face.index}`;
    };
    twin.play("wave", 10);
    let moving = 0;
    for (let t = 20; t < 1500; t += 16) {
      if (twin.needsFrame(t, shown(t))) moving++;
      twin.step(t);
    }
    expect(moving).toBe(Math.ceil((1500 - 20) / 16));
    for (let t = 1500; t < 4000; t += 16) twin.step(t);
    // En reposo solo cambia la cara al parpadear o mover los ojos (~1 vez por segundo).
    let idle = 0;
    let key = shown(4000);
    for (let t = 4000; t < 14000; t += 16) {
      if (twin.needsFrame(t, key)) {
        idle++;
        key = shown(t);
      }
    }
    expect(idle).toBeGreaterThan(0);
    expect(idle).toBeLessThan(30);
  });
});
