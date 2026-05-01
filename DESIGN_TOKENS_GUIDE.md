# Design Tokens Usage Guide

This project uses a comprehensive design token system with CSS custom properties (variables) that are defined in `src/app/design-tokens.css`.

## Overview

All design tokens from `src/lib/design-tokens.ts` are now available as CSS variables throughout the application. These variables are automatically loaded via `globals.css`.

## How to Use CSS Variables

### Basic Syntax

```css
.my-element {
  /* Use CSS variable with fallback */
  color: var(--color-text-primary, #001a32);

  /* Or without fallback (since variables are now defined) */
  color: var(--color-text-primary);
}
```

## Available Variables

### Colors

#### Primary Colors

- `--color-primary-teal` - #46E9D9
- `--color-primary-navy` - #001A32
- `--color-primary-mustard` - #EBCC6C
- `--color-primary-glacier` - #9BB7C5
- `--color-primary-quiet-green` - #9CBB8F
- `--color-primary-off-white` - #FCFCFC
- `--color-primary-medium-slate-blue` - #8C72FF

#### Text Colors

- `--color-text-primary` - #001A32 (Navy)
- `--color-text-secondary` - #525252
- `--color-text-tertiary` - #737373
- `--color-text-inverse` - #FCFCFC (Light text on dark backgrounds)
- `--color-text-muted` - #A3A3A3

#### Background Colors

- `--color-background-primary` - #FCFCFC
- `--color-background-secondary` - #F5F5F5
- `--color-background-tertiary` - #E5E5E5
- `--color-background-inverse` - #001A32

#### Semantic Colors

- `--color-semantic-success` - #46E9D9
- `--color-semantic-warning` - #EBCC6C
- `--color-semantic-error` - #FF6B6B
- `--color-semantic-info` - #8C72FF

### Typography

#### Font Families

- `--font-lexend` - Lexend font family
- `--font-be-vietnam-pro` - Be Vietnam Pro font family

#### Heading Sizes

Each heading has three properties: size, line-height, and font-weight

**H1:**

- `--text-h1-size` - 90.44px
- `--text-h1-line-height` - 1.2
- `--text-h1-font-weight` - 600

**H2:**

- `--text-h2-size` - 63.96px
- `--text-h2-line-height` - 1.3
- `--text-h2-font-weight` - 600

**H3:**

- `--text-h3-size` - 45.23px
- `--text-h3-line-height` - 1.3
- `--text-h3-font-weight` - 600

**H4, H5, H6:** (Similar pattern)

#### Body Text

- `--text-body-lg-size` - 18px
- `--text-body-size` - 16px
- `--text-body-sm-size` - 14px
- `--text-body-xs-size` - 12px

(Each also has corresponding line-height and font-weight variables)

### Spacing

- `--spacing-0` - 0px
- `--spacing-1` - 4px
- `--spacing-2` - 8px
- `--spacing-3` - 12px
- `--spacing-4` - 16px
- `--spacing-6` - 24px
- `--spacing-8` - 32px
- `--spacing-12` - 48px
- `--spacing-16` - 64px
- `--spacing-20` - 80px
- `--spacing-32` - 128px
  (and more...)

### Border Radius

- `--radius-none` - 0px
- `--radius-sm` - 4px
- `--radius-md` - 8px
- `--radius-lg` - 12px
- `--radius-xl` - 16px
- `--radius-2xl` - 24px
- `--radius-full` - 9999px (full circle)

### Shadows

- `--shadow-sm` - Small shadow
- `--shadow-md` - Medium shadow
- `--shadow-lg` - Large shadow
- `--shadow-xl` - Extra large shadow
- `--shadow-2xl` - 2x extra large shadow

## Usage Examples

### Typography Example

```css
/* Heading with all typography tokens */
.page-title {
  font-size: var(--text-h1-size);
  line-height: var(--text-h1-line-height);
  font-weight: var(--text-h1-font-weight);
  font-family: var(--font-lexend);
  color: var(--color-text-primary);
}

/* Body text */
.description {
  font-size: var(--text-body-lg-size);
  line-height: var(--text-body-lg-line-height);
  font-weight: var(--text-body-lg-font-weight);
  font-family: var(--font-be-vietnam-pro);
  color: var(--color-text-secondary);
}
```

### Layout Example

```css
/* Card component using design tokens */
.card {
  background-color: var(--color-background-primary);
  padding: var(--spacing-8);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

/* Section with consistent spacing */
.section {
  margin-bottom: var(--spacing-16);
  padding: var(--spacing-8) var(--spacing-4);
}
```

### Button Example

```css
/* Primary button */
.btn-primary {
  background-color: var(--color-primary-teal);
  color: var(--color-text-inverse);
  padding: var(--spacing-4) var(--spacing-8);
  border-radius: var(--radius-lg);
  font-size: var(--text-button-size);
  font-weight: var(--text-button-font-weight);
  box-shadow: var(--shadow-sm);
}

.btn-primary:hover {
  background-color: var(--color-primary-fill-cta-hover);
  box-shadow: var(--shadow-md);
}
```

### Responsive Design Example

```css
/* Use different typography scales at different breakpoints */
.hero-title {
  font-size: var(--text-h3-size);
  font-family: var(--font-lexend);
  color: var(--color-text-primary);
}

@media (min-width: 768px) {
  .hero-title {
    font-size: var(--text-h2-size);
  }
}

@media (min-width: 1024px) {
  .hero-title {
    font-size: var(--text-h1-size);
  }
}
```

## Best Practices

1. **Always use CSS variables for design tokens** instead of hardcoding values
2. **Include fallback values** for critical styles as a safety measure
3. **Use semantic naming** - prefer `--color-text-primary` over specific color values
4. **Keep design-tokens.css in sync** with design-tokens.ts when the design system changes
5. **Use spacing scale consistently** - avoid arbitrary values like `padding: 25px`, use `var(--spacing-6)` instead

## Files Structure

```
src/
├── app/
│   ├── globals.css              # Imports design-tokens.css
│   └── design-tokens.css        # CSS variables definition (NEW)
├── lib/
│   ├── design-tokens.ts         # TypeScript design tokens
│   └── fonts.ts                 # Font configuration
└── features/
    └── Campaigns/
        └── styles/
            └── campaign.css     # Uses CSS variables
```

## Maintenance

When updating the design system:

1. Update values in `src/lib/design-tokens.ts` (source of truth)
2. Update corresponding CSS variables in `src/app/design-tokens.css`
3. Test changes across the application
4. Document any new tokens in this guide

## Migration Notes

Previously, CSS variables like `--text-h1-size` were used with fallback values but were not actually defined. Now all variables are properly defined in `design-tokens.css`, making the design system fully functional and consistent across the application.
