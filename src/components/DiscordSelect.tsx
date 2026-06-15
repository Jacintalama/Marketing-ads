import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";

type Opt = { emoji?: string; label: string };

// A recreated Discord select-menu (dropdown). With openAt/pickAt set, the option
// list springs open, the chosen option highlights, then the menu collapses showing
// the selection. Without openAt it renders as a static closed placeholder (used for
// the "Your apps" menu). Frame-driven only.
export const DiscordSelect: React.FC<{
  placeholder: string;
  options?: Opt[];
  openAt?: number;
  pickAt?: number;
  pickedIndex?: number;
  width?: number;
}> = ({ placeholder, options = [], openAt, pickAt, pickedIndex = 0, width = 460 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const canAnimate = openAt != null && pickAt != null;
  const listVisible = canAnimate && frame >= (openAt as number) && frame < (pickAt as number) + 11;
  const picked = canAnimate && frame >= (pickAt as number) + 6;

  const expand = canAnimate ? spring({ frame: frame - (openAt as number), fps, config: { damping: 200 }, durationInFrames: 10 }) : 0;
  const collapse = canAnimate
    ? interpolate(frame, [(pickAt as number) + 4, (pickAt as number) + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;
  const listScale = Math.min(expand, collapse);

  const sel = picked ? options[pickedIndex] : undefined;
  const boxLabel = sel ? `${sel.emoji ? sel.emoji + " " : ""}${sel.label}` : placeholder;

  return (
    <div style={{ width, position: "relative", fontFamily: UI_FONT }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: C.input,
          border: `1px solid ${listVisible ? C.blurple : C.divider}`,
          borderRadius: 6,
          padding: "13px 16px",
          color: sel ? C.text : C.muted,
          fontSize: SIZES.ui,
        }}
      >
        <span>{boxLabel}</span>
        <span style={{ color: C.muted, display: "inline-block", transform: `rotate(${listVisible ? 180 : 0}deg)` }}>▾</span>
      </div>

      {listVisible && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            width: "100%",
            background: C.codeBg,
            border: `1px solid ${C.divider}`,
            borderRadius: 6,
            overflow: "hidden",
            transformOrigin: "top",
            transform: `scaleY(${listScale})`,
            opacity: listScale,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
            zIndex: 30,
          }}
        >
          {options.map((opt, i) => {
            const hi = i === pickedIndex && frame >= (pickAt as number) && frame < (pickAt as number) + 12;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 16px",
                  background: hi ? "rgba(88,101,242,0.28)" : "transparent",
                  color: hi ? C.textHi : C.text,
                  fontSize: SIZES.ui,
                }}
              >
                {opt.emoji && <span style={{ fontSize: SIZES.ui + 2 }}>{opt.emoji}</span>}
                {opt.label}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
