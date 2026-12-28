export const missedClasses = `
CREATE TABLE missed_classes (
  id TEXT PRIMARY KEY NOT NULL,
  slot_id TEXT NOT NULL REFERENCES timetable_slots(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  task_id TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (slot_id, day)
);

CREATE INDEX missed_classes_by_task ON missed_classes(task_id);
`;
