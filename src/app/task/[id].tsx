import { router, useLocalSearchParams } from 'expo-router';

import { TaskForm } from '@/components/tasks/task-form';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useSaveTask } from '@/hooks/use-save-task';
import { useSubjects } from '@/hooks/use-subjects';
import { useTask } from '@/hooks/use-task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subjects, ...subjectsQuery } = useSubjects();
  const { task, remove, ...taskQuery } = useTask(id);
  const save = useSaveTask(id);

  const error = taskQuery.error ?? subjectsQuery.error;
  if (taskQuery.isLoading || subjectsQuery.isLoading || error) {
    const retry = () => {
      void taskQuery.reload();
      void subjectsQuery.reload();
    };
    return <LoadState error={error} onRetry={retry} />;
  }
  if (!task) return <LoadState error="This task no longer exists." />;

  return (
    <TaskForm
      initial={task}
      subjects={subjects}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
      footer={
        <>
          {task.completedAt === null && (
            <Button
              label="Start focus session"
              variant="secondary"
              onPress={() =>
                router.replace({
                  pathname: '/focus',
                  params: { subjectId: task.subjectId, taskId: id },
                })
              }
            />
          )}
          <Button
            label="Delete task"
            variant="danger"
            onPress={async () => {
              if (await remove()) router.back();
            }}
          />
        </>
      }
    />
  );
}
