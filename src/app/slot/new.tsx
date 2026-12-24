import { router, useLocalSearchParams } from 'expo-router';

import { SlotForm } from '@/components/timetable/slot-form';
import { LoadState } from '@/components/ui/load-state';
import { useSaveSlot } from '@/hooks/use-save-slot';
import { useSlots } from '@/hooks/use-slots';
import { useSubjects } from '@/hooks/use-subjects';

export default function NewSlotScreen() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const { slots, ...slotsQuery } = useSlots();
  const { subjects, ...subjectsQuery } = useSubjects();
  const save = useSaveSlot();

  const error = slotsQuery.error ?? subjectsQuery.error;
  if (slotsQuery.isLoading || subjectsQuery.isLoading || error) {
    const retry = () => {
      void slotsQuery.reload();
      void subjectsQuery.reload();
    };
    return <LoadState error={error} onRetry={retry} />;
  }

  return (
    <SlotForm
      initial={{
        type: 'tuition',
        subjectId: null,
        title: '',
        dayOfWeek: Number(day ?? 1),
        startTime: '16:00',
        endTime: '18:00',
        location: '',
      }}
      slots={slots}
      subjects={subjects}
      submitLabel="Add to timetable"
      onSubmit={async (input) => {
        const message = await save(input);
        if (!message) router.back();
        return message;
      }}
    />
  );
}
