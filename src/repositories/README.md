# Repository Layer (`src/repositories`)

The **ONLY** layer in the application that executes SQL queries.

- `subject.repository.ts`
- `task.repository.ts`
- `exam.repository.ts`
- `topic.repository.ts`
- `timetable.repository.ts`

Screens and hooks NEVER write SQL directly. They call repository methods.
Implementation starts in **Phase P2: SQLite setup & Repositories**.

