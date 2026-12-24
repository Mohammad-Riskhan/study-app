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
- ESLint is not configured yet. `npx expo lint` will try to install and set it up, so treat the first run as a deliberate P2 change.
- There is no test runner yet; Jest is planned for P2. `npx tsc --noEmit` is the only working check.
- Never run `npm run reset-project`. It is a leftover template script that moves or deletes `src/`.

## Architecture

Screens → hooks → repositories (the only place with SQL) → SQLite. Hooks also call `src/services`, which holds pure rules: they take data and `now` as arguments and never read the clock, database or phone. Repositories receive their database as an argument.

**The code does not match this yet.** The app is at the end of P1:

- Nothing is saved, and `expo-sqlite` is not installed. `src/db` and `src/repositories` contain only READMEs.
- Tasks, Exams and Timetable are static previews with hard-coded cards, and Settings claims SQLite is in use.
- `src/services/subject.service.ts` is an in-memory mock with fake delays, not a domain service. `subject.repository.ts` will replace it.
- The components in `src/components/subjects/` and the `useSubjects` hook are not used by any screen.
- `Subject` is defined in both `src/types/index.ts` and `src/types/subject.ts`. Keep the one in `index.ts`.
- `Topic` (belongs to an exam) will become `Unit` (belongs to a subject, linked to exams through `exam_units`).

Spec section 2.1 has the full clean-up list.

## Conventions

- Get colours, spacing, radius and type sizes from `useTheme()`. The subject components still use fixed light colours; do not copy that pattern.
- Existing Tanglish UI text is to be replaced with English.
- `src/types/expo-vector-icons.d.ts` types icon names as `string`, so TypeScript will not catch a misspelled Ionicons name.

## Platform traps

- `withExclusiveTransactionAsync()` opens a new connection where `PRAGMA foreign_keys = ON` does not apply. Use `withTransactionAsync()` when cascades matter.
- Weekly notifications count weekdays 1–7 from Sunday; `dayOfWeek` in this app is 0–6 from Sunday.

## Git

GitHub Flow: branch from `main` as `feature/`, `fix/`, `refactor/`, `docs/` or `chore/`, use Conventional Commits, and merge with a merge commit.

The parent folder is a separate git repository that records this one only as a link. Run git commands from this folder.
