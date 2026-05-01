export const analytics = {
  track: (name: string, payload: Record<string, unknown> = {}) => {
    if (typeof window !== "undefined")
      console.debug("[analytics]", name, payload);
  },
};
