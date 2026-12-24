import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { SubjectSummary } from '@/types';

interface SubjectCardProps {
  subject: SubjectSummary;
  onPress: () => void;
}

export function SubjectCard({ subject, onPress }: SubjectCardProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: subject.color }]} />
      <View style={[styles.content, { padding: spacing.md }]}>
        <Text style={[styles.name, { color: colors.text, fontSize: typography.base }]}>
          {subject.name}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
          {describeUnits(subject)}
        </Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.textSecondary}
        style={{ marginRight: spacing.md }}
      />
    </Pressable>
  );
}

function describeUnits({ unitCount, weakUnitCount }: SubjectSummary): string {
  if (unitCount === 0) return 'No units yet';
  const units = unitCount === 1 ? '1 unit' : `${unitCount} units`;
  return weakUnitCount > 0 ? `${units} · ${weakUnitCount} weak` : units;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  stripe: {
    width: 6,
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontWeight: '600',
  },
});
