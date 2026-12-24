import { type ReactNode, useState } from 'react';

import { SubjectField } from '@/components/subjects/subject-field';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { DateTimeField } from '@/components/ui/date-time-field';
import { Field, Form, TextField } from '@/components/ui/form';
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
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: TaskInput) => Promise<string | null>;
  footer?: ReactNode;
}

export function TaskForm({ initial, subjects, submitLabel, onSubmit, footer }: TaskFormProps) {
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
          accessibilityLabel="Task title"
          autoFocus={!initial.title}
          maxLength={120}
          onChangeText={setTitle}
          placeholder="e.g. Finish mechanics tute"
          value={title}
        />
      </Field>
      <SubjectField subjects={subjects} selected={subjectId} onSelect={setChosenSubjectId} />
      <Field label="Due">
        <DateTimeField label="Due" value={dueDate} onChange={setDueDate} />
      </Field>
      <Field label="Priority">
        <ChoiceChips
          label="Priority"
          options={PRIORITIES}
          selected={priority}
          onSelect={setPriority}
        />
      </Field>
      <Field label="How long will it take?">
        <ChoiceChips
          label="Estimated time"
          options={ESTIMATES}
          selected={estimateMinutes}
          onSelect={setEstimateMinutes}
        />
      </Field>
      <Field label="Notes (optional)">
        <TextField accessibilityLabel="Notes" multiline onChangeText={setNotes} value={notes} />
      </Field>
    </Form>
  );
}
