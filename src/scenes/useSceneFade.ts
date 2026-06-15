// Scene-level in/out is now handled by the <SceneMotion> camera-push wrapper
// (see MarketingVideo), so this returns a constant 1. Kept so scenes can still
// call it without change; internal element animations are unaffected.
export function useSceneFade(): number {
  return 1;
}
