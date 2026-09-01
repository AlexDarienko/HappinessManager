import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

type ExercisesScreenProps = {
  onOpenBreathing478: () => void;
  onOpenBoxBreathing: () => void;
  onOpenGrounding54321: () => void;
};

type ExerciseCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  onPress: () => void;
};

function ExerciseCard({ icon, title, description, onPress }: ExerciseCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.exerciseCard, pressed && styles.exerciseCardPressed]}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={24} color={palette.primary} />
      </View>
      <View style={styles.exerciseContent}>
        <Text style={styles.exerciseTitle}>{title}</Text>
        <Text style={styles.exerciseDescription}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={palette.muted} />
    </Pressable>
  );
}

export default function ExercisesScreen({
  onOpenBreathing478,
  onOpenBoxBreathing,
  onOpenGrounding54321,
}: ExercisesScreenProps) {
  const { t } = useLanguage();
  const selectExercise = (onPress: () => void) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    onPress();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.caption}>{t('takePause')}</Text>
      <Text style={styles.title}>{t('exercises')}</Text>
      <Text style={styles.intro}>{t('choosePractice')}</Text>

      <View style={styles.exerciseList}>
        <ExerciseCard
          icon="leaf-outline"
          title={t('breathing478')}
          description={t('breathingDescription')}
          onPress={() => selectExercise(onOpenBreathing478)}
        />
        <ExerciseCard
          icon="square-outline"
          title={t('boxBreathing')}
          description={t('boxDescription')}
          onPress={() => selectExercise(onOpenBoxBreathing)}
        />
        <ExerciseCard
          icon="hand-left-outline"
          title={t('grounding')}
          description={t('groundingDescription')}
          onPress={() => selectExercise(onOpenGrounding54321)}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
    paddingBottom: spacing.xxl,
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    color: palette.text,
    fontSize: 34,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  intro: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 23,
    marginTop: spacing.sm,
    maxWidth: 300,
  },
  exerciseList: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  exerciseCard: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
  },
  exerciseCardPressed: {
    backgroundColor: palette.cardSoft,
    borderColor: palette.primaryStrong,
  },
  iconWrap: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: palette.bgSoft,
    marginRight: spacing.md,
  },
  exerciseContent: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  exerciseTitle: {
    color: palette.text,
    fontSize: 17,
    fontWeight: '700',
  },
  exerciseDescription: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
});
