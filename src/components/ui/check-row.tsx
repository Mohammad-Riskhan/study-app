import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface CheckRowProps {
  label: string;
  /** Short text after the label, for example "Weak". */
  detail?: string;
  isChecked: boolean;
  onToggle: () => void;
}

export function CheckRow({ label, detail, isChecked, onToggle }: CheckRowProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Pressable
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      onPress={onToggle}
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
        },
      ]}
    >
      <Ionicons
        name={isChecked ? 'checkmark-circle' : 'ellipse-outline'}
        size={24}
        color={isChecked ? colors.success : colors.textSecondary}
      />
      <Text style={[styles.label, { color: colors.text, fontSize: typography.base }]}>{label}</Text>
      {detail && (
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>{detail}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 48,
    paddingVertical: 10,
  },
  label: {
    flex: 1,
    fontWeight: '500',
  },
});
