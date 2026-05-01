# Frontend Architecture

This document explains the folder structure of our Next.js frontend and how the different layers interact.  
It is the **source of truth** for contributors.

---

## Goals & Principles

- **Feature-first**: group code by domain (campaign, landing, auth, billing, etc.).
- **Separation of concerns**: routing wires things together, features own business logic, services own data, components are pure UI.
- **One-way imports**: presentation → feature logic → services/lib. Never the reverse.
- **Reusable primitives**: shared UI components and utilities live outside of features.
- **Self-contained features**: each feature folder holds everything it needs (UI, hooks, services).

---

## Directory Tree

boilerplate code example: [Github](https://github.com/nhanluongoe/nextjs-boilerplate)

```txt
project-root/
├── public/                           # Static files served as-is
│   ├── favicon.ico
│   ├── fonts/
│   └── images/
│
├── src/                              # All application code
│   ├── app/                          # Next.js App Router
│   │   ├── (unauth)/                 # Public routes group
│   │   │   ├── layout.tsx            # Layout for public pages
│   │   │   ├── page.tsx              # Default unauth index (/)
│   │   │   │
│   │   │   ├── landing/              # /landing marketing page
│   │   │   │   ├── page.tsx
│   │   │   │   ├── components/
│   │   │   │   │   ├── HeroSection.tsx
│   │   │   │   │   ├── Features.tsx
│   │   │   │   │   └── CTA.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useScrollSpy.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── landingApi.ts
│   │   │   │   └── types/
│   │   │   │       └── LandingSection.ts
│   │   │   │
│   │   │   ├── campaign/             # /campaign marketing page
│   │   │   │   ├── page.tsx
│   │   │   │   ├── components/
│   │   │   │   │   ├── CampaignCard.tsx
│   │   │   │   │   └── StatsBanner.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useCampaignData.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── campaignApi.ts
│   │   │   │   └── types/
│   │   │   │       └── Campaign.ts
│   │   │   │
│   │   │   ├── signup/               # /signup auth flow
│   │   │   │   ├── page.tsx
│   │   │   │   ├── components/
│   │   │   │   │   ├── SignupForm.tsx
│   │   │   │   │   └── PasswordStrength.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useSignup.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── signupApi.ts
│   │   │   │   └── types/
│   │   │   │       └── SignupPayload.ts
│   │   │   │
│   │   │   └── login/                # /login auth flow
│   │   │       ├── page.tsx
│   │   │       ├── components/
│   │   │       │   └── LoginForm.tsx
│   │   │       ├── hooks/
│   │   │       │   └── useLogin.ts
│   │   │       ├── services/
│   │   │       │   └── loginApi.ts
│   │   │       └── types/
│   │   │           └── LoginPayload.ts
│   │   │
│   │   ├── (auth)/                   # Private routes group
│   │   │   ├── layout.tsx            # Layout for authenticated pages
│   │   │   ├── career/               # /career - career mapping
│   │   │   │   └── page.tsx
│   │   │   ├── chat/                 # /chat
│   │   │   │   └── page.tsx
│   │   │   ├── matches/              # /matches - job matches
│   │   │   │   └── page.tsx
│   │   │   ├── profile/              # /profile
│   │   │   │   └── page.tsx
│   │   │   └── updates/              # /updates
│   │   │       └── page.tsx
│   │   │
│   │   ├── auth/                     # Auth callback routes
│   │   │   └── linkedin/callback/    # LinkedIn OAuth callback
│   │   │       └── page.tsx
│   │   │
│   │   ├── design-system/            # Design system demos (dev only)
│   │   │   ├── page.tsx
│   │   │   ├── buttons/
│   │   │   ├── cards/
│   │   │   ├── forms/
│   │   │   └── ...
│   │   │
│   │   ├── features/                 # Feature modules (co-located with app)
│   │   │   ├── Campaigns/            # Campaign page feature
│   │   │   │   ├── CampaignPage.tsx
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   └── styles/
│   │   │   └── webapp/               # Webapp feature components
│   │   │       └── components/
│   │   │           ├── signupPage.tsx
│   │   │           ├── loginModal.tsx
│   │   │           ├── nav-bar.tsx
│   │   │           └── ...
│   │   │
│   │   ├── lib/                      # App-level lib (api, redux, hooks)
│   │   │   ├── api/
│   │   │   │   ├── client.ts
│   │   │   │   └── endpoints/
│   │   │   ├── redux/
│   │   │   │   ├── store.ts
│   │   │   │   ├── hooks.ts
│   │   │   │   └── slices/
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   └── useProtectedRoute.ts
│   │   │   └── firebase.ts
│   │   │
│   │   ├── types/                    # App-level types
│   │   │   ├── auth.ts
│   │   │   └── global.ts
│   │   │
│   │   ├── globals.css               # Global CSS
│   │   ├── design-tokens.css         # Design tokens
│   │   ├── layout.tsx                # Global app layout
│   │   ├── page.tsx                  # Root page
│   │   ├── providers.tsx             # App providers (Redux, etc.)
│   │   ├── middleware.ts             # Next.js middleware
│   │   ├── robots.ts                 # Robots.txt
│   │   └── sitemap.ts                # Sitemap.xml
│   │
│   ├── components/                   # Global components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── ui/                       # Atomic design primitives
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Card.tsx
│   │       └── Tag.tsx
│   │
│   ├── context/                      # Global React providers
│   │   ├── AuthProvider.tsx
│   │   └── ThemeProvider.tsx
│   │
│   ├── hooks/                        # Global reusable hooks
│   │   ├── useMediaQuery.ts
│   │   └── useLocalStorage.ts
│   │
│   ├── services/                     # Infrastructure & shared services
│   │   ├── http/                     # Fetch/Axios wrappers
│   │   │   └── client.ts
│   │   ├── auth.ts                   # Token mgmt
│   │   ├── analytics.ts              # Analytics adapter
│   │   └── featureFlags.ts
│   │
│   ├── lib/                          # Utilities & wrappers
│   │   ├── env.ts
│   │   ├── logger.ts
│   │   └── queryClient.ts
│   │
│   ├── styles/                       # Global styles
│   │   ├── global.css
│   │   └── tailwind.css
│   │
│   ├── types/                        # Global TS types
│   │   └── global.ts
│   │
│   ├── utils/                        # Global utility functions
│   │   └── helpers.ts
│   │
│   └── tests/                        # Test setup & utilities
│       └── setupTests.ts
│
├── .eslintrc.json                    # ESLint configuration
├── eslint.config.mjs                 # ESLint flat config
├── .prettierrc                       # Prettier configuration
├── commitlint.config.ts              # Commitlint configuration
├── lint-staged.config.js             # Lint-staged configuration
├── next-env.d.ts
├── next.config.ts                    # Next.js configuration
├── package.json
├── package-lock.json
├── postcss.config.mjs
└── tsconfig.json                     # TypeScript configuration
```

## Folder Purposes

### `public/`

- Static files served as-is (favicons, fonts, images).
- Available directly at `/filename.ext`.

---

### `src/app/`

- **Next.js routing layer.**
  - `page.tsx` → entry for a route.
  - `layout.tsx` → layout wrapper.
  - Subfolders = routes (`/campaign`, `/landing`, `/webapp`).
- Keep logic minimal: only wire together features/components.

---

### `src/components/`

- **Reusable UI primitives (design system).**
  - `ui/` → atoms (Button, Input, Card).
  - `layout/` → app-wide layout pieces (Header, Footer, Modal).
  - `forms/` → form building blocks.
- Dumb components only: **no API calls or feature logic**.

---

### `src/features/`

- **Domain modules** with everything they need:
  - `components/` – feature-specific UI.
  - `hooks/` – state/side-effect logic.
  - `services/` – calls into shared infra.
  - `context/` – feature-level providers.
  - `types/` – feature models.
- Self-contained, easy to maintain, and easy to test.

---

### `src/hooks/`

- **Reusable hooks** used across features.
- Examples: `useMediaQuery`, `useLocalStorage`.

---

### `src/context/`

- **Global React providers**:
  - `AuthProvider`, `ThemeProvider`.
- Only for **cross-cutting state**.

---

### `src/services/`

- **Infrastructure and shared services:**
  - `http/` – fetch/axios wrappers.
  - `auth.ts` – token management.
  - `analytics.ts` – tracking adapter.
- No feature-specific logic here.

---

### `src/lib/`

- **Utilities, helpers, wrappers** around third-party libraries.
- Examples:
  - `env.ts`
  - `logger.ts`
  - `queryClient.ts`

---

### `src/styles/`

- **Global styles** (CSS variables, resets).
- Feature/component-specific styles **co-located**.
- Note: This project uses Tailwind CSS v4 with CSS-based configuration in `globals.css` and `design-tokens.css` (no separate tailwind.config file).

---

### `src/tests/`

- **Testing setup and utilities.**
- Unit tests should sit **next to the code** they test.

---

### `src/types/`

- **Global TypeScript definitions** (e.g., `User`, `ApiError`).
- Feature-specific types stay in that feature folder.

## How It All Fits Together

- **Routes (`app/`)** are entry points: they import feature modules and shared components.
- **Features (`features/`)** encapsulate domain logic (auth, campaign, billing).
- **Shared components (`components/`)** provide dumb UI building blocks used by features.
- **Services (`services/`)** handle data fetching, analytics, and I/O. Features use their own service facades that call into these.
- **Lib (`lib/`)** provides cross-cutting helpers (env, logger, query config).
- **Context (`context/`)** provides global state.
- **Hooks (`hooks/`)** and **Types (`types/`)** support reusability.

---

## Import Rules

Imports should always flow downward:

`app → features → components → services/lib`

## Contribution Guidelines

- **New business logic?** → Add/extend a feature.
- **New page?** → Add a route under `app/`.
- **Need data?** → Add API call in `features/<name>/services/`.
- **Need a reusable UI piece?** → Add to `components/ui/`.
- **Shared utility?** → Put in `lib/`.
- **Animations (e.g., GSAP)?** → In feature component/hooks or `lib/animations/`.
- **Tests?** → Co-locate unit tests; update `tests/` for setup.

---

## Quick Reference Table

| Folder            | Purpose                                                   | Do                                                | Don’t                                                  |
| ----------------- | --------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------ |
| `public/`         | Static assets (favicons, fonts, images).                  | Put files you want served directly at `/file.ext` | Add code or logic here.                                |
| `src/app/`        | Next.js App Router: routes & layouts.                     | Create new pages/routes, keep logic minimal.      | Put feature logic or API calls here.                   |
| `src/components/` | Reusable UI primitives (design system).                   | Add dumb UI pieces: buttons, inputs, forms.       | Add business logic or API calls.                       |
| `src/features/`   | Domain modules with UI, hooks, services, context.         | Keep feature code self-contained.                 | Mix unrelated features or put shared code here.        |
| `src/hooks/`      | Cross-feature reusable React hooks.                       | Add generic hooks (e.g. `useMediaQuery`).         | Add feature-specific hooks.                            |
| `src/context/`    | Global providers for cross-cutting state.                 | AuthProvider, ThemeProvider, etc.                 | Add feature-specific state.                            |
| `src/services/`   | Infrastructure & shared services (HTTP, auth, analytics). | Wrap APIs, tokens, analytics.                     | Put feature-specific logic here.                       |
| `src/lib/`        | Utilities, helpers, wrappers for 3rd-party libs.          | Env vars, logger, query client, animations.       | Add feature-specific or UI code.                       |
| `src/styles/`     | Global styles (Tailwind config, CSS vars).                | Add resets or variables.                          | Put component/feature styles here (co-locate instead). |
| `src/tests/`      | Test setup & utilities.                                   | Keep test utilities global.                       | Put actual tests here (co-locate with code).           |
| `src/types/`      | Global TypeScript definitions.                            | Add types shared across features.                 | Put feature-specific types here (keep inside feature). |

---

## State Management

**Single rule:** the **server is the source of truth**; clients are fast, minimal views.

### Layers

#### Server State (authoritative)

- Fetch via **Server Components (RSC)** and/or **Server Actions**; pass data to clients only when interactivity is required.
- **Authenticated responses are non-cacheable**; public pages may use **CDN/ISR** with care.

#### Feature/UI State (ephemeral)

- Lives in `src/features/<domain>/hooks/*` (forms, tabs, modals, filters).
- **Co-locate** with the feature; avoid pushing UI state into global providers.

#### Global Cross-Cutting State

- Tiny providers in `src/context/*` (**Auth**, **Theme**, **Feature Flags**).
- **No domain-specific business state** here.

#### Auth & Sessions

- Session truth is **server-side** (cookie session + **CSRF**).
- Clients receive a **minimal user snapshot**; never gate security on client state.
- For public users (consented), the server may set an **anonymous ID (`aid`)** (HttpOnly, Secure) for stitching pre-login activity.

#### Client Data Layer (when needed)

- Use a thin cache (e.g., React Query via `lib/queryClient.ts`) for search, infinite scroll, optimistic UX.
- **Invalidate** on meaningful mutations; do **not** mirror server business rules in the client.

#### Prompt Bar Context (public + auth)

- Browser sends a **minimal payload** (prompt text + context refs + `event_id`) to a server endpoint.
- The **server assembles full context** (route, selections, recent actions), calls model/tools, and **streams** the response.
- Analytics stores **derived metrics** (latency, tokens, tools, success), **not raw text**.

#### Analytics & Consent (GA4 + Meta)

- All tracking flows through `src/services/analytics.ts` (**consent-aware adapter**).
- **Client (behavioral, no PII):** `page_view`, `cta_click`, `campaign_card_*`, `prompt_submit`.
- **Server (conversion-grade):** `signup_complete`, (later) `purchase`/`plan_upgrade`, `prompt_stream_end` via GA4 **Measurement Protocol** & Meta **Conversions API** with shared `event_id` (**dedupe**).
- **Google Consent Mode v2** and Meta gating ensure tracking runs only **with consent**.

#### Identity Stitching

- Public events are keyed to **`aid`**; on login/signup, backend **stitches** `user_id ↔ aid` using a short-lived **signed handoff** (OAuth `state` or equivalent).
- **No identity mapping** occurs in client code.

### Guardrails

- **Privacy:** never send PII to analytics vendors; no PII in cookies or URLs.
- **Security:** CSRF on all state-changing POSTs; rate-limit Prompt Bar endpoint; role checks on the server.
- **Boundaries:** enforce `app → features → components → services/lib` with ESLint and TS path aliases.
- **Resilience:** dedupe by `event_id`; limit retries; authenticated content **not cached**.

---

## Signup Page Responsive Design

The signup page (`src/app/features/webapp/components/signupPage.tsx`) uses responsive breakpoints for fullscreen desktop/laptop views.

### Breakpoints

| Breakpoint | Screen Width | Tailwind Prefix |
| ---------- | ------------ | --------------- |
| xl         | 1440px       | `xl:`           |
| 2xl        | 1920px       | `2xl:`          |

### Step 6 (Preview Resume) Specifications

#### Header (Title + Subtitle)

- **xl (1440):** Total height 49px, title 24px font, subtitle 12px font
- **2xl (1920):** Normal line height, title 32px font, subtitle 14px font

#### PDF Icon and Text Gap

- **xl (1440):** 12px
- **2xl (1920):** 16px

#### Section Titles (Profile, Work Experience, Education, Certifications, Licenses)

- **xl (1440):** 16px, font-weight 700, color #001A32, font-family Lexend
- **2xl (1920):** 20px, font-weight 700, color #001A32, font-family Lexend

#### Section Spacing

- **xl (1440):** 48px between sections
- **2xl (1920):** 56px between sections

#### Title to Content Gap

- **xl (1440):** 24px
- **2xl (1920):** 28px

#### Profile Form Grid

- **xl (1440):** gap-x 24px, gap-y 16px
- **2xl (1920):** gap-x 24px, gap-y 20px

#### Item Spacing (Work Experience, Education, Certifications, Licenses)

- **xl (1440):** 24px between items, no padding
- **2xl (1920):** 28px between items, no padding

#### Logo Sizes (Work Experience, Education only)

| State        | xl (1440) | 2xl (1920) |
| ------------ | --------- | ---------- |
| Default item | 56x56     | 68x68      |
| Editing form | 72x72     | 87x87      |

Note: Certifications and Licenses sections do not have logos.
