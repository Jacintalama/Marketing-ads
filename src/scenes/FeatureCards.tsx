import React from "react";
import { FeatureCard } from "../components/FeatureCard";
import { C } from "../theme";

// The four narrated "icon → title → explanation" explainer cards. Each precedes
// its demo scene (order set by the voiceover manifest in scripts/script.mjs).

export const SceneCardLink: React.FC = () => (
  <FeatureCard icon="🔗" title="Link your account" explanation="Connect your work email — and everything you create is yours." accent={C.blurple} />
);

export const SceneCardApp: React.FC = () => (
  <FeatureCard icon="🚀" title="App Builder" explanation="Turn an idea into a real, live website — just by describing it." accent={C.accentB} />
);

export const SceneCardSched: React.FC = () => (
  <FeatureCard icon="⏰" title="Scheduler" explanation="Put your repetitive work on autopilot, in plain English." accent={C.green} />
);

export const SceneCardRec: React.FC = () => (
  <FeatureCard icon="🔍" title="Recruiting" explanation="Find great engineers and reach out — in minutes, not days." accent={C.accentA} />
);
