// Pure timeline math: turn measured voiceover durations into back-to-back scene
// frame offsets. Kept side-effect free so it can be unit-tested and reused by both
// the composition and Root.tsx's duration calculation.

export type VoEntry = { id: string; file: string; seconds: number; text: string };

export type SceneLayout = {
  id: string;
  file: string;
  from: number;
  durationInFrames: number;
  text: string;
};

export type Layout = { scenes: SceneLayout[]; totalFrames: number };

export type LayoutOptions = {
  fps: number;
  paddingSeconds: number;
  // optional extra tail (seconds) added to specific scenes, e.g. an outro hold
  extraTailById?: Record<string, number>;
};

export function buildLayout(manifest: VoEntry[], opts: LayoutOptions): Layout {
  const extra = opts.extraTailById ?? {};
  let cursor = 0;
  const scenes = manifest.map((e) => {
    const tail = opts.paddingSeconds + (extra[e.id] ?? 0);
    const durationInFrames = Math.round((e.seconds + tail) * opts.fps);
    const layout: SceneLayout = {
      id: e.id,
      file: e.file,
      from: cursor,
      durationInFrames,
      text: e.text,
    };
    cursor += durationInFrames;
    return layout;
  });
  return { scenes, totalFrames: cursor };
}
