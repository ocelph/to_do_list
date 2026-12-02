// Shared form for creating and editing tasks.
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import type { Task } from "../hooks/useTasks";
import { minDueDate } from "../lib/dates";
import { STATUS_LABELS, TASK_STATUSES, toFormValues, type TaskFormValues } from "../lib/tasks";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  validateTask,
  type TaskValidationResult,
} from "../lib/validation";
import styles from "./TaskForm.module.css";

type TaskFormProps = {
  id?: string;
  task?: Task;
  onSave: (values: TaskFormValues) => Promise<boolean>;
  onCancel: () => void;
};

type FieldName = keyof TaskFormValues;
const FIELD_ORDER: readonly FieldName[] = ["title", "description", "status", "dueDate"];

/** Starts with defaults or the saved task values.
 * The save callback resolves false when the form should keep the input and show an error. */
export function TaskForm({ id, task, onSave, onCancel }: TaskFormProps) {
  const fieldPrefix = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const invalidField = useRef<FieldName | undefined>(undefined);
  const saveInProgress = useRef(false);
  const [values, setValues] = useState(() => toFormValues(task));
  const [errors, setErrors] = useState<TaskValidationResult["errors"]>({});
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!invalidField.current) return;
    // Focus after rendering so assistive technology can read the field’s error.
    const field = formRef.current?.elements.namedItem(invalidField.current);
    invalidField.current = undefined;
    if (field instanceof HTMLElement) field.focus();
  }, [errors]);

  function handleFieldChange<Field extends FieldName>(field: Field, value: TaskFormValues[Field]) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  }

  function fieldProps(field: FieldName) {
    return {
      id: `${fieldPrefix}-${field}`,
      name: field,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `${fieldPrefix}-${field}-error` : undefined,
    };
  }

  function renderError(field: FieldName) {
    return errors[field] && (
      <p className={styles.error} id={`${fieldPrefix}-${field}-error`}>{errors[field]}</p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Guard against another submit before React renders the disabled button.
    if (saveInProgress.current) return;

    const result = validateTask(values, task);
    setHasSaveError(false);
    if (!result.isValid) {
      invalidField.current = FIELD_ORDER.find((field) => result.errors[field]);
      setErrors(result.errors);
      return;
    }

    saveInProgress.current = true;
    setIsSaving(true);
    try {
      setHasSaveError(!(await onSave(values)));
    } finally {
      saveInProgress.current = false;
      setIsSaving(false);
    }
  }

  // Use validateTask for consistent inline errors instead of browser validation popups.
  return (
    <form
      id={id}
      ref={formRef}
      className={styles.form}
      aria-label={task ? `Edit task '${task.title}'` : "New task"}
      noValidate
      onSubmit={handleSubmit}
    >
      <div className={styles.field}>
        <label htmlFor={`${fieldPrefix}-title`}>
          Title{" "}
          {/* Native required semantics already announce this hint for Title and Status. */}
          <span className={styles.hint} aria-hidden="true">(required)</span>
        </label>
        <input
          {...fieldProps("title")}
          ref={titleRef}
          type="text"
          required
          maxLength={MAX_TITLE_LENGTH}
          value={values.title}
          onChange={(event) => handleFieldChange("title", event.currentTarget.value)}
        />
        {renderError("title")}
      </div>
      <div className={styles.field}>
        <label htmlFor={`${fieldPrefix}-description`}>
          Description{" "}<span className={styles.hint}>(optional)</span>
        </label>
        <textarea
          {...fieldProps("description")}
          rows={3}
          maxLength={MAX_DESCRIPTION_LENGTH}
          value={values.description}
          onChange={(event) => handleFieldChange("description", event.currentTarget.value)}
        />
        {renderError("description")}
      </div>
      <div className={styles.fieldPair}>
        <div className={styles.field}>
          <label htmlFor={`${fieldPrefix}-status`}>
            Status{" "}<span className={styles.hint} aria-hidden="true">(required)</span>
          </label>
          <select
            {...fieldProps("status")}
            required
            value={values.status}
            onChange={(event) => {
              const value = event.currentTarget.value;
              const status = TASK_STATUSES.find((option) => option === value);
              if (status !== undefined) handleFieldChange("status", status);
            }}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>{STATUS_LABELS[status]}</option>
            ))}
          </select>
          {renderError("status")}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${fieldPrefix}-dueDate`}>
            Due date{" "}<span className={styles.hint}>(optional)</span>
          </label>
          <input
            {...fieldProps("dueDate")}
            type="date"
            min={minDueDate(task?.dueDate)}
            value={values.dueDate}
            onChange={(event) => handleFieldChange("dueDate", event.currentTarget.value)}
          />
          {renderError("dueDate")}
        </div>
      </div>
      {hasSaveError && (
        <p className={styles.error} role="alert">Couldn't save your task. Please try again.</p>
      )}
      <div className={styles.actions}>
        <button className={styles.save} type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
