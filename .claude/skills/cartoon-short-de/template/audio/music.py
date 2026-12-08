# Original score for "Der große Postzugraub": a sneaky pizzicato heist cue in D minor (120 bpm, beat = 0.5 s),
# composed and synthesized here. Sections follow the picture (times = story.ts EV / shot frames):
# hook | night travel | sneak (glove, battery, red) -> stop hits on the car and the train | serious drone (the driver) |
# driving chain (timpani on 120 sacks / 2.5 tons) | playful farm + Monopoly (F major) | luckily -> dead stop on
# "Zum Pech" | tense police pulse (hit on "dreissig") | quiet ending, sting on "Gefaengnis", cadence on "Los".
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, make_ir, convolve_st, lp, hp, integrated, dbg
import instruments as I

DUR = 65.0
N = ns(DUR)
F = I.m2f
R = rng(1963)

# (name, start, end) used by the mix for level automation (LU vs voice)
SECTIONS = [("hook", 0.0, 5.5), ("night", 5.5, 14.8), ("sneak", 14.8, 26.3), ("serious", 26.3, 32.3),
            ("chain", 32.3, 39.9), ("farm", 39.9, 45.3), ("luck", 45.3, 48.1), ("dropout", 48.1, 50.0),
            ("police", 50.0, 57.9), ("end", 57.9, DUR)]

DM = [38, 45, 50, 48, 46, 45, 43, 45]          # walking bass in D minor (D A D C Bb A G A)
FMAJ = [41, 48, 45, 48, 46, 50, 48, 43]


class Band:
    def __init__(self):
        self.dry = np.zeros((2, N))
        self.send = np.zeros((2, N))

    def add(self, x, t, p=0.0, g=1.0, rev=0.25):
        x = pan(x, p) if np.asarray(x).ndim == 1 else x
        place(self.dry, x, t, g)
        place(self.send, x, t, g * rev)


def r_():
    return rng(int(R.integers(1 << 30)))


def bass_walk(b, t0, t1, line, step=0.5, vel=0.75, stacc=False):
    k = 0
    t = t0
    while t < t1 - 0.05:
        m = line[k % len(line)]
        v = vel * (1.0 if k % 2 == 0 else 0.8) * R.uniform(0.9, 1.05)
        b.add(I.pluck(F(m), v, r_(), dur=0.35 if stacc else 0.8, bright=0.35), t + R.normal(0, 0.006), -0.1, 1.0, 0.18)
        k += 1
        t += step


def brushes(b, t0, t1, vel=0.35):
    t = t0
    k = 0
    while t < t1 - 0.05:
        b.add(I.brush(vel * (1.0 if k % 2 else 0.6), r_(), swish=(k % 4 == 3)), t, 0.35, 1.0, 0.1)
        t += 0.5
        k += 1


def vib(b, t, m, vel=0.5, dur=1.6, p=0.25):
    b.add(I.vibes(F(m), vel, r_(), dur=dur), t, p, 1.0, 0.45)


def motif(b, t0, trans=0, vel=0.45, notes=((0, 74), (0.5, 77), (1, 81), (1.5, 79), (2.5, 77), (3, 76), (3.5, 74))):
    for dt, m in notes:
        vib(b, t0 + dt, m + trans, vel)


def chord_pad(b, t, dur, ms, vel=0.35):
    b.add(I.pad([F(m) for m in ms], dur, vel, r_(), att=0.8, rel=1.2, warm=700), t, 0, 1.0, 0.35)


def stab(b, t, ms, vel=0.8):
    for m in ms:
        b.add(I.pluck(F(m), vel, r_(), dur=0.5, bright=0.6), t, R.uniform(-0.4, 0.4), 1.0, 0.3)
        vib(b, t, m + 24, vel * 0.5, 1.2)


def build():
    b = Band()
    # ---------------- hook 0 - 5.5: walking bass, brushes, the motif; small figure on "Verraten" (3.82)
    bass_walk(b, 0.0, 5.4, DM)
    brushes(b, 0.25, 5.4, 0.3)
    motif(b, 0.5)
    for dt, m in ((3.8, 81), (4.05, 79), (4.3, 77), (4.55, 74)):
        vib(b, dt, m, 0.4)
    # flash at 5.5: the theme stops on one low note + a cymbal swell into the night
    b.add(I.cymbal(0.25, r_(), 2.5, 0.6), 5.45, 0.2, 1.0, 0.4)
    # ---------------- night 5.5 - 14.8: bass in halves, soft pad, the motif an octave lower
    bass_walk(b, 5.5, 14.7, [38, 45, 46, 45], step=1.0, vel=0.6)
    chord_pad(b, 5.5, 4.5, [50, 53, 57], 0.25)
    chord_pad(b, 10.0, 4.6, [46, 50, 53], 0.25)
    motif(b, 7.5, -12, 0.35)
    motif(b, 11.5, -12, 0.3, ((0, 69), (0.5, 72), (1, 74), (2, 72), (2.5, 69)))
    # ---------------- sneak 14.8 - 24.85: staccato tiptoe eighths, brushes; hits on glove / battery / red
    tip = [50, 50, 53, 50, 48, 48, 45, 46]
    bass_walk(b, 14.8, 24.8, tip, step=0.25, vel=0.5, stacc=True)
    brushes(b, 15.05, 24.8, 0.22)
    for t, m in ((17.15, 74), (18.0, 77), (19.53, 81)):
        vib(b, t, m, 0.55)
    stab(b, 21.98, [38, 50, 53, 56], 0.7)                    # "rote": diminished stab
    vib(b, 24.08, 79, 0.4); vib(b, 24.43, 82, 0.5)           # amber, red
    stab(b, 24.83, [38, 45, 50], 0.85)                        # the car stops (music stops with it)
    # ---------------- train stops 26.33: one low timpani, then a quiet serious drone (no rhythm)
    b.add(I.timpani(F(38), 0.8, r_()), 26.31, 0, 1.0, 0.4)
    chord_pad(b, 26.4, 5.2, [38, 45, 50, 53], 0.3)
    # ---------------- chain 32.3 - 39.9: driving eighths, light snare from 34.9, timpani on 37.03 / 38.38
    drive = [38, 38, 50, 38, 48, 38, 46, 45]
    bass_walk(b, 32.35, 39.85, drive, step=0.25, vel=0.62, stacc=True)
    t = 34.9
    k = 0
    while t < 39.8:
        b.add(I.snare(0.25 + 0.03 * k / 4, r_(), tune=1.1), t + 0.5, 0.2, 1.0, 0.2)
        t += 1.0
        k += 1
    chord_pad(b, 32.4, 7.3, [50, 53, 57], 0.22)
    b.add(I.timpani(F(38), 0.85, r_()), 37.01, 0, 1.0, 0.4)
    b.add(I.timpani(F(45), 0.95, r_()), 38.36, 0, 1.0, 0.4)
    b.add(I.cymbal(0.35, r_(), 2.0), 38.36, 0.3, 1.0, 0.3)
    # ---------------- farm 39.9 - 45.3: F major, bouncy, vibes tune; flourish on "echten Geld" (43.95)
    bass_walk(b, 40.0, 45.2, FMAJ, step=0.5, vel=0.65)
    brushes(b, 40.25, 45.2, 0.3)
    for dt, m in ((0.5, 72), (1.0, 76), (1.5, 77), (2.0, 81), (3.0, 79), (3.5, 77)):
        vib(b, 40.0 + dt, m, 0.42)
    for k, m in enumerate((72, 76, 79, 84, 88, 91)):
        vib(b, 43.9 + k * 0.06, m, 0.45, 1.4)
    # ---------------- luck 45.3 - 48.08: light pizz, stops dead on "Zum Pech"
    bass_walk(b, 45.34, 48.0, [41, 45, 48, 45], step=0.5, vel=0.55, stacc=True)
    vib(b, 45.34, 77, 0.4); vib(b, 46.34, 81, 0.4); vib(b, 47.08, 84, 0.35)
    # dropout 48.08 - 50.0 (the deadpan line and the whistling are on their own)
    # ---------------- police 50.0 - 57.9: tense pulse, pad, timpani + cymbal on "dreissig" (56.8)
    bass_walk(b, 50.1, 56.75, [38, 38, 38, 39], step=0.25, vel=0.45, stacc=True)
    chord_pad(b, 50.1, 6.6, [50, 53, 56], 0.24)
    for t in (51.9, 53.1):
        vib(b, t, 86, 0.35, 1.0)
    b.add(I.timpani(F(38), 1.0, r_()), 56.78, 0, 1.0, 0.45)
    b.add(I.cymbal(0.4, r_(), 2.4), 56.78, -0.2, 1.0, 0.4)
    stab(b, 56.78, [38, 50, 53, 57], 0.8)
    # ---------------- end 57.9 - 65: quiet motif, sting on "Gefaengnis" (61.45), cadence on "Los" (62.88)
    chord_pad(b, 58.0, 3.3, [46, 50, 53], 0.2)
    motif(b, 58.0, 0, 0.32, ((0, 74), (0.5, 77), (1, 81), (2.0, 79)))
    stab(b, 61.43, [37, 49, 52, 55], 0.7)
    for k, m in enumerate((81, 79, 77, 76)):
        vib(b, 62.86 + k * 0.25, m, 0.5)
    stab(b, 63.86, [38, 50, 53, 57], 0.75)
    vib(b, 63.86, 74, 0.5, 1.8)
    return b


def render():
    b = build()
    ir = make_ir(1.4, 7, pre=0.015, hf=1.4)
    out = b.dry + 0.5 * convolve_st(b.send, ir)
    out = hp(out, 30, 2)
    out[:, ns(DUR - 0.6):] *= np.linspace(1, 0, N - ns(DUR - 0.6))[None, :] ** 2
    return out
