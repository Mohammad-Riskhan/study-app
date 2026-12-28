# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Offline-first study planner for Sri Lankan A/L students, built as a portfolio project. Android and iOS only, English-only UI, no backend. The core feature is the "Now card" on Today, which answers "What should I do now?" with one action and a reason.

Read these before implementing a feature:

- `docs/spec.md`: features, Now card scoring rules, data model, build phases (P1–P7)
- `docs/architecture.md`: layers, import rules, git workflow, decisions

## Command notes

- This is an npm project (`package-lock.json`); use `npx`, not `bunx`.
- `npm run lint`, `npm run typecheck`, `npm test`. One test file: `npm test -- src/services/unit-list.test.ts`; one test: add `-t "name"`.
- After adding or renaming a route, run `npx expo customize tsconfig.json` to regenerate typed routes, or typecheck reports valid paths as errors.
- In Git Bash on Windows, `npx expo install <pkg> "--" --dev` puts packages under `dependencies`. Check `package.json` afterwards.

## Architecture

Screens → hooks → repositories (the only place with SQL) → SQLite. Hooks also call `src/services`, which holds pure rules: they take data and `now` as arguments and never read the clock, database or phone. Repositories receive their database as an argument.

P1–P7 are built; `docs/release-checklist.md` lists what still needs a phone or an account. Tasks are the reference example: `useTasks` → `createTaskRepository(db)`, with rules in `src/services/next-action.ts`. ESLint enforces the layer boundaries.

- Screens load through `useFocusedQuery`; its `load` must be memoised. Writes go through `run()`.
- Reversible actions call `useUndo()`. Its bar is in the root layout and reloads the visible screen through `notifyDataChanged()`.
- `useNow()` is the only clock for screens; pass its value to services.
- Schema changes are new files in `src/db/migrations/`, appended to the list. Never edit a released one.
- Today loads everything through `usePlan()`. `getNextAction` returns a class, task or exam unit.
- Reminders are never scheduled or cancelled by hand. `planReminders` returns every reminder the data calls for, and `syncReminders` makes the phone match. Writes outside `run()` must call `notifyWritten()` so that it runs.
- `src/platform` wraps native APIs and `src/use-cases` holds work that spans several parts. Only hooks and the root layout import them.
- A new table must be added to `BACKUP_TABLES` in `src/constants/backup.ts`, or backups lose it. Sample data loads only into an empty app.
- Class times are local "HH:mm" strings. Convert with `clockToDate` and `dateToClock`; never store them as dates. Calendar days are local "YYYY-MM-DD" strings: `dateToDay` and `dayToDate`.
- Build forms from `Form`, `Field` and `TextField` in `src/components/ui/form.tsx`, and test data from `src/testing/fixtures.ts`.

## Testing

- `openTestDatabase()` runs repositories against real SQLite through `node:sqlite` (Node 24).
- In screen tests, pass routes to `renderRouter` as components, not a folder path: on Windows the path form loads a second React.
- Do not pass an async callback to `waitFor`; the overlapping `act()` breaks later tests.
- Every test uses `src/testing/fake-notifications.ts` in place of `expo-notifications`; read or set `phone` to check reminders.
- Changing the `jest` config empties its cache, and the next run takes several minutes. Let it finish.
- In styles, avoid reading a property named `value` (`option.value`): Reanimated's Babel plugin treats it as a shared value.

## Conventions

- Get colours, spacing, radius and type sizes from `useTheme()`. `theme.test.ts` checks text contrast; add new text and background pairs there.

## Platform traps

- `withExclusiveTransactionAsync()` opens a new connection where `PRAGMA foreign_keys = ON` does not apply. Use `withTransactionAsync()` when cascades matter.
- Weekly notifications count weekdays 1–7 from Sunday; `dayOfWeek` in this app is 0–6 from Sunday.

- Notification permission on Android 13+ reads as "denied" before the first request. Check `canAskAgain`, not `status`.

## Git

Branch from `development`, never from `main`, as `feat/feature_name` (or `fix/`, `refactor/`, `docs/`, `chore/`, with underscores). Use Conventional Commits, and merge back into `development` with a merge commit. `main` changes only for a release or a `hotfix/`. Details: `docs/architecture.md`, section 10.

The parent folder is a separate git repository that records this one only as a link. Run git commands from this folder.
