import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { DiscordFrame } from "../components/DiscordFrame";
import { BotMessage } from "../components/BotMessage";
import { BotCard } from "../components/BotCard";
import { ActionButton } from "../components/ActionButton";
import { Cursor } from "../components/Cursor";
import { Callout } from "../components/Callout";
import { Modal } from "../components/Modal";
import { ClickSfx } from "../components/ClickSfx";
import { C, SIZES } from "../theme";
import { UI_FONT, MONO_FONT } from "../fonts";
import { useSceneFade } from "./useSceneFade";

type Cand = { name: string; handle: string; email: string | null; selected: boolean };
const CANDS: Cand[] = [
  { name: "Ana Rivera", handle: "@anariv", email: "ana@dev.io", selected: true },
  { name: "Kenji Sato", handle: "@kenjis", email: "kenji@kn.dev", selected: true },
  { name: "Priya Nair", handle: "@priyan", email: "priya@mail.com", selected: true },
  { name: "Tom Lee", handle: "@tomlee", email: null, selected: false },
];

const Row: React.FC<{ c: Cand; at: number }> = ({ c, at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const x = interpolate(frame, [at, at + 12], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const mark = c.email == null ? "⚠️" : c.selected ? "✅" : "⬜";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "11px 16px", background: C.codeBg, borderRadius: 8, opacity: o, transform: `translateX(${x}px)`, width: 720 }}>
      <span style={{ fontSize: 20, width: 26 }}>{mark}</span>
      <span style={{ color: C.textHi, fontWeight: 600, fontSize: SIZES.ui, width: 180 }}>{c.name}</span>
      <span style={{ color: C.muted, fontFamily: MONO_FONT, fontSize: SIZES.uiSm, width: 120 }}>{c.handle}</span>
      <span style={{ color: c.email ? C.accentB : C.yellow, fontSize: SIZES.uiSm, fontFamily: MONO_FONT }}>{c.email ?? "no public email"}</span>
    </div>
  );
};

export const SceneRecruiting: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D } = useVideoConfig();
  const frame = useCurrentFrame();

  const clickFind = 0.1 * D;
  const modalIn = 0.14 * D;
  const modalOut = 0.32 * D;
  const sendClick = 0.78 * D;

  const phaseIntro = frame < modalIn;
  const phaseSearch = frame >= modalOut && frame < 0.42 * D;
  const phaseList = frame >= 0.42 * D;
  const sent = frame >= 0.8 * D;

  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: UI_FONT }}>
      <DiscordFrame channel="recruiting" topic="Find engineers and send outreach with AIUI">
        {phaseIntro && (
          <BotMessage intro={<>🎯 <b>Recruiting Outreach.</b> Find engineers and email them a role — you stay in control.</>}>
            <BotCard
              title="🎯 AIUI · RECRUITING"
              lines={["> describe the role + paste a job description", "> source: github + web search", "> emails sent to those with a public address", "> everyone saved to your google sheet"]}
              footer="AIUI · outreach unit"
              accent={C.green}
            />
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <ActionButton emoji="🔍" label="Find Engineers" color={C.green} pressAt={clickFind} />
              <ActionButton emoji="🔗" label="Link my account" color={C.blurple} />
            </div>
          </BotMessage>
        )}

        {phaseSearch && (
          <BotMessage intro={<>🔎 Searching GitHub for matching engineers…</>}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, color: C.muted, fontSize: SIZES.ui }}>
              <span style={{ fontFamily: MONO_FONT, color: C.accentB }}>api.github.com</span>
              <span>· reading profiles · drafting personalised emails…</span>
            </div>
          </BotMessage>
        )}

        {phaseList && (
          <BotMessage intro={<>Found <b>4</b> engineers. Review, edit, and choose who to contact — <b>nothing sends without you.</b></>}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {CANDS.map((c, i) => (
                <Row key={c.handle} c={c} at={0.44 * D + i * 7} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 18, alignItems: "center" }}>
              {!sent ? (
                <>
                  <ActionButton emoji="📧" label="Send to selected (3)" color={C.green} pressAt={sendClick} />
                  <ActionButton emoji="✏️" label="Edit a draft" color={C.blurple} />
                  <span style={{ color: C.muted, fontSize: SIZES.uiSm }}>only people with an email are selectable</span>
                </>
              ) : (
                <>
                  <div style={{ background: "rgba(36,128,70,0.18)", border: `1px solid ${C.green}`, color: C.text, borderRadius: 8, padding: "11px 18px", fontSize: SIZES.ui, fontWeight: 600 }}>✅ Sent to 3 engineers</div>
                  <div style={{ background: C.codeBg, border: `1px solid ${C.divider}`, color: C.accentB, borderRadius: 8, padding: "11px 16px", fontSize: SIZES.uiSm, fontWeight: 600 }}>📄 logged to Google Sheet</div>
                  <div style={{ background: C.codeBg, border: `1px solid ${C.divider}`, color: C.muted, borderRadius: 999, padding: "9px 16px", fontSize: SIZES.uiSm, fontWeight: 600 }}>duplicates skipped</div>
                </>
              )}
            </div>
          </BotMessage>
        )}
      </DiscordFrame>

      {phaseIntro && <Cursor from={[1300, 820]} to={[610, 525]} moveStart={0.02 * D} moveEnd={clickFind - 2} clickAt={clickFind} />}
      {phaseList && !sent && <Cursor from={[1250, 820]} to={[646, 500]} moveStart={0.62 * D} moveEnd={sendClick - 2} clickAt={sendClick} />}

      <ClickSfx at={clickFind} />
      <ClickSfx at={sendClick} src="audio/sfx-pop.wav" />

      {frame >= modalIn && frame < modalOut && (
        <Modal
          title="Find Engineers"
          fields={[
            { label: "Skill / language", value: "Python", typeStart: modalIn + 6 },
            { label: "Location", value: "Remote", typeStart: modalIn + 22 },
            { label: "Job description", value: "Senior Backend Engineer — APIs & data pipelines", typeStart: modalIn + 36 },
          ]}
          appearAt={modalIn}
          submitLabel="Find them"
        />
      )}

      {/* plain-English callouts */}
      <Callout text="🔍 Just describe the person you're after" x={700} y={566} side="left" appearAt={modalIn + 10} until={modalOut} accent={C.accentB} />
      <Callout text="✋ Nothing is sent until YOU press Send" x={840} y={500} side="right" appearAt={0.52 * D} until={sendClick} accent={C.green} />
    </AbsoluteFill>
  );
};
