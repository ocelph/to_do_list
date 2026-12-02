// Defines the sign-in boundary and coordinates the signed-in task screen.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";
import { AppHeader } from "./components/AppHeader";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { TaskSection } from "./components/TaskSection";
import { useTasks, type Task } from "./hooks/useTasks";
import { groupTasks, sortCompleted, sortUpcoming, statusForCompleteToggle, type TaskFormValues } from "./lib/tasks";
import styles from "./App.module.css";

const AUTHENTICATOR_COMPONENTS = {
  ConfirmResetPassword: {
    // Give users a way back to sign-in if they entered the wrong email (F11).
    Footer() {
      const { toSignIn } = useAuthenticator();

      return (
        <Flex justifyContent="center">
          <Button type="button" variation="link" size="small" onClick={() => toSignIn()}>
            Back to Sign In
          </Button>
        </Flex>
      );
    },
  },
};

type CreateForm = { type: "create" };
type EditForm = { type: "edit"; taskId: string };
type OpenForm = CreateForm | EditForm;

type EditFocus = {
  taskId: string;
  isCompleted?: boolean;
  focusedButton?: HTMLButtonElement;
};

function SignedInView({ onSignOut }: { onSignOut?: () => void }) {
  const { tasks, isLoading, loadError, createTask, updateTask } = useTasks();
  const [email, setEmail] = useState<string>();
  const [hasEmailError, setHasEmailError] = useState(false);
  const [openForm, setOpenForm] = useState<OpenForm | null>(null);
  const activeForm = useRef<OpenForm | null>(null);
  const editButtons = useRef(new Map<string, HTMLButtonElement>());
  const editFocus = useRef<EditFocus | null>(null);
  const newTaskButton = useRef<HTMLButtonElement>(null);
  const createFormId = useId();

  useEffect(() => {
    let isMounted = true;

    fetchUserAttributes()
      .then(({ email }) => {
        if (isMounted) setEmail(email);
      })
      .catch((error: unknown) => {
        console.error("Could not load signed-in email", error);
        if (isMounted) setHasEmailError(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const { upcoming, completed } = groupTasks(tasks);
  const hasLoadedTasks = !isLoading && !loadError;
  const createForm = openForm?.type === "create" ? openForm : null;
  const editForm = openForm?.type === "edit" ? openForm : null;

  if (editForm && hasLoadedTasks && !tasks.some((task) => task.id === editForm.taskId)) {
    setOpenForm(null); // Close the form when the task was deleted elsewhere.
  }

  // Restore focus after closing the form, then check again if observeQuery moves the row
  // to the other card after updateTask resolves.
  useLayoutEffect(() => {
    if (!openForm && activeForm.current?.type === "edit") {
      activeForm.current = null;
      newTaskButton.current?.focus();
    }

    const request = editFocus.current;
    if (!request || openForm) return;
    // Stop if the user moved focus. A moved row can leave focus on the page body.
    if (
      request.focusedButton &&
      document.activeElement !== request.focusedButton &&
      (request.focusedButton.isConnected || document.activeElement !== document.body)
    ) {
      editFocus.current = null;
      return;
    }

    const button = editButtons.current.get(request.taskId);
    const target = button?.getClientRects().length ? button : newTaskButton.current;
    if (target && document.activeElement !== target) target.focus();

    const task = tasks.find(({ id }) => id === request.taskId);
    if (task && request.isCompleted !== undefined && (task.status === "COMPLETED") !== request.isCompleted) {
      request.focusedButton = target ?? undefined;
    } else {
      editFocus.current = null;
    }
  }, [openForm, tasks]);

  function showForm(form: OpenForm) {
    editFocus.current = null;
    activeForm.current = form;
    setOpenForm(form);
  }

  function handleNewTask() {
    if (activeForm.current?.type === "create") {
      const form = document.getElementById(createFormId);
      if (form instanceof HTMLFormElement) {
        const title = form.elements.namedItem("title");
        if (title instanceof HTMLInputElement) title.focus();
      }
      return;
    }

    showForm({ type: "create" });
  }

  function closeForm(form: OpenForm, isCompleted?: boolean) {
    // A late save must leave a newer form open, even if it edits the same task.
    if (activeForm.current !== form) return;
    activeForm.current = null;
    setOpenForm(null);
    if (form.type === "edit") {
      editFocus.current = { taskId: form.taskId, isCompleted };
    } else {
      newTaskButton.current?.focus();
    }
  }

  async function handleCreate(form: CreateForm, values: TaskFormValues) {
    const isSaved = await createTask(values);
    if (isSaved) closeForm(form);
    return isSaved;
  }

  async function handleSaveEdit(form: EditForm, task: Task, values: TaskFormValues) {
    const isSaved = await updateTask(task, values);
    if (isSaved) closeForm(form, values.status === "COMPLETED");
    return isSaved;
  }

  function handleToggleComplete(task: Task, checked: boolean) {
    return updateTask(task, { status: statusForCompleteToggle(checked) });
  }

  function handleEditButtonRef(taskId: string, button: HTMLButtonElement | null) {
    if (button) editButtons.current.set(taskId, button);
    else editButtons.current.delete(taskId);
  }

  function renderSection(sectionTasks: Task[], emptyMessage: string) {
    if (isLoading) return <p className={styles.emptyMessage}>Loading tasks…</p>;
    if (loadError) return null;
    if (!sectionTasks.length) return <p className={styles.emptyMessage}>{emptyMessage}</p>;
    return (
      <TaskList
        tasks={sectionTasks}
        editingTaskId={editForm?.taskId}
        onEdit={(task) => showForm({ type: "edit", taskId: task.id })}
        onSaveEdit={(task, values) => editForm ? handleSaveEdit(editForm, task, values) : Promise.resolve(false)}
        onCancelEdit={() => { if (editForm) closeForm(editForm); }}
        onEditButtonRef={handleEditButtonRef}
        onToggleComplete={handleToggleComplete}
      />
    );
  }

  return (
    <main className={styles.page}>
      <AppHeader email={email} hasEmailError={hasEmailError} onSignOut={onSignOut} />
      <div className={styles.createTask}>
        <button
          className={styles.newTask}
          type="button"
          ref={newTaskButton}
          aria-expanded={createForm !== null}
          aria-controls={createForm ? createFormId : undefined}
          onClick={handleNewTask}
        >
          + New task
        </button>
        {createForm && (
          <TaskForm
            id={createFormId}
            onSave={(values) => handleCreate(createForm, values)}
            onCancel={() => closeForm(createForm)}
          />
        )}
      </div>
      {loadError && <p className={styles.loadError} role="alert">{loadError}</p>}
      <div className={styles.sections}>
        <TaskSection heading="Upcoming" count={hasLoadedTasks ? upcoming.length : undefined}>
          {renderSection(sortUpcoming(upcoming), "No upcoming tasks")}
        </TaskSection>
        <TaskSection heading="Completed" count={hasLoadedTasks ? completed.length : undefined}>
          {renderSection(sortCompleted(completed), "No completed tasks yet")}
        </TaskSection>
      </div>
    </main>
  );
}

/** Uses Amplify Authenticator to show the task screen after sign-in. */
function App() {
  return (
    <Authenticator components={AUTHENTICATOR_COMPONENTS}>
      {({ signOut }) => <SignedInView onSignOut={signOut} />}
    </Authenticator>
  );
}

export default App;
