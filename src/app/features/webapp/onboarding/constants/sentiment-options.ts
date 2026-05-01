import type { CardOption } from "../types";

export const ROLE_SENTIMENT_OPTIONS: CardOption[] = [
  {
    id: "ready-to-leave",
    icon: "ready-leave",
    title: "Ready to leave",
    subtitle: "Done just trying to figure it out",
  },
  {
    id: "its-fine-but",
    icon: "fine-but",
    title: "Its fine, but",
    subtitle: "Not unhappy, just not fulfilled",
  },
  {
    id: "running-on-empty",
    icon: "empty",
    title: "Running on empty",
    subtitle: "Burnt out, need to leave",
  },
  {
    id: "curious",
    icon: "curious",
    title: "Curious whats out there",
    subtitle: "I like it, but I wonder",
  },
  {
    id: "pretty-good",
    icon: "pretty-good",
    title: "Pretty good",
    subtitle: "Just want to grow & explore",
  },
  {
    id: "sentiment-something-else",
    icon: "other",
    title: "Something else",
    subtitle: "I'll describe how I'm feeling",
  },
];
