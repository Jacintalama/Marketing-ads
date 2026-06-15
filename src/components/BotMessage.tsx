import React from "react";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";

// A full bot chat message: avatar + "aiui-teams APP" name + timestamp, an optional
// intro line, then children (cards, buttons, lists).
export const BotMessage: React.FC<{
  intro?: React.ReactNode;
  timestamp?: string;
  children: React.ReactNode;
}> = ({ intro, timestamp = "Today at 9:41", children }) => (
  <div style={{ display: "flex", gap: 16, fontFamily: UI_FONT, maxWidth: 1180 }}>
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 23,
        background: BRAND_GRADIENT,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 22,
      }}
    >
      🤖
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <span style={{ color: C.textHi, fontWeight: 700, fontSize: SIZES.ui }}>aiui-teams</span>
        <span
          style={{
            background: C.blurple,
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            padding: "1px 6px",
            borderRadius: 4,
            letterSpacing: 0.3,
          }}
        >
          APP
        </span>
        <span style={{ color: C.muted, fontSize: SIZES.small }}>{timestamp}</span>
      </div>
      {intro && (
        <div style={{ color: C.text, fontSize: SIZES.uiSm, lineHeight: 1.5, marginBottom: 14, maxWidth: 1000 }}>
          {intro}
        </div>
      )}
      {children}
    </div>
  </div>
);
