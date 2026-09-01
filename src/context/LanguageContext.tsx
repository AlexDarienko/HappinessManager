import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

export type Language = 'uk' | 'en';

const LANGUAGE_KEY = 'happiness_manager_language_v1';

const translations = {
  en: {
    focus: 'Focus', goals: 'Goals', mood: 'Mood', exercises: 'Exercises', profile: 'Profile',
    profileCaption: 'Your space', profileTitle: 'Profile & settings', language: 'Interface language', languageHint: 'Choose the language used throughout the app.', ukrainian: 'Українська', english: 'English',
    today: 'Today', dailyRhythm: 'Daily rhythm', habitsComplete: 'habits complete', addHabit: 'Add habit', newHabit: 'New habit', habitName: 'Habit name', frequency: 'Frequency', daily: 'daily', weekly: 'weekly', deleteHabit: 'Delete habit?', deleteHabitText: 'Remove this habit and its completion history?', cancel: 'Cancel', delete: 'Delete',
    growth: 'Growth', whatMatters: 'What matters most today?', briefIdea: 'Brief idea or next step', addGoal: 'Add goal', saveChanges: 'Save changes', deleteGoal: 'Delete goal?', removeGoal: 'Remove this goal?',
    reflection: 'Reflection', feelingToday: 'How are you feeling today?', gratitude: 'What are you grateful for today?', saveReflection: 'Save reflection', moodCalendar: 'Mood calendar', low: 'Low', great: 'Great', noMood: 'No mood logged',
    takePause: 'Take a pause', choosePractice: 'Choose one gentle practice. There is no need to rush.', breathing478: '4-7-8 Breathing', boxBreathing: 'Box Breathing', grounding: 'Grounding 5-4-3-2-1', backExercises: '‹ Exercises', pause: 'Pause', resume: 'Resume',
    breathingDescription: 'A slow rhythm to soften tension', boxDescription: 'An even rhythm to return your attention', groundingDescription: 'A gentle return to the present moment',
    stressRelief: 'Stress relief', balancedRhythm: 'Balanced rhythm', inhale: 'Inhale', hold: 'Hold', exhale: 'Exhale', breathingHelper: 'Let your breath slow down and soften the body.', breathingPaused: 'Paused. Take one long inhale and continue when ready.', boxInstruction: 'Inhale, hold, exhale, hold. Each side lasts four calm seconds.', groundingCaption: 'Return to the present', groundingComplete: 'You are here.', groundingCompleteText: 'Take one unhurried breath and notice how your body feels now.', restart: 'Start again', finishPractice: 'Finish practice', noticed: 'I noticed it',
  },
  uk: {
    focus: 'Фокус', goals: 'Цілі', mood: 'Настрій', exercises: 'Вправи', profile: 'Профіль',
    profileCaption: 'Ваш простір', profileTitle: 'Профіль і налаштування', language: 'Мова інтерфейсу', languageHint: 'Оберіть мову для всього застосунку.', ukrainian: 'Українська', english: 'English',
    today: 'Сьогодні', dailyRhythm: 'Щоденний ритм', habitsComplete: 'звичок виконано', addHabit: 'Додати звичку', newHabit: 'Нова звичка', habitName: 'Назва звички', frequency: 'Частота', daily: 'щодня', weekly: 'щотижня', deleteHabit: 'Видалити звичку?', deleteHabitText: 'Видалити звичку та історію її виконання?', cancel: 'Скасувати', delete: 'Видалити',
    growth: 'Розвиток', whatMatters: 'Що для вас найважливіше сьогодні?', briefIdea: 'Коротка ідея або наступний крок', addGoal: 'Додати ціль', saveChanges: 'Зберегти зміни', deleteGoal: 'Видалити ціль?', removeGoal: 'Видалити цю ціль?',
    reflection: 'Рефлексія', feelingToday: 'Як ви почуваєтесь сьогодні?', gratitude: 'За що ви сьогодні вдячні?', saveReflection: 'Зберегти запис', moodCalendar: 'Календар настрою', low: 'Низький', great: 'Чудовий', noMood: 'Настрій не записано',
    takePause: 'Зробіть паузу', choosePractice: 'Оберіть одну м’яку практику. Не потрібно поспішати.', breathing478: 'Дихання 4-7-8', boxBreathing: 'Квадратне дихання', grounding: 'Заземлення 5-4-3-2-1', backExercises: '‹ Вправи', pause: 'Пауза', resume: 'Продовжити',
    breathingDescription: 'Повільний ритм для зниження напруги', boxDescription: 'Рівний ритм для повернення уваги', groundingDescription: 'М’яке повернення до теперішнього моменту',
    stressRelief: 'Зняття напруги', balancedRhythm: 'Рівний ритм', inhale: 'Вдих', hold: 'Затримка', exhale: 'Видих', breathingHelper: 'Дозвольте диханню сповільнитися й розслабити тіло.', breathingPaused: 'Пауза. Зробіть один довгий вдих і продовжуйте, коли будете готові.', boxInstruction: 'Вдих, затримка, видих, затримка. Кожна сторона триває чотири спокійні секунди.', groundingCaption: 'Повернення в теперішнє', groundingComplete: 'Ви тут.', groundingCompleteText: 'Зробіть один неквапливий вдих і відчуйте, як зараз почувається тіло.', restart: 'Почати знову', finishPractice: 'Завершити вправу', noticed: 'Я помітив(-ла)',
  },
} as const;

type TranslationKey = keyof typeof translations.en;
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (key: TranslationKey) => string };
const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('uk');

  useEffect(() => {
    void SecureStore.getItemAsync(LANGUAGE_KEY).then((value) => {
      if (value === 'uk' || value === 'en') setLanguageState(value);
    });
  }, []);

  const value = useMemo(() => ({
    language,
    setLanguage: (nextLanguage: Language) => {
      setLanguageState(nextLanguage);
      void SecureStore.setItemAsync(LANGUAGE_KEY, nextLanguage);
    },
    t: (key: TranslationKey) => translations[language][key],
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
