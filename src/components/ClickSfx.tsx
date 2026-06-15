import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";

// Plays a short UI sound at a scene-relative frame. Place inside a scene; the
// enclosing <Series.Sequence> keeps the timing scene-local.
export const ClickSfx: React.FC<{ at: number; src?: string; volume?: number }> = ({
  at,
  src = "audio/sfx-click.wav",
  volume = 0.45,
}) => (
  <Sequence from={Math.round(at)} layout="none">
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);
