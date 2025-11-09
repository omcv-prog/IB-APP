import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { CheckFlash } from '@/components/CheckFlash';
import { LessonHeader } from '@/components/LessonHeader';
import { ShakeView } from '@/components/ShakeView';
import { StatementField } from '@/components/StatementField';
import { useAppStore } from '@/lib/store';
import { ISInputs, validateIS } from '@/lib/validators';

export default function IncomeStatementScreen() {
  const router = useRouter();
  const practice = useAppStore((state) => state.practice);
  const startPractice = useAppStore((state) => state.startPractice);
  const recordIncomeStep = useAppStore((state) => state.recordIncomeStep);
  const lives = useAppStore((state) => state.progress.lives);

  const [inputs, setInputs] = useState<ISInputs>({ noChange: {} });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    if (!practice) {
      startPractice('easy');
    } else if (practice.income) {
      setInputs(practice.income);
    }
  }, [practice, startPractice]);

  const scenario = practice?.scenario;
  const prompt = practice?.prompt;

  const helpers = useMemo(() => {
    if (!scenario) {
      return null;
    }
    return {
      expectedPretax: -scenario.dep,
      expectedTaxes: -scenario.dep * scenario.taxRate,
      expectedNI: -scenario.dep * (1 - scenario.taxRate),
    };
  }, [scenario]);

  if (!practice || !scenario) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <Text className="text-base text-slate-600">Loading practice session…</Text>
      </View>
    );
  }

  const toggleNoChange = (field: keyof ISInputs) => {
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
    const result = validateIS(inputs, scenario);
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
    recordIncomeStep({
      ...inputs,
      pretax: result.data?.pretax,
      taxes: result.data?.taxes,
      ni: result.data?.ni,
    });
    setShowCheck(true);
    setTimeout(() => {
      setShowCheck(false);
      router.push('/practice/cashflow');
    }, 450);
  };

  return (
    <View className="flex-1 bg-surface">
      <ScrollView className="flex-1 px-5 pt-14">
        <LessonHeader step={1} totalSteps={4} lives={lives} />
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Prompt
        </Text>
        <Text className="mt-2 text-lg font-semibold text-ink">{prompt}</Text>
        <Text className="mt-1 text-sm text-slate-500">
          Tax rate: {(scenario.taxRate * 100).toFixed(0)}% · Depreciation: $
          {scenario.dep}
        </Text>

        {helpers ? (
          <View className="mt-4 rounded-3xl bg-white/70 p-4">
            <Text className="text-xs uppercase tracking-wider text-slate-400">
              Hints
            </Text>
            <Text className="mt-1 text-sm text-slate-600">
              Pretax should drop by {helpers.expectedPretax}. Taxes fall by{' '}
              {helpers.expectedTaxes}. Net income decreases by {helpers.expectedNI}.
            </Text>
          </View>
        ) : null}

        <ShakeView trigger={shakeKey} className="relative mt-6">
          <CheckFlash show={showCheck} message="Linked!" />
          <StatementField
            label="Revenue"
            value={inputs.revenue ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, revenue: value }))}
            noChange={inputs.noChange?.revenue}
            onToggleNoChange={() => toggleNoChange('revenue')}
            error={errors.revenue}
          />
          <StatementField
            label="COGS"
            value={inputs.cogs ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, cogs: value }))}
            noChange={inputs.noChange?.cogs}
            onToggleNoChange={() => toggleNoChange('cogs')}
            error={errors.cogs}
          />
          <StatementField
            label="Pre-tax Income"
            value={inputs.pretax ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, pretax: value }))}
            noChange={inputs.noChange?.pretax}
            onToggleNoChange={() => toggleNoChange('pretax')}
            error={errors.pretax}
          />
          <StatementField
            label="Taxes"
            value={inputs.taxes ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, taxes: value }))}
            noChange={inputs.noChange?.taxes}
            onToggleNoChange={() => toggleNoChange('taxes')}
            error={errors.taxes}
          />
          <StatementField
            label="Net Income"
            value={inputs.ni ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, ni: value }))}
            noChange={inputs.noChange?.ni}
            onToggleNoChange={() => toggleNoChange('ni')}
            error={errors.ni}
          />
        </ShakeView>

        <Button label="Submit income statement" className="mt-4 mb-12" onPress={handleSubmit} />
      </ScrollView>
    </View>
  );
}
