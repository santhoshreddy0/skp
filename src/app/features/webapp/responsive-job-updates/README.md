<!-- // TODO: Implement this component later when responsive job updates are implemented -->

<!-- # Job Updates - Responsive Implementation

## Overview

This folder contains the step-by-step responsive implementation of the Job Updates screen, following the guide in `.cursor/rules/70-building-responsive-screens.mdc`.

## Implementation Status

### ✅ Step 1: Macro Layout (Page Shell) - COMPLETED

**File**: `JobUpdatesMacroLayout.tsx`

The macro layout defines the overall page structure that responds to viewport size.

#### Features Implemented:

1. **Centered Page Container**
   - Max-width: `max-w-7xl` (1280px)
   - Horizontal padding: `px-8` (32px) on laptop, `px-12` (48px) on desktop
   - Centered with `mx-auto`

2. **Major Page Regions Defined**
   - **Header**: Page title region (blue placeholder)
   - **Statistics**: Top statistics cards section (green placeholder)
   - **Tabs**: Tab navigation region (yellow placeholder)
   - **Content**: Main content area (purple placeholder)

3. **Grid-Based Layout**
   - Uses CSS Grid (`grid grid-cols-1`) for 2D structure
   - All regions span full width (`col-span-full`)
   - Responsive gap spacing: `gap-8` (laptop), `gap-12` (desktop)

4. **Responsive Breakpoint Behavior**
   - **Laptop-first approach**: Base styles target < 1920px
   - **Desktop enhancement**: `2k:` breakpoint for >= 1920px
   - **Laptop**: Single column, base spacing and padding
   - **Desktop**: Single column, enhanced gaps and padding

5. **Sidebar Responsiveness**
   - Sidebar margin: `ml-16` (64px) on laptop, `desktop:ml-20` (80px) on desktop
   - Matches NavigationBar's responsive width (64px collapsed < 1440px, 80px collapsed >= 1440px)
   - Uses `desktop:` (1280px) breakpoint to align with NavigationBar's 1440px breakpoint

6. **Colored Placeholder Boxes**
   - Each region has a distinct color for visual testing
   - Placeholder content shows region purpose
   - Simple boxes without internal component structure

#### Breakpoints Used:

| Breakpoint | Width | Classes | Use Case |
|------------|-------|---------|----------|
| **Laptop** | < 1920px | Base (no prefix) | Default laptop styles, sidebar 64px collapsed |
| **Desktop** | >= 1920px | `2k:` | Enhanced desktop styles, sidebar 80px collapsed |
| **Sidebar Margin** | >= 1280px | `desktop:` | Matches NavigationBar's 1440px breakpoint for sidebar width |

#### Testing:

The macro layout can be tested at:
- Route: `/design-system/job-updates/responsive-test`
- File: `src/app/design-system/job-updates/responsive-test/page.tsx`

#### Visual Structure:

```
┌─────────────────────────────────────────┐
│  Page Container (max-w-7xl, centered)  │
│  ┌───────────────────────────────────┐  │
│  │ Header Region (Blue)              │  │
│  │ - Page Title                       │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │ Statistics Region (Green)          │  │
│  │ - Statistics Cards Grid            │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │ Tabs Region (Yellow)               │  │
│  │ - Tab Navigation                   │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │ Content Region (Purple)             │  │
│  │ - Main Content Area                 │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### 🔄 Next Steps:

- [ ] Step 2: Define Container Contracts
- [ ] Step 3: Build Component Internal Layouts (Micro)
- [ ] Step 4: Add Container Query Breakpoints
- [ ] Step 5: Use Viewport Media Queries for Page-Level Changes
- [ ] Step 6: Testing Workflow

## Files

- `JobUpdatesMacroLayout.tsx` - Macro layout component with page shell structure
- `page.tsx` - Test page component (not used as route, see design-system folder)
- `README.md` - This file

## Design Principles

Following the responsive design guide:

1. **Macro Layout**: Page shell adapts to viewport using Grid/Flexbox + media queries
2. **Micro Layout**: Components adapt to their container using container queries (future)
3. **Separation**: Components never depend on specific page layouts
4. **Laptop-first**: Base styles for < 1920px, then `2k:` for >= 1920px
5. **Container-based**: Layout decisions in containers, not individual components

## References

- Guide: `.cursor/rules/70-building-responsive-screens.mdc`
- Responsiveness Rules: `.cursor/rules/60-responsiveness-guide.mdc`
- Original Component: `src/app/features/webapp/job-updates/JobUpdates.tsx` -->
