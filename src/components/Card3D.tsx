import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

// A reusable cinematic CSS-3D wrapper. Children enter with a 3D tilt that springs
// flat, then (optionally) keep a gentle floating bob. All frame-driven — no CSS
// transitions/animations (per Remotion rules). Pure transforms, so it renders
// identically every frame.
export const Card3D: React.FC<{
  children: React.ReactNode;
  startAt?: number;
  fromRotateY?: number;
  fromRotateX?: number;
  fromZ?: number;
  settleFrames?: number;
  float?: boolean;
  floatAmount?: number;
  floatSpeed?: number;
  perspective?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  startAt = 0,
  fromRotateY = -16,
  fromRotateX = 8,
  fromZ = -240,
  settleFrames = 22,
  float = false,
  floatAmount = 10,
  floatSpeed = 0.06,
  perspective = 1400,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - startAt, fps, config: { damping: 200 }, durationInFrames: settleFrames });
  const rotY = interpolate(s, [0, 1], [fromRotateY, 0]);
  const rotX = interpolate(s, [0, 1], [fromRotateX, 0]);
  const z = interpolate(s, [0, 1], [fromZ, 0]);
  const opacity = interpolate(frame, [startAt, startAt + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = float ? Math.sin((frame - startAt) * floatSpeed) * floatAmount : 0;
  return (
    <div style={{ perspective, ...style }}>
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `translateZ(${z}px) translateY(${bob}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          opacity,
        }}
      >
        {children}
      </div>
    </div>
  );
};
