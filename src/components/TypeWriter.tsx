import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

// Types out `text` starting at scene-relative frame `start`, ~cps chars/second,
// with a blinking caret. Pure frame-driven (no CSS animation).
export const TypeWriter: React.FC<{
  text: string;
  start: number;
  cps?: number;
  caret?: boolean;
  style?: React.CSSProperties;
}> = ({ text, start, cps = 26, caret = true, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = start + (text.length / cps) * fps;
  const count = Math.floor(
    interpolate(frame, [start, end], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const showCaret = caret && frame > start && Math.floor(frame / 8) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, count)}
      {showCaret ? <span style={{ opacity: 0.7 }}>▌</span> : ""}
    </span>
  );
};
