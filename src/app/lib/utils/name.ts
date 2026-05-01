/**
 * Returns initials for avatar/fallback when no profile image.
 * Two+ words → "JD" (first + last initial). One word → "J". Empty → fallback.
 */
export function getFullNameWithLastInitial(
  fullName: string,
  fallback = "Profile",
): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  const firstPart = parts[0];
  if (parts.length === 1) {
    const initial = firstPart?.[0];
    return initial ? initial.toUpperCase() : fallback;
  }
  const first = firstPart?.[0];
  const last = parts[parts.length - 1]?.[0];
  if (first == null || last == null) return fallback;
  return `${first}${last}`.toUpperCase();
}
