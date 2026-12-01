// Temporary test panel for task 5. Delete this file and its import in App.tsx in task 7.
import { useState } from "react";
import type { Task, TaskInput } from "../hooks/useTasks";
import styles from "./DevTaskPanel.module.css";

type DevTaskPanelProps = {
  tasks: Task[];
  createTask: (input: TaskInput) => Promise<boolean>;
  updateTask: (task: Task, changes: Partial<TaskInput>) => Promise<boolean>;
  deleteTask: (task: Task) => Promise<boolean>;
};

export function DevTaskPanel({ tasks, createTask, updateTask, deleteTask }: DevTaskPanelProps) {
  const [hasError, setHasError] = useState(false);

  async function handleMutation(result: Promise<boolean>) {
    setHasError(!(await result));
  }

  function handleAdd() {
    const time = new Date().toLocaleTimeString("en-GB");
    void handleMutation(createTask({ title: `Test task ${time}`, status: "TODO" }));
  }

  return (
    <section className={styles.panel}>
      <h2>Dev test panel (temporary)</h2>
      <button type="button" onClick={handleAdd}>Add test task</button>
      {hasError && <p role="alert">Something went wrong (see console)</p>}
      {tasks.map((task) => (
        <div className={styles.row} key={task.id}>
          <span>{task.title} · {task.status} · {task.completedAt ?? "—"}</span>
          <button type="button" onClick={() => void handleMutation(updateTask(task, {
            status: task.status === "COMPLETED" ? "TODO" : "COMPLETED",
          }))}>Toggle complete</button>
          <button type="button" onClick={() => void handleMutation(updateTask(task, {
            title: `${task.title} (edited)`,
          }))}>Rename</button>
          <button type="button" onClick={() => void handleMutation(deleteTask(task))}>Delete</button>
        </div>
      ))}
    </section>
  );
}
