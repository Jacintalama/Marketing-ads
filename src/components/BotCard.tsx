import React from "react";
import { C, SIZES } from "../theme";
import { UI_FONT, MONO_FONT } from "../fonts";
import { useGlobalFrame } from "../motion";

// The bot's embed card: bold title + a monospace "terminal" block + muted footer,
// with a colored left border — matching the real AIUI panels. Floats subtly in 3D
// above the panel and pulses with the beat.
export const BotCard: React.FC<{
  title: string;
  lines: string[];
  footer?: string;
  accent?: string;
  width?: number;
}> = ({ title, lines, footer, accent = C.accentB, width = 600 }) => {
  const f = useGlobalFrame();
  const liftZ = Math.sin(f * 0.03) * 10;
  const tilt = Math.sin(f * 0.024) * 1.1;
  return (
  <div style={{ perspective: 1100 }}>
  <div
    style={{
      background: C.card,
      borderLeft: `4px solid ${accent}`,
      borderRadius: 6,
      padding: "18px 20px",
      width,
      fontFamily: UI_FONT,
      transformStyle: "preserve-3d",
      transform: `translateZ(${liftZ}px) rotateX(${tilt}deg)`,
      boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
    }}
  >
    <div style={{ color: C.textHi, fontWeight: 700, fontSize: SIZES.ui + 5, marginBottom: 12 }}>
      {title}
    </div>
    <div
      style={{
        background: C.codeBg,
        borderRadius: 6,
        padding: "14px 16px",
        fontFamily: MONO_FONT,
        fontSize: SIZES.code,
        color: "#b5bac1",
        lineHeight: 1.75,
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
    {footer && (
      <div style={{ color: C.muted, fontSize: SIZES.small, marginTop: 12, fontWeight: 500 }}>
        {footer}
      </div>
    )}
  </div>
  </div>
  );
};
