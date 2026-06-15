import "./index.css";
import { Composition } from "remotion";
import { MarketingVideo } from "./MarketingVideo";
import { buildLayout } from "./timing";
import { VOICEOVER, FPS, PADDING_SECONDS, EXTRA_TAIL_BY_ID } from "./voiceover";

export const RemotionRoot: React.FC = () => {
  const totalFrames = buildLayout(VOICEOVER, {
    fps: FPS,
    paddingSeconds: PADDING_SECONDS,
    extraTailById: EXTRA_TAIL_BY_ID,
  }).totalFrames;

  return (
    <Composition
      id="MarketingVideo"
      component={MarketingVideo}
      durationInFrames={totalFrames}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
