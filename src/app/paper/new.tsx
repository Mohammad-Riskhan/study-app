import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { PaperForm } from '@/components/papers/paper-form';
import { LoadState } from '@/components/ui/load-state';
import { useSavePaper } from '@/hooks/use-save-paper';
import { useSyllabus } from '@/hooks/use-syllabus';

export default function NewPaperScreen() {
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects, units, error, isLoading, reload } = useSyllabus();
  const save = useSavePaper();
  const [initial] = useState(() => {
    const now = new Date();
    return {
      subjectId: subjectId ?? null,
      year: now.getFullYear() - 1,
      type: 'past' as const,
      part: 'mcq' as const,
      marks: null,
      totalMarks: 100,
      doneAt: now.toISOString(),
    };
  });

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  return (
    <PaperForm
      initial={initial}
      subjects={subjects}
      submitLabel="Log paper"
      units={units}
      onSubmit={async (input, weakUnitIds) => {
        const message = await save(input, weakUnitIds);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
