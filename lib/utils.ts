/**
 * Formats a reading status identifier (e.g. "plan_to_read") into a clean display label (e.g. "Plan to Read").
 */
export const formatStatus = (status?: string | null): string => {
  if (!status) return "";
  const map: Record<string, string> = {
    plan_to_read: "Plan to Read",
    reading: "Reading",
    on_hold: "On Hold",
    completed: "Completed",
    dropped: "Dropped",
  };

  const lower = status.toLowerCase();
  if (map[lower]) {
    return map[lower];
  }

  // Fallback: replace all underscores and title case each word
  return lower
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};
