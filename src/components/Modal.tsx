import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";
import { TypeWriter } from "./TypeWriter";

type Field = { label: string; value: string; typeStart: number };

// A Discord popup (modal). Pops in with a spring; each field types its value.
export const Modal: React.FC<{
  title: string;
  fields: Field[];
  appearAt?: number;
  submitLabel?: string;
}> = ({ title, fields, appearAt = 0, submitLabel = "Submit" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - appearAt, fps, config: { damping: 200 }, durationInFrames: 14 });
  const opacity = interpolate(frame, [appearAt, appearAt + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `rgba(0,0,0,${0.72 * opacity})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: UI_FONT,
        zIndex: 40,
      }}
    >
      <div
        style={{
          width: 620,
          background: "#313338",
          borderRadius: 10,
          padding: 28,
          boxShadow: "0 12px 40px rgba(0,0,0,0.55)",
          transform: `scale(${0.9 + s * 0.1})`,
          opacity,
        }}
      >
        <div style={{ color: C.textHi, fontWeight: 700, fontSize: 24, marginBottom: 22 }}>{title}</div>
        {fields.map((f, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <div
              style={{
                color: C.muted,
                fontSize: SIZES.small,
                textTransform: "uppercase",
                fontWeight: 700,
                letterSpacing: 0.4,
                marginBottom: 8,
              }}
            >
              {f.label}
            </div>
            <div
              style={{
                background: C.codeBg,
                border: `1px solid ${C.divider}`,
                borderRadius: 5,
                padding: "12px 14px",
                color: C.text,
                fontSize: SIZES.ui,
                minHeight: 24,
              }}
            >
              <TypeWriter text={f.value} start={f.typeStart} />
            </div>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 22 }}>
          <div
            style={{
              background: C.blurple,
              color: "#fff",
              padding: "11px 22px",
              borderRadius: 5,
              fontSize: SIZES.ui,
              fontWeight: 600,
            }}
          >
            {submitLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
