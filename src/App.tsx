import { useEffect, useId, useRef, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";
import { AppHeader } from "./components/AppHeader";
import { DevTaskPanel } from "./components/DevTaskPanel";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { TaskSection } from "./components/TaskSection";
import { useTasks, type Task } from "./hooks/useTasks";
import { groupTasks, sortCompleted, sortUpcoming, type TaskFormValues } from "./lib/tasks";
import styles from "./App.module.css";

const AUTHENTICATOR_COMPONENTS = {
  ConfirmResetPassword: {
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

function SignedInView({ onSignOut }: { onSignOut?: () => void }) {
  const { tasks, isLoading, loadError, createTask, updateTask, deleteTask } = useTasks();
  const [email, setEmail] = useState<string>();
  const [hasEmailError, setHasEmailError] = useState(false);
  const [openForm, setOpenForm] = useState<CreateForm | null>(null);
  const activeForm = useRef<CreateForm | null>(null);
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

  function handleNewTask() {
    if (activeForm.current) {
      const form = document.getElementById(createFormId);
      if (form instanceof HTMLFormElement) {
        const title = form.elements.namedItem("title");
        if (title instanceof HTMLInputElement) title.focus();
      }
      return;
    }

    const form: CreateForm = { type: "create" };
    activeForm.current = form;
    setOpenForm(form);
  }

  function closeCreateForm(form: CreateForm) {
    if (activeForm.current !== form) return;
    activeForm.current = null;
    setOpenForm(null);
    newTaskButton.current?.focus();
  }

  async function handleCreate(form: CreateForm, values: TaskFormValues) {
    const isSaved = await createTask(values);
    if (isSaved) closeCreateForm(form);
    return isSaved;
  }

  function renderSection(sectionTasks: Task[], emptyMessage: string) {
    if (isLoading) return <p className={styles.emptyMessage}>Loading tasks…</p>;
    if (loadError) return null;
    if (!sectionTasks.length) return <p className={styles.emptyMessage}>{emptyMessage}</p>;
    return <TaskList tasks={sectionTasks} />;
  }

  return (
    <main className={styles.page}>
      <AppHeader email={email} hasEmailError={hasEmailError} onSignOut={onSignOut} />
      <div className={styles.createTask}>
        <button
          className={styles.newTask}
          type="button"
          ref={newTaskButton}
          aria-expanded={openForm !== null}
          aria-controls={openForm ? createFormId : undefined}
          onClick={handleNewTask}
        >
          + New task
        </button>
        {openForm && (
          <TaskForm
            id={createFormId}
            onSave={(values) => handleCreate(openForm, values)}
            onCancel={() => closeCreateForm(openForm)}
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
      {import.meta.env.DEV && (
        <DevTaskPanel
          tasks={tasks}
          createTask={createTask}
          updateTask={updateTask}
          deleteTask={deleteTask}
        />
      )}
    </main>
  );
}

function App() {
  return (
    <Authenticator components={AUTHENTICATOR_COMPONENTS}>
      {({ signOut }) => <SignedInView onSignOut={signOut} />}
    </Authenticator>
  );
}

export default App;
