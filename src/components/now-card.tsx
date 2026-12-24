import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { UNIT_ESTIMATE_MINUTES } from '@/constants/next-action';
import { useTheme } from '@/hooks/use-theme';
import type { NextAction } from '@/services/next-action';
import { slotName } from '@/services/timetable';

interface NowCardProps {
  action: NextAction;
  onOpen: () => void;
  onDone: () => void;
  onNotNow: () => void;
}

export function NowCard({ action, onOpen, onDone, onNotNow }: NowCardProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const { title, detail } = describe(action);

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
      <Text style={[styles.title, { color: colors.text, fontSize: typography.xl }]}>{title}</Text>
      {detail !== '' && (
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>{detail}</Text>
      )}
      <Text style={[styles.reason, { color: colors.text, fontSize: typography.base }]}>
        {action.reason}
      </Text>
      {action.kind !== 'class' && (
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <Button label={action.kind === 'unit' ? 'Revised' : 'Done'} onPress={onDone} />
          <View style={[styles.row, { gap: spacing.sm }]}>
            <View style={styles.half}>
              <Button label="Not now" variant="secondary" onPress={onNotNow} />
            </View>
            <View style={styles.half}>
              <Button label="Open" variant="secondary" onPress={onOpen} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

function describe(action: NextAction): { title: string; detail: string } {
  switch (action.kind) {
    case 'class':
      return { title: slotName(action.slot), detail: action.slot.location };
    case 'task':
      return {
        title: action.task.title,
        detail: `${action.task.subjectName} · about ${action.task.estimateMinutes} min`,
      };
    case 'unit':
      return {
        title: `Revise ${action.unit.name}`,
        detail: `${action.exam.subjectName} · about ${UNIT_ESTIMATE_MINUTES} min`,
      };
  }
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
