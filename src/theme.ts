// Discord dark-theme color tokens + shared sizing for the recreated UI.
export const C = {
  appBg: "#202225",
  rail: "#1e1f22",
  sidebar: "#2b2d31",
  chat: "#313338",
  input: "#383a40",
  card: "#2b2d31",
  codeBg: "#1e1f22",
  hover: "#35373c",
  textHi: "#f2f3f5",
  text: "#dbdee1",
  muted: "#949ba4",
  hash: "#80848e",
  divider: "#26282c",
  blurple: "#5865f2",
  blurpleHover: "#4752c4",
  green: "#248046",
  greenHover: "#1a6334",
  red: "#da373c",
  yellow: "#f0b232",
  // AIUI brand gradient
  accentA: "#5865f2",
  accentB: "#00c2a8",
  brandBg: "#0e0f12",
} as const;

export const SIZES = {
  h1: 88,
  h2: 56,
  body: 34,
  ui: 19,
  uiSm: 16,
  small: 14,
  code: 17,
} as const;

export const BRAND_GRADIENT = `linear-gradient(100deg, ${C.accentA}, ${C.accentB})`;
