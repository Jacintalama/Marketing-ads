import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

// Wraps a whole scene in a cinematic 3D "camera push": the scene glides in from
// the right (translateX + scale + slight rotateY depth) and pushes off to the
// left as the next scene arrives. Consistent direction => one continuous camera
// move through the story, never a hard cut. Used by MarketingVideo around every
// scene. Audio stays on <Series> so it remains sample-synced.
export const SceneMotion: React.FC<{ children: React.ReactNode; isLast?: boolean; isFirst?: boolean }> = ({ children, isLast, isFirst }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const IN = 18;
  const OUT = 16;

  const inS = spring({ frame, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: IN });
  // The first scene shouldn't slide in from the side (nothing precedes it) — it
  // just appears and lets its own internal animation play.
  const inX = isFirst ? 0 : interpolate(inS, [0, 1], [240, 0]);
  const inScale = isFirst ? 1 : interpolate(inS, [0, 1], [0.9, 1]);
  const inRotY = isFirst ? 0 : interpolate(inS, [0, 1], [9, 0]);
  const inO = isFirst ? 1 : interpolate(frame, [0, IN * 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const outProg = isLast ? 0 : interpolate(frame, [D - OUT, D], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const outX = interpolate(outProg, [0, 1], [0, -280]);
  const outScale = interpolate(outProg, [0, 1], [1, 0.9]);
  const outRotY = interpolate(outProg, [0, 1], [0, -9]);
  const outO = interpolate(outProg, [0, 1], [1, 0]);

  return (
    <AbsoluteFill style={{ perspective: 1800 }}>
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `translateX(${inX + outX}px) scale(${inScale * outScale}) rotateY(${inRotY + outRotY}deg)`,
          opacity: Math.min(inO, outO),
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
