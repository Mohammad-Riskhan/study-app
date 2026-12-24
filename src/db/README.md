# Database Layer (`src/db`)

This directory will hold:
- `schema.ts`: SQLite table definitions (Subjects, Tasks, Exams, Topics, TimetableSlots) with `PRAGMA foreign_keys = ON`.
- `client.ts`: Database connection and versioned migration runner (`PRAGMA user_version`).

Implementation starts in **Phase P2: SQLite setup & Repositories**.

