export const studySessions = `
CREATE TABLE study_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  task_id TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  unit_id TEXT REFERENCES units(id) ON DELETE SET NULL,
  exam_id TEXT REFERENCES exams(id) ON DELETE SET NULL,
  started_at TEXT NOT NULL,
  planned_minutes INTEGER NOT NULL CHECK (planned_minutes > 0),
  ended_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX sessions_by_start ON study_sessions(started_at);
CREATE INDEX sessions_by_subject ON study_sessions(subject_id);
CREATE INDEX sessions_by_task ON study_sessions(task_id);
CREATE INDEX sessions_by_unit ON study_sessions(unit_id);
CREATE INDEX sessions_by_exam ON study_sessions(exam_id);

-- Only one session can be running.
CREATE UNIQUE INDEX one_running_session ON study_sessions((1)) WHERE ended_at IS NULL;
`;
