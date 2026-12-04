/** Niveau minimum pour obtenir chaque titre. L'index sert de clé i18n : profile.rank.<index> */
export const RANK_THRESHOLDS = [1, 10, 20, 30, 40, 50] as const;

export interface Rank {
  index: number;
  minLevel: number;
}

export function rankFor(level: number): Rank {
  let index = 0;
  RANK_THRESHOLDS.forEach((min, i) => {
    if (level >= min) index = i;
  });
  return { index, minLevel: RANK_THRESHOLDS[index] };
}

export function nextRankFor(level: number): Rank | null {
  const i = rankFor(level).index + 1;
  return i < RANK_THRESHOLDS.length ? { index: i, minLevel: RANK_THRESHOLDS[i] } : null;
}
