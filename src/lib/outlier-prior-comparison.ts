/**
 * Plan 03 — Deterministic Feed-Lab Pods Exploration Comparison Utility.
 *
 * Compares cold-start Pods exploration ranking with `outlier_prior_weight = 0.0`
 * (baseline) vs `0.15` (Plan 03) on a frozen corpus snapshot using the exact
 * shrinkage formula implemented in CMS `src/intelligence/value.go`.
 */

export interface FrozenPodsCandidate {
  id: string;
  title: string;
  baseValue: number; // [0, 1] without outlier prior
  impressions: number;
  exploreImpressionTarget: number;
  outlierMultiplier: number | null;
  sampleSize: number;
}

export interface RankedComparisonRow {
  id: string;
  title: string;
  baselineScore: number;
  weightedScore: number;
  outlierLift: number;
  baselineRank: number;
  weightedRank: number;
  rankDelta: number; // positive = moved up
}

export interface OutlierPriorComparisonReport {
  baselineWeight: number;
  treatmentWeight: number;
  k: number;
  minSampleSize: number;
  rows: RankedComparisonRow[];
}

const CONFIDENCE_HALF_IMPRESSIONS = 50;

export function computeOutlierPriorScore(
  outlierMultiplier: number | null,
  sampleSize: number,
  k = 1.5,
  minSampleSize = 5,
): number {
  if (outlierMultiplier == null || sampleSize < minSampleSize || outlierMultiplier <= 1.0) {
    return 0;
  }
  const excess = Math.log1p(Math.max(0, outlierMultiplier - 1.0));
  return excess / (excess + (k > 0 ? k : 1.5));
}

export function comparePodsOutlierPriorSnapshot(
  candidates: FrozenPodsCandidate[],
  opts: { baselineWeight?: number; treatmentWeight?: number; k?: number; minSampleSize?: number } = {},
): OutlierPriorComparisonReport {
  const baselineWeight = opts.baselineWeight ?? 0.0;
  const treatmentWeight = opts.treatmentWeight ?? 0.15;
  const k = opts.k ?? 1.5;
  const minSampleSize = opts.minSampleSize ?? 5;

  const scoreItem = (c: FrozenPodsCandidate, weight: number) => {
    const confidence = c.impressions / (c.impressions + CONFIDENCE_HALF_IMPRESSIONS);
    const exploring = c.impressions < c.exploreImpressionTarget;
    const prior = exploring
      ? computeOutlierPriorScore(c.outlierMultiplier, c.sampleSize, k, minSampleSize)
      : 0;
    const lift = exploring && weight > 0 ? weight * prior * (1 - confidence) : 0;
    const score = Math.min(1, Math.max(0, c.baseValue + lift));
    return { score, lift };
  };

  const baselineSorted = [...candidates]
    .map((c) => ({ c, ...scoreItem(c, baselineWeight) }))
    .sort((a, b) => b.score - a.score);
  const treatmentSorted = [...candidates]
    .map((c) => ({ c, ...scoreItem(c, treatmentWeight) }))
    .sort((a, b) => b.score - a.score);

  const baselineRankById = new Map(baselineSorted.map((row, idx) => [row.c.id, idx + 1]));
  const baselineScoreById = new Map(baselineSorted.map((row) => [row.c.id, row.score]));

  const rows: RankedComparisonRow[] = treatmentSorted.map((row, idx) => {
    const weightedRank = idx + 1;
    const baselineRank = baselineRankById.get(row.c.id) ?? weightedRank;
    return {
      id: row.c.id,
      title: row.c.title,
      baselineScore: baselineScoreById.get(row.c.id) ?? row.c.baseValue,
      weightedScore: row.score,
      outlierLift: row.lift,
      baselineRank,
      weightedRank,
      rankDelta: baselineRank - weightedRank,
    };
  });

  return { baselineWeight, treatmentWeight, k, minSampleSize, rows };
}
