import React, { useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const STEPS = [
  { count: '5', sense: 'things you can see', prompt: 'Let your eyes rest on five things around you.' },
  { count: '4', sense: 'things you can feel', prompt: 'Notice four points of contact, texture, or temperature.' },
  { count: '3', sense: 'things you can hear', prompt: 'Listen for three sounds, near or far.' },
  { count: '2', sense: 'things you can smell', prompt: 'Notice two scents, even if they are very subtle.' },
  { count: '1', sense: 'thing you can taste', prompt: 'Notice one taste, or the feeling inside your mouth.' },
] as const;

type Grounding54321ScreenProps = {
  navigation: { goBack: () => void };
};

export default function Grounding54321Screen({ navigation }: Grounding54321ScreenProps) {
  const { t, language } = useLanguage();
  const steps = language === 'uk'
    ? [
      { count: '5', sense: 'речей, які ви бачите', prompt: 'Подивіться навколо та назвіть п’ять речей.' },
      { count: '4', sense: 'речі, які ви відчуваєте', prompt: 'Відчуйте чотири точки контакту, текстури або температуру.' },
      { count: '3', sense: 'звуки, які ви чуєте', prompt: 'Прислухайтеся до трьох близьких або далеких звуків.' },
      { count: '2', sense: 'запахи, які ви відчуваєте', prompt: 'Помітьте два запахи, навіть дуже ледь відчутні.' },
      { count: '1', sense: 'смак, який ви відчуваєте', prompt: 'Помітьте один смак або відчуття в роті.' },
    ]
    : STEPS;
  const [stepIndex, setStepIndex] = useState(0);
  const isComplete = stepIndex === steps.length;
  const step = steps[stepIndex];

  const advance = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    setStepIndex((index) => Math.min(index + 1, steps.length));
  };

  const restart = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStepIndex(0);
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('backExercises')}
        hitSlop={8}
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>{t('backExercises')}</Text>
      </Pressable>

      <Text style={styles.caption}>{t('groundingCaption')}</Text>
      <Text style={styles.title}>{t('grounding')}</Text>

      <View style={styles.progressRow}>
        {steps.map((item, index) => (
          <View key={item.count} style={[styles.progressDot, index < stepIndex && styles.progressDotComplete, index === stepIndex && styles.progressDotActive]} />
        ))}
      </View>

      <View style={styles.promptCard}>
        {isComplete ? (
          <>
            <Text style={styles.completeTitle}>{t('groundingComplete')}</Text>
            <Text style={styles.prompt}>{t('groundingCompleteText')}</Text>
          </>
        ) : (
          <>
            <Text style={styles.stepCount}>{step.count}</Text>
            <Text style={styles.sense}>{step.sense}</Text>
            <Text style={styles.prompt}>{step.prompt}</Text>
          </>
        )}
      </View>

      {isComplete ? (
        <Pressable accessibilityRole="button" onPress={restart} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>{t('restart')}</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" onPress={advance} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>{stepIndex === steps.length - 1 ? t('finishPractice') : t('noticed')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: 116,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
  },
  backButtonText: {
    color: palette.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    color: palette.text,
    fontSize: 32,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  progressRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  progressDot: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: palette.border,
  },
  progressDotActive: {
    backgroundColor: palette.primary,
  },
  progressDotComplete: {
    backgroundColor: palette.primaryStrong,
  },
  promptCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.xl,
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  stepCount: {
    color: palette.primary,
    fontSize: 88,
    fontWeight: '700',
  },
  sense: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  prompt: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  completeTitle: {
    color: palette.primary,
    fontSize: 30,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: palette.primary,
    marginBottom: spacing.xxl,
  },
  primaryButtonText: {
    color: palette.bg,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.primary,
    marginBottom: spacing.xxl,
  },
  secondaryButtonText: {
    color: palette.primary,
    fontSize: 16,
    fontWeight: '700',
  },
});
