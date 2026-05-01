export const endpoints = {
  landing: () => `/landing`,
  campaigns: (q?: { page?: number; pageSize?: number }) =>
    `/campaigns${q ? `?page=${q.page ?? 1}&pageSize=${q.pageSize ?? 20}` : ""}`,
  login: () => `/auth/login`,
  signup: () => `/auth/signup`,
  dashboard: () => `/dashboard`,
  jobUpdates: {
    applied: () => `/jobupdates/applied`,
    appliedDetails: (jobId: string) =>
      `/jobupdates/applied/${encodeURIComponent(jobId)}`,
    savedJobs: () => `/jobupdates/saved-jobs`,
    savedJobDetails: (jobId: string) =>
      `/jobupdates/saved-jobs/${encodeURIComponent(jobId)}`,
    remove: () => `/jobupdates/remove`,
    metrics: () => `/jobupdates/metrics`,
    matchTuning: () => `/jobupdates/match-tuning`,
    matchTuningDetails: (matchId: string) =>
      `/jobupdates/match-tuning/${encodeURIComponent(matchId)}`,
    matchTuningDropdown: () => `/jobupdates/match-tuning/dropdown`,
    matchTuningResponse: () => `/jobupdates/match-tuning/response`,
  },
  jobMatches: {
    apply: () => `/jobmatches/apply`,
  },
  userProfile: () => `/user/profile`,
} as const;
