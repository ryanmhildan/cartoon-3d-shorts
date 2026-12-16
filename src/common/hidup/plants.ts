// Procedural Nusantara plants for the "dunia hidup" look: coconut palms and banana plants (no CC0 model exists),
// rice paddies with dikes, roadside verges (Poly Haven grass/ferns/shrubs). All seeded, all instanced.
import * as THREE from "three";
import { Hidup, M, rng, v3, pbr, worldUV, mesh, addSway, scatter, scatterPick, instanced, canvasTex, cutDepth } from "./kit";

// ---------------- leaf strips (palm fronds, banana leaves) ----------------
type StripOpt = { len: number; width: number; pitch: number; droop: number; fold: number; seg?: number; taper?: (s: number) => number };
/** a long leaf as a bent strip: starts at the origin pointing +x, rises at `pitch` and curls down by `droop` (rad over
 *  its length); `fold` drops the edges (V-shaped cross-section). UV u across, v along (v = 1 at the tip). */
const stripGeo = (o: StripOpt) => {
  const seg = o.seg ?? 16, X = 6;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let px = 0, py = 0, ang = o.pitch;
  const pts: [number, number][] = [[0, 0]];
  for (let i = 1; i <= seg; i++) { const ds = o.len / seg; ang -= o.droop / seg; px += Math.cos(ang) * ds; py += Math.sin(ang) * ds; pts.push([px, py]); }
  const taper = o.taper ?? ((s: number) => Math.sin(Math.PI * Math.min(1, s * 1.1)) ** 0.6 * (1 - 0.25 * s));
  for (let i = 0; i <= seg; i++) {
    const s = i / seg, w = o.width * taper(s);
    for (let j = 0; j <= X; j++) {
      const t = (j / X) * 2 - 1;
      pos.push(pts[i][0], pts[i][1] - Math.abs(t) * w * o.fold - t * t * w * o.fold * 0.6, t * w);
      uv.push((t + 1) / 2, s);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < X; j++) {
    const a = i * (X + 1) + j, b = a + X + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const merge = (gs: THREE.BufferGeometry[]) => {
  // minimal merge (same attributes: position, normal, uv, index)
  let n = 0; const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const g of gs) {
    const p = g.getAttribute("position"), q = g.getAttribute("normal"), u = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(q.getX(i), q.getY(i), q.getZ(i)); uv.push(u.getX(i), u.getY(i)); }
    const ix = g.getIndex()!; for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + n);
    n += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

/** palm frond: brown rachis down the middle, many slender leaflets angled to the tip, a bare petiole at the base */
const frondTex = () => canvasTex(256, 1024, (g) => {
  const r = rng(11);
  g.clearRect(0, 0, 256, 1024);
  for (let y = 900; y > 8; y -= 7) {
    const s = 1 - y / 1024; // 0 at base (canvas bottom) .. 1 at tip
    for (const side of [-1, 1]) {
      if (r() < 0.06) continue; // gaps
      const L = 118 * (0.75 + 0.25 * r()), rise = 55 + 40 * s, w = 5 + 3 * r();
      const h = 0.27 + r() * 0.06, l = 0.26 + r() * 0.14 - 0.08 * s;
      const grad = g.createLinearGradient(128, y, 128 + side * L, y - rise);
      grad.addColorStop(0, `hsl(${85 + r() * 8},${45 + r() * 10}%,${l * 100 - 6}%)`);
      grad.addColorStop(1, `hsl(${70 + r() * 10},${50}%,${l * 100 + 8 - h * 10}%)`);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(128, y - w / 2); g.quadraticCurveTo(128 + side * L * 0.5, y - rise * 0.35 - w, 128 + side * L, y - rise);
      g.quadraticCurveTo(128 + side * L * 0.5, y - rise * 0.35 + w, 128, y + w / 2); g.fill();
    }
  }
  g.strokeStyle = "#8a7a40"; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 1024); g.lineTo(128, 0); g.stroke();
});
const bananaTex = () => canvasTex(512, 1024, (g) => {
  const r = rng(23);
  g.clearRect(0, 0, 512, 1024);
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#3f6a1c"); grad.addColorStop(0.47, "#5c8c2a"); grad.addColorStop(0.53, "#5c8c2a"); grad.addColorStop(1, "#3f6a1c");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 1024);
  g.strokeStyle = "rgba(40,70,15,0.35)"; g.lineWidth = 2;
  for (let y = 1024; y > 0; y -= 9) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, y); g.lineTo(256 + s * 256, y - 60); g.stroke(); }
  // wind tears: cut thin gaps from the edge inwards, brown dry edge
  g.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 26; k++) {
    const y = 60 + r() * 900, s = r() < 0.5 ? -1 : 1, d = 80 + r() * 150;
    g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(256 + s * 260, y - 60 * (d / 256)); g.lineTo(256 + s * (256 - d), y); g.stroke();
  }
  g.globalCompositeOperation = "source-over";
  g.strokeStyle = "#a99a4a"; g.lineWidth = 10; g.beginPath(); g.moveTo(256, 1024); g.lineTo(256, 0); g.stroke();
  g.strokeStyle = "rgba(120,90,40,0.7)"; g.lineWidth = 8; g.strokeRect(0, 0, 512, 1024);
});

let palmParts: { trunkMat: THREE.Material; frondMat: THREE.MeshStandardMaterial; frondDepth: THREE.Material; nutMat: THREE.Material } | null = null;
/** one coconut palm (own geometry; use palmVariants + scatter for many). height ~ h metres, lean in radians toward +x */
export const coconutPalm = (H: Hidup, seed: number, h = 9, lean = 0.2) => {
  const r = rng(seed);
  if (!palmParts) {
    const t = frondTex();
    const fm = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 });
    palmParts = { trunkMat: pbr(H, "palm_tree_bark", { repeat: [3, 12], color: "#9c8f7e", key: "palmTrunk" }), frondMat: fm, frondDepth: cutDepth(t), nutMat: new THREE.MeshStandardMaterial({ color: "#6b6a2a", roughness: 0.6 }) };
  }
  const g = new THREE.Group();
  // trunk: curved tube, thicker at the base
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(v3(Math.sin(lean) * h * s * s * 0.9 + (r() - 0.5) * 0.08, h * s, (r() - 0.5) * 0.08)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, 40, 0.2, 12, false);
  const tp = tube.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) { // taper by height, bulge at the foot
    const y = tp.getY(i) / h, c = curve.getPointAt(Math.min(1, Math.max(0, y)));
    const k = 1.0 - 0.3 * y + 0.5 * Math.max(0, 0.08 - y) / 0.08;
    tp.setXYZ(i, c.x + (tp.getX(i) - c.x) * k, tp.getY(i), c.z + (tp.getZ(i) - c.z) * k);
  }
  tube.computeVertexNormals();
  g.add(mesh(tube, palmParts.trunkMat));
  const top = curve.getPointAt(1);
  // crown: ~18 fronds in two whorls, upper ones younger (steeper, less droop)
  const fronds: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 18; i++) {
    const young = i >= 12, a = (i / (young ? 6 : 12)) * Math.PI * 2 + r() * 0.4;
    const fg = stripGeo({ len: 3.6 + r() * 0.9, width: 0.85, pitch: young ? 0.9 : 0.35 + r() * 0.3, droop: young ? 1.2 : 1.9 + r() * 0.5, fold: 0.35 });
    fg.rotateX((r() - 0.5) * 0.3).rotateY(a).translate(top.x, top.y - 0.1, top.z);
    fronds.push(fg);
  }
  const fm = new THREE.Mesh(merge(fronds), palmParts.frondMat); fm.castShadow = fm.receiveShadow = true; fm.customDepthMaterial = palmParts.frondDepth;
  g.add(fm);
  // coconuts
  const ng = new THREE.SphereGeometry(0.16, 10, 8);
  for (let i = 0; i < 6; i++) { const a = r() * 6.28, n = mesh(ng, palmParts.nutMat); n.position.set(top.x + Math.cos(a) * 0.25, top.y - 0.35 - r() * 0.2, top.z + Math.sin(a) * 0.25); g.add(n); }
  return g;
};
/** banana clump: pseudostem + 7 large torn leaves, ~3 m */
let bananaParts: { stem: THREE.Material; leaf: THREE.MeshStandardMaterial; depth: THREE.Material } | null = null;
export const bananaPlant = (H: Hidup, seed: number, h = 2.2) => {
  const r = rng(seed);
  if (!bananaParts) {
    const t = bananaTex();
    bananaParts = { stem: pbr(H, "palm_tree_bark", { repeat: [2, 3], color: "#8a9a5a", key: "bananaStem" }), leaf: new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }), depth: cutDepth(t) };
  }
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.13, 0.2, h, 12).translate(0, h / 2, 0), bananaParts.stem));
  const leaves: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + r() * 0.5;
    const lg = stripGeo({ len: 2.1 + r() * 0.8, width: 0.48, pitch: 1.0 + r() * 0.3, droop: 1.6 + r() * 0.8, fold: 0.12, taper: (s) => Math.min(1, s * 6) * Math.sqrt(Math.max(0, 1 - ((s - 0.55) / 0.48) ** 2)) * (s < 0.12 ? 0.15 : 1) });
    lg.rotateX((r() - 0.5) * 0.5).rotateY(a).translate(0, h - 0.05, 0);
    leaves.push(lg);
  }
  const lm = new THREE.Mesh(merge(leaves), bananaParts.leaf); lm.castShadow = lm.receiveShadow = true; lm.customDepthMaterial = bananaParts.depth;
  g.add(lm);
  return g;
};
/** a few prebuilt variants so a row of palms can be instanced */
export const palmRow = (H: Hidup, mats: THREE.Matrix4[], seed: number) => {
  const vars = [0, 1, 2].map((k) => coconutPalm(H, seed + k * 17, 9, [0.12, 0.25, 0.35][k]));
  const r = rng(seed), buckets: THREE.Matrix4[][] = [[], [], []];
  for (const m of mats) buckets[Math.floor(r() * 3)].push(m);
  const g = new THREE.Group();
  vars.forEach((v, k) => g.add(scatter(v, buckets[k])));
  return g;
};

// ---------------- rice paddies ----------------
/** rice tuft: 7 thin bent blades, base dark, tips light (vertex colours), ~1 m tall before scaling */
const tuftGeo = (blades = 7, seed = 7) => {
  const pos: number[] = [], col: number[] = [], r = rng(seed);
  for (let b = 0; b < blades; b++) {
    const a = (b / blades) * Math.PI * 2 + r() * 0.5, lean = 0.15 + r() * 0.25, h = 0.75 + r() * 0.3, w = 0.025;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w;
    const mid = [dx * lean * 0.4 * h, h * 0.55, dz * lean * 0.4 * h], tip = [dx * lean * h, h, dz * lean * h];
    const v = [[-px, 0, -pz], [px, 0, pz], [mid[0] + px * 0.6, mid[1], mid[2] + pz * 0.6], [mid[0] - px * 0.6, mid[1], mid[2] - pz * 0.6], tip];
    const c = [[0.10, 0.20, 0.05], [0.10, 0.20, 0.05], [0.28, 0.48, 0.10], [0.28, 0.48, 0.10], [0.55, 0.72, 0.22]];
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const q of [i, j, k]) { pos.push(...v[q]); col.push(...c[q]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const n = g.getAttribute("normal") as THREE.BufferAttribute, up = v3(0, 1, 0), t = v3(0, 0, 0);
  for (let i = 0; i < n.count; i++) { t.set(n.getX(i), n.getY(i), n.getZ(i)).lerp(up, 0.6).normalize(); n.setXYZ(i, t.x, t.y, t.z); }
  return g;
};
export type PaddyOpt = { x0: number; x1: number; z0: number; z1: number; row?: number; step?: number; dikeEvery?: number; height?: number; seed?: number };
/** a rice paddy block: wet mud (reflects the sky), rows of swaying rice, grassy dikes (pematang) across it */
export const paddy = (H: Hidup, o: PaddyOpt) => {
  const g = new THREE.Group(), r = rng(o.seed ?? 3);
  const row = o.row ?? 0.32, step = o.step ?? 0.26, every = o.dikeEvery ?? 18, hgt = o.height ?? 0.6;
  const w = o.x1 - o.x0, d = o.z0 - o.z1;
  const mud = pbr(H, "dry_ground_01", { size: 1.6, color: "#6a654a", rough: 0.22, key: "paddyMud" });
  const pl = mesh(worldUV(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2)), mud, false);
  g.add(pl);
  // dikes: rounded earth ridge with grass on top
  const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.quadraticCurveTo(-0.32, 0.32, 0, 0.34); sh.quadraticCurveTo(0.32, 0.32, 0.5, 0); sh.lineTo(-0.5, 0);
  const dg = worldUV(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 6 }).rotateY(Math.PI / 2).translate(o.x0, -0.02, 0));
  const dm = pbr(H, "leafy_grass", { size: 1.2, color: "#b8c890", key: "dike" });
  const tufts: THREE.Matrix4[] = [], tcol: THREE.Color[] = [];
  for (let z = o.z0 - 3; z > o.z1; z -= every) {
    const k = mesh(dg.clone().translate(0, 0, z), dm); g.add(k);
    for (let x = o.x0; x < o.x1; x += 0.25) { tufts.push(M(x + r() * 0.2, 0.25, z + (r() - 0.5) * 0.6, 0.25 + r() * 0.2, r() * 6.28)); tcol.push(new THREE.Color().setHSL(0.17 + r() * 0.06, 0.4, 0.35 + r() * 0.15)); }
  }
  // rice
  const rm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  addSway(rm, 0.12);
  const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
  for (let x = o.x0 + 0.3; x < o.x1; x += row) for (let z = o.z0; z > o.z1; z -= step) {
    const fz = ((((o.z0 - 3) - z) % every) + every) % every; if (fz < 0.6 || fz > every - 0.6) continue; // gap at the dikes
    mats.push(M(x + (r() - 0.5) * 0.06, 0, z + (r() - 0.5) * 0.06, hgt * (0.85 + r() * 0.3), r() * 6.28));
    cols.push(new THREE.Color().setHSL(0.22 + r() * 0.05, 0.38 + r() * 0.12, 0.30 + r() * 0.12));
  }
  g.add(instanced(tuftGeo(), rm, mats, undefined, cols));
  const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  addSway(gm, 0.2);
  g.add(instanced(tuftGeo(9, 13), gm, tufts, undefined, tcol));
  return g;
};

// ---------------- verges ----------------
/** a strip of wild roadside growth between x0..x1 (absolute), z0 > z1: grass clumps, ferns, shrubs */
export const verge = (H: Hidup, o: { x0: number; x1: number; z0: number; z1: number; density?: number; seed?: number }) => {
  const r = rng(o.seed ?? 9), g = new THREE.Group(), dens = o.density ?? 10;
  const grass: THREE.Matrix4[] = [], fern: THREE.Matrix4[] = [], shrub: THREE.Matrix4[] = [];
  const W = o.x1 - o.x0;
  for (let z = o.z0; z > o.z1; z -= 0.7) {
    for (let k = 0; k < (dens * W * 0.7) / 1.5; k++) grass.push(M(o.x0 + r() * W, 0, z - r() * 0.7, 2.6 + r() * 2.4, r() * 6.28));
    if (r() < 0.25) fern.push(M(o.x0 + r() * W, 0, z, 1.0 + r() * 0.8, r() * 6.28));
    if (r() < 0.06) shrub.push(M(o.x0 + r() * W, 0, z, 0.8 + r() * 0.6, r() * 6.28));
  }
  const gg = scatterPick(H.models.grass_medium_01, grass, (o.seed ?? 9) + 1);
  gg.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) addSway(m.material as THREE.Material, 0.25); });
  g.add(gg, scatterPick(H.models.fern_02, fern, (o.seed ?? 9) + 2));
  const kinds = [H.models.shrub_02, H.models.shrub_03, H.models.shrub_04];
  const sb: THREE.Matrix4[][] = [[], [], []]; shrub.forEach((m) => sb[Math.floor(r() * 3)].push(m));
  kinds.forEach((k, i) => g.add(scatterPick(k, sb[i], (o.seed ?? 9) + 3 + i)));
  return g;
};
