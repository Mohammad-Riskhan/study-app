import { type PropsWithChildren, useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { notifyDataChanged, notifyWritten } from '@/hooks/data-changed';
import { useTheme } from '@/hooks/use-theme';
import { UndoContext, type UndoOffer } from '@/hooks/use-undo';

const VISIBLE_MS = 6000;
/** Finding the button with a screen reader takes longer. */
const SCREEN_READER_VISIBLE_MS = 30_000;
/** Keeps the bar above the tab bar and the button at the bottom of a screen. */
const BOTTOM_OFFSET = 136;

/** Shows the latest undo offer above every screen in the app. */
export function UndoProvider({ children }: PropsWithChildren) {
  const { colors, radius, spacing, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const [offer, setOffer] = useState<UndoOffer | null>(null);

  useEffect(() => {
    if (!offer) return;
    let timer = setTimeout(() => setOffer(null), VISIBLE_MS);
    let isCurrent = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((isEnabled) => {
      if (!isEnabled || !isCurrent) return;
      clearTimeout(timer);
      timer = setTimeout(() => setOffer(null), SCREEN_READER_VISIBLE_MS);
      // iOS has no live regions, so the message is read out from here.
      if (Platform.OS === 'ios') {
        AccessibilityInfo.announceForAccessibility(`${offer.message}. Undo is available.`);
      }
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [offer]);

  const undo = async () => {
    if (!offer) return;
    setOffer(null);
    try {
      await offer.undo();
      notifyDataChanged();
      notifyWritten();
    } catch (error) {
      console.error(error);
      setOffer({ ...offer, message: 'Could not undo. Try again.' });
    }
  };

  return (
    <UndoContext value={setOffer}>
      {children}
      {offer && (
        <View
          pointerEvents="box-none"
          style={[styles.anchor, { bottom: insets.bottom + BOTTOM_OFFSET, padding: spacing.md }]}
        >
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.bar,
              { backgroundColor: colors.text, borderRadius: radius.md, paddingLeft: spacing.md },
            ]}
          >
            <Text
              numberOfLines={2}
              style={[styles.message, { color: colors.background, fontSize: typography.sm }]}
            >
              {offer.message}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={undo}
              style={[styles.button, { paddingHorizontal: spacing.md }]}
            >
              <Text
                style={[styles.buttonText, { color: colors.background, fontSize: typography.sm }]}
              >
                Undo
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </UndoContext>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  message: {
    flex: 1,
    paddingVertical: 12,
  },
  button: {
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonText: {
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
