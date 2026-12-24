import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { SUBJECT_COLORS } from '@/constants/subject-colors';
import { useTheme } from '@/hooks/use-theme';
import type { SubjectInput } from '@/types';

interface SubjectFormProps {
  initial?: SubjectInput;
  submitLabel: string;
  /** Resolves to an error message to show, or null once saved. */
  onSubmit: (input: SubjectInput) => Promise<string | null>;
}

export function SubjectForm({ initial, submitLabel, onSubmit }: SubjectFormProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState<string>(initial?.color ?? SUBJECT_COLORS[0].hex);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a subject name.');
      return;
    }
    setIsSaving(true);
    const message = await onSubmit({ name: trimmed, color });
    setError(message);
    setIsSaving(false);
  };

  const label = [styles.label, { color: colors.text, fontSize: typography.sm }];

  return (
    <ScrollView
      contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
    >
      <Text style={label}>Name</Text>
      <TextInput
        accessibilityLabel="Subject name"
        autoCapitalize="words"
        autoFocus={!initial}
        maxLength={60}
        onChangeText={(text) => {
          setName(text);
          setError(null);
        }}
        onSubmitEditing={save}
        placeholder="e.g. Combined Maths"
        placeholderTextColor={colors.textSecondary}
        returnKeyType="done"
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.overdue : colors.border,
            borderRadius: radius.md,
            color: colors.text,
            fontSize: typography.base,
            paddingHorizontal: spacing.md,
          },
        ]}
        value={name}
      />
      {error && (
        <Text accessibilityRole="alert" style={{ color: colors.overdue, fontSize: typography.sm }}>
          {error}
        </Text>
      )}

      <Text style={[label, { marginTop: spacing.md }]}>Colour</Text>
      <View accessibilityRole="radiogroup" style={styles.palette}>
        {SUBJECT_COLORS.map((option) => {
          const isSelected = option.hex === color;
          return (
            <Pressable
              key={option.hex}
              accessibilityLabel={option.name}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => setColor(option.hex)}
              style={[
                styles.swatch,
                {
                  backgroundColor: option.hex,
                  borderColor: isSelected ? colors.text : 'transparent',
                  borderRadius: radius.full,
                },
              ]}
            >
              {isSelected && <Ionicons name="checkmark" size={22} color="#0F172A" />}
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Button disabled={isSaving} label={isSaving ? 'Saving…' : submitLabel} onPress={save} />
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
  palette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swatch: {
    width: 44,
    height: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
