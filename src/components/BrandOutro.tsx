import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { BrandMark } from "./BrandMark";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";

// Closing card: logo, tagline, and the URL pill.
export const BrandOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 24 });
  const tagOpacity = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pillOpacity = interpolate(frame, [28, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const driftX = interpolate(frame, [0, 160], [10, -10]);
  const rotY = interpolate(s, [0, 1], [38, 0]);
  const bob = Math.sin(frame * 0.045) * 4;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${50 + driftX}% 42%, #1a1d2e 0%, ${C.brandBg} 62%)`,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 30,
        fontFamily: UI_FONT,
        perspective: 1200,
      }}
    >
      <div style={{ transformStyle: "preserve-3d", transform: `translateY(${bob}px) scale(${0.86 + s * 0.14}) rotateY(${rotY}deg)` }}>
        <BrandMark size={160} />
      </div>
      <div
        style={{
          color: C.text,
          fontSize: SIZES.h2 - 8,
          fontWeight: 500,
          textAlign: "center",
          maxWidth: 1080,
          opacity: tagOpacity,
          lineHeight: 1.25,
        }}
      >
        Your team&apos;s AI, right where your team already works.
      </div>
      <div
        style={{
          color: "#fff",
          fontSize: SIZES.body,
          fontWeight: 700,
          backgroundImage: BRAND_GRADIENT,
          padding: "14px 34px",
          borderRadius: 999,
          opacity: pillOpacity,
          letterSpacing: 0.3,
        }}
      >
        ai-ui.coolestdomain.win
      </div>
    </AbsoluteFill>
  );
};
