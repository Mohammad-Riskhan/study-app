import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface LinkRowProps {
  label: string;
  detail?: string;
  onPress: () => void;
}

/** A row that opens another screen. */
export function LinkRow({ label, detail, onPress }: LinkRowProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          gap: spacing.sm,
          opacity: pressed ? 0.8 : 1,
          padding: spacing.md,
        },
      ]}
    >
      <View style={styles.content}>
        <Text style={[styles.label, { color: colors.text, fontSize: typography.base }]}>
          {label}
        </Text>
        {detail && (
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>{detail}</Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 48,
  },
  content: {
    flex: 1,
  },
  label: {
    fontWeight: '700',
  },
});
