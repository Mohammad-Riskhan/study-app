export const timetable = `
CREATE TABLE timetable_slots (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('school', 'tuition', 'self_study')),
  subject_id TEXT REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (end_time > start_time),
  CHECK (type = 'school' OR subject_id IS NOT NULL)
);

CREATE INDEX slots_by_day ON timetable_slots(day_of_week, start_time);
CREATE INDEX slots_by_subject ON timetable_slots(subject_id);
`;
