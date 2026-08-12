import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  withRepeat,
  withSequence,
  withTiming,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { palette, radii, spacing } from '../theme';

const phases = [
  { name: 'Inhale', duration: 4000 },
  { name: 'Hold', duration: 7000 },
  { name: 'Exhale', duration: 8000 },
] as const;

export default function BreathingExerciseScreen() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const phaseTimer = useRef<number | null>(null);
  const scale = useSharedValue(0.82);

  const currentPhase = phases[phaseIndex];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const nextPhase = () => {
      setPhaseIndex((previous) => {
        const next = (previous + 1) % phases.length;
        return next;
      });
    };

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (phaseTimer.current) {
      clearTimeout(phaseTimer.current);
    }

    const config = currentPhase.duration;

    scale.value = withSequence(
      withTiming(1.18, { duration: config * 0.4, easing: Easing.inOut(Easing.ease) }),
      withTiming(1.18, { duration: config * 0.2, easing: Easing.linear }),
      withTiming(0.82, { duration: config * 0.4, easing: Easing.inOut(Easing.ease) }),
    );

    phaseTimer.current = setTimeout(() => {
      nextPhase();
    }, config);

    return () => {
      if (phaseTimer.current) {
        clearTimeout(phaseTimer.current);
      }
      cancelAnimation(scale);
    };
  }, [currentPhase, isRunning, scale]);

  const toggleExercise = () => {
    setIsRunning((value) => !value);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.caption}>Stress relief</Text>
      <Text style={styles.title}>4-7-8 Breathing</Text>

      <View style={styles.circleWrap}>
        <Animated.View style={[styles.circle, animatedStyle]}>
          <Text style={styles.phaseText}>{currentPhase.name}</Text>
        </Animated.View>
      </View>

      <Text style={styles.helperText}>
        {isRunning ? 'Let your breath slow down and soften the body.' : 'Paused. Take one long inhale and continue when ready.'}
      </Text>

      <Pressable style={styles.primaryButton} onPress={toggleExercise}>
        <Text style={styles.primaryButtonText}>{isRunning ? 'Pause' : 'Resume'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  title: {
    color: palette.text,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: spacing.xxl,
  },
  circleWrap: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: palette.bgSoft,
    borderWidth: 1,
    borderColor: palette.border,
  },
  circle: {
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.shadow,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
  },
  phaseText: {
    color: palette.bg,
    fontSize: 28,
    fontWeight: '700',
  },
  helperText: {
    color: palette.muted,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
    maxWidth: 280,
  },
  primaryButton: {
    width: 180,
    height: 48,
    backgroundColor: palette.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: palette.bg,
    fontWeight: '700',
    fontSize: 16,
  },
});
