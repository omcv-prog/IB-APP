import { getDenverDateKey } from './timers';

export const MAX_LIVES = 5;

export type BadgeId =
  | 'first_steps'
  | 'accounting_novice'
  | 'model_explorer'
  | 'linkage_pro';

export type BadgeDefinition = {
  id: BadgeId;
  title: string;
  description: string;
};

export const BADGE_DEFINITIONS: Record<BadgeId, BadgeDefinition> = {
  first_steps: {
    id: 'first_steps',
    title: 'First Steps',
    description: 'Complete your first lesson.',
  },
  accounting_novice: {
    id: 'accounting_novice',
    title: 'Accounting Novice',
    description: 'Finish the Accounting roadmap path.',
  },
  model_explorer: {
    id: 'model_explorer',
    title: 'Model Explorer',
    description: 'Study for three consecutive days.',
  },
  linkage_pro: {
    id: 'linkage_pro',
    title: 'Linkage Pro',
    description: 'Score ≥90% in multi-step practice three times.',
  },
};

export type LessonResultMeta = {
  moduleSlug?: string;
  submoduleId?: string;
  difficulty?: 'easy' | 'hard';
  accuracy?: number;
  completedAccounting?: boolean;
  multiStepHighScore?: boolean;
};

export function awardLessonXP(correct: number, total: number) {
  const base = 50; // completion
  const per = correct * 10;
  const retryBonus = Math.max(0, correct / Math.max(total, 1) >= 0.9 ? 10 : 0);
  return base + per + retryBonus;
}

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

export function updateStreak(
  lastActivity: Date | null,
  now: Date,
  currentStreak = 0,
): { newStreak: number } {
  if (!lastActivity) {
    return { newStreak: 1 };
  }

  const lastKey = getDenverDateKey(lastActivity);
  const currentKey = getDenverDateKey(now);

  if (lastKey === currentKey) {
    return { newStreak: currentStreak || 1 };
  }

  const lastMs = lastActivity.getTime();
  const nowMs = now.getTime();
  const diff = Math.floor((nowMs - lastMs) / ONE_DAY_MS);

  if (diff === 1 || diff === 0) {
    return { newStreak: currentStreak + 1 || 1 };
  }

  return { newStreak: 1 };
}

type BadgeProgress = {
  lessonsCompleted: number;
  accountingCompleted: boolean;
  streak: number;
  multiStepHighScores: number;
};

export function evaluateBadges(
  ownedBadges: BadgeId[],
  progress: BadgeProgress,
): BadgeId[] {
  const unlocked = new Set(ownedBadges);

  if (progress.lessonsCompleted > 0) {
    unlocked.add('first_steps');
  }

  if (progress.accountingCompleted) {
    unlocked.add('accounting_novice');
  }

  if (progress.streak >= 3) {
    unlocked.add('model_explorer');
  }

  if (progress.multiStepHighScores >= 3) {
    unlocked.add('linkage_pro');
  }

  return Array.from(unlocked);
}

export function clampLives(lives: number) {
  return Math.max(0, Math.min(MAX_LIVES, Math.round(lives)));
}
