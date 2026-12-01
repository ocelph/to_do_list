import { useEffect, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";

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
    <main>
      <header>
        <h1>Task Manager</h1>
        {email && <p>{email}</p>}
        {hasEmailError && <p>Couldn't load your email address.</p>}
        <button type="button" onClick={onSignOut}>Sign out</button>
      </header>
      <p>Your tasks will appear here.</p>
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
