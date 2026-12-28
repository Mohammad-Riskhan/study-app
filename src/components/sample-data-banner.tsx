import { Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';

/** Says that the data is made up, and offers to clear it. */
export function SampleDataBanner({ onClear }: { onClear: () => void }) {
  const { colors, radius, spacing, typography } = useTheme();

  const confirm = () =>
    Alert.alert(
      'Clear the sample data?',
      'This deletes everything in the app, including anything you added yourself. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: onClear },
      ]
    );

  return (
    <View
      style={{
        backgroundColor: colors.warningLight,
        borderRadius: radius.md,
        gap: spacing.sm,
        padding: spacing.md,
      }}
    >
      <Text style={[styles.text, { color: colors.warningText, fontSize: typography.sm }]}>
        This is sample data from a made-up student.
      </Text>
      <Button label="Clear it and start my own" variant="secondary" onPress={confirm} />
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontWeight: '600',
  },
});
