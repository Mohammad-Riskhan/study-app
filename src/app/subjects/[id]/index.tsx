import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddUnits } from '@/components/subjects/add-units';
import { UnitRow } from '@/components/subjects/unit-row';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useSubject } from '@/hooks/use-subject';
import { useTheme } from '@/hooks/use-theme';
import type { Unit } from '@/types';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing, typography } = useTheme();
  const {
    subject,
    units,
    contents,
    error,
    isLoading,
    reload,
    addUnits,
    setConfidence,
    removeUnit,
    removeSubject,
  } = useSubject(id);

  if (isLoading || (error && !subject)) return <LoadState error={error} onRetry={reload} />;
  if (!subject) return <LoadState error="This subject no longer exists." />;

  const confirmRemoveUnit = (unit: Unit) => {
    Alert.alert('Delete unit?', `"${unit.name}" will be removed from ${subject.name}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void removeUnit(unit.id) },
    ]);
  };

  const confirmRemoveSubject = () => {
    const parts = [
      plural(contents.units, 'unit'),
      plural(contents.tasks, 'task'),
      plural(contents.exams, 'exam'),
      plural(contents.slots, 'timetable slot'),
      plural(contents.sessions, 'study session'),
      plural(contents.papers, 'paper'),
    ].filter(Boolean);
    const message =
      parts.length > 0
        ? `This also deletes ${parts.join(', ')}. It cannot be undone.`
        : 'This cannot be undone.';
    Alert.alert(`Delete ${subject.name}?`, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (await removeSubject()) router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <Stack.Screen options={{ title: subject.name }} />
      <FlatList
        contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}
        data={units}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(unit) => unit.id}
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.sm }}>
            {error && (
              <Text
                accessibilityRole="alert"
                style={{ color: colors.overdue, fontSize: typography.sm }}
              >
                {error}
              </Text>
            )}
            <Button
              label={contents.papers > 0 ? `Papers done (${contents.papers})` : 'Papers done'}
              variant="secondary"
              onPress={() => router.push({ pathname: '/subjects/[id]/papers', params: { id } })}
            />
            <AddUnits existingNames={units.map((unit) => unit.name)} onAdd={addUnits} />
            <Text
              accessibilityRole="header"
              style={[styles.heading, { color: colors.text, fontSize: typography.lg }]}
            >
              Units
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
            No units yet. Paste your syllabus above to add them all at once.
          </Text>
        }
        ListFooterComponent={
          <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
            <Button
              label="Edit subject"
              variant="secondary"
              onPress={() => router.push({ pathname: '/subjects/[id]/edit', params: { id } })}
            />
            <Button label="Delete subject" variant="danger" onPress={confirmRemoveSubject} />
          </View>
        }
        renderItem={({ item }) => (
          <UnitRow
            unit={item}
            onChangeConfidence={(confidence) => void setConfidence(item.id, confidence)}
            onRemove={() => confirmRemoveUnit(item)}
            onStudy={() =>
              router.push({ pathname: '/focus', params: { subjectId: id, unitId: item.id } })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

function plural(count: number, noun: string): string {
  if (count === 0) return '';
  return count === 1 ? `1 ${noun}` : `${count} ${noun}s`;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heading: {
    fontWeight: '700',
  },
});
