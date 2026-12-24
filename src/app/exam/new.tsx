import { router } from 'expo-router';
import { useState } from 'react';

import { ExamForm } from '@/components/exams/exam-form';
import { LoadState } from '@/components/ui/load-state';
import { useSaveExam } from '@/hooks/use-save-exam';
import { useSyllabus } from '@/hooks/use-syllabus';
import { defaultExamDate } from '@/utils/date';

export default function NewExamScreen() {
  const { subjects, units, error, isLoading, reload } = useSyllabus();
  const save = useSaveExam();
  const [initial] = useState(() => ({
    title: '',
    subjectId: null,
    type: 'term_test' as const,
    examDate: defaultExamDate(new Date()).toISOString(),
    location: '',
    unitIds: null,
  }));

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  return (
    <ExamForm
      initial={initial}
      subjects={subjects}
      units={units}
      submitLabel="Add exam"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
