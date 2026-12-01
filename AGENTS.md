# AGENTS.md

Standing instructions for Codex (and any other AI agent) working in this repo.

## Project

Task manager web app for Veris. Users sign in and manage their own tasks (create, view, edit, delete), split tasks into Upcoming and Completed sections.

Before any change, read:
- `docs/requirements.md`: what the app must do, with IDs (F1 to F16, N1 to N8, D1 to D4)
- `docs/spec.md`: how it is built (stack, data model, screens, validation, logic rules, edge cases, security)

Work on one requirement or task at a time.

## Stack

- React 18 + Vite + TypeScript, strict mode. Don't use `any`.
- AWS Amplify Gen 2:
  - Auth: Amazon Cognito, email + password (`amplify/auth/resource.ts`)
  - Data: AppSync + DynamoDB, schema in `amplify/data/resource.ts`
  - Sign-in UI: `Authenticator` from `@aws-amplify/ui-react`
- Styling: plain CSS, using CSS Modules per component (global styles in src/index.css). Don't add a UI framework or component library.
- Tests: Vitest (+ React Testing Library for components).

## Folder layout

```
amplify/            backend: auth, data schema, backend.ts
src/
  App.tsx           Authenticator wrapper + page layout
  components/       UI components
  hooks/useTasks.ts the only place that calls client.models.Task
  lib/              pure logic (validation, sorting, grouping, overdue, dates), no React or AWS imports
  lib/*.test.ts     unit tests next to the logic
docs/               requirements, spec, tasks, decisions
```

Config files (vite.config.ts, tsconfig*.json, eslint.config.js, amplify.yml, amplify/package.json) stay as they are unless the task needs them changed.

## Naming

- Components: PascalCase files and names, e.g. `TaskForm.tsx` exports `TaskForm`
- Styles: one CSS Module per component, e.g. `TaskForm.module.css`, camelCase class names
- Hooks: `useSomething.ts`, e.g. `useTasks.ts`
- Logic files in src/lib: camelCase, e.g. `validation.ts`, `dates.ts`
- Tests: same name + `.test.ts`, e.g. `validation.test.ts`
- Functions and variables: camelCase; booleans start with is/has, e.g. `isOverdue`
- Event handlers: `handleSave` inside a component, `onSave` as the prop name
- Types: PascalCase, e.g. `TaskInput`; constants: UPPER_SNAKE_CASE, e.g. `MAX_TITLE_LENGTH`
- Branches: `feat/…`, `fix/…`, `chore/…`, `docs/…` in kebab-case, e.g. `feat/task-form`

## Commands

| What | Command |
|------|---------|
| Install | `npm install` |
| Cloud sandbox backend (keep running in its own terminal) | `npx ampx sandbox` |
| Dev server | `npm run dev` |
| Production build (also type-checks) | `npm run build` |
| Type check only | `npx tsc --noEmit` |
| Lint | `npm run lint` |
| Tests (once Vitest is set up) | `npm test` |

Never run `npx ampx sandbox delete` or any command that deletes cloud resources.

## Rules

- Keep changes small and focused on the current task. Don't refactor unrelated code.
- The Task model always keeps the read-only `owner` field. In amplify/data/resource.ts, every model uses allow.owner() only. Never add allow.publicApiKey(), allow.guest(), allow.authenticated() or an apiKey authorization mode.
- Validation follows the table in `docs/spec.md`: client-side `validateTask()` in `src/lib/validation.ts`, plus schema types on the server.
- Use `todayLocal()` for "today". Never use `toISOString().slice(0, 10)` (that is the UTC date).
- Put pure logic in `src/lib/` and add unit tests for it.
- Every component works at 375 px wide and with the keyboard: labels on inputs, visible focus, touch targets at least 44 px.
- Every data call has a loading, empty and error state. Error messages are friendly; technical details go to the console only.
- Never use `dangerouslySetInnerHTML`.
- Never commit secrets, `.env` files, AWS credentials or `amplify_outputs.json`.
- Don't edit anything in docs/ unless I ask. If a doc looks wrong or there's a discrepancy or there's something you don't understand, tell me.

## When to ask before acting

If the spec and the code (or my request) disagree, stop, point out the discrepancy and ask me which one should change. Don't pick one yourself.

Also stop and ask me first, giving 2 or 3 options with pros and cons and your recommendation, when a choice:
- isn't covered by `docs/requirements.md` or `docs/spec.md` and changes what the user sees or how the app behaves
- touches the data model, authorization or security
- adds a new dependency (npm package)

For small implementation details (variable names within the Naming rules, code structure inside a file, CSS specifics), decide yourself and mention the choice in your summary.

## Git workflow

- One small branch per feature, named like `feat/task-form` or `fix/overdue-timezone`, merged into `main` through a pull request.
- Commit messages use Conventional Commits with the requirement IDs: `feat: add task create form (F1, F2, F3)`.
- PR descriptions list the requirement IDs they implement and how they were tested.
- Don't commit or push yourself unless I ask. I review every diff before committing.
- When a feature is complete and all checks pass, tell me it's ready for a pull request and suggest a PR title and description listing the requirement IDs and how it was tested.

## Done means

After each change, run npm run build, npm run lint and npm test yourself and report the results. Then give me a short list of manual checks to do in the browser, and wait for my OK before starting the next task.

- `npm run build` and `npm run lint` pass, and `npm test` passes once tests exist.
- The change matches its requirement IDs in `docs/requirements.md` and the rules in `docs/spec.md`.
- Your final message summarises what changed, which requirement IDs it covers, any choices you made, and anything left to do.
