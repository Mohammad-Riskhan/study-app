import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface ChoiceChipsProps<T> {
  /** Read out by screen readers to describe the group. */
  label: string;
  options: readonly { value: T; label: string; color?: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
}

/** A row of options where one can be chosen. A colour adds a dot. */
export function ChoiceChips<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
}: ChoiceChipsProps<T>) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="radiogroup"
      style={[styles.group, { gap: spacing.sm }]}
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onSelect(option.value)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? colors.primary : colors.card,
                borderColor: isSelected ? colors.primary : colors.border,
                borderRadius: radius.full,
                gap: spacing.sm,
                paddingHorizontal: spacing.md,
              },
            ]}
          >
            {option.color && (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: option.color, borderColor: colors.card },
                ]}
              />
            )}
            <Text
              style={[
                styles.label,
                {
                  color: isSelected ? colors.onPrimary : colors.textSecondary,
                  fontSize: typography.sm,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 44,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
  },
  label: {
    fontWeight: '600',
  },
});
