import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Database, Q } from '@nozbe/watermelondb';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

type EmotionScreenProps = {
  database: Database;
};

type EmotionLogEntry = {
  id: string;
  date: number;
  mood_level: number;
  gratitude_note?: string;
};

const moodOptions = [1, 2, 3, 4, 5];
const moodLabels = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const PERIODS = ['week', 'month', 'year', 'all'] as const;

type HeatmapPeriod = (typeof PERIODS)[number];

function startOfDay(value: Date | number) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(value: Date, days: number) {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

function startOfWeek(value: Date) {
  return addDays(startOfDay(value), -(value.getDay() + 6) % 7);
}

function endOfWeek(value: Date) {
  return addDays(startOfWeek(value), 6);
}

function dateKey(value: Date | number) {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatDate(value: Date) {
  return value.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

function heatColor(mood?: number) {
  if (!mood) return palette.bgSoft;
  if (mood < 1.5) return '#9C5559';
  if (mood < 2.5) return '#C98662';
  if (mood < 3.5) return '#B49A63';
  if (mood < 4.5) return '#619E88';
  return palette.primaryStrong;
}

export default function EmotionScreen({ database }: EmotionScreenProps) {
  const { t } = useLanguage();
  const [emotionLogs, setEmotionLogs] = useState<EmotionLogEntry[]>([]);
  const [selectedMood, setSelectedMood] = useState(3);
  const [gratitudeNote, setGratitudeNote] = useState('');
  const [heatmapPeriod, setHeatmapPeriod] = useState<HeatmapPeriod>('month');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const todayStart = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, []);

  const loadEmotionLogs = useCallback(async () => {
    const records = await database.get('emotion_logs').query().fetch();
    setEmotionLogs(
      records.map((entry) => ({
        id: String((entry as any).id),
        date: Number((entry as any).date),
        mood_level: Number((entry as any).mood_level),
        gratitude_note: (entry as any).gratitude_note ? String((entry as any).gratitude_note) : undefined,
      })),
    );
  }, [database]);

  useEffect(() => {
    void loadEmotionLogs();
  }, [loadEmotionLogs]);

  const saveMood = async () => {
    const todayLogs = await database
      .get('emotion_logs')
      .query(Q.where('date', todayStart))
      .fetch();

    await database.write(async () => {
      if (todayLogs.length > 0) {
        await (todayLogs[0] as any).update((entry: any) => {
          entry.mood_level = selectedMood;
          entry.gratitude_note = gratitudeNote.trim();
        });
        return;
      }

      await database.get('emotion_logs').create((entry: any) => {
        entry.date = todayStart;
        entry.mood_level = selectedMood;
        entry.gratitude_note = gratitudeNote.trim();
        entry.triggers = JSON.stringify([]);
      });
    });

    await loadEmotionLogs();
  };

  const heatmap = useMemo(() => {
    const moodsByDay = new Map<string, number[]>();
    emotionLogs.forEach((entry) => {
      const key = dateKey(entry.date);
      moodsByDay.set(key, [...(moodsByDay.get(key) ?? []), entry.mood_level]);
    });

    const today = startOfDay(Date.now());
    let rangeStart: Date;
    let rangeEnd: Date;

    if (heatmapPeriod === 'week') {
      rangeStart = startOfWeek(today);
      rangeEnd = endOfWeek(today);
    } else if (heatmapPeriod === 'month') {
      rangeStart = new Date(today.getFullYear(), today.getMonth(), 1);
      rangeEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else if (heatmapPeriod === 'year') {
      rangeStart = new Date(today.getFullYear(), 0, 1);
      rangeEnd = new Date(today.getFullYear(), 11, 31);
    } else {
      const oldestDate = emotionLogs.length
        ? Math.min(...emotionLogs.map((entry) => entry.date))
        : today.getTime();
      rangeStart = startOfDay(oldestDate);
      rangeEnd = today;
    }

    const calendarStart = startOfWeek(rangeStart);
    const calendarEnd = endOfWeek(rangeEnd);
    const days: Date[] = [];
    for (let day = calendarStart; day <= calendarEnd; day = addDays(day, 1)) {
      days.push(day);
    }

    const dailyMood = new Map<string, number>();
    moodsByDay.forEach((moods, key) => {
      dailyMood.set(key, moods.reduce((sum, mood) => sum + mood, 0) / moods.length);
    });

    return { calendarStart, dailyMood, days, rangeEnd, rangeStart };
  }, [emotionLogs, heatmapPeriod]);

  const selectedDayMood = selectedDateKey ? heatmap.dailyMood.get(selectedDateKey) : undefined;
  const selectedDay = selectedDateKey
    ? heatmap.days.find((day) => dateKey(day) === selectedDateKey)
    : undefined;

  const periodTitle = heatmapPeriod === 'week'
    ? `${formatDate(heatmap.rangeStart)} – ${formatDate(heatmap.rangeEnd)}`
    : heatmapPeriod === 'month'
      ? heatmap.rangeStart.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
      : heatmapPeriod === 'year'
        ? String(heatmap.rangeStart.getFullYear())
        : `Since ${heatmap.rangeStart.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`;

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>{t('reflection')}</Text>
        <Text style={styles.title}>{t('feelingToday')}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.moodRow}>
          {moodOptions.map((value) => (
            <Pressable
              key={value}
              onPress={() => setSelectedMood(value)}
              style={[styles.moodButton, selectedMood === value && styles.moodButtonActive]}
            >
              <Text style={styles.moodEmoji}>{['😔', '🙂', '😌', '😊', '😄'][value - 1]}</Text>
              <Text style={[styles.moodLabel, selectedMood === value && styles.moodLabelActive]}>{value}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.helperText}>{moodLabels[selectedMood - 1]}</Text>

        <TextInput
          value={gratitudeNote}
          onChangeText={setGratitudeNote}
          placeholder={t('gratitude')}
          placeholderTextColor={palette.muted}
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Pressable style={styles.primaryButton} onPress={() => void saveMood()}>
          <Text style={styles.primaryButtonText}>{t('saveReflection')}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.logList}>
        <View style={styles.heatmapCard}>
          <Text style={styles.heatmapTitle}>{t('moodCalendar')}</Text>
          <View style={styles.periodRow}>
            {PERIODS.map((period) => (
              <Pressable
                key={period}
                onPress={() => {
                  setHeatmapPeriod(period);
                  setSelectedDateKey(null);
                }}
                style={[styles.periodButton, heatmapPeriod === period && styles.periodButtonActive]}
              >
                <Text style={[styles.periodText, heatmapPeriod === period && styles.periodTextActive]}>{period}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.periodTitle}>{periodTitle}</Text>
          <View style={styles.weekdayRow}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((weekday, index) => (
              <Text key={`${weekday}-${index}`} style={styles.weekdayLabel}>{weekday}</Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {heatmap.days.map((day) => {
              const key = dateKey(day);
              const mood = heatmap.dailyMood.get(key);
              const isOutsideRange = day < heatmap.rangeStart || day > heatmap.rangeEnd;
              const isSelected = key === selectedDateKey;
              const showDayNumber = heatmapPeriod === 'week' || heatmapPeriod === 'month';

              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatDate(day)}${mood ? `, mood ${mood.toFixed(1)} out of 5` : ', no mood logged'}`}
                  disabled={isOutsideRange}
                  onPress={() => setSelectedDateKey(key)}
                  style={styles.calendarCellWrap}
                >
                  <View style={[
                    styles.calendarCell,
                    { backgroundColor: isOutsideRange ? 'transparent' : heatColor(mood) },
                    isSelected && styles.calendarCellSelected,
                  ]}>
                    {showDayNumber && !isOutsideRange ? <Text style={styles.dayNumber}>{day.getDate()}</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <Text style={styles.legendText}>{t('low')}</Text>
            {[1, 2, 3, 4, 5].map((mood) => <View key={mood} style={[styles.legendCell, { backgroundColor: heatColor(mood) }]} />)}
            <Text style={styles.legendText}>{t('great')}</Text>
          </View>
          {selectedDay ? (
            <Text style={styles.selectedDayText}>
              {formatDate(selectedDay)}: {selectedDayMood ? `${moodLabels[Math.round(selectedDayMood) - 1]} (${selectedDayMood.toFixed(1)}/5)` : 'No mood logged'}
            </Text>
          ) : null}
        </View>

        {emotionLogs.slice(0, 3).map((entry) => (
          <View key={entry.id} style={styles.logCard}>
            <Text style={styles.logMood}>Mood {entry.mood_level}/5</Text>
            <Text style={styles.logNote}>{entry.gratitude_note || 'Daily gratitude note is empty.'}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
  },
  headerWrap: {
    marginBottom: spacing.lg,
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: spacing.xs,
    color: palette.text,
    fontSize: 32,
    fontWeight: '700',
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  moodButton: {
    flex: 1,
    backgroundColor: palette.bgSoft,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  moodButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 6,
  },
  moodLabel: {
    color: palette.text,
    fontWeight: '700',
  },
  moodLabelActive: {
    color: palette.bg,
  },
  helperText: {
    color: palette.muted,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: palette.bgSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: palette.text,
    fontSize: 16,
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
  primaryButton: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: palette.bg,
    fontWeight: '700',
  },
  logList: {
    gap: spacing.md,
    paddingBottom: 36,
  },
  logCard: {
    backgroundColor: palette.cardSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
  },
  heatmapCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
  },
  heatmapTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '700',
  },
  periodRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  periodButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: palette.bgSoft,
  },
  periodButtonActive: {
    backgroundColor: palette.primary,
  },
  periodText: {
    color: palette.muted,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  periodTextActive: {
    color: palette.bg,
    fontWeight: '700',
  },
  periodTitle: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    width: '14.2857%',
    color: palette.muted,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCellWrap: {
    width: '14.2857%',
    aspectRatio: 1,
    padding: 2,
  },
  calendarCell: {
    flex: 1,
    minHeight: 22,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarCellSelected: {
    borderWidth: 2,
    borderColor: palette.text,
  },
  dayNumber: {
    color: palette.text,
    fontSize: 10,
    fontWeight: '600',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: spacing.md,
  },
  legendText: {
    color: palette.muted,
    fontSize: 11,
  },
  legendCell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  selectedDayText: {
    color: palette.text,
    fontSize: 13,
    marginTop: spacing.md,
  },
  logMood: {
    color: palette.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  logNote: {
    color: palette.text,
  },
});
