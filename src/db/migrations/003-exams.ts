export const exams = `
CREATE TABLE exams (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('term_test', 'final')),
  exam_date TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX exams_by_date ON exams(exam_date);
CREATE INDEX exams_by_subject ON exams(subject_id);

CREATE TABLE exam_units (
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  is_revised INTEGER NOT NULL DEFAULT 0 CHECK (is_revised IN (0, 1)),
  snoozed_until TEXT,
  PRIMARY KEY (exam_id, unit_id)
);

CREATE INDEX exam_units_by_unit ON exam_units(unit_id);
`;
