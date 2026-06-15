import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";

// A Discord-style action button. Pass `pressAt` (scene-relative frame) to play a
// quick press + glow at that moment. All motion via interpolate (no CSS transitions).
export const ActionButton: React.FC<{
  label: string;
  color?: string;
  emoji?: string;
  pressAt?: number;
}> = ({ label, color = C.green, emoji, pressAt }) => {
  const frame = useCurrentFrame();
  const press =
    pressAt == null
      ? 0
      : interpolate(frame, [pressAt, pressAt + 4, pressAt + 9], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.ease,
        });
  const scale = 1 - 0.07 * press;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        background: color,
        color: "#fff",
        fontFamily: UI_FONT,
        fontSize: SIZES.ui,
        fontWeight: 600,
        padding: "12px 20px",
        borderRadius: 8,
        transform: `scale(${scale})`,
        boxShadow: press > 0.05 ? `0 0 0 ${4 + press * 4}px rgba(88,101,242,0.35)` : "none",
        whiteSpace: "nowrap",
      }}
    >
      {emoji && <span style={{ fontSize: SIZES.ui + 2 }}>{emoji}</span>}
      {label}
    </div>
  );
};
