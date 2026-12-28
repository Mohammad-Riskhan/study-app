import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { Unit, UnitConfidence } from '@/types';

const OPTIONS: { value: UnitConfidence; label: string }[] = [
  { value: 'weak', label: 'Weak' },
  { value: 'okay', label: 'Okay' },
  { value: 'strong', label: 'Strong' },
];

interface UnitRowProps {
  unit: Unit;
  onChangeConfidence: (confidence: UnitConfidence) => void;
  onRemove: () => void;
  onStudy: () => void;
}

export function UnitRow({ unit, onChangeConfidence, onRemove, onStudy }: UnitRowProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const selected = {
    weak: { backgroundColor: colors.warningLight, color: colors.warningText },
    okay: { backgroundColor: colors.primaryLight, color: colors.primary },
    strong: { backgroundColor: colors.successLight, color: colors.successText },
  };

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingBottom: spacing.sm,
          paddingLeft: spacing.md,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.text, fontSize: typography.base }]}>
          {unit.name}
        </Text>
        <Pressable
          accessibilityLabel={`Study ${unit.name}`}
          accessibilityRole="button"
          onPress={onStudy}
          style={styles.action}
        >
          <Ionicons name="timer-outline" size={22} color={colors.primary} />
        </Pressable>
        <Pressable
          accessibilityLabel={`Delete ${unit.name}`}
          accessibilityRole="button"
          onPress={onRemove}
          style={styles.action}
        >
          <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>
      <View
        accessibilityLabel={`Confidence in ${unit.name}`}
        accessibilityRole="radiogroup"
        style={[styles.options, { gap: spacing.sm }]}
      >
        {OPTIONS.map(({ value, label }) => {
          const isSelected = unit.confidence === value;
          return (
            <Pressable
              key={value}
              accessibilityLabel={`${label}, ${unit.name}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => onChangeConfidence(value)}
              style={[
                styles.option,
                {
                  backgroundColor: isSelected ? selected[value].backgroundColor : 'transparent',
                  borderColor: isSelected ? selected[value].color : colors.border,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.md,
                },
              ]}
            >
              <Text
                style={{
                  color: isSelected ? selected[value].color : colors.textSecondary,
                  fontSize: typography.sm,
                  fontWeight: isSelected ? '700' : '500',
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flex: 1,
    fontWeight: '600',
  },
  action: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  option: {
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
});
