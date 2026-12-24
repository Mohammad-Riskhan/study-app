import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import type { NextAction } from '@/services/next-action';
import type { TaskWithSubject } from '@/types';

interface NowCardProps {
  action: NextAction<TaskWithSubject>;
  onOpen: () => void;
  onDone: () => void;
  onNotNow: () => void;
}

export function NowCard({ action, onOpen, onDone, onNotNow }: NowCardProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const { task, reason } = action;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.primary,
          borderRadius: radius.lg,
          gap: spacing.sm,
          padding: spacing.lg,
        },
      ]}
    >
      <Text
        accessibilityRole="header"
        style={[styles.question, { color: colors.primary, fontSize: typography.sm }]}
      >
        What should I do now?
      </Text>
      <Text style={[styles.title, { color: colors.text, fontSize: typography.xl }]}>
        {task.title}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
        {task.subjectName} · about {task.estimateMinutes} min
      </Text>
      <Text style={[styles.reason, { color: colors.text, fontSize: typography.base }]}>
        {reason}
      </Text>
      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        <Button label="Done" onPress={onDone} />
        <View style={[styles.row, { gap: spacing.sm }]}>
          <View style={styles.half}>
            <Button label="Not now" variant="secondary" onPress={onNotNow} />
          </View>
          <View style={styles.half}>
            <Button label="Open" variant="secondary" onPress={onOpen} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
  },
  question: {
    fontWeight: '700',
  },
  title: {
    fontWeight: '800',
  },
  reason: {
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
  },
  half: {
    flex: 1,
  },
});
