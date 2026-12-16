// A kampung house for the "dunia hidup" look: plastered walls on a plinth, clay-tile gable roof with overhang,
// front porch (teras) on wooden posts, wooden door and shuttered windows. Built facing +z, origin at the floor centre.
import * as THREE from "three";
import { Hidup, pbr, worldUV, mesh } from "./kit";

export type HouseOpt = { w?: number; d?: number; h?: number; wall?: THREE.ColorRepresentation; trim?: THREE.ColorRepresentation; roof?: THREE.ColorRepresentation; porch?: number; pitch?: number };
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  worldUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

export const kampungHouse = (H: Hidup, o: HouseOpt = {}) => {
  const w = o.w ?? 7, d = o.d ?? 6, h = o.h ?? 3.0, porch = o.porch ?? 2.0, P = 0.45;
  const wallKey = String(o.wall ?? "#e9e2c8");
  const wall = pbr(H, "plastered_wall_02", { size: 2.2, color: o.wall ?? "#e9e2c8", key: "hw" + wallKey });
  const plinth = pbr(H, "plastered_wall_02", { size: 2.2, color: "#8f8a80", key: "hplinth" });
  const wood = pbr(H, "weathered_planks", { size: 1.4, color: o.trim ?? "#a07850", key: "hwood" + String(o.trim) });
  const roofM = pbr(H, "clay_roof_tiles", { size: 1.6, color: o.roof ?? "#d08060", key: "hroof" + String(o.roof) });
  const glass = new THREE.MeshStandardMaterial({ color: "#1e252c", roughness: 0.15, metalness: 0.1 });
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { g.add(mesh(geo, m)); };
  // plinth + porch slab + walls
  add(box(-w / 2 - 0.05, 0, -d / 2 - 0.05, w / 2 + 0.05, P, d / 2 + 0.05), plinth);
  add(box(-w / 2, 0, d / 2, w / 2, P - 0.05, d / 2 + porch), plinth);
  add(box(-w / 2, P, -d / 2, w / 2, P + h, d / 2), wall);
  // gable: triangle walls on both ends, ridge along x
  const rise = d * (o.pitch ?? 0.36);
  for (const sx of [-1, 1]) {
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rise); s.lineTo(-d / 2, 0);
    add(worldUV(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }).rotateY(Math.PI / 2).translate(sx * w / 2 - (sx > 0 ? 0.12 : 0), P + h, 0)), wall);
  }
  // roof planes: from the ridge down past the walls (overhang), the front one continues over the porch
  const slope = Math.atan2(rise, d / 2), ov = 0.6;
  for (const sz of [-1, 1]) {
    const run = d / 2 + (sz > 0 ? porch + 0.2 : ov), len = run / Math.cos(slope);
    const geo = box(-w / 2 - ov, -0.06, 0, w / 2 + ov, 0.06, len);
    geo.rotateX(slope); // tips +z down; the back plane is the same turned round
    if (sz < 0) geo.rotateY(Math.PI);
    geo.translate(0, P + h + rise + 0.05, 0);
    add(geo, roofM);
  }
  add(box(-w / 2 - ov, P + h + rise - 0.02, -0.12, w / 2 + ov, P + h + rise + 0.2, 0.12), roofM); // ridge cap
  // porch posts + beam
  // the beam sits under the roof plane at the porch edge (a steep pitch would otherwise push it through the tiles)
  const roofAt = (z: number) => P + h + rise + 0.05 - z * Math.tan(slope) - 0.07 / Math.cos(slope);
  const bTop = Math.min(P + h - 0.25, roofAt(d / 2 + porch - 0.06));
  for (const x of [-w / 2 + 0.25, -w / 6, w / 6, w / 2 - 0.25]) add(box(x - 0.08, P - 0.05, d / 2 + porch - 0.25, x + 0.08, bTop - 0.05, d / 2 + porch - 0.09), wood);
  add(box(-w / 2, bTop - 0.2, d / 2 + porch - 0.28, w / 2, bTop, d / 2 + porch - 0.06), wood);
  // door + windows on the front wall
  const fz = d / 2;
  add(box(-0.5, P, fz - 0.02, 0.5, P + 2.1, fz + 0.06), wood);
  add(box(-0.6, P + 2.1, fz - 0.02, 0.6, P + 2.22, fz + 0.08), wood);
  for (const x of [-w / 2 + 1.5, w / 2 - 1.5]) {
    add(box(x - 0.55, P + 0.9, fz - 0.01, x + 0.55, P + 2.0, fz + 0.03), glass);
    add(box(x - 0.62, P + 0.84, fz, x + 0.62, P + 0.92, fz + 0.1), wood);
    add(box(x - 0.62, P + 1.98, fz, x + 0.62, P + 2.06, fz + 0.1), wood);
    add(box(x - 0.03, P + 0.9, fz, x + 0.03, P + 2.0, fz + 0.06), wood);
    for (const s of [-1, 1]) add(box(x + s * 0.62 - (s > 0 ? 0 : 0.5), P + 0.88, fz + 0.04, x + s * 0.62 + (s > 0 ? 0.5 : 0), P + 2.02, fz + 0.09), wood); // open shutters
  }
  // side windows
  for (const sx of [-1, 1]) add(box(sx * w / 2 - 0.03, P + 0.9, -0.6, sx * w / 2 + 0.03, P + 2.0, 0.6), glass);
  return g;
};
