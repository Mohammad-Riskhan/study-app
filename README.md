# Study Planner

An offline study planner for Sri Lankan A/L students, for Android and iOS. It answers one question: **What should I do now?**

A/L students juggle school, tuition classes, a long syllabus and past papers for one big exam. Most planners store lists and leave the student to work out what matters. This one looks at classes, deadlines, exams and unfinished units, then shows one action and the reason for it:

```text
WHAT SHOULD I DO NOW?

Finish mechanics tute
Physics · about 45 min
Due tomorrow, and you're free until 2:00 PM

[ Start ]      Done      Not now
```

## Try it

You need [Node.js 24](https://nodejs.org) and either a phone with [Expo Go](https://expo.dev/go) or an emulator.

```bash
npm install
npx expo start
```

1. Scan the QR code with Expo Go on Android, or with the Camera app on iPhone. Phone and computer must be on the same Wi-Fi. For an emulator, press `a` (Android) or `i` (iOS, Mac only).
2. On the Today tab, tap **Try it with sample data**. It fills the app with a made-up student: three subjects, tasks, exams, classes and past papers.
3. Tap **Not now** on the card to see the next suggestion, or **Start** to begin a focus session.
4. When you are done, tap **Clear it and start my own**.

If Expo Go reports an incompatible project, install the version for SDK 58 from [expo.dev/go](https://expo.dev/go).

## What it does

- **Now card:** one next action with a reason, chosen from classes, tasks and exam units
- **Tasks:** due dates, priorities, filters, and undo for completing and deleting
- **Exams:** units to revise, progress, and the pace needed to finish in time
- **Timetable:** school, tuition and self-study, free time, and catch-up tasks for missed classes
- **Focus sessions:** a timer that stays correct when the app is closed
- **Past papers:** marks over time for MCQ, written and full papers
- **Weekly review:** study time per subject and one suggestion for next week
- **Reminders:** scheduled on the phone, with quiet hours at night
- **Backup:** export and restore everything as one file

All data stays on the phone. There is no account, server or tracking.

## How the Now card chooses

1. If a class is on, or starts within 15 minutes, it shows the class.
2. Otherwise it scores each pending task and unrevised exam unit. Points come from the time left, the priority or revision pace, and whether it fits before the next class.
3. The highest score wins, and "Not now" hides an item for 2 hours.

These are fixed rules, not AI, so the answer is instant, works offline and can explain itself. The [case study](docs/case-study.md) covers the thinking behind them.

## How it is built

Expo SDK 58, React Native, TypeScript, Expo Router and SQLite.

```mermaid
flowchart TD
  UI["Screens and components"] --> H["Hooks and use-cases"]
  H --> S["Services: pure rules"]
  H --> R["Repositories: the only SQL"]
  H --> P["Platform: notifications, files"]
  R --> DB[(SQLite)]
```

- ESLint enforces the arrows, so a screen cannot reach the database directly.
- Rules take the current time as an argument, so tests can check midnight, deadlines and class times.
- Repository and screen tests run against real SQLite, not a mock.

More detail: [architecture](docs/architecture.md) and [product spec](docs/spec.md).

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

GitHub Actions runs the same three on every pull request, and on every push to `main` and `development`.

## Status

All planned features are built and pass automated tests. Checking on real phones and with A/L students comes next; the [release checklist](docs/release-checklist.md) shows what is left.

## Licence

See [LICENSE](LICENSE).
