import { useEffect, useState } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";
import { toTaskPayload, type TaskSaveInput } from "../lib/tasks";

export type Task = Schema["Task"]["type"];
export type TaskInput = TaskSaveInput;

const client = generateClient<Schema>();

async function saveMutation(
  action: string,
  mutate: () => Promise<{ data?: Task | null; errors?: readonly unknown[] }>,
): Promise<boolean> {
  try {
    const { data, errors } = await mutate();
    if (data && !errors?.length) return true;
    console.error(`Could not ${action} task`, { data, errors });
  } catch (error) {
    console.error(`Could not ${action} task`, error);
  }
  return false;
}

function createTask(input: TaskInput): Promise<boolean> {
  return saveMutation("create", () => client.models.Task.create(toTaskPayload(input)));
}

function updateTask(task: Task, changes: Partial<TaskInput>): Promise<boolean> {
  return saveMutation("update", () => {
    const { id, title, description, status, dueDate } = task;
    const input = { title, description, status, dueDate, ...changes };
    return client.models.Task.update({ id, ...toTaskPayload(input, task) });
  });
}

function deleteTask(task: Task): Promise<boolean> {
  return saveMutation("delete", () => client.models.Task.delete({ id: task.id }));
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    function handleError(error: unknown) {
      console.error("Could not load tasks", error);
      setIsLoading(false);
      setLoadError("Couldn't load your tasks. Please refresh the page to try again.");
    }

    try {
      const subscription = client.models.Task.observeQuery().subscribe({
        next: ({ items, isSynced }) => {
          // Amplify reuses its items array across snapshots.
          setTasks([...items]);
          if (isSynced) setIsLoading(false);
        },
        error: handleError,
      });
      return () => subscription.unsubscribe();
    } catch (error) {
      handleError(error);
    }
  }, []);

  return { tasks, isLoading, loadError, createTask, updateTask, deleteTask };
}
