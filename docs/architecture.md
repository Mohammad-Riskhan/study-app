# Study Planner: Architecture

This document says how the code is organised and why. What the app does is in [spec.md](spec.md), which also holds the full list of tables and columns.

The app uses a **layered architecture with a repository pattern**, following the dependency rule from Clean Architecture: business rules do not depend on the screen, the database or the phone.

Items marked *planned* do not exist yet.

## 1. Goals

| Goal | What it means here |
| --- | --- |
| Offline-first | SQLite on the phone is the only source of truth |
| Testable | The rules behind the Now card run in tests without a phone or database |
| Replaceable parts | Changing the database or notification library touches one layer |
| Right-sized | One app, one developer: no layer or library without a present need |

## 2. System overview

```mermaid
flowchart LR
  Student([A/L student]) --> App[Study Planner<br/>Expo, Android and iOS]
  App --> DB[(SQLite<br/>on the phone)]
  App --> OS[Phone notifications]
  App <--> File[Backup file<br/>chosen by the student]
```

There is no server, account or analytics.

## 3. Layers

```mermaid
flowchart TD
  P["Presentation<br/>src/app, src/components"] --> H["Application<br/>src/hooks, src/use-cases"]
  H --> D["Domain<br/>src/services, src/types"]
  H --> R["Data<br/>src/repositories, src/db"]
  H --> X["Platform<br/>src/platform"]
  R --> D
  X --> D
```

Arrows show which layer may import which. Any layer may also use domain types and pure domain functions, for example to check input while the student types.

| Layer | Folder | Responsibility | Must not |
| --- | --- | --- | --- |
| Presentation | `src/app` | Routes and screen layout | Contain SQL or business rules |
| Presentation | `src/components` | Reusable UI; receives data through props | Load data |
| Application | `src/hooks` | Load data for a screen; hold loading and error state | Contain SQL |
| Application | `src/use-cases` *planned* | Actions that touch more than one part, such as completing a task and cancelling its reminders | Import React |
| Domain | `src/services` | Pure rules: next action, task grouping, unit list parsing; revision pace and free time later | Read the clock, database or phone |
| Domain | `src/types` | Shared types | Import from any other layer |
| Data | `src/repositories` | The only place with SQL; converts rows to domain types | Decide business rules |
| Data | `src/db` | Opening the database and running migrations | Be imported by screens |
| Platform | `src/platform` *planned* | Wrappers for notifications, haptics and files | Decide business rules |

`src/constants` and `src/utils` hold theme tokens and small pure helpers that any layer may use. The one exception to the table is `src/app/_layout.tsx`, which sets up the database provider for the whole app.

A simple save, such as adding a subject, goes straight from the hook to the repository. Use-cases are only for actions with several steps.

## 4. Folder structure

```text
src/
  app/             routes only
    (tabs)/        Today, Tasks, Exams, Timetable, Settings
  components/      shared UI; one subfolder per feature
    subjects/
    ui/            generic building blocks
  hooks/           use-subjects.ts, use-theme.ts
  use-cases/       planned: complete-task.ts
  services/        next-action.ts, task-list.ts, unit-list.ts; planned: revision-pace.ts
  repositories/    subject, unit and task repositories
  db/              client.ts, migrations/
  platform/        planned: notifications.ts
  types/
  constants/
  utils/
  testing/         test database and screen flow tests
```

Naming: files in `kebab-case`, components in `PascalCase`, hooks start with `use`, repositories end in `.repository.ts`, tests sit beside the file as `*.test.ts`. Import with the `@/` alias.

## 5. How data moves

Completing a task from the Now card, as it will work once reminders exist in P5. Until then, `useTasks` calls the repository directly:

```mermaid
sequenceDiagram
  participant S as Today screen
  participant H as useTasks (hook)
  participant U as completeTask (use-case)
  participant R as taskRepository
  participant N as notifications
  participant L as getNextAction (service)
  S->>H: Done pressed
  H->>U: completeTask(id, now)
  U->>R: mark completed
  U->>N: cancel reminders
  H->>R: load current data
  H->>L: getNextAction(now, data)
  L-->>H: next action and reason
  H-->>S: updated Now card
```

- **State:** SQLite holds saved data, hooks hold screen state, and forms hold their own input. There is no global state library. Hooks reload after a write and when a screen gains focus.
- **Writes go through `run()`** from `useFocusedQuery`, which reports failures and reloads the screen.
- **Undo** is offered through `useUndo()`. The bar lives in the root layout, so it survives closing a screen; `notifyDataChanged()` then reloads whichever screen is visible.
- **Dependencies are passed in.** A repository is created with a database, for example `createSubjectRepository(db)`, so tests can supply a temporary one. The hook gets `db` from `useSQLiteContext()`.
- **Time is passed in** as `now`, so tests can check midnight and deadlines.

## 6. Data

```mermaid
erDiagram
  SUBJECT ||--o{ UNIT : has
  SUBJECT ||--o{ TASK : has
  SUBJECT ||--o{ EXAM : has
  SUBJECT |o--o{ TIMETABLE_SLOT : "may have"
  SUBJECT ||--o{ STUDY_SESSION : has
  SUBJECT ||--o{ PAPER_ATTEMPT : has
  EXAM ||--o{ EXAM_UNIT : covers
  UNIT ||--o{ EXAM_UNIT : "appears in"
  TIMETABLE_SLOT ||--o{ MISSED_CLASS : records
```

- Migrations are numbered, tracked with `PRAGMA user_version`, and run before the first screen. A released migration is never edited; a new one is added.
- `PRAGMA foreign_keys = ON` is set each time the database opens. Writes that rely on cascades use `withTransactionAsync()`, because the exclusive version opens a connection without that setting.
- User input is always passed as query parameters, never joined into SQL text.

## 7. Errors

| Where | What happens |
| --- | --- |
| Form | Checked before saving; the message appears beside the field |
| Repository | Throws; never hides a failure |
| Hook | Catches, and gives the screen a clear message and a retry |
| Migration | Rolls back, keeps the data, and shows an error screen |
| Notifications | The saved item stays saved. Reminders are compared with the database and repaired when the app next opens |

## 8. Privacy and security

- Study data stays on the phone unless the student exports a backup. The backup is a plain file, and the export screen says so.
- An imported backup is validated in full before it replaces anything.
- The app contains no API keys. Signing files and `.env*.local` files stay out of git.

## 9. Testing and checks

| Level | Covers | Tool |
| --- | --- | --- |
| Unit | Services, utilities and colour contrast | Jest |
| Integration | Repositories and migrations against real SQLite | Jest with Node's built-in SQLite |
| Screen flow | Real screens, hooks and repositories together | React Native Testing Library |
| Manual | Each phase on Android and iOS, light and dark | Checklist |

GitHub Actions runs lint, typecheck and tests on every pull request and on `main`. ESLint import rules in `eslint.config.js` enforce the layer table in section 3.

## 10. Git workflow

The project uses **GitHub Flow**: `main` always works, and each change is made on a short-lived branch.

| Branch | Use | Example |
| --- | --- | --- |
| `feature/` | New behaviour | `feature/sqlite-setup` |
| `fix/` | Bug fix | `fix/overdue-completed-tasks` |
| `refactor/` | Same behaviour, better code | `refactor/theme-tokens` |
| `docs/` | Documentation | `docs/architecture` |
| `chore/` | Tools and dependencies | `chore/eslint` |

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): what changed`, for example `feat(tasks): add due date filter`. One commit holds one idea.

For each change:

1. Branch from an up-to-date `main`.
2. Commit in small steps.
3. Open a pull request, and check lint, typecheck and tests.
4. Merge with a merge commit, so the branch stays visible in the history.
5. Tag the end of each phase, starting with `v0.2.0` for P2 and reaching `v1.0.0` at P7.

## 11. Decisions

| Decision | Why | Cost accepted |
| --- | --- | --- |
| Local SQLite, no backend | Works offline, no login or hosting | No sync between phones; backup is manual |
| Layered folders, not feature folders | The app is small and already organised this way | One feature is spread over several folders |
| SQL behind repositories, no ORM | Few tables, simple queries, one less dependency | Rows are mapped to types by hand |
| No global state library | SQLite already holds shared data | Screens reload on focus |
| Rules, not AI, for the Now card | Instant, offline, testable, can explain itself | Weights need tuning by hand |

Reconsider feature folders if a layer grows past about 30 files, and a state library if reloading becomes visibly slow.

## 12. Gap between today and this design

| Today | Needed | Phase |
| --- | --- | --- |
| Exams and Timetable show example cards | Repositories, hooks and forms | P4 |
| No `src/use-cases` or `src/platform` | Add with reminders, the first action that needs them | P5 |
| `Exam` and `TimetableSlot` types predate the spec | Update with their tables | P4 |
