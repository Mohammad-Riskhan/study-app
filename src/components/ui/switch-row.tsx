import { StyleSheet, Switch, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface SwitchRowProps {
  label: string;
  detail: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

export function SwitchRow({ label, detail, isOn, onChange }: SwitchRowProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={[styles.row, { gap: spacing.md }]}>
      <View style={styles.text}>
        <Text style={[styles.label, { color: colors.text, fontSize: typography.base }]}>
          {label}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>{detail}</Text>
      </View>
      <Switch
        accessibilityHint={detail}
        accessibilityLabel={label}
        onValueChange={onChange}
        trackColor={{ true: colors.primary }}
        value={isOn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  text: {
    flex: 1,
  },
  label: {
    fontWeight: '500',
  },
});
