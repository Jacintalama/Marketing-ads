import React from "react";
import { AbsoluteFill } from "remotion";
import { BrandOutro } from "../components/BrandOutro";
import { useSceneFade } from "./useSceneFade";

export const SceneClose: React.FC = () => {
  const fade = useSceneFade();
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <BrandOutro />
    </AbsoluteFill>
  );
};
