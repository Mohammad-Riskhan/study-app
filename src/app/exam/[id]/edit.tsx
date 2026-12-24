import { router, useLocalSearchParams } from 'expo-router';

import { ExamForm } from '@/components/exams/exam-form';
import { LoadState } from '@/components/ui/load-state';
import { useExam } from '@/hooks/use-exam';
import { useSaveExam } from '@/hooks/use-save-exam';
import { useSyllabus } from '@/hooks/use-syllabus';

export default function EditExamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { exam, ...examQuery } = useExam(id);
  const { subjects, units, ...syllabusQuery } = useSyllabus();
  const save = useSaveExam(id);

  const error = examQuery.error ?? syllabusQuery.error;
  if (examQuery.isLoading || syllabusQuery.isLoading || error) {
    const retry = () => {
      void examQuery.reload();
      void syllabusQuery.reload();
    };
    return <LoadState error={error} onRetry={retry} />;
  }
  if (!exam) return <LoadState error="This exam no longer exists." />;

  return (
    <ExamForm
      initial={{ ...exam, unitIds: exam.units.map((unit) => unit.unitId) }}
      subjects={subjects}
      units={units}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
