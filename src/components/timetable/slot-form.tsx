import { type ReactNode, useState } from 'react';
import { Text } from 'react-native';

import { SubjectField } from '@/components/subjects/subject-field';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { TimeField } from '@/components/ui/date-time-field';
import { Field, Form, TextField } from '@/components/ui/form';
import { DAYS } from '@/constants/days';
import { useTheme } from '@/hooks/use-theme';
import { findOverlaps, slotName } from '@/services/timetable';
import type { SlotInput, SlotType, SlotWithSubject, Subject } from '@/types';

const TYPES: { value: SlotType; label: string }[] = [
  { value: 'school', label: 'School' },
  { value: 'tuition', label: 'Tuition' },
  { value: 'self_study', label: 'Self-study' },
];

interface SlotFormProps {
  /** The slot being edited, so it is not compared with itself. */
  id?: string;
  initial: SlotInput;
  slots: SlotWithSubject[];
  subjects: Subject[];
  submitLabel: string;
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: SlotInput) => Promise<string | null>;
  footer?: ReactNode;
}

export function SlotForm({
  id,
  initial,
  slots,
  subjects,
  submitLabel,
  onSubmit,
  footer,
}: SlotFormProps) {
  const { colors, typography } = useTheme();
  const [type, setType] = useState(initial.type);
  const [chosenSubjectId, setChosenSubjectId] = useState(initial.subjectId);
  const [title, setTitle] = useState(initial.title);
  const [dayOfWeek, setDayOfWeek] = useState(initial.dayOfWeek);
  const [startTime, setStartTime] = useState(initial.startTime);
  const [endTime, setEndTime] = useState(initial.endTime);
  const [location, setLocation] = useState(initial.location);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isSchool = type === 'school';
  const onlySubjectId = !isSchool && subjects.length === 1 ? subjects[0].id : null;
  const subjectId = chosenSubjectId ?? onlySubjectId;
  const overlaps = findOverlaps({ id, dayOfWeek, startTime, endTime }, slots);

  const save = async () => {
    if (!isSchool && !subjectId) return setError('Choose a subject.');
    if (endTime <= startTime) return setError('The end time must be after the start time.');
    setIsSaving(true);
    setError(
      await onSubmit({
        type,
        subjectId,
        title: title.trim(),
        dayOfWeek,
        startTime,
        endTime,
        location: location.trim(),
      })
    );
    setIsSaving(false);
  };

  return (
    <Form
      error={error}
      footer={footer}
      isSaving={isSaving}
      submitLabel={submitLabel}
      onSubmit={save}
    >
      <Field label="Type">
        <ChoiceChips label="Class type" options={TYPES} selected={type} onSelect={setType} />
      </Field>
      <SubjectField
        isOptional={isSchool}
        subjects={subjects}
        selected={subjectId}
        onSelect={setChosenSubjectId}
      />
      <Field label="Day">
        <ChoiceChips label="Day" options={DAYS} selected={dayOfWeek} onSelect={setDayOfWeek} />
      </Field>
      <Field label="Starts">
        <TimeField label="Start time" value={startTime} onChange={setStartTime} />
      </Field>
      <Field label="Ends">
        <TimeField label="End time" value={endTime} onChange={setEndTime} />
      </Field>
      {overlaps.length > 0 && (
        <Text style={{ color: colors.warningText, fontSize: typography.sm }}>
          Overlaps with {overlaps.map(slotName).join(' and ')}. You can still save it.
        </Text>
      )}
      <Field label="Name (optional)">
        <TextField
          accessibilityLabel="Class name"
          maxLength={60}
          onChangeText={setTitle}
          placeholder="e.g. Physics theory"
          value={title}
        />
      </Field>
      <Field label="Location (optional)">
        <TextField
          accessibilityLabel="Class location"
          maxLength={80}
          onChangeText={setLocation}
          value={location}
        />
      </Field>
    </Form>
  );
}
