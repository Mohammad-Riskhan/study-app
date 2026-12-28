import { router, useLocalSearchParams } from 'expo-router';

import { Attendance } from '@/components/timetable/attendance';
import { SlotForm } from '@/components/timetable/slot-form';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useNow } from '@/hooks/use-now';
import { useSaveSlot } from '@/hooks/use-save-slot';
import { useSlots } from '@/hooks/use-slots';
import { useSubjects } from '@/hooks/use-subjects';
import { lastClassDay } from '@/services/attendance';

export default function EditSlotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const now = useNow();
  const { slots, missed, remove, markMissed, markAttended, ...slotsQuery } = useSlots();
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

  const day = lastClassDay(slot, now);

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
        <>
          {day && (
            <Attendance
              day={day}
              hasSubject={slot.subjectId !== null}
              isMissed={missed.some((item) => item.slotId === id && item.day === day)}
              onAttended={() => void markAttended(slot, day)}
              onMissed={() => void markMissed(slot, day)}
            />
          )}
          <Button
            label="Delete"
            variant="danger"
            onPress={async () => {
              if (await remove(slot)) router.back();
            }}
          />
        </>
      }
    />
  );
}
