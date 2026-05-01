// components/prompt-flow.tsx
"use client";
import * as React from "react";
import { Icon } from "@components/ui/Icon";
// import { promptBarAPI } from "@app/lib/api/endpoints/promptBar"; // legacy GET /prompt-bar/careerpathing
import "./prompt-flow.css";

type PathKey = "vertical" | "lateral" | "alternate";
type PromptAction = "vertical" | "lateral" | "alternate" | null;
const TEAL = "var(--color-background-brand)";

const PILL = {
  vertical: {
    border: "var(--color-pathway-green-primary)",
    hoverFill: "var(--color-pathway-green-subtle)",
    solid: "var(--color-pathway-green-primary)",
    icon: "arrow-up-right" as const,
  },
  lateral: {
    border: "#8CB5E1",
    hoverFill: "#EFF5FE",
    solid: "#8CB5E1",
    icon: "arrow-left-right" as const,
  },
  alternate: {
    border: "var(--color-pathway-yellow-primary)",
    hoverFill: "var(--color-pathway-yellow-subtle)",
    solid: "var(--color-pathway-yellow-primary)",
    icon: "shuffle" as const,
  },
} as const;

const PILL_TEXT = {
  vertical: "Show me vertical progression from my role",
  lateral: "Show me lateral progression from my role",
  alternate: "Show me alternate progression from my role",
} as const;

// Detect prompt action from input text
function detectPromptAction(query: string): PromptAction {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes("vertical")) {
    return "vertical";
  }
  if (lowerQuery.includes("lateral")) {
    return "lateral";
  }
  if (lowerQuery.includes("alternate")) {
    return "alternate";
  }
  return null;
}

// Get feedback message based on prompt action
function getFeedbackMessage(action: PromptAction): string {
  switch (action) {
    case "vertical":
      return "Exploring the vertical progression from your current role";
    case "lateral":
      return "Exploring the lateral progression from your current role";
    case "alternate":
      return "Exploring the alternate progression from your current role";
    default:
      return "Exploring career paths from your current role";
  }
}

type PromptDimensions = {
  pillHeight: number;
  iconSize: number;
  pillWidth: number;
  fontSizePx: number;
  feedbackTitlePx: number;
  feedbackBodyPx: number;
};

function getPromptDimensions(width: number): PromptDimensions {
  if (width <= 480)
    return {
      pillHeight: 28,
      iconSize: 14,
      pillWidth: 120,
      fontSizePx: 11,
      feedbackTitlePx: 14,
      feedbackBodyPx: 12,
    };
  if (width <= 640)
    return {
      pillHeight: 30,
      iconSize: 15,
      pillWidth: 130,
      fontSizePx: 11.5,
      feedbackTitlePx: 14,
      feedbackBodyPx: 12,
    };
  if (width <= 768)
    return {
      pillHeight: 32,
      iconSize: 16,
      pillWidth: 140,
      fontSizePx: 12,
      feedbackTitlePx: 15,
      feedbackBodyPx: 12.5,
    };
  if (width <= 1024)
    return {
      pillHeight: 33,
      iconSize: 17,
      pillWidth: 150,
      fontSizePx: 12.5,
      feedbackTitlePx: 15,
      feedbackBodyPx: 13,
    };
  if (width <= 1280)
    return {
      pillHeight: 34,
      iconSize: 18,
      pillWidth: 155,
      fontSizePx: 13,
      feedbackTitlePx: 16,
      feedbackBodyPx: 13,
    };
  if (width <= 1440)
    return {
      pillHeight: 35,
      iconSize: 19,
      pillWidth: 158,
      fontSizePx: 13.5,
      feedbackTitlePx: 16,
      feedbackBodyPx: 13,
    };
  if (width <= 1920)
    return {
      pillHeight: 36,
      iconSize: 20,
      pillWidth: 160,
      fontSizePx: 14,
      feedbackTitlePx: 16,
      feedbackBodyPx: 13,
    };
  if (width <= 2560)
    return {
      pillHeight: 40,
      iconSize: 22,
      pillWidth: 180,
      fontSizePx: 15,
      feedbackTitlePx: 18,
      feedbackBodyPx: 14,
    };
  if (width <= 3840)
    return {
      pillHeight: 44,
      iconSize: 24,
      pillWidth: 200,
      fontSizePx: 16,
      feedbackTitlePx: 20,
      feedbackBodyPx: 15,
    };
  return {
    pillHeight: 48,
    iconSize: 26,
    pillWidth: 220,
    fontSizePx: 17,
    feedbackTitlePx: 22,
    feedbackBodyPx: 16,
  };
}

function Pill({
  label,
  kind,
  selected,
  onToggle,
  pillHeight,
  iconSize,
  pillWidth,
  fontSizePx,
}: {
  label: string;
  kind: PathKey;
  selected: boolean;
  onToggle: () => void;
  pillHeight: number;
  iconSize: number;
  pillWidth: number;
  fontSizePx: number;
}) {
  const t = PILL[kind];
  return (
    <button
      onClick={onToggle}
      className={[
        "inline-flex items-center justify-center gap-[8px]",
        "border font-medium transition-colors font-[family-name:var(--font-lexend)]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 whitespace-nowrap",
        selected
          ? "border-transparent bg-[color:var(--solid)]"
          : "bg-white border-[color:var(--border)] hover:bg-[color:var(--hover)]",
      ].join(" ")}
      style={
        {
          "--border": t.border,
          "--hover": t.hoverFill,
          "--solid": t.solid,
          color: "#001A32",
          height: `${pillHeight}px`,
          width: `${pillWidth}px`,
          borderRadius: "35px",
          fontSize: `${fontSizePx}px`,
        } as React.CSSProperties
      }
    >
      <span
        aria-hidden
        className="inline-flex items-center justify-center rounded-full transition-colors shrink-0"
        style={{
          background: selected ? "rgba(255,255,255,0.9)" : t.solid,
          width: `${iconSize}px`,
          height: `${iconSize}px`,
        }}
      >
        <Icon
          name={t.icon}
          size="xs"
          className={selected ? "text-text-primary" : "text-white"}
          style={{
            width: `${iconSize * 0.625}px`,
            height: `${iconSize * 0.625}px`,
          }}
        />
      </span>
      {label}
    </button>
  );
}

export function PromptFlow({
  size = "normal",
  enableAutoText = false,
  onPromptAction,
}: {
  size?: "normal" | "compact";
  enableAutoText?: boolean;
  onPromptAction?: (action: PromptAction) => void;
}) {
  const [selected, setSelected] = React.useState<PathKey | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [promptAction, setPromptAction] = React.useState<PromptAction>(null);
  const [feedbackMessage, setFeedbackMessage] = React.useState<string>(
    "Exploring career paths from your current role",
  );

  React.useEffect(() => {
    if (!expanded) return;
    const id = setTimeout(() => setExpanded(false), 8000);
    return () => clearTimeout(id);
  }, [expanded]);

  // Responsive dimensions: scale with viewport for all breakpoints
  const [dimensions, setDimensions] = React.useState<PromptDimensions>(() =>
    typeof window !== "undefined"
      ? getPromptDimensions(window.innerWidth)
      : getPromptDimensions(1280),
  );
  const [isDesktop, setIsDesktop] = React.useState(
    typeof window !== "undefined" && window.innerWidth >= 1280,
  );
  React.useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setDimensions(getPromptDimensions(w));
      setIsDesktop(w >= 1280);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const {
    pillHeight,
    iconSize,
    pillWidth,
    fontSizePx,
    feedbackTitlePx,
    feedbackBodyPx,
  } = dimensions;

  // Auto-text feature: update query when pill is selected/unselected
  React.useEffect(() => {
    if (!enableAutoText) return;

    if (selected === null) {
      // Pill unselected - clear the query
      setQuery("");
    } else {
      // Pill selected - set query to corresponding text
      setQuery(PILL_TEXT[selected]);
    }
  }, [selected, enableAutoText]);

  const feedbackHeight = expanded ? 80 : 0;

  /** Mirrors `generate_system_instructions` in backend-api `app/controllers/prompt_bar.py` (no HTTP). */
  const generateSystemInstructions = (
    userInput: string,
  ): { system_command: string; feedback_message: string } => {
    const lower = userInput.toLowerCase();
    let userProgressionType: "vertical" | "lateral" | "alternate" = "vertical";
    if (lower.includes("vertical")) {
      userProgressionType = "vertical";
    } else if (lower.includes("lateral")) {
      userProgressionType = "lateral";
    } else if (lower.includes("alternate")) {
      userProgressionType = "alternate";
    }
    const system_command = `progression.${userProgressionType}`;
    const feedback_message = `Exploring the ${userProgressionType} progression from your current role.`;
    return { system_command, feedback_message };
  };

  // Extract prompt action from system_command
  const extractActionFromSystemCommand = (
    systemCommand: string,
  ): PromptAction => {
    if (systemCommand === "progression.vertical") {
      return "vertical";
    }
    if (systemCommand === "progression.lateral") {
      return "lateral";
    }
    if (systemCommand === "progression.alternate") {
      return "alternate";
    }
    return null;
  };

  // --- submit handler ---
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
    setSubmitting(true);

    try {
      // Legacy (disabled): GET /prompt-bar/careerpathing via promptBarAPI.getPromptBarResponse(q, progressionType)
      const response = generateSystemInstructions(q);

      // Extract action from system_command
      const action = extractActionFromSystemCommand(response.system_command);
      setPromptAction(action);

      // Use feedback_message from API response
      setFeedbackMessage(response.feedback_message);

      setSubmitting(false);
      setExpanded(true);

      // Trigger exploration if valid action extracted
      if (action && onPromptAction) {
        setTimeout(() => {
          onPromptAction(action);
        }, 500);
      }
    } catch (error) {
      // API call failed - show default fallback message
      console.error("[PromptFlow] API call failed:", error);
      setFeedbackMessage("Exploring career paths from your current role");
      setPromptAction(null);
      setSubmitting(false);
      setExpanded(true);
      // Do NOT trigger exploration on API error
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void run();
    }
  };

  return (
    <section className="prompt-flow-section rounded-[15px] bg-[#FCFCFC] shadow-[2px_2px_6px_0px_rgba(0,0,0,0.1)] transition-all duration-300 mx-auto flex flex-col overflow-clip">
      {/* feedback header */}
      <div
        className={[
          "overflow-hidden transition-all duration-300 shrink-0",
          expanded ? "mb-3 opacity-100" : "mb-0 h-0 opacity-0",
        ].join(" ")}
        style={{ height: expanded ? `${feedbackHeight}px` : 0 }}
      >
        <h3
          className="font-semibold text-text-primary"
          style={{ fontSize: `${feedbackTitlePx}px` }}
        >
          Generating new career path
        </h3>
        <p
          className="mt-1 leading-6 text-[#4B5563]"
          style={{ fontSize: `${feedbackBodyPx}px` }}
        >
          {feedbackMessage}
        </p>
      </div>

      {/* prompt bar - inner white box; height from CSS (fills section) */}
      <div
        className={[
          "prompt-flow-inner relative rounded-[8px] bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] flex flex-col w-full min-h-0",
          isDesktop ? "items-start" : "items-center justify-center",
        ].join(" ")}
      >
        {/* expand icon - absolute positioned */}
        <button
          aria-label="Expand"
          className="absolute right-[16px] top-[16px] text-text-tertiary/40 hover:text-text-tertiary/60"
          onClick={() => {}}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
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

        {/* row 1 - textarea input; height from CSS flex */}
        <div className="prompt-flow-textarea-wrap w-full flex flex-col min-h-0">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about career paths, e.g., 'Show me leadership roles' or 'How to become a CNO?'"
            className="w-full h-full resize-none bg-transparent font-[family-name:var(--font-be-vietnam-pro)] font-medium text-text-primary placeholder:text-text-tertiary/40 focus:outline-none"
            style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.6 }}
            aria-label="Prompt"
          />
          {error && (
            <div
              className="text-red-600 mt-1"
              style={{ fontSize: `${Math.max(11, fontSizePx - 2)}px` }}
            >
              {error}
            </div>
          )}
        </div>

        {/* row 2 - pills and submit - full width, space between */}
        <div className="flex items-center justify-between w-full shrink-0">
          {/* pills container */}
          <div className="flex items-center gap-[11px]">
            <Pill
              label="Vertical pathway"
              kind="vertical"
              selected={selected === "vertical"}
              onToggle={() =>
                setSelected((s) => (s === "vertical" ? null : "vertical"))
              }
              pillHeight={pillHeight}
              iconSize={iconSize}
              pillWidth={pillWidth}
              fontSizePx={fontSizePx}
            />
            <Pill
              label="Lateral pathway"
              kind="lateral"
              selected={selected === "lateral"}
              onToggle={() =>
                setSelected((s) => (s === "lateral" ? null : "lateral"))
              }
              pillHeight={pillHeight}
              iconSize={iconSize}
              pillWidth={pillWidth}
              fontSizePx={fontSizePx}
            />
            <Pill
              label="Alternate pathway"
              kind="alternate"
              selected={selected === "alternate"}
              onToggle={() =>
                setSelected((s) => (s === "alternate" ? null : "alternate"))
              }
              pillHeight={pillHeight}
              iconSize={iconSize}
              pillWidth={pillWidth}
              fontSizePx={fontSizePx}
            />
          </div>

          {/* submit button */}
          <button
            onClick={run}
            disabled={submitting}
            className="grid place-items-center rounded-full transition-transform active:scale-95 shrink-0 disabled:opacity-60"
            style={{
              background: TEAL,
              width: "36px",
              height: "36px",
            }}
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
    </section>
  );
}
