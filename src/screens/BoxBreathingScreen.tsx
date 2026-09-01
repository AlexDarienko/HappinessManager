import React, { useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const PHASES = [
  { key: 'inhale', targetScale: 1.16 },
  { key: 'hold', targetScale: 1.16 },
  { key: 'exhale', targetScale: 0.84 },
  { key: 'hold', targetScale: 0.84 },
] as const;

const PHASE_DURATION = 4000;

type BoxBreathingScreenProps = {
  navigation: { goBack: () => void };
};

export default function BoxBreathingScreen({ navigation }: BoxBreathingScreenProps) {
  const { t } = useLanguage();
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scale = useSharedValue(0.84);
  const currentPhase = PHASES[phaseIndex];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withTiming(currentPhase.targetScale, {
      duration: PHASE_DURATION,
      easing: Easing.inOut(Easing.ease),
    });

    phaseTimer.current = setTimeout(() => {
      setPhaseIndex((index) => (index + 1) % PHASES.length);
    }, PHASE_DURATION);

    return () => {
      if (phaseTimer.current) {
        clearTimeout(phaseTimer.current);
      }
      cancelAnimation(scale);
    };
  }, [phaseIndex, isRunning, scale]);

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

      <Text style={styles.caption}>{t('balancedRhythm')}</Text>
      <Text style={styles.title}>{t('boxBreathing')}</Text>
      <Text style={styles.instruction}>{t('boxInstruction')}</Text>

      <View style={styles.squareWrap}>
        <Animated.View style={[styles.square, animatedStyle]}>
          <Text style={styles.phaseText}>{t(currentPhase.key)}</Text>
          <Text style={styles.countText}>4</Text>
        </Animated.View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setIsRunning((value) => !value)}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryButtonText}>{isRunning ? t('pause') : t('resume')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.bg,
    paddingHorizontal: spacing.lg,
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
  instruction: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 290,
    marginTop: spacing.sm,
  },
  squareWrap: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xxl,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.bgSoft,
  },
  square: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.lg,
    backgroundColor: palette.accent,
  },
  phaseText: {
    color: palette.bg,
    fontSize: 24,
    fontWeight: '700',
  },
  countText: {
    color: palette.bg,
    fontSize: 18,
    marginTop: spacing.xs,
  },
  primaryButton: {
    width: 180,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  primaryButtonText: {
    color: palette.bg,
    fontSize: 16,
    fontWeight: '700',
  },
});
