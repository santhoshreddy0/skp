/**
 * Formatter utilities for job updates feature
 * Transforms API data into display-friendly formats
 */

/**
 * Format applied time from API data
 */
export function formatAppliedTime(
  appliedAgoInt: number | null | undefined,
  appliedAgoType: string | null | undefined,
): string {
  if (!appliedAgoInt || !appliedAgoType) return "Applied recently";

  const value =
    appliedAgoType === "hours"
      ? appliedAgoInt
      : appliedAgoType === "days"
        ? Math.floor(appliedAgoInt / 24)
        : appliedAgoType === "weeks"
          ? Math.floor(appliedAgoInt / 168)
          : appliedAgoType === "months"
            ? Math.floor(appliedAgoInt / 720)
            : Math.floor(appliedAgoInt / 8760);

  const unit =
    appliedAgoType === "hours"
      ? value === 1
        ? "hour"
        : "hours"
      : appliedAgoType === "days"
        ? value === 1
          ? "day"
          : "days"
        : appliedAgoType === "weeks"
          ? value === 1
            ? "week"
            : "weeks"
          : appliedAgoType === "months"
            ? value === 1
              ? "month"
              : "months"
            : value === 1
              ? "year"
              : "years";

  return `Applied ${value} ${unit} ago`;
}

/**
 * Format salary from API data
 */
export function formatSalary(
  salary: number,
  salaryType?: string | null,
): string {
  if (salaryType === "yr") {
    const salaryK = Math.floor(salary / 1000);
    return `${salaryK}K`;
  }
  return `${salary}`;
}

/**
 * Format location from API data
 */
export function formatLocation(
  city: string,
  state: string,
  employerName: string,
): string {
  const location = [city, state].filter(Boolean).join(", ");
  return location ? `${employerName}, ${location}` : employerName;
}
