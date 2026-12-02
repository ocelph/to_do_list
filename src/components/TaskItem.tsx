// Displays a task summary and its row actions.
import { useRef, useState, type ChangeEvent, type Ref } from "react";
import type { Task } from "../hooks/useTasks";
import { formatDueDate } from "../lib/dates";
import { isOverdue, STATUS_LABELS, type TaskStatus } from "../lib/tasks";
import styles from "./TaskItem.module.css";

const STATUS_CLASSES: Record<TaskStatus, string> = {
  TODO: styles.todo,
  IN_PROGRESS: styles.inProgress,
  COMPLETED: styles.completed,
};

type TaskItemProps = {
  task: Task;
  onEdit: (task: Task) => void;
  /** Opens the confirmation dialog for this task. */
  onDelete: (task: Task) => void;
  editButtonRef: Ref<HTMLButtonElement>;
  /** Exposes the bin button so the page can restore focus after dismissal. */
  deleteButtonRef: Ref<HTMLButtonElement>;
  /** Exposes the checkbox so the page can restore focus after the task moves. */
  completeInputRef: Ref<HTMLInputElement>;
  /** Saves the requested checked state and resolves false on failure. */
  onToggleComplete: (task: Task, checked: boolean) => Promise<boolean>;
};

/** Renders keyboard-accessible task controls and exposes edit, completion, and delete refs for focus restoration. */
export function TaskItem({
  task, onEdit, onDelete, editButtonRef, deleteButtonRef, completeInputRef, onToggleComplete,
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasToggleError, setHasToggleError] = useState(false);
  const saveInProgress = useRef(false);
  const { title, description, status, dueDate } = task;
  const isCompleted = status === "COMPLETED";

  // The native checkbox announces its checked state, so the accessible name stays the same.
  const completeLabel = `Mark '${title}' complete`;

  function handleToggle() {
    setIsExpanded((wasExpanded) => !wasExpanded);
  }

  async function handleCompleteChange(event: ChangeEvent<HTMLInputElement>) {
    // aria-disabled keeps focus on the checkbox. Guard activation before React renders.
    if (saveInProgress.current) return;
    saveInProgress.current = true;
    setIsSaving(true);

    try {
      setHasToggleError(!(await onToggleComplete(task, event.currentTarget.checked)));
    } finally {
      saveInProgress.current = false;
      setIsSaving(false);
    }
  }

  const content = (
    <>
      <span className={styles.title}>{title}</span>
      {description && (
        <span className={isExpanded ? styles.description : styles.descriptionPreview}>
          {description}
        </span>
      )}
    </>
  );

  return (
    <div className={styles.row}>
      <label className={styles.check}>
        <input
          className={styles.checkbox}
          type="checkbox"
          ref={completeInputRef}
          checked={isCompleted}
          aria-label={completeLabel}
          aria-disabled={isSaving || undefined}
          title={isCompleted ? "Mark as not complete" : "Mark complete"}
          onChange={handleCompleteChange}
        />
        <span className={styles.circle} aria-hidden="true" />
      </label>
      {description ? (
        <button
          className={`${styles.content} ${styles.toggle}`}
          type="button"
          aria-expanded={isExpanded}
          onClick={handleToggle}
        >
          {content}
        </button>
      ) : (
        <div className={styles.content}>{content}</div>
      )}
      <div className={styles.details}>
        <span className={`${styles.status} ${STATUS_CLASSES[status]}`}>{STATUS_LABELS[status]}</span>
        {isOverdue(task) && <span className={styles.overdue}>Overdue</span>}
        {dueDate && <time className={styles.dueDate} dateTime={dueDate}>Due {formatDueDate(dueDate)}</time>}
      </div>
      <button
        className={styles.edit}
        type="button"
        ref={editButtonRef}
        aria-label={`Edit '${title}'`}
        title="Edit"
        onClick={() => onEdit(task)}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m16 4 4 4M4 20l4-.8L21 6.2 17.8 3 4.8 16 4 20Z" />
        </svg>
      </button>
      <button
        className={styles.delete}
        type="button"
        ref={deleteButtonRef}
        aria-label={`Delete '${title}'`}
        title="Delete"
        onClick={() => onDelete(task)}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
        </svg>
      </button>
      {hasToggleError && (
        <p className={styles.error} role="alert">Couldn't update your task. Please try again.</p>
      )}
    </div>
  );
}
