import React from "react";
import { AbsoluteFill, Series, staticFile, useVideoConfig, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { buildLayout } from "./timing";
import { VOICEOVER, PADDING_SECONDS, EXTRA_TAIL_BY_ID } from "./voiceover";
import { C } from "./theme";
import { SceneHook } from "./scenes/SceneHook";
import { SceneSetup } from "./scenes/SceneSetup";
import { SceneLink } from "./scenes/SceneLink";
import { SceneAppBuilder } from "./scenes/SceneAppBuilder";
import { SceneScheduler } from "./scenes/SceneScheduler";
import { SceneRecruiting } from "./scenes/SceneRecruiting";
import { SceneTrust } from "./scenes/SceneTrust";
import { SceneClose } from "./scenes/SceneClose";
import { SceneCardLink, SceneCardApp, SceneCardSched, SceneCardRec } from "./scenes/FeatureCards";
import { SceneMotion } from "./components/SceneMotion";
import { SceneOffset } from "./motion";

const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: SceneHook,
  setup: SceneSetup,
  cardlink: SceneCardLink,
  link: SceneLink,
  cardapp: SceneCardApp,
  appbuilder: SceneAppBuilder,
  cardsched: SceneCardSched,
  scheduler: SceneScheduler,
  cardrec: SceneCardRec,
  recruiting: SceneRecruiting,
  trust: SceneTrust,
  close: SceneClose,
};

export const MarketingVideo: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const layout = buildLayout(VOICEOVER, { fps, paddingSeconds: PADDING_SECONDS, extraTailById: EXTRA_TAIL_BY_ID });
  const last = layout.scenes.length - 1;

  return (
    <AbsoluteFill style={{ background: C.brandBg }}>
      {/* ambient music bed across the whole video, ducked low under the voiceover */}
      <Audio
        src={staticFile("audio/music-bed.wav")}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 40, durationInFrames - 45, durationInFrames],
            [0, 0.12, 0.12, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        }
      />

      <Series>
        {layout.scenes.map((s, i) => {
          const Comp = SCENE_COMPONENTS[s.id];
          return (
            <Series.Sequence key={s.id} durationInFrames={s.durationInFrames}>
              <SceneOffset.Provider value={s.from}>
                <SceneMotion isFirst={i === 0} isLast={i === last}>
                  <Comp />
                </SceneMotion>
              </SceneOffset.Provider>
              {/* per-clip transition whoosh (skip the very first scene's start) */}
              {i > 0 && <Audio src={staticFile("audio/sfx-whoosh.wav")} volume={0.32} />}
              <Audio src={staticFile(s.file)} />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
