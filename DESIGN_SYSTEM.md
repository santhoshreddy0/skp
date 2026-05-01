# Talentix UI Design System

A comprehensive design system built with React, TypeScript, and Tailwind CSS, featuring a complete component library, animations, and theme system.

## 🎨 Design System Overview

This design system is based on the Figma component library and includes:

- **Foundations**: Colors, typography, spacing, and design tokens
- **Icons**: 1000+ icons with linear and solid variants
- **Atoms**: Basic UI components (buttons, inputs, badges, avatars)
- **Molecules**: Complex components (cards, navigation, forms)
- **Organisms**: Layout components and data display
- **Animations**: Smooth transitions and interactive states
- **Themes**: Light/dark mode support

## 🚀 Quick Start

### Installation

```bash
npm install @next/font lucide-react framer-motion clsx tailwind-merge
```

### Basic Usage

```tsx
import { Button, Input, Card, Animated } from "@components/ui";

function MyComponent() {
  return (
    <Animated animation="fadeIn">
      <Card variant="elevated" className="p-6">
        <Input
          label="Email"
          placeholder="Enter your email"
          icon="mail"
          iconPosition="left"
        />
        <Button
          variant="primary"
          size="lg"
          icon="arrow-right"
          iconPosition="right"
        >
          Submit
        </Button>
      </Card>
    </Animated>
  );
}
```

## 🎯 Components

### Atomic Components

#### Button

```tsx
<Button
  variant="primary"
  size="md"
  icon="plus"
  iconPosition="left"
  loading={false}
  fullWidth={false}
>
  Click me
</Button>
```

**Variants**: `primary`, `secondary`, `outline`, `ghost`, `destructive`
**Sizes**: `xs`, `sm`, `md`, `lg`, `xl`

#### Input

```tsx
<Input
  label="Email"
  placeholder="Enter your email"
  icon="mail"
  iconPosition="left"
  variant="default"
  size="md"
  error="This field is required"
  helperText="We'll never share your email"
/>
```

**Variants**: `default`, `filled`, `outlined`
**Sizes**: `sm`, `md`, `lg`

#### Badge

```tsx
<Badge variant="success" size="md" rounded={true}>
  Active
</Badge>
```

**Variants**: `default`, `secondary`, `success`, `warning`, `error`, `info`

#### Avatar

```tsx
<Avatar src="/user.jpg" alt="User" size="md" status="online" fallback="U" />
```

**Sizes**: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`
**Status**: `online`, `offline`, `away`, `busy`

### Molecular Components

#### Card

```tsx
<Card variant="elevated" hover interactive>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
  <CardFooter>
    <Button size="sm">Action</Button>
  </CardFooter>
</Card>
```

**Variants**: `default`, `elevated`, `outlined`, `filled`

#### Navigation

```tsx
<Navigation
  items={[
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: "home",
    },
    {
      label: "Settings",
      href: "/settings",
      icon: "settings",
      children: [
        { label: "Profile", href: "/settings/profile" },
        { label: "Account", href: "/settings/account" },
      ],
    },
  ]}
  variant="horizontal"
  size="md"
/>
```

### Form Components

#### Form

```tsx
<Form onSubmit={(data) => console.log(data)}>
  <FormField label="Name" required>
    <Input name="name" placeholder="Enter your name" />
  </FormField>

  <FormField label="Country">
    <Select
      name="country"
      options={[
        { value: "us", label: "United States" },
        { value: "ca", label: "Canada" },
      ]}
    />
  </FormField>

  <FormField>
    <Checkbox name="terms" label="I agree to the terms" />
  </FormField>
</Form>
```

### Data Display Components

#### Table

```tsx
<Table
  data={users}
  columns={[
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "status",
      label: "Status",
      render: (value) => <Badge variant="success">{value}</Badge>,
    },
  ]}
  striped
  hover
/>
```

#### Stats

```tsx
<Stats
  stats={[
    {
      label: "Total Users",
      value: "1,234",
      change: { value: 12, type: "increase" },
      icon: "users",
    },
  ]}
  columns={4}
/>
```

## 🎭 Animations

### Animated Component

```tsx
<Animated animation="fadeIn" delay={0.2} duration={0.5}>
  <div>Content with animation</div>
</Animated>
```

**Animations**: `fadeIn`, `slideIn`, `scaleIn`, `bounce`, `pulse`, `shake`

### Stagger Animation

```tsx
<Stagger staggerDelay={0.1}>
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Stagger>
```

### Hover Effects

```tsx
<Hover scale={1.05} rotate={2}>
  <Card>Hover me</Card>
</Hover>
```

## 🎨 Theme System

### Theme Provider

```tsx
import { ThemeProvider } from "@context/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <YourApp />
    </ThemeProvider>
  );
}
```

### Theme Toggle

```tsx
import { ThemeToggle } from "@context/ThemeContext";

<ThemeToggle />;
```

### Using Theme

```tsx
import { useTheme } from "@context/ThemeContext";

function MyComponent() {
  const { theme, setTheme, actualTheme } = useTheme();

  return (
    <div className={actualTheme === "dark" ? "bg-gray-900" : "bg-white"}>
      Current theme: {actualTheme}
    </div>
  );
}
```

## 🎨 Design Tokens

### Colors

```tsx
import { colors } from "@lib/design-tokens";

// Primary colors
colors.primary.teal; // #46E9D9
colors.primary.navy; // #001A32
colors.primary.mustard; // #EBCC6C

// Semantic colors
colors.semantic.success; // #46E9D9
colors.semantic.warning; // #EBCC6C
colors.semantic.error; // #FF6B6B
colors.semantic.info; // #8C72FF
```

### Typography

```tsx
import { typography } from "@lib/design-tokens";

// Font families
typography.fontFamily.lexend; // Lexend
typography.fontFamily["be-vietnam-pro"]; // Be Vietnam Pro

// Font sizes
typography.fontSize.h1; // 90.44px
typography.fontSize.h2; // 63.96px
typography.fontSize.body; // 16px
```

## 🎯 Icons

**CRITICAL: All icons are SVGs from Figma. Never create your own icons.**

### Icon Usage Rules

1. **Icons must come from Figma**: All icons are SVG assets from the Figma design system
2. **Extract from Figma**: Use Figma MCP tools to extract icon SVGs when needed
3. **Never create icons**: Do not create custom SVG icons or use icon libraries that aren't from Figma
4. **Icon Component**: Use the `Icon` component which maps to Figma SVG assets

```tsx
import { Icon } from "@components/ui";

<Icon name="home" size="md" variant="linear" />
<Icon name="user" size="lg" variant="solid" />
```

### Adding New Icons

When a new icon is needed:

1. Extract the SVG from Figma using Figma MCP tools
2. Add the icon to the Icon component mapping
3. Use the exact SVG from Figma - do not modify or recreate it

**Available Icons**: Icons are mapped in `src/components/ui/Icon.tsx`. All icons must be extracted from Figma SVGs.

## 🎨 CSS Classes

### Typography Classes

```css
.text-display-1    /* 127.88px, font-weight: 700 */
.text-display-2    /* 61.04px, font-weight: 700 */
.text-h1          /* 90.44px, font-weight: 600 */
.text-h2          /* 63.96px, font-weight: 600 */
.text-h3          /* 45.23px, font-weight: 600 */
.text-h4          /* 31.99px, font-weight: 600 */
.text-h5          /* 22.62px, font-weight: 600 */
.text-h6          /* 20px, font-weight: 600 */
.text-body-lg     /* 18px, font-weight: 400 */
.text-body        /* 16px, font-weight: 400 */
.text-body-sm     /* 14px, font-weight: 400 */
.text-body-xs     /* 12px, font-weight: 400 */
.text-button      /* 12px, font-weight: 600 */
```

### Animation Classes

```css
.animate-fade-in    /* Fade in animation */
.animate-slide-in   /* Slide in animation */
.animate-pulse      /* Pulse animation */
```

## 🚀 Best Practices

1. **Consistent Spacing**: Use the design tokens for consistent spacing
2. **Accessibility**: All components include proper ARIA attributes
3. **Performance**: Use `Animated` component for smooth animations
4. **Theming**: Leverage the theme system for consistent styling
5. **Icons**: Use the comprehensive icon library for consistency

## 📱 Responsive Design

All components are built with mobile-first responsive design:

```tsx
<Card className="p-4 md:p-6 lg:p-8">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {/* Content */}
  </div>
</Card>
```

## 🎨 Customization

### Custom Colors

```tsx
// In your CSS
:root {
  --color-custom-primary: #your-color;
}

// In your component
<div className="bg-custom-primary text-white">
  Custom colored content
</div>
```

### Custom Animations

```tsx
<Animated animation="fadeIn" delay={0.5} duration={1.0} direction="up">
  <div>Custom animated content</div>
</Animated>
```

## 🔧 Development

### Running the Design System

```bash
npm run dev
```

Visit `/design-system` to see all components in action.

### Building for Production

```bash
npm run build
```

## 📚 Examples

Check out the `/design-system` page for comprehensive examples of all components, animations, and themes in action.

## 🤝 Contributing

1. Follow the existing component patterns
2. Include proper TypeScript types
3. Add comprehensive documentation
4. Test all variants and states
5. Ensure accessibility compliance

## 📄 License

This design system is part of the Talentix UI project.
