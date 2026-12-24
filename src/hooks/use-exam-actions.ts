import { useSQLiteContext } from 'expo-sqlite';

import { createExamRepository } from '@/repositories/exam.repository';
import type { ExamUnit } from '@/types';

import { snoozeEnd, snoozeMessage } from './snooze';
import type { RunWrite } from './use-focused-query';
import { useUndo } from './use-undo';

/** Exam unit changes that can be undone. `run` comes from the screen's query. */
export function useExamActions(run: RunWrite) {
  const repository = createExamRepository(useSQLiteContext());
  const offerUndo = useUndo();

  return {
    async toggleRevised(examId: string, unit: ExamUnit) {
      const isRevised = !unit.isRevised;
      if (await run(() => repository.setRevised(examId, unit.unitId, isRevised))) {
        offerUndo({
          message: isRevised ? `Revised "${unit.name}"` : `"${unit.name}" is not revised`,
          undo: () => repository.setRevised(examId, unit.unitId, !isRevised),
        });
      }
    },

    /** "Not now": hides the unit from the Now card for a while. */
    async snoozeUnit(examId: string, unit: ExamUnit) {
      if (await run(() => repository.snoozeUnit(examId, unit.unitId, snoozeEnd()))) {
        offerUndo({
          message: snoozeMessage,
          undo: () => repository.snoozeUnit(examId, unit.unitId, unit.snoozedUntil),
        });
      }
    },
  };
}
