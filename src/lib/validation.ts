import { todayLocal } from "./dates";
import { TASK_STATUSES, type TaskFields } from "./tasks";

export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 1000;

export type TaskInput = {
  title: string;
  status: string;
  description?: string | null;
  dueDate?: string | null;
};

export type TaskValidationResult = {
  isValid: boolean;
  errors: Partial<Record<keyof TaskInput, string>>;
};

export function validateTask(
  input: TaskInput,
  existingTask?: Pick<TaskFields, "dueDate">,
): TaskValidationResult {
  const errors: TaskValidationResult["errors"] = {};
  const titleLength = input.title.trim().length;

  if (titleLength === 0) {
    errors.title = "Title is required";
  } else if (titleLength > MAX_TITLE_LENGTH) {
    errors.title = "Title must be 120 characters or fewer";
  }

  if ((input.description?.length ?? 0) > MAX_DESCRIPTION_LENGTH) {
    errors.description = "Description must be 1,000 characters or fewer";
  }

  if (!TASK_STATUSES.some((status) => status === input.status)) {
    errors.status = "Invalid status";
  }

  if (input.dueDate && input.dueDate !== existingTask?.dueDate && input.dueDate < todayLocal()) {
    errors.dueDate = "Due date can't be in the past";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
