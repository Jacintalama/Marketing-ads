import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { SIZES } from "../theme";
import { UI_FONT } from "../fonts";

// A small browser window mock used to reveal a "published" app. Springs in.
export const MiniBrowser: React.FC<{ url: string; appearAt: number; children: React.ReactNode; width?: number; height?: number }> = ({
  url,
  appearAt,
  children,
  width = 520,
  height = 330,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - appearAt, fps, config: { damping: 200 }, durationInFrames: 18 });
  const o = interpolate(frame, [appearAt, appearAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 12,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        opacity: o,
        transform: `scale(${0.9 + s * 0.1})`,
        fontFamily: UI_FONT,
      }}
    >
      <div style={{ height: 38, background: "#e9eaed", display: "flex", alignItems: "center", gap: 8, padding: "0 14px" }}>
        <div style={{ display: "flex", gap: 7 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
          ))}
        </div>
        <div style={{ flex: 1, background: "#fff", borderRadius: 6, margin: "0 8px", padding: "4px 12px", color: "#5a5f66", fontSize: SIZES.small }}>
          🔒 {url}
        </div>
      </div>
      <div style={{ width: "100%", height: height - 38 }}>{children}</div>
    </div>
  );
};

// A simple portfolio page shown inside the MiniBrowser.
export const PortfolioMock: React.FC = () => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#0f172a,#1e293b)", color: "#fff", fontFamily: UI_FONT, padding: "26px 30px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
      <div style={{ fontWeight: 700, fontSize: 20, color: "#a5b4fc" }}>Maya R.</div>
      <div style={{ display: "flex", gap: 16, color: "#cbd5e1", fontSize: 13 }}>
        <span>Work</span>
        <span>About</span>
        <span>Contact</span>
      </div>
    </div>
    <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.15, marginBottom: 10 }}>
      UX Designer crafting
      <br />
      <span style={{ color: "#7dd3fc" }}>calm, useful products.</span>
    </div>
    <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 20, maxWidth: 360 }}>
      10 years turning complex flows into interfaces people love.
    </div>
    <div style={{ display: "flex", gap: 12 }}>
      {["Case study", "Resume"].map((b, i) => (
        <div key={b} style={{ background: i === 0 ? "#6366f1" : "transparent", border: "1px solid #6366f1", color: "#fff", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600 }}>
          {b}
        </div>
      ))}
    </div>
  </div>
);
