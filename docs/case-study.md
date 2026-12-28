# Case study: choosing one thing to study

Study Planner is an offline app for Sri Lankan A/L students. This is how its main feature, the Now card, was designed, and what is still unproven.

## The problem

An A/L student has school in the morning, tuition on several days, three subjects with long syllabuses, and past papers to fit in. A to-do list holds all of this without helping with the hard part: deciding what to do with the next free hour.

So the app opens with one action instead of a list. It has to be right often enough to trust, and it has to say why.

## How the card chooses

A class that is on, or about to start, always wins. Otherwise every pending task and unrevised exam unit gets a score:

| Signal | Task | Exam unit |
| --- | --- | --- |
| Time left | 5 to 100 | 10 to 90 |
| Importance | Priority: 0 to 20 | Behind the revision plan: 15 |
| Fits before the next class | 10 | 10 |
| Matches the current self-study slot | 15 | 15 |

For example, a medium-priority tute due tomorrow that fits before the next class scores 60 + 10 + 10 = **80**. A Chemistry unit for a term test in 8 days, behind plan and also fitting, scores 30 + 15 + 10 = **55**. The tute is shown.

## Decisions worth explaining

**Rules instead of AI.** Rules answer instantly, work offline and can state their reason. The cost is that I have to tune the weights by hand. They sit in one [constants file](../src/constants/next-action.ts) to make that easy.

**Tasks and exam units compete on one scale.** Separate lists would leave the student to choose between them, which is the problem the app exists to solve.

**Being behind is judged gently.** A student is behind only when at least one more whole unit should be revised by now. A newly added exam is never behind straight away.

**A missed class becomes a task.** Counting attendance as a percentage does not help anyone catch up. Marking a class as missed adds a catch-up task, due when the subject's next class starts.

**No predicted grades.** The app charts the marks a student enters and stops there. A guessed Z-score would look more certain than it is.

## Keeping reminders correct

A reminder can become wrong in many ways: a task is completed, edited, deleted, brought back by undo, or removed along with its subject. Cancelling the right reminders in each of those places is easy to forget once.

Instead, no action cancels anything. After each change, a pure function works out every reminder the saved data calls for. A second step compares that list with what is scheduled on the phone and changes only the differences. A missed update repairs itself the next time the app opens. The cost is reading the whole plan after every change, which is acceptable for one student's data.

## What is not proven yet

- **No students have tested it.** The weights are my starting guesses. The target is that test students agree with the suggestion at least 7 times out of 10.
- **It has been checked only with automated tests.** They cover the rules, the database and the main screen flows, but not how the app feels or how reminders arrive on real phones.

## Next: testing with students

1. Ask 3 to 5 A/L students to enter their real week.
2. At several times of day, ask what they think they should do next, then show the card.
3. Record each agreement, and the reason for each disagreement.
4. Change the weights where the same reason comes up more than once, and record the change here.
