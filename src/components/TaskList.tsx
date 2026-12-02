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
  /** Forwards the row's request to open delete confirmation. */
  onDelete: (task: Task) => void;
  onSaveEdit: (task: Task, values: TaskFormValues) => Promise<boolean>;
  onCancelEdit: () => void;
  onEditButtonRef: (taskId: string, button: HTMLButtonElement | null) => void;
  /** Registers each bin button so dismissal can return focus to the right row. */
  onDeleteButtonRef: (taskId: string, button: HTMLButtonElement | null) => void;
  /** Registers the checkbox by task ID so focus can follow it across cards. */
  onCompleteInputRef: (taskId: string, input: HTMLInputElement | null) => void;
  /** Forwards a completion change to the page and resolves false on failure. */
  onToggleComplete: (task: Task, checked: boolean) => Promise<boolean>;
};

/** Wires completion, editing, and delete confirmation, and reports row refs for focus restoration. */
export function TaskList({
  tasks, editingTaskId, onEdit, onDelete, onSaveEdit, onCancelEdit,
  onEditButtonRef, onDeleteButtonRef, onCompleteInputRef, onToggleComplete,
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
              onDelete={onDelete}
              editButtonRef={(button) => onEditButtonRef(task.id, button)}
              deleteButtonRef={(button) => onDeleteButtonRef(task.id, button)}
              completeInputRef={(input) => onCompleteInputRef(task.id, input)}
              onToggleComplete={onToggleComplete}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
