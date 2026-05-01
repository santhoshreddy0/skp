const ENTRY_DETAIL_PUBLIC = "/video-resume-entry-detail";

export const VIDEO_RESUME_ENTRY_DETAIL_ASSETS = {
  close: `${ENTRY_DETAIL_PUBLIC}/close.svg`,
  recordDot: `${ENTRY_DETAIL_PUBLIC}/record-dot.svg`,
  skillTick: `${ENTRY_DETAIL_PUBLIC}/skill-tick.svg`,
  videoPoster: `${ENTRY_DETAIL_PUBLIC}/video-poster.jpg`,
  progressBar: `${ENTRY_DETAIL_PUBLIC}/progress-bar.svg`,
  playIcon: `${ENTRY_DETAIL_PUBLIC}/play-icon.svg`,
} as const;

export const VIDEO_RESUME_ENTRY_DETAIL_UI = {
  WHAT_YOU_COVERED: "WHAT YOU COVERED",
  SKILLS_EXTRACTED: "SKILLS EXTRACTED",
  PLAYER_CURRENT: "0:02",
  PLAYER_SKIP_LABEL: "10",
} as const;

export const VIDEO_RESUME_ENTRY_DETAIL_JOURNALING = {
  whatYouCoveredParts: [
    {
      t: "text" as const,
      v: "You walked through the coordination layer of your clinical day, managing ",
    },
    {
      t: "highlight" as const,
      v: "care plans across multiple teams",
    },
    {
      t: "text" as const,
      v: ", handling ",
    },
    {
      t: "highlight" as const,
      v: "time-sensitive communication under pressure",
    },
    {
      t: "text" as const,
      v: ", and navigating ",
    },
    {
      t: "highlight" as const,
      v: "competing patient priorities",
    },
    {
      t: "text" as const,
      v: ". You mentioned a strong pull toward roles where that coordination work is the main job, not the side job.",
    },
  ],
  skills: [
    "Clinical Decision-Making",
    "Care Coordination",
    "Priority Management",
    "Pressure Handling",
    "Patient Advocacy",
  ],
} as const;

export const VIDEO_RESUME_ENTRY_DETAIL_SCREENING = {
  whatYouCoveredParts: [
    {
      t: "text" as const,
      v: "You answered screening prompts with clear examples of ",
    },
    {
      t: "highlight" as const,
      v: "stakeholder alignment",
    },
    {
      t: "text" as const,
      v: " and ",
    },
    {
      t: "highlight" as const,
      v: "measurable outcomes",
    },
    {
      t: "text" as const,
      v: ", and you tied your experience back to the role requirements.",
    },
  ],
  skills: [
    "Stakeholder Communication",
    "Results Orientation",
    "Structured Storytelling",
    "Role Fit Articulation",
    "Prioritization",
  ],
} as const;

export const VIDEO_RESUME_ENTRY_DETAIL_AUDIO = {
  whatYouCoveredParts: [
    { t: "text" as const, v: "In this voice note you reflected on " },
    { t: "highlight" as const, v: "day-to-day wins" },
    { t: "text" as const, v: ", " },
    { t: "highlight" as const, v: "blockers" },
    { t: "text" as const, v: ", and " },
    { t: "highlight" as const, v: "what you want next" },
    { t: "text" as const, v: " in your career." },
  ],
  skills: [
    "Self-reflection",
    "Verbal clarity",
    "Goal articulation",
    "Honest assessment",
    "Momentum",
  ],
} as const;
