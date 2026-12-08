# Final mix of "Der große Postzugraub": voice (unchanged) + original score (ducked -3 dB under speech, each section set
# to MUSIC_TARGET LU vs the voice: the user's "+3 dB music" standard) + SFX stem (events -6 dB). Master to -15 LUFS,
# look-ahead limiter <= -1.2 dBTP, exactly 65.000 s / 48 kHz / stereo / 24-bit. Writes mix.wav, stems, cues.md.
import os, json, subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, st, dbg, read_wav, write_wav, integrated, true_peak
import music, sfx

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 65.0
N = ns(DUR)
DUCK_DB = -3.0
MUSIC_TARGET = {"hook": -9.5, "night": -11.0, "sneak": -10.5, "serious": -13.0, "chain": -9.5, "farm": -10.0,
                "luck": -10.5, "dropout": -10.5, "police": -10.5, "end": -10.0}


def speech_spans(words, merge=0.3):
    sp = []
    for w in words:
        s, e = float(w["s"]), float(w["e"])
        if sp and s - sp[-1][1] < merge:
            sp[-1][1] = max(sp[-1][1], e)
        else:
            sp.append([s, e])
    return sp


def duck_db(spans, depth=DUCK_DB, pre=0.08, post=0.12, att=0.07, rel=0.45):
    ctrl = 1000
    nc = int(DUR * ctrl) + 2
    va = np.zeros(nc)
    for s, e in spans:
        va[max(0, int((s - pre) * ctrl)): int((e + post) * ctrl)] = 1.0
    ka, kr = 1 - np.exp(-1 / (att * ctrl)), 1 - np.exp(-1 / (rel * ctrl))
    env = np.zeros(nc); e = 0.0
    for i in range(nc):
        e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth * env)

def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    """4x-oversampled peak detection, look-ahead min filter, release one-pole, centred smoothing -> gain curve"""
    c = dbg(ceil_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = g1.copy()
    idx = np.flatnonzero(g1 < 1.0)
    if len(idx):
        # one-pole release, run only over clusters of reduced samples (elsewhere the gain is 1)
        kr = 1 - np.exp(-1 / (rel * SR))
        gap = ns(rel * 8)
        brk = np.flatnonzero(np.diff(idx) > gap)
        starts = np.concatenate([[idx[0]], idx[brk + 1]])
        ends = np.concatenate([idx[brk], [idx[-1]]])
        for a, b_ in zip(starts, ends):
            e = min(n, b_ + gap)
            seg = g1[a:e]
            out = np.empty(len(seg))
            g = 1.0
            for k in range(len(seg)):
                g = min(seg[k], g + (1 - g) * kr)
                out[k] = g
            g2[a:e] = out
    g3 = ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest")
    g3 = np.minimum(g3, 1.0)
    return x * g3[None, :], g3


def main():
    words = json.load(open(os.path.join(ROOT, "voice", "words.json")))
    x, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav")); assert sr == SR
    v1 = x.mean(0); vv = np.zeros(N); vv[:min(N, len(v1))] = v1[:N]
    v = st(vv)
    v_ref = integrated(v)
    print(f"voice {v_ref:.2f} LUFS")
    m_raw = music.render()
    m_d = m_raw * dbg(duck_db(speech_spans(words)))[None, :]
    curve = np.zeros(N); t = np.arange(N) / SR; rows = []
    for name, a, b in music.SECTIONS:
        seg = slice(ns(a), ns(b))
        Lm, Lv = integrated(m_d[:, seg]), integrated(v[:, seg])
        if name == "dropout" or not np.isfinite(Lv) or not np.isfinite(Lm):
            g = rows[-1][1] if rows else 0.0
        else:
            g = Lv + MUSIC_TARGET[name] - Lm
        rows.append((name, g)); curve[(t >= a) & (t < b)] = g
    curve = ndimage.uniform_filter1d(curve, ns(0.3), mode="nearest")
    m = m_d * dbg(curve)[None, :]
    s, C = sfx.render(v_ref)
    mix = v + m + s
    gain = -15.0 - integrated(mix)
    mix = mix * dbg(gain)
    mix, gr = limiter(mix)
    out = os.path.join(HERE, "mix.wav")
    write_wav(out, mix)
    for nm, y in (("stem_voice", v), ("stem_music", m), ("stem_sfx", s)):
        write_wav(os.path.join(HERE, nm + ".wav"), y * dbg(gain))
    with open(os.path.join(HERE, "cues.md"), "w") as f:
        f.write("# Postzugraub sound cues\n\n| t (s) | cue | kind | LU vs voice |\n|---|---|---|---|\n")
        for c in sorted(C, key=lambda c: c["t"]):
            f.write(f"| {c['t']:.2f} | {c['name']} | {c['kind']} | {c['measured']:+.1f} |\n")
        f.write("\n## Music sections (gain dB)\n" + "\n".join(f"- {n}: {g:+.1f}" for n, g in rows) + "\n")
    print("master gain", round(gain, 2), "min limiter gain dB", round(20 * np.log10(gr.min()), 2))
    print("mix", round(integrated(mix), 2), "LUFS, TP", round(true_peak(mix), 2))
    print("music LU vs voice", round(integrated(m) - v_ref, 1), "sfx", round(integrated(s) - v_ref, 1))


if __name__ == "__main__":
    main()
