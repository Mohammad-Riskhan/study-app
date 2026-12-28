import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { SessionTimer } from '@/components/focus/session-timer';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { Field } from '@/components/ui/form';
import { LoadState } from '@/components/ui/load-state';
import { SESSION_MINUTES } from '@/constants/focus';
import { useFocusSession } from '@/hooks/use-focus-session';
import { useTheme } from '@/hooks/use-theme';
import { suggestLength } from '@/services/focus';
import type { SessionOutcome, SessionWithNames } from '@/types';

const LENGTHS = SESSION_MINUTES.map((minutes) => ({ value: minutes, label: `${minutes} min` }));

type FocusParams = { subjectId?: string; taskId?: string; unitId?: string; examId?: string };

/** There is nothing to go back to when a notification opened this screen. */
function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Shows the running session. Without one, it offers to start one for the item in the route. */
export default function FocusScreen() {
  const target = useLocalSearchParams<FocusParams>();
  const { colors, spacing, typography } = useTheme();
  const { running, item, error, isLoading, reload, start, finish } = useFocusSession(target);
  const [chosenMinutes, setChosenMinutes] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const shown = running ?? item;
  if (isLoading || (error && !shown)) return <LoadState error={error} onRetry={reload} />;
  if (!shown) return <LoadState error="There is no focus session running." />;

  const minutes = chosenMinutes ?? suggestLength(item?.estimateMinutes ?? 0);
  // Ignores a second tap while the first is being saved.
  const once = async (action: () => Promise<unknown>) => {
    if (isBusy) return;
    setIsBusy(true);
    await action();
    setIsBusy(false);
  };
  const answer = (session: SessionWithNames, outcome: SessionOutcome) =>
    once(async () => {
      if ((await finish(session, outcome)) && outcome !== 'more') close();
    });

  return (
    <ScrollView
      contentContainerStyle={{ gap: spacing.xl, padding: spacing.lg }}
      style={{ backgroundColor: colors.background }}
    >
      {error && (
        <Text accessibilityRole="alert" style={{ color: colors.overdue, fontSize: typography.sm }}>
          {error}
        </Text>
      )}
      <View style={{ gap: spacing.xs }}>
        <Text
          accessibilityRole="header"
          style={[styles.centred, styles.title, { color: colors.text, fontSize: typography.xl }]}
        >
          {shown.title}
        </Text>
        {shown.subjectName !== shown.title && (
          <Text
            style={[styles.centred, { color: colors.textSecondary, fontSize: typography.base }]}
          >
            {shown.subjectName}
          </Text>
        )}
      </View>

      {running ? (
        <SessionTimer
          key={running.id}
          session={running}
          onDone={() => void answer(running, 'done')}
          onMore={() => void answer(running, 'more')}
          onNotYet={() => void answer(running, 'not_yet')}
        />
      ) : (
        <>
          <Field label="How long?">
            <ChoiceChips
              label="Session length"
              options={LENGTHS}
              selected={minutes}
              onSelect={setChosenMinutes}
            />
          </Field>
          <Button
            disabled={isBusy}
            label={`Start ${minutes} minutes`}
            onPress={() => void once(() => start(minutes))}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centred: {
    textAlign: 'center',
  },
  title: {
    fontWeight: '800',
  },
});
