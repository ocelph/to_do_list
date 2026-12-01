// Temporary test panel for task 5. Delete this file and its import in App.tsx in task 7.
import { useState } from "react";
import type { Task, TaskInput } from "../hooks/useTasks";
import { todayLocal } from "../lib/dates";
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

  function handleAddSamples() {
    const today = todayLocal();
    const [year, month, day] = today.split("-").map(Number);

    function dateAtOffset(offset: number) {
      const date = new Date(year, month - 1, day + offset, 12);
      const dateYear = String(date.getFullYear()).padStart(4, "0");
      const dateMonth = String(date.getMonth() + 1).padStart(2, "0");
      const dateDay = String(date.getDate()).padStart(2, "0");
      return `${dateYear}-${dateMonth}-${dateDay}`;
    }

    const samples: TaskInput[] = [
      {
        title: "Sample: overdue follow-up",
        status: "TODO",
        dueDate: dateAtOffset(-1),
        description: "Review the notes from the last meeting.\nDraft the follow-up email.\nSend it to the team for feedback.\nRecord any questions for next time.",
      },
      {
        title: "Sample: review due today",
        status: "IN_PROGRESS",
        dueDate: today,
        description: "Review the first draft.",
      },
      { title: "Sample: plan next week", status: "TODO", dueDate: dateAtOffset(7) },
      {
        title: `Sample: check wrapping for this long undated task title ${"abcdefghij".repeat(6)}`,
        status: "TODO",
      },
      { title: "Sample: completed review", status: "COMPLETED", dueDate: dateAtOffset(-3) },
    ];

    const result = Promise.all(samples.map((sample) => createTask(sample)))
      .then((results) => results.every((isSuccessful) => isSuccessful));
    void handleMutation(result);
  }

  return (
    <section className={styles.panel}>
      <h2>Dev test panel (temporary)</h2>
      <button type="button" onClick={handleAdd}>Add test task</button>
      <button type="button" onClick={handleAddSamples}>Add sample tasks</button>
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
