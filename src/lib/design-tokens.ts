// Design tokens based on Figma component library
export const colors = {
  // Primary colors from Figma design system
  primary: {
    teal: "#46E9D9", // HEX #46E9D9 RGB 70 233 217 CMYK 70 0 7 9 PMS 319 C
    navy: "#001A32", // HEX #001A32 RGB 0 26 50 CMYK 100 48 0 80 PMS 296 C
    mustard: "#EBCC6C", // HEX #EBCC6C RGB 235 204 108 CMYK 0 13 54 8 PMS 7403 C
    glacier: "#9BB7C5", // HEX #9BB7C5 RGB 155 183 197 CMYK 21 7 0 23 PMS 5445 C
    "quiet-green": "#9CBB8F", // HEX #9CBB8F RGB 155 183 197 CMYK 21 7 0 23 PMS 5445 C
    "off-white": "#FCFCFC", // HEX #FCFCFC RGB 252 252 252 CMYK 0 0 0 1 PMS 1 C
    "medium-slate-blue": "#8C72FF", // HEX #8C72FF RGB 140 114 255 CMYK 45 55 0 0
  },

  // Semantic colors
  semantic: {
    success: "#46E9D9",
    warning: "#EBCC6C",
    error: "#FF6B6B",
    info: "#8C72FF",
  },

  // Neutral colors - extended palette
  neutral: {
    0: "#FFFFFF",
    50: "#FCFCFC",
    100: "#F5F5F5",
    200: "#E5E5E5",
    300: "#D4D4D4",
    400: "#A3A3A3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0A0A0A",
  },

  // Background colors
  background: {
    primary: "#FCFCFC",
    secondary: "#F5F5F5",
    tertiary: "#E5E5E5",
    inverse: "#001A32",
  },

  // Text colors
  text: {
    primary: "#001A32",
    secondary: "#525252",
    tertiary: "#737373",
    inverse: "#FCFCFC",
    muted: "#A3A3A3",
  },
} as const;

export const typography = {
  fontFamily: {
    lexend: ["var(--font-lexend)", "sans-serif"],
    "be-vietnam-pro": ["var(--font-be-vietnam-pro)", "sans-serif"],
  },

  fontSize: {
    // Display sizes
    "display-1": ["127.88px", { lineHeight: "1.2", fontWeight: "700" }],
    "display-2": ["61.04px", { lineHeight: "1.2", fontWeight: "700" }],

    // Heading sizes
    h1: ["61px", { lineHeight: "74px", fontWeight: "600" }],
    h2: ["49px", { lineHeight: "58px", fontWeight: "600" }],
    h3: ["39px", { lineHeight: "48px", fontWeight: "600" }],
    h4: ["24px", { lineHeight: "28px", fontWeight: "600" }],
    h5: ["22.62px", { lineHeight: "1.4", fontWeight: "600" }],
    h6: ["20px", { lineHeight: "1.4", fontWeight: "600" }],

    // Subtitle sizes
    "subtitle-1": ["31px", { lineHeight: "38px", fontWeight: "400" }],
    "subtitle-2": ["25px", { lineHeight: "30px", fontWeight: "400" }],
    "subtitle-3": ["20px", { lineHeight: "24px", fontWeight: "400" }],

    // Paragraph sizes
    "paragraph-1": ["18px", { lineHeight: "28px", fontWeight: "400" }],
    "paragraph-2": ["16px", { lineHeight: "24px", fontWeight: "400" }],

    // Body text (legacy - map to paragraph sizes)
    "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
    body: ["16px", { lineHeight: "24px", fontWeight: "400" }],
    "body-sm": ["14px", { lineHeight: "1.5", fontWeight: "400" }],
    "body-xs": ["12px", { lineHeight: "1.5", fontWeight: "400" }],

    // Button text
    button: ["12px", { lineHeight: "1.4", fontWeight: "600" }],
  },
} as const;

export const spacing = {
  0: "0px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
  32: "128px",
  40: "160px",
  48: "192px",
  56: "224px",
  64: "256px",
} as const;

export const borderRadius = {
  none: "0px",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  "2xl": "24px",
  full: "9999px",
} as const;

export const shadows = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
} as const;

/**
 * Breakpoint values (px). Must match design-system/scripts/transform-tokens.js BREAKPOINTS.
 * Used by useResponsive, useLaptopOrDesktop, and responsive layout logic.
 */
export const breakpointsPx = {
  laptop: 1440,
  desktop: 1920,
  "2k": 2560,
  "4k": 3840,
} as const;

/** CSS values for Tailwind screens (var(--breakpoints-*) in tokens-generated.css). */
export const breakpoints = {
  laptop: `${breakpointsPx.laptop}px`,
  desktop: `${breakpointsPx.desktop}px`,
  "2k": `${breakpointsPx["2k"]}px`,
  "4k": `${breakpointsPx["4k"]}px`,
} as const;
