const TEN_STEP_VALUES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
const TAX_VALUES = [0.2, 0.3, 0.4, 0.5, 0.6] as const;

export type DepreciationScenario = {
  dep: number;
  taxRate: number;
};

export function rand10to100(): number {
  return TEN_STEP_VALUES[Math.floor(Math.random() * TEN_STEP_VALUES.length)];
}

export function randTax(): number {
  return TAX_VALUES[Math.floor(Math.random() * TAX_VALUES.length)];
}

export function makeDepreciationScenario(): DepreciationScenario {
  return { dep: rand10to100(), taxRate: randTax() };
}

export function makePracticePrompt() {
  const scenario = makeDepreciationScenario();
  return {
    scenario,
    prompt: `How does $${scenario.dep} of depreciation affect the three statements assuming a ${
      scenario.taxRate * 100
    }% tax rate?`,
  };
}
