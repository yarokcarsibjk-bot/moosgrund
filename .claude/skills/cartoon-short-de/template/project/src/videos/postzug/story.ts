// "Der große Postzugraub": shot list, story timing, cameras and lens per shot. Everything is timed to
// voice/words.json (ElevenLabs alignment, 30 fps). One world (world.ts) holds every set at its own place:
// the line on its embankment (track along +x, z = 0), the signal, the bridge over the lane, a town street with a
// traffic light, the farm, the farmhouse room with the Monopoly table, the post coach interior and the prison wall.
export const FPS = 30;
export const TOTAL = 1950; // 65 s: the voice ends at 64.0 s
export const D0 = 0; // ground level (build.ts house() default)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const T = (f: number) => f / FPS;

// ---------------- places ----------------
export const BED = 4.0;    // embankment top
export const RY = 4.3;     // ballast top (sleepers sit here)
export const RAIL = 4.45;  // rail top = wheel contact
export const SIG: V3 = [40, BED, -3.0];        // signal mast base (left of the line for a train heading +x)
export const BRX = 260;                         // bridge over the lane (lane along z)
export const LORRY: V3 = [BRX, 0, 13.5];        // lorry on the lane, nose toward +z
export const TL: V3 = [-150, 0, 120];           // traffic-light street
export const FARM: V3 = [150, 0, 140];          // farm yard centre
export const ROOM: V3 = [-150, 0, -120];        // farmhouse room (Monopoly table at its centre)
export const COACH_IN: V3 = [150, 0, -120];     // post coach interior set
export const PRIS: V3 = [0, 0, 260];            // prison wall
export const TABLE_H = 0.78;
export const BOARD = 0.56; // board edge (m)

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "lamp";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "night" },        // the gang of fifteen on the line
  { id: 2, a: 112, b: 165, light: "lamp" },     // "verraten hat sie ein Brettspiel": the board
  { id: 3, a: 165, b: 298, light: "night" },      // England, 1963, 3 am: aerial, the train far off
  { id: 4, a: 298, b: 376, light: "night" },      // the mail train rolls (side tracking)
  { id: 5, a: 376, b: 444, light: "lamp" },     // on board: sacks of banknotes
  { id: 6, a: 444, b: 566, light: "night" },      // no explosives, just a glove and a battery
  { id: 7, a: 566, b: 687, light: "night" },      // glove over green, battery lights red
  { id: 8, a: 687, b: 772, light: "night" },      // like a traffic light: everyone stops at red
  { id: 9, a: 772, b: 815, light: "night" },      // the train stops
  { id: 10, a: 815, b: 878, light: "night" },     // driver Jack Mills in his cab
  { id: 11, a: 878, b: 964, light: "night", sunAz: 120, sunEl: 30 }, // his cap on the ballast (serious, slow)
  { id: 12, a: 964, b: 1042, light: "night" },    // the loco drives on to the bridge
  { id: 13, a: 1042, b: 1196, light: "night" },   // the human chain: 120 sacks, 2.5 tons
  { id: 14, a: 1196, b: 1259, light: "day" },     // the farm
  { id: 15, a: 1259, b: 1354, light: "lamp" },  // Monopoly with the real money
  { id: 16, a: 1354, b: 1436, light: "golden" },  // the accomplice should burn the farm
  { id: 17, a: 1436, b: 1497, light: "golden" },  // ... he never did
  { id: 18, a: 1497, b: 1638, light: "lamp" },     // police: prints on the ketchup bottle and the board
  { id: 19, a: 1638, b: 1731, light: "day" },     // almost all caught, thirty years
  { id: 20, a: 1731, b: TOTAL, light: "lamp" }, // the card: go to jail
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 14: 8, 16: 8, 18: 8, 19: 8, 20: 10 };
export const FLASH_AT = 165;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story events (seconds, from words.json; reactions land 0-3 f before the word) ----------------
export const EV = {
  glove: 17.17, battery: 18.03, cover: 19.55, red: 22.0, tlAmber: 24.1, tlRed: 24.45, carStop: 24.85, trainStop: 26.33,
  sacks120: 37.03, tons: 38.38, realMoney: 43.95, burn: 47.08, never: 48.85, ketchup: 51.93, board: 53.12,
  caught: 55.45, thirty: 56.8, card: 60.68, jail: 61.45, los: 62.88,
};

// ---------------- the train ----------------
export const LOCO_L = 21, COACH_L = 20, GAP = 1;
/** x of the loco's front in shot id at time t (train heads +x) */
export const trainX = (id: number, t: number) => {
  if (id === 3 || id === 4) return -330 + 24 * (t - 5.5);
  if (id === 1) return -300 + 6 * t;
  if (id === 9) { const d = Math.max(0, EV.trainStop - t); return 32 - 3.2 * d * d; }
  if (id === 10 || id === 11) return 32;
  if (id === 12) { const d = Math.max(0, 34.4 - t); return 292 - 2.6 * d * d; }
  if (id === 13) return 292;
  return -9999; // not in this shot
};
/** number of coaches behind the loco (the gang uncoupled all but two at the signal) */
export const coachesIn = (id: number) => (id === 12 || id === 13 ? 2 : 4);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (exp decay of the camera distance); `punch` raises the rate for n frames with soft edges */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fr = (s: number) => Math.round(s * FPS);

const tbl = (dx: number, dy: number, dz: number): V3 => [ROOM[0] + dx, TABLE_H + dy, ROOM[2] + dz];
const CAMS: Record<number, Key[]> = {
  1: [ // the gang lined up on the ballast, a slow push from the rail
    { f: 0, s: (f) => dolly([-55, RY + 1.7, 1.2], [-67.5, RY + 1.35, 0], pushK(f, 0, 0.0028, 0.006, 30), { roll: -0.06 }) },
  ],
  2: [ // the board on the table, lamp-lit, pushing down
    { f: 112, s: (f) => dolly(tbl(0.0, 0.62, 0.66), tbl(0, 0, 0.02), pushK(f, 112, 0.004, 0.008, 25), { roll: 0.07, fov: 38 }) },
  ],
  3: [ // aerial: moonlit country, the line, the train's headlights far off; a slow crane down
    { f: 165, s: (f) => ({ pos: [-215 + 0.05 * (f - 165), 46 - 0.05 * (f - 165), 95], look: [trainX(3, T(f)) + 10, 5, 0], fov: 40 }) },
  ],
  4: [ // tracking beside the train (it rolls right to left past a slow lens), then into the coach
    { f: 298, s: (f) => { const X = trainX(4, T(f)); return { pos: [X + 17 - 0.04 * (f - 298), RY + 2.2, -8.5], look: [X + 1, RY + 2.4, 0], fov: 40, roll: 0.05 }; } },
  ],
  5: [ // inside the post coach: pigeon holes, sacks of money
    { f: 376, s: (f) => dolly(add(COACH_IN, [-0.6, 2.2, 4.2]), add(COACH_IN, [0.6, 1.0, -0.6]), pushK(f, 376, 0.004, 0.007, 30), { roll: -0.07 }) },
  ],
  6: [ // the robber at the signal: glove up, battery up
    { f: 444, s: (f) => dolly([33.4, BED + 1.7, -7.4], [39.4, BED + 1.55, -2.7], pushK(f, 444, 0.0025, 0.006, 30), { roll: 0.06 }) },
    { f: fr(17.0) - 8, dur: 22, s: (f) => dolly([35.4, BED + 1.9, -5.6], [39.3, BED + 1.75, -2.6], pushK(f, fr(17.0), 0.003, 0.006, 28), { roll: -0.05 }) },
  ],
  7: [ // the signal head: green, the glove covers it, red lights
    { f: 566, s: (f) => dolly([SIG[0] - 4.2, BED + 5.2, -6.2], [SIG[0], BED + 4.75, SIG[2]], pushK(f, 566, 0.003, 0.007, 30), { roll: -0.07, fov: 36 }) },
    { f: fr(EV.red) - 10, dur: 20, s: (f) => dolly([SIG[0] - 3.0, BED + 4.6, -5.0], [SIG[0], BED + 4.55, SIG[2]], pushK(f, fr(EV.red), 0.003, 0.009, 25), { roll: 0.06, fov: 36 }) },
  ],
  8: [ // the traffic light and a car that stops
    { f: 687, s: (f) => dolly(add(TL, [12, 1.5, -7.5]), add(TL, [-6, 2.0, -2.5]), pushK(f, 687, 0.0025, 0, 0), { roll: 0.05 }) },
  ],
  9: [ // low on the line ahead of the loco: it brakes and stops at the red signal
    { f: 772, s: (f) => dolly([52, RY + 0.9, -4.2], [30, RY + 2.6, -0.4], pushK(f, 772, 0.003, 0, 0), { roll: -0.06, fov: 42 }) },
  ],
  10: [ // the driver in the cab window, a robber coming up the ballast
    { f: 815, s: (f) => dolly([32 - 5.6, RY + 2.4, -7.2], [32 - 2.6, RY + 1.9, -0.7], pushK(f, 815, 0.003, 0, 0), { roll: 0.04 }) },
  ],
  11: [ // his cap on the ballast: a slow, quiet push
    { f: 878, s: (f) => dolly([32 - 1.1, RY + 1.1, -4.4], [32 - 2.4, RY + 0.08, -2.5], pushK(f, 878, 0.0022, 0, 0), { fov: 38 }) },
  ],
  12: [ // from the lane: loco and two coaches roll onto the bridge, the lorry waiting below
    { f: 964, s: (f) => dolly([BRX + 18, 1.6, 26], [BRX - 4, 5.0, 2], pushK(f, 964, 0.0025, 0, 0), { roll: 0.05, fov: 44 }) },
  ],
  13: [ // the human chain down the embankment to the lorry; punches on "120" and "2.5 tons"
    { f: 1042, s: (f) => dolly([BRX - 13, 3.4, 19], [BRX - 1.5, 2.4, 6.5], pushK(f, 1042, 0.0025, 0, 0), { roll: -0.06, fov: 42 }) },
    { f: fr(EV.sacks120) - 1, cut: true, s: (f) => dolly([BRX - 6, 2.6, 14.5], [BRX - 1.5, 2.6, 7], pushK(f, fr(EV.sacks120), 0.003, 0.008, 30), { roll: 0.07 }) },
    { f: fr(EV.tons) - 1, cut: true, s: (f) => dolly([BRX + 5.5, 4.2, 20.5], [BRX, 1.6, 13.5], pushK(f, fr(EV.tons), 0.003, 0.008, 30), { roll: -0.07 }) },
  ],
  14: [ // the farm, a slow push
    { f: 1196, s: (f) => dolly(add(FARM, [10, 2.4, -30]), add(FARM, [1, 3.2, -4]), pushK(f, 1196, 0.003, 0, 0), { roll: 0.05, fov: 42 }) },
  ],
  15: [ // round the table: Monopoly with the real money
    { f: 1259, s: (f) => dolly(tbl(0.35, 0.95, 3.4), tbl(0, 0.55, 0), pushK(f, 1259, 0.003, 0, 0), { roll: -0.05 }) },
    { f: fr(EV.realMoney) - 10, dur: 20, s: (f) => dolly(tbl(0.2, 0.75, 2.2), tbl(0, 0.35, 0), pushK(f, fr(EV.realMoney), 0.003, 0.008, 28), { roll: 0.06 }) },
  ],
  16: [ // the accomplice at the gate with a can and a match
    { f: 1354, s: (f) => dolly(add(FARM, [3.2, 1.6, -18.5]), add(FARM, [0.4, 1.45, -12.2]), pushK(f, 1354, 0.003, 0.006, 30), { roll: 0.05 }) },
  ],
  17: [ // ... he walks off; the farm stands
    { f: 1436, s: (f) => dolly(add(FARM, [-9, 2.0, -24]), add(FARM, [1, 2.6, -6]), pushK(f, 1436, 0.002, 0, 0), { roll: -0.04, fov: 42 }) },
  ],
  18: [ // the police at the table: prints on the bottle, then on the board
    { f: 1497, s: (f) => dolly(tbl(1.4, 0.95, 2.6), tbl(0.1, 0.45, 0), pushK(f, 1497, 0.003, 0, 0), { roll: 0.05 }) },
    { f: fr(EV.ketchup) - 12, dur: 22, s: (f) => dolly(tbl(0.75, 0.22, 0.75), tbl(0.38, 0.13, 0.1), pushK(f, fr(EV.ketchup), 0.003, 0.007, 25), { roll: -0.06, fov: 36 }) },
    { f: fr(EV.board) - 12, dur: 22, s: (f) => dolly(tbl(-0.25, 0.62, 0.6), tbl(-0.05, 0, -0.02), pushK(f, fr(EV.board), 0.003, 0.007, 25), { roll: 0.06, fov: 36 }) },
  ],
  19: [ // the gang led past the prison gate
    { f: 1638, s: (f) => dolly(add(PRIS, [-4, 1.6, -5.5]), add(PRIS, [8, 1.3, -2.6]), pushK(f, 1638, 0.003, 0.006, 30), { roll: 0.05 }) },
    { f: fr(EV.thirty) - 1, cut: true, s: (f) => dolly(add(PRIS, [-1.5, 1.7, -7.5]), add(PRIS, [0.8, 1.8, -1.5]), pushK(f, fr(EV.thirty), 0.003, 0.009, 30), { roll: -0.06 }) },
  ],
  20: [ // the board again; the card rises and turns to us
    { f: 1731, s: (f) => dolly(tbl(0.55, 0.75, 0.9), tbl(0.08, 0, 0.05), pushK(f, 1731, 0.003, 0, 0), { roll: -0.05 }) },
    { f: fr(EV.card) - 12, dur: 26, s: (f) => dolly(tbl(0.2, 0.36, 0.78), tbl(0.1, 0.2, 0.06), pushK(f, fr(EV.card), 0.0025, 0.006, 30), { roll: 0.05, fov: 36 }) },
  ],
};

// impact kicks: the image offset flips sign every frame and decays over 7 f
const KICKS: [number, number][] = [[EV.trainStop, 1.0], [EV.carStop, 0.4], [EV.thirty, 0.7], [EV.jail, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [-66, RY + 1.6, 0] },      // gang: front row sharp, the train's lights soft
  { f: 112, cInf: 14 },                                     // board CU
  { f: 165, cInf: 0 },                                      // aerial
  { f: 298, cInf: 0 },                                      // tracking
  { f: 376, cInf: 12 },                                     // coach interior: the sacks
  { f: 444, cInf: 11, focus: () => [39.3, BED + 1.7, -2.6] }, // robber MS
  { f: 566, cInf: 14 },                                     // signal head CU
  { f: 687, cInf: 8 },                                      // traffic light
  { f: 772, cInf: 0 },                                      // the train stops
  { f: 815, cInf: 10, focus: () => [32 - 2.4, RY + 3.0, -0.7] }, // driver
  { f: 878, cInf: 13 },                                     // cap insert
  { f: 964, cInf: 0 },                                      // bridge wide
  { f: 1042, cInf: 6 },                                     // chain
  { f: 1196, cInf: 0 },                                     // farm wide
  { f: 1259, cInf: 10 },                                    // the game
  { f: 1354, cInf: 11 },                                    // accomplice MS
  { f: 1436, cInf: 0 },                                     // he walks off
  { f: 1497, cInf: 10 },                                    // police
  { f: 1638, cInf: 6 },                                     // prison
  { f: 1731, cInf: 13 },                                    // the card
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
