# AIUI Video — Entertaining Animated Explainer (Design Spec)

**Date:** 2026-06-10
**Builds on:** the existing video (Brian VO, punchy music, 3D feature cards, Discord demos).
**Goal:** Make it feel like an entertaining, continuously-animated explainer — not a slideshow. Open on a question, then explain the system with motion everywhere and smooth 3D transitions between every scene.

## Decisions (brainstorming)
- **Opening question:** "Build without code?" → the video opens by posing it.
- **Motion scope:** Full continuous-motion overhaul — animated question opener + animated transitions between every scene + always-moving backgrounds.
- **Demos:** Keep the Discord demos as dynamic proof (animate them, never static).
- **Transition flavor:** Smooth camera push (consistent 3D slide L→R between every scene).

## 1. Opening question (reworked hook)
- New narration that literally starts with a question:
  > "Here's a question. What if anyone on your team could build real software — without writing a single line of code? No engineers. No waiting. You just describe what you want… and watch it happen."
- `SceneHook` redesigned into bold **kinetic 3D typography**: "Here's a question." small → giant "What if…" → emphasized phrases ("build real software", "without a single line of code") punch in with 3D depth (translateZ + rotateX, spring), over a living background (drifting gradient + floating code-symbol particles `< / > { } ⌘ ⚡`).
- Flows into the existing "Meet AIUI" setup scene.

## 2. Continuous motion — camera-push transitions (no hard cuts)
- A new **`SceneMotion`** wrapper wraps every narrated scene in `MarketingVideo`. It applies a 3D "push": scene enters from the right (translateX + scale + slight depth) and exits to the left, with a quick opacity ramp at the very edges. Consistent direction = one continuous camera glide.
- Keep `<Series>` (no overlap) so per-scene `<Audio>` stays sample-synced. `SceneMotion` reads `useVideoConfig().durationInFrames` (the sequence length) to time its in (≈16f) and out (≈16f).
- `isLast` scene skips the out-push (video ends on it). The intro (BrandIntro) keeps its own reveal; the first narrated scene pushes in over it.
- `useSceneFade` is **disabled** (returns 1) so it doesn't double with `SceneMotion`'s opacity; internal element animations are unaffected.

## 3. Discord demos as dynamic proof
- `DiscordFrame` keeps its 3D tilt entrance (reduced slightly so it doesn't fight `SceneMotion`).
- Add a **subtle animated backdrop** behind the window (slow-drifting radial glows) so the demo scenes are never static.

## 4. Everything else
- Feature cards, trust pipeline, brand intro/outro keep their existing 3D and now ride the camera-push transitions.

## 5. Narration / assets
- Only the `hook` line changes in `scripts/script.mjs`; regenerate VO (`node scripts/generate-voiceover.mjs`). Voice (Brian) and music unchanged.
- Timeline auto-derives from the new manifest. Expected ≈ 3:15.

## Components
- **New:** `src/components/SceneMotion.tsx` (camera-push wrapper), `src/components/ParticleField.tsx` (floating symbol particles for the hook + a glow backdrop helper).
- **Changed:** `src/scenes/SceneHook.tsx` (bold question), `src/components/DiscordFrame.tsx` (reduce tilt + animated backdrop), `src/scenes/useSceneFade.ts` (return 1), `src/MarketingVideo.tsx` (wrap scenes in SceneMotion), `scripts/script.mjs` (new hook line).

## Remotion rules honored
- All motion via `useCurrentFrame`/`interpolate`/`spring`. No CSS transitions/animations. CSS 3D transforms only.
- Audio stays on `<Series>` (synced); music bed continuous at top level.

## Risks
- **Bg flash between scenes** → backgrounds are uniformly dark + edge opacity ramps + fast pushes make boundaries seamless.
- **Motion stacking on demos** (SceneMotion + DiscordFrame tilt) → reduce DiscordFrame tilt magnitude.
- **Hook re-time** → scene length auto-derives from measured VO; verified by still + preview.

## Out of scope
- Real 3D / Three.js (CSS-3D only). Characters/mascots. New aspect ratios.
