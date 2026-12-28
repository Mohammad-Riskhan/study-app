import { type PropsWithChildren, type ReactNode, useEffect } from 'react';
import {
  AccessibilityInfo,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { Button } from './button';

interface FormProps {
  error: string | null;
  isSaving: boolean;
  submitLabel: string;
  onSubmit: () => void;
  /** Extra actions below the save button. */
  footer?: ReactNode;
}

/** A scrolling form that ends with an error message and a save button. */
export function Form({
  children,
  error,
  isSaving,
  submitLabel,
  onSubmit,
  footer,
}: PropsWithChildren<FormProps>) {
  const { colors, spacing, typography } = useTheme();

  // Android reads out alerts by itself; iOS does not.
  useEffect(() => {
    if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ gap: spacing.lg, padding: spacing.md, paddingBottom: spacing.xxl }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
    >
      {children}
      <View style={{ gap: spacing.sm }}>
        {error && (
          <Text
            accessibilityLiveRegion="assertive"
            accessibilityRole="alert"
            style={{ color: colors.overdue, fontSize: typography.sm }}
          >
            {error}
          </Text>
        )}
        <Button
          disabled={isSaving}
          label={isSaving ? 'Saving…' : submitLabel}
          onPress={onSubmit}
        />
        {footer}
      </View>
    </ScrollView>
  );
}

export function Field({ label, children }: PropsWithChildren<{ label: string }>) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={[styles.label, { color: colors.text, fontSize: typography.sm }]}>{label}</Text>
      {children}
    </View>
  );
}

export function TextField({ style, ...props }: TextInputProps) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textSecondary}
      style={[
        styles.input,
        props.multiline && styles.multiline,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          color: colors.text,
          fontSize: typography.base,
          paddingHorizontal: spacing.md,
        },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    minHeight: 48,
    paddingVertical: 12,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
});
