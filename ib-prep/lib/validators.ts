export type ISInputs = {
  revenue?: number | null;
  cogs?: number | null;
  pretax?: number | null;
  taxes?: number | null;
  ni?: number | null;
  noChange?: Record<string, boolean>;
};

export type CFInputs = {
  ni?: number | null;
  nonCash?: number | null;
  wc?: number | null;
  cfo?: number | null;
  cfi?: number | null;
  cff?: number | null;
  noChange?: Record<string, boolean>;
};

export type BSInputs = {
  cash?: number | null;
  oca?: number | null;
  lta?: number | null;
  stl?: number | null;
  debt?: number | null;
  re?: number | null;
  se?: number | null;
  noChange?: Record<string, boolean>;
};

export type ValidationError<TField extends string> = {
  field: TField;
  reason: string;
};

export type ValidationResult<TField extends string, TData = undefined> = {
  ok: boolean;
  errors: ValidationError<TField>[];
  data?: TData;
};

const EPSILON = 0.51;

function approxEqual(a: number, b: number, tolerance = EPSILON) {
  return Math.abs(a - b) <= tolerance;
}

function toNumber(value: number | string | null | undefined) {
  if (value == null || value === '') {
    return null;
  }
  const parsed = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(parsed)) {
    return null;
  }
  return parsed;
}

export function validateIS(
  inputs: ISInputs,
  scenario: { dep?: number; taxRate: number },
): ValidationResult<keyof ISInputs, { ni: number; pretax: number; taxes: number }> {
  const errors: ValidationError<keyof ISInputs>[] = [];
  const expectedDep = scenario.dep ?? 0;
  const expectedPretax = -expectedDep;
  const expectedTaxes = expectedPretax * scenario.taxRate;
  const expectedNI = expectedPretax - expectedTaxes;

  const rawValues: Record<'revenue' | 'cogs' | 'pretax' | 'taxes' | 'ni', number> = {
    revenue: toNumber(inputs.revenue) ?? 0,
    cogs: toNumber(inputs.cogs) ?? 0,
    pretax: toNumber(inputs.pretax) ?? 0,
    taxes: toNumber(inputs.taxes) ?? 0,
    ni: toNumber(inputs.ni) ?? 0,
  };

  const isNoChange = (field: keyof ISInputs) => inputs.noChange?.[field] === true;

  // Revenue & COGS should be unchanged
  (['revenue', 'cogs'] as Array<keyof typeof rawValues>).forEach((field) => {
    if (!isNoChange(field) && !approxEqual(rawValues[field] ?? 0, 0)) {
      errors.push({
        field,
        reason: 'Should remain unchanged for this scenario.',
      });
    }
  });

  if (isNoChange('pretax')) {
    errors.push({
      field: 'pretax',
      reason: 'Pretax income should decrease by the depreciation expense.',
    });
  } else if (!approxEqual(rawValues.pretax, expectedPretax)) {
    errors.push({
      field: 'pretax',
      reason: `Expect ${expectedPretax} given the depreciation hit.`,
    });
  }

  if (isNoChange('taxes')) {
    errors.push({
      field: 'taxes',
      reason: 'Taxes should fall because pretax income decreased.',
    });
  } else if (!approxEqual(rawValues.taxes, expectedTaxes)) {
    errors.push({
      field: 'taxes',
      reason: `Expect ${expectedTaxes} (pretax * tax rate).`,
    });
  }

  if (isNoChange('ni')) {
    errors.push({
      field: 'ni',
      reason: 'Net income should adjust for the depreciation after taxes.',
    });
  } else if (!approxEqual(rawValues.ni, expectedNI)) {
    errors.push({
      field: 'ni',
      reason: `Expect ${expectedNI} after taxes.`,
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    data: {
      pretax: rawValues.pretax ?? expectedPretax,
      taxes: rawValues.taxes ?? expectedTaxes,
      ni: rawValues.ni ?? expectedNI,
    },
  };
}

export function validateCF(
  cf: CFInputs,
  isOut: { ni: number },
  scenario: { dep?: number },
): ValidationResult<
  keyof CFInputs,
  { deltaCash: number; cfo: number; cfi: number; cff: number }
> {
  const errors: ValidationError<keyof CFInputs>[] = [];
  const raw: Record<'ni' | 'nonCash' | 'wc' | 'cfo' | 'cfi' | 'cff', number> = {
    ni: toNumber(cf.ni) ?? 0,
    nonCash: toNumber(cf.nonCash) ?? 0,
    wc: toNumber(cf.wc) ?? 0,
    cfo: toNumber(cf.cfo) ?? 0,
    cfi: toNumber(cf.cfi) ?? 0,
    cff: toNumber(cf.cff) ?? 0,
  };

  const isNoChange = (field: keyof CFInputs) => cf.noChange?.[field] === true;

  if (!approxEqual(raw.ni, isOut.ni)) {
    errors.push({
      field: 'ni',
      reason: `Should match net income from the income statement (${isOut.ni}).`,
    });
  }

  if (
    scenario.dep &&
    (!approxEqual(raw.nonCash, scenario.dep) || isNoChange('nonCash'))
  ) {
    errors.push({
      field: 'nonCash',
      reason: `Add back depreciation of ${scenario.dep}.`,
    });
  }

  const expectedCfo = raw.ni + raw.nonCash - raw.wc;
  if (!approxEqual(raw.cfo, expectedCfo)) {
    errors.push({
      field: 'cfo',
      reason: `CFO should equal NI + non-cash - ΔWC (${expectedCfo}).`,
    });
  }

  (['cfi', 'cff'] as Array<keyof typeof raw>).forEach((field) => {
    if (!isNoChange(field) && !approxEqual(raw[field] ?? 0, 0)) {
      errors.push({
        field,
        reason: 'No investing/financing impact expected here.',
      });
    }
  });

  const deltaCash = raw.cfo + raw.cfi + raw.cff;

  return {
    ok: errors.length === 0,
    errors,
    data: { deltaCash, cfo: raw.cfo, cfi: raw.cfi, cff: raw.cff },
  };
}

export function validateBS(
  bs: BSInputs,
  cfOut: { deltaCash: number; cfo: number; cfi: number; cff: number },
  linkages: { ni: number; scenario?: { dep?: number } },
): ValidationResult<keyof BSInputs, { balanced: boolean }> {
  const errors: ValidationError<keyof BSInputs>[] = [];
  const raw: Record<
    'cash' | 'oca' | 'lta' | 'stl' | 'debt' | 're' | 'se',
    number
  > = {
    cash: toNumber(bs.cash) ?? 0,
    oca: toNumber(bs.oca) ?? 0,
    lta: toNumber(bs.lta) ?? 0,
    stl: toNumber(bs.stl) ?? 0,
    debt: toNumber(bs.debt) ?? 0,
    re: toNumber(bs.re) ?? 0,
    se: toNumber(bs.se) ?? 0,
  };

  const isNoChange = (field: keyof BSInputs) => bs.noChange?.[field] === true;
  const scenarioDep = linkages.scenario?.dep ?? 0;

  if (!approxEqual(raw.cash, cfOut.deltaCash)) {
    errors.push({
      field: 'cash',
      reason: `Cash should change by ${cfOut.deltaCash} (CFO + CFI + CFF).`,
    });
  }

  if (
    scenarioDep &&
    (isNoChange('lta') || !approxEqual(raw.lta, -scenarioDep))
  ) {
    errors.push({
      field: 'lta',
      reason: `PP&E should fall by ${scenarioDep} due to depreciation.`,
    });
  }

  if (isNoChange('re') || !approxEqual(raw.re, linkages.ni)) {
    errors.push({
      field: 're',
      reason: `Retained earnings should move by net income (${linkages.ni}).`,
    });
  }

  (['oca', 'stl', 'debt', 'se'] as Array<keyof typeof raw>).forEach((field) => {
    if (!isNoChange(field) && !approxEqual(raw[field] ?? 0, 0)) {
      errors.push({
        field,
        reason: 'No change expected on this line.',
      });
    }
  });

  const assets = raw.cash + raw.oca + raw.lta;
  const liabilitiesEquity = raw.stl + raw.debt + raw.re + raw.se;
  const balanced = approxEqual(assets, liabilitiesEquity);

  if (!balanced) {
    errors.push({
      field: 'cash',
      reason: 'Balance sheet must balance: ΔAssets must equal ΔLiabilities + ΔEquity.',
    });
  }

  return { ok: errors.length === 0, errors, data: { balanced } };
}
