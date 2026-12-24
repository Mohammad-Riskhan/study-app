import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { Field } from '@/components/ui/form';
import type { Subject } from '@/types';

const NO_SUBJECT = 'none';

interface SubjectFieldProps {
  subjects: Subject[];
  selected: string | null;
  onSelect: (subjectId: string | null) => void;
  /** Adds a "No subject" choice. */
  isOptional?: boolean;
}

/** Chooses a subject, or opens the form for a new one. */
export function SubjectField({ subjects, selected, onSelect, isOptional }: SubjectFieldProps) {
  const options = [
    ...(isOptional ? [{ value: NO_SUBJECT, label: 'No subject' }] : []),
    ...subjects.map(({ id, name, color }) => ({ value: id, label: name, color })),
  ];

  return (
    <Field label="Subject">
      {options.length > 0 && (
        <ChoiceChips
          label="Subject"
          options={options}
          selected={selected ?? (isOptional ? NO_SUBJECT : null)}
          onSelect={(id) => onSelect(id === NO_SUBJECT ? null : id)}
        />
      )}
      <Button
        label="New subject"
        variant="secondary"
        onPress={() => router.push('/subjects/new')}
      />
    </Field>
  );
}
