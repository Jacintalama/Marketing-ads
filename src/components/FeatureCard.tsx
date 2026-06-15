import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";
import { Card3D } from "./Card3D";
import { useSceneFade } from "../scenes/useSceneFade";

// Floating parallax blobs that make the background feel alive (different depths
// drift at different speeds). All frame-driven.
const Blobs: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const blobs = [
    { x: 16, y: 22, size: 360, color: accent, depth: 0.5, sp: 0.012 },
    { x: 74, y: 30, size: 300, color: C.accentA, depth: 0.8, sp: -0.016 },
    { x: 60, y: 74, size: 420, color: accent, depth: 0.35, sp: 0.009 },
    { x: 30, y: 70, size: 260, color: C.accentB, depth: 1.0, sp: -0.011 },
  ];
  return (
    <AbsoluteFill>
      {blobs.map((b, i) => {
        const dx = Math.sin(frame * b.sp + i) * 40 * b.depth;
        const dy = Math.cos(frame * b.sp * 0.8 + i) * 30 * b.depth;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.size,
              height: b.size,
              marginLeft: -b.size / 2,
              marginTop: -b.size / 2,
              borderRadius: "50%",
              background: b.color,
              opacity: 0.16,
              filter: "blur(70px)",
              transform: `translate(${dx}px, ${dy}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const FeatureCard: React.FC<{
  icon: string;
  title: string;
  explanation: string;
  accent?: string;
}> = ({ icon, title, explanation, accent = C.accentB }) => {
  const fade = useSceneFade();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // staggered reveals: icon → title → explanation
  const titleS = spring({ frame: frame - 22, fps, config: { damping: 200 }, durationInFrames: 18 });
  const titleY = interpolate(titleS, [0, 1], [40, 0]);
  const titleRotX = interpolate(titleS, [0, 1], [35, 0]);
  const titleOpacity = interpolate(frame, [22, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const explOpacity = interpolate(frame, [40, 58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const explY = interpolate(frame, [40, 58], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  // continuous slow, smooth 3D oscillation of the icon tile
  const iconWobble = Math.sin(frame * 0.05) * 7;
  const shadowScale = 1 + Math.sin(frame * 0.06) * 0.06;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #15182a 0%, ${C.brandBg} 65%)`, fontFamily: UI_FONT, opacity: fade }}>
      <Blobs accent={accent} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34 }}>
        {/* 3D icon tile */}
        <Card3D startAt={4} fromRotateY={90} fromRotateX={0} fromZ={-120} settleFrames={20} perspective={1000}>
          <div style={{ position: "relative", width: 200, height: 200 }}>
            {/* grounding shadow */}
            <div
              style={{
                position: "absolute",
                bottom: -26,
                left: "50%",
                width: 150,
                height: 26,
                marginLeft: -75,
                background: "rgba(0,0,0,0.5)",
                filter: "blur(16px)",
                borderRadius: "50%",
                transform: `scaleX(${shadowScale})`,
              }}
            />
            <div
              style={{
                width: 200,
                height: 200,
                borderRadius: 44,
                background: "linear-gradient(160deg, #2a2d3a, #1a1c26)",
                border: "2px solid transparent",
                backgroundImage: `linear-gradient(160deg, #2a2d3a, #1a1c26), ${BRAND_GRADIENT}`,
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 104,
                boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 60px ${accent}33`,
                transform: `rotateY(${iconWobble}deg)`,
              }}
            >
              {icon}
            </div>
          </div>
        </Card3D>

        {/* title */}
        <div
          style={{
            fontSize: SIZES.h1,
            fontWeight: 700,
            letterSpacing: -1,
            backgroundImage: BRAND_GRADIENT,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            opacity: titleOpacity,
            transform: `perspective(800px) translateY(${titleY}px) rotateX(${titleRotX}deg)`,
          }}
        >
          {title}
        </div>

        {/* explanation */}
        <div
          style={{
            fontSize: SIZES.body,
            color: C.text,
            fontWeight: 500,
            maxWidth: 1100,
            textAlign: "center",
            lineHeight: 1.35,
            opacity: explOpacity,
            transform: `translateY(${explY}px)`,
          }}
        >
          {explanation}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
