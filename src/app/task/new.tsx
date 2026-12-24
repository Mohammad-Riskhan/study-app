import { router } from 'expo-router';
import { useState } from 'react';

import { TaskForm } from '@/components/tasks/task-form';
import { LoadState } from '@/components/ui/load-state';
import { useSaveTask } from '@/hooks/use-save-task';
import { useSubjects } from '@/hooks/use-subjects';
import { defaultDueDate } from '@/utils/date';

export default function NewTaskScreen() {
  const { subjects, error, isLoading, reload } = useSubjects();
  const save = useSaveTask();
  const [initial] = useState(() => ({
    title: '',
    subjectId: null,
    notes: '',
    dueDate: defaultDueDate(new Date()).toISOString(),
    priority: 'medium' as const,
    estimateMinutes: 30,
  }));

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  return (
    <TaskForm
      initial={initial}
      subjects={subjects}
      submitLabel="Add task"
      onNewSubject={() => router.push('/subjects/new')}
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
