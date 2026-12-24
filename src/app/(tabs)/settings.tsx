import React from 'react';
import { Pressable, View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsScreen() {
  const { colors, isDark, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.md, paddingBottom: spacing.xl }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}>
            Settings
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Preferences & application info
          </Text>
        </View>

        {/* Subjects */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/subjects')}
          style={({ pressed }) => [
            styles.card,
            styles.settingRow,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
              marginBottom: spacing.md,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[styles.cardHeader, { color: colors.text, fontSize: typography.base }]}>
            📚 Subjects & Units
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>

        {/* Theme Status Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
              marginBottom: spacing.md,
            },
          ]}
        >
          <Text style={[styles.cardHeader, { color: colors.text, fontSize: typography.base }]}>
            🎨 Appearance
          </Text>
          <View style={[styles.settingRow, { marginTop: spacing.sm }]}>
            <Text style={[styles.settingLabel, { color: colors.textSecondary, fontSize: typography.sm }]}>
              Theme Mode
            </Text>
            <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.badgeText, { color: colors.primary, fontSize: typography.xs }]}>
                {isDark ? 'Dark Theme Active' : 'Light Theme Active'}
              </Text>
            </View>
          </View>
          <Text style={[styles.caption, { color: colors.textSecondary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            The app automatically responds to your device&apos;s system theme.
          </Text>
        </View>

        {/* Offline Storage Status */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
              marginBottom: spacing.md,
            },
          ]}
        >
          <Text style={[styles.cardHeader, { color: colors.text, fontSize: typography.base }]}>
            💾 Local Database
          </Text>
          <View style={[styles.settingRow, { marginTop: spacing.sm }]}>
            <Text style={[styles.settingLabel, { color: colors.textSecondary, fontSize: typography.sm }]}>
              Storage Engine
            </Text>
            <View style={[styles.badge, { backgroundColor: colors.successLight }]}>
              <Text style={[styles.badgeText, { color: colors.successText, fontSize: typography.xs }]}>
                SQLite (Offline-First)
              </Text>
            </View>
          </View>
          <Text style={[styles.caption, { color: colors.textSecondary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            All your data is stored locally on this phone. No internet required.
          </Text>
        </View>

        {/* About App */}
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
          <Text style={[styles.cardHeader, { color: colors.text, fontSize: typography.base }]}>
            📱 About Study Planner
          </Text>
          <Text style={[styles.versionText, { color: colors.textSecondary, fontSize: typography.sm, marginTop: spacing.xs }]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            Designed for A/L students to track subjects, tasks, exams, and weekly timetables.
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
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontWeight: '700',
  },
  caption: {
    lineHeight: 16,
  },
  versionText: {
    fontWeight: '600',
  },
  aboutText: {
    lineHeight: 16,
  },
});

