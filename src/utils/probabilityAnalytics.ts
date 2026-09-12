import { WixossCard } from '../types/wixoss';
import { WIXOSS_BOOSTER_SETS } from '../data/wixossSets';

export interface RarityRateSpec {
  rarity: string;
  label: string;
  fullName: string;
  color: string;
  bgColor: string;
  borderColor: string;
  isHit: boolean;
  // Official rate per 1 pack (8 cards total)
  officialCardsPerPack: number;
  // Official rate per box (14 packs / 112 cards)
  officialCardsPerBox: number;
  // Official rate per case (16 boxes / 224 packs / 1792 cards)
  officialCardsPerCase: number;
  // Description of official drop rate
  dropOddsDescription: string;
}

export const OFFICIAL_RARITY_SPECS: RarityRateSpec[] = [
  {
    rarity: 'UR',
    label: 'UR / 10th',
    fullName: 'Utopian Rare / 10th Gold (UR / LRP)',
    color: '#FBBF24',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-400/40',
    isHit: true,
    officialCardsPerPack: 0.0178, // ~0.25 per box
    officialCardsPerBox: 0.25,
    officialCardsPerCase: 4.0,
    dropOddsDescription: '1 in ~56 packs (2–6 per case)'
  },
  {
    rarity: 'UAR',
    label: 'UAR',
    fullName: 'Ultra Art Rare (UAR)',
    color: '#F472B6',
    bgColor: 'bg-pink-500/20',
    borderColor: 'border-pink-400/40',
    isHit: true,
    officialCardsPerPack: 0.0057, // ~0.08 per box (1 per case)
    officialCardsPerBox: 0.08,
    officialCardsPerCase: 1.0,
    dropOddsDescription: '1 in ~224 packs (0–2 per case)'
  },
  {
    rarity: 'SCR',
    label: 'SCR / SEC',
    fullName: 'Secret Rare (SCR / SEC)',
    color: '#F59E0B',
    bgColor: 'bg-amber-600/20',
    borderColor: 'border-amber-500/40',
    isHit: true,
    officialCardsPerPack: 0.0714, // 1.0 per box (1 in 14)
    officialCardsPerBox: 1.0,
    officialCardsPerCase: 7.5,
    dropOddsDescription: '1 per Box (5–10 per case)'
  },
  {
    rarity: 'SSR',
    label: 'SSR',
    fullName: 'Special Super Rare (SSR - All Star & Key)',
    color: '#F43F5E',
    bgColor: 'bg-rose-500/20',
    borderColor: 'border-rose-400/40',
    isHit: true,
    officialCardsPerPack: 0.0178, // ~0.25 per box
    officialCardsPerBox: 0.25,
    officialCardsPerCase: 3.0,
    dropOddsDescription: '0–1 per Box (2–4 per case)'
  },
  {
    rarity: 'DiR',
    label: 'DiR',
    fullName: 'Diva Rare (DiR)',
    color: '#EF4444',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-400/40',
    isHit: true,
    officialCardsPerPack: 0.0107, // ~0.15 per box
    officialCardsPerBox: 0.15,
    officialCardsPerCase: 2.0,
    dropOddsDescription: '1 in ~93 packs (1–3 per case)'
  },
  {
    rarity: 'SLR',
    label: 'SLR',
    fullName: 'Super LRIG Rare (SLR - Diva 10th Anniversary)',
    color: '#E11D48',
    bgColor: 'bg-rose-500/20',
    borderColor: 'border-rose-400/40',
    isHit: true,
    officialCardsPerPack: 0.142857, // 2 per box (14 packs)
    officialCardsPerBox: 2.0,
    officialCardsPerCase: 32.0,
    dropOddsDescription: '2 per Box • 32 per Case (1 in 7 packs)'
  },
  {
    rarity: 'FAR',
    label: 'FAR',
    fullName: 'Frame Rare / Full Art Rare (FAR - Recollect Selector)',
    color: '#FB7185',
    bgColor: 'bg-rose-500/20',
    borderColor: 'border-rose-400/40',
    isHit: true,
    officialCardsPerPack: 0.285714, // 4 per box (14 packs)
    officialCardsPerBox: 4.0,
    officialCardsPerCase: 64.0,
    dropOddsDescription: '4 per Box • 64 per Case (Recollect Selector)'
  },
  {
    rarity: 'P-ST',
    label: 'P-ST',
    fullName: 'Parallel Starter (P-ST - Recollect Selector)',
    color: '#34D399',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-400/40',
    isHit: true,
    officialCardsPerPack: 0.014286, // ~0.20 per box (1 in 5 boxes)
    officialCardsPerBox: 0.20,
    officialCardsPerCase: 3.2,
    dropOddsDescription: '0–1 per Box • 2–4 per Case'
  },
  {
    rarity: 'LRe',
    label: 'LRe',
    fullName: 'LRIG Rare Extra / Encore (LRe)',
    color: '#D946EF',
    bgColor: 'bg-fuchsia-500/20',
    borderColor: 'border-fuchsia-400/40',
    isHit: true,
    officialCardsPerPack: 0.0178, // ~0.25 per box
    officialCardsPerBox: 0.25,
    officialCardsPerCase: 4.5,
    dropOddsDescription: '1 in ~56 packs (3–6 per case)'
  },
  {
    rarity: 'PI',
    label: 'PI',
    fullName: 'Piece Rare (PI)',
    color: '#FB7185',
    bgColor: 'bg-rose-500/20',
    borderColor: 'border-rose-400/40',
    isHit: true,
    officialCardsPerPack: 0.2143, // 3.0 per box
    officialCardsPerBox: 3.0,
    officialCardsPerCase: 30.0,
    dropOddsDescription: '2–4 per Box (~1 in 4.7 packs)'
  },
  {
    rarity: 'LR',
    label: 'LR',
    fullName: 'LRIG Rare (LR)',
    color: '#A855F7',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-400/40',
    isHit: true,
    officialCardsPerPack: 0.3571, // 5.0 per box
    officialCardsPerBox: 5.0,
    officialCardsPerCase: 80.0,
    dropOddsDescription: '4–6 per Box (~1 in 2.8 packs)'
  },
  {
    rarity: 'SR',
    label: 'SR',
    fullName: 'Super Rare (SR / SRP)',
    color: '#3B82F6',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-400/40',
    isHit: true,
    officialCardsPerPack: 0.3571, // 5.0 per box
    officialCardsPerBox: 5.0,
    officialCardsPerCase: 80.0,
    dropOddsDescription: '4–6 per Box (~1 in 2.8 packs)'
  },
  {
    rarity: 'LC',
    label: 'LC',
    fullName: 'LRIG Common (LC)',
    color: '#8B5CF6',
    bgColor: 'bg-violet-500/20',
    borderColor: 'border-violet-400/40',
    isHit: false,
    officialCardsPerPack: 1.0, // Slot 7 (1 per pack)
    officialCardsPerBox: 14.0,
    officialCardsPerCase: 224.0,
    dropOddsDescription: '1 per Pack (Guaranteed Slot 7)'
  },
  {
    rarity: 'R',
    label: 'R',
    fullName: 'Rare (R)',
    color: '#06B6D4',
    bgColor: 'bg-cyan-500/20',
    borderColor: 'border-cyan-400/40',
    isHit: false,
    officialCardsPerPack: 2.0, // Slots 5 & 6 (2 per pack)
    officialCardsPerBox: 28.0,
    officialCardsPerCase: 448.0,
    dropOddsDescription: '2 per Pack (Guaranteed Slots 5–6)'
  },
  {
    rarity: 'TK',
    label: 'TK',
    fullName: 'Token / Craft / Coin (TK)',
    color: '#14B8A6',
    bgColor: 'bg-teal-500/20',
    borderColor: 'border-teal-400/40',
    isHit: false,
    officialCardsPerPack: 0.2, // ~2.8 per box
    officialCardsPerBox: 2.8,
    officialCardsPerCase: 44.8,
    dropOddsDescription: '~1 in 5 packs (Common pool)'
  },
  {
    rarity: 'C',
    label: 'C',
    fullName: 'Common (C)',
    color: '#64748B',
    bgColor: 'bg-slate-500/20',
    borderColor: 'border-slate-400/40',
    isHit: false,
    officialCardsPerPack: 3.8, // ~53.2 per box
    officialCardsPerBox: 53.2,
    officialCardsPerCase: 851.2,
    dropOddsDescription: '3–4 per Pack (Base slots 1–4)'
  }
];

export interface ProbabilityDistributionItem {
  rarity: string;
  label: string;
  fullName: string;
  color: string;
  bgColor: string;
  borderColor: string;
  isHit: boolean;
  actualCount: number;
  actualPercent: number;        // Percentage of total cards analyzed (0-100)
  officialPercent: number;      // Official theoretical drop rate % (0-100)
  officialExpectedCount: number;
  deltaCount: number;           // actualCount - officialExpectedCount
  deltaPercent: number;         // actualPercent - officialPercent
  varianceRatio: number;        // actual / expected ratio
  dropOddsDescription: string;
  actualOddsText: string;       // e.g. "1 in 12.5 packs"
}

export interface ProbabilityAnalyticsResult {
  totalCards: number;
  totalPacksEstimated: number;
  totalHitsCount: number;
  actualHitRatePercent: number;
  officialHitRatePercent: number;
  items: ProbabilityDistributionItem[];
  hitsOnlyItems: ProbabilityDistributionItem[];
  luckRating: {
    title: string;
    description: string;
    color: string;
    badgeBg: string;
    diffPercent: number;
  };
}

/**
 * Compute detailed probability comparison between actual pulled rarity counts and official set drop rates
 */
export function calculateProbabilityDistribution(
  rarityCounts: Record<string, number>,
  totalPacksParam?: number
): ProbabilityAnalyticsResult {
  // Normalize rarities: merge aliases
  const counts: Record<string, number> = {
    UR: (rarityCounts.UR || 0) + (rarityCounts.LRP || 0),
    UAR: rarityCounts.UAR || 0,
    SCR: (rarityCounts.SCR || 0) + (rarityCounts.SEC || 0),
    DiR: rarityCounts.DiR || 0,
    SLR: rarityCounts.SLR || 0,
    FAR: rarityCounts.FAR || 0,
    LRe: rarityCounts.LRe || 0,
    PI: rarityCounts.PI || 0,
    LR: rarityCounts.LR || 0,
    SR: (rarityCounts.SR || 0) + (rarityCounts.SRP || 0),
    LC: rarityCounts.LC || 0,
    R: rarityCounts.R || 0,
    TK: rarityCounts.TK || 0,
    C: rarityCounts.C || 0
  };

  const totalCards = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const totalPacks = totalPacksParam && totalPacksParam > 0
    ? totalPacksParam
    : Math.max(1, Math.round(totalCards / 8));

  // Compute official expected totals
  const totalOfficialCardsPerPack = OFFICIAL_RARITY_SPECS.reduce(
    (sum, spec) => sum + spec.officialCardsPerPack,
    0
  );

  const officialHitCardsPerPack = OFFICIAL_RARITY_SPECS
    .filter(s => s.isHit)
    .reduce((sum, s) => sum + s.officialCardsPerPack, 0);

  const officialHitRatePercent = (officialHitCardsPerPack / totalOfficialCardsPerPack) * 100;

  let totalHitsCount = 0;

  const items: ProbabilityDistributionItem[] = OFFICIAL_RARITY_SPECS.map(spec => {
    const actualCount = counts[spec.rarity] || 0;
    if (spec.isHit) {
      totalHitsCount += actualCount;
    }

    const actualPercent = totalCards > 0 ? (actualCount / totalCards) * 100 : 0;
    const officialPercent = (spec.officialCardsPerPack / totalOfficialCardsPerPack) * 100;
    const officialExpectedCount = totalPacks * spec.officialCardsPerPack;
    const deltaCount = actualCount - officialExpectedCount;
    const deltaPercent = actualPercent - officialPercent;
    const varianceRatio = officialExpectedCount > 0 ? actualCount / officialExpectedCount : 1;

    const actualPacksPerPull = actualCount > 0 ? (totalPacks / actualCount).toFixed(1) : '—';
    const actualOddsText = actualCount > 0 ? `1 in ${actualPacksPerPull} packs` : '0 pulled';

    return {
      rarity: spec.rarity,
      label: spec.label,
      fullName: spec.fullName,
      color: spec.color,
      bgColor: spec.bgColor,
      borderColor: spec.borderColor,
      isHit: spec.isHit,
      actualCount,
      actualPercent: Number(actualPercent.toFixed(2)),
      officialPercent: Number(officialPercent.toFixed(2)),
      officialExpectedCount: Number(officialExpectedCount.toFixed(2)),
      deltaCount: Number(deltaCount.toFixed(2)),
      deltaPercent: Number(deltaPercent.toFixed(2)),
      varianceRatio: Number(varianceRatio.toFixed(2)),
      dropOddsDescription: spec.dropOddsDescription,
      actualOddsText
    };
  });

  // Hits-Only Distribution (re-normalized to 100% of hit pool)
  const totalHitCards = items.filter(i => i.isHit).reduce((sum, i) => sum + i.actualCount, 0);
  const totalOfficialHitRate = OFFICIAL_RARITY_SPECS
    .filter(s => s.isHit)
    .reduce((sum, s) => sum + s.officialCardsPerPack, 0);

  const hitsOnlyItems: ProbabilityDistributionItem[] = items
    .filter(i => i.isHit)
    .map(hitItem => {
      const spec = OFFICIAL_RARITY_SPECS.find(s => s.rarity === hitItem.rarity)!;
      const hitActualPercent = totalHitCards > 0 ? (hitItem.actualCount / totalHitCards) * 100 : 0;
      const hitOfficialPercent = (spec.officialCardsPerPack / totalOfficialHitRate) * 100;

      return {
        ...hitItem,
        actualPercent: Number(hitActualPercent.toFixed(2)),
        officialPercent: Number(hitOfficialPercent.toFixed(2)),
        deltaPercent: Number((hitActualPercent - hitOfficialPercent).toFixed(2))
      };
    });

  const actualHitRatePercent = totalCards > 0 ? (totalHitsCount / totalCards) * 100 : 0;

  // Luck Rating calculation
  const hitDeltaPercent = actualHitRatePercent - officialHitRatePercent;
  let luckRating: ProbabilityAnalyticsResult['luckRating'];

  if (hitDeltaPercent >= 4.0) {
    luckRating = {
      title: 'GOD TIER RNG',
      description: `Incredible fortune! Pulled +${hitDeltaPercent.toFixed(1)}% extra foil hits above official set rates.`,
      color: 'text-amber-300',
      badgeBg: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
      diffPercent: Number(hitDeltaPercent.toFixed(1))
    };
  } else if (hitDeltaPercent >= 1.5) {
    luckRating = {
      title: 'LUCKY PULLS',
      description: `Great roll! Yielding +${hitDeltaPercent.toFixed(1)}% above expected drop probabilities.`,
      color: 'text-emerald-300',
      badgeBg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
      diffPercent: Number(hitDeltaPercent.toFixed(1))
    };
  } else if (hitDeltaPercent >= -1.5) {
    luckRating = {
      title: 'ON-RATE (BALANCED)',
      description: `Very close to official Takara Tomy mathematical probabilities (${hitDeltaPercent >= 0 ? '+' : ''}${hitDeltaPercent.toFixed(1)}%).`,
      color: 'text-indigo-300',
      badgeBg: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300',
      diffPercent: Number(hitDeltaPercent.toFixed(1))
    };
  } else {
    luckRating = {
      title: 'BELOW AVERAGE',
      description: `Currently ${Math.abs(hitDeltaPercent).toFixed(1)}% below official foil rate. Keep opening for rate normalization!`,
      color: 'text-sky-300',
      badgeBg: 'bg-sky-500/20 border-sky-500/40 text-sky-300',
      diffPercent: Number(hitDeltaPercent.toFixed(1))
    };
  }

  return {
    totalCards,
    totalPacksEstimated: totalPacks,
    totalHitsCount,
    actualHitRatePercent: Number(actualHitRatePercent.toFixed(2)),
    officialHitRatePercent: Number(officialHitRatePercent.toFixed(2)),
    items,
    hitsOnlyItems,
    luckRating
  };
}

/**
 * Derive full lifetime rarity counts from user collection by looking up all cards in database
 */
export function deriveRarityCountsFromCollection(collection: Record<string, number>): Record<string, number> {
  const rarityCounts: Record<string, number> = {
    C: 0, TK: 0, R: 0, LC: 0, SR: 0, LR: 0, PI: 0, LRe: 0, UAR: 0, SCR: 0, SEC: 0, DiR: 0, UR: 0, LRP: 0, SRP: 0
  };

  const cardMap = new Map<string, WixossCard>();
  for (const set of WIXOSS_BOOSTER_SETS) {
    for (const card of set.cards) {
      if (card.id) cardMap.set(card.id, card);
      if (card.code) cardMap.set(card.code, card);
    }
  }

  for (const [cardId, count] of Object.entries(collection)) {
    if (count <= 0) continue;
    const card = cardMap.get(cardId);
    if (card && card.rarity) {
      rarityCounts[card.rarity] = (rarityCounts[card.rarity] || 0) + count;
    }
  }

  return rarityCounts;
}
