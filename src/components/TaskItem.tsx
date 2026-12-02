// Displays a task summary and its row actions.
import { useState, type Ref } from "react";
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
  editButtonRef: Ref<HTMLButtonElement>;
};

/** Renders a task with keyboard-accessible description expansion and an edit-button ref. */
export function TaskItem({ task, onEdit, editButtonRef }: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { title, description, status, dueDate } = task;

  function handleToggle() {
    setIsExpanded((wasExpanded) => !wasExpanded);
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
    </div>
  );
}
