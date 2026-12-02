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
};

/** Replaces the active row with its edit form and reports button refs so the page can restore focus. */
export function TaskList({
  tasks, editingTaskId, onEdit, onSaveEdit, onCancelEdit, onEditButtonRef,
}: TaskListProps) {
  return (
    <ul className={styles.list} role="list">
      {tasks.map((task) => (
        <li className={styles.item} key={task.id}>
          {task.id === editingTaskId ? (
            <TaskForm task={task} onSave={(values) => onSaveEdit(task, values)} onCancel={onCancelEdit} />
          ) : (
            <TaskItem task={task} onEdit={onEdit} editButtonRef={(button) => onEditButtonRef(task.id, button)} />
          )}
        </li>
      ))}
    </ul>
  );
}
