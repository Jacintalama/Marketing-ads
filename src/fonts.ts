// Google Fonts loaded the Remotion way (blocks render until ready).
// Inter ≈ Discord's UI font; Roboto Mono for the code-block embeds.
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";

export const { fontFamily: UI_FONT } = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const { fontFamily: MONO_FONT } = loadMono("normal", {
  weights: ["400", "500"],
  subsets: ["latin"],
});
