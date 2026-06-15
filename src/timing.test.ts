import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLayout, type VoEntry } from "./timing";

const manifest: VoEntry[] = [
  { id: "a", file: "x", seconds: 2, text: "" },
  { id: "b", file: "y", seconds: 3, text: "" },
];

test("buildLayout lays scenes back-to-back with padding", () => {
  const layout = buildLayout(manifest, { fps: 30, paddingSeconds: 0.5 });
  assert.equal(layout.scenes[0].from, 0);
  assert.equal(layout.scenes[0].durationInFrames, Math.round((2 + 0.5) * 30)); // 75
  assert.equal(layout.scenes[1].from, 75);
  assert.equal(layout.scenes[1].durationInFrames, Math.round((3 + 0.5) * 30)); // 105
  assert.equal(layout.totalFrames, 180);
});

test("buildLayout applies per-scene extra tail", () => {
  const layout = buildLayout(manifest, {
    fps: 30,
    paddingSeconds: 0.5,
    extraTailById: { b: 2 },
  });
  assert.equal(layout.scenes[1].durationInFrames, Math.round((3 + 0.5 + 2) * 30)); // 165
  assert.equal(layout.totalFrames, 75 + 165);
});
