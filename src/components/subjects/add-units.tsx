import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { parseUnitList } from '@/services/unit-list';

interface AddUnitsProps {
  existingNames: string[];
  /** Resolves to true once saved. */
  onAdd: (names: string[]) => Promise<boolean>;
}

export function AddUnits({ existingNames, onAdd }: AddUnitsProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [text, setText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const names = parseUnitList(text, existingNames);

  const add = async () => {
    setIsSaving(true);
    if (await onAdd(names)) setText('');
    setIsSaving(false);
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={[styles.label, { color: colors.text, fontSize: typography.sm }]}>
        Add units, one per line
      </Text>
      <TextInput
        accessibilityLabel="Units to add, one per line"
        multiline
        onChangeText={setText}
        placeholder={'Mechanics\nWaves\nThermal physics'}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: radius.md,
            color: colors.text,
            fontSize: typography.base,
            padding: spacing.md,
          },
        ]}
        value={text}
      />
      {text.trim() !== '' && names.length === 0 && (
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
          These units are already in the list.
        </Text>
      )}
      <Button
        disabled={isSaving || names.length === 0}
        label={names.length > 1 ? `Add ${names.length} units` : 'Add unit'}
        onPress={add}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    maxHeight: 180,
    minHeight: 88,
    textAlignVertical: 'top',
  },
});
