import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";
import { ChannelSidebar } from "./ChannelSidebar";
import { GlowBackdrop, ParticleField } from "./ParticleField";
import { useFloat3D } from "../motion";

// The Discord window chrome: server rail + channel sidebar + channel header +
// message area (children) + a (decorative) composer. Enters with a cinematic 3D
// tilt that springs flat (~0.6s) for legibility, then a faint depth drift.
export const DiscordFrame: React.FC<{
  channel: string;
  topic?: string;
  highlightCycle?: boolean;
  children: React.ReactNode;
}> = ({ channel, topic, highlightCycle, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 22 });
  const rotY = interpolate(s, [0, 1], [-4, 0]);
  const rotX = interpolate(s, [0, 1], [3, 0]);
  const z = interpolate(s, [0, 1], [-120, 0]);
  const scale = interpolate(s, [0, 1], [0.97, 1]);
  // continuous 3D float so the window lives as a floating panel (never static)
  const float = useFloat3D(1, 1);
  return (
  <AbsoluteFill style={{ background: C.appBg, alignItems: "center", justifyContent: "center", fontFamily: UI_FONT, perspective: 1700 }}>
    <GlowBackdrop />
    <ParticleField count={14} color={C.blurple} opacity={0.06} />
    <div
      style={{
        width: 1720,
        height: 960,
        display: "flex",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 36px 90px rgba(0,0,0,0.55)",
        border: "1px solid rgba(0,0,0,0.4)",
        transformStyle: "preserve-3d",
        transform: `translateZ(${z}px) translateY(${float.y}px) rotateX(${rotX + float.rotX}deg) rotateY(${rotY + float.rotY}deg) scale(${scale})`,
      }}
    >
      {/* server rail */}
      <div style={{ width: 76, background: C.rail, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 14, gap: 12 }}>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 16,
            background: C.blurple,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          as
        </div>
        <div style={{ width: 32, height: 2, background: C.divider, borderRadius: 2 }} />
      </div>

      <ChannelSidebar active={channel} highlightCycle={highlightCycle} />

      {/* chat column */}
      <div style={{ flex: 1, background: C.chat, display: "flex", flexDirection: "column" }}>
        <div
          style={{
            height: 60,
            borderBottom: `1px solid ${C.divider}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 22px",
            color: C.textHi,
            fontWeight: 700,
            fontSize: SIZES.ui + 2,
          }}
        >
          <span style={{ color: C.hash, fontSize: 26, fontWeight: 400 }}>#</span>
          {channel}
          {topic && (
            <>
              <span style={{ width: 1, height: 22, background: C.divider, margin: "0 8px" }} />
              <span style={{ color: C.muted, fontWeight: 400, fontSize: SIZES.uiSm }}>{topic}</span>
            </>
          )}
        </div>
        <div style={{ flex: 1, padding: 28, position: "relative", overflow: "hidden" }}>{children}</div>
        <div
          style={{
            margin: "0 22px 22px",
            height: 50,
            background: C.input,
            borderRadius: 9,
            display: "flex",
            alignItems: "center",
            padding: "0 18px",
            color: C.hash,
            fontSize: SIZES.uiSm,
          }}
        >
          Message #{channel}
        </div>
      </div>
    </div>
  </AbsoluteFill>
  );
};
