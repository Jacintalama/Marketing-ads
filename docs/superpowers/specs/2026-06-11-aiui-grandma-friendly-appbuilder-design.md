# AIUI Marketing Video — "Grandma-Proof" ~5-min Cut + Real App Builder Flow

**Date:** 2026-06-11
**Status:** Approved (design)

## Goal

Make the existing AIUI marketing video understandable to a complete non-technical
viewer ("even a grandma"), extend it toward ~5 minutes, and rebuild the **App Builder**
section so it truthfully matches the real product flow shown in the new screenshot
`pics/APP BUILDER SETUP.png` (a private thread with a "Your apps" dropdown, a
"Pick a template" dropdown, and a Blank button).

## Approved decisions

1. **Scope:** Whole video. Re-pace and re-narrate every scene in slow, plain English,
   AND rebuild App Builder. Target ~5:00 (duration is auto-derived from measured VO).
2. **Accuracy:** Match the real App Builder flow exactly (per `docs/discord-bot-guide.md` §3).
3. **Explain style:** On-screen callouts (labeled pointer pills) + slow narration.
4. The new flow is **recreated as animated Discord UI** (consistent with the rest of the
   video), not a static screenshot drop-in.

## Pacing

- `scripts/script.mjs`: `RATE = "-8%"` (was `-4%`) for a deliberate, grandma-friendly read.
- Keep `PADDING_SECONDS = 0.6` per scene; `EXTRA_TAIL_BY_ID = { close: 6 }` unchanged.
- Duration flows from `buildLayout()` over the measured VO — no hard-coded scene lengths.

## Narration rewrite (all scenes)

Order is unchanged: hook, setup, cardlink, link, cardapp, appbuilder, cardsched,
scheduler, cardrec, recruiting, trust, close.

- **hook:** "What if anyone on your team could build real software — without writing a
  single line of code? No engineers. No waiting. You just tell it what you want… in plain,
  everyday words… and watch it happen. Let me show you how it works."
- **setup:** "This is AIUI. It's a friendly helper that lives right inside the chat app your
  team already uses every day — like Discord, or Slack. There's nothing new to learn, and
  nothing to install. Everything it can do is just one button away."
- **cardlink:** "First things first — connecting your account."
- **link:** "Getting started is easy. You tap one button — Link my account — and type in
  your work email. A manager gives a quick thumbs-up to let you in. And that's it. From that
  moment on, everything you make — every app, every reminder, every contact — belongs to you,
  and only you."
- **cardapp:** "Now, the exciting part — building your very own website."
- **appbuilder:** "Let's build a real app. Don't worry — there's nothing to install, and you
  won't see a single line of code. Go to the app-builder channel, and click the green button
  that says Build an app. The moment you do, AIUI opens a private space — a little room only
  you and the bot can see. Inside, it asks a simple question: what would you like to start
  from? You can pick a ready-made template from the menu… or choose Blank to start with an
  empty page. Let's pick a template. Next, a small box pops up and asks you to describe your
  app — in plain, everyday words. Just type what you want, like: a portfolio site for Maya, a
  U X designer. Then press Build it. Now you can relax. Behind the scenes, a smart A I
  assistant designs the pages, writes everything, and puts the whole website together for
  you. It usually takes just a few minutes — so go grab a coffee. When it's done, the bot
  says Build ready, and shows you a preview, so you can see exactly how it looks. Happy with
  it? Click the green Publish button… and just like that, your website is live on the
  internet, with its own link you can share with anyone. And if you ever want to change
  something — new colors, a new section — you don't start over. You click Enhance, describe
  the change, and the bot updates it for you."
- **cardsched:** "Next — letting AIUI handle the boring, repetitive jobs for you."
- **scheduler:** "Have a task you do over and over? Let AIUI do it for you, automatically.
  Open your schedules, and choose how often it should run — like every weekday morning. Then
  just say what you want, in plain words: every weekday at nine, summarize my unread emails.
  No confusing settings. No special codes. AIUI shows you the plan first, to make sure it got
  it right — and from then on, it runs all by itself, and quietly drops the results into your
  private space. Need something done just once? Same idea — pick a day, pick a time, and
  you're done."
- **cardrec:** "And if you're hiring — finding the right people, made simple."
- **recruiting:** "Looking for talented engineers? AIUI does the hunting for you. Click Find
  Engineers, describe the kind of person you need, and it searches the web for real
  candidates — and writes a friendly, personal email to each one. But here's the important
  part: nothing is ever sent without your say-so. You look over the list, change any message
  you like, tick the people you actually want to reach… and only then do you press Send.
  Everyone gets saved to a shared spreadsheet, and no one is ever emailed twice. You're
  always in control."
- **trust:** "And you can trust it completely. Every single click is securely signed, and the
  A I works inside a locked, sealed-off space that can only touch what you've allowed. Your
  accounts stay safe, and your information always stays yours."
- **close:** "AIUI — your team's own A I helper, right where you already work. Build it,
  automate it, grow it — all from a simple chat. Come and try it today, at a i hyphen u i dot
  coolest domain dot win."

## App Builder scene rebuild (`src/scenes/SceneAppBuilder.tsx`)

Phases as fractions of scene duration `D` (robust to VO length). Each phase shows recreated
animated Discord UI + a timed `Callout` + cursor moves where a click happens.

| Phase | Frames | On screen | Callout |
|---|---|---|---|
| Panel | 0.00–0.08 | `#app-builder` App Builder card + 🚀 Build an app · 📂 My apps. Cursor → Build. | "👆 Start here — just click once" near Build |
| Thread opens | 0.08–0.20 | Private thread header `🔒 aiui-apps-aiui.teams` slides in; "Your apps" dropdown + "Pick a template…" dropdown + ⬜ Blank | "🔒 Your own private space — only you + the bot" |
| Pick template | 0.20–0.32 | `DiscordSelect` opens, options listed, cursor picks "Portfolio" | "📋 Pick a ready-made design… or start Blank" |
| Describe | 0.32–0.46 | "Describe your app" popup types *a portfolio site for Maya, a UX designer*, cursor → Build it | "✍️ Just describe it in plain words" |
| Building | 0.46–0.58 | Building loader + "I'll post the link when it's ready (a few minutes)" | "☕ Sit back — the AI builds it for you" |
| Build ready | 0.58–0.74 | ✅ Build ready card: 🟢 Publish · 🔗 Open preview · 🎨 Visual Editor + live preview browser. Cursor → Publish. | "👀 See it before it goes live" |
| Published | 0.74–0.88 | 🎉 Published! card: 🔗 Open live · 🔌 Unpublish + shareable URL | "🟢 Done — it's live! Share this link" |
| Enhance | 0.88–1.00 | 💡 Enhance hint | "💡 Want changes later? Just say so — it updates itself" |

`clickBuild ≈ 0.07D`, `pickTemplate ≈ 0.28D`, `buildSubmit ≈ 0.44D`, `ready ≈ 0.58D`,
`clickPublish ≈ 0.72D`. `ClickSfx` at each click; `sfx-pop` at publish.

## New components

### `src/components/Callout.tsx`
Frame-driven labeled pointer pill that overlays the scene (sibling of `Cursor`, same
1920×1080 coordinate space).
- Props: `text`, `x`, `y` (target point), `side` ("left"|"right"|"top"|"bottom" — pill offset
  direction), `appearAt`, `until?` (frame to fade out; default scene end), `accent?`.
- Spring entrance (scale 0.8→1, translate from `side`, opacity 0→1), gentle continuous float,
  fade out near `until`. A small connector dot/line points to `(x,y)`.
- No CSS transitions/animations — `useCurrentFrame` + `interpolate` + `spring` only.

### `src/components/DiscordSelect.tsx`
Recreates a Discord select-menu (dropdown) with an animated open + option pick.
- Props: `placeholder`, `options` (labels, optional emoji), `openAt`, `pickAt`, `pickedIndex`,
  `width?`.
- Closed → on `openAt` the option list springs down (scaleY/opacity), at `pickAt` the chosen
  option highlights then the menu collapses showing the selected label.
- Frame-driven.

### Thread-open transition
Inside `SceneAppBuilder`: the private-thread header (`🔒 aiui-apps-aiui.teams`, "Started by
aiui-teams", "@mention users to add them to this private thread.") and the
`aiui-teams added aiui to the thread` system line slide/fade in at the thread-open phase,
matching `pics/APP BUILDER SETUP.png`. Reuse `DiscordFrame` chrome; render the thread body
as the channel content.

## Callouts in other demo scenes

Add 1–3 narration-paced `Callout`s to:
- **SceneLink:** "👆 One tap to start" (Link button), "✅ A manager approves you", "🔒 Now it's
  all yours".
- **SceneScheduler:** "🔁 How often?", "✍️ Say it in plain words", "✅ It checks the plan with
  you".
- **SceneRecruiting:** "🔍 Describe who you need", "✋ Nothing sends without you", "🟢 You press
  Send".

Timed as fractions of each scene's `D` to track the (rewritten) narration.

## Motion / 3D continuity

Keep the existing premium continuous 3D (`useFloat3D`, `Card3D`, scene push transitions).
No beat-pulse "pumping". Callouts and the dropdown use spring entrances consistent with the
rest. To keep callouts readable, point them at stable regions (the `DiscordFrame` float is
subtle).

## Files changed

- `scripts/script.mjs` — rewrite all narration; `RATE = "-8%"`.
- `src/scenes/SceneAppBuilder.tsx` — rebuild to the real flow with phases + callouts.
- `src/components/Callout.tsx` — new.
- `src/components/DiscordSelect.tsx` — new.
- `src/scenes/SceneLink.tsx`, `SceneScheduler.tsx`, `SceneRecruiting.tsx` — add callouts.
- Regenerate `public/voiceover.json` (re-run `scripts/generate-voiceover.mjs`), then re-render.

## Verification

- `npx tsc --noEmit` passes.
- `node --test` (timing test) passes.
- Render `out/AIUI-marketing.mp4`; verify with `npx remotion ffprobe` (duration near ~5:00,
  1920×1080 h264 + aac, expected frame count) and extract a frame from the App Builder thread
  phase to confirm the dropdown/template/callouts render cleanly.
