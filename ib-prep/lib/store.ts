import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { supabase, isSupabaseConfigured } from './supabase';
import {
  awardLessonXP,
  BadgeId,
  clampLives,
  evaluateBadges,
  MAX_LIVES,
  updateStreak,
} from './gamification';
import { makePracticePrompt, DepreciationScenario } from './randomizer';
import type { ISInputs, CFInputs, BSInputs } from './validators';
import {
  computeWeakTopics,
  updateAccuracySample,
  type AccuracyBySubmodule,
} from './suggestions';

export type Role = 'user' | 'admin';

export type UserProfile = {
  id: string;
  email?: string;
  username?: string | null;
  role: Role;
  created_at?: string;
};

export type PracticeStep = 'income' | 'cashflow' | 'balancesheet' | 'summary';

export type PracticeSession = {
  id: string;
  mode: 'easy' | 'hard';
  prompt: string;
  scenario: DepreciationScenario;
  step: PracticeStep;
  startedAt: string;
  income?: ISInputs;
  cashflow?: CFInputs;
  balancesheet?: BSInputs;
  correct: number;
  total: number;
};

export type ProgressState = {
  totalXP: number;
  currentStreak: number;
  lessonsCompleted: number;
  multiStepHighScores: number;
  accountingCompleted: boolean;
  lives: number;
  badges: BadgeId[];
  lastActivityDate: string | null;
  hoursByModule: Record<string, number>;
  accuracyBySubmodule: AccuracyBySubmodule;
};

type State = {
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  progress: ProgressState;
  practice: PracticeSession | null;
  suggestions: string[];
  hydrationReady: boolean;
  bootstrap: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  signUp: (
    email: string,
    password: string,
    username?: string,
  ) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  setProfile: (profile: UserProfile | null) => void;
  startPractice: (mode: 'easy' | 'hard') => PracticeSession;
  recordIncomeStep: (inputs: ISInputs) => void;
  recordCashflowStep: (inputs: CFInputs) => void;
  recordBalanceSheetStep: (inputs: BSInputs) => void;
  completePractice: (result: {
    correct: number;
    total: number;
    submoduleId?: string;
    moduleSlug?: string;
    multiStepHighScore?: boolean;
  }) => Promise<void>;
  resetPractice: () => void;
  decrementLife: () => void;
  restoreLife: (amount?: number) => void;
  resetLives: () => void;
  recordStudyTime: (moduleSlug: string, seconds: number) => void;
  setSuggestions: (topics: string[]) => void;
  recordAccuracy: (submoduleId: string, correct: number, total: number) => void;
};

const defaultProgress: ProgressState = {
  totalXP: 0,
  currentStreak: 0,
  lessonsCompleted: 0,
  multiStepHighScores: 0,
  accountingCompleted: false,
  lives: MAX_LIVES,
  badges: [],
  lastActivityDate: null,
  hoursByModule: {},
  accuracyBySubmodule: {},
};

export const useAppStore = create<State>()(
  persist(
    (set, get) => ({
      session: null,
      profile: null,
      loading: false,
      progress: defaultProgress,
      practice: null,
      suggestions: [],
      hydrationReady: false,
      async bootstrap() {
        if (!isSupabaseConfigured) {
          set({ hydrationReady: true });
          return;
        }

        const { data } = await supabase.auth.getSession();
        const session = data.session ?? null;
        set({ session });
        if (session) {
          await get().refreshProfile();
        }
        set({ hydrationReady: true });
      },
      async refreshProfile() {
        const { session } = get();
        if (!session || !isSupabaseConfigured) {
          return;
        }
        set({ loading: true });
        try {
          const [{ data: profileData, error: profileError }] = await Promise.all([
            supabase
              .from('profiles')
              .select('id, username, role, created_at')
              .eq('id', session.user.id)
              .maybeSingle(),
          ]);

          if (profileError) {
            console.warn('[store] refreshProfile', profileError.message);
          }

          const profile: UserProfile | null = profileData
            ? {
                id: profileData.id,
                username: profileData.username,
                role: (profileData.role ?? 'user') as Role,
                created_at: profileData.created_at ?? undefined,
                email: session.user.email ?? undefined,
              }
            : {
                id: session.user.id,
                username: session.user.user_metadata?.username ?? null,
                role: 'user',
                email: session.user.email ?? undefined,
              };

          let progress = get().progress;

          if (isSupabaseConfigured) {
            const { data: statsData, error: statsError } = await supabase
              .from('user_stats')
              .select('total_xp, current_streak, last_activity_date, hours_by_module')
              .eq('user_id', session.user.id)
              .maybeSingle();

            if (!statsError && statsData) {
              progress = {
                ...progress,
                totalXP: statsData.total_xp ?? progress.totalXP,
                currentStreak: statsData.current_streak ?? progress.currentStreak,
                lastActivityDate: statsData.last_activity_date,
                hoursByModule: statsData.hours_by_module ?? progress.hoursByModule,
              };
            } else if (statsError) {
              console.warn('[store] refreshProfile stats', statsError.message);
            }
          }

          set({ profile, progress, loading: false });
        } catch (error) {
          console.warn('[store] refreshProfile failure', error);
          set({ loading: false });
        }
      },
      async signIn(email, password) {
        if (!isSupabaseConfigured) {
          return { success: false, error: 'Supabase credentials missing.' };
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        set({ session: data.session });
        await get().refreshProfile();
        return { success: true };
      },
      async signUp(email, password, username) {
        if (!isSupabaseConfigured) {
          return { success: false, error: 'Supabase credentials missing.' };
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username } },
        });

        if (error) {
          return { success: false, error: error.message };
        }

        const user = data.user;
        if (user) {
          await supabase.from('profiles').insert({
            id: user.id,
            username,
            role: 'user',
          });
        }

        set({ session: data.session });
        await get().refreshProfile();
        return { success: true };
      },
      async signOut() {
        if (isSupabaseConfigured) {
          await supabase.auth.signOut();
        }
        set({
          session: null,
          profile: null,
          progress: defaultProgress,
          practice: null,
        });
      },
      setProfile(profile) {
        set({ profile });
      },
      startPractice(mode) {
        const sessionId = `${Date.now()}`;
        const { prompt, scenario } = makePracticePrompt();
        const practice: PracticeSession = {
          id: sessionId,
          mode,
          prompt,
          scenario,
          step: 'income',
          startedAt: new Date().toISOString(),
          correct: 0,
          total: 0,
        };
        set({ practice });
        return practice;
      },
      recordIncomeStep(inputs) {
        const { practice } = get();
        if (!practice) {
          return;
        }
        set({
          practice: {
            ...practice,
            income: inputs,
            step: 'cashflow',
          },
        });
      },
      recordCashflowStep(inputs) {
        const { practice } = get();
        if (!practice) {
          return;
        }
        set({
          practice: {
            ...practice,
            cashflow: inputs,
            step: 'balancesheet',
          },
        });
      },
      recordBalanceSheetStep(inputs) {
        const { practice } = get();
        if (!practice) {
          return;
        }
        set({
          practice: {
            ...practice,
            balancesheet: inputs,
            step: 'summary',
          },
        });
      },
      async completePractice({ correct, total, submoduleId, moduleSlug, multiStepHighScore }) {
        const state = get();
        const now = new Date();
        const progress = state.progress;
        const xp = awardLessonXP(correct, total);
        const lastActivityDate = progress.lastActivityDate
          ? new Date(progress.lastActivityDate)
          : null;
        const { newStreak } = updateStreak(
          lastActivityDate,
          now,
          progress.currentStreak,
        );
        const lessonsCompleted = progress.lessonsCompleted + 1;
        const multiStepHighScores =
          progress.multiStepHighScores + (multiStepHighScore ? 1 : 0);
        const accountingCompleted =
          progress.accountingCompleted || moduleSlug === 'accounting';

        const badges = evaluateBadges(progress.badges, {
          lessonsCompleted,
          accountingCompleted,
          streak: newStreak,
          multiStepHighScores,
        });

        const updatedAccuracy = submoduleId
          ? updateAccuracySample(
              progress.accuracyBySubmodule,
              submoduleId,
              correct,
              total,
            )
          : progress.accuracyBySubmodule;

        const suggestions = computeWeakTopics(updatedAccuracy);

        const updatedProgress: ProgressState = {
          ...progress,
          totalXP: progress.totalXP + xp,
          currentStreak: newStreak,
          lessonsCompleted,
          multiStepHighScores,
          accountingCompleted,
          badges,
          lastActivityDate: now.toISOString(),
          accuracyBySubmodule: updatedAccuracy,
        };

        set({
          progress: updatedProgress,
          suggestions,
          practice: state.practice
            ? { ...state.practice, correct, total }
            : state.practice,
        });

        if (isSupabaseConfigured && state.profile) {
          const userId = state.profile.id;
          await supabase
            .from('user_stats')
            .upsert({
              user_id: userId,
              total_xp: updatedProgress.totalXP,
              current_streak: updatedProgress.currentStreak,
              last_activity_date: now.toISOString(),
              hours_by_module: updatedProgress.hoursByModule,
            })
            .select()
            .maybeSingle();

          await supabase.from('user_progress').upsert({
            user_id: userId,
            submodule_id: submoduleId,
            xp: updatedProgress.totalXP,
            lessons_completed: lessonsCompleted,
            accuracy: submoduleId
              ? updatedAccuracy[submoduleId]?.accuracy ?? null
              : null,
          });

          await supabase.from('user_logs').insert({
            user_id: userId,
            submodule_id: submoduleId,
            event_type: 'lesson_complete',
            meta: {
              correct,
              total,
              xp,
              mode: state.practice?.mode,
              moduleSlug,
            },
          });
        }
      },
      resetPractice() {
        set({ practice: null });
      },
      decrementLife() {
        set((state) => ({
          progress: {
            ...state.progress,
            lives: clampLives(state.progress.lives - 1),
          },
        }));
      },
      restoreLife(amount = 1) {
        set((state) => ({
          progress: {
            ...state.progress,
            lives: clampLives(state.progress.lives + amount),
          },
        }));
      },
      resetLives() {
        set((state) => ({
          progress: {
            ...state.progress,
            lives: MAX_LIVES,
          },
        }));
      },
      recordStudyTime(moduleSlug, seconds) {
        if (!moduleSlug || seconds <= 0) {
          return;
        }
        set((state) => ({
          progress: {
            ...state.progress,
            hoursByModule: {
              ...state.progress.hoursByModule,
              [moduleSlug]:
                (state.progress.hoursByModule[moduleSlug] ?? 0) +
                seconds / 3600,
            },
          },
        }));
      },
      setSuggestions(topics) {
        set({ suggestions: topics });
      },
      recordAccuracy(submoduleId, correct, total) {
        if (!submoduleId || total === 0) {
          return;
        }
        set((state) => {
          const updatedAccuracy = updateAccuracySample(
            state.progress.accuracyBySubmodule,
            submoduleId,
            correct,
            total,
          );
          return {
            progress: {
              ...state.progress,
              accuracyBySubmodule: updatedAccuracy,
            },
            suggestions: computeWeakTopics(updatedAccuracy),
          };
        });
      },
    }),
    {
      name: 'ib-prep-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hydrationReady = true;
        }
      },
    },
  ),
);
