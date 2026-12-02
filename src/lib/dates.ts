// Shared calendar-date rules for task forms and task rows.
const dueDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Returns today as YYYY-MM-DD in the user’s local time zone. */
export function todayLocal(): string {
  // An ISO timestamp uses UTC and can give the wrong calendar day near midnight.
  const today = new Date();
  const year = String(today.getFullYear()).padStart(4, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns the earliest selectable date, keeping an existing past due date selectable (F4). */
export function minDueDate(savedDueDate?: string | null): string {
  const today = todayLocal();
  return savedDueDate && savedDueDate < today ? savedDueDate : today;
}

/** Formats a YYYY-MM-DD due date for display. */
export function formatDueDate(dueDate: string): string {
  // Build the date from local parts to preserve the saved calendar day.
  const [year, month, day] = dueDate.split("-").map(Number);
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return dueDateFormatter.format(date);
}
