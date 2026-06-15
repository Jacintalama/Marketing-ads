# AIUI Marketing Video — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a 3-minute (≈180s) narrated sales marketing video for the AIUI Discord bot in Remotion, rendered to `out/AIUI-marketing.mp4`.

**Architecture:** A Remotion (React/TS) project. Voiceover is AI-generated per-scene via edge-tts; a Node script measures each clip with Mediabunny and writes a `voiceover.json` manifest. A small timing module turns those durations into per-scene frame lengths. Scenes are laid out with `<Series>` (no overlap, so audio stays sample-accurate), each scene mounting its own `<Audio>` VO clip. A self-synthesized ambient WAV loops underneath at low volume; synthesized click SFX punctuate interactions. The Discord UI is recreated as reusable animated React components (no CSS animations — all motion via `useCurrentFrame`/`interpolate`).

**Tech Stack:** Remotion, React, TypeScript, `@remotion/media`, `@remotion/google-fonts`, `mediabunny`, Python (`edge-tts`, `numpy`) for asset generation.

**Verification note (medium-specific):** This is a motion-graphics project, so per-task verification is a **still-frame render** (`npx remotion still ...`) and/or Studio preview rather than unit tests. The two pure-logic modules (timing math, manifest shape) DO get real unit tests via Node's built-in `node:test`.

---

## File structure

```
Marketing Ads/
├── package.json                      # Remotion project (scaffolded)
├── remotion.config.ts
├── tsconfig.json
├── public/
│   ├── audio/vo-*.mp3                 # generated voiceover clips (8)
│   ├── audio/music-bed.wav           # generated ambient bed
│   ├── audio/sfx-click.wav           # generated click
│   ├── audio/sfx-pop.wav             # generated pop
│   ├── voiceover.json                # generated manifest {id,file,seconds,text}
│   └── shots/*.png                   # copied real screenshots (proof flashes)
├── scripts/
│   ├── script.mjs                    # LOCKED narration text per scene (data)
│   ├── generate-voiceover.mjs        # edge-tts + Mediabunny → mp3s + voiceover.json
│   └── generate-audio-assets.py      # numpy → music bed + SFX wavs
├── src/
│   ├── Root.tsx                      # <Composition> + calculateMetadata
│   ├── MarketingVideo.tsx            # top-level: <Series> of scenes + music + Captions
│   ├── theme.ts                      # Discord color tokens + spacing
│   ├── fonts.ts                      # google-fonts loaders (Inter, Roboto Mono)
│   ├── timing.ts                     # manifest → scene frame layout (pure, tested)
│   ├── timing.test.ts                # node:test unit tests
│   ├── voiceover.ts                  # typed import of public/voiceover.json + helpers
│   ├── components/
│   │   ├── DiscordFrame.tsx          # window chrome (rail+sidebar+header+chat+composer)
│   │   ├── ChannelSidebar.tsx
│   │   ├── BotCard.tsx               # colored left-border embed card
│   │   ├── ActionButton.tsx          # discord button w/ press state
│   │   ├── Cursor.tsx                # animated pointer + click pulse
│   │   ├── TypeWriter.tsx            # typed text reveal
│   │   ├── Modal.tsx                 # discord popup
│   │   ├── BrandMark.tsx             # AIUI logo lockup
│   │   ├── BrandIntro.tsx
│   │   └── BrandOutro.tsx
│   └── scenes/
│       ├── SceneHook.tsx
│       ├── SceneSetup.tsx
│       ├── SceneLink.tsx
│       ├── SceneAppBuilder.tsx
│       ├── SceneScheduler.tsx
│       ├── SceneRecruiting.tsx
│       ├── SceneTrust.tsx
│       └── SceneClose.tsx
└── out/AIUI-marketing.mp4            # final render
```

---

## Locked narration script (8 scenes)

Stored in `scripts/script.mjs`. Each scene id maps to one VO clip.

1. **hook:** "What if anyone on your team could build a web app, automate their busywork, and reach out to top engineers — without writing a single line of code, and without ever leaving Discord?"
2. **setup:** "Meet AIUI. One bot, living right inside the chat your team already uses. Every powerful thing it does is just a button away — in Discord, and in Slack."
3. **link:** "Getting started takes one tap. Link your work email, an admin gives the thumbs up, and from that moment on, everything you create — every app, every schedule, every contact — is truly yours."
4. **appbuilder:** "Let's build something. In the app-builder channel, hit Build an app, and AIUI opens a private space just for you. Pick a template, then describe what you want in plain English — say, a portfolio site for Maya, a UX designer. That's it. Behind the scenes, an AI agent designs, writes, and assembles the whole thing. A few minutes later: build ready. Preview it, and when you're happy, hit Publish. Your app is live on the internet — no code, no deploys, no waiting on engineering. Want changes? Just ask, and it rebuilds."
5. **scheduler:** "Now let's put your busywork on autopilot. Open the scheduler, choose Repeating, and describe the job in everyday language — every weekday at 9 a.m., summarize my unread emails. No cron syntax, no setup screens. AIUI confirms the plan, and from then on it runs on its own, dropping the results straight into your private thread. One-time tasks work the same way — pick a day, pick a time, done."
6. **recruiting:** "Hiring? AIUI does the legwork. Click Find Engineers, describe the role, and it searches GitHub for real candidates, finds the ones you can actually reach, and drafts a personal email for each. But nothing sends without you. Review the list, edit any message, choose exactly who to contact — and only then hit Send. Emails go out, everyone's logged to a shared Google Sheet, and duplicates are skipped automatically. You stay in full control."
7. **trust:** "And it's built to be trusted. Every click is cryptographically signed, and the AI runs in a locked-down, sandboxed environment that can only reach what it's allowed to. Your accounts connect securely, and your data stays your data."
8. **close:** "AIUI — your team's AI, right where your team already works. Build, automate, and grow, all from a single chat. Get started today at ai-ui dot coolestdomain dot win."

---

## Task 0: Scaffold the Remotion project

**Files:** creates `package.json`, `src/`, `remotion.config.ts`, etc. in the project root.

- [ ] **Step 1:** Scaffold into a temp subfolder (the cwd already has `docs/` and `pics/`, so scaffold then move files up to avoid create-video refusing a non-empty dir).

Run:
```bash
cd "C:/Users/alama/Desktop/Lukas Work/Marketing Ads"
npx create-video@latest --yes --blank --no-tailwind _remotion_scaffold
```
Expected: a `_remotion_scaffold/` folder containing a Remotion blank TS project.

- [ ] **Step 2:** Move the scaffold contents into the project root (keep existing `docs/`, `pics/`, `recruiting.png`).

Run (PowerShell):
```powershell
$src="C:/Users/alama/Desktop/Lukas Work/Marketing Ads/_remotion_scaffold"
Get-ChildItem -Force $src | ForEach-Object { Move-Item -Force $_.FullName "C:/Users/alama/Desktop/Lukas Work/Marketing Ads/" }
Remove-Item $src -Recurse -Force
```
Expected: `package.json`, `src/Root.tsx`, `src/index.ts` now at project root.

- [ ] **Step 3:** Install dependencies.
```bash
npm install
```
Expected: `node_modules/` populated, exit 0.

- [ ] **Step 4:** Verify Studio boots (smoke test), then stop it.
```bash
npx remotion versions
```
Expected: prints aligned Remotion package versions.

---

## Task 1: Add Remotion packages + mediabunny

- [ ] **Step 1:** Add media, fonts, and mediabunny.
```bash
npx remotion add @remotion/media
npx remotion add @remotion/google-fonts
npm install mediabunny
```
Expected: all three present in `package.json` dependencies.

---

## Task 2: Lock the narration data

**Files:** Create `scripts/script.mjs`

- [ ] **Step 1:** Write the script data module (exact text from the "Locked narration script" section).
```js
// scripts/script.mjs
export const VOICE = "en-US-GuyNeural";
export const PADDING_SECONDS = 0.5; // tail silence appended to each scene
export const SCENES = [
  { id: "hook",       text: "What if anyone on your team could build a web app, automate their busywork, and reach out to top engineers — without writing a single line of code, and without ever leaving Discord?" },
  { id: "setup",      text: "Meet AIUI. One bot, living right inside the chat your team already uses. Every powerful thing it does is just a button away — in Discord, and in Slack." },
  { id: "link",       text: "Getting started takes one tap. Link your work email, an admin gives the thumbs up, and from that moment on, everything you create — every app, every schedule, every contact — is truly yours." },
  { id: "appbuilder", text: "Let's build something. In the app-builder channel, hit Build an app, and AIUI opens a private space just for you. Pick a template, then describe what you want in plain English — say, a portfolio site for Maya, a UX designer. That's it. Behind the scenes, an AI agent designs, writes, and assembles the whole thing. A few minutes later: build ready. Preview it, and when you're happy, hit Publish. Your app is live on the internet — no code, no deploys, no waiting on engineering. Want changes? Just ask, and it rebuilds." },
  { id: "scheduler",  text: "Now let's put your busywork on autopilot. Open the scheduler, choose Repeating, and describe the job in everyday language — every weekday at 9 a.m., summarize my unread emails. No cron syntax, no setup screens. AIUI confirms the plan, and from then on it runs on its own, dropping the results straight into your private thread. One-time tasks work the same way — pick a day, pick a time, done." },
  { id: "recruiting", text: "Hiring? AIUI does the legwork. Click Find Engineers, describe the role, and it searches GitHub for real candidates, finds the ones you can actually reach, and drafts a personal email for each. But nothing sends without you. Review the list, edit any message, choose exactly who to contact — and only then hit Send. Emails go out, everyone's logged to a shared Google Sheet, and duplicates are skipped automatically. You stay in full control." },
  { id: "trust",      text: "And it's built to be trusted. Every click is cryptographically signed, and the AI runs in a locked-down, sandboxed environment that can only reach what it's allowed to. Your accounts connect securely, and your data stays your data." },
  { id: "close",      text: "AIUI — your team's AI, right where your team already works. Build, automate, and grow, all from a single chat. Get started today at ai-ui dot coolestdomain dot win." },
];
```

---

## Task 3: Generate voiceover + manifest

**Files:** Create `scripts/generate-voiceover.mjs`. Produces `public/audio/vo-<id>.mp3` and `public/voiceover.json`.

- [ ] **Step 1:** Write the generator. It shells out to `py -m edge_tts` per scene, then measures each MP3 with Mediabunny.
```js
// scripts/generate-voiceover.mjs
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, writeFile } from "node:fs/promises";
import { Input, ALL_FORMATS, FileSource } from "mediabunny";
import { openSync, readSync, closeSync, fstatSync } from "node:fs";
import { SCENES, VOICE } from "./script.mjs";

const exec = promisify(execFile);
const OUT_DIR = new URL("../public/audio/", import.meta.url);
const MANIFEST = new URL("../public/voiceover.json", import.meta.url);

// Minimal File-like wrapper for Mediabunny FileSource in Node
function nodeFile(path) {
  const fd = openSync(path, "r");
  const size = fstatSync(fd).size;
  return {
    size,
    async slice(start, end) {
      const len = end - start;
      const buf = Buffer.alloc(len);
      readSync(fd, buf, 0, len, start);
      return new Blob([buf]);
    },
    _close: () => closeSync(fd),
  };
}

async function durationOf(path) {
  const f = nodeFile(path);
  try {
    const input = new Input({ formats: ALL_FORMATS, source: new FileSource(f) });
    return await input.computeDuration();
  } finally {
    f._close();
  }
}

await mkdir(OUT_DIR, { recursive: true });
const manifest = [];
for (const s of SCENES) {
  const file = `audio/vo-${s.id}.mp3`;
  const abs = new URL(`../public/${file}`, import.meta.url);
  console.log(`Generating VO: ${s.id}`);
  await exec("py", ["-m", "edge_tts", "--voice", VOICE, "--text", s.text, "--write-media", abs.pathname.replace(/^\//, "")]);
  const seconds = await durationOf(abs.pathname.replace(/^\//, ""));
  manifest.push({ id: s.id, file, seconds, text: s.text });
  console.log(`  -> ${seconds.toFixed(2)}s`);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
console.log("Wrote", MANIFEST.pathname, "total:", manifest.reduce((a, b) => a + b.seconds, 0).toFixed(1), "s");
```

> NOTE for executor: Mediabunny's `FileSource` File-shape may differ across versions. If the `nodeFile` shim fails, fall back to measuring durations by reading the MP3 with edge-tts's `--write-subtitles` (last cue end time) OR install `music-metadata` (`npm i music-metadata`) and use `parseFile(path)` → `format.duration`. Pick whichever measures cleanly; the manifest just needs accurate `seconds`.

- [ ] **Step 2:** Run it.
```bash
node scripts/generate-voiceover.mjs
```
Expected: 8 MP3s in `public/audio/`, `public/voiceover.json` written, total ≈ 165–180s.

- [ ] **Step 3:** Sanity-check the manifest.
```bash
node -e "const m=require('./public/voiceover.json'); console.log(m.map(x=>x.id+': '+x.seconds.toFixed(1)).join('\n')); console.log('TOTAL', m.reduce((a,b)=>a+b.seconds,0).toFixed(1))"
```
Expected: each scene has a positive duration; total in the ~165–180s range.

---

## Task 4: Generate music bed + SFX

**Files:** Create `scripts/generate-audio-assets.py`. Produces `public/audio/music-bed.wav`, `sfx-click.wav`, `sfx-pop.wav`.

- [ ] **Step 1:** Ensure numpy.
```bash
pip install numpy --quiet
```

- [ ] **Step 2:** Write the synthesizer (soft evolving Dmaj9-ish pad + two short UI blips).
```python
# scripts/generate-audio-assets.py
import numpy as np, wave, struct, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
os.makedirs(OUT, exist_ok=True)

def write_wav(path, stereo):  # stereo: float32 [-1,1], shape (n,2)
    data = np.clip(stereo, -1, 1)
    pcm = (data * 32767).astype(np.int16)
    with wave.open(path, "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

def pad(seconds=185):
    n = int(SR*seconds); t = np.linspace(0, seconds, n, endpoint=False)
    # gentle chord (D2,A2,F#3,C#4,E4) low and warm
    freqs = [73.42, 110.0, 185.0, 277.18, 329.63]
    sig = np.zeros(n)
    for i, f in enumerate(freqs):
        detune = 1 + 0.0015*np.sin(2*np.pi*0.05*t + i)   # slow chorus
        vibr = np.sin(2*np.pi*f*detune*t)
        amp = 0.18*(0.6 + 0.4*np.sin(2*np.pi*(0.03+0.01*i)*t + i))  # slow swell
        sig += amp*vibr
    sig /= len(freqs)
    # soft lowpass (1-pole)
    a = 0.02
    lp = np.zeros(n); acc = 0.0
    # vectorized 1-pole via lfilter-ish cumulative (cheap approx)
    for k in range(1, n):  # ok at 185s; runs in a few seconds
        acc += a*(sig[k]-acc); lp[k] = acc
    # global fade in/out
    fade = int(SR*3)
    env = np.ones(n); env[:fade] = np.linspace(0,1,fade); env[-fade:] = np.linspace(1,0,fade)
    mono = lp*env*0.9
    stereo = np.stack([mono, np.roll(mono, 400)], axis=1)  # tiny width
    return stereo

def blip(freq=880, ms=70, kind="click"):
    n = int(SR*ms/1000); t = np.linspace(0, ms/1000, n, endpoint=False)
    env = np.exp(-t*45)
    tone = np.sin(2*np.pi*freq*t)
    if kind == "pop":
        tone = np.sin(2*np.pi*np.linspace(freq, freq*1.6, n)*t)
    mono = 0.5*tone*env
    return np.stack([mono, mono], axis=1)

write_wav(os.path.join(OUT, "music-bed.wav"), pad(185))
write_wav(os.path.join(OUT, "sfx-click.wav"), blip(660, 60, "click"))
write_wav(os.path.join(OUT, "sfx-pop.wav"), blip(520, 90, "pop"))
print("audio assets written")
```

- [ ] **Step 3:** Run and verify files exist.
```bash
python scripts/generate-audio-assets.py && ls -la public/audio/
```
Expected: `music-bed.wav` (~30MB), `sfx-click.wav`, `sfx-pop.wav` present.

---

## Task 5: Timing module (pure logic + unit test)

**Files:** Create `src/timing.ts`, `src/timing.test.ts`

- [ ] **Step 1:** Write the failing test.
```ts
// src/timing.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLayout } from "./timing";

test("buildLayout offsets scenes back-to-back with padding", () => {
  const manifest = [
    { id: "a", file: "x", seconds: 2, text: "" },
    { id: "b", file: "y", seconds: 3, text: "" },
  ];
  const layout = buildLayout(manifest, { fps: 30, paddingSeconds: 0.5 });
  assert.equal(layout.scenes[0].from, 0);
  assert.equal(layout.scenes[0].durationInFrames, Math.round((2 + 0.5) * 30)); // 75
  assert.equal(layout.scenes[1].from, 75);
  assert.equal(layout.scenes[1].durationInFrames, Math.round((3 + 0.5) * 30)); // 105
  assert.equal(layout.totalFrames, 180);
});
```

- [ ] **Step 2:** Run → expect FAIL (module not found).
```bash
node --import tsx --test src/timing.test.ts
```
(If `tsx` missing: `npm i -D tsx`.) Expected: FAIL.

- [ ] **Step 3:** Implement.
```ts
// src/timing.ts
export type VoEntry = { id: string; file: string; seconds: number; text: string };
export type SceneLayout = { id: string; file: string; from: number; durationInFrames: number; text: string };
export type Layout = { scenes: SceneLayout[]; totalFrames: number };

export function buildLayout(
  manifest: VoEntry[],
  opts: { fps: number; paddingSeconds: number }
): Layout {
  let cursor = 0;
  const scenes = manifest.map((e) => {
    const durationInFrames = Math.round((e.seconds + opts.paddingSeconds) * opts.fps);
    const s: SceneLayout = { id: e.id, file: e.file, from: cursor, durationInFrames, text: e.text };
    cursor += durationInFrames;
    return s;
  });
  return { scenes, totalFrames: cursor };
}
```

- [ ] **Step 4:** Run → expect PASS.
```bash
node --import tsx --test src/timing.test.ts
```
Expected: PASS (1 test).

---

## Task 6: Theme tokens + fonts

**Files:** Create `src/theme.ts`, `src/fonts.ts`

- [ ] **Step 1:** Theme tokens.
```ts
// src/theme.ts
export const C = {
  rail: "#1e1f22",
  sidebar: "#2b2d31",
  chat: "#313338",
  input: "#383a40",
  card: "#2b2d31",
  hover: "#35373c",
  textHi: "#f2f3f5",
  text: "#dbdee1",
  muted: "#949ba4",
  hash: "#80848e",
  blurple: "#5865f2",
  green: "#248046",
  greenHover: "#1a6334",
  red: "#da373c",
  divider: "#26282c",
  accentA: "#5865f2",
  accentB: "#00c2a8",
};
export const FONT_SIZES = { h1: 92, h2: 60, body: 30, ui: 16, small: 13, code: 15 };
```

- [ ] **Step 2:** Fonts.
```ts
// src/fonts.ts
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";
export const { fontFamily: UI_FONT } = loadInter("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });
export const { fontFamily: MONO_FONT } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });
```

- [ ] **Step 3:** Verify import compiles (no run needed; checked at first still render).

---

## Task 7: Discord primitive components

**Files:** Create `src/components/{DiscordFrame,ChannelSidebar,BotCard,ActionButton,Cursor,TypeWriter,Modal}.tsx`

> All motion uses `useCurrentFrame()` + `interpolate()` (frame is scene-relative inside a `<Series.Sequence>`). NO CSS animations/transitions. The frame is a fixed 1920×1080 mock centered with a subtle drop shadow.

- [ ] **Step 1:** `ActionButton.tsx`
```tsx
import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";

export const ActionButton: React.FC<{
  label: string; color?: string; pressAt?: number; emoji?: string;
}> = ({ label, color = C.green, pressAt, emoji }) => {
  const frame = useCurrentFrame();
  const press = pressAt == null ? 0 : interpolate(frame, [pressAt, pressAt + 4, pressAt + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.ease });
  const scale = 1 - 0.06 * press;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: color, color: "#fff", fontFamily: UI_FONT, fontSize: FONT_SIZES.ui, fontWeight: 500, padding: "10px 16px", borderRadius: 8, transform: `scale(${scale})`, boxShadow: press ? "0 0 0 4px rgba(88,101,242,0.3)" : "none" }}>
      {emoji && <span>{emoji}</span>}{label}
    </div>
  );
};
```

- [ ] **Step 2:** `BotCard.tsx` (the colored left-border embed)
```tsx
import React from "react";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT, MONO_FONT } from "../fonts";

export const BotCard: React.FC<{ title: string; lines: string[]; footer?: string; accent?: string; }> = ({ title, lines, footer, accent = C.accentB }) => (
  <div style={{ background: "#2b2d31", borderLeft: `4px solid ${accent}`, borderRadius: 6, padding: "16px 18px", maxWidth: 560, fontFamily: UI_FONT }}>
    <div style={{ color: C.textHi, fontWeight: 700, fontSize: FONT_SIZES.ui + 4, marginBottom: 10 }}>{title}</div>
    <div style={{ background: "#1e1f22", borderRadius: 6, padding: "12px 14px", fontFamily: MONO_FONT, fontSize: FONT_SIZES.code, color: "#b5bac1", lineHeight: 1.7 }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
    {footer && <div style={{ color: C.muted, fontSize: FONT_SIZES.small, marginTop: 10 }}>{footer}</div>}
  </div>
);
```

- [ ] **Step 3:** `ChannelSidebar.tsx`
```tsx
import React from "react";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";

const channels = ["app-builder", "cron-job", "recruiting", "general"];
export const ChannelSidebar: React.FC<{ active: string }> = ({ active }) => (
  <div style={{ width: 240, background: C.sidebar, padding: "12px 8px", fontFamily: UI_FONT }}>
    <div style={{ color: C.textHi, fontWeight: 700, fontSize: 16, padding: "8px 10px", borderBottom: `1px solid ${C.divider}`, marginBottom: 10 }}>aiui's server</div>
    {channels.map((ch) => (
      <div key={ch} style={{ display: "flex", alignItems: "center", gap: 6, color: ch === active ? C.textHi : C.hash, background: ch === active ? C.hover : "transparent", borderRadius: 4, padding: "7px 10px", fontSize: FONT_SIZES.ui, fontWeight: ch === active ? 600 : 400 }}>
        <span style={{ opacity: 0.6 }}>#</span>{ch}
      </div>
    ))}
  </div>
);
```

- [ ] **Step 4:** `Cursor.tsx` — animated pointer that moves along a path and pulses on click.
```tsx
import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

export const Cursor: React.FC<{
  from: [number, number]; to: [number, number]; moveStart: number; moveEnd: number; clickAt?: number;
}> = ({ from, to, moveStart, moveEnd, clickAt }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [moveStart, moveEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const x = interpolate(t, [0, 1], [from[0], to[0]]);
  const y = interpolate(t, [0, 1], [from[1], to[1]]);
  const pulse = clickAt == null ? 0 : interpolate(frame, [clickAt, clickAt + 6, clickAt + 14], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 50 }}>
      <div style={{ position: "absolute", width: 60, height: 60, left: -30, top: -30, borderRadius: 30, border: "3px solid rgba(255,255,255,0.8)", transform: `scale(${0.4 + pulse})`, opacity: pulse }} />
      <svg width="28" height="28" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.5))" }}>
        <path d="M4 2 L4 18 L8 14 L11 21 L14 20 L11 13 L17 13 Z" fill="#fff" stroke="#000" strokeWidth="1" />
      </svg>
    </div>
  );
};
```

- [ ] **Step 5:** `TypeWriter.tsx`
```tsx
import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

export const TypeWriter: React.FC<{ text: string; start: number; cps?: number; style?: React.CSSProperties; }> = ({ text, start, cps = 28, style }) => {
  const frame = useCurrentFrame();
  const { fps } = (require("remotion") as typeof import("remotion")).useVideoConfig();
  const chars = Math.floor(interpolate(frame, [start, start + (text.length / cps) * fps], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const showCaret = frame > start && Math.floor(frame / 8) % 2 === 0;
  return <span style={style}>{text.slice(0, chars)}{showCaret ? "▌" : ""}</span>;
};
```
> NOTE: prefer a top-level `import { useVideoConfig } from "remotion"` instead of `require`; the executor should use the clean import.

- [ ] **Step 6:** `Modal.tsx`
```tsx
import React from "react";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";
import { TypeWriter } from "./TypeWriter";

export const Modal: React.FC<{ title: string; label: string; value: string; typeStart: number; submitLabel?: string; }> = ({ title, label, value, typeStart, submitLabel = "Submit" }) => (
  <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UI_FONT }}>
    <div style={{ width: 560, background: "#313338", borderRadius: 8, padding: 24, boxShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ color: C.textHi, fontWeight: 700, fontSize: 22, marginBottom: 18 }}>{title}</div>
      <div style={{ color: C.muted, fontSize: FONT_SIZES.small, textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>{label}</div>
      <div style={{ background: "#1e1f22", border: `1px solid ${C.divider}`, borderRadius: 4, padding: "12px 14px", color: C.text, fontSize: FONT_SIZES.ui, minHeight: 70 }}>
        <TypeWriter text={value} start={typeStart} />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <div style={{ background: C.blurple, color: "#fff", padding: "10px 18px", borderRadius: 4, fontSize: FONT_SIZES.ui, fontWeight: 500 }}>{submitLabel}</div>
      </div>
    </div>
  </div>
);
```

- [ ] **Step 7:** `DiscordFrame.tsx` — composes rail + sidebar + header + children (chat) + composer.
```tsx
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";
import { ChannelSidebar } from "./ChannelSidebar";

export const DiscordFrame: React.FC<{ channel: string; topic?: string; children: React.ReactNode; }> = ({ channel, topic, children }) => (
  <AbsoluteFill style={{ background: "#202225", alignItems: "center", justifyContent: "center", fontFamily: UI_FONT }}>
    <div style={{ width: 1680, height: 920, display: "flex", borderRadius: 12, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
      <div style={{ width: 72, background: C.rail }} />
      <ChannelSidebar active={channel} />
      <div style={{ flex: 1, background: C.chat, display: "flex", flexDirection: "column" }}>
        <div style={{ height: 56, borderBottom: `1px solid ${C.divider}`, display: "flex", alignItems: "center", gap: 8, padding: "0 18px", color: C.textHi, fontWeight: 700 }}>
          <span style={{ color: C.hash, fontSize: 22 }}>#</span>{channel}
          {topic && <span style={{ color: C.muted, fontWeight: 400, fontSize: FONT_SIZES.small, marginLeft: 12 }}>{topic}</span>}
        </div>
        <div style={{ flex: 1, padding: 24, position: "relative" }}>{children}</div>
        <div style={{ margin: 18, height: 46, background: C.input, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 16px", color: C.hash }}>Message #{channel}</div>
      </div>
    </div>
  </AbsoluteFill>
);
```

- [ ] **Step 8:** Add a temporary `Composition` in `Root.tsx` for a primitives smoke test, render a still.
```bash
npx remotion still MarketingVideo --frame=0 --scale=0.5 --output=out/_smoke.png
```
Expected: PNG renders without errors (visual sanity check of the frame chrome). Remove temp composition after.

---

## Task 8: Brand intro/outro + BrandMark

**Files:** Create `src/components/{BrandMark,BrandIntro,BrandOutro}.tsx`

- [ ] **Step 1:** `BrandMark.tsx` — "AIUI" wordmark with gradient.
```tsx
import React from "react";
import { C } from "../theme";
import { UI_FONT } from "../fonts";
export const BrandMark: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <div style={{ fontFamily: UI_FONT, fontWeight: 700, fontSize: size, letterSpacing: -2, background: `linear-gradient(90deg, ${C.accentA}, ${C.accentB})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>AIUI</div>
);
```

- [ ] **Step 2:** `BrandIntro.tsx` — used inside SceneHook's end / SceneSetup start; logo scales/fades in via `interpolate` + spring.
```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from "remotion";
import { BrandMark } from "./BrandMark";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";
export const BrandIntro: React.FC<{ tagline: string }> = ({ tagline }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  const o = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0e0f12", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 24 }}>
      <div style={{ transform: `scale(${0.8 + s * 0.2})`, opacity: o }}><BrandMark /></div>
      <div style={{ fontFamily: UI_FONT, color: C.muted, fontSize: FONT_SIZES.body, opacity: interpolate(frame, [15, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{tagline}</div>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 3:** `BrandOutro.tsx` — logo + tagline + URL pill.
```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { BrandMark } from "./BrandMark";
import { C, FONT_SIZES } from "../theme";
import { UI_FONT } from "../fonts";
export const BrandOutro: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ background: "#0e0f12", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 28 }}>
      <div style={{ transform: `scale(${0.85 + s * 0.15})` }}><BrandMark size={140} /></div>
      <div style={{ fontFamily: UI_FONT, color: C.text, fontSize: FONT_SIZES.h2 - 10, fontWeight: 500, textAlign: "center", maxWidth: 1000 }}>Your team's AI, right where your team already works.</div>
      <div style={{ fontFamily: UI_FONT, color: "#fff", fontSize: FONT_SIZES.body, fontWeight: 600, background: `linear-gradient(90deg, ${C.accentA}, ${C.accentB})`, padding: "12px 28px", borderRadius: 999, opacity: interpolate(frame, [20, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>ai-ui.coolestdomain.win</div>
    </AbsoluteFill>
  );
};
```

---

## Tasks 9–16: Scenes

Each scene is a component receiving no required props (it reads its own frame). Each scene:
- Renders its visuals (DiscordFrame + cards/buttons/cursor/typing OR brand panels).
- Uses an **intro opacity fade** (frames 0→10) and **outro fade** (last 10 frames) via a shared helper.
- Does NOT mount audio (audio is mounted by the parent `<Series.Sequence>` wrapper in Task 17) — keeps scenes pure/previewable.

Add a tiny shared helper first:

**Files:** Create `src/scenes/useSceneFade.ts`
```ts
import { useCurrentFrame, interpolate, useVideoConfig } from "remotion";
export function useSceneFade(durationInFrames: number) {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}
```

### Task 9: SceneHook
- [ ] Big centered kinetic-text question on near-black bg; words fade/slide up in time with VO; ends on BrandMark pop. Use staggered `interpolate` per line. Background subtle gradient drift via `interpolate` on a radial-gradient position. No Discord frame yet.

### Task 10: SceneSetup
- [ ] `BrandIntro` tagline "One bot. Your whole team's AI." dissolving into a `DiscordFrame` (channel="app-builder") with the three channels in the sidebar gently highlighting in sequence (app-builder → cron-job → recruiting) via interpolated highlight, plus floating "Discord + Slack" chips.

### Task 11: SceneLink
- [ ] `DiscordFrame` (channel="recruiting") showing the recruiting `BotCard` ("AIUI · RECRUITING" with the 4 code lines from the real screenshot) + a blurple `ActionButton emoji="🔗" label="Link my account"`. Cursor moves to the button and clicks (pulse); then an ephemeral "✅ Request sent — an admin will review it shortly" toast slides in, followed by a DM card "🎉 You're in!".

### Task 12: SceneAppBuilder (HERO)
- [ ] Beat A: `DiscordFrame` (channel="app-builder") with App Builder `BotCard` (title "🤖 AIUI · APP BUILDER", lines: "> build unit online", "> select a template to deploy", "> a private space opens — only you + the bot", "> or run BLANK for an empty project", footer "AIUI · automated build unit") + green `ActionButton emoji="🚀" label="Build an app"` and blurple "📂 My apps". Cursor → click "Build an app".
- [ ] Beat B: transition to private thread `aiui-apps-aiui.teams`; a `Modal` titled "Describe your app" types: "a portfolio site for Maya, a UX designer". Submit.
- [ ] Beat C: "Building portfolio-maya… I'll post the link when it's ready" message with an animated 3-dot/loader (interpolated). 
- [ ] Beat D: "✅ Build ready" card with 🟢 Publish · 🔗 Open preview · 🎨 Visual Editor buttons. Cursor → Publish → card flips to "🎉 Published!" with green "🔗 Open live". SFX click on the publish frame.

### Task 13: SceneScheduler
- [ ] `DiscordFrame` (channel="cron-job") with Scheduler `BotCard` (title "⏰ AIUI · SCHEDULER", lines: "> describe a task in plain english", "> set the cycle — e.g. every morning", "> times run in Manila · GMT+8", "> results -> your private thread", footer "AIUI · scheduler unit") + green "⏰ Open my schedules". Cursor click → picker: a "🔁 Repeating" choice highlights, dropdowns show "Every weekday" + "9 AM", then a `Modal`/inline types "summarize my unread emails". Confirm card: "📅 every weekday at 9:00 AM — summarize my unread emails. Look right?" with ✅ Confirm. SFX on confirm.

### Task 14: SceneRecruiting
- [ ] `DiscordFrame` (channel="recruiting") with green "🔍 Find Engineers". Cursor click → `Modal` "Find Engineers" with fields shown (Skill: "Python", Location: "Remote", Role: "Senior Backend Engineer", How many: "10"). Submit → an overview list of 4 mock candidates rows (✅/⬜/⚠️ markers, names + handles), a "Select who to email" hint, then a green "📧 Send to selected (3)". Cursor → Send → locks to "✅ Sent to 3 engineers · logged to Google Sheet" with a sheet-link pill. SFX on send.

### Task 15: SceneTrust
- [ ] Dark architecture panel: animated left-to-right pipeline chips "You click → 🔒 Signed → API Gateway → 🤖 Bot → 🧪 Sandboxed AI (Claude)" with a flowing dot traveling the path (interpolated x). Three reassurance pills fade in: "Ed25519-signed requests", "Network-sandboxed agent", "Your data stays yours". Keep it premium and brief.

### Task 16: SceneClose
- [ ] `BrandOutro`. Subtle particle/gradient drift. Hold on the URL pill.

**Per-scene verification (each of 9–16):**
- [ ] Add the scene to a scratch `Composition` (or preview via Studio), render a mid still:
```bash
npx remotion still MarketingVideo --frame=<scene-mid-frame> --scale=0.4 --output=out/_check.png
```
Expected: scene composes correctly, text legible, no overflow.

---

## Task 17: Assemble MarketingVideo + Root

**Files:** Create `src/voiceover.ts`, `src/MarketingVideo.tsx`; rewrite `src/Root.tsx`

- [ ] **Step 1:** `voiceover.ts`
```ts
import manifest from "../public/voiceover.json";
import type { VoEntry } from "./timing";
export const VOICEOVER = manifest as VoEntry[];
export const PADDING_SECONDS = 0.5;
```

- [ ] **Step 2:** `MarketingVideo.tsx` — `<Series>` of scenes; each `<Series.Sequence>` mounts the scene + its `<Audio>`; one looping music bed; SFX layered per-scene where needed.
```tsx
import React from "react";
import { AbsoluteFill, Series, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { buildLayout } from "./timing";
import { VOICEOVER, PADDING_SECONDS } from "./voiceover";
import { useVideoConfig } from "remotion";
import { SceneHook } from "./scenes/SceneHook";
// ...import all scenes
const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: SceneHook, setup: SceneSetup, link: SceneLink, appbuilder: SceneAppBuilder,
  scheduler: SceneScheduler, recruiting: SceneRecruiting, trust: SceneTrust, close: SceneClose,
};
export const MarketingVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const layout = buildLayout(VOICEOVER, { fps, paddingSeconds: PADDING_SECONDS });
  return (
    <AbsoluteFill style={{ background: "#0e0f12" }}>
      <Audio src={staticFile("audio/music-bed.wav")} volume={0.1} loop />
      <Series>
        {layout.scenes.map((s) => {
          const Comp = SCENE_COMPONENTS[s.id];
          return (
            <Series.Sequence key={s.id} durationInFrames={s.durationInFrames}>
              <Comp />
              <Audio src={staticFile(s.file)} />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
```

- [ ] **Step 3:** `Root.tsx` with `calculateMetadata` to set total duration from the manifest.
```tsx
import React from "react";
import { Composition } from "remotion";
import { MarketingVideo } from "./MarketingVideo";
import { buildLayout } from "./timing";
import { VOICEOVER, PADDING_SECONDS } from "./voiceover";
const FPS = 30;
export const RemotionRoot: React.FC = () => {
  const total = buildLayout(VOICEOVER, { fps: FPS, paddingSeconds: PADDING_SECONDS }).totalFrames;
  return (
    <Composition id="MarketingVideo" component={MarketingVideo} durationInFrames={total} fps={FPS} width={1920} height={1080} />
  );
};
```

- [ ] **Step 4:** Boot Studio and watch the whole thing end-to-end.
```bash
npx remotion studio
```
Expected: timeline ≈ 165–185s, audio synced, scenes flow.

---

## Task 18: Polish pass + still checks

- [ ] Render 8 stills (one mid-scene per scene) at scale 0.4; eyeball legibility, overflow, color, cursor positions. Fix issues inline.
- [ ] Confirm VO never clips scene boundaries (each scene length = VO + 0.5s padding guarantees tail room).
- [ ] Tune music volume (0.08–0.12) so VO stays dominant.

---

## Task 19: Final render

- [ ] **Step 1:** Render MP4.
```bash
npx remotion render MarketingVideo out/AIUI-marketing.mp4 --concurrency=50%
```
Expected: `out/AIUI-marketing.mp4` written, ~3 min, 1920×1080, H.264 + audio.

- [ ] **Step 2:** Report duration + path to user; offer a vertical (9:16) social cut as optional follow-up.

---

## Self-review — spec coverage

- Format/tech (Remotion, 1080p30, edge-tts, ambient bed, recreated Discord UI): Tasks 0–1, 3–4, 6–7, 17, 19 ✓
- Narrative arc 8 scenes: Tasks 9–16 ✓ (script locked in Task 2)
- Per-scene VO + timing from measured audio: Tasks 3, 5, 17 ✓
- Reusable components: Task 7–8 ✓
- Brand AIUI + URL: Tasks 8, 16 ✓
- Music licensing avoided (self-synth): Task 4 ✓
- Real screenshots as proof flashes: available in `pics/` → copy into `public/shots/` during Task 10/11 if used (optional, low-risk) ✓
- Deliverables (MP4 + editable project + regen scripts): Tasks 2–4, 19 ✓

**Placeholder scan:** scene tasks 9–16 describe exact content/data (card titles, lines, candidate rows, typed strings) rather than code, by design — the executor builds them from the established component API (Task 7) with the literal content given. No "TBD"/"add error handling" placeholders remain.

**Type consistency:** `VoEntry`/`SceneLayout`/`Layout` (timing.ts) used consistently in voiceover.ts, MarketingVideo.tsx, Root.tsx. `buildLayout(manifest, {fps, paddingSeconds})` signature identical across call sites. `C` theme token names consistent across components.
