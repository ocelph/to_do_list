import { useId, type ReactNode } from "react";
import styles from "./TaskSection.module.css";

type TaskSectionProps = {
  heading: string;
  children: ReactNode;
};

export function TaskSection({ heading, children }: TaskSectionProps) {
  const headingId = useId();

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h2 className={styles.heading} id={headingId}>{heading}</h2>
      {children}
    </section>
  );
}
