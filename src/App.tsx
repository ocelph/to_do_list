import { useEffect, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";
import { AppHeader } from "./components/AppHeader";
import { TaskSection } from "./components/TaskSection";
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

  return (
    <main className={styles.page}>
      <AppHeader email={email} hasEmailError={hasEmailError} onSignOut={onSignOut} />
      <div className={styles.sections}>
        <TaskSection heading="Upcoming">
          <p className={styles.emptyMessage}>No upcoming tasks</p>
        </TaskSection>
        <TaskSection heading="Completed">
          <p className={styles.emptyMessage}>No completed tasks yet</p>
        </TaskSection>
      </div>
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
