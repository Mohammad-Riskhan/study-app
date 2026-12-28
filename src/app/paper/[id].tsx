import { router, useLocalSearchParams } from 'expo-router';

import { PaperForm } from '@/components/papers/paper-form';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { usePaper } from '@/hooks/use-paper';
import { useSavePaper } from '@/hooks/use-save-paper';
import { useSubjects } from '@/hooks/use-subjects';

export default function EditPaperScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subjects, ...subjectsQuery } = useSubjects();
  const { paper, remove, ...paperQuery } = usePaper(id);
  const save = useSavePaper(id);

  const error = paperQuery.error ?? subjectsQuery.error;
  if (paperQuery.isLoading || subjectsQuery.isLoading || error) {
    const retry = () => {
      void paperQuery.reload();
      void subjectsQuery.reload();
    };
    return <LoadState error={error} onRetry={retry} />;
  }
  if (!paper) return <LoadState error="This paper no longer exists." />;

  return (
    <PaperForm
      initial={paper}
      subjects={subjects}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        const message = await save(input, []);
        if (!message) router.back();
        return message;
      }}
      footer={
        <Button
          label="Delete paper"
          variant="danger"
          onPress={async () => {
            if (await remove()) router.back();
          }}
        />
      }
    />
  );
}
