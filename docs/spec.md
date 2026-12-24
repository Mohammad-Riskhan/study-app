# Study Planner: Product and Technical Spec

Updated 24 Dec 2026. Section 2 describes what exists today. Everything from section 3 on is the plan.

**Decisions made**

| Topic | Decision |
| --- | --- |
| Audience | A/L students |
| Language | English only |
| Platforms | Android and iOS. No web version |
| Backend | None. The unused Spring Boot project was removed |
| Purpose | Portfolio project |
| Extra features | Weekly review and class attendance, adapted for A/L, plus past papers |

## 1. The idea

A/L students juggle school, tuition classes, a long syllabus and past papers for one big exam. The app answers one question in one second:

> **What should I do now?**

Most planner apps store lists and leave the student to work out what matters. This app looks at classes, deadlines, exams and unfinished units, then shows **one clear next action**.

Principles:

1. **Answer first.** Today opens with one action, and lists come after it.
2. **Fast to add.** A task takes a title and a subject; everything else has a default.
3. **Works offline.** No account and no internet needed.
4. **Explains itself.** Each suggestion says why.
5. **No guilt.** Missed work gets rescheduled. The app does not scold.

## 2. What exists today

Expo SDK 58, React Native 0.88, React 19.3, TypeScript strict, Expo Router with typed routes, React Compiler on. `npx tsc --noEmit` passes.

| Area | State |
| --- | --- |
| Tab navigation (Today, Tasks, Exams, Timetable, Settings) | Working |
| Theme tokens, light and dark, following the system | Working |
| Today | Real date; the summary and empty state are fixed text |
| Tasks, Exams, Timetable | Layout previews with one hard-coded card each; filters and day pills cannot be tapped |
| Settings | Static information |
| Subjects (card, add modal, hook, service) | Built on in-memory mock data, but no screen uses it |
| Domain types: Subject, Task, Exam, Topic, TimetableSlot | Defined in `src/types/index.ts`, not used yet |
| SQLite and repositories | README plans only; `expo-sqlite` is not installed |
| Reminders, tests, ESLint config | Not started |

### 2.1 Fix before building on top

| # | Issue | Fix |
| --- | --- | --- |
| 1 | `Subject` is defined twice (`types/index.ts` and `types/subject.ts`) with different fields | Keep `types/index.ts`; make the task count a separate query result type |
| 2 | Two `EmptyState` components | Keep `components/EmptyState.tsx`, delete `components/subjects/empty-state.tsx` |
| 3 | Tanglish text on Today and in `EmptyState` | Change to English: "What should I do now?", "All clear!" |
| 4 | University examples in mock data, placeholders and Settings | Use A/L subjects and wording |
| 5 | Subject card and modal use fixed light colours, so they look wrong in dark mode | Use `useTheme()` |
| 6 | Settings says data is stored in SQLite, but nothing is stored yet | Make it true in P2 |
| 7 | Subject UI says "assignments", the rest of the app says "tasks" | Use "tasks" everywhere |
| 8 | `isOverdue()` looks only at the date, so completed tasks would count as overdue | Check task status too |
| 9 | Today's date can be stale after midnight | Refresh at midnight and when the app returns to the foreground |
| 10 | Weak contrast: warning and success badge text in light mode, white text on the dark-mode primary colour | Add darker text tokens and an `onPrimary` token; target 4.5:1 |
| 11 | `expo-vector-icons.d.ts` types every icon name as plain `string`, so typos are not caught | Remove the file if the package's own types compile |
| 12 | Web settings, template README, `global.css`, `collapsible`, `external-link` and several unused packages | Remove what is still unused after P2 |

### 2.2 Repository

- The outer `study planner` repository records `StudyPlanner` only as a link to another repository, with no `.gitmodules`. A visitor to the outer repository on GitHub would not see the app's code, which defeats the purpose of a portfolio. With the backend gone, the simplest fix is to use `StudyPlanner` as the single public repository.

## 3. The main feature: the Now card

```text
┌──────────────────────────────────────┐
│ WHAT SHOULD I DO NOW?                │
│                                      │
│ Finish mechanics tute                │
│ Physics · about 45 min               │
│ Due tomorrow, and you're free        │
│ until 2:00 PM                        │
│                                      │
│ [ Start ]        Done     Not now    │
└──────────────────────────────────────┘
  Next: Chemistry tuition, 2:00 PM

  Today: 3 tasks · 1 class · term test in 8 days
```

- **Start** opens a focus session (section 4.6). Until P5 it opens the task or exam.
- **Done** completes the item, with undo, and shows the next action.
- **Not now** hides the item for 2 hours and shows the next one.

### 3.1 How it chooses

This is a pure function, `getNextAction(now, data)`. It uses fixed rules, not AI, so it is instant, works offline and is easy to test.

1. A school or tuition class is in progress: show the class and when it ends.
2. A class starts within 15 minutes: show the class and its location.
3. Otherwise, show the highest-scoring pending task or unrevised exam unit.
4. Nothing left: show "All clear!" and the next upcoming event.

| Signal | Task points | Exam unit points |
| --- | --- | --- |
| Time left | Overdue 100, today 80, tomorrow 60, within 3 days 40, within 7 days 20, later 5 | Up to 1 day 90, 3 days 70, 7 days 50, 14 days 30, later 10 |
| Importance | High 20, medium 10, low 0 | Behind the revision plan 15 |
| Fits the time before the next class | 10 | 10 |
| Matches the current self-study slot's subject | 15 | 15 |

Within an exam, weak units come first, then syllabus order. Units use 45 minutes as their estimate. Ties go to the earlier deadline, then the older item. The weights are starting values, kept in one constants file.

**Example.** No self-study slot is active. The mechanics tute is medium priority, due tomorrow, and fits before the next class: 60 + 10 + 10 = **80**. A Chemistry unit for a term test in 8 days that is behind plan and also fits: 30 + 15 + 10 = **55**. The tute is shown.

## 4. Features

### 4.1 Subjects and units

- Add, edit and delete subjects, with a name and colour. Names are unique, ignoring case.
- Each subject has a list of syllabus **units**, in order, each rated weak, okay or strong. Paste a list to add many at once, one per line.
- Units belong to the subject, not to an exam, because the same unit appears in term tests and in the final exam. This replaces the current `Topic` type.
- Opened from Settings → Subjects. Every subject picker also has "+ New subject".
- Deleting shows what goes with it: "This also deletes 4 tasks, 1 exam and 3 classes."

### 4.2 Tasks

- Fields: title, subject, due date and time, priority, estimated minutes, notes.
- Defaults: due tomorrow 11:59 PM, medium priority, 30 minutes.
- Filters: All, Pending, Completed, plus subject. Pending tasks are grouped as Overdue, Today, This week and Later.
- Tap the checkbox to complete; tap the row to edit. Completing and deleting can both be undone.

### 4.3 Exams

- Fields: subject, title, type (term test or final A/L), date and time, location, and the units it covers.
- The student enters the final A/L dates. The app does not guess them.
- Each unit is ticked off separately for each exam, so revising for a term test does not mark it revised for the final.
- **Revision pace:** "7 units left, 8 days: 1 a day." The student is behind when the share of units revised is lower than the share of time passed since the exam was added.
- Past exams move to a separate section and stop affecting the Now card.

### 4.4 Timetable and attendance

- Slot types: **school**, **tuition** and **self-study**. School slots can cover a whole morning without a subject; the other two need one.
- School and tuition count as busy. Self-study counts as free time for that subject.
- The end must be after the start. Overlaps show a warning but can be saved. Gaps are shown: "Free 11:00 AM – 2:00 PM".
- **Missed a class?** Mark it missed and the app offers a catch-up task due before the next class in that subject. For A/L, catching up is more useful than counting a percentage.
- Not in v1: alternating weeks, holidays, and slots that cross midnight.

### 4.5 Reminders

Local notifications only, so no server is needed.

| Reminder | Default |
| --- | --- |
| Task due | 1 day before and 2 hours before |
| Exam | 7 days, 3 days and 1 day before |
| Class | 15 minutes before; off until enabled |
| Morning summary | 6:00 AM; off until enabled |

Ask for permission when the student first saves something with a reminder, not at launch. Editing, completing or deleting an item must cancel its old reminders.

### 4.6 Focus session

- Start from the Now card, a task or a unit. Choose 25, 45 or 60 minutes.
- Remaining time is calculated from the saved start time, so it stays correct if the app is closed.
- When it ends: "Finished it?" with Yes, Not yet, or Add 15 minutes.
- Sessions are saved per subject and feed the weekly review.

### 4.7 Past papers

- Log a paper: subject, year, type (past, model or term test), part (MCQ, structured and essay, or full), marks and total.
- Each subject shows papers done and a chart of percentage marks over time. MCQ and written parts are charted separately.
- After logging, choose the units that went badly. They are marked weak and move up in revision.

Marks come only from what the student enters. The app does not predict grades or Z-scores.

### 4.8 Weekly review

A Sunday summary on Today: tasks done, study hours per subject, papers done, classes to catch up on, and the subject that got the least time. It ends with one suggestion for the coming week.

### 4.9 Settings

Theme (system, light, dark), reminder defaults, subjects, export and import of a backup file, load sample data, delete all data, about.

- **Backup** matters because data exists only on the phone.
- **Sample data** lets someone reviewing the portfolio see a full app straight away. It is loaded only on request, is labelled as sample data, and is offered only when the app is empty.

## 5. Ideas for after v1

| Idea | What it does | Effort |
| --- | --- | --- |
| **Rescue plan** | One tap spreads overdue work across free time in the coming days | Medium |
| **Home-screen widget** | The Now card without opening the app. Needs a development build | Medium |
| **Mistake notebook** | Photograph a question you got wrong, tag the unit, and see it again later | Medium |
| **Share a timetable** | Import a tuition timetable by QR code | Medium |

For the portfolio I would pick the widget: it takes the main idea further and shows native skills. Features that need a server, such as sync or AI photo reading, are out of scope.

## 6. Architecture

Layers, import rules, error handling and git workflow are described in [architecture.md](architecture.md). This section covers the routes and the data model.

- Add and edit forms are routes outside the tabs, presented as sheets:

```text
src/app/
  _layout.tsx           database provider, theme, stack
  (tabs)/               the five existing tabs
  subjects/index.tsx    subjects/new.tsx    subjects/[id].tsx  (units and papers)
  task/new.tsx          task/[id].tsx
  exam/new.tsx          exam/[id].tsx
  slot/new.tsx          slot/[id].tsx
  paper/new.tsx         paper/[id].tsx
  focus.tsx
  review.tsx
```

### 6.1 Data model

Tables with an `id` use a UUID and also have `created_at` and `updated_at`.

| Table | Columns | Phase |
| --- | --- | --- |
| `subjects` | id, name, color | P2 |
| `settings` | key, value | P2 |
| `units` | id, subject_id, name, position, confidence | P2 |
| `tasks` | id, subject_id, title, notes, due_date, priority, status, completed_at, estimate_minutes, snoozed_until, reminder_ids | P3 |
| `exams` | id, subject_id, title, type, exam_date, location, reminder_ids | P4 |
| `exam_units` | exam_id, unit_id, is_revised, snoozed_until | P4 |
| `timetable_slots` | id, type, subject_id (optional), title, day_of_week (0 = Sunday), start_time, end_time, location, reminder_ids | P4 |
| `study_sessions` | id, subject_id, task_id, unit_id, started_at, planned_minutes, ended_at | P5 |
| `missed_classes` | id, slot_id, date, task_id | P6 |
| `paper_attempts` | id, subject_id, year, type, part, marks, total_marks, done_at | P6 |

Rules:

- Deleting a subject deletes everything under it. Deleting an exam or unit deletes its `exam_units` rows. Deleting a task or unit keeps its study sessions and clears the link.
- Index `tasks(status, due_date)`, `exams(exam_date)` and `timetable_slots(day_of_week, start_time)`.
- Due and exam dates are stored as UTC ISO strings and grouped by the phone's local day. Class times stay as local `HH:mm`.
- Schema versions use `PRAGMA user_version`. Released migrations are never edited.

### 6.2 Platform notes, checked against the SDK 58 docs

- **SQLite:** `withExclusiveTransactionAsync()` opens a new connection where `foreign_keys = ON` does not apply. Use `withTransactionAsync()` when cascades matter.
- **Weekdays:** weekly notifications count 1–7 from Sunday, while our `day_of_week` is 0–6. Convert in one tested helper.
- **Exact alarms:** Android 14 and later deny these by default for new installs. v1 uses the default delivery, so a reminder may arrive a little late.
- **Expo Go:** SQLite and local notifications both work there, so v1 can be tested on Android and iPhone without a custom build.
- **iOS** (not from the Expo docs): only 64 notifications can be pending, so schedule the nearest ones and top up when the app opens.

## 7. Build plan

| Phase | Scope | Done when |
| --- | --- | --- |
| **P1** Foundation | Tabs, theme, types | Built; section 2.1 clean-up remains |
| **P2** Data and subjects | Clean-up, SQLite, migrations, subjects and units, ESLint and tests | Subjects survive an app restart; dark mode is correct |
| **P3** Tasks and Today | Task screens, first Now card using tasks only | A new task shows on Today, and completing it brings up the next one |
| **P4** Timetable and exams | Slots, exams, unit revision, full Now card rules | The section 3.1 example passes as a test |
| **P5** Reminders and focus | Notifications, focus sessions, theme choice | Editing or deleting an item leaves no old reminder behind |
| **P6** A/L tools | Past papers, missed classes, weekly review | A logged paper updates weak units and the review |
| **P7** Portfolio release | Backup, sample data, accessibility, section 9 | Someone new can understand and try the app from the README alone |

P2 to P4 already make a presentable portfolio piece. Show P3 to a few A/L students, and change the Now card early if it does not help them.

## 8. Quality bar

- Lint, typecheck and tests pass before a phase is finished.
- Unit tests cover the Now card rules, date grouping around midnight, revision pace, free time and weekday conversion.
- Repository tests cover cascades and every migration.
- Each phase is checked on an Android phone and an iPhone or simulator, in light and dark mode.
- Tap targets are at least 44 pt, icon buttons have screen-reader labels, and colour is never the only signal.
- Every screen handles loading, empty and error states.

## 9. Portfolio presentation

- **README:** the problem, a short demo GIF, screenshots in both themes, an architecture diagram, and how to run it.
- **Case study:** how the Now card chooses, what test students said, and what changed as a result. This is the most interesting part to talk about in an interview.
- **Try it:** an installable Android APK built with EAS. On iPhone, a demo video or Expo Go; TestFlight needs a paid Apple developer account.
- **Engineering signals:** small, clear commits, and lint, typecheck and tests running on GitHub for every push.

## 10. Success measures

- A new student adds a first task within 1 minute of opening the app.
- Adding a task with the defaults takes under 10 seconds.
- Test students agree with the Now card's suggestion at least 7 times out of 10.

These come from watching test users. The app collects no analytics.
