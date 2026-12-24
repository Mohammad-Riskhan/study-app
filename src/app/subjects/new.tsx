import { router } from 'expo-router';

import { SubjectForm } from '@/components/subjects/subject-form';
import { useSaveSubject } from '@/hooks/use-save-subject';

export default function NewSubjectScreen() {
  const save = useSaveSubject();

  return (
    <SubjectForm
      submitLabel="Add subject"
      onSubmit={async (input) => {
        const error = await save(input);
        if (!error) router.back();
        return error;
      }}
    />
  );
}
