import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAppStore } from '@/lib/store';
import { awardLessonXP } from '@/lib/gamification';

function toNumber(value: number | null | undefined) {
  return typeof value === 'number' ? value : 0;
}

export default function PracticeSummaryScreen() {
  const router = useRouter();
  const practice = useAppStore((state) => state.practice);
  const completePractice = useAppStore((state) => state.completePractice);
  const startPractice = useAppStore((state) => state.startPractice);
  const resetPractice = useAppStore((state) => state.resetPractice);
  const progress = useAppStore((state) => state.progress);

  const [didComplete, setDidComplete] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number>(0);

  useEffect(() => {
    if (!practice || didComplete) {
      return;
    }

    const correct = 3;
    const total = 3;
    const xp = awardLessonXP(correct, total);
    setXpAwarded(xp);

    completePractice({
      correct,
      total,
      submoduleId: 'accounting-single-step',
      moduleSlug: 'accounting',
      multiStepHighScore: practice.mode === 'hard',
    }).finally(() => {
      setDidComplete(true);
    });
  }, [practice, didComplete, completePractice]);

  if (!practice || !practice.income || !practice.cashflow || !practice.balancesheet) {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-6">
        <Text className="text-base text-slate-600">
          Session expired. Start a new practice round from the Practice tab.
        </Text>
        <Button
          label="Start new session"
          className="mt-6"
          onPress={() => {
            startPractice('easy');
            router.replace('/practice/income');
          }}
        />
      </View>
    );
  }

  const ni = toNumber(practice.income.ni);
  const re = toNumber(practice.balancesheet.re);
  const cashDelta = toNumber(practice.balancesheet.cash);
  const cfo = toNumber(practice.cashflow.cfo);
  const cfi = toNumber(practice.cashflow.cfi);
  const cff = toNumber(practice.cashflow.cff);
  const assets =
    toNumber(practice.balancesheet.cash) +
    toNumber(practice.balancesheet.oca) +
    toNumber(practice.balancesheet.lta);
  const liabilitiesEquity =
    toNumber(practice.balancesheet.stl) +
    toNumber(practice.balancesheet.debt) +
    toNumber(practice.balancesheet.re) +
    toNumber(practice.balancesheet.se);
  const balances = Math.abs(assets - liabilitiesEquity) <= 0.5;

  const handleRetry = () => {
    const mode = practice.mode ?? 'easy';
    resetPractice();
    startPractice(mode);
    router.replace('/practice/income');
  };

  const handleNext = () => {
    resetPractice();
    router.replace('/(tabs)/home');
  };

  const totalXP = progress.totalXP;

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Lesson summary</Text>
      <Text className="mt-1 text-base text-slate-600">
        Great work. Here’s how the statements linked together.
      </Text>

      <Card className="mt-6" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Net income → retained earnings
        </Text>
        <Text className="mt-2 text-base text-ink">
          Net income change: {ni >= 0 ? '+' : ''}
          {ni}
        </Text>
        <Text className="mt-1 text-sm text-slate-500">
          Retained earnings adjusted: {re >= 0 ? '+' : ''}
          {re}
        </Text>
        <Text className="mt-3 text-sm text-primary-dark">
          {Math.abs(ni - re) <= 0.5
            ? '✓ Net income flowed through to retained earnings.'
            : '⚠ Double check the retained earnings roll-forward.'}
        </Text>
      </Card>

      <Card className="mt-4" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Cash reconciliation
        </Text>
        <Text className="mt-2 text-base text-ink">
          CFO: {cfo >= 0 ? '+' : ''}
          {cfo} | CFI: {cfi >= 0 ? '+' : ''}
          {cfi} | CFF: {cff >= 0 ? '+' : ''}
          {cff}
        </Text>
        <Text className="mt-1 text-sm text-slate-500">
          Net cash change: {cashDelta >= 0 ? '+' : ''}
          {cashDelta}
        </Text>
        <Text className="mt-3 text-sm text-primary-dark">
          {Math.abs(cfo + cfi + cff - cashDelta) <= 0.5
            ? '✓ Cash movement matches CFO + CFI + CFF.'
            : '⚠ Cash flow sections don’t reconcile. Revisit the inputs.'}
        </Text>
      </Card>

      <Card className="mt-4" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Balance sheet check
        </Text>
        <Text className="mt-2 text-base text-ink">
          ΔAssets: {assets.toFixed(1)} · ΔLiabilities + ΔEquity:{' '}
          {liabilitiesEquity.toFixed(1)}
        </Text>
        <Text className="mt-3 text-sm text-primary-dark">
          {balances
            ? '✓ Balance sheet ties. Everything links.'
            : '⚠ Balance sheet out of balance. Review LHS vs RHS.'}
        </Text>
      </Card>

      <Card className="mt-6 mb-6" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Rewards
        </Text>
        <Text className="mt-2 text-base text-ink">
          XP earned: <Text className="font-semibold text-primary">{xpAwarded}</Text>
        </Text>
        <Text className="text-sm text-slate-500">
          Total XP: {totalXP.toLocaleString()} · Streak: {progress.currentStreak} day
          {progress.currentStreak === 1 ? '' : 's'}
        </Text>
      </Card>

      <View className="mb-16 space-y-3">
        <Button label="Retry lesson" variant="ghost" onPress={handleRetry} />
        <Button label="Next lesson" onPress={handleNext} />
      </View>
    </ScrollView>
  );
}
