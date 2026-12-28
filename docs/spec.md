# Study Planner: Product and Technical Spec

Updated 28 Dec 2026. Section 2 lists what is built; the rest describes how it should work.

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

Expo SDK 58, React Native 0.88, React 19.3, TypeScript strict, Expo Router with typed routes, React Compiler on. All seven phases are built.

| Area | State |
| --- | --- |
| Tab navigation, light and dark theme | Working |
| Subjects and units: add, edit, rate, delete | Working, saved in SQLite. Opened from Settings |
| Tasks: add, edit, complete, delete, filter, undo | Working |
| Exams: units covered, revision progress and pace | Working |
| Timetable: school, tuition and self-study slots, free time, overlap warnings | Working |
| Today: Now card using classes, tasks and exam units, "Not now", other due tasks | Working |
| Past papers: marks, a chart for each part, marking units weak | Working |
| Missed classes with a catch-up task | Working |
| Weekly review | Working |
| Lint, layer rules, tests, GitHub Actions | Set up |
| Focus sessions: 25, 45 or 60 minutes, "Finished it?" at the end | Working |
| Reminders for tasks, exams, classes, mornings and focus sessions | Working in tests; delivery still to be checked on real phones |
| Theme choice: same as phone, light or dark | Working |
| Backup: export, restore, delete all data | Working in tests; the share sheet and file picker still to be checked on real phones |
| Sample data for an empty app | Working |
| App icon, splash screen and APK build profile | Set up; no build made yet |

### 2.1 Known gaps

- A unit cannot be renamed or reordered yet; delete it and add it again.
- Units added to a subject later are not added to its existing exams; edit the exam to include them.
- Morning summaries are planned 7 days ahead, so they stop if the app is not opened for a week.
- Undoing the deletion of a task, or of an exam, does not reconnect its past focus sessions. Their time still counts for the subject.
- The app has not been run on a real phone yet. The [release checklist](release-checklist.md) lists what to check.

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

- **Start** opens a focus session (section 4.6). Tapping the title opens the task or exam.
- A running session is shown above the card and leads back to the timer.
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
- Units belong to the subject, not to an exam, because the same unit appears in term tests and in the final exam.
- Opened from Settings → Subjects. Every subject picker also has "+ New subject".
- Deleting shows what goes with it: "This also deletes 4 tasks, 1 exam and 3 classes."

### 4.2 Tasks

- Fields: title, subject, due date and time, priority, estimated minutes, notes.
- Defaults: due tomorrow 11:59 PM, medium priority, 30 minutes.
- Filters: All, Pending (shown first), Completed, plus subject. Pending tasks are grouped as Overdue, Today, Next 7 days and Later.
- Tap the checkbox to complete; tap the row to edit. Completing and deleting can both be undone.

### 4.3 Exams

- Fields: subject, title, type (term test or final A/L), date and time, location, and the units it covers.
- The student enters the final A/L dates. The app does not guess them.
- Each unit is ticked off separately for each exam, so revising for a term test does not mark it revised for the final.
- **Revision pace:** "7 units left, 8 days: 1 a day." The student is behind when, at an even pace since the exam was added, at least one more whole unit would be revised by now. A new exam is therefore never behind straight away.
- Past exams move to a separate section and stop affecting the Now card.

### 4.4 Timetable and attendance

- Slot types: **school**, **tuition** and **self-study**. School slots can cover a whole morning without a subject; the other two need one.
- School and tuition count as busy. Self-study counts as free time for that subject.
- The end must be after the start. Overlaps show a warning but can be saved. Gaps are shown: "Free 11:00 AM – 2:00 PM".
- **Missed a class?** Mark it on the Now card during the class, or by opening the class in the timetable. The app adds a catch-up task, due when the subject's next class starts, and offers undo. For A/L, catching up is more useful than counting a percentage.
- Only the latest class of a slot can be marked. A school slot without a subject is recorded without a task.
- A class marked as missed today no longer counts as busy, so the Now card moves on.
- Not in v1: alternating weeks, holidays, and slots that cross midnight.

### 4.5 Reminders

Local notifications only, so no server is needed.

| Reminder | Default |
| --- | --- |
| Task due | 1 day before and 2 hours before |
| Exam | 7 days, 3 days and 1 day before |
| Class | 15 minutes before; off until enabled |
| Morning summary | 6:00 AM; off until enabled |

- Ask for permission when the student first saves something with a reminder, not at launch.
- Task and exam reminders that would arrive between 9 PM and 6 AM are sent at 8 PM before that night. Without this, a task due at 11:59 PM, the default, would send a reminder at 11:59 PM the day before.
- The morning summary is skipped on days with nothing on them. Its time can be changed.
- Tapping a reminder opens the task, exam, timetable or timer it is about.
- Editing, completing or deleting an item leaves no old reminder behind. After every change, the app works out the full list of reminders and makes the phone match it.

### 4.6 Focus session

- Start from the Now card, a task or a unit. Choose 25, 45 or 60 minutes.
- Remaining time is calculated from the saved start time, so it stays correct if the app is closed.
- When it ends, or is stopped early: "Finished it?" **Yes** also completes the task or revises the exam unit. **Not yet** only saves the time. **Add 15 minutes** starts a new session for the same item.
- Only one session can run at a time. A notification announces the end.
- Time after the planned end does not count as study, and sessions under 1 minute are not kept.
- Sessions are saved per subject and feed the weekly review.

### 4.7 Past papers

- Log a paper: subject, year, type (past, model or term test), part (MCQ, structured and essay, or full), marks and total.
- Each subject shows papers done and a chart of percentage marks over time. MCQ, written and full papers are charted separately, 10 papers at most, once a part has 2 papers.
- After logging, choose the units that went badly. They are marked weak and move up in revision. Deleting the paper later does not change the units back.

Marks come only from what the student enters. The app does not predict grades or Z-scores.

### 4.8 Weekly review

A summary of the week from Monday to Sunday: tasks done, study time per subject, papers done, classes to catch up on, and the subject that got the least time. Today links to it on Sundays, and Settings on any day.

It gives one suggestion for the coming week, the first that applies: an exam within 14 days that is behind, a class to catch up on, the least studied subject, or a first focus session.

### 4.9 Settings

Theme (system, light, dark), reminder defaults, subjects, weekly review, export and restore of a backup file, and delete all data.

- **Backup** matters because data exists only on the phone. A backup is checked in full before it replaces anything, and restoring replaces everything rather than merging.
- **Sample data** lets someone reviewing the portfolio see a full app straight away. It is loaded only on request, is labelled as sample data, and is offered on Today only when the app is empty.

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
  subjects/index.tsx    subjects/new.tsx
  subjects/[id]/        index.tsx (units), papers.tsx, edit.tsx
  task/new.tsx          task/[id].tsx
  exam/new.tsx          exam/[id]/        index.tsx, edit.tsx
  slot/new.tsx          slot/[id].tsx
  paper/new.tsx         paper/[id].tsx
  focus.tsx             start a session, or the running timer
  review.tsx
```

### 6.1 Data model

Tables with an `id` use a UUID and also have `created_at` and `updated_at`.

| Table | Columns | Phase |
| --- | --- | --- |
| `subjects` | id, name, color | P2 |
| `units` | id, subject_id, name, position, confidence | P2 |
| `tasks` | id, subject_id, title, notes, due_date, priority, estimate_minutes, completed_at (empty while pending), snoozed_until | P3 |
| `exams` | id, subject_id, title, type, exam_date, location | P4 |
| `exam_units` | exam_id, unit_id, is_revised, snoozed_until | P4 |
| `timetable_slots` | id, type, subject_id (optional), title, day_of_week (0 = Sunday), start_time, end_time, location | P4 |
| `settings` | key, value | P5 |
| `study_sessions` | id, subject_id, task_id, unit_id, exam_id, started_at, planned_minutes, ended_at (empty while running) | P5 |
| `missed_classes` | id, slot_id, day (local YYYY-MM-DD), task_id | P6 |
| `paper_attempts` | id, subject_id, year, type, part, marks, total_marks, done_at | P6 |

Rules:

- Deleting a subject deletes everything under it. Deleting an exam or unit deletes its `exam_units` rows. Deleting a catch-up task keeps the missed class. Deleting a task, unit or exam keeps its study sessions and clears the link.
- Index `tasks(completed_at, due_date)`, `exams(exam_date)` and `timetable_slots(day_of_week, start_time)`.
- Due and exam dates are stored as UTC ISO strings and grouped by the phone's local day. Class times stay as local `HH:mm`.
- Schema versions use `PRAGMA user_version`. Released migrations are never edited.

### 6.2 Platform notes, checked against the SDK 58 docs

- **SQLite:** `withExclusiveTransactionAsync()` opens a new connection where `foreign_keys = ON` does not apply. Use `withTransactionAsync()` when cascades matter.
- **Weekdays:** weekly notifications count 1–7 from Sunday, while our `day_of_week` is 0–6. Convert in one tested helper.
- **Exact alarms:** Android 14 and later deny these by default for new installs. v1 uses the default delivery, so a reminder may arrive a little late.
- **Notification permission:** Android 13 and later report "denied" before the student has been asked, so the app goes by `canAskAgain`.
- **Expo Go:** SQLite and local notifications both work there, so v1 can be tested on Android and iPhone without a custom build.
- **iOS** (not from the Expo docs): only 64 notifications can be pending, so the app schedules the nearest 60 and tops up when it opens.

## 7. Build plan

| Phase | Scope | Done when |
| --- | --- | --- |
| **P1** Foundation | Tabs, theme, types | Done |
| **P2** Data and subjects | Clean-up, SQLite, migrations, subjects and units, ESLint and tests | Done in code and tests; still to be checked on real phones |
| **P3** Tasks and Today | Task screens, first Now card using tasks only | Done in code and tests; still to be checked on real phones |
| **P4** Timetable and exams | Slots, exams, unit revision, full Now card rules | Done in code and tests; still to be checked on real phones |
| **P5** Reminders and focus | Notifications, focus sessions, theme choice | Done in code and tests; still to be checked on real phones |
| **P6** A/L tools | Past papers, missed classes, weekly review | Done in code and tests; still to be checked on real phones |
| **P7** Portfolio release | Backup, sample data, accessibility, section 9 | Built. Phone checks, the APK, screenshots and student testing are in the [release checklist](release-checklist.md) |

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
