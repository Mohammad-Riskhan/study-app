import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { DateTimeField } from '@/components/ui/date-time-field';
import { useTheme } from '@/hooks/use-theme';
import type { Priority, Subject, TaskInput } from '@/types';

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const ESTIMATES = [15, 30, 45, 60, 90, 120].map((minutes) => ({
  value: minutes,
  label: `${minutes} min`,
}));

interface TaskFormProps {
  initial: Omit<TaskInput, 'subjectId'> & { subjectId: string | null };
  subjects: Subject[];
  submitLabel: string;
  onNewSubject: () => void;
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: TaskInput) => Promise<string | null>;
  /** Extra actions below the save button. */
  footer?: ReactNode;
}

export function TaskForm({
  initial,
  subjects,
  submitLabel,
  onNewSubject,
  onSubmit,
  footer,
}: TaskFormProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [title, setTitle] = useState(initial.title);
  const [chosenSubjectId, setChosenSubjectId] = useState(initial.subjectId);
  const [dueDate, setDueDate] = useState(() => new Date(initial.dueDate));
  const [priority, setPriority] = useState(initial.priority);
  const [estimateMinutes, setEstimateMinutes] = useState(initial.estimateMinutes);
  const [notes, setNotes] = useState(initial.notes);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // With a single subject there is nothing to choose.
  const subjectId = chosenSubjectId ?? (subjects.length === 1 ? subjects[0].id : null);

  const save = async () => {
    const trimmed = title.trim();
    if (!trimmed) return setError('Enter a title.');
    if (!subjectId) return setError('Choose a subject.');
    setIsSaving(true);
    setError(
      await onSubmit({
        title: trimmed,
        subjectId,
        dueDate: dueDate.toISOString(),
        priority,
        estimateMinutes,
        notes: notes.trim(),
      })
    );
    setIsSaving(false);
  };

  const label = [styles.label, { color: colors.text, fontSize: typography.sm }];
  const input = [
    styles.input,
    {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: radius.md,
      color: colors.text,
      fontSize: typography.base,
      paddingHorizontal: spacing.md,
    },
  ];

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{
        gap: spacing.lg,
        padding: spacing.md,
        paddingBottom: spacing.xxl,
      }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
    >
      <View style={{ gap: spacing.sm }}>
        <Text style={label}>Title</Text>
        <TextInput
          accessibilityLabel="Task title"
          autoFocus={!initial.title}
          maxLength={120}
          onChangeText={setTitle}
          placeholder="e.g. Finish mechanics tute"
          placeholderTextColor={colors.textSecondary}
          style={input}
          value={title}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={label}>Subject</Text>
        {subjects.length > 0 && (
          <ChoiceChips
            label="Subject"
            options={subjects.map(({ id, name, color }) => ({ value: id, label: name, color }))}
            selected={subjectId}
            onSelect={setChosenSubjectId}
          />
        )}
        <Button label="New subject" variant="secondary" onPress={onNewSubject} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={label}>Due</Text>
        <DateTimeField value={dueDate} onChange={setDueDate} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={label}>Priority</Text>
        <ChoiceChips
          label="Priority"
          options={PRIORITIES}
          selected={priority}
          onSelect={setPriority}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={label}>How long will it take?</Text>
        <ChoiceChips
          label="Estimated time"
          options={ESTIMATES}
          selected={estimateMinutes}
          onSelect={setEstimateMinutes}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={label}>Notes (optional)</Text>
        <TextInput
          accessibilityLabel="Notes"
          multiline
          onChangeText={setNotes}
          style={[input, styles.notes]}
          value={notes}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        {error && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.overdue, fontSize: typography.sm }}
          >
            {error}
          </Text>
        )}
        <Button disabled={isSaving} label={isSaving ? 'Saving…' : submitLabel} onPress={save} />
        {footer}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    minHeight: 48,
    paddingVertical: 12,
  },
  notes: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
});
