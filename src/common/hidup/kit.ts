// "Dunia hidup" look, shared kit: asset loading (Poly Haven CC0 in public/hidup), PBR materials with world-sized
// tiling, instancing helpers, wind sway. Everything is deterministic (seeded random, sway driven by the frame).
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
/** instance transform: position, uniform scale, yaw */
export const M = (x: number, y: number, z: number, s: number, yaw = 0) =>
  new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), v3(s, s, s));

// ---------------- assets ----------------
/** ground/wall textures in public/hidup/tex (<id>_diff/_nor/_rough.jpg, 2k) */
export const TEX = ["aerial_asphalt_01", "aerial_grass_rock", "dry_ground_01", "palm_tree_bark", "clay_roof_tiles",
  "plastered_wall_02", "weathered_planks", "leafy_grass", "bamboo_wall",
  // added 2026-11-26 (pj_bajau_laut): sea village, sea floor, village hall. Fetch more with tools/polyhaven.py
  "coast_sand_01", "coral_gravel", "rusty_corrugated_iron", "raw_plank_wall", "weathered_brown_planks", "seaside_rock",
  "worn_tile_floor", "painted_concrete"] as const;
/** the original nine, loaded by default (videos that need the others pass their own list to HidupScene) */
export const TEX_BASE: readonly TexId[] = TEX.slice(0, 9);
export type TexId = (typeof TEX)[number];
/** models in public/hidup/models/<id>/<id>.glb (+ textures/<id>_alpha_1k.jpg for cut-out leaves) */
export const MODELS = ["island_tree_01", "island_tree_02", "shrub_01", "shrub_02", "shrub_03", "shrub_04", "grass_medium_01", "fern_02",
  // added 2026-11-26 (pj_bajau_laut); models without leaves have no alpha file
  "plastic_crate_01", "plastic_jerrycan", "lambis_shell", "coast_rocks_01", "coast_rocks_02", "plastic_monobloc_chair_01",
  "metal_office_desk", "ceiling_fan", "wicker_basket_01", "wooden_crate_01", "sand_rocks_small_01"] as const;
export type ModelId = (typeof MODELS)[number];
const CUTOUT: ModelId[] = ["shrub_01", "shrub_02", "shrub_03", "shrub_04", "grass_medium_01", "fern_02"];

export type Hidup = {
  sky: THREE.DataTexture;
  tex: Record<TexId, { map: THREE.Texture; normal: THREE.Texture; rough: THREE.Texture }>;
  models: Record<ModelId, THREE.Object3D>;
};
let P: Promise<Hidup> | null = null;
/** loads once per page. Models load one after another (parallel big buffers failed in the render browser). */
export const loadHidup = (models: readonly ModelId[] = MODELS.slice(0, 8), texs: readonly TexId[] = TEX_BASE) => {
  if (P) return P;
  const tl = new THREE.TextureLoader();
  const tex = (p: string, srgb: boolean) => tl.loadAsync(staticFile(p)).then((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  P = (async () => {
    const sky = (await new HDRLoader().loadAsync(staticFile("hidup/sky_4k.hdr"))) as THREE.DataTexture;
    sky.mapping = THREE.EquirectangularReflectionMapping;
    const T = {} as Hidup["tex"];
    await Promise.all(texs.map(async (id) => {
      const [map, normal, rough] = await Promise.all([tex(`hidup/tex/${id}_diff.jpg`, true), tex(`hidup/tex/${id}_nor.jpg`, false), tex(`hidup/tex/${id}_rough.jpg`, false)]);
      T[id] = { map, normal, rough };
    }));
    const out = {} as Hidup["models"];
    const gl = new GLTFLoader();
    for (const m of models) {
      const g = await gl.loadAsync(staticFile(`hidup/models/${m}/${m}.glb`));
      const alpha = await tl.loadAsync(staticFile(`hidup/models/${m}/textures/${m}_alpha_1k.jpg`)).catch(() => null);
      if (alpha) alpha.flipY = false;
      g.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const cut = !!alpha && (mat.transparent || mat.alphaTest > 0 || /leaves/.test(mat.name) || CUTOUT.includes(m));
        if (cut) {
          Object.assign(mat, { alphaMap: alpha, alphaTest: 0.45, transparent: false, depthWrite: true, side: THREE.DoubleSide });
          mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaMap: alpha, alphaTest: 0.45 });
        }
        mat.envMapIntensity = 0.9;
        mat.needsUpdate = true;
      });
      out[m] = g.scene;
    }
    return { sky, tex: T, models: out };
  })();
  return P;
};

// ---------------- materials ----------------
const matCache = new Map<string, THREE.MeshStandardMaterial>();
/** PBR material from a texture set. `size` = metres covered by one texture tile (geometry must carry world-metre UVs,
 *  see worldUV, or plain UVs scaled by repeat). */
export const pbr = (H: Hidup, id: TexId, o: { size?: number; repeat?: [number, number]; color?: THREE.ColorRepresentation; rough?: number; key?: string } = {}) => {
  const key = o.key ?? `${id}|${o.size}|${o.repeat}|${o.color}|${o.rough}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const t = H.tex[id];
  const rep = o.repeat ?? [1 / (o.size ?? 1), 1 / (o.size ?? 1)];
  const c = (x: THREE.Texture) => { const y = x.clone(); y.repeat.set(rep[0], rep[1]); y.needsUpdate = true; return y; };
  const m = new THREE.MeshStandardMaterial({ map: c(t.map), normalMap: c(t.normal), roughnessMap: c(t.rough), color: o.color ?? "#ffffff", roughness: o.rough ?? 1 });
  matCache.set(key, m);
  return m;
};
/** box-projected UVs in metres (u along the face's horizontal axis, v up), so textures tile at true size */
export const worldUV = (g: THREE.BufferGeometry) => {
  const p = g.getAttribute("position") as THREE.BufferAttribute, n = g.getAttribute("normal") as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else if (ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; }
    else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};
/** a mesh that casts and receives shadows */
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
  const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x;
};

// ---------------- wind ----------------
/** seconds; set once per frame by the stage (frame / fps) */
export const WIND = { value: 0 };
/** bends vertices by height (y in the object's own space) with a travelling gust wave; amp ~ metres at 1 m height */
export const addSway = (mat: THREE.Material, amp: number) => {
  if ((mat.userData as { sway?: boolean }).sway) return;
  mat.userData.sway = true;
  mat.onBeforeCompile = (s) => {
    s.uniforms.uT = WIND;
    s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz;
      #else
      vec3 ip = modelMatrix[3].xyz;
      #endif
      float w = sin(uT * 1.6 + ip.x * 0.35 + ip.z * 0.22) * 0.6 + sin(uT * 2.7 + ip.z * 0.9) * 0.25;
      float hy = max(position.y, 0.0);
      transformed.x += w * ${amp.toFixed(3)} * hy * hy;
      transformed.z += w * ${(amp * 0.5).toFixed(3)} * hy * hy;`);
  };
  mat.customProgramCacheKey = () => `sway${amp}`;
};

// ---------------- instancing ----------------
/** many copies of a whole model (trees) */
export const scatter = (src: THREE.Object3D, mats: THREE.Matrix4[]) => {
  const g = new THREE.Group();
  if (!mats.length) return g;
  src.updateMatrixWorld(true);
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const im = new THREE.InstancedMesh(m.geometry, m.material, mats.length);
    mats.forEach((x, i) => im.setMatrixAt(i, x.clone().multiply(m.matrixWorld)));
    im.castShadow = im.receiveShadow = true; im.customDepthMaterial = m.customDepthMaterial; im.frustumCulled = false;
    g.add(im);
  });
  return g;
};
/** packs of separate clumps (grass, ferns, shrubs): each instance gets ONE clump, re-centred on its base */
export const scatterPick = (src: THREE.Object3D, mats: THREE.Matrix4[], seed: number) => {
  const g = new THREE.Group(), parts: THREE.Mesh[] = [], r = rng(seed);
  src.updateMatrixWorld(true);
  src.traverse((o) => { if ((o as THREE.Mesh).isMesh) parts.push(o as THREE.Mesh); });
  const buckets = parts.map(() => [] as THREE.Matrix4[]);
  for (const x of mats) buckets[Math.floor(r() * parts.length)].push(x);
  parts.forEach((m, k) => {
    if (!buckets[k].length) return;
    const geo = m.geometry.clone();
    const rs = new THREE.Matrix4().extractRotation(m.matrixWorld), sc = new THREE.Vector3().setFromMatrixScale(m.matrixWorld);
    geo.applyMatrix4(rs.scale(sc));
    geo.computeBoundingBox(); const b = geo.boundingBox!;
    geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    const im = new THREE.InstancedMesh(geo, m.material, buckets[k].length);
    buckets[k].forEach((x, i) => im.setMatrixAt(i, x));
    im.castShadow = im.receiveShadow = true; im.customDepthMaterial = m.customDepthMaterial; im.frustumCulled = false;
    g.add(im);
  });
  return g;
};
/** one geometry + material, many transforms (procedural plants) */
export const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[], depth?: THREE.Material, colors?: THREE.Color[]) => {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, mats.length));
  mats.forEach((x, i) => im.setMatrixAt(i, x));
  if (colors) colors.forEach((c, i) => im.setColorAt(i, c));
  if (!mats.length) im.count = 0;
  im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  if (depth) im.customDepthMaterial = depth;
  return im;
};
/** canvas texture helper (sRGB, mipmapped) */
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
/** depth material for alpha-cut cards so their shadows have the cut-out shape */
export const cutDepth = (map: THREE.Texture, alphaTest = 0.5) =>
  new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest });
