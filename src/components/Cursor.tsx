import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

// Animated pointer. Eases from `from` to `to` between moveStart/moveEnd, with an
// optional click ripple at `clickAt`. Coordinates are within the 1920x1080 frame.
export const Cursor: React.FC<{
  from: [number, number];
  to: [number, number];
  moveStart: number;
  moveEnd: number;
  clickAt?: number;
}> = ({ from, to, moveStart, moveEnd, clickAt }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [moveStart, moveEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const x = interpolate(t, [0, 1], [from[0], to[0]]);
  const y = interpolate(t, [0, 1], [from[1], to[1]]);
  const pulse =
    clickAt == null
      ? 0
      : interpolate(frame, [clickAt, clickAt + 7, clickAt + 16], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 60, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          width: 70,
          height: 70,
          left: -35,
          top: -35,
          borderRadius: 35,
          border: "3px solid rgba(255,255,255,0.85)",
          transform: `scale(${0.35 + pulse})`,
          opacity: pulse,
        }}
      />
      <svg width="30" height="30" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }}>
        <path d="M4 2 L4 18 L8 14 L11 21 L14 19.7 L11 13 L17 13 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
