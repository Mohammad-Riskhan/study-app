import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { secondsLeft } from '@/services/focus';
import type { SessionWithNames } from '@/types';

interface RunningSessionProps {
  session: SessionWithNames;
  now: Date;
  onPress: () => void;
}

/** Leads back to the session in progress. */
export function RunningSession({ session, now, onPress }: RunningSessionProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const minutes = Math.ceil(secondsLeft(session, now) / 60);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.primaryLight,
          borderRadius: radius.md,
          gap: spacing.sm,
          opacity: pressed ? 0.8 : 1,
          padding: spacing.md,
        },
      ]}
    >
      <Ionicons name="timer-outline" size={24} color={colors.primary} />
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.primary, fontSize: typography.base }]}>
          {session.title}
        </Text>
        <Text style={{ color: colors.primary, fontSize: typography.sm }}>
          {minutes > 0 ? `Focus session, ${minutes} min left` : 'Time’s up. How did it go?'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
  },
});
