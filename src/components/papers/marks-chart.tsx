import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { useTheme } from '@/hooks/use-theme';
import { type PaperChart, percentOf } from '@/services/papers';
import { formatDayAndMonth } from '@/utils/date';

const PLOT_HEIGHT = 112;
const MAX_BAR_WIDTH = 24;

/**
 * Percentage marks for one part, oldest to newest, on a fixed 0 to 100 scale.
 * Only the first and latest bars carry numbers; the list below has them all.
 */
export function MarksChart({ chart }: { chart: PaperChart }) {
  const { colors, radius, spacing, typography } = useTheme();
  const { label, papers } = chart;
  const percents = papers.map(percentOf);
  const caption = { color: colors.textSecondary, fontSize: typography.xs };
  const lastIndex = papers.length - 1;
  const dates = [papers[0], papers[lastIndex]].map((paper) =>
    formatDayAndMonth(new Date(paper.doneAt))
  );

  return (
    <Card title={label}>
      <View
        accessible
        accessibilityLabel={`${label}, percentage marks from oldest to newest: ${percents.join(', ')}`}
        accessibilityRole="image"
      >
        <View style={[styles.plot, { marginTop: typography.xs + spacing.sm }]}>
          {[100, 50].map((percent) => (
            <View
              key={percent}
              style={[
                styles.gridline,
                { backgroundColor: colors.border, bottom: (percent / 100) * PLOT_HEIGHT },
              ]}
            />
          ))}
          <View style={[styles.bars, { borderColor: colors.textSecondary }]}>
            {papers.map((paper, index) => (
              <View key={paper.id} style={styles.column}>
                {(index === 0 || index === lastIndex) && (
                  <Text
                    maxFontSizeMultiplier={1.2}
                    numberOfLines={1}
                    style={[styles.number, { color: colors.text, fontSize: typography.xs }]}
                  >
                    {percents[index]}%
                  </Text>
                )}
                <View
                  style={[
                    styles.bar,
                    {
                      backgroundColor: colors.primary,
                      borderTopLeftRadius: radius.xs,
                      borderTopRightRadius: radius.xs,
                      height: Math.max(2, (percents[index] / 100) * PLOT_HEIGHT),
                    },
                  ]}
                />
              </View>
            ))}
          </View>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.scale, caption, { bottom: PLOT_HEIGHT - typography.xs / 2 }]}
          >
            100
          </Text>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.scale, caption, { bottom: (PLOT_HEIGHT - typography.xs) / 2 }]}
          >
            50
          </Text>
        </View>
        <View style={[styles.dates, { marginTop: spacing.xs }]}>
          <Text style={caption}>{dates[0]}</Text>
          <Text style={caption}>{dates[1]}</Text>
        </View>
      </View>
    </Card>
  );
}

const SCALE_WIDTH = 32;

const styles = StyleSheet.create({
  plot: {
    height: PLOT_HEIGHT,
  },
  gridline: {
    position: 'absolute',
    left: 0,
    right: SCALE_WIDTH,
    height: StyleSheet.hairlineWidth,
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    marginRight: SCALE_WIDTH,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 1,
  },
  bar: {
    maxWidth: MAX_BAR_WIDTH,
    width: '100%',
  },
  number: {
    fontWeight: '700',
    textAlign: 'center',
    width: 40,
  },
  scale: {
    position: 'absolute',
    right: 0,
    textAlign: 'right',
    width: SCALE_WIDTH,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginRight: SCALE_WIDTH,
  },
});
