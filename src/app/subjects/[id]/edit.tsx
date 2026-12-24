import { router, useLocalSearchParams } from 'expo-router';

import { SubjectForm } from '@/components/subjects/subject-form';
import { LoadState } from '@/components/ui/load-state';
import { useSaveSubject } from '@/hooks/use-save-subject';
import { useSubject } from '@/hooks/use-subject';

export default function EditSubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subject, error, isLoading, reload } = useSubject(id);
  const save = useSaveSubject(id);

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;
  if (!subject) return <LoadState error="This subject no longer exists." />;

  return (
    <SubjectForm
      initial={subject}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
