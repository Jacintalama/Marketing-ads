"""Synthesize a motion-graphics-style music bed + UI click/pop SFX (no external
assets, zero licensing concern). Fully vectorized with numpy. 16-bit stereo WAVs.

The music is an uplifting corporate/explainer loop: warm pad + bassline +
eighth-note arpeggio pluck + soft kick & hats, with a gentle sidechain pump on
the kick. Progression: Am - F - C - G (vi-IV-I-V)."""
import numpy as np, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
os.makedirs(OUT, exist_ok=True)


def write_wav(path, stereo):
    pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---- note synthesis helpers -------------------------------------------------
def env_adsr(n, a, d, s, r, sustain=0.7):
    e = np.ones(n)
    ai, di, ri = int(a * SR), int(d * SR), int(r * SR)
    ai, di, ri = min(ai, n), min(di, n), min(ri, n)
    if ai:
        e[:ai] = np.linspace(0, 1, ai)
    if di:
        e[ai:ai + di] = np.linspace(1, sustain, di)
    e[ai + di:n - ri] = sustain
    if ri:
        e[n - ri:] = np.linspace(sustain, 0, ri)
    return e


def add(buf, start, sig):
    end = min(len(buf), start + len(sig))
    if start < len(buf) and end > start:
        buf[start:end] += sig[: end - start]


def pluck(freq, dur):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    e = np.exp(-t * 6.0)
    sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * 2 * freq * t) + 0.2 * np.sin(2 * np.pi * 3 * freq * t))
    return 0.5 * sig * e


def pad_note(freq, dur):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    detune = 1 + 0.0012 * np.sin(2 * np.pi * 0.2 * t)
    sig = np.sin(2 * np.pi * freq * detune * t) + 0.5 * np.sin(2 * np.pi * 2 * freq * t)
    return 0.5 * sig * env_adsr(n, 0.05, 0.1, 0.0, 0.15, sustain=0.85)


def bass_note(freq, dur):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 2 * freq * t)
    return 0.9 * sig * env_adsr(n, 0.005, 0.08, 0.0, 0.06, sustain=0.8)


def kick(dur=0.32):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 115 * np.exp(-t * 24) + 45
    sig = np.sin(2 * np.pi * f * t)
    return 0.9 * sig * np.exp(-t * 9.0)


def hat(dur=0.05):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(n)
    return 0.16 * noise * np.exp(-t * 90.0)


def clap(dur=0.13):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(n)
    # two quick bursts for a hand-clap texture
    env = np.exp(-t * 26.0) + 0.6 * np.exp(-np.maximum(0, t - 0.012) * 40.0)
    return 0.34 * noise * env


# ---- arrangement ------------------------------------------------------------
def music(seconds=185.0):
    bpm = 110.0
    beat = 60.0 / bpm
    bar = beat * 4
    n = int(seconds * SR)
    pad_buf = np.zeros(n)
    arp_buf = np.zeros(n)
    bass_buf = np.zeros(n)
    drum_buf = np.zeros(n)

    # chord tones (Hz). vi - IV - I - V in C
    CH = [
        {"pad": [220.0, 261.63, 329.63], "bass": 55.0, "arp": [440.0, 523.25, 659.25, 523.25]},   # Am
        {"pad": [174.61, 220.0, 261.63], "bass": 43.65, "arp": [349.23, 440.0, 523.25, 440.0]},     # F
        {"pad": [261.63, 329.63, 392.0], "bass": 65.41, "arp": [523.25, 659.25, 784.0, 659.25]},     # C
        {"pad": [196.0, 246.94, 392.0], "bass": 49.0, "arp": [392.0, 493.88, 587.33, 493.88]},       # G
    ]
    num_bars = int(seconds / bar) + 1
    for b in range(num_bars):
        ch = CH[b % 4]
        bar_start = int(b * bar * SR)
        # pad: sustained chord for the whole bar
        for f in ch["pad"]:
            add(pad_buf, bar_start, pad_note(f, bar))
        # bass: root on beats 1 and 3 (half-time groove)
        for beat_i in (0, 2):
            add(bass_buf, bar_start + int(beat_i * beat * SR), bass_note(ch["bass"], beat * 1.5))
        # arp: 8 eighth notes cycling chord tones
        for i in range(8):
            f = ch["arp"][i % len(ch["arp"])] * (1 if i < 4 else 1)
            add(arp_buf, bar_start + int(i * 0.5 * beat * SR), pluck(f, 0.5 * beat))
        # punchy beat: four-on-the-floor kick, backbeat claps, driving 8th-note hats
        for beat_i in range(4):
            add(drum_buf, bar_start + int(beat_i * beat * SR), kick())
        for beat_i in (1, 3):
            add(drum_buf, bar_start + int(beat_i * beat * SR), clap())
        for i in range(8):
            add(drum_buf, bar_start + int(i * 0.5 * beat * SR), hat(0.045 if i % 2 else 0.035))

    # sidechain pump: duck melodic layers right after each kick (beats 1 & 3)
    pump = np.ones(n)
    for b in range(num_bars):
        for beat_i in range(4):
            s = int((b * bar + beat_i * beat) * SR)
            dlen = int(0.26 * SR)
            e = min(n, s + dlen)
            if s < n and e > s:
                pump[s:e] = np.minimum(pump[s:e], np.linspace(0.5, 1.0, e - s))

    melodic = (pad_buf * 0.42 + arp_buf * 0.78 + bass_buf * 0.72) * pump
    mix = melodic + drum_buf * 0.9

    # intro build: drums/arp fade in over first 4 bars; master fade in/out
    build = np.clip(np.linspace(0, 1, int(bar * 4 * SR)), 0, 1)
    full_build = np.ones(n)
    full_build[: len(build)] = 0.4 + 0.6 * build
    mix *= full_build

    fade = int(SR * 3)
    env = np.ones(n)
    env[:fade] = np.linspace(0, 1, fade)
    env[-fade:] = np.linspace(1, 0, fade)
    mix *= env

    # normalize to ~0.85 peak
    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.85

    # subtle stereo width (Haas) — keep low end centered
    right = np.roll(mix, 220)
    return np.stack([mix, right], axis=1)


def blip(freq=680.0, ms=55.0, glide=1.0):
    n = int(SR * ms / 1000.0)
    t = np.linspace(0, ms / 1000.0, n, endpoint=False)
    e = np.exp(-t * 42.0)
    f = np.linspace(freq, freq * glide, n)
    mono = 0.45 * np.sin(2 * np.pi * f * t) * e
    return np.stack([mono, mono], axis=1)


def whoosh(dur=0.42):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(11)
    # brown-ish noise (cumsum of white) reads as an airy "whoosh"
    brown = np.cumsum(rng.standard_normal(n))
    brown = brown - np.mean(brown)
    brown /= (np.max(np.abs(brown)) or 1.0)
    # bell envelope: quick swell, smooth fall
    peak = int(n * 0.28)
    env = np.empty(n)
    env[:peak] = np.linspace(0, 1, peak) ** 1.5
    env[peak:] = np.exp(-np.linspace(0, 1, n - peak) * 4.0)
    mono = 0.5 * brown * env
    # gentle L->R pan sweep for movement
    pan = np.linspace(0, 1, n)
    left = mono * (1 - pan * 0.6)
    right = mono * (0.4 + pan * 0.6)
    return np.stack([left, right], axis=1)


write_wav(os.path.join(OUT, "music-bed.wav"), music(185.0))
write_wav(os.path.join(OUT, "sfx-click.wav"), blip(680.0, 55.0, 1.0))
write_wav(os.path.join(OUT, "sfx-pop.wav"), blip(520.0, 95.0, 1.7))
write_wav(os.path.join(OUT, "sfx-whoosh.wav"), whoosh(0.42))
print("audio assets written to", os.path.normpath(OUT))
