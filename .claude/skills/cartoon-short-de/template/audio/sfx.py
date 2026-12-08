# Sound effects of "Der große Postzugraub", synthesized here and timed to story.ts (EV times, shot frames, trainX).
# Each cue: (time, name, generator -> mono/stereo, level, kind, pan). Events are set to (naive LU vs voice) - 6 dB
# (user standard SFX -6 dB); beds keep their integrated level.
import numpy as np
from dsp import (SR, TAU, ns, tt, rng, lp, hp, bp, colored, smooth_noise, fades, phase, modal, pan, st, place, widen,
                 make_ir, convolve_st, momentary_max, integrated, dbg)
import sfx_gen as G
import instruments as I

DUR = 65.0
N = ns(DUR)
SFX_DB = -6.0
fr = lambda f: f / 30.0
EV = dict(glove=17.17, battery=18.03, cover=19.55, red=22.0, tlAmber=24.1, tlRed=24.45, carStop=24.85, trainStop=26.33,
          sacks120=37.03, tons=38.38, realMoney=43.95, burn=47.08, never=48.85, ketchup=51.93, board=53.12, caught=55.45,
          thirty=56.8, card=60.68, jail=61.45, los=62.88)
SHOT = {1: (0, 112), 2: (112, 165), 3: (165, 298), 4: (298, 376), 5: (376, 444), 6: (444, 566), 7: (566, 687), 8: (687, 772),
        9: (772, 815), 10: (815, 878), 11: (878, 964), 12: (964, 1042), 13: (1042, 1196), 14: (1196, 1259), 15: (1259, 1354),
        16: (1354, 1436), 17: (1436, 1497), 18: (1497, 1638), 19: (1638, 1731), 20: (1731, 1950)}
st_ = lambda i: (fr(SHOT[i][0]), fr(SHOT[i][1]))


def env_cut(x, fin=0.15, fout=0.25):
    return fades(x, fin, fout)


# ------------------------------------------------------------------ generators
def night_bed(dur, r):
    x = G.breeze(dur, r, 0.6, 0.12, 600)
    x += pan(G.crickets(dur, r, 3) * 0.05, 0.4)
    x += pan(G.crickets(dur, r, 2) * 0.035, -0.5)
    return env_cut(x, 0.2, 0.2)


def day_bed(dur, r):
    x = G.breeze(dur, r, 0.8, 0.2, 900)
    x += pan(G.bird_chirps(dur, r, 0.6, "sparrow") * 0.08, 0.5)
    x += pan(G.bird_chirps(dur, r, 0.4, "blackbird") * 0.05, -0.5)
    return env_cut(x, 0.2, 0.2)


def room_tone(dur, r, warm=200):
    n = ns(dur)
    x = np.stack([lp(colored(n, r, 1.6), warm, 2), lp(colored(n, r, 1.6), warm, 2)])
    x += 0.02 * np.stack([hp(colored(n, r, 0.3), 2000), hp(colored(n, r, 0.3), 2000)])
    return env_cut(x, 0.15, 0.2)


def train_pass(dur, r, speed, near=1.0, clacks=True, t_close=None):
    """rolling train: low rumble + wheel clacks over rail joints (bogie pairs) + a little whine"""
    n = ns(dur)
    t = np.arange(n) / SR
    sp = np.full(n, float(speed)) if np.isscalar(speed) else np.interp(t, np.linspace(0, dur, len(speed)), speed)
    rum = lp(colored(n, r, 1.8), 140, 2) * (0.6 + 0.4 * smooth_noise(n, r, 3.0))
    body = bp(colored(n, r, 0.8), 200, 1200, 1) * 0.35
    y = rum + body
    if clacks:
        # joints every 18.3 m; each car (20 m, two bogies 14 m apart, 2 axles each 2.6 m) clacks 4x per joint
        pos = np.cumsum(sp) / SR
        jl, offs = 18.3, [0.0, 2.6, 14.0, 16.6]
        car = 20.0
        cl = np.zeros(n)
        for o in offs:
            ph = np.floor((pos - o) / jl * 1.0)
            idx = np.flatnonzero(np.diff(ph) > 0)
            for k in idx:
                if sp[k] < 0.5:
                    continue
                for c in range(5):
                    kk = k + ns(c * car / max(sp[k], 0.5))
                    if kk < n:
                        cl[kk] += 1.0
        click = modal(0.12, [(220, 1, 0.03), (480, 0.6, 0.02), (1300, 0.3, 0.008)], r)
        y += np.convolve(cl, click)[:n] * 0.5 * np.clip(sp / 20, 0.2, 1.0)
    whine = np.sin(phase(np.maximum(sp, 0.1) * 38)) * 0.03 * np.clip(sp / 20, 0, 1)
    y += whine
    return y * near


def brake_squeal(dur, r, f0=2900):
    t = tt(dur)
    f = f0 * (1 + 0.02 * np.sin(TAU * 7 * t) + 0.03 * smooth_noise(len(t), r, 2))
    e = np.clip(t / 0.25, 0, 1) * np.clip((dur - t) / 0.15, 0, 1)
    y = (np.sin(phase(f)) + 0.4 * np.sin(phase(f * 1.51))) * e * (0.6 + 0.4 * smooth_noise(len(t), r, 6))
    y += bp(r.standard_normal(len(t)), 1500, 6000, 1) * e * 0.3
    return fades(y, 0.01, 0.1)


def air_hiss(dur, r):
    t = tt(dur)
    return fades(bp(r.standard_normal(len(t)), 2500, 9000, 1) * np.exp(-t / (dur * 0.45)) * (1 - np.exp(-t / 0.02)), 0.0, 0.1)


def clunk(r, f=140, big=1.0):
    t = tt(0.6)
    y = modal(0.6, [(f, 1.0, 0.09), (f * 2.7, 0.6, 0.05), (f * 5.2, 0.3, 0.02)], r)
    y += lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.02) * 0.8
    return fades(y * big, 0.0, 0.08)


def click(r, f=2200):
    t = tt(0.08)
    return fades(modal(0.08, [(f, 1, 0.006), (f * 1.9, 0.5, 0.004)], r) + bp(r.standard_normal(len(t)), 2000, 8000) * np.exp(-t / 0.002), 0, 0.01)


def hum(dur, r, f=100):
    t = tt(dur)
    y = sum(np.sin(TAU * f * k * t) / k for k in (1, 2, 3, 5)) * 0.4
    y += bp(r.standard_normal(len(t)), 3000, 8000) * 0.05 * (0.5 + 0.5 * smooth_noise(len(t), r, 8))
    return fades(y, 0.02, 0.3)


def tyre_squeak(r, dur=0.45):
    t = tt(dur)
    f = 1100 - 300 * t / dur
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    y = (np.sin(phase(f)) * 0.6 + bp(r.standard_normal(len(t)), 800, 3500) * 0.6) * e
    return fades(y, 0.01, 0.05)


def rustle(dur, r, dens=40):
    n = ns(dur)
    x = np.zeros(n)
    for _ in range(int(dens * dur)):
        k = int(r.uniform(0, n - ns(0.03)))
        L = ns(r.uniform(0.008, 0.03))
        x[k:k + L] += bp(r.standard_normal(L), 1500, 7000) * np.hanning(L) * r.uniform(0.3, 1)
    return fades(x, 0.01, 0.05)


def crunch(r, hard=1.0):
    """one footstep on ballast: stones grinding"""
    d = 0.22
    t = tt(d)
    g = np.zeros(len(t))
    for _ in range(26):
        k = int(abs(r.normal(0.03, 0.03)) * SR)
        if k < len(t) - 200:
            g[k] += r.uniform(0.3, 1.0)
    grit = np.convolve(g, modal(0.01, [(r.uniform(2500, 4500), 1, 0.002)], r))[:len(t)]
    thud = lp(r.standard_normal(len(t)), 250) * np.exp(-t / 0.03)
    return fades((grit * 0.8 + thud * 0.8) * hard, 0, 0.03)


def muffled_thud(r):
    t = tt(0.7)
    y = lp(r.standard_normal(len(t)), 220, 2) * np.exp(-t / 0.06) * 1.4
    y += np.sin(phase(70 * (1 + 0.4 * np.exp(-t / 0.02)))) * np.exp(-t / 0.12)
    return fades(y, 0, 0.1)


def sack_thump(r):
    t = tt(0.4)
    y = lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.04) * 1.2
    y += bp(r.standard_normal(len(t)), 800, 4000) * np.exp(-t / 0.05) * 0.3
    return fades(y, 0, 0.05)


def dice_roll(r, n_hits=9):
    out = np.zeros(ns(1.0))
    tm, gap = 0.0, 0.11
    for k in range(n_hits):
        h = modal(0.06, [(r.uniform(2500, 4200), 1, 0.008), (r.uniform(5000, 7000), 0.5, 0.004)], r)
        h += lp(r.standard_normal(len(h)), 900) * np.exp(-np.arange(len(h)) / SR / 0.005) * 0.6
        G._place_mono(out, h * (1 - k / n_hits * 0.6), tm)
        tm += gap
        gap *= 0.8
    return fades(out, 0, 0.05)


def match_strike(r):
    out = np.zeros(ns(1.6))
    scr = rustle(0.16, r, 160) * 1.3
    G._place_mono(out, scr, 0.0)
    t = tt(1.4)
    flare = lp(colored(len(t), r, 0.5), 2500) * np.clip(t / 0.05, 0, 1) * np.exp(-t / 0.35)
    flare += np.where(r.uniform(size=len(t)) > 0.9994, 1.0, 0.0) * 0.4 * np.exp(-t / 0.5)
    G._place_mono(out, flare * 0.7, 0.12)
    return fades(out, 0, 0.1)


def slosh(dur, r):
    n = ns(dur)
    m = (0.5 + 0.5 * np.sin(phase(np.full(n, 2.2)))) ** 2
    return fades(bp(colored(n, r, 0.6), 250, 1800) * m, 0.05, 0.1)


def gate_clang(r):
    t = tt(3.0)
    modes = [(f, a, tau) for f, a, tau in [(92, 1.0, 1.1), (213, 0.8, 0.8), (377, 0.6, 0.6), (561, 0.45, 0.45),
                                           (842, 0.35, 0.3), (1290, 0.25, 0.2), (2050, 0.15, 0.1)]]
    y = modal(3.0, modes, r, glide=0.01)
    y += bp(r.standard_normal(len(t)), 300, 5000) * np.exp(-t / 0.01) * 1.2
    return fades(y, 0, 0.3)


def ping(r, f=2800):
    return I.vibes(f, 0.6, r, dur=0.9)


# ------------------------------------------------------------------ cue list
def cues():
    R = rng(1963)
    rr = lambda: rng(int(R.integers(1 << 30)))
    C = []

    def ev(t, name, x, naive, p=0.0, anchor=0.0):
        C.append(dict(t=t - anchor, name=name, x=x, lvl=naive + SFX_DB, kind="event", p=p))

    def bed(t, name, x, lvl):
        C.append(dict(t=t, name=name, x=x, lvl=lvl, kind="bed", p=0.0))

    # ---- beds
    a1, b1 = st_(1); bed(a1, "night 1", night_bed(b1 - a1 + 0.2, rr()), -30)
    a, b = st_(2); bed(a, "room 2", room_tone(b - a + 0.1, rr()), -36)
    a, b = st_(3); bed(a, "night 3-4", night_bed(st_(4)[1] - a + 0.2, rr()), -31)
    a, b = st_(5); bed(a, "coach rumble 5", st(train_pass(b - a + 0.25, rr(), 24, clacks=True)) , -24)
    a, b = st_(6); bed(a, "night 6-13", night_bed(st_(13)[1] - a + 0.3, rr()), -31)
    a, b = st_(14); bed(a, "farm day 14", day_bed(b - a + 0.35, rr()), -30)
    a, b = st_(15); bed(a, "room 15", room_tone(b - a + 0.1, rr()), -36)
    a, b = st_(16); bed(a, "golden 16-17", day_bed(st_(17)[1] - a + 0.3, rr()), -32)
    a, b = st_(18); bed(a, "room 18", room_tone(b - a + 0.3, rr()), -36)
    a, b = st_(19); bed(a, "yard 19", day_bed(b - a + 0.3, rr()) * 0.8, -33)
    a, b = st_(20); bed(a, "room 20", room_tone(b - a, rr()), -37)

    # ---- hook: the gang on the line (a few shuffles), dice on the board on "Verraten"
    for k in range(5):
        ev(0.4 + k * 0.6 + R.uniform(0, 0.2), "gravel shuffle", crunch(rr(), 0.5), -24, R.uniform(-0.6, 0.6))
    ev(3.85, "dice roll", dice_roll(rr()), -16, 0.2)
    ev(5.4, "flash whoosh", G.whoosh(0.5, rr(), 0.35, 400, 3000), -18)
    # ---- the train: far off (3), close past the lens (4)
    a, b = st_(3)
    tr = train_pass(b - a, rr(), 24) * np.linspace(0.3, 1.0, ns(b - a))
    ev(a, "train far", fades(tr, 0.3, 0.2), -22, -0.3)
    a, b = st_(4)
    tr = train_pass(b - a + 0.2, rr(), 24)
    ev(a, "train close", fades(tr, 0.05, 0.25), -9, 0.2)
    ev(a + 0.3, "horn far", fades(I.brass(I.m2f(56), 0.8, 0.5, rr(), "soft") + I.brass(I.m2f(60), 0.8, 0.4, rr(), "soft"), 0.05, 0.3), -22, 0.5)
    # ---- the trick
    ev(EV["glove"] - 0.05, "glove rustle", rustle(0.35, rr(), 50), -20, 0.2)
    ev(EV["battery"] - 0.02, "battery clunk", clunk(rr(), 260, 0.7), -17, 0.1)
    ev(EV["cover"] - 0.06, "glove over lamp", rustle(0.3, rr(), 70) + np.pad(clunk(rr(), 420, 0.3), (0, 0))[: ns(0.3)], -18)
    ev(EV["red"] - 0.03, "red lamp on", np.concatenate([click(rr(), 1800), hum(1.2, rr(), 100) * 0.4]), -18)
    ev(EV["tlAmber"] - 0.02, "relay amber", click(rr(), 2600), -20, 0.3)
    ev(EV["tlRed"] - 0.02, "relay red", click(rr(), 2400), -19, 0.3)
    ev(EV["carStop"] - 0.35, "car brakes", tyre_squeak(rr(), 0.42), -12, -0.2)
    # ---- train stops (9), driver (10), the blow off screen (11)
    a, b = st_(9)
    sp = np.clip((EV["trainStop"] - np.linspace(a, b, 200)) / (EV["trainStop"] - a), 0, 1) * 14
    ev(a, "train slowing", fades(train_pass(EV["trainStop"] - a + 0.4, rr(), sp), 0.05, 0.3), -14)
    ev(EV["trainStop"] - 0.9, "brake squeal", brake_squeal(0.95, rr()), -12, 0.1)
    ev(EV["trainStop"] - 0.02, "buffers clank", clunk(rr(), 95, 1.2), -9)
    ev(EV["trainStop"] + 0.1, "air hiss", air_hiss(1.6, rr()), -20, 0.3)
    a, b = st_(10)
    t = 27.17
    while t < b:
        ev(t, "ballast step", crunch(rr(), 0.8), -20, -0.6)
        t += 0.5
    ev(29.36, "blow (muffled, off screen)", muffled_thud(rr()), -19)
    # ---- the bridge (12), the chain (13)
    a, b = st_(12)
    sp = np.clip((34.4 - np.linspace(a, b, 200)) / 2.3, 0, 1) * 6
    ev(a, "loco creeping", fades(train_pass(b - a + 0.2, rr(), sp) * 0.7, 0.1, 0.2), -20, -0.2)
    ev(34.2, "air hiss 2", air_hiss(1.0, rr()), -22, -0.2)
    a, b = st_(13)
    k = 0
    tt0 = a
    while tt0 < b:
        ev(tt0 + 0.25, "sack thump", sack_thump(rr()), -19 + R.uniform(-2, 1), R.uniform(-0.6, 0.6))
        tt0 += 1 / 1.5
        k += 1
    # ---- farm (14), Monopoly (15)
    ev(42.2, "dice on board", dice_roll(rr(), 8), -17, -0.2)
    ev(EV["realMoney"] - 0.05, "notes thrown", G.whoosh(0.5, rr(), 0.12, 600, 3000) * 0.6, -17, 0.1)
    ev(EV["realMoney"] + 0.1, "notes flutter", rustle(1.3, rr(), 90), -18, 0.1)
    # ---- luckily / unluckily (16 can + match), (17 walks off whistling)
    ev(45.5, "petrol can slosh", slosh(1.0, rr()), -21, 0.2)
    ev(EV["burn"] - 0.08, "match strike", match_strike(rr()), -16, 0.1)
    a, b = st_(17)
    # whistling: a cheerful phrase (G major-ish), the accomplice walks off
    tune = [(0.0, 0.25, 79, 0.8), (0.25, 0.25, 83, 0.8), (0.5, 0.5, 86, 0.9), (1.0, 0.25, 84, 0.8), (1.25, 0.25, 83, 0.7),
            (1.5, 0.5, 79, 0.8)]
    t0w, wh = I.whistle([(a + 0.15 + d, L, m, v) for d, L, m, v in tune], rr())
    ev(t0w, "whistle", wh, -20, 0.4)
    t = a + 0.1
    while t < b:
        ev(t, "step dirt", G.stroll_step(rr(), 0.6), -27, 0.4)
        t += 0.55
    # ---- police (18): prints dusted, pings on the reveal; (19) march to the gate, clang on "dreissig"
    ev(EV["ketchup"] - 0.05, "print reveal", ping(rr(), 2637), -21, 0.2)
    ev(EV["board"] - 0.05, "print reveal 2", ping(rr(), 3136), -21, -0.2)
    a, b = st_(19)
    for i in range(8):
        t = 54.6 + 0.07 * i
        while t < b:
            ev(t, "cobble step", G.stroll_step(rr(), 0.3) * 0.6, -30, 0.2 + 0.08 * i - 0.3)
            t += 0.62 + 0.03 * (i % 3)
    ev(EV["thirty"] - 0.02, "gate clang", gate_clang(rr()), -8, -0.1)
    # ---- the card (20)
    ev(EV["card"] - 0.25, "card flip whoosh", G.whoosh(0.5, rr(), 0.25, 500, 2600) * 0.8, -20, 0.1)
    ev(EV["jail"] - 0.03, "card slap", clunk(rr(), 600, 0.4), -22)
    return C


def render(v_ref):
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros((2, N))
    for c in C:
        x = np.asarray(c["x"], float)
        x = pan(x, c["p"]) if x.ndim == 1 else x
        cur = momentary_max(x) if c["kind"] == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(v_ref + c["lvl"] - cur)
        c["measured"] = (momentary_max(x) if c["kind"] == "event" else integrated(x)) - v_ref
        place(out, x, c["t"])
        place(send, x, c["t"], 0.15 if c["kind"] == "event" else 0.0)
    out += 0.5 * convolve_st(send, make_ir(0.9, 11, hf=1.5))
    out = hp(out, 25, 2)
    out[:, ns(DUR - 0.3):] *= np.linspace(1, 0, N - ns(DUR - 0.3))[None, :] ** 2
    return out, C
