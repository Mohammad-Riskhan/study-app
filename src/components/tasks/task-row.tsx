import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { TaskWithSubject } from '@/types';
import { formatDue, isOverdue } from '@/utils/date';

interface TaskRowProps {
  task: TaskWithSubject;
  now: Date;
  onPress: () => void;
  onToggle: () => void;
}

export function TaskRow({ task, now, onPress, onToggle }: TaskRowProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const isCompleted = task.completedAt !== null;
  const overdue = isOverdue(task, now);

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.md },
      ]}
    >
      <Pressable
        accessibilityLabel={task.title}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isCompleted }}
        onPress={onToggle}
        style={styles.checkbox}
      >
        <Ionicons
          name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
          size={26}
          color={isCompleted ? colors.success : colors.textSecondary}
        />
      </Pressable>
      <Pressable
        accessibilityHint="Opens the task"
        accessibilityRole="button"
        onPress={onPress}
        style={[styles.content, { paddingRight: spacing.md }]}
      >
        <Text
          style={[
            styles.title,
            {
              color: isCompleted ? colors.textSecondary : colors.text,
              fontSize: typography.base,
              textDecorationLine: isCompleted ? 'line-through' : 'none',
            },
          ]}
        >
          {task.title}
        </Text>
        <View style={styles.details}>
          <View style={[styles.dot, { backgroundColor: task.subjectColor }]} />
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
            {task.subjectName}
          </Text>
          {task.priority === 'high' && !isCompleted && (
            <Text style={[styles.high, { color: colors.warningText, fontSize: typography.sm }]}>
              High priority
            </Text>
          )}
        </View>
        {!isCompleted && (
          <Text
            style={{
              color: overdue ? colors.overdue : colors.textSecondary,
              fontSize: typography.sm,
              fontWeight: overdue ? '700' : '400',
            }}
          >
            {overdue ? 'Overdue · ' : ''}
            {formatDue(task.dueDate, now)}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  checkbox: {
    width: 52,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
    paddingVertical: 12,
  },
  title: {
    fontWeight: '600',
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  high: {
    fontWeight: '700',
  },
});
