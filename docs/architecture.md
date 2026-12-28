# Study Planner: Architecture

This document says how the code is organised and why. What the app does is in [spec.md](spec.md), which also holds the full list of tables and columns.

The app uses a **layered architecture with a repository pattern**, following the dependency rule from Clean Architecture: business rules do not depend on the screen, the database or the phone.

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
| Application | `src/use-cases` | Work that spans several parts: opening the app, finishing a focus session, missing a class, logging a paper, backup, sample data, syncing reminders | Import React |
| Domain | `src/services` | Pure rules: next action, free time, revision pace, task grouping | Read the clock, database or phone |
| Domain | `src/types` | Shared types | Import from any other layer |
| Data | `src/repositories` | The only place with SQL; converts rows to domain types | Decide business rules |
| Data | `src/db` | Opening the database and running migrations | Be imported by screens |
| Platform | `src/platform` | Wrappers for notifications, the app theme and files | Decide business rules |

`src/constants` and `src/utils` hold theme tokens and small pure helpers that any layer may use. The one exception to the table is `src/app/_layout.tsx`, which sets up the database provider and opens the app through `startApp`.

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
  use-cases/       start-app.ts, finish-session.ts, miss-class.ts, log-paper.ts, backup.ts, sample-data.ts, sync-reminders.ts
  services/        next-action.ts, timetable.ts, revision-pace.ts, task-list.ts and others
  repositories/    one per main table
  db/              client.ts, migrations/
  platform/        notifications.ts, appearance.ts, files.ts
  types/
  constants/
  utils/
  testing/         test database and screen flow tests
```

Naming: files in `kebab-case`, components in `PascalCase`, hooks start with `use`, repositories end in `.repository.ts`, tests sit beside the file as `*.test.ts`. Import with the `@/` alias.

## 5. How data moves

Completing a task from the Now card:

```mermaid
sequenceDiagram
  participant S as Today screen
  participant H as usePlan (hook)
  participant R as taskRepository
  participant L as getNextAction (service)
  participant U as syncReminders (use-case)
  participant N as notifications (platform)
  S->>H: Done pressed
  H->>R: mark completed
  H-)U: a write finished
  H->>R: load current data
  H-->>S: tasks, exams and slots
  S->>L: getNextAction(now, data)
  L-->>S: next action and reason
  U->>U: planReminders(now, all data)
  U->>N: cancel and schedule the differences
```

- **State:** SQLite holds saved data, hooks hold screen state, and forms hold their own input. There is no global state library. Hooks reload after a write and when a screen gains focus.
- **Writes go through `run()`** from `useFocusedQuery`, which reports failures and reloads the screen.
- **Undo** is offered through `useUndo()`. The bar lives in the root layout, so it survives closing a screen; `notifyDataChanged()` then reloads whichever screen is visible.
- **Today** loads tasks, exams and slots together through `usePlan()`, because the Now card compares them.
- **Reminders are compared, not tracked.** `planReminders` is a pure function that returns every reminder the saved data calls for. `syncReminders` compares that list with what the phone has scheduled and changes only the differences. It runs after every write, and when the app opens or returns. Actions therefore never cancel reminders themselves, and undo and cascading deletes need no extra code.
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
- `BACKUP_TABLES` in `src/constants/backup.ts` lists every table a backup holds. A new table must be added there.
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

GitHub Actions runs lint, typecheck and tests on every pull request, and on every push to `main` and `development`. ESLint import rules in `eslint.config.js` enforce the layer table in section 3.

## 10. Git workflow

The project uses a simplified **Git Flow** with two permanent branches. Each change is made on a short-lived branch from `development`.

```mermaid
gitGraph
  commit id: "release"
  branch development
  branch feat/home_widget
  commit id: "feat: ..."
  checkout development
  merge feat/home_widget
  checkout main
  merge development tag: "v1.0.0"
```

| Permanent branch | Holds |
| --- | --- |
| `main` | Released, working versions only |
| `development` | Finished changes waiting for the next release |

Short-lived branches are named `type/short_name`, in lower case with underscores:

| Branch | Use | Example |
| --- | --- | --- |
| `feat/` | New behaviour | `feat/home_widget` |
| `fix/` | Bug fix | `fix/overdue_completed_tasks` |
| `refactor/` | Same behaviour, better code | `refactor/theme_tokens` |
| `docs/` | Documentation | `docs/git_workflow` |
| `chore/` | Tools and dependencies | `chore/update_packages` |

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): what changed`, for example `feat(tasks): add due date filter`. One commit holds one idea.

For each change:

1. Branch from an up-to-date `development`.
2. Commit in small steps.
3. Open a pull request into `development`, and check lint, typecheck and tests.
4. Merge with a merge commit, so the branch stays visible in the history.

To release, merge `development` into `main` with a merge commit and tag it, starting with `v1.0.0`.

An urgent fix to a released version branches from `main` as `hotfix/`, and is merged into both `main` and `development`.

History before 28 December 2026 used GitHub Flow, with `feature/` branches merged straight into `main`.

## 11. Decisions

| Decision | Why | Cost accepted |
| --- | --- | --- |
| Local SQLite, no backend | Works offline, no login or hosting | No sync between phones; backup is manual |
| Layered folders, not feature folders | The app is small and already organised this way | One feature is spread over several folders |
| SQL behind repositories, no ORM | Few tables, simple queries, one less dependency | Rows are mapped to types by hand |
| No global state library | SQLite already holds shared data | Screens reload on focus |
| Compare all reminders after each write, not ids stored on each item | No action can forget to cancel a reminder; a missed update repairs itself | Reads the whole plan on every write |
| Marks chart drawn with plain views, not a chart library | Bars are all it needs, and nothing native is added | A more complex chart would need a library |
| Rules, not AI, for the Now card | Instant, offline, testable, can explain itself | Weights need tuning by hand |

Reconsider feature folders if a layer grows past about 30 files, and a state library if reloading becomes visibly slow.
