import type { Task } from "../hooks/useTasks";
import { TaskItem } from "./TaskItem";
import styles from "./TaskList.module.css";

type TaskListProps = {
  tasks: readonly Task[];
};

export function TaskList({ tasks }: TaskListProps) {
  return (
    <ul className={styles.list} role="list">
      {tasks.map((task) => (
        <li className={styles.item} key={task.id}>
          <TaskItem task={task} />
        </li>
      ))}
    </ul>
  );
}
