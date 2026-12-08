// Our cast for "Der große Postzugraub": lit flat character cards in the 3D world (machinery from the bridge
// short: canvas pool, lit cards, contact blobs, blinks), plus the per-shot staging below.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBlob, fxShadow, fxContact, fxBurst, drawHeld, INK, SKIN, SKINS, Outfit, Expr, FrontOpts, SideOpts, HoldKind } from "./toon";
import { FPS, SHOTS, V3, clamp01, smooth, EV, RY, BED, SIG, BRX, LORRY, TL, FARM, ROOM, COACH_IN, PRIS, TABLE_H, trainX } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
export const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" | "night" | "lamp" = "day";
export const setLight = (l: "day" | "golden" | "night" | "lamp") => { LNAME = l; };
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
export const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
export const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

export type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
export const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden" | "night" | "lamp", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.3, 0.32, 0.45], lamp: [0.3, 0.22, 0.25] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the Postzug cast ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const ROBBER_COATS = ["#3a3f52", "#4a3b33", "#2f3a33", "#45414d", "#3d3a2e", "#2e3346"];
const ROBBER_HATS: [string | null, string][] = [["beanie", "#2a2d36"], ["cap", "#5a5046"], [null, "#000"], ["beanie", "#3b2f2a"], ["cap", "#43403a"], ["hair", "#3a2a20"]];
export const robber = (v: number): Outfit => {
  const [hat, col] = ROBBER_HATS[v % ROBBER_HATS.length];
  const o: Outfit = { jacket: ROBBER_COATS[v % ROBBER_COATS.length], pants: "#2c2f38", boots: INK, skin: SKINS[v % 4], buttons: "#1c1e24" };
  if (hat === "hair") { o.hat = "hair"; o.hair = col; } else if (hat) { o.hat = hat; o.cap = col; } else { o.hat = "hair"; o.hair = "#2a201a"; }
  if (v % 3 === 1) o.moustache = "#3a2a20";
  if (v % 7 === 4) o.build = "stout";
  return o;
};
const DRIVER: Outfit = { jacket: "#2c3e6b", pants: "#2c3e6b", boots: INK, hat: "cap", cap: "#22283a", moustache: "#8a8580", skin: SKIN, buttons: "#c9ccd2", build: "stout" };
const POSTMAN: Outfit = { jacket: "#2a3550", pants: "#2a3550", boots: INK, hat: "cap", cap: "#2a3550", buttons: "#c0353a", skin: SKINS[1] };
const POLICE: Outfit = { jacket: "#1d2442", pants: "#1d2442", boots: INK, hat: "bobby", buttons: "#d9dde0", skin: SKINS[2] };
const POLICE2: Outfit = { ...POLICE, moustache: "#4a3426", skin: SKIN, build: "stout" };
const PAL: Outfit = { jacket: "#7a5a3a", pants: "#4a4238", boots: "#3a2a20", hat: "cap", cap: "#6a5a46", skin: SKINS[3], buttons: "#3a2a20" };

const who = (i: number, o: Outfit): Who => ({ i, o, okey: fkey(o) });
const hsh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const LEADT = 2 / FPS;
const after = (t: number, ev: number) => t >= ev - LEADT;
const frac = (x: number) => x - Math.floor(x);

/** someone standing, facing the lens */
const stand = (out: Stage, cam: CamInfo, w: Who, x: number, y: number, z: number, t: number, fo: FrontOpts = {}, sc = 1, shadow = true) => {
  const p = person(cam, w, x, y, z, { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, w.i), ...fo }, {}, sc);
  out.places.push(p);
  if (shadow) blob(out, x, y, z, sc);
};
/** someone walking along (dx, dz) at speed v (m/s) from (x0, z0) since t0; side or front view picked by the lens */
const walk = (out: Stage, cam: CamInfo, w: Who, x0: number, y: number, z0: number, dx: number, dz: number, v: number, t: number, t0: number, fo: FrontOpts = {}, sc = 1) => {
  const d = Math.max(0, t - t0) * v, x = x0 + dx * d, z = z0 + dz * d, phase = frac(Math.max(0, t - t0) * v / 1.6);
  const view = viewOf(cam, x, z, dx, dz);
  const p = person(cam, w, x, y, z, view, { mode: "stroll", phase, blink: lidAt(t, w.i), ...fo }, { mode: "march", phase, stride: 0.8 * view.fs, blink: lidAt(t, w.i), expr: fo.expr }, sc);
  out.places.push(p);
  blob(out, x, y, z, sc);
};
const fxCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });

const drawNote = (p: Pen) => { drawHeld(p, "note", 120, 72, 4.6); };
const drawPrint = (p: Pen) => {
  for (let i = 0; i < 9; i++) p.arc(150, 200, 22 + i * 13, 30 + i * 17, 200 - i * 6, 520 - i * 4, 9, "#f4f1e8");
};
const drawGlove = (p: Pen) => { drawHeld(p, "glove", 200, 300, 6.2); };

/** embankment surface height at |z| (top half-width 3 m at BED, foot half-width 9 m at 0) */
const slopeY = (z: number) => { const a = Math.abs(z); return a <= 3 ? BED : a >= 9 ? 0 : BED - ((a - 3) / 6) * BED; };

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLight(SHOTS[id - 1].light);
  findSun(cam, SUN);
  switch (id) {
    case 1: { // fifteen men on the line
      const ex: Expr[] = ["stern", "smile_closed", "grin", "neutral", "stern"];
      for (let i = 0; i < 15; i++) {
        const row = Math.floor(i / 5), col = i % 5;
        const x = -66 - row * 1.5 + (hsh(i, 1) - 0.5) * 0.4, z = (col - 2) * 1.25 + (row % 2) * 0.55 + (hsh(i, 2) - 0.5) * 0.3;
        stand(out, cam, who(i, robber(i)), x, RY, z, t, { expr: ex[(i + row) % 5], look: (hsh(i, 3) - 0.5) * 0.6 });
      }
      break;
    }
    case 5: // the sorter in the post coach
      stand(out, cam, who(40, POSTMAN), COACH_IN[0] + 1.3, 0, COACH_IN[2] - 1.2, t, { expr: "neutral", prop: ["hold", "note"] });
      break;
    case 6: { // glove, then battery
      const prop: FrontOpts["prop"] = after(t, EV.battery) ? ["hold", "battery"] : after(t, EV.glove) ? ["hold", "glove"] : null;
      stand(out, cam, who(3, robber(3)), SIG[0] - 0.6, BED, SIG[2] + 0.45, t, { expr: after(t, EV.battery) ? "grin" : "smile_closed", prop });
      break;
    }
    case 7: { // the glove slides over the green lamp
      if (after(t, EV.cover)) {
        const k = smooth((t - EV.cover + LEADT) / 0.22);
        fxCard(out, "glove", 400, 400, drawGlove, SIG[0] - 0.42 + 0.9 * (1 - k), BED + 5.02, SIG[2] - 0.32, 0.62, 0.62);
      }
      break;
    }
    case 10: { // the driver, and someone coming up the ballast
      const X = trainX(10, t);
      stand(out, cam, who(30, DRIVER), X - 2.4, RAIL_FLOOR, -0.7, t, { expr: t > 28.2 ? "nervous" : "neutral", look: t > 28.2 ? -1 : 0 }, 1, false);
      walk(out, cam, who(5, robber(5)), X - 6, RY, -2.45, 1, 0, 1.6, t, 27.17, { expr: "stern" });
      break;
    }
    case 12: // the gang waiting by the lorry
      for (let i = 0; i < 4; i++) stand(out, cam, who(i + 6, robber(i + 6)), BRX - 2.5 + i * 1.1, 0, 10.5 + (i % 2) * 0.8, t, { expr: "stern" });
      break;
    case 13: { // the human chain: a sack moves down the line, 1.5 sacks a second
      const A: V3 = [BRX - 2.2, 0, 3.4], B: V3 = [BRX - 0.4, 0, 11.2];
      for (let k = 0; k < 6; k++) {
        const u = k / 5, x = A[0] + (B[0] - A[0]) * u, z = A[2] + (B[2] - A[2]) * u, y = slopeY(z);
        const has = frac(t * 1.5 - k * 0.45) < 0.55;
        stand(out, cam, who(k, robber(k)), x, y, z, t, { expr: k % 3 === 0 ? "grin" : k % 3 === 1 ? "stern" : "smile_closed", prop: has ? "sack" : null, tilt: has ? -4 : 2 });
      }
      // one in the coach door handing out, one on the lorry stacking
      stand(out, cam, who(7, robber(7)), BRX - 3.0, 4.45 + 1.15, 1.55, t, { expr: "grin", prop: frac(t * 1.5 + 0.45) < 0.55 ? "sack" : null }, 1, false);
      stand(out, cam, who(8, robber(8)), LORRY[0] - 0.4, 1.32, LORRY[2] - 1.2, t, { expr: "laugh", prop: frac(t * 1.5 - 2.7) < 0.55 ? "sack" : null }, 1, false);
      break;
    }
    case 15: { // the game round the table
      const R = ROOM, real = after(t, EV.realMoney);
      stand(out, cam, who(0, robber(0)), R[0] - 0.42, 0, R[2] - 0.78, t, { expr: real ? "laugh" : "grin" }, 1, false);
      stand(out, cam, who(2, robber(2)), R[0] + 0.48, 0, R[2] - 0.82, t, { expr: real ? "laugh" : "smile_closed", prop: real ? ["hold", "notes"] : null }, 1, false);
      stand(out, cam, who(4, robber(4)), R[0] - 1.12, 0, R[2] - 0.1, t, { expr: "grin", look: 1 }, 1, false);
      stand(out, cam, who(1, robber(1)), R[0] + 1.15, 0, R[2] + 0.05, t, { expr: real ? "laugh" : "neutral", look: -1 }, 1, false);
      if (real) for (let i = 0; i < 9; i++) { // notes tossed up over the board
        const u = t - EV.realMoney, a = hsh(i, 5) * Math.PI * 2, r = 0.25 + 0.5 * hsh(i, 6), up = 2.4 + hsh(i, 7);
        const y = TABLE_H + 0.15 + up * u - 2.2 * u * u;
        if (y < TABLE_H + 0.01) continue;
        fxCard(out, "note", 240, 150, drawNote, R[0] + Math.cos(a) * r * u * 1.6, y, R[2] + Math.sin(a) * r * u * 1.2, 0.17, 0.1, { rot: u * (3 + 6 * hsh(i, 8)) });
      }
      break;
    }
    case 16: // the accomplice: a can, then a match
      stand(out, cam, who(50, PAL), FARM[0] + 0.4, 0, FARM[2] - 12.2, t, { expr: after(t, EV.burn) ? "grin" : "smile_closed", prop: after(t, EV.burn) ? ["hold", "match"] : ["hold", "can"] });
      break;
    case 17: // ... and off he goes, whistling
      walk(out, cam, who(50, PAL), FARM[0] - 1.5, 0, FARM[2] - 12.6, 1, 0, 1.3, t, 47.87, { expr: after(t, EV.never) ? "whistle" : "neutral" });
      break;
    case 18: { // the police and the prints
      const R = ROOM;
      stand(out, cam, who(60, POLICE), R[0] + 0.62, 0, R[2] - 0.62, t, { expr: "stern", prop: ["hold", "glass"] }, 1, false);
      stand(out, cam, who(61, POLICE2), R[0] - 0.95, 0, R[2] - 0.75, t, { expr: after(t, EV.board) ? "shock" : "neutral" }, 1, false);
      const pop = (ev: number) => 0.6 + 0.4 * smooth((t - ev + LEADT) / 0.15);
      if (after(t, EV.ketchup)) fxCard(out, "print", 300, 400, drawPrint, R[0] + 0.38, TABLE_H + 0.12, R[2] + 0.1 + 0.035, 0.07 * pop(EV.ketchup), 0.09 * pop(EV.ketchup));
      if (after(t, EV.board)) fxCard(out, "print", 300, 400, drawPrint, R[0] - 0.08, TABLE_H + 0.012, R[2] + 0.02, 0.09 * pop(EV.board), 0.12 * pop(EV.board), { flat: true, rot: 0.4 });
      break;
    }
    case 19: { // led past the prison gate
      const z = PRIS[2] - 3.0;
      walk(out, cam, who(60, POLICE), PRIS[0] + 3.0, 0, z, -1, 0, 1.0, t, 54.6, { expr: "stern" });
      for (let i = 0; i < 6; i++) walk(out, cam, who(i, robber(i)), PRIS[0] + 4.4 + i * 1.35, 0, z + (i % 2) * 0.3, -1, 0, 1.0, t, 54.6, { expr: i % 2 ? "pained" : "nervous" });
      walk(out, cam, who(61, POLICE2), PRIS[0] + 12.6, 0, z, -1, 0, 1.0, t, 54.6, { expr: "stern" });
      break;
    }
  }
  return out;
};
/** cab floor height in the loco (the driver card stands on it) */
export const RAIL_FLOOR = 4.45 + 1.35;
