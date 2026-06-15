# AIUI Marketing Video — Design Spec

**Date:** 2026-06-10
**Deliverable:** A 3-minute (180s) narrated marketing video for the AIUI Discord bot, built in Remotion, rendered to MP4, plus the editable project.

---

## 1. Goal & audience

Sell the **AIUI platform** to **prospective customers / teams**. The core message:

> "Build apps, automate work, and recruit engineers — without code, and without leaving the chat app your team already uses."

Tone: confident, benefit-driven, polished. Outcomes and the "wow" over technical depth (with one short trust beat for credibility).

## 2. The product (what we're marketing)

AIUI is a multi-tenant AI tool gateway. Its non-technical front door is a **Discord/Slack bot** (`aiui-teams`). From chat, a user can:

1. **🔗 Link account** — ties Discord identity to a work email (admin-approved); everything you make is yours.
2. **🚀 App Builder** (`#app-builder`) — describe an app in plain English → AI builds, previews & publishes a real web app, no code.
3. **⏰ Scheduler** (`#cron-job`) — run any AI task on a repeat/one-time schedule; results to a private thread. No cron syntax.
4. **🔍 Recruiting Outreach** (`#recruiting`) — find engineers on GitHub, review & edit AI-drafted emails, then *you* send via n8n; everyone logged to a Google Sheet.

Under the hood (trust beat only): signed Discord requests → Caddy → API Gateway → bot → a **sandboxed AI agent VM running Claude**, with Gmail/Drive/GitHub/n8n integrations, all in Docker on one VPS.

Brand on screen: **AIUI**, URL `ai-ui.coolestdomain.win`.

## 3. Format & technology

- **Remotion** (React) project. **1920×1080**, **30 fps**, **180 s** (5,400 frames). Output: `out/AIUI-marketing.mp4`.
- **Voiceover:** AI-generated via **edge-tts** (`en-US-GuyNeural`). Generated as **per-scene MP3s** so scene timing is driven by real audio length and the voice is trivially re-rendered. (Verified working on this machine.)
- **Music:** a **self-synthesized ambient pad** (Python/numpy → WAV/MP3), soft and low under the VO. Zero licensing concern. Mixed well below the voiceover.
- **SFX:** subtle synthesized click/pop cues on button interactions.
- **Visual style:** authentic **Discord dark theme** recreated as animated React components. Real screenshots used as brief "proof" flashes.

### Color tokens (Discord)
- Server rail `#1e1f22` · sidebar `#2b2d31` · chat area `#313338` · input `#383a40`
- Text primary `#dbdee1` · muted `#949ba4` · channel hash `#80848e`
- Blurple `#5865F2` · green action `#248046` / hover `#1a6334` · red `#da373c`
- AIUI accent gradient: blurple → teal for brand moments.

## 4. Narrative arc (~440 words VO @ ~150 wpm)

| # | Scene | ~Time | Beat |
|---|-------|-------|------|
| 1 | Hook + logo | 0–15s | Headline promise; AIUI logo reveal. |
| 2 | The setup | 15–28s | One bot in Discord (and Slack). Every feature is a button. Show server + 3 channels. |
| 3 | Link account | 28–42s | One tap → admin approves → everything you make is yours. |
| 4 | App Builder (hero) | 42–82s | Build an app → private thread → pick template → type a prompt → "Building…" → Build ready → Publish → live. |
| 5 | Scheduler | 82–116s | Open my schedules → repeating → plain-English task → confirm. Results to private thread. |
| 6 | Recruiting | 116–150s | Find Engineers → role popup → agent searches GitHub + drafts → review/edit/select → Send (n8n) → Google Sheet. You stay in control. |
| 7 | Trust beat | 150–168s | Signed requests + sandboxed Claude agent. Your data stays yours. |
| 8 | Close + CTA | 168–180s | "AIUI — your team's AI, where your team already works." Logo + URL. |

Exact per-scene VO durations are measured from the generated audio; scene lengths are derived from those measurements (the table is approximate).

## 5. Remotion architecture

Single composition `MarketingVideo`, scenes via `<Series>` / `<Sequence>`, each scene's frame length = its measured VO length (rounded to frames).

**Reusable components**
- `DiscordFrame` — window chrome (rail + sidebar + header + chat + composer).
- `ChannelSidebar` — server name, channel list, active highlight.
- `BotCard` — the colored left-border embed card (title, code block, footer).
- `ActionButton` — Discord button with press/hover states.
- `Cursor` — animated pointer with click pulse.
- `TypeWriter` — typed text for modals/prompts.
- `Modal` — Discord popup (label + textarea + submit).
- `BrandIntro` / `BrandOutro` — logo, gradient, tagline, URL.
- `Captions` (optional) — accessibility captions synced to VO.

**Scene components** — one per narrative beat (`SceneHook`, `SceneSetup`, `SceneLink`, `SceneAppBuilder`, `SceneScheduler`, `SceneRecruiting`, `SceneTrust`, `SceneClose`).

**Audio** — each scene mounts its `<Audio src={voScene}>`; one continuous `<Audio>` for the ambient bed across the whole composition; SFX `<Audio>` at interaction frames.

## 6. Build order

1. Scaffold Remotion project (`npm create video`, blank TS template) in `Marketing Ads/`.
2. Write the final VO script (locked text per scene).
3. Generate per-scene VO MP3s with edge-tts; probe durations; write a `voiceover.json` manifest (scene → file + seconds).
4. Synthesize the ambient music bed + click SFX.
5. Build reusable Discord components.
6. Build each scene, wiring VO + visuals; drive scene length from the manifest.
7. Preview in Remotion Studio; refine timing/motion.
8. Render `out/AIUI-marketing.mp4`.

## 7. Deliverables

- `out/AIUI-marketing.mp4` — finished narrated video.
- Editable Remotion project (components, scenes, scripts).
- `scripts/generate-voiceover.*` + `voiceover.json` — regenerate/replace the VO.
- VO script in the repo for easy edits.

## 8. Out of scope (YAGNI)

- Slack-specific footage (mentioned in VO, not shown).
- Multiple language tracks / localization.
- Interactive or branching versions.
- Multiple aspect ratios (16:9 only; vertical/social cut can be a follow-up).

## 9. Risks & mitigations

- **edge-tts needs internet** → verified working; fallback is Windows SAPI (System.Speech), offline but more robotic.
- **No ffmpeg on PATH** → Remotion bundles its own; not an issue.
- **Music licensing** → avoided entirely by synthesizing our own ambient bed.
- **Timing drift** → scene durations derived from measured audio, not guessed.
