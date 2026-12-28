# Study Planner

An offline-first study planner for A/L students, built with Expo and React Native for Android and iOS. It is designed to answer one question: **What should I do now?**

## Status

In development. Subjects, syllabus units, tasks, exams, the timetable and the Now card work, and data is saved on the phone. Focus sessions, reminders, past papers, missed classes and the weekly review are built too. Backup, sample data and release work come next. The build plan is in the [spec](docs/spec.md#7-build-plan).

## Run it

Requires Node.js 24.

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for an Android emulator or `i` for an iOS simulator (Mac only).

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm test -- src/repositories   # one folder or file
```

## How it is built

Screens call hooks, hooks call repositories, and only repositories contain SQL. ESLint enforces these boundaries, and repository tests run against real SQLite.

- [Product and technical spec](docs/spec.md)
- [Architecture](docs/architecture.md)

## Licence

See [LICENSE](LICENSE).
