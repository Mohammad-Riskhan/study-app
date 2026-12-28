import {
  SAMPLE_EXAMS,
  SAMPLE_PAPERS,
  SAMPLE_SESSIONS,
  SAMPLE_START_DAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TASKS,
  SAMPLE_TUITION,
} from '@/constants/sample-data';
import type { Database } from '@/db/database';
import { createBackupRepository } from '@/repositories/backup.repository';
import { createExamRepository } from '@/repositories/exam.repository';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { defaultStamp } from '@/repositories/stamp';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { createUnitRepository } from '@/repositories/unit.repository';

/** Fills an empty app with a made-up student's data. Refuses if there is anything to mix it with. */
export async function loadSampleData(db: Database, now: Date): Promise<void> {
  if ((await createSubjectRepository(db).list()).length > 0) {
    throw new Error('Sample data can only be loaded into an empty app.');
  }
  try {
    await fill(db, now);
  } catch (error) {
    // Each repository saves on its own, so clear what was added before the failure.
    await createBackupRepository(db).deleteAll();
    throw error;
  }
  await createSettingsRepository(db).save('hasSampleData', true);
}

/** Deletes the sample data, along with anything the student added to it. */
export async function clearSampleData(db: Database): Promise<void> {
  await createBackupRepository(db).deleteAll();
  await createSettingsRepository(db).save('hasSampleData', false);
}

async function fill(db: Database, now: Date): Promise<void> {
  const day = (offset: number, hour: number, minute = 0) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute).toISOString();
  // Added weeks ago, so revision pace and missed classes have a history.
  const past = { newId: defaultStamp.newId, now: () => day(-SAMPLE_START_DAYS, 16) };

  const subjects = createSubjectRepository(db, past);
  for (const { name, color } of SAMPLE_SUBJECTS) await subjects.create({ name, color });
  const ids = new Map((await subjects.list()).map(({ id, name }) => [name, id]));
  const idOf = (subject: string) => ids.get(subject)!;

  const unitRepository = createUnitRepository(db, past);
  for (const { name, units } of SAMPLE_SUBJECTS) {
    await unitRepository.addMany(idOf(name), [...units]);
  }
  const units = await unitRepository.listAll();
  const weak: string[] = SAMPLE_SUBJECTS.flatMap((subject) => [...subject.weak]);
  for (const unit of units) {
    if (weak.includes(unit.name)) await unitRepository.setConfidence(unit.id, 'weak');
  }

  const tasks = createTaskRepository(db, past);
  for (const { subject, title, inDays, priority, minutes, isDone } of SAMPLE_TASKS) {
    const id = await tasks.create({
      subjectId: idOf(subject),
      title,
      notes: '',
      dueDate: day(inDays, 20),
      priority,
      estimateMinutes: minutes,
    });
    if (isDone) await createTaskRepository(db).setCompleted(id, true);
  }

  const exams = createExamRepository(db, past);
  for (const { subject, title, type, inDays } of SAMPLE_EXAMS) {
    await exams.create({
      subjectId: idOf(subject),
      title,
      type,
      examDate: day(inDays, 8, 30),
      location: '',
      unitIds: units.filter((unit) => unit.subjectId === idOf(subject)).map(({ id }) => id),
    });
  }
  for (const exam of await exams.list()) {
    const revised: readonly string[] =
      SAMPLE_EXAMS.find(({ title }) => title === exam.title)?.revised ?? [];
    for (const unit of exam.units) {
      if (revised.includes(unit.name)) await exams.setRevised(exam.id, unit.unitId, true);
    }
  }

  const slots = createSlotRepository(db, past);
  for (const dayOfWeek of [1, 2, 3, 4, 5]) {
    await slots.create({
      type: 'school',
      subjectId: null,
      title: '',
      dayOfWeek,
      startTime: '07:30',
      endTime: '13:30',
      location: '',
    });
  }
  for (const { subject, day: dayOfWeek, start, end } of SAMPLE_TUITION) {
    await slots.create({
      type: 'tuition',
      subjectId: idOf(subject),
      title: '',
      dayOfWeek,
      startTime: start,
      endTime: end,
      location: '',
    });
  }

  for (const { subject, year, part, marks, total, daysAgo } of SAMPLE_PAPERS) {
    await createPaperRepository(db, past).create({
      subjectId: idOf(subject),
      year,
      type: 'past',
      part,
      marks,
      totalMarks: total,
      doneAt: day(-daysAgo, 0),
    });
  }

  for (const { subject, daysAgo, minutes } of SAMPLE_SESSIONS) {
    // Just after midnight, so today's session is never in the future.
    const id = defaultStamp.newId();
    const sessions = createSessionRepository(db, { newId: () => id, now: () => day(-daysAgo, 0) });
    await sessions.start(
      { subjectId: idOf(subject), taskId: null, unitId: null, examId: null },
      minutes
    );
    await sessions.end(id, day(-daysAgo, 0, minutes));
  }
}
