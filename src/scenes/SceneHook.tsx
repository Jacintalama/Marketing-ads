import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { C, SIZES, BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";
import { ParticleField } from "../components/ParticleField";

const Grad: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ backgroundImage: BRAND_GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</span>
);

// A timed beat: 3D punch-in (translateZ + rotateX + scale spring), hold, then a
// quick fade/scale out so the next beat takes over — kinetic, never static.
const Beat: React.FC<{ start: number; end: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inS = spring({ frame: frame - start, fps, config: { damping: 200, mass: 0.6 }, durationInFrames: 16 });
  const o = interpolate(frame, [start, start + 8, end - 10, end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z = interpolate(inS, [0, 1], [-280, 0]);
  const rotX = interpolate(inS, [0, 1], [42, 0]);
  const scale = interpolate(inS, [0, 1], [0.82, 1]);
  // slow, smooth continuous 3D drift so the text keeps gliding cinematically
  const d = frame - start;
  const driftZ = Math.sin(d * 0.02) * 16;
  const driftRotY = Math.sin(d * 0.018 + 1) * 2.2;
  return (
    <AbsoluteFill style={{ perspective: 1100, alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: o, transformStyle: "preserve-3d", transform: `translateZ(${z + driftZ}px) rotateX(${rotX}deg) rotateY(${driftRotY}deg) scale(${scale})`, textAlign: "center" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const SceneHook: React.FC = () => {
  const { durationInFrames: D } = useVideoConfig();
  const frame = useCurrentFrame();
  const driftX = interpolate(frame, [0, D], [-8, 8]);
  // playful "NO CODE" stamp spring
  const { fps } = useVideoConfig();
  const stampS = spring({ frame: frame - 0.5 * D, fps, config: { damping: 120, mass: 0.5 }, durationInFrames: 16 });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${50 + driftX}% 38%, #181d33 0%, ${C.brandBg} 62%)`, fontFamily: UI_FONT }}>
      <ParticleField count={24} color={C.blurple} opacity={0.16} />

      {/* Beat 1 — the question opens the video directly */}
      <Beat start={0} end={0.4 * D}>
        <div style={{ color: C.textHi, fontSize: SIZES.h2, fontWeight: 700, lineHeight: 1.15 }}>
          What if anyone could build
        </div>
        <div style={{ fontSize: SIZES.h1, fontWeight: 800, lineHeight: 1.1, marginTop: 10 }}>
          <Grad>real software</Grad>
        </div>
      </Beat>

      {/* Beat 2 — the twist */}
      <Beat start={0.36 * D} end={0.66 * D}>
        <div style={{ color: C.textHi, fontSize: SIZES.h2, fontWeight: 700 }}>without writing</div>
        <div style={{ fontSize: SIZES.h1, fontWeight: 800, lineHeight: 1.1, marginTop: 6, position: "relative", display: "inline-block" }}>
          <Grad>a single line of code?</Grad>
          {/* NO CODE stamp */}
          <div
            style={{
              position: "absolute",
              right: -70,
              top: -54,
              border: `4px solid ${C.green}`,
              color: C.green,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 1,
              padding: "6px 14px",
              borderRadius: 10,
              transform: `rotate(-12deg) scale(${stampS})`,
              opacity: stampS,
            }}
          >
            NO CODE
          </div>
        </div>
      </Beat>

      {/* Beat 3 — the promise */}
      <Beat start={0.62 * D} end={D}>
        <div style={{ display: "flex", gap: 18, justifyContent: "center", marginBottom: 22 }}>
          {["No engineers.", "No waiting."].map((t) => (
            <span key={t} style={{ color: C.text, fontSize: SIZES.body, fontWeight: 600, background: C.card, border: `1px solid ${C.divider}`, borderRadius: 999, padding: "10px 22px" }}>{t}</span>
          ))}
        </div>
        <div style={{ color: C.textHi, fontSize: SIZES.h2 + 2, fontWeight: 800, lineHeight: 1.15 }}>
          Describe it <Grad>→</Grad> watch it happen.
        </div>
      </Beat>
    </AbsoluteFill>
  );
};
