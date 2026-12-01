import { useState } from "react";
import type { Task } from "../hooks/useTasks";
import { formatDueDate } from "../lib/dates";
import { isOverdue, STATUS_LABELS } from "../lib/tasks";
import styles from "./TaskItem.module.css";

type TaskItemProps = {
  task: Task;
};

export function TaskItem({ task }: TaskItemProps) {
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
      <span className={styles.details}>
        <span className={styles.status}>{STATUS_LABELS[status]}</span>
        {dueDate && <time className={styles.dueDate} dateTime={dueDate}>Due {formatDueDate(dueDate)}</time>}
        {isOverdue(task) && <span className={styles.overdue}>Overdue</span>}
      </span>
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
    </div>
  );
}
