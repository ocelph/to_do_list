# Task Manager

A task manager for Veris that keeps each user's tasks private and in sync across devices.

[Open the live app](https://main.dcd83ecnzw3v1.amplifyapp.com)

Anyone with an email address can sign up. The app emails a confirmation code to verify the address.

## Features

| ID | Requirement | What the app does |
| --- | --- | --- |
| F1 | Create tasks | Requires a title of 1–120 characters after trimming. |
| F2 | Describe a task | Accepts an optional description of up to 1,000 characters. Press the row's title or description to expand it. |
| F3 | Set a status | Offers To Do, In Progress, and Completed. New tasks start as To Do. |
| F4 | Set a due date | Accepts an optional calendar date. A new or changed date must be today or later, and an existing past date can be kept. |
| F5 | View tasks | Lists the signed-in user's tasks. |
| F6 | Edit tasks | Opens an inline form for the title, description, status, and due date. |
| F7 | Mark tasks complete | A checkbox completes the task in one click. Clearing it moves the task back to To Do. The form can set any status. |
| F8 | Delete tasks | Asks for confirmation before permanently deleting a task. |
| F9 | Separate Upcoming and Completed | Shows two collapsible sections with counts. Upcoming sorts by earliest due date, with undated tasks last. |
| F10 | Flag overdue tasks | Shows an Overdue tag on Upcoming tasks due before today. |
| F11 | Sign up, sign in, and sign out | Uses email and password. Each account sees only its own tasks. |
| F12 | Retain a valid session | Keeps the user signed in on refresh while the session is valid. The session-expiry check is pending. |
| F13 | Persist tasks across devices | Stores tasks in the cloud and updates the list across devices signed in to the same account. |
| F14 | Record completion | Saves the completion time and sorts Completed newest first. Reopening a task clears the timestamp. |
| N1 | Strict TypeScript | Builds with TypeScript strict mode enabled. |
| N2 | Responsive layout | Stacks sections on phones and shows them side by side on larger screens. |
| N3 | Minimal UI with feedback | Uses one task screen with loading, empty, and error states. |
| N4 | Validate input | Checks form rules in the browser. The server checks schema types, required fields, and status values. Server-side length limits are pending. |
| N5 | Enforce task ownership | AppSync checks ownership for each task operation. |
| N6 | Keep configuration out of Git | Ignores generated Amplify configuration and `.env*` files. |
| N7 | Support keyboard and touch | Adds accessible labels, visible focus, focus restoration, and 44 px targets for task action icons and checkboxes. |
| N8 | Test core logic | Runs Vitest unit tests for validation, dates, and task logic. |

The brief supplied F1–F9, F13, and N1–N3. Field limits, date rules, delete confirmation, sorting defaults, and the other listed features were my assumptions. [Requirements and sources](docs/requirements.md)

## Tech stack and why

| Technology | Why I used it |
| --- | --- |
| React 18, Vite, and TypeScript in strict mode | React keeps form and list behavior in components, Vite provides a fast local dev loop, and TypeScript checks data and component contracts. |
| AWS Amplify Gen 2 | Hosting deploys on pushes to `main`. Cognito manages sign-in, and AppSync enforces owner-only data access in a few lines of schema backed by DynamoDB. `observeQuery()` syncs task changes across devices. |
| Plain CSS Modules and design tokens | Component styles stay scoped while shared tokens keep colors, spacing, and focus consistent. |
| Vitest | Runs the date, validation, and task logic tests without needing a browser or cloud sandbox. |

I'd used Firebase before and chose Amplify because learning AWS was part of the challenge.

## Architecture

1. The browser loads the React app over HTTPS from Amplify Hosting.
2. The user signs up or signs in through Cognito. Amplify manages and refreshes the session tokens.
3. The browser sends task reads and mutations to AppSync with the signed-in user's token.
4. AppSync checks the owner rule and reads or writes the task in DynamoDB.
5. The task list subscribes with `observeQuery()` for its initial snapshot and subsequent changes.

```text
amplify/                        Cloud backend
  backend.ts                    Connects the auth and data resources
  auth/resource.ts              Cognito email sign-in
  data/resource.ts              Task schema and owner authorization
src/                            React frontend
  main.tsx                      Amplify configuration, reset error wording, and React mount
  App.tsx                       Authenticator and task screen coordination
  App.module.css                Task page layout
  index.css                     Global styles, design tokens, and Authenticator styling
  hooks/useTasks.ts             Task subscription and create, update, and delete operations
  components/                   UI components and their CSS Modules
    AppHeader.tsx               Account email and sign-out
    TaskSection.tsx             Collapsible Upcoming and Completed sections
    TaskList.tsx                Task rows and inline edit forms
    TaskItem.tsx                Task details, completion, edit, and delete controls
    TaskForm.tsx                Shared create and edit form
    DeleteDialog.tsx            Native confirmation dialog
  lib/                          Pure logic and colocated Vitest tests
    dates.ts                    Local calendar dates and due-date formatting
    tasks.ts                    Grouping, sorting, search, and mutation payloads
    validation.ts               Client-side task validation
docs/                           Requirements, spec, and task checklist
amplify.yml                     Amplify Hosting build steps
AGENTS.md                       Standing rules for the coding agent
```

- `useTasks.ts` is the only file that calls the Amplify Task API.
- `src/lib/` contains pure logic with no React or AWS imports.
- The task components receive data and callbacks through props. `App.tsx` connects them to the task hook.

## Run it locally

### Prerequisites

- Node.js 20.20 or later (22.12+ if you're on 22) and npm 10.8 or later.
- An AWS account with credentials and permissions to deploy an Amplify sandbox. IAM Identity Center is one option for setting up AWS CLI credentials.

If you use an IAM Identity Center profile, sign in before starting the sandbox. Replace `my-profile` with your configured profile name.

```sh
aws sso login --profile my-profile
export AWS_PROFILE=my-profile
```

### Setup

Clone the repo and install dependencies.

```sh
git clone https://github.com/ocelph/to_do_list.git
cd to_do_list
npm install
```

Start the sandbox and leave it running in its own terminal.

```sh
npx ampx sandbox
```

The sandbox creates a personal cloud backend with its own Cognito users and DynamoDB table, separate from production. It generates the git-ignored `amplify_outputs.json` file at the repo root.

Start the local Vite server in another terminal and open the URL it prints.

```sh
npm run dev
```

Run the project checks.

```sh
npm test
npm run build
npm run lint
```

## Deploy

Amplify Hosting is connected to the GitHub repo in `ap-southeast-2` (Sydney). Each push to `main` runs the steps in [amplify.yml](amplify.yml).

1. Install the locked dependencies with `npm ci`.
2. Deploy the backend with `npx ampx pipeline-deploy` for the current branch and Amplify app.
3. Run `npm run build` and serve the generated `dist/` directory.

The workflow is feature branch → pull request → merge to `main` → Amplify deploy.

## Testing

### Unit tests

`npm test` passes **64 tests across 3 files**.

| Test file | Coverage |
| --- | --- |
| [validation.test.ts](src/lib/validation.test.ts) | Blank and spaces-only titles, trimmed title length, description length, allowed statuses, new and changed due dates, preserving and clearing saved dates, and errors on multiple fields. |
| [dates.test.ts](src/lib/dates.test.ts) | Local calendar dates, zero padding, date input minimums, and due-date display. The early-morning local-time case covers the risk of getting a different calendar day from a UTC timestamp. |
| [tasks.test.ts](src/lib/tasks.test.ts) | Form defaults, status labels, grouping, default sorts and tie handling, overdue rules, the completion toggle, completion timestamp transitions and backfill, payload normalization, and text search. |

### Manual checks

I tested in my sandbox and on the live site. At the live deploy checkpoint I checked:

- New-user sign-up and email confirmation.
- Shipped Must behavior, including creating, viewing, editing, completing, and deleting tasks. Server-side length limits remain a gap in N4.
- The task screen at 375 px and on desktop.
- The task workflow using only the keyboard.
- A second account could not see the first account's tasks.

Component tests with React Testing Library and end-to-end tests are still pending.

## Security

| Area | What the app does |
| --- | --- |
| Access to tasks | AppSync checks `allow.owner()` on every Task model operation. The API uses Cognito user-pool authorization. |
| Owner changes | Amplify fills in the owner. The field-level rule allows read and delete access to the field and prevents clients from writing it. |
| Task identifiers | Amplify generates random task IDs. AppSync still checks ownership on every request. |
| Passwords and repeated attempts | Cognito applies its password policy and built-in lockout behavior. |
| Task text | React escapes task titles and descriptions. The app does not use `dangerouslySetInnerHTML`. |
| Local configuration | `.env*` and `amplify_outputs*` are git-ignored. AWS credentials are kept out of the repo. |
| Errors | Task API errors show friendly messages in the UI. Details go to the console. |
| Length limits | The browser checks title and description lengths. See Known limitations. |

Cognito, as set up by Amplify, doesn't reveal whether an email is registered. I tested password reset in my sandbox and on the live site. An unknown email still goes to the code screen, so this path does not reveal whether an account exists.

An account that signed up without confirming its email gets a friendly error instead. That response can hint that the address is registered. I kept Cognito's behavior and changed the wording to explain what the user can do next.

## Accessibility

- Inputs are labelled. The task form marks fields as required or optional and hides the visible required hint from screen readers because the native required attribute already conveys it.
- Task controls are keyboard-operable. A shared navy focus style covers the task screen and is applied to the restyled sign-in inputs and tabs.
- Opening a task form focuses its title. Closing it returns focus to the relevant action. Focus can follow a task's checkbox between sections. Dismissing deletion returns focus to the bin, and a successful delete moves it to **+ New task**.
- Task icon buttons and checkboxes have 44 px touch targets.
- The task UI uses `aria-expanded` on collapsible sections, task-specific labels such as `Mark '<title>' complete` and `Delete '<title>'`, `aria-disabled` for pending row or dialog actions, and `role="alert"` for API errors in the task screen.
- The native delete dialog uses `role="alertdialog"`, starts focus on Cancel, and can be dismissed with Escape before confirmation.
- In Safari, Tab can skip buttons. Use Option+Tab or enable **Press Tab to highlight each item on a webpage** in Safari settings.
- A full accessibility pass, screen reader testing, and checking the sign-in text link target sizes are pending.

| Contrast checked | Ratio | WCAG AA minimum |
| --- | --- | --- |
| In Progress text on its tag background | 6.59:1 | 4.5:1 |
| Completed text on its tag background | 5.78:1 | 4.5:1 |
| Unchecked checkbox border against white | 4.85:1 | 3:1 |

## Decisions and trade-offs

- **Require sign-in.** Tasks need to persist across devices (F13) while staying private to each account (F11, N5).
- **Use calendar dates.** A task deadline is a day on the user's calendar. Computing today in local time avoids UTC date shifts. Only new or changed dates are checked against today, so other edits still save on overdue tasks.
- **Keep a completion timestamp.** Sorting by `completedAt` puts the most recently finished work first. Reopening a task clears the old timestamp so the next completion gets a fresh one.
- **Confirm permanent deletion.** The native dialog gives users a chance to cancel and handles modal keyboard focus.
- **Keep the task screen simple.** Inline create and edit forms keep the lists in view. I used plain CSS Modules and one accent color for the task interface.
- **Use Cognito and Amplify's Authenticator.** The managed sign-in and recovery flows provided secure defaults and reduced custom code. I applied the app's design tokens and adjusted reset-password error wording with Amplify I18n.
- **Defer tasks 11–15 to hit the deadline.** I cut the sort controls, search box, full accessibility pass, server-side length limits, and session-expiry check. [Build tasks](docs/tasks.md)

## How I used AI

I spent a large share of the project planning with Claude before writing code. I wrote requirements with IDs, a technical spec, an ordered task list, and standing rules in `AGENTS.md`. That mirrored the planning-first workflow Veris described. [Requirements](docs/requirements.md) · [Technical spec](docs/spec.md) · [Build tasks](docs/tasks.md) · [Agent instructions](AGENTS.md)

I built the app with Codex in VS Code, one task, branch, and PR at a time. Each task started with a written prompt. Codex proposed a plan and I approved or revised it before implementation. `AGENTS.md` tells the agent to stop when the spec and code disagree and to ask before adding dependencies or changing authorization or the data model.

I read every diff and used Claude as a second reviewer. I ran the build, lint, tests, and manual browser checks, and split the work into small Conventional Commits.

- **Local dates.** I kept the due date as a calendar string and tested `todayLocal()` with an early-morning local time, when using a UTC date can select the previous day.
- **Focus after task actions.** I reviewed keyboard behavior when a checkbox moves to another section and when the delete dialog closes. Follow-up commits restored focus to the moved control or an appropriate action.
- **Concurrent updates.** While reviewing the repo for this README, Codex spotted that the completion checkbox sends fields from its current snapshot and can overwrite a newer title. I documented it as a limitation.

- **I'd keep** the plan-first prompts and small PRs. They made it easier to review each behavior against a requirement.
- **I'd change** when I add component tests. I'd start with the shared form and focus handling while building those components.

## Known limitations

- **Server-side lengths (N4).** The browser enforces title and description length limits. The server schema still enforces types, required title and status, the status enum, and the date format.
- **Concurrent saves.** Updates send the full editable task payload and use last-write-wins with no conflict detection. If one device changes a title and another ticks the completion checkbox before receiving the update, the second save can restore the old title.
- **Past due dates.** The browser checks the local date because the server does not know the user's time zone.
- **Validation feedback.** The title length cap and fixed status dropdown prevent users from reaching the “Title must be 120 characters or fewer” and “Invalid status” messages through normal form entry. Unit tests cover both cases.
- **Sort and search (F15, F16).** Alternative sorts are pending. The tested search helper exists in `src/lib/tasks.ts`. The screen has no search control yet.
- **Accessibility (N7).** A full audit and screen reader testing are pending, and the sign-in text link sizes have not been checked.
- **Session expiry (F12).** A valid session survives refresh. The dedicated session expiry check is pending.
- **Bundle size.** Vite warns about the minified JavaScript chunk exceeding 500 kB. The local production build measured it at about 737 kB before gzip and 211 kB gzipped.
- **Automated UI coverage.** There are no component or end-to-end tests yet.
- **Out of scope.** Drag and drop, tags and priorities, times on due dates, and offline mode.

## What I'd do next

1. Enforce title and description length limits in the backend.
2. Send only changed fields on update to preserve unrelated edits. Add a version check if simultaneous edits to the same field need conflict handling.
3. Add React Testing Library tests for form validation, task moves, and dialog focus.
4. Measure the impact of code-splitting the Amplify UI bundle.
5. Add the sort controls and search box, finish the accessibility pass, and verify session expiry.
6. Add Playwright end-to-end coverage for sign-up and task create, read, update, and delete flows.

## Project docs

- [Requirements](docs/requirements.md) — scope, requirement IDs, and assumptions.
- [Technical spec](docs/spec.md) — architecture, screens, and behavior.
- [Build tasks](docs/tasks.md) — delivery order and completion checklist.
- [Agent instructions](AGENTS.md) — repo rules and review workflow.
