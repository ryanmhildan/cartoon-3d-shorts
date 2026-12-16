// Look test "dunia hidup": a kampung road between rice paddies, built only from the shared kit in src/common/hidup.
// Three shots of 50 frames: wide down the road, medium on our hero by the tree, across the paddies to the houses.
import React from "react";
import * as THREE from "three";
import { HidupScene, HidupWorld, Shot } from "../../common/hidup/Stage";
import { Hidup, M, rng, v3, pbr, worldUV, mesh, scatter, scatterPick } from "../../common/hidup/kit";
import { paddy, verge, palmRow, bananaPlant } from "../../common/hidup/plants";
import { kampungHouse } from "../../common/hidup/house";
import { Card } from "../../common/hidup/card";
import { Outfit } from "../durian_pesawat/toon";

export const LOOKTEST_FRAMES = 150;
const RW = 3.2; // road half width

const HERO: Outfit = { jacket: "#f2c84a", pants: "#2a3f6a", boots: "#3a2a20", hat: "hair", hair: "#1a1414", skin: "#c99067" };
const PAK: Outfit = { jacket: "#5e7d4a", pants: "#34343e", boots: "#3a2a20", hat: "peci", cap: "#23202a", moustache: "#2a201a", skin: "#b9805a" };

const build = (H: Hidup): HidupWorld => {
  const root = new THREE.Group(), r = rng(42);
  const flat = (w: number, d: number, x: number, z: number, y: number, m: THREE.Material) =>
    root.add(mesh(worldUV(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z)), m, false));
  // far ground, shoulders, asphalt, paint
  flat(3000, 3000, 0, -1000, -0.05, pbr(H, "aerial_grass_rock", { size: 10, color: "#9fc46a", rough: 0.95 }));
  for (const s of [-1, 1]) flat(2.6, 1600, s * (RW + 1.3), -700, 0.02, pbr(H, "dry_ground_01", { size: 2.5, color: "#c9b48e" }));
  flat(RW * 2, 1600, 0, -700, 0.04, pbr(H, "aerial_asphalt_01", { size: 4, color: "#9a9a9a" }));
  const paint = new THREE.MeshStandardMaterial({ color: "#f2f0e6", roughness: 0.6 });
  for (const s of [-1, 1]) flat(0.12, 1600, s * (RW - 0.2), -700, 0.05, paint);
  for (let z = 20; z > -800; z -= 6) flat(0.12, 3, 0, z, 0.05, paint);
  // paddies both sides (left one stops before the houses), verges along the road
  root.add(paddy(H, { x0: RW + 2.6, x1: RW + 70, z0: 22, z1: -220, seed: 1 }));
  root.add(paddy(H, { x0: -(RW + 70), x1: -(RW + 2.6), z0: 22, z1: -50, seed: 2 }));
  root.add(paddy(H, { x0: -(RW + 70), x1: -(RW + 2.6), z0: -92, z1: -220, seed: 4 }));
  for (const s of [-1, 1]) root.add(verge(H, { x0: s > 0 ? RW + 0.6 : -(RW + 2.6), x1: s > 0 ? RW + 2.6 : -(RW + 0.6), z0: 22, z1: -140, seed: s > 0 ? 5 : 6 }));
  // broadleaf trees: the hero tree + a few along the road
  root.add(scatter(H.models.island_tree_01, [M(5.6, 0, -9, 1.5, 0.4), M(-6.2, 0, -48, 1.3, 2.0), M(6.4, 0, -120, 1.3, 3.3)]));
  root.add(scatter(H.models.island_tree_02, [M(6.0, 0, -70, 1.4, 4.1), M(-60, 0, -66, 1.6, 1.2)]));
  // coconut palms: along the road, on the dikes, round the houses, and a long palm line on the horizon
  const palms: THREE.Matrix4[] = [M(-5.8, 0, -16, 1, 0.3), M(-6.4, 0, -34, 1.1, 2.1), M(5.8, 0, -40, 0.95, 4.0), M(5.9, 0, -88, 1.05, 1.5), M(-6.1, 0, -128, 1, 5.2),
    M(-28, 0, -52, 1.05, 1), M(-41, 0, -54, 0.9, 2), M(-52, 0, -80, 1.1, 3), M(-18, 0, -84, 1, 4)];
  for (let i = 0; i < 16; i++) palms.push(M(14 + r() * 50, 0, -10 - r() * 190, 0.85 + r() * 0.35, r() * 6.28));
  for (let x = -500; x < 500; x += 5 + r() * 9) palms.push(M(x, 0, -240 - r() * 60, 0.9 + r() * 0.5, r() * 6.28));
  root.add(palmRow(H, palms, 31));
  // kampung: yard + three houses facing the road
  flat(68, 42, -(RW + 2.6 + 34), -71, 0.03, pbr(H, "dry_ground_01", { size: 3, color: "#b8a888", key: "yard" }));
  const houses: [number, number, number, string, string][] = [[-24, -66, 0.15, "#e9e2c8", "#c97858"], [-38, -74, -0.1, "#cfe0c8", "#b86a52"], [-52, -64, 0.3, "#f0d8b0", "#d08a60"]];
  for (const [x, z, yaw, wall, roof] of houses) { const h = kampungHouse(H, { wall, roof }); h.position.set(x, 0, z); h.rotation.y = Math.PI / 2 + yaw; root.add(h); }
  for (const [x, z, s] of [[-17, -58, 1.1], [-19, -61, 0.9], [-31, -58, 1.0], [-45, -57, 1.2], [-16, -78, 1.0]] as const) {
    const b = bananaPlant(H, Math.round(-x * 7 - z), 2.4 * s); b.position.set(x, 0, z); root.add(b);
  }
  root.add(scatterPick(H.models.shrub_01, [M(-14, 0, -70, 1.2, 0), M(-30, 0, -82, 1.4, 1), M(-46, 0, -82, 1.1, 2)], 77));
  // banana clumps by the road
  for (const [x, z] of [[-5.6, -4], [-6.4, -6.5], [7.8, -14]] as const) { const b = bananaPlant(H, Math.round(-x * 13 - z), 2.6); b.position.set(x, 0, z); root.add(b); }
  // power poles + sagging wires on the left verge
  const poleM = pbr(H, "plastered_wall_02", { size: 2, color: "#9a968e", key: "pole" });
  const wireM = new THREE.MeshStandardMaterial({ color: "#1d1d20", roughness: 0.5 });
  const poles: THREE.Vector3[] = [];
  for (let z = 10; z > -400; z -= 32) {
    const p = v3(-(RW + 1.6), 0, z); poles.push(p);
    const m = mesh(new THREE.CylinderGeometry(0.09, 0.13, 8.5, 10), poleM); m.position.set(p.x, 4.25, z); root.add(m);
    const a = mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), poleM); a.position.set(p.x, 8.0, z); root.add(a);
  }
  for (let i = 0; i + 1 < poles.length; i++) for (const dx of [-0.6, 0.6]) {
    const a = poles[i].clone().add(v3(dx, 8.05, 0)), b = poles[i + 1].clone().add(v3(dx, 8.05, 0));
    const pts = Array.from({ length: 12 }, (_, k) => { const t = k / 11; return a.clone().lerp(b, t).add(v3(0, -1.1 * 4 * t * (1 - t), 0)); });
    root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 4), wireM));
  }
  // a hazy volcano far away
  const vg = new THREE.LatheGeometry(Array.from({ length: 24 }, (_, k) => { const y = (k / 23) * 150; return new THREE.Vector2(30 + 300 * (1 - y / 150) ** 2.0, y); }), 128);
  const vp = vg.getAttribute("position") as THREE.BufferAttribute, vc: number[] = [];
  for (let i = 0; i < vp.count; i++) {
    const x = vp.getX(i), y = vp.getY(i), z = vp.getZ(i), a = Math.atan2(z, x);
    const n = 1 + (0.05 * Math.sin(a * 9) + 0.03 * Math.sin(a * 23 + y * 0.05)) * (1 - y / 160); vp.setXYZ(i, x * n, y, z * n);
    const c = new THREE.Color("#a9bccc").lerp(new THREE.Color("#7389a3"), Math.min(1, (y / 150) * 1.3)).multiplyScalar(0.94 + 0.04 * (1 + Math.sin(a * 31)));
    vc.push(c.r, c.g, c.b);
  }
  vg.setAttribute("color", new THREE.Float32BufferAttribute(vc, 3));
  const volc = new THREE.Mesh(vg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); volc.position.set(-330, -4, -1500); root.add(volc);
  // cast
  const hero = new Card(HERO), pak = new Card(PAK);
  root.add(hero.root, pak.root);
  const HERO_P = v3(3.4, 0.02, -6), PAK_P = v3(-17.5, 0.03, -55);
  const L = (-120 * Math.PI) / 180;
  const SHOTS: ((t: number) => Shot)[] = [
    (t) => ({ pos: v3(1.2, 7.5 - t, 16 - t * 6), look: v3(0, 1.5, -60 - t * 6), fov: 50 }),
    (t) => ({ pos: v3(1.0 + t * 0.4, 1.45, 0.2 - t * 0.6), look: v3(3.3, 1.15, -5.6), fov: 38 }),
    (t) => ({ pos: v3(-4.8, 1.7, -39 - t * 2.0), look: v3(-22, 1.8, -64), fov: 44 }),
  ];
  return {
    root,
    update: (f, cam) => {
      const id = Math.min(2, Math.floor(f / 50)), t = (f % 50) / 50, s = SHOTS[id](t);
      cam.position.copy(s.pos);
      hero.draw({ front: { expr: "grin", mode: "stand", light: L, seed: 3, blink: f % 70 < 3 } });
      hero.place(HERO_P, cam);
      pak.draw({ front: { expr: "neutral", mode: "stand", light: L, seed: 5 } });
      pak.place(PAK_P, cam);
      return s;
    },
  };
};

export const LookTest: React.FC = () => <HidupScene make={build} />;
