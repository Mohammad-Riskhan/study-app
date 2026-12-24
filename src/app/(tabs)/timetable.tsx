import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function TimetableScreen() {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.md, paddingBottom: spacing.xl }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}>
            Weekly Timetable
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
            School, tuition & study slots grouped by day
          </Text>
        </View>

        {/* Day selector pill preview */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.daySelector, { marginBottom: spacing.md }]}>
          {DAYS.map((day, idx) => (
            <View
              key={day}
              style={[
                styles.dayPill,
                {
                  backgroundColor: idx === 1 ? colors.primary : colors.card,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs + 2,
                  marginRight: spacing.xs,
                },
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  {
                    color: idx === 1 ? colors.onPrimary : colors.textSecondary,
                    fontSize: typography.xs,
                  },
                ]}
              >
                {day}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Placeholder Slot Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
            },
          ]}
        >
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: colors.primary, fontSize: typography.xs }]}>
              09:00 AM – 11:00 AM
            </Text>
            <Text style={[styles.locationText, { color: colors.textSecondary, fontSize: typography.xs }]}>
              📍 Main Hall
            </Text>
          </View>
          <Text style={[styles.slotTitle, { color: colors.text, fontSize: typography.base, marginTop: spacing.xs }]}>
            Combined Maths Tuition
          </Text>
        </View>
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
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
  },
  daySelector: {
    flexDirection: 'row',
  },
  dayPill: {
    borderWidth: 1,
  },
  dayText: {
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontWeight: '700',
  },
  locationText: {
    fontWeight: '500',
  },
  slotTitle: {
    fontWeight: '600',
  },
});

