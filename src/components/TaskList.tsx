// Renders the task rows within one section.
import type { Task } from "../hooks/useTasks";
import type { TaskFormValues } from "../lib/tasks";
import { TaskForm } from "./TaskForm";
import { TaskItem } from "./TaskItem";
import styles from "./TaskList.module.css";

type TaskListProps = {
  tasks: readonly Task[];
  editingTaskId?: string;
  onEdit: (task: Task) => void;
  onSaveEdit: (task: Task, values: TaskFormValues) => Promise<boolean>;
  onCancelEdit: () => void;
  onEditButtonRef: (taskId: string, button: HTMLButtonElement | null) => void;
  /** Forwards a completion change to the page and resolves false on failure. */
  onToggleComplete: (task: Task, checked: boolean) => Promise<boolean>;
};

/** Connects row completion actions, swaps in the active edit form, and reports refs for restoring edit focus. */
export function TaskList({
  tasks, editingTaskId, onEdit, onSaveEdit, onCancelEdit, onEditButtonRef, onToggleComplete,
}: TaskListProps) {
  return (
    <ul className={styles.list} role="list">
      {tasks.map((task) => (
        <li className={styles.item} key={task.id}>
          {task.id === editingTaskId ? (
            <TaskForm task={task} onSave={(values) => onSaveEdit(task, values)} onCancel={onCancelEdit} />
          ) : (
            <TaskItem
              task={task}
              onEdit={onEdit}
              editButtonRef={(button) => onEditButtonRef(task.id, button)}
              onToggleComplete={onToggleComplete}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
