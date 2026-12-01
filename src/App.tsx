import { useEffect, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";
import { AppHeader } from "./components/AppHeader";
import { DevTaskPanel } from "./components/DevTaskPanel";
import { TaskList } from "./components/TaskList";
import { TaskSection } from "./components/TaskSection";
import { useTasks, type Task } from "./hooks/useTasks";
import { groupTasks, sortCompleted, sortUpcoming } from "./lib/tasks";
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

function SignedInView({ onSignOut }: { onSignOut?: () => void }) {
  const { tasks, isLoading, loadError, createTask, updateTask, deleteTask } = useTasks();
  const [email, setEmail] = useState<string>();
  const [hasEmailError, setHasEmailError] = useState(false);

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

  function renderSection(sectionTasks: Task[], emptyMessage: string) {
    if (isLoading) return <p className={styles.emptyMessage}>Loading tasks…</p>;
    if (loadError) return null;
    if (!sectionTasks.length) return <p className={styles.emptyMessage}>{emptyMessage}</p>;
    return <TaskList tasks={sectionTasks} />;
  }

  return (
    <main className={styles.page}>
      <AppHeader email={email} hasEmailError={hasEmailError} onSignOut={onSignOut} />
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
