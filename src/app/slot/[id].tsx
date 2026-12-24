import { router, useLocalSearchParams } from 'expo-router';

import { SlotForm } from '@/components/timetable/slot-form';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useSaveSlot } from '@/hooks/use-save-slot';
import { useSlots } from '@/hooks/use-slots';
import { useSubjects } from '@/hooks/use-subjects';

export default function EditSlotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { slots, remove, ...slotsQuery } = useSlots();
  const { subjects, ...subjectsQuery } = useSubjects();
  const save = useSaveSlot(id);

  const error = slotsQuery.error ?? subjectsQuery.error;
  if (slotsQuery.isLoading || subjectsQuery.isLoading || error) {
    const retry = () => {
      void slotsQuery.reload();
      void subjectsQuery.reload();
    };
    return <LoadState error={error} onRetry={retry} />;
  }
  const slot = slots.find((candidate) => candidate.id === id);
  if (!slot) return <LoadState error="This class no longer exists." />;

  return (
    <SlotForm
      id={id}
      initial={slot}
      slots={slots}
      subjects={subjects}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
      footer={
        <Button
          label="Delete"
          variant="danger"
          onPress={async () => {
            if (await remove(slot)) router.back();
          }}
        />
      }
    />
  );
}
