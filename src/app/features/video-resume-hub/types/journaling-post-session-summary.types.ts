export type JournalingPostSessionSummaryPart =
  | { type: "text"; text: string }
  | { type: "highlight"; text: string };
