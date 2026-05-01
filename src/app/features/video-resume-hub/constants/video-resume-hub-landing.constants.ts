export const VIDEO_RESUME_HUB_LANDING_JOURNALING_MODE_CARD_STYLE = {
  background:
    "linear-gradient(#ffffff, #ffffff) padding-box, linear-gradient(136.62deg, rgb(140, 114, 255) 0.67%, rgb(70, 233, 217) 97.42%) border-box",
  border: "3px solid transparent",
  backgroundClip: "padding-box, border-box",
} as const;

export const VIDEO_RESUME_HUB_LANDING_UI = {
  TITLE: "Video Resume — Your story",
  SUBTITLE:
    "Talk through your experience, and we\u2019ll help uncover the skills, value, and next steps within it.",
  CHOOSE_MODE: "CHOOSE A MODE",
  SUGGESTED_LABEL: "Suggested for you",
  SUGGESTED_PROMPT:
    "\u201cYou mentioned you\u2019re exploring care coordination roles, want to walk through what\u2019s drawn you to that?\u201d",
  YOUR_ENTRIES: "YOUR ENTRIES",
  SCREENING_REQUEST_TITLE: "Screening Request",
  SCREENING_REQUEST_PENDING: "2 requests pending",
  MODE_JOURNALING: "Journaling",
  MODE_JOURNALING_DESC:
    "Talk through your day, thoughts, or experience whenever you need to.",
  MODE_SCREENING: "Screening",
  MODE_SCREENING_DESC:
    "Respond to hiring questions with clarity, confidence, and context.",
  MODE_PIVOT: "Pivot",
  MODE_PIVOT_DESC:
    "Discover where your experience can lead and what paths make sense next.",
  TAG_SUGGESTED: "Suggested for you",
  TAG_PENDING: "2 Requests Pending",
  TAG_COMING_SOON: "Coming soon",
  TAB_ALL: "All",
  TAB_JOURNALING: "Journaling",
  TAB_SCREENING: "Screening",
  TAB_PIVOT: "Pivot",
  ENTRY_READ_MORE: "Click to read more",
} as const;

export type VideoResumeHubEntryCardMeta = {
  month: string;
  day: string;
  title: string;
  duration: string;
  category: "Screening" | "Journaling" | "Audio";
};

export const VIDEO_RESUME_HUB_ENTRY_CARD_MOCK = {
  screening: {
    month: "May",
    day: "20",
    title: "Healthcare Program Manager",
    duration: "8 min 30 sec",
    category: "Screening",
  },
  journaling: {
    month: "Apr",
    day: "8",
    title: "Care coordination roles",
    duration: "12 min 4 sec",
    category: "Journaling",
  },
  audio: {
    month: "May",
    day: "18",
    title: "Julio Hernandez",
    duration: "2 min 15 sec",
    category: "Audio",
  },
} as const satisfies {
  screening: VideoResumeHubEntryCardMeta;
  journaling: VideoResumeHubEntryCardMeta;
  audio: VideoResumeHubEntryCardMeta;
};

const HUB_ICON_BASE = "/video-resume-hub/icons";
const HUB_LANDING_MEDIA = "/video-resume-hub/landing";

export const VIDEO_RESUME_HUB_LANDING_ASSETS = {
  modeBook: `${HUB_ICON_BASE}/book-open.svg`,
  modeVideo: `${HUB_ICON_BASE}/mode-video.svg`,
  modeExplore: `${HUB_ICON_BASE}/explore.svg`,
  tabCheckbox: `${HUB_ICON_BASE}/tab-all.svg`,
  tabExplore: `${HUB_ICON_BASE}/explore.svg`,
  screeningBarVideo: `${HUB_ICON_BASE}/screening-bar-video.svg`,
  dropdownChevron: `${HUB_ICON_BASE}/dropdown.svg`,
  thumbLarge: `${HUB_LANDING_MEDIA}/thumb-large.jpg`,
  thumbSmall: `${HUB_LANDING_MEDIA}/thumb-small.png`,
  audioRecord: `${HUB_LANDING_MEDIA}/audio-record.svg`,
  audioWave: `${HUB_LANDING_MEDIA}/audio-wave.svg`,
  audioAvatar: `${HUB_LANDING_MEDIA}/audio-avatar.png`,
  nisaStar1: `${HUB_LANDING_MEDIA}/nisa-star-1.svg`,
  nisaStar2: `${HUB_LANDING_MEDIA}/nisa-star-2.svg`,
  nisaStar3: `${HUB_LANDING_MEDIA}/nisa-star-3.svg`,
} as const;
