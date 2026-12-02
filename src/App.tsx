// Defines the sign-in boundary and coordinates the signed-in task screen.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Authenticator, Button, Flex, useAuthenticator } from "@aws-amplify/ui-react";
import { fetchUserAttributes } from "aws-amplify/auth";
import { AppHeader } from "./components/AppHeader";
import { DeleteDialog } from "./components/DeleteDialog";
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

type DeleteRequest = {
  task: Task;
  isDeleting: boolean;
  didSucceed: boolean;
};

type RowFocus = {
  taskId: string;
} & ({
  target: "edit";
  isCompleted?: boolean;
  focusedControl?: HTMLElement;
} | {
  target: "complete";
  isCompleted: boolean;
  source: HTMLInputElement;
});

function SignedInView({ onSignOut }: { onSignOut?: () => void }) {
  const { tasks, isLoading, loadError, createTask, updateTask, deleteTask } = useTasks();
  const [email, setEmail] = useState<string>();
  const [hasEmailError, setHasEmailError] = useState(false);
  const [openForm, setOpenForm] = useState<OpenForm | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasDeleteError, setHasDeleteError] = useState(false);
  const deleteRequest = useRef<DeleteRequest | null>(null);
  const deletingTaskIds = useRef(new Set<string>());
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());
  const activeForm = useRef<OpenForm | null>(null);
  const editButtons = useRef(new Map<string, HTMLButtonElement>());
  const completeInputs = useRef(new Map<string, HTMLInputElement>());
  const rowFocus = useRef<RowFocus | null>(null);
  const [savedToggleFocus, setSavedToggleFocus] = useState<RowFocus | null>(null);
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

  useEffect(() => {
    function handleFocusIn(event: FocusEvent) {
      const request = rowFocus.current;
      // Cancel even if the control the user moved to disappears before the save finishes.
      if (request?.target === "complete" && event.target !== request.source && event.target !== document.body) {
        rowFocus.current = null;
      }
    }

    document.addEventListener("focusin", handleFocusIn);
    return () => document.removeEventListener("focusin", handleFocusIn);
  }, []);

  const { upcoming, completed } = groupTasks(tasks);
  const hasLoadedTasks = !isLoading && !loadError;
  const createForm = openForm?.type === "create" ? openForm : null;
  const editForm = openForm?.type === "edit" ? openForm : null;

  if (editForm && hasLoadedTasks && !tasks.some((task) => task.id === editForm.taskId)) {
    setOpenForm(null); // Close the form when the task was deleted elsewhere.
  }

  // Close on a synced removal even if this browser has a delete in flight.
  const isPendingDeleteRemoved = pendingDelete && hasLoadedTasks &&
    !tasks.some(({ id }) => id === pendingDelete.id);

  // Restore Edit focus on close and again if observeQuery moves the row.
  // For completion, wait for both the save and the snapshot so focus goes straight to the destination.
  useLayoutEffect(() => {
    if (!openForm && activeForm.current?.type === "edit") {
      activeForm.current = null;
      newTaskButton.current?.focus();
    }

    const request = rowFocus.current;
    if (!request) return;
    if (request.target === "edit" && openForm) return;

    const previous = request.target === "edit" ? request.focusedControl : request.source;
    // Stop if focus moved elsewhere. Unmounting a row can leave focus on the page body.
    if (
      previous &&
      document.activeElement !== previous &&
      (previous.isConnected || document.activeElement !== document.body)
    ) {
      rowFocus.current = null;
      return;
    }

    const task = tasks.find(({ id }) => id === request.taskId);
    const isWaitingForMove = task && request.isCompleted !== undefined &&
      (task.status === "COMPLETED") !== request.isCompleted;
    if (request.target === "complete" && (request !== savedToggleFocus || isWaitingForMove)) return;

    const control = request.target === "edit"
      ? editButtons.current.get(request.taskId)
      : completeInputs.current.get(request.taskId);
    const target = control?.getClientRects().length ? control : newTaskButton.current;

    if (request.target === "edit" && isWaitingForMove) {
      request.focusedControl = target ?? undefined;
    } else {
      rowFocus.current = null;
    }
    if (target && document.activeElement !== target) target.focus();
  }, [openForm, tasks, savedToggleFocus]);

  function showForm(form: OpenForm) {
    rowFocus.current = null;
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
      rowFocus.current = { target: "edit", taskId: form.taskId, isCompleted };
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

  async function handleToggleComplete(task: Task, checked: boolean) {
    const source = completeInputs.current.get(task.id);
    const request: RowFocus | null = source && document.activeElement === source
      ? { target: "complete", taskId: task.id, isCompleted: checked, source }
      : null;
    if (request) rowFocus.current = request;

    const isSaved = await updateTask(task, { status: statusForCompleteToggle(checked) });
    if (request && rowFocus.current === request) {
      if (isSaved) setSavedToggleFocus(request);
      else rowFocus.current = null;
    }
    return isSaved;
  }

  function handleEditButtonRef(taskId: string, button: HTMLButtonElement | null) {
    if (button) editButtons.current.set(taskId, button);
    else editButtons.current.delete(taskId);
  }

  function handleCompleteInputRef(taskId: string, input: HTMLInputElement | null) {
    if (input) completeInputs.current.set(taskId, input);
    else completeInputs.current.delete(taskId);
  }

  function handleRequestDelete(task: Task) {
    if (deleteRequest.current || deletingTaskIds.current.has(task.id)) return;
    deleteRequest.current = { task, isDeleting: false, didSucceed: false };
    setPendingDelete(task);
    setIsDeleting(false);
    setHasDeleteError(false);
  }

  async function handleConfirmDelete() {
    const request = deleteRequest.current;
    if (!request || request.isDeleting || request.didSucceed) return;
    request.isDeleting = true;
    deletingTaskIds.current.add(request.task.id);
    setIsDeleting(true);
    setHasDeleteError(false);

    const isDeleted = await deleteTask(request.task);
    deletingTaskIds.current.delete(request.task.id);
    request.isDeleting = false;
    request.didSucceed = isDeleted;
    // Escape can close the native modal mid-save. A late failure leaves it closed.
    if (deleteRequest.current !== request) {
      if (isDeleted && !deleteRequest.current) newTaskButton.current?.focus();
      return;
    }

    setIsDeleting(false);
    if (isDeleted) setPendingDelete(null);
    else setHasDeleteError(true);
  }

  function handleDeleteDialogClose() {
    const request = deleteRequest.current;
    if (!request) return;
    // Release the request once. A successful delete already cleared the dialog title.
    deleteRequest.current = null;
    if (!request.didSucceed) setPendingDelete(null);

    const bin = deleteButtons.current.get(request.task.id);
    // Restore explicitly after the native close lifts the modal's focus restriction.
    const target = !request.didSucceed && bin?.getClientRects().length ? bin : newTaskButton.current;
    target?.focus();
  }

  function handleDeleteButtonRef(taskId: string, button: HTMLButtonElement | null) {
    if (button) deleteButtons.current.set(taskId, button);
    else deleteButtons.current.delete(taskId);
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
        onDelete={handleRequestDelete}
        onDeleteButtonRef={handleDeleteButtonRef}
        onSaveEdit={(task, values) => editForm ? handleSaveEdit(editForm, task, values) : Promise.resolve(false)}
        onCancelEdit={() => { if (editForm) closeForm(editForm); }}
        onEditButtonRef={handleEditButtonRef}
        onCompleteInputRef={handleCompleteInputRef}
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
      <DeleteDialog
        taskTitle={isPendingDeleteRemoved ? null : pendingDelete?.title ?? null}
        isDeleting={isDeleting}
        hasDeleteError={hasDeleteError}
        onConfirm={handleConfirmDelete}
        onClose={handleDeleteDialogClose}
      />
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
