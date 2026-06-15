import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { DiscordFrame } from "../components/DiscordFrame";
import { BotMessage } from "../components/BotMessage";
import { BotCard } from "../components/BotCard";
import { ActionButton } from "../components/ActionButton";
import { DiscordSelect } from "../components/DiscordSelect";
import { Cursor } from "../components/Cursor";
import { Callout } from "../components/Callout";
import { Modal } from "../components/Modal";
import { MiniBrowser, PortfolioMock } from "../components/MiniBrowser";
import { ClickSfx } from "../components/ClickSfx";
import { C, SIZES } from "../theme";
import { UI_FONT, MONO_FONT } from "../fonts";
import { useSceneFade } from "./useSceneFade";

const TEMPLATES = [
  { emoji: "🎨", label: "Portfolio" },
  { emoji: "🛍️", label: "Landing page" },
  { emoji: "📊", label: "Dashboard" },
  { emoji: "📝", label: "Blog" },
  { emoji: "📋", label: "Form / survey" },
];

const Loader: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [start, end], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dot = Math.floor((frame / 10) % 3);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.text, fontSize: SIZES.ui, marginBottom: 14 }}>
        <span>Building</span>
        <span style={{ fontFamily: MONO_FONT, color: C.accentB }}>portfolio-maya</span>
        <span style={{ width: 30 }}>{".".repeat(dot + 1)}</span>
      </div>
      <div style={{ width: 460, height: 10, background: C.codeBg, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg,${C.accentA},${C.accentB})` }} />
      </div>
      <div style={{ color: C.muted, fontSize: SIZES.small, marginTop: 10 }}>I'll post the link here when it's ready (usually a few minutes).</div>
    </div>
  );
};

export const SceneAppBuilder: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  // ---- timeline (fractions of scene duration; robust to voiceover length) ----
  const clickBuild = 0.07 * D; // click "Build an app" in the public panel
  const threadOpen = 0.1 * D; // private thread slides open
  const pickOpen = 0.2 * D; // template dropdown opens
  const pickTemplate = 0.28 * D; // a template is chosen
  const describeIn = 0.32 * D; // "describe your app" popup appears
  const buildSubmit = 0.44 * D; // hit "Build it"
  const buildStart = 0.46 * D;
  const buildEnd = 0.56 * D;
  const ready = 0.58 * D; // "Build ready"
  const clickPublish = 0.72 * D;
  const published = 0.76 * D;
  const enhanceAt = 0.88 * D;

  const phasePanel = frame < threadOpen;
  const showPicker = frame >= threadOpen && frame < buildStart;
  const showBuilding = frame >= buildStart && frame < ready;
  const showReady = frame >= ready;
  const showModal = frame >= describeIn && frame < buildSubmit;

  // thread header entrance
  const threadS = spring({ frame: frame - threadOpen, fps, config: { damping: 200 }, durationInFrames: 16 });
  const threadO = interpolate(frame, [threadOpen, threadOpen + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const threadY = interpolate(threadS, [0, 1], [26, 0]);

  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: UI_FONT }}>
      <DiscordFrame
        channel="app-builder"
        topic={frame < threadOpen ? "Build apps with AIUI — hit Build an app" : "🔒 aiui-apps-aiui.teams · private to you"}
      >
        {phasePanel && (
          <BotMessage intro={<>🚀 <b>AIUI App Builder.</b> Hit <b>Build an app</b> and I'll open a private space just for you.</>}>
            <BotCard
              title="🤖 AIUI · APP BUILDER"
              lines={["> build a real website, no code", "> pick a template — or start blank", "> a private space opens — only you + the bot", "> preview it, then publish to go live"]}
              footer="AIUI · automated build unit"
            />
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <ActionButton emoji="🚀" label="Build an app" color={C.green} pressAt={clickBuild} />
              <ActionButton emoji="📂" label="My apps" color={C.blurple} />
            </div>
          </BotMessage>
        )}

        {showPicker && (
          <div>
            {/* private thread header (matches the real "aiui-apps-…" thread) */}
            <div style={{ opacity: threadO, transform: `translateY(${threadY}px)`, marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
                <div style={{ width: 48, height: 48, borderRadius: 24, background: C.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔒</div>
                <div style={{ color: C.textHi, fontWeight: 800, fontSize: SIZES.h2 - 12 }}>aiui-apps-aiui.teams</div>
              </div>
              <div style={{ color: C.muted, fontSize: SIZES.uiSm, marginLeft: 62 }}>
                Started by <b style={{ color: C.text }}>aiui-teams</b> · only you and the bot are here.
              </div>
              <div style={{ marginTop: 14, padding: "8px 14px", borderLeft: `3px solid ${C.green}`, background: "rgba(36,128,70,0.08)", color: C.muted, fontSize: SIZES.uiSm }}>
                → <b style={{ color: C.text }}>aiui-teams</b> added <b style={{ color: C.text }}>aiui</b> to the thread.
              </div>
            </div>

            {/* manage existing apps */}
            <BotMessage intro={<>📂 <b>Your apps</b> — manage anything you've already built.</>}>
              <DiscordSelect placeholder="Select an app to manage…" width={460} />
            </BotMessage>

            <div style={{ height: 16 }} />

            {/* start a new one */}
            <BotMessage intro={<>Pick a template — or <b>Blank</b> to start from scratch:</>}>
              <DiscordSelect placeholder="Pick a template…" options={TEMPLATES} openAt={pickOpen} pickAt={pickTemplate} pickedIndex={0} width={460} />
              <div style={{ marginTop: 14 }}>
                <ActionButton emoji="⬜" label="Blank" color={C.input} />
              </div>
            </BotMessage>
          </div>
        )}

        {showBuilding && (
          <BotMessage intro={<>🛠️ Working in your private thread…</>}>
            <Loader start={buildStart} end={buildEnd} />
          </BotMessage>
        )}

        {showReady && (
          <>
            <BotMessage
              intro={
                frame < published ? (
                  <>✅ <b>Build ready</b> — preview it, then publish when you're happy.</>
                ) : (
                  <>🎉 <b>Published!</b> Your app is live on the internet.</>
                )
              }
            >
              <BotCard
                title={frame < published ? "✅ AIUI · BUILD READY" : "🎉 AIUI · PUBLISHED"}
                lines={
                  frame < published
                    ? ["> app: portfolio-maya", "> status: preview ready", "> 1-page portfolio · responsive", "> publish to go live"]
                    : ["> app: portfolio-maya", "> status: LIVE", "> url: portfolio-maya.ai-ui.app", "> last change: just now"]
                }
                accent={frame < published ? C.accentB : C.green}
              />
              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                {frame < published ? (
                  <>
                    <ActionButton emoji="🟢" label="Publish" color={C.green} pressAt={clickPublish} />
                    <ActionButton emoji="🔗" label="Open preview" color={C.blurple} />
                    <ActionButton emoji="🎨" label="Visual Editor" color={C.blurple} />
                  </>
                ) : (
                  <>
                    <ActionButton emoji="🔗" label="Open live" color={C.green} />
                    <ActionButton emoji="🔌" label="Unpublish" color={C.red} />
                  </>
                )}
              </div>
              {frame >= enhanceAt && (
                <div style={{ color: C.muted, fontSize: SIZES.uiSm, marginTop: 16 }}>
                  💡 Want changes? Hit <b style={{ color: C.text }}>Enhance</b> and just describe them — it rebuilds.
                </div>
              )}
            </BotMessage>

            <div style={{ position: "absolute", right: 70, top: 120 }}>
              <MiniBrowser url="portfolio-maya.ai-ui.app" appearAt={ready + 6}>
                <PortfolioMock />
              </MiniBrowser>
            </div>
          </>
        )}
      </DiscordFrame>

      {/* cursor moves + clicks */}
      {phasePanel && <Cursor from={[1320, 820]} to={[612, 520]} moveStart={0.02 * D} moveEnd={clickBuild - 2} clickAt={clickBuild} />}
      {frame >= pickOpen - 14 && frame < buildStart && (
        <Cursor from={[1320, 820]} to={[642, 560]} moveStart={pickOpen - 12} moveEnd={pickTemplate - 2} clickAt={pickTemplate} />
      )}
      {showModal && <Cursor from={[1320, 820]} to={[1180, 666]} moveStart={describeIn + 12} moveEnd={buildSubmit - 2} clickAt={buildSubmit} />}
      {showReady && frame < published && <Cursor from={[1300, 820]} to={[600, 500]} moveStart={ready + 20} moveEnd={clickPublish - 2} clickAt={clickPublish} />}

      <ClickSfx at={clickBuild} />
      <ClickSfx at={pickTemplate} />
      <ClickSfx at={buildSubmit} src="audio/sfx-pop.wav" />
      <ClickSfx at={clickPublish} src="audio/sfx-pop.wav" />

      {showModal && (
        <Modal
          title="Describe your app"
          fields={[{ label: "What do you want to build?", value: "a portfolio site for Maya, a UX designer", typeStart: describeIn + 10 }]}
          appearAt={describeIn}
          submitLabel="Build it"
        />
      )}

      {/* plain-English callouts pointing at each step */}
      <Callout text="👆 Start here — just click this once" x={770} y={516} side="right" appearAt={0.01 * D} until={threadOpen} />
      <Callout text="🔒 Your own private space — only you and the bot can see it" x={1010} y={185} side="right" appearAt={threadOpen + 10} until={pickOpen} accent={C.accentB} />
      <Callout text="📋 Pick a ready-made design… or start from Blank" x={912} y={510} side="right" appearAt={pickOpen - 2} until={describeIn} />
      <Callout text="✍️ Just describe it in plain words — like talking to a friend" x={700} y={566} side="left" appearAt={describeIn + 10} until={buildSubmit} />
      <Callout text="☕ Sit back — the AI builds the whole website for you" x={792} y={372} side="right" appearAt={buildStart + 8} until={ready} />
      <Callout text="👀 See exactly how it looks — before it goes live" x={1196} y={430} side="left" appearAt={ready + 14} until={clickPublish} accent={C.accentB} />
      <Callout text="🟢 Done — it's live on the internet! Share this link with anyone" x={764} y={300} side="right" appearAt={published + 8} until={enhanceAt} accent={C.green} />
      <Callout text="💡 Want changes later? Just describe them — no starting over" x={764} y={566} side="right" appearAt={enhanceAt + 6} />
    </AbsoluteFill>
  );
};
