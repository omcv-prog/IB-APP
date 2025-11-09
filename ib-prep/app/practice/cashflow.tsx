import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { CheckFlash } from '@/components/CheckFlash';
import { LessonHeader } from '@/components/LessonHeader';
import { ShakeView } from '@/components/ShakeView';
import { StatementField } from '@/components/StatementField';
import { useAppStore } from '@/lib/store';
import { CFInputs, validateCF } from '@/lib/validators';

export default function CashFlowScreen() {
  const router = useRouter();
  const practice = useAppStore((state) => state.practice);
  const recordCashflowStep = useAppStore((state) => state.recordCashflowStep);
  const lives = useAppStore((state) => state.progress.lives);

  const [inputs, setInputs] = useState<CFInputs>({ noChange: {} });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    if (!practice?.income) {
      router.replace('/practice/income');
      return;
    }
    if (practice.cashflow) {
      setInputs(practice.cashflow);
    }
  }, [practice, router]);

  if (!practice || !practice.income) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <Text className="text-base text-slate-600">Please complete the income statement first.</Text>
      </View>
    );
  }

  const toggleNoChange = (field: keyof CFInputs) => {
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
    const result = validateCF(inputs, { ni: practice.income?.ni ?? 0 }, practice.scenario);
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
    recordCashflowStep({
      ...inputs,
      cfo: result.data?.cfo,
      cfi: result.data?.cfi,
      cff: result.data?.cff,
    });
    setShowCheck(true);
    setTimeout(() => {
      setShowCheck(false);
      router.push('/practice/balancesheet');
    }, 450);
  };

  return (
    <View className="flex-1 bg-surface">
      <ScrollView className="flex-1 px-5 pt-14">
        <LessonHeader step={2} totalSteps={4} lives={lives} />
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Cash flow statement
        </Text>
        <Text className="mt-2 text-sm text-slate-600">
          Carry forward net income, add back non-cash items, and balance the cash movements.
        </Text>

        <ShakeView trigger={shakeKey} className="relative mt-6">
          <CheckFlash show={showCheck} message="Cash reconciles!" />
          <StatementField
            label="Net Income"
            value={inputs.ni ?? practice.income?.ni ?? 0}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, ni: value }))}
            error={errors.ni}
          />
          <StatementField
            label="Non-cash charges"
            value={inputs.nonCash ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, nonCash: value }))}
            noChange={inputs.noChange?.nonCash}
            onToggleNoChange={() => toggleNoChange('nonCash')}
            error={errors.nonCash}
          />
          <StatementField
            label="Δ Working capital"
            value={inputs.wc ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, wc: value }))}
            noChange={inputs.noChange?.wc}
            onToggleNoChange={() => toggleNoChange('wc')}
            error={errors.wc}
          />
          <StatementField
            label="Cash flow from operations"
            value={inputs.cfo ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, cfo: value }))}
            error={errors.cfo}
          />
          <StatementField
            label="Cash flow from investing"
            value={inputs.cfi ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, cfi: value }))}
            noChange={inputs.noChange?.cfi}
            onToggleNoChange={() => toggleNoChange('cfi')}
            error={errors.cfi}
          />
          <StatementField
            label="Cash flow from financing"
            value={inputs.cff ?? null}
            onChangeValue={(value) => setInputs((prev) => ({ ...prev, cff: value }))}
            noChange={inputs.noChange?.cff}
            onToggleNoChange={() => toggleNoChange('cff')}
            error={errors.cff}
          />
        </ShakeView>

        <Button label="Submit cash flow statement" className="mt-4 mb-12" onPress={handleSubmit} />
      </ScrollView>
    </View>
  );
}
