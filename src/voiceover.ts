// Typed access to the generated voiceover manifest + shared timeline constants.
import manifest from "../public/voiceover.json";
import type { VoEntry } from "./timing";

export const VOICEOVER = manifest as VoEntry[];

export const FPS = 30;
export const PADDING_SECONDS = 0.7;

// Fixed branded beats (no voiceover) book-ending the narrated scenes.
export const INTRO_SECONDS = 6;
// Extra hold added to the final scene so the URL/outro lingers.
export const EXTRA_TAIL_BY_ID: Record<string, number> = { close: 6 };
