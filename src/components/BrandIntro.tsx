import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { BrandMark } from "./BrandMark";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";

// Opening brand reveal: gradient-drift background, logo springs in, tagline fades up.
export const BrandIntro: React.FC<{ tagline: string }> = ({ tagline }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 24 });
  const logoOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const tagOpacity = interpolate(frame, [16, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const driftX = interpolate(frame, [0, durationInFrames], [-12, 12]);
  const rotY = interpolate(s, [0, 1], [-40, 0]);
  const bob = Math.sin(frame * 0.05) * 4;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${50 + driftX}% 38%, #1a1d2e 0%, ${C.brandBg} 60%)`,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 26,
        fontFamily: UI_FONT,
        opacity: out,
        perspective: 1200,
      }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `translateY(${bob}px) scale(${0.82 + s * 0.18}) rotateY(${rotY}deg)`,
          opacity: logoOpacity,
        }}
      >
        <BrandMark size={150} />
      </div>
      <div style={{ color: C.muted, fontSize: SIZES.body, fontWeight: 500, opacity: tagOpacity }}>{tagline}</div>
    </AbsoluteFill>
  );
};
