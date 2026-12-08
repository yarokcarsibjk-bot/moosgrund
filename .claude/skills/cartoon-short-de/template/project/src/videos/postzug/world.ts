// "Der große Postzugraub": the whole place as one three.js scene. Sets live side by side (story.ts PLACES): the line on
// its embankment with the signal and the bridge, the town street, the farm, the farmhouse room, the coach interior and
// the prison wall. update(id, f, camera) poses everything for shot id at frame f (a pure function of id + f).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, house, prop, setSight } from "./build";
import { ctex, grassHD, planksHD, stoneHD, cobbleHD, cloudHD, beam, brick } from "./paint";
import { Pen, drawHeld } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, ShotDef, V3, smooth, clamp01, EV, BED, RY, RAIL, SIG, BRX, LORRY, TL, FARM, ROOM, COACH_IN, PRIS, TABLE_H, BOARD,
  trainX, coachesIn, LOCO_L, COACH_L, GAP,
} from "./story";

export const loadKit = async (): Promise<Kit> => ({}); // no GLB kit: vegetation is drawn by build.ts, the rest is built here

// ---------------- painted textures ----------------
const ballastTex = () => ctex("ballast", 512, 512, (g, r) => {
  g.fillStyle = "#8d877d"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, s = 2 + r() * 5, v = 95 + Math.floor(r() * 70);
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.beginPath(); g.ellipse(x, y, s, s * 0.75, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const tarmacTex = () => ctex("tarmac", 512, 512, (g, r) => {
  g.fillStyle = "#5d5a5c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { const v = 75 + Math.floor(r() * 40); g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const dirtTex = () => ctex("dirt", 512, 512, (g, r) => {
  g.fillStyle = "#a88a62"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const v = r(); g.fillStyle = v < 0.5 ? "#977a54" : "#b89a70"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill(); }
});
const plasterTex = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "60,40,30"},0.05)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, Math.PI * 2); g.fill(); }
});
/** the board: a generic property-trading board, no lettering: coloured strips round the edge, corners, a centre motif */
const boardTex = () => ctex("board", 1024, 1024, (g) => {
  const S = 1024, c = 136, cell = (S - 2 * c) / 9;
  g.fillStyle = "#d9ecd6"; g.fillRect(0, 0, S, S);
  g.strokeStyle = "#1d1b22"; g.lineWidth = 4; g.strokeRect(2, 2, S - 4, S - 4);
  const cols = ["#8a4f2e", "#8fc6ec", "#c94f9a", "#f08a2c", "#d93a3a", "#f2d23c", "#2f9a52", "#2f4fa8"];
  for (let side = 0; side < 4; side++) {
    g.save(); g.translate(S / 2, S / 2); g.rotate((side * Math.PI) / 2); g.translate(-S / 2, -S / 2);
    for (let i = 0; i < 9; i++) {
      const x = c + i * cell;
      g.strokeRect(x, S - c, cell, c);
      if (i % 3 !== 1) { g.fillStyle = cols[(side * 2 + (i > 4 ? 1 : 0)) % 8]; g.fillRect(x + 2, S - c + 2, cell - 4, 34); g.strokeRect(x, S - c, cell, 36); }
      else { g.fillStyle = "#1d1b22"; g.beginPath(); g.arc(x + cell / 2, S - c / 2 + 10, 12, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
  }
  // corners: go, jail (bars), parking (car blob), go-to-jail (arrow)
  g.strokeRect(0, 0, c, c); g.strokeRect(S - c, 0, c, c); g.strokeRect(0, S - c, c, c); g.strokeRect(S - c, S - c, c, c);
  g.fillStyle = "#f08a2c"; g.fillRect(14, S - c + 14, c - 28, c - 28);
  g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(22 + i * 22, 20); g.lineTo(22 + i * 22, c - 20); g.stroke(); }
  g.fillStyle = "#d93a3a"; g.beginPath(); g.moveTo(S - c + 30, S - 40); g.lineTo(S - 30, S - c / 2); g.lineTo(S - c + 30, S - c + 40); g.fill();
  g.fillStyle = "#2f4fa8"; g.beginPath(); g.ellipse(S - c / 2, c / 2, 40, 26, 0, 0, Math.PI * 2); g.fill();
  // centre: two card piles and a banner shape
  g.lineWidth = 5;
  g.save(); g.translate(S / 2, S / 2); g.rotate(-Math.PI / 4);
  g.fillStyle = "#d93a3a"; g.fillRect(-220, -60, 440, 120); g.strokeRect(-220, -60, 440, 120);
  g.fillStyle = "#ffffff"; for (let i = 0; i < 6; i++) g.fillRect(-180 + i * 64, -14, 40, 28);
  g.restore();
  g.save(); g.translate(S * 0.33, S * 0.66); g.rotate(-Math.PI / 4); g.fillStyle = "#f6a33c"; g.fillRect(-70, -45, 140, 90); g.strokeRect(-70, -45, 140, 90); g.restore();
  g.save(); g.translate(S * 0.67, S * 0.34); g.rotate(-Math.PI / 4); g.fillStyle = "#6fb6e8"; g.fillRect(-70, -45, 140, 90); g.strokeRect(-70, -45, 140, 90); g.restore();
});
/** the card: orange face, a grumpy face behind bars (no lettering) */
const cardFace = () => ctex("cardFace", 512, 320, (g) => {
  g.fillStyle = "#f6a33c"; g.beginPath(); g.roundRect(4, 4, 504, 312, 26); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#fff4dc"; g.beginPath(); g.roundRect(150, 50, 212, 220, 16); g.fill(); g.lineWidth = 6; g.stroke();
  const p = new Pen(g);
  p.ell(256, 165, 62, 58, "#ffe2c2", 6);
  p.ell(234, 152, 7, 10, "#241726", 0); p.ell(278, 152, 7, 10, "#241726", 0);
  p.arc(256, 200, 22, 12, 200, 340, 6);
  p.stroke([[220, 128], [244, 138]], 6); p.stroke([[292, 128], [268, 138]], 6);
  g.lineWidth = 12; g.strokeStyle = "#3a3d47";
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(172 + i * 42, 54); g.lineTo(172 + i * 42, 266); g.stroke(); }
  g.beginPath(); g.moveTo(152, 160); g.lineTo(360, 160); g.stroke();
  g.fillStyle = "#d93a3a"; g.beginPath(); g.moveTo(40, 130); g.lineTo(110, 130); g.lineTo(110, 105); g.lineTo(140, 160); g.lineTo(110, 215); g.lineTo(110, 190); g.lineTo(40, 190); g.closePath(); g.fill();
  g.lineWidth = 5; g.strokeStyle = "#241726"; g.stroke();
});
const cardBack = () => ctex("cardBack", 256, 160, (g) => {
  g.fillStyle = "#f6a33c"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 154);
  g.fillStyle = "#e0862a"; g.beginPath(); g.arc(128, 80, 40, 0, Math.PI * 2); g.fill();
});
/** pigeon-hole sorting frame of the post coach */
const rackTex = () => ctex("rack", 1024, 512, (g, r) => {
  g.fillStyle = "#b07a4a"; g.fillRect(0, 0, 1024, 512);
  const cw = 1024 / 12, ch = 512 / 6;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
    const x = i * cw + 6, y = j * ch + 6;
    g.fillStyle = "#3b2616"; g.fillRect(x, y, cw - 12, ch - 12);
    const n = Math.floor(r() * 4);
    for (let k = 0; k < n; k++) { g.fillStyle = r() < 0.7 ? "#f4efe2" : "#e9d7a8"; g.fillRect(x + 6 + k * 9, y + ch * 0.3, 8, ch * 0.55); }
  }
});
const brickWall = () => ctex("prisonBrick", 512, 512, (g, r) => {
  g.fillStyle = "#8a7c70"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) {
    const ox = (y % 2) * 32, v = 0.85 + r() * 0.3;
    g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(86 * v)},${Math.round(64 * v)})`;
    g.fillRect(x * 64 + ox + 3, y * 32 + 3, 58, 26);
  }
});

// ---------------- small builders ----------------
const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, mx?: THREE.Matrix4) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m, mx);
const cyl = (b: Batch, m: THREE.Material, x: number, y: number, z: number, r: number, h: number, axis: "x" | "y" | "z" = "y", seg = 16, mx?: THREE.Matrix4) => {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  if (axis === "x") g.rotateZ(Math.PI / 2); if (axis === "z") g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  b.add(g, m, mx);
};
const glow = (col: THREE.ColorRepresentation, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: true });
const flatQuad = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / tile, uv.getY(i) * (z1 - z0) / tile);
  return g;
};

/** sight lines of the whole film (houses and trees that block a lens are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a; f < s.b; f += 3) {
    const c = camAt(s.id, f), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

// ---------------- the train ----------------
const M = {
  green: () => lam("locoGreen", () => ({ color: "#2f6b4a" })),
  yellow: () => lam("locoYellow", () => ({ color: "#e8c45a" })),
  roof: () => lam("roofGrey", () => ({ color: "#6c7178" })),
  under: () => lam("under", () => ({ color: "#2e2f36" })),
  steel: () => twoTone(new THREE.MeshPhongMaterial({ color: "#7d8088", specular: "#b0b0b0", shininess: 45 }), 0.15),
  maroon: () => lam("maroon", () => ({ color: "#8a2328" })),
  cabIn: () => lam("cabIn", () => ({ color: "#3a3d47" })),
  cream: () => lam("cream", () => ({ color: "#e9dcc0" })),
};
const buildLoco = (): THREE.Group => {
  const b = new Batch(), G = new THREE.Group(), y0 = 0; // local: front at x = 0, body toward -x, rail top at y = 0
  const green = M.green(), under = M.under(), roof = M.roof(), yellow = M.yellow(), cabIn = M.cabIn(), cream = M.cream();
  box(b, under, -20.6, 0.95, -1.35, -0.4, 1.25, 1.35);
  for (const [x0, x1] of [[-19.2, -13.6], [-7.4, -1.8]]) {
    box(b, under, x0, 0.35, -1.2, x1, 0.95, 1.2);
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) cyl(b, under, x0 + 0.9 + k * ((x1 - x0 - 1.8) / 2), 0.5, s * 0.82, 0.5, 0.14, "z", 18);
  }
  // main body (rear cab included, closed) and the front cab with open side windows
  box(b, green, -20.4, 1.25, -1.38, -3.25, 3.95, 1.38);
  box(b, roof, -20.3, 3.95, -1.2, -3.3, 4.15, 1.2);
  box(b, cream, -20.4, 1.55, -1.385, -3.25, 1.68, 1.385);
  const cx0 = -3.25, cx1 = -1.55;
  box(b, cabIn, cx0, 1.25, -1.3, cx1, 1.35, 1.3);                 // cab floor
  box(b, green, cx0, 3.75, -1.38, cx1, 3.95, 1.38);               // cab roof
  box(b, roof, cx0, 3.95, -1.2, cx1, 4.1, 1.2);
  for (const s of [-1, 1]) {
    box(b, green, cx0, 1.25, s * 1.38, cx1, 2.4, s * 1.28);       // under the window
    box(b, green, cx0, 3.3, s * 1.38, cx1, 3.75, s * 1.28);       // over the window
    box(b, green, cx0, 2.4, s * 1.38, cx0 + 0.18, 3.3, s * 1.28); // posts
    box(b, green, cx1 - 0.22, 2.4, s * 1.38, cx1, 3.3, s * 1.28);
    box(b, cream, cx0, 1.55, s * 1.385, cx1, 1.68, s * 1.385);
  }
  box(b, cabIn, cx0, 1.35, -1.3, cx0 + 0.08, 3.75, 1.3);           // cab back wall (inside)
  box(b, cabIn, cx0 + 0.1, 1.35, -1.25, cx0 + 0.6, 2.3, -0.2);      // desk
  // nose + windscreen wall
  box(b, green, cx1, 1.25, -1.38, cx1 + 0.12, 2.55, 1.38);
  box(b, green, cx1, 3.45, -1.38, cx1 + 0.12, 3.95, 1.38);
  box(b, green, cx1, 2.55, -0.12, cx1 + 0.12, 3.45, 0.12);
  for (const s of [-1, 1]) box(b, green, cx1, 2.55, s * 1.38, cx1 + 0.12, 3.45, s * 1.18);
  box(b, green, cx1 + 0.12, 1.25, -1.25, -0.25, 2.45, 1.25);
  box(b, yellow, -0.25, 1.25, -1.2, -0.05, 2.35, 1.2);
  // cab steps and handrails
  for (const s of [-1, 1]) { box(b, under, cx0 + 0.3, 0.55, s * 1.3, cx0 + 0.9, 0.62, s * 1.45); box(b, under, cx0 + 0.3, 0.92, s * 1.3, cx0 + 0.9, 0.99, s * 1.45); }
  b.build(G);
  // windscreens (dark glass) and lamps (emissive)
  const glass = new THREE.MeshBasicMaterial({ color: "#1c2433" });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.85), glass); w.position.set(cx1 + 0.125, 3.0, s * 0.66); w.rotation.y = Math.PI / 2; G.add(w); }
  const lampM = glow("#fff1c8", 4.0);
  for (const z of [-0.78, 0.78, 0]) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(z ? 0.15 : 0.11, 16), lampM);
    l.position.set(-0.04, z ? 1.85 : 2.2, z); l.rotation.y = Math.PI / 2; l.layers.set(NOINK); G.add(l);
  }
  G.position.y = y0;
  return G;
};
const buildCoach = (k: number): THREE.Group => {
  const b = new Batch(), G = new THREE.Group(), L = COACH_L;
  const body = M.maroon(), under = M.under(), roof = M.roof();
  box(b, under, -L + 0.4, 0.9, -1.3, -0.4, 1.15, 1.3);
  for (const [x0, x1] of [[-L + 1.2, -L + 4.2], [-4.2, -1.2]]) {
    box(b, under, x0, 0.35, -1.15, x1, 0.9, 1.15);
    for (const xx of [x0 + 0.6, x1 - 0.6]) for (const s of [-1, 1]) cyl(b, under, xx, 0.48, s * 0.8, 0.46, 0.12, "z", 16);
  }
  box(b, body, -L, 1.15, -1.38, 0, 3.85, 1.38);
  const rg = new THREE.CylinderGeometry(1.42, 1.42, L, 24, 1, false, -Math.PI / 2 + 0.25, Math.PI - 0.5);
  rg.rotateZ(Math.PI / 2); rg.scale(1, 0.28, 1); rg.translate(-L / 2, 3.85 - 0.06, 0);
  b.add(rg, roof);
  box(b, under, -0.12, 1.3, -0.9, 0.5, 3.6, 0.9); // gangway bellows
  // doors: darker panels
  const door = lam("coachDoor", () => ({ color: "#6e1a1f" }));
  for (const s of [-1, 1]) for (const x of [-L + 1.3, -2.2, -L / 2 - 0.5]) box(b, door, x, 1.25, s * 1.385, x + 1.0, 3.55, s * 1.39);
  b.build(G);
  // lit windows on both sides (the sorters work all night)
  const lit = glow("#ffcf7a", 2.6);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), lit);
    w.position.set(-L + 3.0 + i * 3.4, 2.95, s * 1.392); w.rotation.y = s > 0 ? 0 : Math.PI; w.layers.set(NOINK); G.add(w);
  }
  void k;
  return G;
};

const buildLorry = (): THREE.Group => {
  const b = new Batch(), G = new THREE.Group(); // local: nose toward +z, base at y = 0
  const olive = lam("olive", () => ({ color: "#5d6b3f" })), tilt = lam("tilt", () => ({ color: "#b8a77a" })), under = M.under();
  box(b, under, -1.1, 0.6, -3.6, 1.1, 0.95, 2.8);
  box(b, olive, -1.15, 0.95, 1.0, 1.15, 2.7, 2.9);   // cab
  box(b, olive, -0.95, 0.95, 2.9, 0.95, 1.85, 3.9);  // bonnet
  box(b, olive, -1.2, 0.95, -3.9, 1.2, 1.3, 0.8);    // bed floor
  for (const s of [-1, 1]) box(b, olive, s * 1.2, 1.3, -3.9, s * 1.1, 1.85, 0.8);
  box(b, olive, -1.2, 1.3, -3.9, 1.2, 1.85, -3.8);
  // canvas tilt over the front half of the bed
  box(b, tilt, -1.2, 1.85, -1.4, 1.2, 3.0, 0.8);
  for (const [z, s] of [[-2.9, -1], [-2.9, 1], [2.3, -1], [2.3, 1]] as const) cyl(b, under, s * 1.05, 0.5, z, 0.5, 0.35, "x", 18);
  b.build(G);
  const glass = new THREE.MeshBasicMaterial({ color: "#1c2433" });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.7), glass); w.position.set(0, 2.2, 2.905); G.add(w);
  return G;
};
const buildCar = (): THREE.Group => {
  const b = new Batch(), G = new THREE.Group(); // nose toward +x
  const red = lam("carRed", () => ({ color: "#c0353a" })), under = M.under(), chrome = M.cream();
  box(b, red, -1.9, 0.35, -0.8, 1.9, 1.0, 0.8);
  box(b, red, -1.0, 1.0, -0.72, 0.8, 1.55, 0.72);
  box(b, chrome, 1.88, 0.35, -0.82, 1.98, 0.5, 0.82);
  for (const [x, s] of [[-1.25, -1], [-1.25, 1], [1.25, -1], [1.25, 1]] as const) cyl(b, under, x, 0.33, s * 0.78, 0.33, 0.2, "z", 16);
  b.build(G);
  const glass = new THREE.MeshBasicMaterial({ color: "#26324a" });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), glass); w.position.set(-0.1, 1.28, s * 0.725); if (s < 0) w.rotation.y = Math.PI; G.add(w); }
  const lamp = glow("#fff1c8", 4.0);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), lamp); l.position.set(1.99, 0.78, s * 0.55); l.rotation.y = Math.PI / 2; l.layers.set(NOINK); G.add(l); }
  return G;
};
/** a lumpy mail sack (smooth: the ink draws a clean outline) */
const sackGeo = (() => {
  const g = new THREE.SphereGeometry(0.32, 16, 12);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.08 * Math.sin(x * 19 + z * 13) + (y > 0 ? -0.18 * y : 0);
    p.setXYZ(i, x * k, y * 1.35, z * k);
  }
  g.computeVertexNormals();
  return g;
})();

// ---------------- the world ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private stars: THREE.Points;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden" | "night" | "lamp", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private loco: THREE.Group; private coaches: THREE.Group[] = [];
  private car: THREE.Group; private sacks: THREE.Mesh[] = [];
  private sigGreen: THREE.Mesh; private sigRed: THREE.Mesh; private tlLamps: THREE.Mesh[] = [];
  private card: THREE.Group; private cap: THREE.Group; private grassM: any;
  private on: Record<string, THREE.MeshBasicMaterial> = {};
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky, sun / moon, stars, light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const disc = ctex("sunDisc", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const halo = ctex("sunHalo", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    const sp: number[] = [], rs = mulberry(7);
    for (let i = 0; i < 1400; i++) {
      const a = rs() * Math.PI * 2, el = Math.asin(0.1 + rs() * 0.9);
      sp.push(Math.cos(a) * Math.cos(el) * 1000, Math.sin(el) * 1000, Math.sin(a) * Math.cos(el) * 1000);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(1.6, 1.6, 1.7), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
    this.stars.frustumCulled = false; this.stars.layers.set(NOINK); this.stars.renderOrder = -0.8;
    R.add(this.stars);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)), lamp: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    setSight(sightLines());
    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() })); this.grassM = grass as any;
    const ballast = lam("ballast", () => ({ map: ballastTex() }));
    const tarmac = lam("tarmac", () => ({ map: tarmacTex() }));
    const dirt = lam("dirt", () => ({ map: dirtTex() }));
    const cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const stone = lam("abut", () => ({ map: stoneHD("abutHD", ["#b9ad9b", "#ada191", "#c2b6a4", "#a69a88"], "#857a6c") }));
    const wood = lam("wood", () => ({ map: beam() }));
    const sleeperM = lam("sleeper", () => ({ color: "#6a5544" }));
    const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
    const steel = M.steel();
    const planks = lam("planksHD", () => ({ map: planksHD() }));

    // ---- ground ----
    b.add(flatQuad(-900, 900, -900, 900, 0, 4), grass);
    // ---- embankment with the line, a gap for the bridge ----
    const emb = (x0: number, x1: number) => {
      const g = new THREE.BufferGeometry(), L = x1 - x0;
      const P = [
        x0, 0, -9, x1, 0, -9, x1, BED, -3, x0, 0, -9, x1, BED, -3, x0, BED, -3,
        x0, BED, 3, x1, BED, 3, x1, 0, 9, x0, BED, 3, x1, 0, 9, x0, 0, 9,
        x0, BED, -3, x1, BED, -3, x1, BED, 3, x0, BED, -3, x1, BED, 3, x0, BED, 3,
      ];
      const U = [0, 0, L / 4, 0, L / 4, 1.8, 0, 0, L / 4, 1.8, 0, 1.8, 0, 0, L / 4, 0, L / 4, 1.8, 0, 0, L / 4, 1.8, 0, 1.8, 0, 0, L / 4, 0, L / 4, 1.5, 0, 0, L / 4, 1.5, 0, 1.5];
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
      g.computeVertexNormals();
      b.add(g, grass);
    };
    emb(-700, BRX - 6.4); emb(BRX + 6.4, 700);
    for (const [x0, x1] of [[-700, BRX - 6.4], [BRX + 6.4, 700]]) {
      box(b, ballast, x0, BED - 0.02, -2.2, x1, RY, 2.2, 3);
      for (const s of [-1, 1]) box(b, ballast, x0, BED - 0.02, s * 2.2, x1, BED + 0.12, s * 2.9, 3);
    }
    // bridge: abutments, iron girder deck, parapet girders, ballast across
    for (const s of [-1, 1]) {
      box(b, stone, BRX + s * 6.4, 0, -9, BRX + s * 4.6, BED, 9, 2);
      box(b, stone, BRX + s * 6.6, BED, -3.2, BRX + s * 4.4, BED + 0.25, 3.2, 2);
    }
    box(b, iron, BRX - 6.0, BED - 1.0, -2.6, BRX + 6.0, BED - 0.05, 2.6);
    box(b, ballast, BRX - 6.0, BED - 0.05, -2.2, BRX + 6.0, RY, 2.2, 3);
    for (const s of [-1, 1]) {
      box(b, iron, BRX - 6.2, BED - 1.0, s * 2.6, BRX + 6.2, BED + 1.1, s * 2.85);
      for (let k = 0; k < 9; k++) box(b, iron, BRX - 5.6 + k * 1.4, BED - 0.9, s * 2.86, BRX - 5.45 + k * 1.4, BED + 1.0, s * 2.92);
    }
    // the lane under the bridge (along z) and verges
    b.add(flatQuad(BRX - 2.6, BRX + 2.6, -160, 160, 0.015, 4), tarmac);
    // sleepers + rails
    const sl = new THREE.BoxGeometry(0.26, 0.14, 2.6), xs: number[] = [];
    for (let x = -700; x < 700; x += 0.7) xs.push(x);
    const sleepers = new THREE.InstancedMesh(sl, sleeperM, xs.length);
    xs.forEach((x, i) => sleepers.setMatrixAt(i, this.m4.makeTranslation(x, RY + 0.07, 0)));
    sleepers.receiveShadow = true; sleepers.castShadow = false; R.add(sleepers);
    for (const z of [-0.72, 0.72]) { box(b, steel, -700, RY + 0.14, z - 0.035, 700, RAIL, z + 0.035); box(b, iron, -700, RY + 0.14, z - 0.07, 700, RY + 0.18, z + 0.07); }
    // telegraph poles along the line
    for (let x = -680; x < 680; x += 45) {
      if (Math.abs(x - BRX) < 10) continue;
      cyl(b, wood, x, BED + 3.6, -6.5, 0.11, 7.2, "y", 8);
      box(b, wood, x - 0.06, BED + 6.6, -7.3, x + 0.06, BED + 6.75, -5.7);
    }
    // ---- signal at Sears Crossing ----
    cyl(b, iron, SIG[0], BED + 2.6, SIG[2], 0.09, 5.2, "y", 12);
    box(b, iron, SIG[0] - 0.18, BED + 4.15, SIG[2] - 0.32, SIG[0] + 0.12, BED + 5.35, SIG[2] + 0.32);
    for (const y of [BED + 5.02, BED + 4.52]) box(b, iron, SIG[0] - 0.42, y + 0.17, SIG[2] - 0.2, SIG[0] - 0.18, y + 0.21, SIG[2] + 0.2); // hoods
    box(b, iron, SIG[0] - 0.4, BED + 0.0, SIG[2] - 0.45, SIG[0] + 0.4, BED + 0.12, SIG[2] + 0.45);
    // the battery at the foot of the mast and its wires
    box(b, lam("battery", () => ({ color: "#2e3138" })), SIG[0] - 0.75, BED, SIG[2] - 0.15, SIG[0] - 0.45, BED + 0.32, SIG[2] + 0.15);
    // ---- town street with the traffic light ----
    b.add(flatQuad(TL[0] - 110, TL[0] + 60, TL[2] - 4, TL[2] + 4, 0.015, 4), tarmac);
    for (const s of [-1, 1]) box(b, cobble, TL[0] - 110, 0, TL[2] + s * 4, TL[0] + 60, 0.15, TL[2] + s * 6.5, 4);
    const r = mulberry(3);
    for (let x = TL[0] - 100; x < TL[0] + 55; ) {
      const w = [7, 8, 9][Math.floor(r() * 3)], h = [6.5, 8, 9.5][Math.floor(r() * 3)];
      house(b, x + w / 2, TL[2] + 10.5, Math.PI, w, 8, h, Math.floor(r() * 8), 0.15);
      house(b, x + w / 2, TL[2] - 10.5, 0, w, 8, h, Math.floor(r() * 8), 0.15);
      x += w + 0.3;
    }
    const tlx = TL[0] - 5, tlz = TL[2] - 4.6;
    cyl(b, iron, tlx, 1.6, tlz, 0.07, 3.2, "y", 10);
    box(b, iron, tlx - 0.2, 2.6, tlz - 0.17, tlx + 0.2, 3.75, tlz + 0.17);
    box(b, lam("stopLine", () => ({ color: "#efece2" })), TL[0] - 7.6, 0.02, TL[2] - 3.8, TL[0] - 7.3, 0.03, TL[2] + 0.1);
    // ---- the farm ----
    b.add(flatQuad(FARM[0] - 22, FARM[0] + 22, FARM[2] - 10, FARM[2] + 14, 0.012, 4), dirt);
    b.add(flatQuad(FARM[0] - 2, FARM[0] + 2, FARM[2] - 60, FARM[2] - 10, 0.012, 4), dirt);
    house(b, FARM[0], FARM[2] + 8, Math.PI, 12, 8, 6.2, 3);
    house(b, FARM[0] - 15, FARM[2] + 6, Math.PI, 8, 7, 5, 2);
    for (let x = FARM[0] - 22; x <= FARM[0] + 22; x += 2.4) {
      if (Math.abs(x - FARM[0]) < 1.8) continue;
      box(b, wood, x - 0.07, 0, FARM[2] - 10.07, x + 0.07, 1.25, FARM[2] - 9.93);
    }
    for (const [x0, x1] of [[FARM[0] - 22, FARM[0] - 1.8], [FARM[0] + 1.8, FARM[0] + 22]]) for (const y of [0.55, 1.05]) box(b, wood, x0, y, FARM[2] - 10.05, x1, y + 0.1, FARM[2] - 9.98);
    // ---- farmhouse room (Monopoly) ----
    const RX = ROOM[0], RZ = ROOM[2];
    b.add(flatQuad(RX - 4, RX + 4, RZ - 3.2, RZ + 4, 0.01, 2), planks);
    const wallM = lam("roomWall", () => ({ map: plasterTex("roomWallTex", "#d9c49a") }));
    box(b, wallM, RX - 4, 0, RZ - 3.3, RX + 4, 2.9, RZ - 3.1, 2);
    box(b, wallM, RX - 4.2, 0, RZ - 3.3, RX - 4.0, 2.9, RZ + 4, 2);
    box(b, wallM, RX + 4.0, 0, RZ - 3.3, RX + 4.2, 2.9, RZ + 4, 2);
    box(b, wood, RX - 1.0, 1.0, RZ - 3.12, RX + 1.0, 1.1, RZ - 3.0);         // window sill
    box(b, wood, RX - 1.0, 2.2, RZ - 3.12, RX + 1.0, 2.3, RZ - 3.0);
    for (const x of [-1.0, -0.05, 0.9]) box(b, wood, RX + x, 1.1, RZ - 3.12, RX + x + 0.1, 2.2, RZ - 3.0);
    box(b, wood, RX - 0.8, 0, RZ - 0.5, RX + 0.8, TABLE_H - 0.06, RZ + 0.5); // table body
    box(b, lam("tableTop", () => ({ color: "#8a5a34" })), RX - 0.85, TABLE_H - 0.06, RZ - 0.55, RX + 0.85, TABLE_H, RZ + 0.55);
    // stacks of banknotes and a ketchup bottle, two mugs
    const noteM = lam("notes", () => ({ color: "#8fbf8a" })), redM = lam("ketchup", () => ({ color: "#c0353a" })), white = lam("label", () => ({ color: "#f4efe2" }));
    for (const [x, z, n] of [[-0.55, -0.32, 6], [-0.62, 0.05, 4], [0.58, -0.3, 5], [-0.45, 0.35, 3], [0.62, 0.32, 3]] as const)
      for (let i = 0; i < n; i++) box(b, noteM, RX + x - 0.09 + (i % 2) * 0.01, TABLE_H + i * 0.022, RZ + z - 0.05, RX + x + 0.09 + (i % 2) * 0.01, TABLE_H + i * 0.022 + 0.02, RZ + z + 0.05);
    cyl(b, redM, RX + 0.38, TABLE_H + 0.09, RZ + 0.1, 0.035, 0.18, "y", 16);
    cyl(b, redM, RX + 0.38, TABLE_H + 0.205, RZ + 0.1, 0.014, 0.05, "y", 10);
    cyl(b, white, RX + 0.38, TABLE_H + 0.235, RZ + 0.1, 0.017, 0.02, "y", 10);
    cyl(b, white, RX + 0.38, TABLE_H + 0.09, RZ + 0.1, 0.0355, 0.05, "y", 16);
    for (const [x, z] of [[0.72, -0.05], [-0.72, -0.2]]) cyl(b, white, RX + x, TABLE_H + 0.05, RZ + z, 0.04, 0.1, "y", 14);
    // ---- post coach interior ----
    const CX = COACH_IN[0], CZ = COACH_IN[2];
    b.add(flatQuad(CX - 6, CX + 6, CZ - 1.4, CZ + 1.6, 0.01, 2), planks);
    box(b, lam("rack", () => ({ map: rackTex() })), CX - 5, 0.9, CZ - 1.45, CX + 5, 2.6, CZ - 1.3);
    box(b, wood, CX - 5, 0.0, CZ - 1.45, CX + 5, 0.9, CZ - 1.0);
    box(b, lam("coachWall", () => ({ color: "#c9a77a" })), CX - 6, 0, CZ - 1.55, CX + 6, 2.9, CZ - 1.45);
    box(b, lam("coachWall", () => ({ color: "#c9a77a" })), CX + 3.6, 0, CZ - 1.5, CX + 3.75, 2.9, CZ + 1.6);
    // ---- prison wall ----
    const pb = lam("prisonBrick", () => ({ map: brickWall() }));
    box(b, pb, PRIS[0] - 40, 0, PRIS[2], PRIS[0] - 2.2, 7, PRIS[2] + 1, 2);
    box(b, pb, PRIS[0] + 2.2, 0, PRIS[2], PRIS[0] + 40, 7, PRIS[2] + 1, 2);
    box(b, pb, PRIS[0] - 2.2, 4.4, PRIS[2], PRIS[0] + 2.2, 7, PRIS[2] + 1, 2);
    box(b, lam("gate", () => ({ color: "#2e3138" })), PRIS[0] - 2.2, 0, PRIS[2] + 0.3, PRIS[0] + 2.2, 4.4, PRIS[2] + 0.5);
    for (let k = 0; k < 11; k++) box(b, iron, PRIS[0] - 2.1 + k * 0.42, 0, PRIS[2] + 0.18, PRIS[0] - 2.02 + k * 0.42, 4.4, PRIS[2] + 0.28);
    box(b, lam("cope2", () => ({ color: "#9a8f84" })), PRIS[0] - 40, 7, PRIS[2] - 0.15, PRIS[0] + 40, 7.4, PRIS[2] + 1.15);
    b.add(flatQuad(PRIS[0] - 40, PRIS[0] + 40, PRIS[2] - 8, PRIS[2], 0.012, 4), cobble);
    // ---- country: hedges and trees in the fields (left out where they block a lens) ----
    const tr = mulberry(11);
    for (let i = 0; i < 240; i++) {
      const x = -650 + tr() * 1300, z = (tr() < 0.5 ? -1 : 1) * (20 + tr() * 300);
      if (Math.hypot(x - TL[0], z - TL[2]) < 70 || Math.hypot(x - FARM[0], z - FARM[2]) < 30 || Math.hypot(x - ROOM[0], z - ROOM[2]) < 30
        || Math.hypot(x - COACH_IN[0], z - COACH_IN[2]) < 30 || Math.hypot(x - PRIS[0], z - PRIS[2]) < 50 || Math.abs(x - BRX) < 8) continue;
      prop(b, kit, tr() < 0.6 ? "tree_oak" : tr() < 0.5 ? "tree_fat" : "tree", x, 0, z, 7 + tr() * 6, tr() * 6);
    }
    for (let x = -640; x < 640; x += 3.2) for (const zz of [-34, 30]) if (Math.abs(x - BRX) > 12 && tr() < 0.85) prop(b, kit, "hedge", x, 0, zz + (tr() - 0.5), 1.4, 0);
    for (const [dx, dz, h] of [[-8, 16, 9], [9, 17, 8], [16, 3, 7], [-20, -6, 8], [14, -14, 6]]) prop(b, kit, "tree_oak", FARM[0] + dx, 0, FARM[2] + dz, h, dx);
    for (const [dx, dz] of [[-12, -6], [8, -8], [13, 6], [-9, 14]]) prop(b, kit, "plant_bushLarge", BRX + dx, 0, dz + 12, 1.6, dx);
    b.build(R);

    // ---- signal lamps (switchable) ----
    this.on.green = glow("#52ff8a", 3.2); this.on.red = glow("#ff3a2a", 3.4);
    this.on.off = new THREE.MeshBasicMaterial({ color: "#1b1f24" });
    const lampG = new THREE.CircleGeometry(0.15, 20);
    this.sigGreen = new THREE.Mesh(lampG, this.on.green); this.sigGreen.position.set(SIG[0] - 0.19, BED + 5.02, SIG[2]); this.sigGreen.rotation.y = -Math.PI / 2;
    this.sigRed = new THREE.Mesh(lampG, this.on.off); this.sigRed.position.set(SIG[0] - 0.19, BED + 4.52, SIG[2]); this.sigRed.rotation.y = -Math.PI / 2;
    for (const m of [this.sigGreen, this.sigRed]) { m.layers.set(NOINK); R.add(m); }
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(SIG[0] - 0.6, BED + 0.32, SIG[2]), V(SIG[0] - 0.4, BED + 1.6, SIG[2] - 0.15), V(SIG[0] - 0.1, BED + 4.3, SIG[2] - 0.1)]), 20, 0.015, 6), lam("wire", () => ({ color: "#c0353a" })));
    R.add(wire);
    // traffic light: red / amber / green on both faces
    for (const [i, col] of [[0, "#ff3a2a"], [1, "#ffb02e"], [2, "#52ff8a"]] as const) for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), this.on.off);
      m.position.set(tlx + s * 0.205, 3.55 - i * 0.37, tlz); m.rotation.y = s * Math.PI / 2; m.layers.set(NOINK);
      m.userData = { i, col: glow(col, 3.2) };
      this.tlLamps.push(m); R.add(m);
    }
    // ---- vehicles ----
    this.loco = buildLoco(); R.add(this.loco);
    for (let k = 0; k < 4; k++) { const c = buildCoach(k); this.coaches.push(c); R.add(c); }
    this.car = buildCar(); this.car.position.set(TL[0] - 30, 0, TL[2] - 1.9); R.add(this.car);
    const lorry = buildLorry(); lorry.position.set(...LORRY); R.add(lorry);
    const lorry2 = buildLorry(); lorry2.position.set(FARM[0] + 7, 0, FARM[2] - 3); lorry2.rotation.y = 0.5; R.add(lorry2);
    const sackM = lam("sack", () => ({ color: "#cdbb8e" }));
    for (let i = 0; i < 30; i++) {
      const s = new THREE.Mesh(sackGeo, sackM); s.castShadow = true; s.receiveShadow = true;
      const row = Math.floor(i / 6), col = i % 6;
      s.position.set(LORRY[0] - 0.75 + (col % 3) * 0.75, 1.62 + row * 0.42 + (col > 2 ? 0.2 : 0), LORRY[2] - 3.4 + (col > 2 ? 0.8 : 0) + (row % 2) * 0.3);
      s.rotation.set(0.3 * Math.sin(i), i, 0.25 * Math.cos(i * 1.7)); s.visible = false;
      this.sacks.push(s); R.add(s);
    }
    // sacks in the post coach, with notes showing in an open one
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(sackGeo, sackM); s.castShadow = true; s.receiveShadow = true;
      s.position.set(COACH_IN[0] - 1.6 + (i % 5) * 0.72 + (i > 4 ? 0.35 : 0), 0.42 + (i > 4 ? 0.55 : 0), COACH_IN[2] - 0.55 + (i % 2) * 0.35);
      s.rotation.set(0.2 * Math.sin(i * 3), i * 1.3, 0.15); R.add(s);
    }
    const nb = new Batch();
    for (let i = 0; i < 7; i++) box(nb, noteM, COACH_IN[0] + 0.35 + (i % 3) * 0.08, 0.95 + i * 0.03, COACH_IN[2] - 0.42 + (i % 2) * 0.05, COACH_IN[0] + 0.53 + (i % 3) * 0.08, 0.97 + i * 0.03, COACH_IN[2] - 0.32 + (i % 2) * 0.05, 0,
      new THREE.Matrix4().makeRotationY(0));
    nb.build(R);
    // lamps hanging in the room and the coach
    for (const [x, y, z] of [[ROOM[0], 2.15, ROOM[2]], [COACH_IN[0] - 1.5, 2.6, COACH_IN[2]], [COACH_IN[0] + 1.5, 2.6, COACH_IN[2]]] as const) {
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 20, 1, true), lam("lampShade", () => ({ color: "#2f6a43", side: THREE.DoubleSide })));
      shade.position.set(x, y, z); R.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glow("#ffe3a0", 6)); bulb.position.set(x, y - 0.08, z); bulb.layers.set(NOINK); R.add(bulb);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.0), M.under()); cord.position.set(x, y + 1.08, z); R.add(cord);
    }
    // the board and the card
    const bm = new THREE.Mesh(new THREE.BoxGeometry(BOARD, 0.012, BOARD), [M.cream(), M.cream(), new THREE.MeshLambertMaterial({ map: boardTex() }), M.cream(), M.cream(), M.cream()]);
    twoTone(bm.material[2] as THREE.MeshLambertMaterial);
    bm.position.set(ROOM[0], TABLE_H + 0.006, ROOM[2]); bm.receiveShadow = true; R.add(bm);
    this.card = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.075), new THREE.MeshBasicMaterial({ map: cardFace(), color: 0xf0f0f0 }));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.075), new THREE.MeshBasicMaterial({ map: cardBack(), color: 0xe6e6e6 }));
    back.rotation.y = Math.PI; face.position.z = 0.0008; back.position.z = -0.0008;
    this.card.add(face, back); this.card.traverse((o) => o.layers.set(NOINK));
    R.add(this.card);
    // the driver's cap
    this.cap = new THREE.Group();
    const capM = lam("capBlue", () => ({ color: "#3d4f86" }));
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.09, 24), capM); crown.position.y = 0.045;
    const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 20, 1, false, 0, Math.PI), lam("capPeak", () => ({ color: "#111318" }))); peak.position.set(0, 0.01, 0.06);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.006), lam("capBadge", () => ({ color: "#e8c45a" }))); badge.position.set(0, 0.055, 0.128);
    this.cap.add(crown, peak, badge); this.cap.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
    this.cap.rotation.set(0.25, 0.9, 0.12);
    R.add(this.cap);
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 8, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 14);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun or moon, stars, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.stars.position.copy(cam.position); this.stars.visible = s.light === "night";
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    if (this.grassM?.color) this.grassM.color.set(s.light === "night" ? "#7484b4" : "#ffffff");
    const night = s.light === "night", showSun = s.light === "golden" || night;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(night ? 2.4 : 1.7)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(night ? new THREE.Color(2.2, 2.2, 2.0) : new THREE.Color(6.0, 4.4, 2.4));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(night ? 12 : 24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(night ? 0.35 : 1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
      mat.color.setScalar(night ? 0.8 : 1.1);
    }
    // ---- train ----
    const X = trainX(id, t), nC = coachesIn(id), show = X > -9000;
    this.loco.visible = show; this.loco.position.set(X, RAIL, 0);
    this.coaches.forEach((cg, k) => {
      cg.visible = show && k < nC;
      cg.position.set(X - LOCO_L - GAP - k * (COACH_L + GAP), RAIL, 0);
    });
    // ---- signal and traffic light ----
    this.sigGreen.material = this.on.green;
    this.sigRed.material = (id === 7 && t >= EV.red - 2 / FPS) || id >= 9 ? this.on.red : this.on.off;
    const tlState = id !== 8 ? 2 : t >= EV.tlRed ? 0 : t >= EV.tlAmber ? 1 : 2;
    for (const m of this.tlLamps) m.material = m.userData.i === tlState ? m.userData.col : this.on.off;
    const dStop = Math.max(0, EV.carStop - t);
    this.car.position.x = TL[0] - 8.4 - 9 * dStop ** 1.5;
    // ---- the lorry fills up during the chain ----
    const nS = id === 13 ? 8 + Math.floor(Math.max(0, t - 34.73) * 4.2) : id === 12 ? 3 : 30;
    this.sacks.forEach((m, i) => (m.visible = i < nS));
    // ---- the card: flat on the board, then it rises and turns to the lens ----
    const cardBase = V(ROOM[0] + 0.1, TABLE_H + 0.0135, ROOM[2] + 0.06);
    const k = id === 20 ? smooth((t - EV.card + 2 / FPS) / 0.55) : 0;
    const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.35));
    this.card.position.copy(cardBase).add(V(0, 0.16 * k, 0.02 * k));
    const faceQ = new THREE.Quaternion().setFromRotationMatrix(this.m4.lookAt(cam.position, this.card.position, V(0, 1, 0)));
    this.card.quaternion.copy(flatQ).slerp(faceQ, k);
    const pop = id === 20 ? 1 + 0.12 * Math.max(0, 1 - Math.abs(t - EV.jail) / 0.2) + 0.08 * Math.max(0, 1 - Math.abs(t - EV.los) / 0.2) : 1;
    this.card.scale.setScalar(pop * (1 + 0.6 * k));
    this.card.visible = id === 2 || id === 15 || id === 18 || id === 20;
    this.cap.position.set(32 - 2.4, BED + 0.12, -2.5); this.cap.visible = id === 11;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, kk, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h) + 0.5))) continue;
      const fxm = this.fx(fi++);
      fxm.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      fxm.use(!!p.soft);
      fxm.mesh.visible = true;
      fxm.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) fxm.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { fxm.mesh.quaternion.copy(cam.quaternion); fxm.mesh.rotateZ(p.rot ?? 0); }
      fxm.mesh.scale.set(p.w, p.h, 1);
      fused.push(fxm);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    void clamp01; void drawHeld; void brick;
    return focus;
  }
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
