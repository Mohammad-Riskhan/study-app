import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/** A titled box that groups related content. */
export function Card({ title, children }: PropsWithChildren<{ title: string }>) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          gap: spacing.sm,
          padding: spacing.md,
        },
      ]}
    >
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text, fontSize: typography.base }]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  title: {
    fontWeight: '700',
  },
});
