import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { DiscordFrame } from "../components/DiscordFrame";
import { BotMessage } from "../components/BotMessage";
import { BotCard } from "../components/BotCard";
import { ActionButton } from "../components/ActionButton";
import { Cursor } from "../components/Cursor";
import { Callout } from "../components/Callout";
import { Modal } from "../components/Modal";
import { ClickSfx } from "../components/ClickSfx";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";
import { useSceneFade } from "./useSceneFade";

const Reveal: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const y = interpolate(frame, [at, at + 14], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ opacity: o, transform: `translateY(${y}px)`, ...style }}>{children}</div>;
};

const Dropdown: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <div style={{ color: C.muted, fontSize: SIZES.small, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, letterSpacing: 0.4 }}>{label}</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 320, background: C.codeBg, border: `1px solid ${C.divider}`, borderRadius: 6, padding: "12px 16px", color: C.text, fontSize: SIZES.ui }}>
      {value}
      <span style={{ color: C.muted }}>▾</span>
    </div>
  </div>
);

const Pill: React.FC<{ text: string; active?: boolean }> = ({ text, active }) => (
  <div style={{ background: active ? "rgba(88,101,242,0.22)" : C.codeBg, border: `1px solid ${active ? C.blurple : C.divider}`, color: active ? "#fff" : C.muted, borderRadius: 8, padding: "11px 20px", fontSize: SIZES.ui, fontWeight: 600 }}>{text}</div>
);

export const SceneScheduler: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const clickOpen = 0.12 * D;
  const modalIn = 0.44 * D;
  const modalOut = 0.6 * D;
  const confirmClick = 0.8 * D;
  const showPicker = frame >= 0.16 * D && frame < modalIn;
  const showConfirm = frame >= 0.62 * D;
  const doneSpring = spring({ frame: frame - confirmClick, fps, config: { damping: 200 }, durationInFrames: 16 });

  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: UI_FONT }}>
      <DiscordFrame channel="cron-job" topic="schedules-aiui.teams · private to you">
        {frame < 0.16 * D && (
          <BotMessage intro={<>⏰ <b>AIUI Scheduler.</b> Automate any task on a repeat — results land in your private thread.</>}>
            <BotCard
              title="⏰ AIUI · SCHEDULER"
              lines={["> describe a task in plain english", "> set the cycle — e.g. every morning", "> times run in Manila · GMT+8", "> results -> your private thread"]}
              footer="AIUI · scheduler unit"
              accent={C.green}
            />
            <div style={{ marginTop: 16 }}>
              <ActionButton emoji="⏰" label="Open my schedules" color={C.green} pressAt={clickOpen} />
            </div>
          </BotMessage>
        )}

        {showPicker && (
          <BotMessage intro={<>🗓️ <b>New schedule.</b> When should this run?</>}>
            <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
              <Reveal at={0.18 * D}><Pill text="🔁 Repeating" active /></Reveal>
              <Reveal at={0.2 * D}><Pill text="1️⃣ Just once" /></Reveal>
            </div>
            <div style={{ display: "flex", gap: 30 }}>
              <Reveal at={0.28 * D}><Dropdown label="How often?" value="Every weekday" /></Reveal>
              <Reveal at={0.34 * D}><Dropdown label="What time? (Manila)" value="9:00 AM" /></Reveal>
            </div>
            <Reveal at={0.4 * D} style={{ marginTop: 22 }}>
              <ActionButton emoji="✅" label="Set the task" color={C.green} />
            </Reveal>
          </BotMessage>
        )}

        {showConfirm && (
          <BotMessage intro={<>Here's the plan — look right?</>}>
            <div style={{ background: C.card, borderLeft: `4px solid ${frame < confirmClick ? C.yellow : C.green}`, borderRadius: 8, padding: "20px 24px", width: 660 }}>
              <div style={{ color: C.textHi, fontSize: SIZES.ui + 4, fontWeight: 600, lineHeight: 1.4 }}>
                📅 Every weekday at <b>9:00 AM</b> — summarize my unread emails.
              </div>
              <div style={{ color: C.muted, fontSize: SIZES.uiSm, marginTop: 8 }}>Times run in Manila · GMT+8 · results to your private thread</div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              {frame < confirmClick ? (
                <>
                  <ActionButton emoji="✅" label="Confirm" color={C.green} pressAt={confirmClick} />
                  <ActionButton emoji="✖" label="Cancel" color={C.input} />
                </>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(1 - doneSpring) * 10}px)` }}>
                  <div style={{ background: "rgba(36,128,70,0.18)", border: `1px solid ${C.green}`, color: C.text, borderRadius: 8, padding: "11px 18px", fontSize: SIZES.ui, fontWeight: 600 }}>✅ Scheduled — running automatically</div>
                  <div style={{ background: C.codeBg, border: `1px solid ${C.divider}`, color: C.muted, borderRadius: 999, padding: "9px 16px", fontSize: SIZES.uiSm, fontWeight: 600 }}>no cron syntax ✨</div>
                </div>
              )}
            </div>
          </BotMessage>
        )}
      </DiscordFrame>

      {frame < 0.16 * D && <Cursor from={[1300, 820]} to={[640, 525]} moveStart={0.02 * D} moveEnd={clickOpen - 2} clickAt={clickOpen} />}
      {showConfirm && frame < confirmClick && <Cursor from={[1300, 820]} to={[592, 400]} moveStart={0.66 * D} moveEnd={confirmClick - 2} clickAt={confirmClick} />}

      <ClickSfx at={clickOpen} />
      <ClickSfx at={confirmClick} src="audio/sfx-pop.wav" />

      {frame >= modalIn && frame < modalOut && (
        <Modal title="What should it do?" fields={[{ label: "Task", value: "summarize my unread emails", typeStart: modalIn + 8 }]} appearAt={modalIn} submitLabel="Confirm" />
      )}

      {/* plain-English callouts */}
      <Callout text="🔁 Choose how often — like every weekday" x={912} y={478} side="right" appearAt={0.3 * D} until={modalIn} />
      <Callout text="✍️ Say the job in plain words — no codes" x={700} y={560} side="left" appearAt={modalIn + 10} until={modalOut} accent={C.accentB} />
      <Callout text="✅ It shows you the plan first — you just confirm" x={700} y={335} side="top" appearAt={0.64 * D} until={confirmClick} accent={C.green} />
    </AbsoluteFill>
  );
};
