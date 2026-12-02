import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import {
  CanvasTexture,
  ImageLoader,
  LinearFilter,
  SRGBColorSpace,
} from "three";
import { modelInfo } from "../data/model";
import { prepareRobot } from "./robot";
import { applyTwinPose, rigTwin } from "./twinPose";
import { atlasFrame, drawFaceFrame } from "../communication/faceFrames";
import type { FaceAtlas, FaceFrame, TwinController } from "../twin/controller";
import { themeColor } from "../theme";

const ATLASES: readonly FaceAtlas[] = [
  "idle",
  "happy",
  "listening",
  "surprised",
];

/**
 * Pantalla LCD del gemelo: dibuja en un lienzo propio el cuadro del atlas
 * real que pide el controlador y solo vuelve a subir la textura si cambió.
 */
function createFaceScreen(images: readonly HTMLImageElement[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 320;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  let shown = "";
  return {
    texture,
    get shown() {
      return shown;
    },
    show(face: FaceFrame) {
      const key = `${face.atlas}:${face.index}`;
      if (key === shown) return;
      shown = key;
      drawFaceFrame(
        canvas.getContext("2d")!,
        atlasFrame(images[ATLASES.indexOf(face.atlas)], face.index),
      );
      texture.needsUpdate = true;
    },
  };
}

/** Robot Nido completo: piezas reales, servos simulados y cara del atlas original. */
function TwinRobot({
  controller,
  active,
}: {
  controller: TwinController;
  active: boolean;
}) {
  const { scene } = useGLTF(modelInfo.url);
  const images = useLoader(
    ImageLoader,
    ATLASES.map((name) => `${import.meta.env.BASE_URL}face/${name}.webp`),
  );
  const screen = useMemo(() => createFaceScreen(images), [images]);
  const prepared = useMemo(
    () => prepareRobot(scene, screen.texture, false),
    [scene, screen],
  );
  const rig = useMemo(() => rigTwin(prepared.object), [prepared]);
  const invalidate = useThree((state) => state.invalidate);
  useFrame(() => {
    const now = performance.now();
    controller.step(now);
    applyTwinPose(rig, controller.pose);
    screen.show(controller.face(now));
  });
  // Dibujo bajo demanda: solo se pide un cuadro si algo cambió (ahorra GPU y batería).
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let wasIdle = true;
    const tick = () => {
      const now = performance.now();
      if (controller.needsFrame(now, screen.shown)) {
        if (wasIdle) controller.wake(now);
        wasIdle = false;
        invalidate();
      } else wasIdle = true;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, controller, invalidate, screen]);
  useEffect(
    () => () => {
      prepared.materials.forEach((material) => material.dispose());
      prepared.geometries.forEach((geometry) => geometry.dispose());
      screen.texture.dispose();
    },
    [prepared, screen],
  );
  return (
    <group position={[0, 1.53, 0]} scale={prepared.measurement.scale}>
      <primitive
        object={prepared.object}
        position={prepared.measurement.center.clone().negate()}
      />
    </group>
  );
}

function Loaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(onLoaded, [onLoaded]);
  return null;
}

export default function TwinScene({
  controller,
  active,
  onLoaded,
}: {
  controller: TwinController;
  active: boolean;
  onLoaded: () => void;
}) {
  const highlight = themeColor("--orange-on-dark", "#ff9b5c");
  const warmWhite = themeColor("--orange-soft", "#fff0e6");
  const ink = themeColor("--ink", "#171717");
  return (
    <Canvas
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [1.7, 2.3, 6.4], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 7, 5]} intensity={2.8} color="#fffaf6" />
      <directionalLight position={[-5, 2, 3]} intensity={1.1} color="#ffffff" />
      <directionalLight
        position={[4, 4, -4]}
        intensity={1.2}
        color={highlight}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer
          position={[-4, 4, 3]}
          rotation-y={Math.PI / 4}
          scale={[4, 7, 1]}
          intensity={2.4}
          color="#ffffff"
        />
        <Lightformer
          position={[5, 2, 1]}
          rotation-y={-Math.PI / 3}
          scale={[3, 6, 1]}
          intensity={1.7}
          color={warmWhite}
        />
        <Lightformer
          position={[0, 6, -2]}
          rotation-x={Math.PI / 2}
          scale={[7, 4, 1]}
          intensity={2.2}
        />
      </Environment>
      <Suspense fallback={null}>
        <TwinRobot controller={controller} active={active} />
        <Loaded onLoaded={onLoaded} />
        <ContactShadows
          position={[0, 0.01, 0]}
          scale={7}
          opacity={0.32}
          blur={3}
          far={4}
          resolution={256}
          color={ink}
        />
      </Suspense>
      <OrbitControls
        target={[0, 1.6, 0]}
        enablePan={false}
        minDistance={3.6}
        maxDistance={9}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.55}
        enableDamping
      />
    </Canvas>
  );
}
