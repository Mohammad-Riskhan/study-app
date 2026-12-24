import { type ReactNode, useState } from 'react';
import { Text } from 'react-native';

import { SubjectField } from '@/components/subjects/subject-field';
import { CheckRow } from '@/components/ui/check-row';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { DateTimeField } from '@/components/ui/date-time-field';
import { Field, Form, TextField } from '@/components/ui/form';
import { useTheme } from '@/hooks/use-theme';
import type { ExamInput, ExamType, Subject, Unit } from '@/types';

const TYPES: { value: ExamType; label: string }[] = [
  { value: 'term_test', label: 'Term test' },
  { value: 'final', label: 'Final A/L' },
];

interface ExamFormProps {
  /** `unitIds: null` selects every unit of the subject. */
  initial: Omit<ExamInput, 'subjectId' | 'unitIds'> & {
    subjectId: string | null;
    unitIds: string[] | null;
  };
  subjects: Subject[];
  units: Unit[];
  submitLabel: string;
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: ExamInput) => Promise<string | null>;
  footer?: ReactNode;
}

export function ExamForm({
  initial,
  subjects,
  units,
  submitLabel,
  onSubmit,
  footer,
}: ExamFormProps) {
  const { colors, typography } = useTheme();
  const [title, setTitle] = useState(initial.title);
  const [chosenSubjectId, setChosenSubjectId] = useState(initial.subjectId);
  const [type, setType] = useState(initial.type);
  const [examDate, setExamDate] = useState(() => new Date(initial.examDate));
  const [location, setLocation] = useState(initial.location);
  const [chosenUnitIds, setChosenUnitIds] = useState(initial.unitIds);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // With a single subject there is nothing to choose.
  const subjectId = chosenSubjectId ?? (subjects.length === 1 ? subjects[0].id : null);
  const subjectUnits = units.filter((unit) => unit.subjectId === subjectId);
  const unitIds = subjectUnits
    .map((unit) => unit.id)
    .filter((id) => chosenUnitIds === null || chosenUnitIds.includes(id));

  const selectSubject = (id: string | null) => {
    if (id !== subjectId) setChosenUnitIds(null);
    setChosenSubjectId(id);
  };

  const toggleUnit = (id: string) =>
    setChosenUnitIds(
      unitIds.includes(id) ? unitIds.filter((other) => other !== id) : [...unitIds, id]
    );

  const save = async () => {
    const trimmed = title.trim();
    if (!trimmed) return setError('Enter a title.');
    if (!subjectId) return setError('Choose a subject.');
    setIsSaving(true);
    setError(
      await onSubmit({
        title: trimmed,
        subjectId,
        type,
        examDate: examDate.toISOString(),
        location: location.trim(),
        unitIds,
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
      <Field label="Title">
        <TextField
          accessibilityLabel="Exam title"
          autoFocus={!initial.title}
          maxLength={80}
          onChangeText={setTitle}
          placeholder="e.g. Second term test"
          value={title}
        />
      </Field>
      <SubjectField subjects={subjects} selected={subjectId} onSelect={selectSubject} />
      <Field label="Type">
        <ChoiceChips label="Exam type" options={TYPES} selected={type} onSelect={setType} />
      </Field>
      <Field label="Date and time">
        <DateTimeField label="Exam" value={examDate} onChange={setExamDate} />
      </Field>
      <Field label="Location (optional)">
        <TextField
          accessibilityLabel="Exam location"
          maxLength={80}
          onChangeText={setLocation}
          value={location}
        />
      </Field>
      {subjectId && (
        <Field label="Units covered">
          {subjectUnits.length === 0 ? (
            <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
              This subject has no units yet. Add them in Settings, then edit this exam to track
              your revision.
            </Text>
          ) : (
            subjectUnits.map((unit) => (
              <CheckRow
                key={unit.id}
                label={unit.name}
                isChecked={unitIds.includes(unit.id)}
                onToggle={() => toggleUnit(unit.id)}
              />
            ))
          )}
        </Field>
      )}
    </Form>
  );
}
