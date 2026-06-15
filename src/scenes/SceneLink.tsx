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

const Toast: React.FC<{ appearAt: number; emoji: string; text: string; top: number; accent?: string }> = ({ appearAt, emoji, text, top, accent = C.green }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - appearAt, fps, config: { damping: 200 }, durationInFrames: 16 });
  const o = interpolate(frame, [appearAt, appearAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 430,
        top,
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: C.card,
        borderLeft: `4px solid ${accent}`,
        borderRadius: 8,
        padding: "16px 22px",
        fontFamily: UI_FONT,
        color: C.text,
        fontSize: SIZES.ui,
        opacity: o,
        transform: `translateY(${(1 - s) * 18}px)`,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      }}
    >
      <span style={{ fontSize: 26 }}>{emoji}</span>
      <span>{text}</span>
    </div>
  );
};

export const SceneLink: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D } = useVideoConfig();
  const frame = useCurrentFrame();
  const click = 0.24 * D;
  const modalIn = 0.3 * D;
  const modalOut = 0.56 * D;
  const showModal = frame >= modalIn && frame < modalOut;
  const ownershipOpacity = interpolate(frame, [0.84 * D, 0.92 * D], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: UI_FONT }}>
      <DiscordFrame channel="recruiting" topic="Find engineers and send outreach with AIUI">
        <BotMessage intro={<>🎯 <b>Recruiting Outreach.</b> Link your account so everything you create is truly yours.</>}>
          <BotCard
            title="🎯 AIUI · RECRUITING"
            lines={["> describe the role + paste a job description", "> source: github + web search", "> emails sent to those with a public address", "> everyone saved to your google sheet"]}
            footer="AIUI · outreach unit"
            accent={C.green}
          />
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <ActionButton emoji="🔍" label="Find Engineers" color={C.green} />
            <ActionButton emoji="🔗" label="Link my account" color={C.blurple} pressAt={click} />
          </div>
        </BotMessage>

        {/* approval + ownership beats (after the modal) */}
        {frame >= modalOut && (
          <>
            <Toast appearAt={modalOut + 2} emoji="📨" text="Request sent — an admin will review it shortly." top={560} accent={C.yellow} />
            <Toast appearAt={0.76 * D} emoji="🎉" text="You're in! Everything you make is now yours." top={650} accent={C.green} />
            <div style={{ position: "absolute", left: 430, top: 740, display: "flex", gap: 10, opacity: ownershipOpacity }}>
              {["your apps", "your schedules", "your contacts"].map((t) => (
                <div key={t} style={{ background: "rgba(36,128,70,0.16)", border: `1px solid ${C.green}`, color: C.text, borderRadius: 999, padding: "7px 16px", fontSize: SIZES.uiSm, fontWeight: 600 }}>
                  ✓ {t}
                </div>
              ))}
            </div>
          </>
        )}
      </DiscordFrame>

      <ClickSfx at={click} />
      <ClickSfx at={0.76 * D} src="audio/sfx-pop.wav" />

      {/* cursor moves to the Link button, then clicks */}
      {frame < modalIn && (
        <Cursor from={[1320, 820]} to={[820, 525]} moveStart={0.08 * D} moveEnd={0.22 * D} clickAt={click} />
      )}

      {showModal && (
        <Modal
          title="Link your account"
          fields={[{ label: "Work email", value: "maya@northwind.co", typeStart: modalIn + 8 }]}
          appearAt={modalIn}
          submitLabel="Submit"
        />
      )}

      {/* plain-English callouts */}
      <Callout text="👆 Just one tap to begin" x={905} y={520} side="right" appearAt={0.06 * D} until={modalIn} />
      <Callout text="📧 Only your work email — that's it" x={700} y={560} side="left" appearAt={modalIn + 10} until={modalOut} accent={C.accentB} />
      <Callout text="🔒 From now on, everything you make is yours" x={690} y={845} side="right" appearAt={0.86 * D} until={D} accent={C.green} />
    </AbsoluteFill>
  );
};
