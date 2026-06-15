import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MONO_FONT } from "../fonts";

// Floating code-symbol particles drifting with parallax. Deterministic (seeded by
// index, no Math.random) so it renders identically every frame — just lively.
const SYMBOLS = ["</>", "{ }", "( )", "=>", "⚡", "#", "λ", "//", "[ ]", "*", "&&", "::"];

const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x); // 0..1
};

export const ParticleField: React.FC<{ count?: number; color?: string; opacity?: number }> = ({
  count = 22,
  color = "#5865f2",
  opacity = 0.18,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: MONO_FONT }}>
      {Array.from({ length: count }).map((_, i) => {
        const bx = seeded(i, 1) * 100; // base x %
        const by = seeded(i, 2) * 100; // base y %
        const depth = 0.4 + seeded(i, 3) * 1.0; // parallax depth
        const size = 18 + seeded(i, 4) * 40;
        const sym = SYMBOLS[Math.floor(seeded(i, 5) * SYMBOLS.length)];
        const drift = (frame * (0.15 + seeded(i, 6) * 0.25) * depth) % 130; // slow upward drift, wraps
        const y = (by - drift + 130) % 130 - 15; // keep within view, wrap
        const sway = Math.sin(frame * 0.02 + i) * 14 * depth;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${bx}%`,
              top: `${y}%`,
              transform: `translateX(${sway}px)`,
              color,
              fontSize: size,
              fontWeight: 500,
              opacity: opacity * depth,
              filter: depth < 0.7 ? "blur(2px)" : "none",
              userSelect: "none",
            }}
          >
            {sym}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Slow-drifting radial glows — a subtle living backdrop (e.g. behind the Discord demos).
export const GlowBackdrop: React.FC<{ a?: string; b?: string }> = ({ a = "#5865f2", b = "#00c2a8" }) => {
  const frame = useCurrentFrame();
  const g1x = 30 + Math.sin(frame * 0.012) * 12;
  const g1y = 35 + Math.cos(frame * 0.01) * 10;
  const g2x = 72 + Math.cos(frame * 0.009) * 12;
  const g2y = 68 + Math.sin(frame * 0.011) * 10;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${g1x}% ${g1y}%, ${a}22 0%, transparent 42%), radial-gradient(circle at ${g2x}% ${g2y}%, ${b}1f 0%, transparent 45%)`,
      }}
    />
  );
};
