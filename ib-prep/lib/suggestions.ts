export type AccuracySample = {
  accuracy: number;
  updatedAt: string;
};

export type AccuracyBySubmodule = Record<string, AccuracySample>;

export function computeWeakTopics(
  accuracy: AccuracyBySubmodule,
  limit = 2,
): string[] {
  const entries = Object.entries(accuracy);
  if (!entries.length) {
    return [];
  }

  return entries
    .sort((a, b) => a[1].accuracy - b[1].accuracy)
    .slice(0, limit)
    .map(([submoduleId]) => submoduleId);
}

export function updateAccuracySample(
  target: AccuracyBySubmodule,
  submoduleId: string,
  correct: number,
  total: number,
) {
  if (total === 0) {
    return target;
  }
  const accuracy = Number(((correct / total) * 100).toFixed(1));
  return {
    ...target,
    [submoduleId]: { accuracy, updatedAt: new Date().toISOString() },
  };
}
