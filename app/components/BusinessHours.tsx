import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, layout, spacing } from '../constants/theme';
import type { BusinessHour } from '../types/store';

interface Props {
  hours: BusinessHour[];
}

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function BusinessHours({ hours }: Props) {
  const ordered = [...hours].sort(
    (a, b) =>
      WEEKDAY_ORDER.indexOf(a.day_of_week) - WEEKDAY_ORDER.indexOf(b.day_of_week)
  );

  return (
    <View style={styles.section}>
      <Text style={styles.title}>요일별 운영시간</Text>
      <View style={styles.grid}>
        {ordered.map((h) => (
          <View key={h.day_of_week} style={styles.row}>
            <Text style={styles.day}>{h.day_label}</Text>
            <Text style={[styles.time, h.is_closed && styles.closed]}>
              {h.is_closed ? '휴무' : `${h.open_time} ~ ${h.close_time}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    color: colors.text,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  day: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    fontSize: 14,
    width: 28,
  },
  time: {
    fontFamily: fonts.regular,
    color: colors.text,
    fontSize: 14,
  },
  closed: {
    color: colors.textSecondary,
  },
});
