import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, AppState } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { useTimerStore } from '../store/useTimerStore';
import { useThemeStore } from '../store/useThemeStore';
import { Clock, Flame, Target, Tag, XCircle, Shield } from 'lucide-react-native';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const formatTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

function getISOWeekStartUTC(ts: number): number {
  const d = new Date(ts);
  // Normalize to UTC date (avoid local timezone offsets)
  const utcDate = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utcDate.getUTCDay(); // 0 (Sun) .. 6 (Sat)
  const isoDay = day === 0 ? 7 : day; // 1 (Mon) .. 7 (Sun)
  utcDate.setUTCDate(utcDate.getUTCDate() - (isoDay - 1));
  utcDate.setUTCHours(0, 0, 0, 0);
  return utcDate.getTime();
}

function getISOWeekNumberUTC(ts: number): number {
  // ISO week: week containing the first Thursday of the year
  const d = new Date(ts);
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  // Thursday in current week decides the year
  const day = date.getUTCDay();
  const isoDay = day === 0 ? 7 : day;
  date.setUTCDate(date.getUTCDate() + (4 - isoDay));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / ONE_DAY_MS + 1) / 7);
  return weekNo;
}

function getMonthStartUTC(ts: number): number {
  const d = new Date(ts);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
}

function getYearStartUTC(ts: number): number {
  const d = new Date(ts);
  return Date.UTC(d.getUTCFullYear(), 0, 1);
}

export function InsightsScreen() {
  const { labels, focusAllTimeHistory, distractionSecondsToday, scrollingAvoidedSecondsToday } = useTimerStore();
  const { palette } = useThemeStore();
  const focusHistory = focusAllTimeHistory;

  const totalFocusSessions = focusHistory.length;
  const totalFocusSeconds = focusHistory.reduce((acc, r) => acc + r.durationInSeconds, 0);

  const uniqueDays = new Set(
    focusHistory.map((r) => {
      const d = new Date(r.timestamp);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );
  const activeDaysCount = uniqueDays.size;

  const labelTimes = labels
    .map((label) => ({
      ...label,
      seconds: focusHistory
        .filter((r) => r.labelId === label.id)
        .reduce((acc, r) => acc + r.durationInSeconds, 0),
    }))
    .filter((l) => l.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  const maxLabelTime = labelTimes.length > 0 ? Math.max(...labelTimes.map((l) => l.seconds)) : 0;

  // Weekly buckets (last 12 weeks, including empty ones for a clean “reset”)
  const nowTs = Date.now();
  const currentWeekStart = getISOWeekStartUTC(nowTs);
  const weeklyByStart = new Map<number, { seconds: number }>();
  for (const r of focusHistory) {
    const start = getISOWeekStartUTC(r.timestamp);
    const prev = weeklyByStart.get(start);
    weeklyByStart.set(start, { seconds: (prev?.seconds ?? 0) + r.durationInSeconds });
  }
  const weeklyBuckets = Array.from({ length: 12 }, (_, idx) => {
    const weeksAgo = 11 - idx;
    const start = currentWeekStart - weeksAgo * 7 * ONE_DAY_MS;
    const seconds = weeklyByStart.get(start)?.seconds ?? 0;
    return {
      start,
      label: `W${getISOWeekNumberUTC(start)}`,
      seconds,
    };
  });

  const weeklyChartData = weeklyBuckets.map((b) => ({ value: Math.round(b.seconds / 60) }));

  // Monthly buckets (last 12 months)
  const currentMonthStart = getMonthStartUTC(nowTs);
  const monthlyByStart = new Map<number, { seconds: number }>();
  for (const r of focusHistory) {
    const start = getMonthStartUTC(r.timestamp);
    const prev = monthlyByStart.get(start);
    monthlyByStart.set(start, { seconds: (prev?.seconds ?? 0) + r.durationInSeconds });
  }

  const monthlyBuckets = Array.from({ length: 12 }, (_, idx) => {
    const monthsAgo = 11 - idx;
    const d = new Date(currentMonthStart);
    d.setUTCMonth(d.getUTCMonth() - monthsAgo);
    const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    const seconds = monthlyByStart.get(start)?.seconds ?? 0;
    const label = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    return { start, label, seconds };
  });

  const monthlyChartData = monthlyBuckets.map((b) => ({
    value: Math.round(b.seconds / 60),
    label: b.label,
  }));

  // Yearly buckets (last 5 years)
  const currentYearStart = getYearStartUTC(nowTs);
  const yearlyByStart = new Map<number, { seconds: number }>();
  for (const r of focusHistory) {
    const start = getYearStartUTC(r.timestamp);
    const prev = yearlyByStart.get(start);
    yearlyByStart.set(start, { seconds: (prev?.seconds ?? 0) + r.durationInSeconds });
  }

  const yearlyBuckets = Array.from({ length: 5 }, (_, idx) => {
    const yearsAgo = 4 - idx;
    const currentYear = new Date(currentYearStart).getUTCFullYear();
    const year = currentYear - yearsAgo;
    const start = Date.UTC(year, 0, 1);
    const seconds = yearlyByStart.get(start)?.seconds ?? 0;
    return { start, label: `${year}`, seconds };
  });

  const yearlyChartData = yearlyBuckets.map((b) => ({ value: Math.round(b.seconds / 60) }));

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: palette.primaryText }]}>Insights</Text>
      
      <View style={styles.bentoGrid}>
        {/* Full-width main card */}
        <View style={[styles.bentoCard, styles.bentoFull, { backgroundColor: palette.timerBlock }]}>
          <View style={styles.bentoHeaderRow}>
            <Clock size={20} color={palette.focusColor} />
            <Text style={[styles.bentoLabel, { color: palette.secondaryText }]}>Total Focus Time</Text>
          </View>
          <Text style={[styles.bentoHugeValue, { color: palette.timerText }]}>{formatTime(totalFocusSeconds)}</Text>
        </View>

        {/* Two-column sub cards */}
        <View style={styles.bentoSplit}>
          <View style={[styles.bentoCard, styles.bentoHalf, { backgroundColor: palette.timerBlock }]}>
            <Target size={24} color={palette.breakColor} style={{ marginBottom: 12 }} />
            <Text style={[styles.bentoValue, { color: palette.timerText }]}>{totalFocusSessions}</Text>
            <Text style={[styles.bentoSubLabel, { color: palette.secondaryText }]}>Sessions</Text>
          </View>

          <View style={[styles.bentoCard, styles.bentoHalf, { backgroundColor: palette.timerBlock }]}>
            <Flame size={24} color={palette.focusColor} style={{ marginBottom: 12 }} />
            <Text style={[styles.bentoValue, { color: palette.timerText }]}>{activeDaysCount}</Text>
            <Text style={[styles.bentoSubLabel, { color: palette.secondaryText }]}>Active Days</Text>
          </View>
        </View>

        {/* New Anti-Distraction Metrics */}
        <View style={styles.bentoSplit}>
          <View style={[styles.bentoCard, styles.bentoHalf, { backgroundColor: palette.timerBlock }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
              <XCircle size={20} color="#FF6B6B" />
              <Text style={[styles.bentoSubLabel, { color: palette.secondaryText, textTransform: 'uppercase', fontSize: 10 }]}>Distraction</Text>
            </View>
            <Text style={[styles.bentoValue, { color: palette.timerText }]}>{formatTime(distractionSecondsToday)}</Text>
            <Text style={[styles.bentoSubLabel, { color: palette.secondaryText }]}>Today</Text>
          </View>

          <View style={[styles.bentoCard, styles.bentoHalf, { backgroundColor: palette.timerBlock }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
              <Shield size={20} color={palette.focusColor} />
              <Text style={[styles.bentoSubLabel, { color: palette.secondaryText, textTransform: 'uppercase', fontSize: 10 }]}>Saved</Text>
            </View>
            <Text style={[styles.bentoValue, { color: palette.timerText }]}>{formatTime(scrollingAvoidedSecondsToday)}</Text>
            <Text style={[styles.bentoSubLabel, { color: palette.secondaryText }]}>Scroll Avoided</Text>
          </View>
        </View>

        {/* Charts Block */}
        <View style={[styles.bentoCard, styles.bentoFull, { backgroundColor: palette.timerBlock, marginTop: 16 }]}>
          <View style={styles.bentoHeaderRow}>
            <Text style={[styles.bentoLabel, { color: palette.secondaryText }]}>Weekly Focus</Text>
          </View>

          <LineChart
            data={weeklyChartData}
            color={palette.focusColor}
            areaChart
            hideAxesAndRules
            height={220}
            thickness={2}
          />

          <View style={styles.xAxisLabelsRow}>
            {weeklyBuckets.map((b) => (
              <Text key={b.start} style={[styles.xAxisLabelText, { color: palette.secondaryText }]}>
                {b.label}
              </Text>
            ))}
          </View>
        </View>

        <View style={[styles.bentoCard, styles.bentoFull, { backgroundColor: palette.timerBlock, marginTop: 16 }]}>
          <View style={styles.bentoHeaderRow}>
            <Text style={[styles.bentoLabel, { color: palette.secondaryText }]}>Monthly Focus</Text>
          </View>

          <BarChart
            data={monthlyChartData}
            barWidth={14}
            hideAxesAndRules
            height={220}
            spacing={6}
            frontColor={palette.focusColor}
          />

          <View style={styles.xAxisLabelsRow}>
            {monthlyBuckets.map((b) => (
              <Text key={b.start} style={[styles.xAxisLabelText, { color: palette.secondaryText }]}>
                {b.label.slice(5)}
              </Text>
            ))}
          </View>
        </View>

        <View style={[styles.bentoCard, styles.bentoFull, { backgroundColor: palette.timerBlock, marginTop: 16 }]}>
          <View style={styles.bentoHeaderRow}>
            <Text style={[styles.bentoLabel, { color: palette.secondaryText }]}>Yearly Focus</Text>
          </View>

          <LineChart
            data={yearlyChartData}
            color={palette.focusColor}
            areaChart
            hideAxesAndRules
            height={220}
            thickness={2}
          />

          <View style={styles.xAxisLabelsRow}>
            {yearlyBuckets.map((b) => (
              <Text key={b.start} style={[styles.xAxisLabelText, { color: palette.secondaryText }]}>
                {b.label}
              </Text>
            ))}
          </View>
        </View>

        {/* Labels Block */}
        {labelTimes.length > 0 && (
          <View style={[styles.bentoCard, styles.bentoFull, { backgroundColor: palette.timerBlock, marginTop: 16 }]}>
            <View style={styles.bentoHeaderRow}>
              <Tag size={20} color={palette.accentColor} />
              <Text style={[styles.bentoLabel, { color: palette.secondaryText }]}>Time by Label</Text>
            </View>

            <View style={styles.labelsContainer}>
              {labelTimes.map((label, idx) => {
                const ratio = maxLabelTime > 0 ? label.seconds / maxLabelTime : 0;
                return (
                  <View key={label.id} style={[styles.labelRow, idx !== labelTimes.length - 1 && styles.labelRowMargin]}>
                    <View style={styles.labelHeader}>
                      <Text style={[styles.labelName, { color: palette.timerText }]}>{label.name}</Text>
                      <Text style={[styles.labelTime, { color: palette.secondaryText }]}>{formatTime(label.seconds)}</Text>
                    </View>
                    <View style={[styles.progressTrack, { backgroundColor: palette.background + '20' }]}>
                      <View style={[styles.progressFill, { backgroundColor: palette.focusColor, width: `${ratio * 100}%` }]} />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    paddingTop: 80,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 40,
    textAlign: 'center',
  },
  bentoGrid: {
    gap: 16,
  },
  bentoCard: {
    borderRadius: 24,
    padding: 24,
  },
  bentoFull: {
    width: '100%',
  },
  bentoSplit: {
    flexDirection: 'row',
    gap: 16,
  },
  bentoHalf: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: 20,
  },
  bentoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  bentoLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  bentoHugeValue: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
  },
  bentoValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  bentoSubLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  labelsContainer: {
    marginTop: 8,
  },
  labelRow: {
    // container for a single label
  },
  labelRowMargin: {
    marginBottom: 20,
  },
  labelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelName: {
    fontSize: 15,
    fontWeight: '600',
  },
  labelTime: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  xAxisLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 4,
    gap: 6,
  },
  xAxisLabelText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
