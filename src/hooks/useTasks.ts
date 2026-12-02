// The only module that calls the Amplify Task API.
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
    // Keep API details in the console so callers can show a friendly message.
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
    // Start with the saved values so a partial edit keeps the other fields.
    const input = { title, description, status, dueDate, ...changes };
    return client.models.Task.update({ id, ...toTaskPayload(input, task) });
  });
}

function deleteTask(task: Task): Promise<boolean> {
  return saveMutation("delete", () => client.models.Task.delete({ id: task.id }));
}

/** Subscribes to live tasks and tracks the initial sync.
 * Mutation functions resolve false on failure so callers can show a readable error. */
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
