import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { EXTRA_MINUTES } from '@/constants/focus';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { formatCountdown, plannedEnd, secondsLeft } from '@/services/focus';
import type { SessionWithNames } from '@/types';
import { formatTime } from '@/utils/date';

interface SessionTimerProps {
  session: SessionWithNames;
  onDone: () => void;
  onNotYet: () => void;
  onMore: () => void;
}

export function SessionTimer({ session, onDone, onNotYet, onMore }: SessionTimerProps) {
  const { colors, spacing, typography } = useTheme();
  const now = useNow(1000);
  const [isStopping, setIsStopping] = useState(false);
  const left = secondsLeft(session, now);
  const isOver = left === 0;

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={[styles.time, { gap: spacing.xs }]}>
        <Text
          accessibilityLabel={isOver ? 'Time’s up' : `${Math.ceil(left / 60)} minutes left`}
          accessibilityRole="timer"
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.5}
          numberOfLines={1}
          style={[styles.countdown, { color: colors.text }]}
        >
          {formatCountdown(left)}
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: colors.textSecondary, fontSize: typography.base }}
        >
          {isOver ? 'Time’s up' : `Ends at ${formatTime(plannedEnd(session))}`}
        </Text>
      </View>

      {isOver || isStopping ? (
        <View style={{ gap: spacing.sm }}>
          <Text
            accessibilityRole="header"
            style={[styles.question, { color: colors.text, fontSize: typography.lg }]}
          >
            Finished it?
          </Text>
          <Button label="Yes" onPress={onDone} />
          <Button label="Not yet" variant="secondary" onPress={onNotYet} />
          {isOver ? (
            <Button label={`Add ${EXTRA_MINUTES} minutes`} variant="secondary" onPress={onMore} />
          ) : (
            <Button label="Keep going" variant="secondary" onPress={() => setIsStopping(false)} />
          )}
        </View>
      ) : (
        <Button label="Stop" variant="secondary" onPress={() => setIsStopping(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  time: {
    alignItems: 'center',
  },
  countdown: {
    fontSize: 64,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
  },
  question: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
