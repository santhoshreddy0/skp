# Campaign Page Technical Documentation

## Overview

The Campaign Page is a comprehensive landing page component designed for the Talentix healthcare career platform. It showcases personalized career mobility features for clinicians through multiple interactive sections with advanced animations and responsive design.

**File Location**: `src/app/features/Campaigns/CampaignPage.tsx`

**Key Technologies**:
- React 18+ (Client Component)
- Framer Motion (Animations)
- Next.js 14+ (Routing)
- TypeScript
- CSS Modules

---

## Component Architecture

### State Management

```typescript
const [selectedChip, setSelectedChip] = useState<string>(chips[0] || "");
const [promptValue, setPromptValue] = useState<string>("");
const [selectedPage, setSelectedPage] = useState<"hire" | "get-hired">("get-hired");
```

- **selectedChip**: Currently selected career path chip
- **promptValue**: User input from the prompt bar
- **selectedPage**: Toggle between "hire" and "get-hired" views

### Component Composition

The Campaign Page uses a modular architecture with extracted components for better maintainability and scroll animation performance:

**Main Components**:
- **CampaignPage** - Root component handling state and routing
- **CareerPathPanel** - Isolated component with its own scroll tracking for the career widget
- **ToggleBar** - Hire/Get-hired view switcher
- **InfoCard** - Reusable content card component

**CareerPathPanel Benefits**:
- Independent scroll tracking that properly resets on remount
- Prevents scroll animation bugs when switching between hire/get-hired views
- Uses `key` prop (`key={selectedPage}`) to force remount on toggle change
- Encapsulates career graph, path chips, and prompt bar

### Local Storage Integration

The component persists user selections to localStorage:
- Selected chip preference
- Prompt input value

---

## Page Sections

### 1. Hero Section

**Component**: Campaign Header
**Location**: Lines 126-160

**Features**:
- Main heading: "Personalized career mobility for clinicians"
- Subtitle: "Your future in healthcare, reimagined today."
- Primary CTA button: "Explore Career Path"
- Framer Motion fade-in animation

**Styles**:
- Font size: 61px (H1)
- Color: White (#FFFFFF)
- Button: Teal (#46E9D9), 60px border-radius

**Animation**:
```typescript
initial={{ opacity: 0, y: -20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.5, delay: 0.1 }}
```

---

### 2. Career Path Widget Panel

**Component**: `CareerPathPanel` (Extracted Component)
**File**: `src/app/features/Campaigns/components/CareerPathPanel.tsx`
**Location in CampaignPage**: Line 157-165

**Features**:
- Glass morphism effect with blur backdrop
- Animated scaling on scroll
- Integrated career path visualization
- Path selection chips
- AI-powered prompt bar
- Isolated scroll tracking (useScroll, useTransform)
- Auto-remounts on toggle change via key prop

**Dimensions**:
- Desktop: 1128px × 799px (scales to 1280px × 906px)
- Background: Frosted glass with 20px blur
- Border: 1px solid #F9F9F9

**Scroll Animation**:
```typescript
const careerPanelRef = useRef<HTMLDivElement>(null);
const { scrollYProgress: careerPanelProgress } = useScroll({
  target: careerPanelRef,
  offset: ["start end", "start center"],
});
const careerPanelScale = useTransform(
  careerPanelProgress,
  [0, 1],
  [1, 1.135]
);
```

**Props Interface**:
```typescript
interface CareerPathPanelProps {
  selectedChip: string;
  chips: string[];
  promptValue: string;
  onSelectChip: (chip: string) => void;
  onPromptChange: (value: string) => void;
  onPromptSubmit: (value: string) => void;
}
```

**Sub-components**:
1. **CareerPathing**: Main graph visualization
2. **PathChips**: Career path selection chips
3. **PromptBar**: AI query input

**Implementation Note**:
The panel is rendered with a dynamic key based on `selectedPage` to ensure proper scroll animation reset when switching between hire/get-hired views:
```typescript
<CareerPathPanel key={selectedPage} ... />
```

---

### 3. Real Journeys Section

**Location**: Lines 225-242

**Content**:
- Text: "Your next pivot's not a guess, it's backed by 20,000+ real journeys."
- User profile images mosaic
- Social proof element

**Styles**:
- Font size: 20px (Subtitle-3)
- Color: #6E6E6E (Gray)
- Image: 252px × 44px

---

### 4. Shortest Path Section

**Location**: Lines 244-294

**Layout**: Two-column flex layout

**Left Column**:
- Heading with gradient highlight
- "The **shortest path** to your dream role"
- Description text

**Right Column**:
- Video demonstration with gradient background
- Dimensions: 628px × 429px
- Background blur effect (60px)

**Gradient Background**:
```css
background: linear-gradient(135deg, #D8D0FF 0%, #C5E2FF 100%);
filter: blur(60px);
opacity: 0.6;
```

**Video Support**:
- Primary: MP4 format
- Fallback: MOV (QuickTime) commented out
- Autoplay, loop, muted, playsinline

---

### 5. Match Hiring Managers Section

**Location**: Lines 296-347

**Background**: Linear gradient (180deg, #E8E4F8 → #E0F2FF)

**Features**:
- Heading with gradient highlights
- Progress card showing job application status
- 6-step progress bar with active state
- Next step indicator

**Progress Card**:
- Title: "Pediatric Nurse Manager"
- Progress: 1/6 Steps (16.67%)
- Active dot indicator
- Next step: "Application Submitted"

**Colors**:
- Progress bar: #9CBB8F (Green)
- Active step: #83AC72
- Background: #FFFFFF

---

### 6. Career Pathways Imagination Section

**Location**: Lines 349-380

**Theme**: Transparent background with left-aligned content

**Content**:
- Heading: "Imagine yourself in your **next role, and the next, and the next**"
- Gradient highlight: #8C72FF → #80BFFF
- Description: What-if explorations explanation
- Visualization placeholder with gradient background

**Gradient Background**:
- Elliptical shape: 1200px × 300px (after 100px blur)
- Radial gradient: #C5E2FF (center) → #D8D0FF (outer)
- Border radius: 50% (ellipse)

**Max Width**: 1078px for title and description

---

### 7. Pre-built Journeys Section

**Location**: Lines 382-516

**Central Button**:
- White container: 1317px × 178px, padding 29px
- Purple gradient button: 1120px × 120px
- Font: 42px, Lexend Bold (700)
- Text: "Turn a pre-built journey into *your* journey"
- Teal circular arrow: 72px diameter
- Shadow: 2px 2px 7px 2px rgba(191, 191, 191, 0.25)

**Scrolling Tabs**:
4 horizontal rows with infinite scroll animation

**Row Configuration**:
- Row 1, 3: Scroll left (20s duration)
- Row 2, 4: Scroll right (20s duration)
- Tab spacing: 36px
- Edge fade: 5% gradient mask on both sides

**Tab Styles**:
- Background: #F3F9FF (light blue)
- Border: 1px solid #253A4D (dark blue)
- Padding: 16px 20px
- Font: 24px Lexend Medium
- Border radius: 60px
- Shadow: 2px 2px 7px 2px rgba(191, 191, 191, 0.25)

**Tab Content Structure**:
```
[Avatar Circle] → Role A → [Arrow] → Role B
```

**Avatar**: 32px circular gradient (#8C72FF → #80BFFF)

**Animations**:
```css
@keyframes scrollLeft {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

@keyframes scrollRight {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0); }
}
```

**Edge Masking**:
```css
mask-image: linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%);
```

---

### 8. Info Cards Section

**Location**: Lines 518-543

**Static Content Cards**:
1. Career Growth Opportunities
2. Specialized Certifications
3. Flexible Work Options

**Layout**:
- Vertical flex column
- Gap: 48px
- Staggered animation delay (0.2s)

**Card Properties**:
- Placeholder images from picsum.photos
- Reverse layout on middle card
- "Learn More" CTA button

---

## Responsive Breakpoints

### Desktop (>1024px)
- Full-width sections
- Two-column layouts preserved
- Large typography and spacing

### Tablet (768px - 1024px)
```css
@media (max-width: 1024px)
```
- Heading: 49px (from 61px)
- Career panel min-height: 400px-600px
- Sections stack vertically
- Button container: 90% width

### Mobile (480px - 768px)
```css
@media (max-width: 768px)
```
- Heading: 39px
- Career panel min-height: 300px-400px
- Journey button: Vertical layout
- Reduced padding throughout

### Small Mobile (<480px)
```css
@media (max-width: 480px)
```
- Heading: 24px
- Minimal padding
- Single column layout
- Journey button: 16px font size

---

## Animation Specifications

### Framer Motion Variants

**Fade In**:
```typescript
initial={{ opacity: 0, y: 20 }}
whileInView={{ opacity: 1, y: 0 }}
transition={{ duration: 0.6 }}
viewport={{ once: false, amount: 0.3 }}
```

**Scale In**:
```typescript
initial={{ opacity: 0, scale: 0.95 }}
whileInView={{ opacity: 1, scale: 1 }}
transition={{ duration: 0.6, delay: 0.2 }}
```

**Scroll-triggered Scale**:
- Target element on scroll into view
- Offset: ["start end", "start center"]
- Scale range: [1, 1.135]

---

## Color Palette

### Primary Colors
- **Teal**: #46E9D9 (Primary CTA)
- **Purple**: #8C72FF (Accent highlights)
- **Blue**: #80BFFF (Gradient complement)

### Background Gradients
- **Match Section**: #E8E4F8 → #E0F2FF
- **Button**: #E8E4F8 → #E0F2FF
- **Highlight Text**: #8C72FF → #80BFFF

### Text Colors
- **Primary**: var(--color-text-primary)
- **Inverse**: #FFFFFF
- **Secondary**: #4A4A4A
- **Muted**: #6E6E6E

### Progress/Status
- **Success Green**: #9CBB8F
- **Active Green**: #83AC72
- **Border Gray**: #E0E0E0

---

## Typography System

### Font Families
- **Headers**: Lexend
- **Body**: Be Vietnam Pro

### Font Sizes
- **H1**: 61px / Line height 74px / Weight 600
- **H2**: 49px / Line height 1.2 / Weight 600
- **H3**: 39px
- **H4**: 31px
- **Subtitle-3**: 20px / Line height 24px / Weight 400
- **Paragraph-1**: 18px / Line height 28px / Weight 400
- **Body**: 16px / Line height 24px

---

## Shadow System

### Universal Shadow (Design System)
```css
box-shadow: 2px 2px 7px 2px rgba(191, 191, 191, 0.25);
```

**Parameters**:
- X offset: 2px
- Y offset: 2px
- Blur: 7px
- Spread: 2px
- Color: #BFBFBF at 25% opacity

**Applied to**:
- Button container (white outer)
- Journey button (purple inner)
- All scrolling tabs

### Hover Shadows
```css
/* Tabs hover */
box-shadow: 4px 4px 10px 3px rgba(140, 114, 255, 0.2);

/* Arrow hover */
box-shadow: 0 6px 20px rgba(70, 233, 217, 0.5);
```

---

## Interactions & Hover States

### Buttons
- **Scale transform**: 1.02
- **Transition**: 0.3s ease
- **Shadow enhancement** on hover

### Tabs
- **Border color change**: #253A4D → #8C72FF
- **Translate up**: -2px
- **Enhanced purple shadow**

### Arrow Icon
- **Scale**: 1.08
- **Enhanced teal glow**

---

## Data Flow

### Props Interfaces

**CareerPathPanel Component**:
```typescript
interface CareerPathPanelProps {
  selectedChip: string;
  chips: string[];
  promptValue: string;
  onSelectChip: (chip: string) => void;
  onPromptChange: (value: string) => void;
  onPromptSubmit: (value: string) => void;
}
```

**Sub-components**:
```typescript
interface CareerPatchingProps {
  selectedChip: string;
}

interface PathChipsProps {
  chips: string[];
  selectedChip: string;
  onSelectChip: (chip: string) => void;
}

interface PromptBarProps {
  selectedChip: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
}
```

### Event Handlers

**Main CampaignPage Handlers**:
- **handleSelectChip**: Updates selected career path state
- **handlePromptSubmit**: Routes to `/career-unauth` page with query params
- **handleExploreCareerPaths**: Direct navigation to career exploration
- **handleToggleChange**: Switches between hire/get-hired views and scrolls to top

**Implementation**:
```typescript
const handleToggleChange = useCallback((option: "hire" | "get-hired") => {
  setSelectedPage(option);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}, []);
```

All handlers are wrapped in `useCallback` for performance optimization.

---

## Routing Integration

### Navigation Targets
- **/career-unauth**: Career exploration page (unauthenticated)

### Route Triggers
- Explore Career Path button
- Prompt bar submission
- Career path selection

---

## Performance Optimizations

### Component-Level Optimizations
**CareerPathPanel Isolation**:
- Separate component prevents scroll hook conflicts with parent
- Key-based remounting ensures clean state on toggle changes
- Independent scroll tracking reduces re-render cascade
- Encapsulated animation logic improves maintainability

### useCallback Hooks
All event handlers wrapped in useCallback to prevent unnecessary re-renders:
- handleSelectChip
- handlePromptSubmit
- handleExploreCareerPaths
- handleToggleChange (simplified in v1.1.0)

### Animation Performance
- GPU-accelerated transforms (scale, translate)
- will-change hints for animated elements
- Passive event listeners for scroll
- Isolated useScroll/useTransform hooks in CareerPathPanel
- Transform-based animations instead of layout-triggering properties

### Asset Optimization
- Video lazy loading
- Image placeholder URLs
- Conditional rendering based on selectedPage
- Component code-splitting via dynamic imports (where applicable)

---

## Accessibility Considerations

### ARIA Attributes
- `aria-hidden="true"` on duplicate scroll content
- Semantic HTML structure (header, main, section)

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Focus states on buttons and chips

### Screen Readers
- Meaningful alt text (to be added for production images)
- Proper heading hierarchy (h1, h2, h3)

---

## Browser Compatibility

### CSS Features
- **mask-image**: -webkit- prefix included for Safari
- **backdrop-filter**: Modern browsers (no IE11)
- **CSS Grid/Flexbox**: All modern browsers

### JavaScript/React
- ES6+ features (transpiled by Next.js)
- React 18 concurrent features
- Optional chaining (?.)

---

## File Structure

```
src/app/features/Campaigns/
├── CampaignPage.tsx                    # Main component (state management, routing)
├── CAMPAIGN_PAGE_DOCUMENTATION.md      # Technical documentation
├── components/
│   ├── CareerPathPanel.tsx            # Career panel with scroll animations
│   ├── CareerPathing.tsx              # Career graph visualization
│   ├── PathChips.tsx                  # Career path selector chips
│   ├── PromptBar.tsx                  # AI query input bar
│   ├── InfoCard.tsx                   # Reusable content card
│   └── ToggleBar.tsx                  # Hire/Get-hired toggle switch
└── styles/
    └── campaign.css                   # All section styles & animations
```

### Component Hierarchy

```
CampaignPage
├── StickyHeader
├── ToggleBar
└── (Conditional based on selectedPage)
    ├── Hero Section (motion.div)
    ├── CareerPathPanel ← EXTRACTED COMPONENT
    │   ├── CareerPathing
    │   ├── PathChips
    │   └── PromptBar
    ├── Real Journeys Section
    ├── Shortest Path Section
    ├── Match Hiring Section
    ├── Career Pathways Section
    ├── Pre-built Journeys Section
    └── Info Cards Section (mapped)
```

---

## CSS Class Naming Convention

### BEM-inspired Structure
- `.campaign-page-wrapper` - Root container
- `.campaign-header` - Hero section
- `.career-path-widget-panel` - Interactive graph container
- `.real-journeys-section` - Social proof section
- `.shortest-path-section` - Video demonstration
- `.match-hiring-section` - Progress tracking
- `.career-pathways-section` - Imagination exploration
- `.prebuilt-journeys-section` - Scrolling tabs
- `.info-cards-section` - Content cards

### Modifiers
- `.journey-row-left` - Left scroll direction
- `.journey-row-right` - Right scroll direction
- `.progress-dot.active` - Active progress state

---

## Known Limitations & Future Enhancements

### Current Placeholders
1. Career path visualization (placeholder component)
2. Static info cards (hardcoded content)
3. Tab journey data (using "Role A/B/C" placeholders)
4. Video source (placeholder path)

### Recommended Improvements
1. Connect to actual career data API
2. Implement real journey pathways
3. Add loading states for async data
4. Implement error boundaries for component failures

### Resolved Issues

**Issue 1: Scroll Animation Breaking After Toggle Switch**
- **Problem**: Career panel scale animation stopped working after switching between hire/get-hired views
- **Cause**: Framer Motion's useScroll hook wasn't being reset when toggle changed
- **Solution**: Extracted CareerPathPanel into separate component with key prop based on selectedPage
- **Status**: ✅ RESOLVED (v1.1.0)

**Issue 2: Complex Scroll Reset Logic**
- **Problem**: Attempted to use micro-scrolling to re-trigger scroll tracking
- **Cause**: Trying to force scroll tracking refresh without component remount
- **Solution**: Removed complex scroll logic, simplified to basic scroll-to-top on toggle
- **Status**: ✅ RESOLVED (v1.1.0)

---

## Maintenance Notes

### Style Dependencies
- CSS custom properties from global theme
- Font imports (Lexend, Be Vietnam Pro)
- Color system variables

### Update Checklist
- [ ] Update career path chips when adding new roles
- [ ] Replace placeholder images before production
- [ ] Configure actual video sources
- [ ] Test all breakpoints after layout changes
- [ ] Verify scroll animations on different browsers
- [ ] Update localStorage keys if data structure changes
- [ ] Test CareerPathPanel scroll animation after any Framer Motion updates
- [ ] Ensure key prop remains on CareerPathPanel for proper remounting
- [ ] Verify scroll animation works after toggle switch in all browsers

---

## Version History

**Current Version**: 1.1.0

### Changelog

**v1.1.0** (November 27, 2025)
- **MAJOR**: Extracted CareerPathPanel into separate component
- **FIX**: Resolved scroll animation breaking after toggle switch
- **ENHANCEMENT**: Implemented key-based remounting for proper scroll reset
- **REFACTOR**: Simplified handleToggleChange logic
- **CLEANUP**: Removed unused import statements
- **PERFORMANCE**: Isolated scroll tracking to prevent state conflicts

**v1.0.0** (November 27, 2025)
- Initial implementation with 8 major sections
- Responsive design across 4 breakpoints
- Framer Motion animations
- Infinite scroll tabs implementation
- Glass morphism effects
- Career path widget integration
- Pre-built journeys section with scrolling tabs
- Comprehensive technical documentation

---

## Support & Contact

For questions or issues related to the Campaign Page:
- Frontend Engineer: Olivia
- Design System: Refer to Figma design files

---

*Last Updated: November 27, 2025*
