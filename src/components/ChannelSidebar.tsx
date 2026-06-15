import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { C, SIZES } from "../theme";
import { UI_FONT } from "../fonts";

type Channel = { name: string; thread?: string };
const CHANNELS: Channel[] = [
  { name: "app-builder", thread: "aiui-apps-aiui.teams" },
  { name: "cron-job", thread: "schedules-aiui.teams" },
  { name: "recruiting" },
  { name: "general" },
];

// Discord-style channel list. `active` highlights the current channel; optional
// `highlightCycle` softly pulses through app-builder/cron-job/recruiting (used in
// the setup scene to gesture at "every feature is a channel").
export const ChannelSidebar: React.FC<{
  active: string;
  highlightCycle?: boolean;
}> = ({ active, highlightCycle }) => {
  const frame = useCurrentFrame();
  const cyclePos = highlightCycle ? Math.floor((frame / 22) % 3) : -1;
  const cycleNames = ["app-builder", "cron-job", "recruiting"];
  return (
    <div style={{ width: 248, background: C.sidebar, display: "flex", flexDirection: "column", fontFamily: UI_FONT }}>
      <div
        style={{
          color: C.textHi,
          fontWeight: 700,
          fontSize: 17,
          padding: "16px 16px",
          borderBottom: `1px solid ${C.divider}`,
          boxShadow: "0 1px 0 rgba(0,0,0,0.2)",
        }}
      >
        aiui&apos;s server
      </div>
      <div style={{ padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ color: C.muted, fontSize: SIZES.small, fontWeight: 700, padding: "6px 10px", letterSpacing: 0.4 }}>
          TEXT CHANNELS
        </div>
        {CHANNELS.map((ch) => {
          const isActive = ch.name === active;
          const cycleIdx = cycleNames.indexOf(ch.name);
          const pulse =
            highlightCycle && cycleIdx >= 0 && cycleIdx === cyclePos
              ? interpolate(frame % 22, [0, 6, 16, 22], [0, 1, 1, 0], { extrapolateRight: "clamp" })
              : 0;
          const bg = isActive ? C.hover : pulse > 0 ? `rgba(88,101,242,${0.18 * pulse})` : "transparent";
          return (
            <React.Fragment key={ch.name}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  color: isActive ? C.textHi : pulse > 0 ? C.text : C.hash,
                  background: bg,
                  borderRadius: 5,
                  padding: "8px 10px",
                  fontSize: SIZES.ui,
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                <span style={{ opacity: 0.55, fontSize: SIZES.ui + 3 }}>#</span>
                {ch.name}
              </div>
              {isActive && ch.thread && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: C.muted,
                    padding: "5px 10px 5px 26px",
                    fontSize: SIZES.uiSm,
                  }}
                >
                  <span style={{ opacity: 0.5 }}>╰</span>
                  {ch.thread}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
