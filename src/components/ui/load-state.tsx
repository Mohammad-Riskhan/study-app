import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { Button } from './button';

interface LoadStateProps {
  /** Shows the message and a retry button instead of the spinner. */
  error?: string | null;
  onRetry?: () => void;
}

export function LoadState({ error, onRetry }: LoadStateProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, gap: spacing.md, padding: spacing.lg },
      ]}
    >
      {error ? (
        <>
          <Text style={[styles.message, { color: colors.text, fontSize: typography.base }]}>
            {error}
          </Text>
          {onRetry && <Button label="Try again" onPress={onRetry} />}
        </>
      ) : (
        <ActivityIndicator accessibilityLabel="Loading" color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
  },
});
