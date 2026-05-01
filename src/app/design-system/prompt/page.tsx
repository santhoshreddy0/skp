// app/design-system/prompt-flow-morph/page.tsx
"use client";

import * as React from "react";

type PathKey = "vertical" | "lateral" | "alternate";
const TEAL = "#46E9D9";

/** Token map */
const PILL = {
  vertical: { border: "#9CBB8F", hoverFill: "#EEF5EA", solid: "#9CBB8F" },
  lateral: { border: "#8CB5E1", hoverFill: "#EFF5FE", solid: "#8CB5E1" },
  alternate: { border: "#F5CE56", hoverFill: "#FFF7E6", solid: "#F5CE56" },
} as const;

/** Pill — compact size; CSS-only state (no JS hover mutations) */
function Pill({
  label,
  kind,
  selected,
  onToggle,
}: {
  label: string;
  kind: PathKey;
  selected: boolean;
  onToggle: () => void;
}) {
  const t = PILL[kind];

  // expose colors to CSS via vars so Tailwind arbitrary values can use them
  const vars: React.CSSProperties = {
    // @ts-expect-error - custom props
    "--pill-border": t.border,
    "--pill-hover": t.hoverFill,
  };

  // Selected = solid, no border; Unselected = constant 2px transparent border + faux 1px hairline via inset shadow.
  return (
    <button
      onClick={onToggle}
      style={selected ? { ...vars, background: PILL[kind].solid } : vars}
      className={[
        "group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[14px] font-semibold",
        "transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
        selected
          ? [
              "border-2 border-transparent shadow-none",
              "bg-[var(--pill-solid,transparent)]", // fallback if not injected
            ].join(" ")
          : [
              "border-2 border-transparent",
              "shadow-[inset_0_0_0_1px_var(--pill-border)]",
              "hover:border-[var(--pill-border)] hover:bg-[var(--pill-hover)] hover:shadow-none",
            ].join(" "),
      ].join(" ")}
    >
      <span
        aria-hidden
        className="inline-block h-6 w-6 rounded-full transition-colors"
        style={{
          background: selected ? "rgba(255,255,255,0.9)" : PILL[kind].hoverFill,
        }}
      />
      {label}
    </button>
  );
}

export default function Page() {
  const [selected, setSelected] = React.useState<PathKey | null>(null);
  const [expanded, setExpanded] = React.useState(false);

  // Auto-collapse the expanded header after 8 seconds
  const timerRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!expanded) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExpanded(false), 8000);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [expanded]);

  return (
    <div className="min-h-screen bg-[#FCFCFC] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-3xl bg-white p-6 shadow-[0_6px_24px_rgba(0,0,0,0.08)]">
          {/* EXPANDING HEADER — grows the outer container on submit (auto-hides after 8s) */}
          <div
            className={[
              "overflow-hidden transition-all duration-300",
              expanded ? "mb-4 max-h-28 opacity-100" : "mb-0 max-h-0 opacity-0",
            ].join(" ")}
          >
            <h3 className="text-[18px] font-semibold text-[#0B233D]">
              Generating new career path
            </h3>
            <p className="mt-1 text-[14px] leading-6 text-[#4B5563]">
              Text describing the system feedback information related to what
              the user has typed in the prompt bar will be displayed here.
            </p>
          </div>

          {/* PROMPT BAR (fixed size; two-row grid: textarea + controls) */}
          <div className="relative rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]">
            {/* Expand icon (placeholder) */}
            <button
              aria-label="Expand"
              className="absolute right-4 top-4 text-[#1F2937]/80 hover:text-[#1F2937]"
              onClick={() => {}}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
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

            <div className="grid grid-rows-[1fr_auto] gap-3">
              {/* Row 1: textarea at h-24 */}
              <textarea
                placeholder="Ask about career paths, e.g., ‘Show me leadership roles’ or ‘How to become a CNO?’"
                className={[
                  "h-24 w-full resize-none rounded-xl bg-transparent",
                  "overflow-y-auto",
                  "text-[15px] leading-6 font-medium",
                  "text-[#0B233D] placeholder:text-[#C7CFD9]",
                  "pl-3 pr-16 pt-3 pb-3",
                  "focus:outline-none",
                ].join(" ")}
              />

              {/* Row 2: pills + submit */}
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill
                    label="Vertical pathway"
                    kind="vertical"
                    selected={selected === "vertical"}
                    onToggle={() =>
                      setSelected((s) => (s === "vertical" ? null : "vertical"))
                    }
                  />
                  <Pill
                    label="Lateral pathway"
                    kind="lateral"
                    selected={selected === "lateral"}
                    onToggle={() =>
                      setSelected((s) => (s === "lateral" ? null : "lateral"))
                    }
                  />
                  <Pill
                    label="Alternate pathway"
                    kind="alternate"
                    selected={selected === "alternate"}
                    onToggle={() =>
                      setSelected((s) =>
                        s === "alternate" ? null : "alternate",
                      )
                    }
                  />
                </div>

                <button
                  onClick={() => setExpanded(true)}
                  className="grid h-9 w-9 place-items-center rounded-full transition-transform active:scale-95"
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
          {/* /PROMPT BAR */}
        </section>
      </div>
    </div>
  );
}
