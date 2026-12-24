import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';
import { formatTodayDate } from '@/utils/date';
import { useToday } from '@/hooks/use-today';
import { EmptyState } from '@/components/empty-state';

export default function TodayScreen() {
  const { colors, spacing, typography } = useTheme();
  const todayFormatted = formatTodayDate(useToday());

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.container, { padding: spacing.md }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.dateText, { color: colors.textSecondary, fontSize: typography.sm }]}>
            {todayFormatted}
          </Text>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}>
            Today
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            What should I do now?
          </Text>
        </View>

        {/* Summary Line */}
        <View style={[styles.summaryRow, { borderBottomColor: colors.border, paddingBottom: spacing.sm }]}>
          <Text style={[styles.summaryText, { color: colors.textSecondary, fontSize: typography.sm }]}>
            No tasks yet
          </Text>
        </View>

        {/* Reusable Empty State */}
        <EmptyState
          icon="checkmark-circle-outline"
          title="All clear!"
          message="Your next task will show up here."
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
  },
  header: {
    marginBottom: 16,
    marginTop: 8,
  },
  dateText: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    fontWeight: '500',
  },
  summaryRow: {
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  summaryText: {
    fontWeight: '600',
  },
});
