import { describe, expect, it } from "vitest";
import { Box3, BoxGeometry, Group, Mesh, Vector3 } from "three";
import nido from "../data/nido.generated.json";
import { applyTwinPose, rigTwin } from "./twinPose";

/** Piezas horneadas en coordenadas del modelo, como deja prepareRobot. */
function model() {
  const group = new Group();
  for (const name of [
    "A4_Hand_R",
    "A3_Hand_L",
    "H3_Visor",
    "S1_Body_Front_Fixed",
  ]) {
    const part = nido.parts.find((p) => p.name === name)!;
    const geometry = new BoxGeometry(2, 2, 2).translate(
      part.center[0],
      part.center[1],
      part.center[2],
    );
    const mesh = new Mesh(geometry);
    mesh.name = name;
    group.add(mesh);
  }
  return group;
}
const center = (group: Group, name: string) => {
  const mesh = group.getObjectByName(name)!;
  mesh.updateMatrixWorld(true);
  return new Box3().setFromObject(mesh).getCenter(new Vector3());
};

describe("digital twin rig", () => {
  it("swings the right hand forward and up around the shoulder", () => {
    const group = model();
    const rig = rigTwin(group);
    const before = center(group, "A4_Hand_R");
    applyTwinPose(rig, { HEAD_PAN: 0, LEFT_ARM: 0, RIGHT_ARM: 90 });
    const after = center(group, "A4_Hand_R");
    expect(after.z).toBeGreaterThan(before.z + 60);
    expect(after.y).toBeGreaterThan(before.y + 60);
    expect(
      center(group, "A3_Hand_L").distanceTo(new Vector3(-81, 40.15, -3.95)),
    ).toBeLessThan(0.5);
  });

  it("turns the face toward the LEFT_ARM side for positive HEAD_PAN", () => {
    const group = model();
    applyTwinPose(rigTwin(group), { HEAD_PAN: 30, LEFT_ARM: 0, RIGHT_ARM: 0 });
    expect(center(group, "H3_Visor").x).toBeLessThan(-15);
    expect(center(group, "S1_Body_Front_Fixed").x).toBeCloseTo(0, 3);
  });
});
