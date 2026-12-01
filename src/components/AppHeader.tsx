import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  email: string | undefined;
  hasEmailError: boolean;
  onSignOut: (() => void) | undefined;
};

export function AppHeader({ email, hasEmailError, onSignOut }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Task Manager</h1>
      <div className={styles.account}>
        {(email || hasEmailError) && (
          <p className={styles.email}>
            {hasEmailError ? "Couldn't load your email address." : email}
          </p>
        )}
        <button className={styles.signOut} type="button" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </header>
  );
}
