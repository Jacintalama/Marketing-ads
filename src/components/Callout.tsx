import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";

type Side = "left" | "right" | "top" | "bottom";

// A friendly "tip" annotation: a bright pill with a connector pointing at a target
// point (x,y in the 1920x1080 frame, same space as <Cursor>). Springs in from the
// target, floats gently, and fades out at `until`. All frame-driven — no CSS
// transitions. Used to explain buttons/steps for a non-technical viewer.
export const Callout: React.FC<{
  text: string;
  x: number;
  y: number;
  side?: Side;
  appearAt: number;
  until?: number;
  accent?: string;
}> = ({ text, x, y, side = "right", appearAt, until, accent = C.yellow }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const end = until ?? durationInFrames;
  const o = interpolate(frame, [appearAt, appearAt + 9, end - 10, end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0.001) return null;

  const inS = spring({ frame: frame - appearAt, fps, config: { damping: 200, mass: 0.6 }, durationInFrames: 16 });
  const sc = 0.7 + 0.3 * inS;
  const slide = (1 - inS) * 16; // start a touch closer to the target, then settle
  const float = Math.sin((frame - appearAt) * 0.06) * 3;
  const gap = 46;

  // pill placement relative to the anchor at (x,y)
  let pillTransform = "";
  let pillTopLeft: React.CSSProperties = {};
  let origin = "center center";
  if (side === "right") {
    pillTopLeft = { left: gap, top: 0 };
    pillTransform = `translateY(-50%) translate(${-slide}px, ${float}px) scale(${sc})`;
    origin = "left center";
  } else if (side === "left") {
    pillTopLeft = { left: -gap, top: 0 };
    pillTransform = `translate(-100%, -50%) translate(${slide}px, ${float}px) scale(${sc})`;
    origin = "right center";
  } else if (side === "top") {
    pillTopLeft = { left: 0, top: -gap };
    pillTransform = `translate(-50%, -100%) translate(0, ${-slide + float}px) scale(${sc})`;
    origin = "center bottom";
  } else {
    pillTopLeft = { left: 0, top: gap };
    pillTransform = `translate(-50%, 0) translate(0, ${-slide + float}px) scale(${sc})`;
    origin = "center top";
  }

  // connector line from the anchor toward the pill
  const horiz = side === "left" || side === "right";
  const connector: React.CSSProperties = horiz
    ? {
        left: side === "right" ? 9 : -(gap - 4),
        top: -2,
        width: gap - 13,
        height: 4,
      }
    : {
        left: -2,
        top: side === "bottom" ? 9 : -(gap - 4),
        width: 4,
        height: gap - 13,
      };

  // pulsing target ring
  const ringPulse = 1 + Math.sin(frame * 0.18) * 0.18;

  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 55, pointerEvents: "none", opacity: o, fontFamily: UI_FONT }}>
      {/* pulsing ring + dot on the target */}
      <div
        style={{
          position: "absolute",
          width: 30,
          height: 30,
          left: -15,
          top: -15,
          borderRadius: 15,
          border: `2px solid ${accent}`,
          opacity: 0.6,
          transform: `scale(${ringPulse})`,
        }}
      />
      <div style={{ position: "absolute", width: 12, height: 12, left: -6, top: -6, borderRadius: 6, background: accent }} />

      {/* connector */}
      <div style={{ position: "absolute", borderRadius: 3, background: accent, ...connector }} />

      {/* the pill */}
      <div
        style={{
          position: "absolute",
          transformOrigin: origin,
          transform: pillTransform,
          ...pillTopLeft,
          // size to the text (so it doesn't collapse to one word per line inside the
          // zero-width anchor), wrapping only once it would exceed maxWidth
          width: "max-content",
          maxWidth: 440,
          background: "linear-gradient(180deg,#fffdf6,#fdeecb)",
          color: "#1b1d23",
          border: `2px solid ${accent}`,
          borderRadius: 14,
          padding: "13px 19px",
          fontWeight: 700,
          fontSize: SIZES.uiSm + 5,
          lineHeight: 1.3,
          boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
