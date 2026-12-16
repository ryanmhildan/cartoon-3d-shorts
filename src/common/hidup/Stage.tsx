// "Dunia hidup" stage: HDRI sky + image-based light, one soft-shadow sun that follows the shot, distance haze, and a
// post chain (N8AO ambient occlusion, light bloom, AgX tone map, saturation/contrast, vignette). A video gives it a
// world builder and a per-frame update that places the camera and the cast.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, Bloom, ToneMapping, HueSaturation, BrightnessContrast, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Hidup, loadHidup, WIND, ModelId, TexId } from "./kit";

export type HidupLook = {
  sun: THREE.Vector3;          // direction TO the sun (world)
  sunColor: string; sunI: number;
  envI: number; skyYaw: number; // HDRI light strength, sky turn (radians)
  fog: string; fogDensity: number;
  sat: number; contrast: number; ao: number;
};
export const DAY: HidupLook = {
  sun: new THREE.Vector3(0.55, 0.72, -0.42).normalize(), sunColor: "#fff1dc", sunI: 5.0,
  envI: 0.42, skyYaw: 0, fog: "#c4d6e8", fogDensity: 0.0011, sat: 0.22, contrast: 0.12, ao: 2.2,
};
export type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
export type HidupWorld = {
  root: THREE.Object3D;
  /** per frame: return the camera shot; move things, pose the cast */
  update: (f: number, cam: THREE.PerspectiveCamera) => Shot;
  look?: Partial<HidupLook>;
  /** optional per-frame look (time of day changing between shots); bgI = sky brightness (default 1) */
  lookAt?: (f: number) => Partial<HidupLook> & { bgI?: number };
};

const Inner: React.FC<{ H: Hidup; make: (H: Hidup) => HidupWorld }> = ({ H, make }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const world = useMemo(() => make(H), [H, make]);
  const L = useMemo(() => ({ ...DAY, ...world.look }), [world]);
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(L.sunColor, L.sunI);
    l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0002; l.shadow.normalBias = 0.03;
    const c = l.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 1; c.far = 400;
    return l;
  }, [L]);
  // set during render (not in an effect) so the very first still already has sky, light and haze
  useMemo(() => {
    scene.background = H.sky; scene.environment = H.sky;
    scene.backgroundIntensity = 1.0; scene.environmentIntensity = L.envI;
    scene.backgroundRotation.set(0, L.skyYaw, 0); scene.environmentRotation.set(0, L.skyYaw, 0);
    scene.fog = new THREE.FogExp2(L.fog, L.fogDensity);
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [H, L, scene, gl]);
  WIND.value = f / fps;
  const s = world.update(f, cam);
  const LL = world.lookAt ? { ...L, ...world.lookAt(f) } : L;
  if (world.lookAt) {
    sun.color.set(LL.sunColor); sun.intensity = LL.sunI;
    scene.environmentIntensity = LL.envI; scene.backgroundIntensity = (LL as { bgI?: number }).bgI ?? 1;
    const fog = scene.fog as THREE.FogExp2; fog.color.set(LL.fog); fog.density = LL.fogDensity;
  }
  cam.fov = s.fov; cam.near = 0.1; cam.far = 3000; cam.position.copy(s.pos); cam.lookAt(s.look); cam.updateProjectionMatrix();
  // shadow box: 90 m square centred 30 m ahead of the lens on the ground
  const fwd = s.look.clone().sub(s.pos).setY(0).normalize();
  const centre = s.pos.clone().addScaledVector(fwd, 30).setY(0);
  sun.position.copy(centre).addScaledVector(LL.sun, 150); sun.target.position.copy(centre); sun.target.updateMatrixWorld();
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <primitive object={sun} dispose={null} />
      <primitive object={sun.target} dispose={null} />
      <hemisphereLight args={["#cfe2ff", "#5a6a3a", 0.25]} />
      <EffectComposer multisampling={4}>
        <N8AO aoRadius={1.6} intensity={L.ao} distanceFalloff={1.2} halfRes={false} quality="high" />
        <Bloom intensity={0.25} luminanceThreshold={1.1} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <HueSaturation saturation={LL.sat} />
        <BrightnessContrast brightness={0.02} contrast={LL.contrast} />
        <Vignette offset={0.35} darkness={0.35} />
      </EffectComposer>
    </>
  );
};

/** the canvas for one place. `make` must be a stable function (module level). */
export const HidupScene: React.FC<{ make: (H: Hidup) => HidupWorld; models?: readonly ModelId[]; tex?: readonly TexId[] }> = ({ make, models, tex }) => {
  const { width, height } = useVideoConfig();
  const [H, setH] = useState<Hidup | null>(null);
  const [h] = useState(() => delayRender("hidup assets", { timeoutInMilliseconds: 170000 }));
  useEffect(() => { loadHidup(models, tex).then((x) => { setH(x); continueRender(h); }); }, [h, models, tex]);
  if (!H) return null;
  return (
    <AbsoluteFill style={{ background: "#c4d6e8" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.1, far: 3000 }}>
        <Inner H={H} make={make} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
