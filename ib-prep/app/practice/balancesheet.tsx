import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { CheckFlash } from '@/components/CheckFlash';
import { LessonHeader } from '@/components/LessonHeader';
import { ShakeView } from '@/components/ShakeView';
import { StatementField } from '@/components/StatementField';
import { useAppStore } from '@/lib/store';
import { BSInputs, validateBS } from '@/lib/validators';

export default function BalanceSheetScreen() {
  const router = useRouter();
  const practice = useAppStore((state) => state.practice);
  const recordBalanceStep = useAppStore((state) => state.recordBalanceSheetStep);
  const lives = useAppStore((state) => state.progress.lives);

  const [inputs, setInputs] = useState<BSInputs>({ noChange: {} });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    if (!practice?.cashflow) {
      router.replace('/practice/cashflow');
      return;
    }
    if (practice.balancesheet) {
      setInputs(practice.balancesheet);
    }
  }, [practice, router]);

  const cfSummary = useMemo(() => {
    if (!practice?.cashflow) {
      return null;
    }
    const cfo = practice.cashflow.cfo ?? 0;
    const cfi = practice.cashflow.cfi ?? 0;
    const cff = practice.cashflow.cff ?? 0;
    return {
      cfo,
      cfi,
      cff,
      deltaCash: cfo + cfi + cff,
    };
  }, [practice?.cashflow]);

  if (!practice || !practice.income || !practice.cashflow || !cfSummary) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <Text className="text-base text-slate-600">
          Knock out the cash flow statement first to reconcile the balance sheet.
        </Text>
      </View>
    );
  }

  const toggleNoChange = (field: keyof BSInputs) => {
    setInputs((prev) => {
      const nextNoChange = { ...(prev.noChange ?? {}) };
      nextNoChange[field as string] = !nextNoChange[field as string];
      return {
        ...prev,
        noChange: nextNoChange,
        [field]: null,
      };
    });
  };

  const handleSubmit = () => {
    const result = validateBS(
      inputs,
      cfSummary,
      { ni: practice.income?.ni ?? 0, scenario: practice.scenario },
    );
    if (!result.ok) {
      const mappedErrors: Record<string, string> = {};
      result.errors.forEach((err) => {
        mappedErrors[err.field as string] = err.reason;
      });
      setErrors(mappedErrors);
      setShakeKey((key) => key + 1);
      return;
    }

    setErrors({});
    recordBalanceStep(inputs);
    setShowCheck(true);
    setTimeout(() => {
      setShowCheck(false);
      router.push('/practice/summary');
    }, 450);
  };

  return (
    <View className="flex-1 bg-surface">
      <ScrollView className="flex-1 px-5 pt-14">
        <LessonHeader step={3} totalSteps={4} lives={lives} />
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Balance sheet
        </Text>
        <Text className="mt-2 text-sm text-slate-600">
          Link net income into retained earnings and ensure assets balance with liabilities & equity.
        </Text>

        <ShakeView trigger={shakeKey} className="relative mt-6">
          <CheckFlash show={showCheck} message="Balanced!" />
          <StatementField
            label="Δ Cash"
            value={inputs.cash ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, cash: value }))}
            error={errors.cash}
          />
          <StatementField
            label="Other current assets"
            value={inputs.oca ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, oca: value }))}
            noChange={inputs.noChange?.oca}
            onToggleNoChange={() => toggleNoChange('oca')}
            error={errors.oca}
          />
          <StatementField
            label="Long-term assets"
            value={inputs.lta ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, lta: value }))}
            noChange={inputs.noChange?.lta}
            onToggleNoChange={() => toggleNoChange('lta')}
            error={errors.lta}
          />
          <StatementField
            label="Short-term liabilities"
            value={inputs.stl ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, stl: value }))}
            noChange={inputs.noChange?.stl}
            onToggleNoChange={() => toggleNoChange('stl')}
            error={errors.stl}
          />
          <StatementField
            label="Debt"
            value={inputs.debt ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, debt: value }))}
            noChange={inputs.noChange?.debt}
            onToggleNoChange={() => toggleNoChange('debt')}
            error={errors.debt}
          />
          <StatementField
            label="Retained earnings"
            value={inputs.re ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, re: value }))}
            noChange={inputs.noChange?.re}
            onToggleNoChange={() => toggleNoChange('re')}
            error={errors.re}
          />
          <StatementField
            label="Stockholders’ equity"
            value={inputs.se ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, se: value }))}
            noChange={inputs.noChange?.se}
            onToggleNoChange={() => toggleNoChange('se')}
            error={errors.se}
          />
        </ShakeView>

        <Button label="Submit balance sheet" className="mt-4 mb-12" onPress={handleSubmit} />
      </ScrollView>
    </View>
  );
}
