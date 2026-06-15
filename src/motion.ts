import React, { useContext } from "react";
import { useCurrentFrame } from "remotion";

// useCurrentFrame() is relative to the nearest <Sequence>. To sync motion to the
// MUSIC (which plays on the global timeline), each scene is wrapped in this
// provider carrying its absolute start frame, so components can recover the
// global frame and pulse in time with the beat.
export const SceneOffset = React.createContext(0);

export function useGlobalFrame(): number {
  return useContext(SceneOffset) + useCurrentFrame();
}

// Continuous 3D float for a "living panel" feel (subtle, preserves legibility).
export function useFloat3D(speed = 1, intensity = 1) {
  const f = useGlobalFrame();
  return {
    rotY: Math.sin(f * 0.018 * speed) * 1.6 * intensity,
    rotX: Math.sin(f * 0.014 * speed + 1) * 1.0 * intensity,
    y: Math.sin(f * 0.02 * speed) * 4 * intensity,
  };
}
