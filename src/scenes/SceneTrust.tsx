import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";
import { useSceneFade } from "./useSceneFade";

const NODES = [
  { emoji: "👆", label: "You click" },
  { emoji: "🔒", label: "Signed" },
  { emoji: "🛡️", label: "API Gateway" },
  { emoji: "🤖", label: "The bot" },
  { emoji: "🧪", label: "Sandboxed AI" },
];

const PILLS = [
  { emoji: "🔑", text: "Ed25519-signed requests" },
  { emoji: "🧱", text: "Network-sandboxed agent" },
  { emoji: "🔐", text: "Your data stays yours" },
];

export const SceneTrust: React.FC = () => {
  const fade = useSceneFade();
  const { durationInFrames: D } = useVideoConfig();
  const frame = useCurrentFrame();
  // a signal sweeps across the nodes, then loops
  const sweep = interpolate(frame % 80, [0, 70], [0, NODES.length - 1], { extrapolateRight: "clamp" });
  const headingO = interpolate(frame, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 36%, #16192a 0%, ${C.brandBg} 62%)`,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 64,
        fontFamily: UI_FONT,
        opacity: fade,
      }}
    >
      <div style={{ textAlign: "center", opacity: headingO }}>
        <div style={{ fontSize: SIZES.h2, fontWeight: 700, color: C.textHi }}>
          Built to be <span style={{ backgroundImage: BRAND_GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>trusted.</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 0, perspective: 1400 }}>
        {NODES.map((n, i) => {
          const active = Math.abs(sweep - i) < 0.6;
          const glow = active ? interpolate(Math.abs(sweep - i), [0, 0.6], [1, 0]) : 0;
          const appear = interpolate(frame, [10 + i * 8, 26 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          const flip = interpolate(appear, [0, 1], [70, 0]);
          return (
            <React.Fragment key={n.label}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: appear, transformStyle: "preserve-3d", transform: `translateY(${(1 - appear) * 14}px) rotateY(${flip}deg)` }}>
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 24,
                    background: C.card,
                    border: `2px solid ${glow > 0.1 ? C.accentB : C.divider}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 42,
                    boxShadow: glow > 0.1 ? `0 0 ${20 + glow * 30}px rgba(0,194,168,${0.5 * glow})` : "none",
                  }}
                >
                  {n.emoji}
                </div>
                <div style={{ color: glow > 0.1 ? C.textHi : C.muted, fontSize: SIZES.uiSm, fontWeight: 600 }}>{n.label}</div>
              </div>
              {i < NODES.length - 1 && (
                <div style={{ width: 72, height: 3, background: C.divider, position: "relative", opacity: appear, marginTop: -22 }}>
                  <div style={{ position: "absolute", inset: 0, width: `${Math.max(0, Math.min(1, sweep - i)) * 100}%`, background: `linear-gradient(90deg,${C.accentA},${C.accentB})` }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 18 }}>
        {PILLS.map((p, i) => {
          const o = interpolate(frame, [0.5 * D + i * 8, 0.5 * D + 18 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          return (
            <div key={p.text} style={{ display: "flex", alignItems: "center", gap: 10, background: C.card, border: `1px solid ${C.divider}`, borderRadius: 999, padding: "12px 22px", color: C.text, fontSize: SIZES.ui, fontWeight: 600, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
              <span style={{ fontSize: 22 }}>{p.emoji}</span>
              {p.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
