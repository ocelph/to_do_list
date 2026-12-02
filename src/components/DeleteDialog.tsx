// Confirms task deletion in a native modal dialog.
import { useId, useLayoutEffect, useRef, type MouseEvent, type SyntheticEvent } from "react";
import styles from "./DeleteDialog.module.css";

type DeleteDialogProps = {
  /** Supplies the task title while open, or null to close the dialog. */
  taskTitle: string | null;
  /** Keeps Delete focusable while blocking repeat confirmation and dismissal. */
  isDeleting: boolean;
  /** Shows the retry message after a failed delete. */
  hasDeleteError: boolean;
  /** Starts deletion after the user confirms. */
  onConfirm: () => void;
  /** Reports a native close, including one that occurs during a pending delete. */
  onClose: () => void;
};

/** Asks for confirmation before deleting a task and keeps focus inside the modal (F8). */
export function DeleteDialog({
  taskTitle, isDeleting, hasDeleteError, onConfirm, onClose,
}: DeleteDialogProps) {
  const headingId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (taskTitle !== null && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (taskTitle === null && dialog.open) {
      dialog.close();
    }
  }, [taskTitle]);

  function handleDismiss() {
    if (!isDeleting) dialogRef.current?.close();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    // Repeated Escape can bypass cancellation, so onClose still reports a native close.
    event.preventDefault();
    handleDismiss();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) handleDismiss();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={headingId}
      aria-describedby={messageId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div className={styles.content}>
        <h2 className={styles.heading} id={headingId}>Delete this task?</h2>
        <p className={styles.message} id={messageId}>'{taskTitle}' will be permanently deleted.</p>
        {hasDeleteError && (
          <p className={styles.error} role="alert">Couldn't delete your task. Please try again.</p>
        )}
        <div className={styles.actions}>
          <button
            ref={cancelRef}
            type="button"
            aria-disabled={isDeleting || undefined}
            onClick={handleDismiss}
          >
            Cancel
          </button>
          <button
            className={styles.confirm}
            type="button"
            aria-disabled={isDeleting || undefined}
            onClick={() => { if (!isDeleting) onConfirm(); }}
          >
            Delete
          </button>
        </div>
      </div>
    </dialog>
  );
}
