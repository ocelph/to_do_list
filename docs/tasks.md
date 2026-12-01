# Build tasks

The ordered list of work for the Veris task manager. Each task is one Codex request, one branch and one PR. IDs refer to `docs/requirements.md`; how to build each piece is in `docs/spec.md`; rules for Codex are in `AGENTS.md`.

Tick a task only when its "Done when" checks pass and the PR is merged into `main`.

**Order:** backend and sign-in first, then pure logic with tests, then UI, then the Should items. Deploy after the Must tasks, before any Should task.

If you fall behind, drop Should items first, but never skip the deploy check (task 10): once it's merged to `main` there is always a working live version.

## How to ask Codex for each task

> Implement task N from docs/tasks.md (IDs: …). Follow AGENTS.md and docs/spec.md. Work on branch `<branch>`. Don't touch files outside the task's scope.

Then review the diff, run the manual checks, commit, open the PR, merge.

## Must

- [x] **0. Starting point check** `docs/planning` and `docs/build-tasks`
    - Repo created from the Amplify template; Amplify build on `main` is green.
    - `npx ampx sandbox` runs and `npm run dev` shows the starter app locally.
    - `docs/requirements.md`, `docs/spec.md`, `docs/tasks.md` and `AGENTS.md` committed to `main` (`docs: add plan and agent rules`).
    - `.gitignore` covers `.env*`, `amplify_outputs.json`, `.amplify/` (N6).

- [x] **1. Task model + owner-only access + sign-in screen** `feat/task-model-auth` (F11, F13, N5, N1, N6)
    - Replace `Todo` with the `Task` model and `TaskStatus` enum from the spec; read-only `owner` field; API key mode removed; Cognito email login.
    - `Authenticator` wrapper, minimal header (app name, signed-in email, Sign out), placeholder body.
    - Done when: sandbox deploys without errors; sign up (with code), sign in, refresh and sign out work; build and lint pass; merged to `main` and the Amplify build is green.

- [x] **2. Test setup** `chore/vitest-setup` (N8)
    - Add Vitest and an `npm test` script. This adds a dependency, so Codex should ask first (AGENTS.md); approve Vitest as the spec names it.
    - Done when: `npm test` runs with one passing placeholder test.

- [x] **3. Pure logic + tests** `feat/task-logic` (F1–F4, F9, F10, F14, F16, N4, N8)
    - `src/lib/dates.ts`: `todayLocal()`, date formatting.
    - `src/lib/validation.ts`: `validateTask(input, existingTask?)` exactly as the Validation table in the spec.
    - `src/lib/tasks.ts`: `groupTasks()`, `sortUpcoming()`, `sortCompleted()`, `isOverdue()`, `searchTasks()`.
    - Done when: unit tests cover every row of the Validation table and Logic rules, including due today (not overdue), undated last, spaces-only title, past date kept when unchanged.

- [x] **4. Page layout + design tokens** `feat/page-layout` (F12, N2, N3)
    - Design tokens as CSS variables in `src/index.css` (Visual style section); light theme only; header restyled with them.
    - Empty Upcoming and Completed cards: side by side on desktop, stacked at 375 px.
    - Done when: layout checked at 375 px and desktop; still signed in after refresh.

- [x] **5. Data hook** `feat/use-tasks` (F5, F13, N3)
    - `src/hooks/useTasks.ts`: `observeQuery()` list, create, update, delete; loading and error state; the only file calling `client.models.Task`.
    - Done when: tasks created from the browser console or a temporary button appear live in a second browser signed in as the same user.

- [x] **6. Task list** `feat/task-list` (F5, F9, F10, N2, N3)
    - Rows with title, status tag, due date, Overdue tag, truncated description that expands on press.
    - Card headers with counts and collapse (aria-expanded); "Loading tasks…" and empty messages.
    - Done when: sections group and sort per the spec; long text wraps at 375 px with no horizontal scroll.

- [ ] **7. Create + edit form** `feat/task-form` (F1–F4, F6, N4)
    - "+ New task" opens the form inline; Edit (pencil) replaces the row; one form open at a time.
    - Uses `validateTask()`; errors next to fields; Save disabled while saving; input kept on API error.
    - Done when: every Validation rule shows its message; editing only the title of a task with a past due date saves.

- [ ] **8. Mark complete** `feat/complete-toggle` (F7, F14)
    - Round checkbox with aria-label "Mark '<title>' complete"; sets `completedAt`; unticking sets status To Do and clears it.
    - Done when: ticking moves the task to Completed at the top; unticking moves it back.

- [ ] **9. Delete with confirmation** `feat/delete-dialog` (F8)
    - Native `<dialog>` as described in Screens → Delete; focus on Cancel; Escape and backdrop cancel; focus returns afterwards.
    - Done when: nothing is deleted without pressing Delete; works with keyboard only.

- [ ] **10. Deploy checkpoint** (`main`) (D1, D2, N5)
    - Merge all Must PRs; Amplify build green; open the live URL in a private window and on your phone.
    - Sign up as a new user; run every Must requirement; sign in as a second user and confirm they see none of the first user's tasks.

## Should (in this order, stop if time runs out)

- [ ] **11. Sort controls** `feat/sort-controls` (F15)
    - Add the alternative sorts to `src/lib/tasks.ts` with tests: Upcoming by status (In Progress first, then To Do, then due date) and Completed by due date (undated last).
- [ ] **12. Search** `feat/search` (F16)
    - Includes "No tasks match '…'" with a clear button.
- [ ] **13. Accessibility pass** `fix/a11y-pass` (N7)
    - Keyboard through every control, visible focus, 44 px targets, AA contrast.
- [ ] **14. Server-side length limits** `feat/server-validation` (N4)
    - If it doesn't fit, list it under Known limitations in the README instead.
- [ ] **15. Session expiry check** (no branch unless a fix is needed) (F12)

## Wrap-up

- [ ] **16. README + decisions** `docs/readme` (D3)
    - README: live link, screenshots, features, stack + architecture, run locally, project structure, decisions and assumptions, Security, How I used AI, testing, what I'd do next, known limitations.
    - `docs/decisions.md`: why Amplify, why login, date-only due dates, what was cut.
