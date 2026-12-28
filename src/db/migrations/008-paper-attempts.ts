export const paperAttempts = `
CREATE TABLE paper_attempts (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('past', 'model', 'term_test')),
  part TEXT NOT NULL CHECK (part IN ('mcq', 'written', 'full')),
  marks REAL NOT NULL,
  total_marks REAL NOT NULL,
  done_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (total_marks > 0 AND marks BETWEEN 0 AND total_marks)
);

CREATE INDEX papers_by_subject ON paper_attempts(subject_id, done_at);
`;
