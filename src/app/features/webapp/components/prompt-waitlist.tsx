// components/prompt-waitlist.tsx
// Same as prompt-unauth.tsx but uses useWaitlist instead of useSignup
"use client";
import * as React from "react";
import { useWaitlist } from "./waitlistModal";

type PathKey = "vertical" | "lateral" | "alternate";
const TEAL = "var(--color-background-brand)";

/** 🔐 TEMP: replace with real auth */
const SIGNED_IN = false;

const PILL = {
  vertical: {
    border: "var(--color-pathway-green-primary)",
    hoverFill: "var(--color-pathway-green-subtle)",
    solid: "var(--color-pathway-green-primary)",
  },
  lateral: {
    border: "var(--color-pathway-blue-primary)",
    hoverFill: "var(--color-pathway-blue-subtle)",
    solid: "var(--color-pathway-blue-primary)",
  },
  alternate: {
    border: "var(--color-pathway-yellow-primary)",
    hoverFill: "var(--color-pathway-yellow-subtle)",
    solid: "var(--color-pathway-yellow-primary)",
  },
} as const;

function Pill({
  label,
  kind,
  selected,
  onToggle,
  onRequireAuth,
  pillHeight,
  iconSize,
}: {
  label: string;
  kind: PathKey;
  selected: boolean;
  onToggle: () => void;
  onRequireAuth: () => void;
  pillHeight: number;
  iconSize: number;
}) {
  const t = PILL[kind];
  const handleClick = () => {
    if (!SIGNED_IN) {
      onRequireAuth();
      return;
    }
    onToggle();
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        "group inline-flex items-center gap-2",
        "border-2 px-3 text-[12px] font-semibold transition-colors",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 whitespace-nowrap",
        selected && SIGNED_IN
          ? "border-transparent bg-[color:var(--solid)]"
          : "border-transparent shadow-[inset_0_0_0_1px_var(--border)] hover:border-[color:var(--border)] hover:bg-[color:var(--hover)] hover:shadow-none",
      ].join(" ")}
      style={
        {
          "--border": t.border,
          "--hover": t.hoverFill,
          "--solid": t.solid,
          color: "var(--color-text-primary)",
          height: `${pillHeight}px`,
          width: "160px",
          borderRadius: "35px",
        } as React.CSSProperties
      }
    >
      <span
        aria-hidden
        className="inline-block rounded-full transition-colors shrink-0"
        style={{
          background:
            selected && SIGNED_IN ? "rgba(255,255,255,0.9)" : t.hoverFill,
          width: `${iconSize}px`,
          height: `${iconSize}px`,
        }}
      />
      {label}
    </button>
  );
}

// Helper function to calculate dimensions synchronously (for initial state)
function calculateDimensions(expanded: boolean) {
  // Check if we're in a browser environment
  if (typeof window === "undefined") {
    // SSR fallback - use laptop size as default (most common case)
    // This reduces hydration mismatches for most users
    return {
      width: 800,
      outerHeight: expanded ? 224 : 144,
      innerHeight: 120,
      pillHeight: 32,
      iconSize: 16,
    };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Use smaller size if height < 1024px, regardless of width
  const useSmallSize = vh < 1024;

  if (useSmallSize) {
    // Small height - use laptop size
    return {
      width: 800,
      outerHeight: expanded ? 224 : 144,
      innerHeight: 120,
      pillHeight: 32,
      iconSize: 16,
    };
  } else if (vw >= 1475) {
    // Desktop
    return {
      width: 990,
      outerHeight: expanded ? 252 : 172,
      innerHeight: 148,
      pillHeight: 36,
      iconSize: 20,
    };
  } else if (vw >= 1024) {
    // Laptop
    return {
      width: 800,
      outerHeight: expanded ? 224 : 144,
      innerHeight: 120,
      pillHeight: 32,
      iconSize: 16,
    };
  } else {
    // For smaller screens (tablet/mobile - to be handled later)
    return {
      width: Math.min(vw - 32, 800),
      outerHeight: expanded ? 224 : 144,
      innerHeight: 120,
      pillHeight: 32,
      iconSize: 16,
    };
  }
}

export function PromptFlowWaitlist({
  size = "normal",
}: {
  size?: "normal" | "compact";
}) {
  const { open } = useWaitlist();
  const [selected, setSelected] = React.useState<PathKey | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const requireAuth = () => open({ source: "prompt-bar" });

  React.useEffect(() => {
    if (!expanded) return;
    const id = setTimeout(() => setExpanded(false), 8000);
    return () => clearTimeout(id);
  }, [expanded]);

  const isCompact = size === "compact";

  // Use lazy initializer to calculate dimensions only on client
  // This ensures SSR and client start with the same default (laptop size)
  // but client can calculate the correct size immediately
  const [width, setWidth] = React.useState(
    () =>
      typeof window !== "undefined" ? calculateDimensions(expanded).width : 800, // SSR default (laptop size)
  );
  const [outerHeight, setOuterHeight] = React.useState(
    () =>
      typeof window !== "undefined"
        ? calculateDimensions(expanded).outerHeight
        : expanded
          ? 224
          : 144, // SSR default
  );
  const [innerHeight, setInnerHeight] = React.useState(() =>
    typeof window !== "undefined"
      ? calculateDimensions(expanded).innerHeight
      : 120,
  );
  const [pillHeight, setPillHeight] = React.useState(() =>
    typeof window !== "undefined"
      ? calculateDimensions(expanded).pillHeight
      : 32,
  );
  const [iconSize, setIconSize] = React.useState(() =>
    typeof window !== "undefined" ? calculateDimensions(expanded).iconSize : 16,
  );

  React.useEffect(() => {
    const updateDimensions = () => {
      const dims = calculateDimensions(expanded);
      setWidth(dims.width);
      setOuterHeight(dims.outerHeight);
      setInnerHeight(dims.innerHeight);
      setPillHeight(dims.pillHeight);
      setIconSize(dims.iconSize);
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, [expanded]);

  // --- submit handler & edge cases
  const run = async () => {
    const q = query.trim();
    if (!q) {
      setError("Type something first.");
      return;
    }
    if (q.length > 600) {
      setError("Please keep your question under 600 characters.");
      return;
    }
    setError(null);

    // Gate when logged out: open waitlist modal, do NOT show banner
    if (!SIGNED_IN) {
      requireAuth(); // <-- open waitlist modal
      return;
    }

    setSubmitting(true);

    // TODO: call your backend here
    // await fetch('/api/generate', { method:'POST', body: JSON.stringify({ q, mode:selected }) });

    setSubmitting(false);
    setExpanded(true); // only when signed in
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void run();
    }
  };

  const selectOne = (key: PathKey) =>
    setSelected((s) => (s === key ? null : key));

  return (
    <section
      className={[
        "rounded-3xl bg-white shadow-[0_6px_24px_rgba(0,0,0,0.08)] transition-all duration-300 mx-auto flex flex-col",
        isCompact ? "p-3" : "p-4",
      ].join(" ")}
      style={{ width: `${width}px`, height: `${outerHeight}px` }}
      suppressHydrationWarning
    >
      {/* feedback header (only after sign-in) */}
      <div
        className={[
          "overflow-hidden transition-all duration-300 shrink-0",
          expanded ? "mb-3 max-h-24 opacity-100" : "mb-0 max-h-0 opacity-0",
        ].join(" ")}
      >
        <h3 className="text-[16px] font-semibold text-[#0B233D]">
          Generating new career path
        </h3>
        <p className="mt-1 text-[13px] leading-6 text-text-secondary">
          We&apos;ll tailor suggestions based on your prompt
          {selected ? ` and your ${selected} pathway preference.` : "."}
        </p>
      </div>

      {/* prompt bar */}
      <div
        className={[
          "relative rounded-2xl border border-slate-100 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.06)] flex flex-col shrink-0",
          isCompact ? "p-3" : "p-4",
        ].join(" ")}
        style={{ height: `${innerHeight}px` }}
        suppressHydrationWarning
      >
        {/* expand icon */}
        <button
          aria-label="Expand"
          className="absolute right-3 top-3 text-[#1F2937]/80 hover:text-[#1F2937]"
          onClick={() => {}}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M14 5h5v5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M19 5l-6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M10 19H5v-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 19l6-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="flex-1 flex flex-col gap-1.5 min-h-0">
          {/* row 1 */}
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about career paths, e.g., 'Show me leadership roles' or 'How to become a CNO?'"
            className={[
              "w-full resize-none rounded-xl bg-transparent overflow-y-auto font-medium text-[#0B233D] placeholder:text-[#C7CFD9] focus:outline-none flex-1",
              "text-[14px] leading-5 px-2.5 py-2 pr-12",
            ].join(" ")}
            aria-label="Prompt"
          />
          {/* error line */}
          {error && (
            <div className="text-[12px] text-red-600 px-1 -mt-1">{error}</div>
          )}

          {/* row 2 */}
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <Pill
                label="Vertical pathway"
                kind="vertical"
                selected={selected === "vertical"}
                onToggle={() => selectOne("vertical")}
                onRequireAuth={requireAuth}
                pillHeight={pillHeight}
                iconSize={iconSize}
              />
              <Pill
                label="Lateral pathway"
                kind="lateral"
                selected={selected === "lateral"}
                onToggle={() => selectOne("lateral")}
                onRequireAuth={requireAuth}
                pillHeight={pillHeight}
                iconSize={iconSize}
              />
              <Pill
                label="Alternate pathway"
                kind="alternate"
                selected={selected === "alternate"}
                onToggle={() => selectOne("alternate")}
                onRequireAuth={requireAuth}
                pillHeight={pillHeight}
                iconSize={iconSize}
              />
            </div>
            <button
              onClick={run}
              disabled={submitting}
              className={[
                "grid place-items-center rounded-full transition-transform active:scale-95 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed",
                "h-9 w-9",
              ].join(" ")}
              style={{ background: TEAL }}
              aria-label="Submit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M7 9l5-4 5 4"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
