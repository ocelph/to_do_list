// Pure task rules shared by the UI and the Task API hook.
import { todayLocal } from "./dates";

export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "COMPLETED"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

export type TaskFields = {
  title: string;
  status: TaskStatus;
  createdAt: string;
  description?: string | null;
  dueDate?: string | null;
  completedAt?: string | null;
};

export type TaskSaveInput = Pick<TaskFields, "title" | "description" | "status" | "dueDate">;

/** Uses empty strings for blank form fields. */
export type TaskFormValues = {
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
};

/** Prepares editable values, defaulting new tasks to To Do and blank fields. */
export function toFormValues(task?: TaskSaveInput): TaskFormValues {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "TODO",
    dueDate: task?.dueDate ?? "",
  };
}

/** Splits tasks into Upcoming and Completed by status (F9). */
export function groupTasks<T extends Pick<TaskFields, "status">>(
  tasks: readonly T[],
): { upcoming: T[]; completed: T[] } {
  const upcoming: T[] = [];
  const completed: T[] = [];

  for (const task of tasks) {
    if (task.status === "COMPLETED") completed.push(task);
    else upcoming.push(task);
  }

  return { upcoming, completed };
}

/** Checks whether an upcoming task is due before today in local time (F10). */
export function isOverdue(task: Pick<TaskFields, "status" | "dueDate">): boolean {
  return task.status !== "COMPLETED" && !!task.dueDate && task.dueDate < todayLocal();
}

/** Returns a copy sorted by due date, with undated tasks last and ties in creation order (F9). */
export function sortUpcoming<T extends Pick<TaskFields, "dueDate" | "createdAt">>(
  tasks: readonly T[],
): T[] {
  return [...tasks].sort((first, second) => {
    const firstDate = first.dueDate || "";
    const secondDate = second.dueDate || "";
    if (firstDate === secondDate) {
      // Compare instants because timestamps can use different precision or UTC offsets.
      return Date.parse(first.createdAt) - Date.parse(second.createdAt);
    }
    if (!firstDate) return 1;
    if (!secondDate) return -1;
    return firstDate < secondDate ? -1 : 1;
  });
}

/** Returns a copy sorted by completion time, newest first, with missing timestamps last (F14). */
export function sortCompleted<T extends Pick<TaskFields, "completedAt">>(
  tasks: readonly T[],
): T[] {
  return [...tasks].sort((first, second) => {
    if (!first.completedAt) return second.completedAt ? 1 : 0;
    if (!second.completedAt) return -1;
    return Date.parse(second.completedAt) - Date.parse(first.completedAt);
  });
}

/** Matches titles and descriptions against a trimmed, case-insensitive query (F16). */
export function searchTasks<T extends Pick<TaskFields, "title" | "description">>(
  tasks: readonly T[],
  query: string,
): T[] {
  const term = query.trim().toLowerCase();
  if (!term) return [...tasks];

  return tasks.filter(
    ({ title, description }) =>
      title.toLowerCase().includes(term) ||
      (description ?? "").toLowerCase().includes(term),
  );
}

/** Maps a checked box to Completed and an unchecked box back to To Do (F7). */
export function statusForCompleteToggle(checked: boolean): TaskStatus {
  return checked ? "COMPLETED" : "TODO";
}

/** Keeps or supplies a timestamp for Completed tasks and clears it for other statuses (F14). */
export function completedAtFor(
  nextStatus: TaskStatus,
  existingTask?: Pick<TaskFields, "status" | "completedAt">,
  now?: Date,
): string | null {
  if (nextStatus !== "COMPLETED") return null;
  if (existingTask?.status === "COMPLETED" && existingTask.completedAt != null) {
    return existingTask.completedAt;
  }
  // Backfill missing timestamps on save so older completed tasks can sort by completion time.
  return (now ?? new Date()).toISOString();
}

/** Trims the title and converts blank optional fields to null so edits can clear saved values. */
export function toTaskPayload(
  input: TaskSaveInput,
  existingTask?: Pick<TaskFields, "status" | "completedAt">,
  now?: Date,
) {
  return {
    title: input.title.trim(),
    description: input.description === "" ? null : input.description,
    status: input.status,
    dueDate: input.dueDate === "" ? null : input.dueDate,
    completedAt: completedAtFor(input.status, existingTask, now),
  };
}
