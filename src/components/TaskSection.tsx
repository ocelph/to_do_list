// Shared collapsible card for the Upcoming and Completed sections.
import { useId, useState, type ReactNode } from "react";
import styles from "./TaskSection.module.css";

type TaskSectionProps = {
  heading: string;
  count: number | undefined;
  children: ReactNode;
};

/** Starts expanded and omits the count until the caller supplies one. */
export function TaskSection({ heading, count, children }: TaskSectionProps) {
  const headingId = useId();
  const contentId = useId();
  const [isExpanded, setIsExpanded] = useState(true);

  function handleToggle() {
    setIsExpanded((wasExpanded) => !wasExpanded);
  }

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h2 className={styles.heading} id={headingId}>
        <button
          className={styles.toggle}
          type="button"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={handleToggle}
        >
          <span>{heading}{count === undefined ? "" : ` (${count})`}</span>
          <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
        </button>
      </h2>
      <div id={contentId} hidden={!isExpanded}>{children}</div>
    </section>
  );
}
