import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import { palette, radii, spacing } from '../theme';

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

export default function EmotionScreen({ database }: EmotionScreenProps) {
  const [emotionLogs, setEmotionLogs] = useState<EmotionLogEntry[]>([]);
  const [selectedMood, setSelectedMood] = useState(3);
  const [gratitudeNote, setGratitudeNote] = useState('');
  const todayStart = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, []);

  useEffect(() => {
    void (async () => {
      const records = await database.get('emotion_logs').query().fetch();
      setEmotionLogs(
        records.map((entry) => ({
          id: String((entry as any).id),
          date: Number((entry as any).date),
          mood_level: Number((entry as any).mood_level),
          gratitude_note: (entry as any).gratitude_note ? String((entry as any).gratitude_note) : undefined,
        })),
      );
    })();
  }, [database]);

  const saveMood = async () => {
    await database.write(async () => {
      await database.get('emotion_logs').create((entry: any) => {
        entry.date = todayStart;
        entry.mood_level = selectedMood;
        entry.gratitude_note = gratitudeNote.trim();
        entry.triggers = JSON.stringify([]);
      });
    });

    const records = await database.get('emotion_logs').query().fetch();
    setEmotionLogs(
      records.map((entry) => ({
        id: String((entry as any).id),
        date: Number((entry as any).date),
        mood_level: Number((entry as any).mood_level),
        gratitude_note: (entry as any).gratitude_note ? String((entry as any).gratitude_note) : undefined,
      })),
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>Reflection</Text>
        <Text style={styles.title}>How are you feeling today?</Text>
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
          placeholder="What are you grateful for today?"
          placeholderTextColor={palette.muted}
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Pressable style={styles.primaryButton} onPress={() => void saveMood()}>
          <Text style={styles.primaryButtonText}>Save reflection</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.logList}>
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
  logMood: {
    color: palette.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  logNote: {
    color: palette.text,
  },
});
