// Our flat 2D cast in the "dunia hidup" world: a yaw-billboard card drawn with the channel's own toon.ts code,
// casting a real (cut-out) sun shadow, plus a soft contact shadow so feet sit on the ground.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Outfit, FrontOpts, SideOpts } from "../../videos/durian_pesawat/toon";
import { canvasTex, cutDepth } from "./kit";

export const SU = 0.00216; // metres per design unit (1000 units = 2.16 m), same as the toon videos
const contactTex = () => canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(20,16,24,0.55)"); r.addColorStop(0.45, "rgba(20,16,24,0.3)"); r.addColorStop(1, "rgba(20,16,24,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
let CONTACT: THREE.Texture | null = null;

export class Card {
  root = new THREE.Group();
  body: THREE.Mesh; blob: THREE.Mesh;
  private key = "";
  private cv: HTMLCanvasElement; private tex: THREE.CanvasTexture; private mat: THREE.MeshBasicMaterial;
  constructor(public outfit: Outfit, public k = 1.6) {
    this.cv = document.createElement("canvas"); this.cv.width = 600 * k; this.cv.height = 1000 * k;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU).translate(0, (975 - 500) * SU, 0);
    // unlit (the drawing carries its own light), a touch under 1 so it sits in the exposure of the lit world
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color().setScalar(0.93) });
    this.body = new THREE.Mesh(geo, this.mat);
    this.body.castShadow = true; this.body.customDepthMaterial = cutDepth(this.tex);
    CONTACT ??= contactTex();
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: CONTACT, transparent: true, depthWrite: false }));
    this.blob.position.y = 0.03; this.blob.renderOrder = 1;
    this.root.add(this.body, this.blob);
  }
  /** redraws only when the pose changes */
  draw(o: { side?: SideOpts; front?: FrontOpts }) {
    const key = JSON.stringify(o);
    if (key === this.key) return;
    this.key = key;
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.k, 0, 0, this.k, 0, 0);
    if (o.side) bodySide(new Pen(g), this.outfit, o.side); else bodyFront(new Pen(g), this.outfit, o.front ?? {});
    this.tex.needsUpdate = true;
  }
  /** stand at p, turned to the camera about y */
  place(p: THREE.Vector3, cam: THREE.Camera, scale = 1) {
    this.root.position.copy(p);
    this.body.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
    this.root.scale.setScalar(scale);
  }
}
