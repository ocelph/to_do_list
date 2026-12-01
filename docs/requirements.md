# Requirements

Task manager web app for Veris. Every feature, PR and commit should trace back to an ID in this file. Stack and architecture are in docs/spec.md.

**Source:** "Brief" means Veris asked for it. "[Assumption]" means I chose it without asking Veris.
**Priority:** Must = required for submission. Should = do it if time allows; cut Should items before Must items.

## Functional

| ID | Requirement | Source | Priority |
|----|-------------|--------|----------|
| F1 | Create a task with a title (required, 1 to 120 characters, not only spaces). | Brief; length limit [Assumption] | Must |
| F2 | Add an optional description (up to 1,000 characters). | Brief; length limit [Assumption] | Must |
| F3 | Set a required status: To Do, In Progress or Completed. New tasks default to To Do. | Brief | Must |
| F4 | Set an optional due date (date only, no time). When a due date is set or changed, it must be today or later. Existing past due dates are kept, so editing only the title of an older task still saves. | Brief; date rule [Assumption] | Must |
| F5 | View all my tasks in a list. | Brief | Must |
| F6 | Edit any field of an existing task. | Brief | Must |
| F7 | Mark a task Completed in one click, or change its status. | Brief | Must |
| F8 | Delete a task, with a confirmation step to prevent accidental deletion. | Brief; confirmation [Assumption] | Must |
| F9 | Show Upcoming (To Do + In Progress) and Completed as clearly separate sections. Upcoming is sorted by due date, earliest first, with undated tasks last. | Brief; sort order [Assumption] | Must |
| F10 | Show an "Overdue" tag on Upcoming tasks whose due date is before today. | [Assumption] | Should |
| F11 | Sign up, sign in and sign out with email and password. Each user sees only their own tasks. | [Assumption], needed for F13 | Must |
| F12 | The session survives refresh and browser back/forward while it is valid. When the session has expired or the user has signed out, protected pages show the sign-in screen. | [Assumption] | Should |
| F13 | Tasks persist across sessions and devices (stored in the cloud, not the browser). | Brief | Must |
| F14 | When a task is marked Completed, record when (completedAt). The Completed section is sorted by completedAt, most recent first, by default. Moving a task out of Completed clears completedAt. | [Assumption] | Must |
| F15 | Sort controls: Completed by due date or by completed time; Upcoming by due date or by status (To Do / In Progress). | [Assumption] | Should |
| F16 | Search my tasks by text in the title or description. | [Assumption] | Should |

## Non-functional

| ID | Requirement | Source | Priority |
|----|-------------|--------|----------|
| N1 | Written in TypeScript with strict mode on. | Brief | Must |
| N2 | Responsive: usable at 375 px phone width and on desktop. | Brief | Must |
| N3 | Simple, minimalist UI: one main screen, a neutral palette with one accent colour, consistent spacing, no UI framework or decorative clutter. Includes empty states, loading states and readable error messages. | Brief; minimalist style [Assumption] | Must |
| N4 | Validation on the client and on the server (schema types, required fields, lengths, allowed status values). | [Assumption] | Must |
| N5 | Owner-only authorization: no user can read or change another user's tasks, enforced by the server, not just the UI. | [Assumption] | Must |
| N6 | No secrets in the repo; .env files, AWS credentials and amplify_outputs.json are git-ignored. | [Assumption] | Must |
| N7 | Basic accessibility: labels on inputs, keyboard usable, visible focus, WCAG AA contrast, touch targets at least 44 px. | [Assumption] | Should |
| N8 | Automated tests for the core logic (validation, sorting, grouping, overdue). | [Assumption] | Should |

## Deliverables

| ID | Deliverable | Source | Priority |
|----|-------------|--------|----------|
| D1 | Public GitHub repo with a clean commit history. | Brief | Must |
| D2 | Public deployed URL that works for a new user. | Brief | Must |
| D3 | README with setup, architecture, decisions, Security and "How I used AI". | Brief (setup); rest [Assumption] | Must |
| D4 | Submitted by email before COB Wednesday 2 December 2026. | Brief | Must |

## Out of scope (if time permits)

Drag and drop, tags or priorities, times on due dates, offline mode. These go under "What I'd do next" in the README.
