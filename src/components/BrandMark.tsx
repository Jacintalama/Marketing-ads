import React from "react";
import { BRAND_GRADIENT } from "../theme";
import { UI_FONT } from "../fonts";

// The "AIUI" wordmark with the brand gradient.
export const BrandMark: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <div
    style={{
      fontFamily: UI_FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: -2,
      lineHeight: 1,
      backgroundImage: BRAND_GRADIENT,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
    }}
  >
    AIUI
  </div>
);
