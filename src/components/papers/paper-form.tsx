import { type ReactNode, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SubjectField } from '@/components/subjects/subject-field';
import { CheckRow } from '@/components/ui/check-row';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { DateField } from '@/components/ui/date-time-field';
import { Field, Form, TextField } from '@/components/ui/form';
import { PAPER_PARTS, PAPER_TYPES } from '@/constants/papers';
import { useTheme } from '@/hooks/use-theme';
import { checkPaper } from '@/services/papers';
import type { PaperInput, Subject, Unit } from '@/types';

interface PaperFormProps {
  initial: Omit<PaperInput, 'subjectId' | 'marks'> & {
    subjectId: string | null;
    marks: number | null;
  };
  subjects: Subject[];
  /** Offers these units to mark as weak. Leave out when editing. */
  units?: Unit[];
  submitLabel: string;
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: PaperInput, weakUnitIds: string[]) => Promise<string | null>;
  footer?: ReactNode;
}

export function PaperForm({
  initial,
  subjects,
  units = [],
  submitLabel,
  onSubmit,
  footer,
}: PaperFormProps) {
  const { colors, spacing, typography } = useTheme();
  const [chosenSubjectId, setChosenSubjectId] = useState(initial.subjectId);
  const [year, setYear] = useState(String(initial.year));
  const [type, setType] = useState(initial.type);
  const [part, setPart] = useState(initial.part);
  const [marks, setMarks] = useState(initial.marks === null ? '' : String(initial.marks));
  const [totalMarks, setTotalMarks] = useState(String(initial.totalMarks));
  const [doneAt, setDoneAt] = useState(() => new Date(initial.doneAt));
  const [chosenUnitIds, setChosenUnitIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // With a single subject there is nothing to choose.
  const subjectId = chosenSubjectId ?? (subjects.length === 1 ? subjects[0].id : null);
  const subjectUnits = units.filter((unit) => unit.subjectId === subjectId);
  // Units chosen before changing the subject do not count.
  const weakUnitIds = subjectUnits.map(({ id }) => id).filter((id) => chosenUnitIds.includes(id));

  const save = async () => {
    if (!subjectId) return setError('Choose a subject.');
    const checked = checkPaper({ year, marks, totalMarks }, new Date());
    if (checked.error !== null) return setError(checked.error);
    if (doneAt > new Date()) return setError('The date cannot be in the future.');
    setIsSaving(true);
    setError(
      await onSubmit(
        {
          subjectId,
          type,
          part,
          year: checked.year,
          marks: checked.marks,
          totalMarks: checked.totalMarks,
          doneAt: doneAt.toISOString(),
        },
        weakUnitIds
      )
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
      <SubjectField subjects={subjects} selected={subjectId} onSelect={setChosenSubjectId} />
      <Field label="Type">
        <ChoiceChips label="Paper type" options={PAPER_TYPES} selected={type} onSelect={setType} />
      </Field>
      <Field label="Part">
        <ChoiceChips label="Paper part" options={PAPER_PARTS} selected={part} onSelect={setPart} />
      </Field>
      <Field label="Year of the paper">
        <TextField
          accessibilityLabel="Year of the paper"
          keyboardType="number-pad"
          maxLength={4}
          onChangeText={setYear}
          value={year}
        />
      </Field>
      <Field label="Marks">
        <View style={[styles.marks, { gap: spacing.sm }]}>
          <TextField
            accessibilityLabel="Your marks"
            keyboardType="decimal-pad"
            maxLength={6}
            onChangeText={setMarks}
            style={styles.number}
            value={marks}
          />
          <Text style={{ color: colors.textSecondary, fontSize: typography.base }}>out of</Text>
          <TextField
            accessibilityLabel="Total marks"
            keyboardType="decimal-pad"
            maxLength={6}
            onChangeText={setTotalMarks}
            style={styles.number}
            value={totalMarks}
          />
        </View>
      </Field>
      <Field label="Done on">
        <DateField label="Done on" value={doneAt} onChange={setDoneAt} />
      </Field>
      {subjectUnits.length > 0 && (
        <Field label="Which units went badly? (optional)">
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
            They will be marked weak, so you revise them first.
          </Text>
          {subjectUnits.map((unit) => (
            <CheckRow
              key={unit.id}
              detail={unit.confidence === 'weak' ? 'Already weak' : undefined}
              isChecked={weakUnitIds.includes(unit.id)}
              label={unit.name}
              onToggle={() =>
                setChosenUnitIds((ids) =>
                  ids.includes(unit.id) ? ids.filter((id) => id !== unit.id) : [...ids, unit.id]
                )
              }
            />
          ))}
        </Field>
      )}
    </Form>
  );
}

const styles = StyleSheet.create({
  marks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  number: {
    flex: 1,
  },
});
