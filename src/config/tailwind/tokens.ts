/**
 * Tailwind theme extension using design-system CSS variables.
 * Source: design-system build/tokens.css (loaded via tokens-generated.css or tokens.css).
 * Keep keys in sync with design-system output so utilities like bg-background-brand, text-text-primary work.
 */
const themeTokens = {
  colors: {
    // Primitives
    "neutral-0": "var(--color-neutral-0)",
    "neutral-50": "var(--color-neutral-50)",
    "neutral-100": "var(--color-neutral-100)",
    "neutral-200": "var(--color-neutral-200)",
    "neutral-250": "var(--color-neutral-250)",
    "neutral-300": "var(--color-neutral-300)",
    "neutral-400": "var(--color-neutral-400)",
    "neutral-500": "var(--color-neutral-500)",
    teal: {
      100: "var(--color-teal-100)",
      400: "var(--color-teal-400)",
      700: "var(--color-teal-700)",
    },
    green: {
      100: "var(--color-green-100)",
      400: "var(--color-green-400)",
      700: "var(--color-green-700)",
      900: "var(--color-green-900)",
    },
    yellow: {
      100: "var(--color-yellow-100)",
      400: "var(--color-yellow-400)",
      700: "var(--color-yellow-700)",
    },
    blue: {
      100: "var(--color-blue-100)",
      400: "var(--color-blue-400)",
      700: "var(--color-blue-700)",
    },
    purple: {
      100: "var(--color-purple-100)",
      400: "var(--color-purple-400)",
      700: "var(--color-purple-700)",
    },
    navy: {
      300: "var(--color-navy-300)",
      500: "var(--color-navy-500)",
      700: "var(--color-navy-700)",
      900: "var(--color-navy-900)",
    },
    // Semantic
    background: {
      default: "var(--color-background-default)",
      subtle: "var(--color-background-subtle)",
      muted: "var(--color-background-muted)",
      overlay: "var(--color-background-overlay)",
      brand: "var(--color-background-brand)",
      "branch-subtle": "var(--color-background-branch-subtle)",
      soft: "var(--color-background-soft)",
      ai: "var(--color-background-ai)",
      "ai-subtle": "var(--color-background-ai-subtle)",
    },
    primary: "var(--color-navy-900)",
    text: {
      primary: "var(--color-text-primary)",
      secondary: "var(--color-text-secondary)",
      tertiary: "var(--color-text-tertiary)",
      disabled: "var(--color-text-disabled)",
      "on-dark": "var(--color-text-on-dark)",
      brand: "var(--color-text-brand)",
      ai: "var(--color-text-ai)",
      "ai-dark": "var(--color-text-ai-dark)",
    },
    border: {
      default: "var(--color-border-default)",
      brand: "var(--color-border-brand)",
      subtle: "var(--color-border-subtle)",
      ai: "var(--color-border-ai)",
    },
    icon: {
      default: "var(--color-icon-default)",
      secondary: "var(--color-icon-secondary)",
      disabled: "var(--color-icon-disabled)",
      "on-dark": "var(--color-icon-on-dark)",
      ai: "var(--color-icon-ai)",
    },
    pathway: {
      green: {
        primary: "var(--color-pathway-green-primary)",
        emphasis: "var(--color-pathway-green-emphasis)",
        subtle: "var(--color-pathway-green-subtle)",
      },
      yellow: {
        primary: "var(--color-pathway-yellow-primary)",
        emphasis: "var(--color-pathway-yellow-emphasis)",
        subtle: "var(--color-pathway-yellow-subtle)",
      },
      blue: {
        primary: "var(--color-pathway-blue-primary)",
        emphasis: "var(--color-pathway-blue-emphasis)",
        subtle: "var(--color-pathway-blue-subtle)",
      },
      dotted: "var(--color-pathway-dotted)",
    },
    action: {
      primary: {
        default: "var(--color-action-primary-default)",
        "hover-from": "var(--color-action-primary-hover-from)",
        "hover-to": "var(--color-action-primary-hover-to)",
        "active-stroke": "var(--color-action-primary-active-stroke)",
        label: "var(--color-action-primary-label)",
      },
      secondary: {
        default: "var(--color-action-secondary-default)",
        "hover-from": "var(--color-action-secondary-hover-from)",
        "hover-to": "var(--color-action-secondary-hover-to)",
        "active-stroke": "var(--color-action-secondary-active-stroke)",
        label: "var(--color-action-secondary-label)",
      },
      "focus-stroke": "var(--color-action-focus-stroke)",
    },
  },
  fontFamily: {
    display: "var(--typography-font-family-display), Lexend, sans-serif",
    body: "var(--typography-font-family-body), 'Be Vietnam Pro', sans-serif",
  },
  fontSize: {
    sm: "var(--typography-font-size-sm)",
    tag: "var(--typography-font-size-tag)",
    base: "var(--typography-font-size-base)",
    lg: "var(--typography-font-size-lg)",
    xl: "var(--typography-font-size-xl)",
    "2xl": "var(--typography-font-size-2xl)",
  },
  fontWeight: {
    regular: "var(--typography-font-weight-regular)",
    medium: "var(--typography-font-weight-medium)",
    semibold: "var(--typography-font-weight-semibold)",
    bold: "var(--typography-font-weight-bold)",
  },
  lineHeight: {
    tight: "var(--typography-line-height-tight)",
    normal: "var(--typography-line-height-normal)",
    relaxed: "var(--typography-line-height-relaxed)",
  },
  letterSpacing: {
    tight: "var(--typography-letter-spacing-tight)",
    snug: "var(--typography-letter-spacing-snug)",
    normal: "var(--typography-letter-spacing-normal)",
    wide: "var(--typography-letter-spacing-wide)",
  },
  borderRadius: {
    button: "var(--component-button-radius)",
  },
  screens: {
    laptop: "var(--breakpoints-laptop)",
    desktop: "var(--breakpoints-desktop)",
    "2k": "var(--breakpoints-2k)",
    "4k": "var(--breakpoints-4k)",
  },
};

export default themeTokens;
