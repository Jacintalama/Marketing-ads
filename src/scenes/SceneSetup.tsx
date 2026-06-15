import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { DiscordFrame } from "../components/DiscordFrame";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";
import { useSceneFade } from "./useSceneFade";

const FEATURES = [
  { emoji: "🚀", name: "App Builder", desc: "build web apps from a sentence" },
  { emoji: "⏰", name: "Scheduler", desc: "automate any task on a schedule" },
  { emoji: "🔍", name: "Recruiting", desc: "find & email engineers" },
];

// Feature chip: flips in on a 3D axis, then keeps a gentle continuous float.
const Chip: React.FC<{ at: number; f: (typeof FEATURES)[number]; i: number }> = ({ at, f, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: 20 });
  const o = interpolate(frame, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotY = interpolate(s, [0, 1], [-82, 0]);
  const z = interpolate(s, [0, 1], [-180, 0]);
  const float = Math.sin((frame - at) * 0.05 + i * 1.2) * 6;
  const iconFloat = Math.sin((frame - at) * 0.05 + i * 1.2) * 4; // gentle smooth bob (no pumping, no glyph clipping)
  return (
    <div style={{ perspective: 900 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: C.card,
          border: `1px solid ${C.divider}`,
          borderRadius: 14,
          padding: "18px 24px",
          width: 480,
          opacity: o,
          transformStyle: "preserve-3d",
          transform: `translateZ(${z}px) translateY(${float}px) rotateY(${rotY}deg)`,
          boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 42,
            lineHeight: 1,
            transform: `translateY(${iconFloat}px)`,
          }}
        >
          {f.emoji}
        </div>
        <div>
          <div style={{ color: C.textHi, fontWeight: 700, fontSize: SIZES.body - 4 }}>{f.name}</div>
          <div style={{ color: C.muted, fontSize: SIZES.uiSm }}>{f.desc}</div>
        </div>
      </div>
    </div>
  );
};

export const SceneSetup: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const platformsOpacity = interpolate(frame, [0.1 * D, 0.1 * D + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 3D punch for the headline
  const headS = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 16 });
  const headZ = interpolate(headS, [0, 1], [-180, 0]);
  const headRotX = interpolate(headS, [0, 1], [34, 0]);
  const headFloat = Math.sin(frame * 0.045) * 4;
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <DiscordFrame channel="app-builder" highlightCycle topic="One bot for your whole team">
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, paddingLeft: 40, fontFamily: UI_FONT, perspective: 1000 }}>
          <div
            style={{
              fontSize: SIZES.h2,
              fontWeight: 700,
              transformStyle: "preserve-3d",
              transform: `translateZ(${headZ}px) translateY(${headFloat}px) rotateX(${headRotX}deg)`,
            }}
          >
            Meet{" "}
            <span style={{ backgroundImage: BRAND_GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>AIUI</span>
          </div>
          {FEATURES.map((f, i) => (
            <Chip key={f.name} at={(0.18 + i * 0.16) * D} f={f} i={i} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 20, right: 24, display: "flex", gap: 10, opacity: platformsOpacity, fontFamily: UI_FONT }}>
          {["Discord", "Slack"].map((p) => (
            <div key={p} style={{ background: "rgba(88,101,242,0.16)", color: C.text, border: `1px solid ${C.blurple}`, borderRadius: 999, padding: "7px 16px", fontSize: SIZES.uiSm, fontWeight: 600 }}>
              ✓ {p}
            </div>
          ))}
        </div>
      </DiscordFrame>
    </AbsoluteFill>
  );
};
