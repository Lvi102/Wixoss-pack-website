import { WixossCard, CustomPackConfig, CardType, CardRarity, BoosterSet } from '../types/wixoss';
import { WIXOSS_BOOSTER_SETS } from '../data/wixossSets';

export interface ArtistInfo {
  name: string;
  cardCount: number;
  sampleCards: WixossCard[];
}

/**
 * Returns all unique cards across all booster sets.
 */
export function getAllAvailableCards(): WixossCard[] {
  const cardMap = new Map<string, WixossCard>();
  
  for (const set of WIXOSS_BOOSTER_SETS) {
    if (!set.cards) continue;
    for (const card of set.cards) {
      if (!cardMap.has(card.id)) {
        cardMap.set(card.id, card);
      }
    }
  }
  
  return Array.from(cardMap.values());
}

/**
 * Extracts and sorts all unique artists with their card counts.
 */
export function getAllArtistsWithCounts(): ArtistInfo[] {
  const allCards = getAllAvailableCards();
  const artistMap = new Map<string, { count: number; samples: WixossCard[] }>();

  for (const card of allCards) {
    const rawArtist = (card.artCredit || '').trim();
    if (!rawArtist || rawArtist === '-' || rawArtist.toLowerCase() === 'none') {
      continue;
    }
    
    // Normalize artist name
    const artistName = rawArtist;
    const existing = artistMap.get(artistName) || { count: 0, samples: [] };
    existing.count += 1;
    if (existing.samples.length < 3) {
      existing.samples.push(card);
    }
    artistMap.set(artistName, existing);
  }

  const result: ArtistInfo[] = [];
  artistMap.forEach((val, key) => {
    result.push({
      name: key,
      cardCount: val.count,
      sampleCards: val.samples
    });
  });

  // Sort descending by card count, then alphabetical
  result.sort((a, b) => b.cardCount - a.cardCount || a.name.localeCompare(b.name));
  return result;
}

/**
 * Filter card pool according to custom pack criteria.
 */
export function filterCardsForCustomPack(
  config: CustomPackConfig,
  allCardsPool?: WixossCard[]
): WixossCard[] {
  let pool = allCardsPool || getAllAvailableCards();

  // 1. Source Set Filter
  if (config.sourceSetId && config.sourceSetId !== 'all') {
    const targetSet = WIXOSS_BOOSTER_SETS.find(s => s.id === config.sourceSetId);
    if (targetSet && targetSet.cards) {
      pool = targetSet.cards;
    }
  }

  // 2. Card Type Filter
  if (config.allowedTypes && config.allowedTypes.length > 0) {
    const typeSet = new Set(config.allowedTypes);
    pool = pool.filter(c => typeSet.has(c.type));
  }

  // 3. Rarity Filter
  if (config.allowedRarities && config.allowedRarities.length > 0) {
    const raritySet = new Set(config.allowedRarities);
    pool = pool.filter(c => raritySet.has(c.rarity));
  }

  // 4. Artist Filter
  if (config.allowedArtists && config.allowedArtists.length > 0) {
    const artistSet = new Set(config.allowedArtists.map(a => a.toLowerCase().trim()));
    pool = pool.filter(c => {
      if (!c.artCredit) return false;
      const creditLower = c.artCredit.toLowerCase().trim();
      // Exact or partial match
      return Array.from(artistSet).some(a => creditLower.includes(a) || a.includes(creditLower));
    });
  }

  // 5. Color Filter
  if (config.colorFilter && config.colorFilter !== 'all') {
    pool = pool.filter(c => c.color.toLowerCase().includes(config.colorFilter!.toLowerCase()));
  }

  return pool;
}

const RARITY_CLIMAX_WEIGHT: Record<string, number> = {
  UR: 100,
  UAR: 95,
  SEC: 90,
  SCR: 90,
  DiR: 85,
  LRP: 80,
  SRP: 75,
  SLR: 72,
  FAR: 70,
  LRe: 68,
  SSR: 65,
  LR: 60,
  SR: 50,
  PI: 45,
  LC: 35,
  R: 25,
  'P-ST': 20,
  C: 10,
  TK: 5,
  COIN: 5,
};

/**
 * Generates an opened custom booster pack containing exact configured number of cards.
 * Builds the custom card pool of poolSize (with handpicked slots and filtered pool),
 * and draws the configured cardsToOpen (default: 8 cards, official booster standard)
 * with the highest rarity organized in the final slot for thrilling climax.
 */
export function openCustomPack(
  config: CustomPackConfig,
  allCardsPool?: WixossCard[]
): WixossCard[] {
  const allCards = allCardsPool || getAllAvailableCards();
  let filtered = filterCardsForCustomPack(config, allCards);
  let basePool = filtered.length > 0 ? filtered : allCards;

  // The total card pool size (e.g. 50, 100, 200, 300)
  const poolSize = Math.max(1, Math.min(300, config.cardPoolSize || config.poolLimit || config.cardsPerPack || 50));
  
  if (basePool.length > poolSize) {
    basePool = basePool.slice(0, poolSize);
  }

  // 1. Build the full card pool of size poolSize
  const completePool: WixossCard[] = [];
  const cardMap = new Map<string, WixossCard>();
  allCards.forEach(c => cardMap.set(c.id, c));

  // Include hand-picked cards first
  if (config.selectedCardIds && config.selectedCardIds.length > 0) {
    for (let slotIdx = 0; slotIdx < config.selectedCardIds.length; slotIdx++) {
      const cardId = config.selectedCardIds[slotIdx];
      const found = cardMap.get(cardId);
      if (found) {
        const cardClone = { ...found };
        const chosenRarity =
          config.cardRarityOverrides?.[`slot_${slotIdx}`] ||
          config.cardRarityOverrides?.[cardId] ||
          (config.slotRarities?.[slotIdx] && config.slotRarities[slotIdx] !== 'ANY' ? config.slotRarities[slotIdx] : undefined);

        if (chosenRarity && chosenRarity !== 'ANY') {
          cardClone.rarity = chosenRarity as CardRarity;
        }
        completePool.push(cardClone);
        if (completePool.length >= poolSize) break;
      }
    }
  }

  // Fill remaining slots of the card pool up to poolSize
  if (completePool.length < poolSize) {
    const pulledIds = new Set(completePool.map(c => c.id));
    const poolWithoutPulled = basePool.filter(c => !pulledIds.has(c.id));
    const candidatePool = poolWithoutPulled.length > 0 ? poolWithoutPulled : basePool;
    const availableIndices = Array.from({ length: candidatePool.length }, (_, i) => i);
    const needed = poolSize - completePool.length;

    for (let i = 0; i < needed; i++) {
      const currentSlotIndex = completePool.length;
      const targetSlotRarity = config.slotRarities?.[currentSlotIndex];

      let pickedCard: WixossCard | null = null;
      if (targetSlotRarity && targetSlotRarity !== 'ANY') {
        const matching = candidatePool.filter(c => c.rarity === targetSlotRarity);
        if (matching.length > 0) {
          pickedCard = { ...matching[Math.floor(Math.random() * matching.length)] };
        } else {
          const globalMatching = allCards.filter(c => c.rarity === targetSlotRarity);
          if (globalMatching.length > 0) {
            pickedCard = { ...globalMatching[Math.floor(Math.random() * globalMatching.length)] };
          }
        }
      }

      if (!pickedCard) {
        if (availableIndices.length > 0) {
          const pickPos = Math.floor(Math.random() * availableIndices.length);
          const chosenIndex = availableIndices.splice(pickPos, 1)[0];
          pickedCard = { ...candidatePool[chosenIndex] };
        } else {
          const randomIdx = Math.floor(Math.random() * candidatePool.length);
          pickedCard = { ...candidatePool[randomIdx] };
        }
      }

      if (targetSlotRarity && targetSlotRarity !== 'ANY') {
        pickedCard.rarity = targetSlotRarity as CardRarity;
      }

      const slotOverride = config.cardRarityOverrides?.[`slot_${currentSlotIndex}`];
      if (slotOverride) {
        pickedCard.rarity = slotOverride;
      }

      completePool.push(pickedCard);
    }
  }

  // 2. Determine number of cards to open in this pack:
  // Default is 8 cards (official WIXOSS booster standard), or configured cardsToOpen, capped at poolSize
  const targetOpenCount = Math.max(1, Math.min(poolSize, config.cardsToOpen || Math.min(8, poolSize)));

  // If opening the entire pool:
  if (targetOpenCount >= completePool.length) {
    const allDrawn = [...completePool];
    allDrawn.sort((a, b) => (RARITY_CLIMAX_WEIGHT[a.rarity] || 0) - (RARITY_CLIMAX_WEIGHT[b.rarity] || 0));
    return allDrawn;
  }

  // 3. Draw targetOpenCount cards from the card pool
  const drawnIndices = new Set<number>();
  const drawnCards: WixossCard[] = [];

  // Guarantee high rarity if requested
  if (config.guaranteeHighRarity) {
    const highIndices: number[] = [];
    completePool.forEach((c, idx) => {
      if ((RARITY_CLIMAX_WEIGHT[c.rarity] || 0) >= 50) {
        highIndices.push(idx);
      }
    });

    if (highIndices.length > 0) {
      const luckyIdx = highIndices[Math.floor(Math.random() * highIndices.length)];
      drawnIndices.add(luckyIdx);
      drawnCards.push({ ...completePool[luckyIdx] });
    }
  }

  // Pick remaining cards from pool
  const remainingPoolIndices = Array.from({ length: completePool.length }, (_, i) => i)
    .filter(i => !drawnIndices.has(i));

  while (drawnCards.length < targetOpenCount && remainingPoolIndices.length > 0) {
    const randPos = Math.floor(Math.random() * remainingPoolIndices.length);
    const chosenPoolIdx = remainingPoolIndices.splice(randPos, 1)[0];
    drawnCards.push({ ...completePool[chosenPoolIdx] });
  }

  // Fallback if needed
  while (drawnCards.length < targetOpenCount) {
    const randPoolIdx = Math.floor(Math.random() * completePool.length);
    drawnCards.push({ ...completePool[randPoolIdx] });
  }

  // Sort cards ascending by rarity weight so the highest rarity / climax card is revealed last!
  drawnCards.sort((a, b) => (RARITY_CLIMAX_WEIGHT[a.rarity] || 0) - (RARITY_CLIMAX_WEIGHT[b.rarity] || 0));

  return drawnCards;
}

/**
 * Opens a batch of custom packs (e.g. 5 packs or 10 packs).
 */
export function openBatchCustomPacks(
  config: CustomPackConfig,
  packCount: number,
  allCardsPool?: WixossCard[]
): {
  packs: WixossCard[][];
  allCards: WixossCard[];
  topHits: WixossCard[];
} {
  const packs: WixossCard[][] = [];
  const allCards: WixossCard[] = [];

  for (let p = 0; p < packCount; p++) {
    const pack = openCustomPack(config, allCardsPool);
    packs.push(pack);
    allCards.push(...pack);
  }

  const topHits = allCards
    .filter(c => (RARITY_CLIMAX_WEIGHT[c.rarity] || 0) >= 50)
    .sort((a, b) => (RARITY_CLIMAX_WEIGHT[b.rarity] || 0) - (RARITY_CLIMAX_WEIGHT[a.rarity] || 0))
    .slice(0, 12);

  return { packs, allCards, topHits };
}

// ---------------------------------------------------------------------------
// PRESETS
// ---------------------------------------------------------------------------

export const DEFAULT_CUSTOM_PACK_PRESETS: CustomPackConfig[] = [
  {
    id: 'preset-5-card-small',
    name: '5 Card (Small Pack)',
    description: 'Mini booster: 5 card pack and 100 in card pool with guaranteed climax foil card.',
    cardsPerPack: 100,
    cardPoolSize: 100,
    cardsToOpen: 5,
    poolLimit: 100,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-pink-500 via-rose-500 to-amber-500',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-7-card-old',
    name: '7 Card (Vintage ver Selector)',
    description: 'Vintage ver Selector: 7 card pack and 200 in card pool from classic eras.',
    cardsPerPack: 200,
    cardPoolSize: 200,
    cardsToOpen: 7,
    poolLimit: 200,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-amber-500 via-orange-600 to-yellow-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-8-card-normal',
    name: '8 Card (New Pack ver)',
    description: 'New Pack ver: 8 card pack and 200 in card pool with guaranteed foil hit.',
    cardsPerPack: 200,
    cardPoolSize: 200,
    cardsToOpen: 8,
    poolLimit: 200,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-indigo-600 via-purple-600 to-cyan-500',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-20-card-cube',
    name: '20 Card (Cube Pack)',
    description: 'Cube Pack: 20 card pack and 300 in card pool across LRIGs, SIGNI, Spells, and Pieces.',
    cardsPerPack: 300,
    cardPoolSize: 300,
    cardsToOpen: 20,
    poolLimit: 300,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-cyan-500 via-blue-600 to-indigo-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-30-card-cube-plus',
    name: '30 Card (Cube Pack+)',
    description: 'Cube Pack+: 30 card pack and 300 in card pool with high variety and enhanced foil distribution.',
    cardsPerPack: 300,
    cardPoolSize: 300,
    cardsToOpen: 30,
    poolLimit: 300,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-emerald-500 via-teal-600 to-cyan-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-40-card-cube-plus-plus',
    name: '40 Card (Cube Pack++)',
    description: 'Cube Pack++: 40 card pack and 300 in card pool — full deck experience in one booster!',
    cardsPerPack: 300,
    cardPoolSize: 300,
    cardsToOpen: 40,
    poolLimit: 300,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-amber-400 via-rose-500 to-indigo-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-handpicked-divas',
    name: '🌟 Hand-Picked Secret Showcase',
    description: 'Pre-selected hand-picked pack with 5 iconic master cards across WIXOSS! You can customize each slot or replace cards with your dream picks.',
    cardsPerPack: 50,
    cardPoolSize: 50,
    cardsToOpen: 5,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    selectedCardIds: [
      'WX24-P1-SLR01',
      'WXDi-D03-004S',
      'WX24-P1-SLR02',
      'WXDi-D04-002S',
      'WX24-P1-017P'
    ],
    cardRarityOverrides: {
      'slot_0': 'SLR',
      'slot_1': 'UR',
      'slot_2': 'SEC',
      'slot_3': 'DiR',
      'slot_4': 'FAR'
    },
    packMode: 'hybrid',
    themeColor: 'from-amber-500 via-rose-500 to-indigo-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-far-showcase',
    name: '🎨 Stirred & Recollect FAR Showcase',
    description: 'Special pack containing Full Art Rare (FAR) cards illustrated by legendary artists (いとうのいぢ, トリダモノ, あらいずみるい, 藤真拓哉, 村上ゆいち, かわすみ, さらちよみ, etc.)',
    cardsPerPack: 100,
    cardPoolSize: 100,
    cardsToOpen: 5,
    poolLimit: 100,
    allowedTypes: [],
    allowedRarities: ['FAR'],
    allowedArtists: [],
    sourceSetId: 'wx24-p1',
    themeColor: 'from-fuchsia-600 via-pink-600 to-amber-500',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-lrig-climax',
    name: 'Pure LRIG Climax Pack',
    description: 'High-energy 8-card booster featuring only LRIG avatars with premier holographic LR, SLR, DiR, and Secret finishes',
    cardsPerPack: 100,
    cardPoolSize: 100,
    cardsToOpen: 8,
    poolLimit: 100,
    allowedTypes: ['LRIG'],
    allowedRarities: ['LR', 'SLR', 'LRe', 'LRP', 'DiR', 'SCR', 'SEC', 'UR'],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-indigo-600 via-purple-600 to-cyan-500',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-fan-favorite-artists',
    name: '✨ Fan-Favorite Artists Spotlight',
    description: 'Spotlight booster featuring cards illustrated by beloved master artists: かわすみ, トリダモノ, keypot, さらちよみ, and 村上ゆいち',
    cardsPerPack: 100,
    cardPoolSize: 100,
    cardsToOpen: 7,
    poolLimit: 100,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: ['かわすみ', 'トリダモノ', 'keypot', 'さらちよみ', '村上ゆいち', 'イチゼン'],
    sourceSetId: 'all',
    themeColor: 'from-emerald-500 via-teal-600 to-cyan-600',
    guaranteeHighRarity: false
  },
  {
    id: 'preset-spells-arts',
    name: '⚡ Spells & Arts Tactical Pack',
    description: 'Tactical booster dedicated to Spells, Arts, and Piece cards for instant tactical superiority in battle',
    cardsPerPack: 100,
    cardPoolSize: 100,
    cardsToOpen: 8,
    poolLimit: 100,
    allowedTypes: ['SPELL', 'ARTS', 'PIECE'],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-amber-600 via-orange-600 to-rose-600',
    guaranteeHighRarity: false
  },
  {
    id: 'preset-ultra-secrets',
    name: '🌟 10th Gold & Secret God Pack',
    description: 'Pure luxury: Every card is an ultra-rare Secret, Ultra Rare Pure Gold UR, DiR, or Phantom Secret (???)',
    cardsPerPack: 50,
    cardPoolSize: 50,
    cardsToOpen: 5,
    poolLimit: 50,
    allowedTypes: [],
    allowedRarities: ['UR', 'UAR', 'SEC', 'SCR', 'DiR', '???'],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-yellow-400 via-amber-500 to-orange-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-300-master-collection',
    name: '🏛️ 300-Card Grand Showcase Mega Pack',
    description: 'The ultimate 300-card mega draft pack! Pull up to 300 cards spanning all WIXOSS sets, rarities, and artists with guaranteed climax foiling.',
    cardsPerPack: 300,
    cardPoolSize: 300,
    cardsToOpen: 20,
    poolLimit: 300,
    allowedTypes: [],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-amber-400 via-rose-500 to-indigo-600',
    guaranteeHighRarity: true
  },
  {
    id: 'preset-code-pack',
    name: '💻 Code Protocol & Cyber Matrix Pack',
    description: 'High-tech archetype booster featuring Code Art, Code Anti, Code Piruluk, and cyberspace electronics SIGNI & LRIGs with guaranteed climax foil.',
    cardsPerPack: 50,
    cardPoolSize: 50,
    cardsToOpen: 8,
    poolLimit: 50,
    allowedTypes: ['LRIG', 'SIGNI', 'SPELL'],
    allowedRarities: [],
    allowedArtists: [],
    sourceSetId: 'all',
    themeColor: 'from-cyan-500 via-blue-600 to-indigo-900',
    guaranteeHighRarity: true,
    selectedCardIds: [
      'WX01-005', 'WX01-015', 'WX01-016', 'WX01-017', 'WX01-031',
      'WX01-044', 'WX01-075', 'WX01-076', 'WX01-077', 'WX01-078',
      'WX01-079', 'WX01-081', 'WX01-082', 'WX01-110', 'WX02-035',
      'WX02-036', 'WX02-042', 'WX02-043', 'WX02-058', 'WX02-069',
      'WX02-071', 'WX02-072', 'WX02-073', 'WX24-P1-013S', 'WX24-D3-004S',
      'WX24-P1-013', 'WX24-P1-WX01-005', 'WX24-P1-WX01-031', 'WX24-P1-WX03-020', 'WX24-D3-001P',
      'WX24-D3-002P', 'WX24-D3-003P', 'WXDi-P08-070', 'WXDi-P08-084'
    ],
    packMode: 'hybrid'
  },
];

const LOCAL_STORAGE_KEY = 'wixoss_custom_pack_presets';

export function getSavedCustomPresets(): CustomPackConfig[] {
  if (typeof window === 'undefined') return DEFAULT_CUSTOM_PACK_PRESETS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOM_PACK_PRESETS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Keep all user-created presets (id starting with custom-preset-)
      const customUserPresets = parsed.filter((p: CustomPackConfig) => p.id?.startsWith('custom-preset-'));
      // Return fresh defaults combined with user-created presets
      return [...DEFAULT_CUSTOM_PACK_PRESETS, ...customUserPresets];
    }
  } catch (e) {
    console.error('Failed to load custom pack presets:', e);
  }
  return DEFAULT_CUSTOM_PACK_PRESETS;
}

export function saveCustomPreset(preset: CustomPackConfig): CustomPackConfig[] {
  const current = getSavedCustomPresets();
  const existingIdx = current.findIndex(p => p.id === preset.id);
  let updated: CustomPackConfig[];
  
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = preset;
  } else {
    updated = [preset, ...current];
  }

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save custom pack preset:', e);
  }
  return updated;
}

export function deleteCustomPreset(presetId: string): CustomPackConfig[] {
  const current = getSavedCustomPresets();
  const updated = current.filter(p => p.id !== presetId);
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to delete custom pack preset:', e);
  }
  return updated;
}

// ==========================================
// PACK CODE SHARING SYSTEM (EXPORT & IMPORT)
// ==========================================

export interface CompactPackCodeData {
  v: number; // version (1)
  name: string;
  desc?: string;
  pool?: number;
  open?: number;
  types?: CardType[];
  rarities?: CardRarity[];
  artists?: string[];
  set?: string;
  color?: string;
  theme?: string;
  hit?: boolean;
  cards?: string[];
  mode?: 'filter' | 'exact' | 'hybrid';
}

/**
 * Generate a shareable base64 string code (e.g. WIXPACK-...) for any CustomPackConfig
 */
export function encodePackToCode(config: CustomPackConfig): string {
  try {
    const compact: CompactPackCodeData = {
      v: 1,
      name: config.name || 'Custom Pack',
      desc: config.description || '',
      pool: config.cardPoolSize || config.poolLimit || config.cardsPerPack || 50,
      open: config.cardsToOpen || 8,
      types: config.allowedTypes?.length ? config.allowedTypes : undefined,
      rarities: config.allowedRarities?.length ? config.allowedRarities : undefined,
      artists: config.allowedArtists?.length ? config.allowedArtists : undefined,
      set: config.sourceSetId !== 'all' ? config.sourceSetId : undefined,
      color: config.colorFilter !== 'all' ? config.colorFilter : undefined,
      theme: config.themeColor,
      hit: config.guaranteeHighRarity ?? true,
      cards: config.selectedCardIds?.length ? config.selectedCardIds : undefined,
      mode: config.packMode || (config.selectedCardIds?.length ? 'hybrid' : 'filter')
    };

    const json = JSON.stringify(compact);
    // UTF-8 safe base64 encoding in browser
    const base64 = btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (_, p1) => {
      return String.fromCharCode(parseInt(p1, 16));
    }));

    return `WIXPACK-${base64}`;
  } catch (err) {
    console.error('Failed to encode pack code:', err);
    throw new Error('Unable to encode custom pack to code.');
  }
}

/**
 * Decode a shareable base64 string code into a valid CustomPackConfig
 */
export function decodeCodeToPack(codeString: string): CustomPackConfig {
  const cleanCode = codeString.trim();
  if (!cleanCode) {
    throw new Error('Please enter a pack code.');
  }

  const base64 = cleanCode.replace(/^WIXPACK-/, '').trim();

  try {
    const rawJson = decodeURIComponent(
      Array.prototype.map.call(atob(base64), (c: string) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );

    const data: CompactPackCodeData = JSON.parse(rawJson);
    if (!data || !data.name) {
      throw new Error('Invalid pack code format.');
    }

    const pool = data.pool || 50;
    const cardsToOpen = data.open || Math.min(8, pool);

    const config: CustomPackConfig = {
      id: `custom-pack-${Date.now()}`,
      name: data.name,
      description: data.desc || `Imported Custom Pack (${pool} cards pool, ${cardsToOpen} draw)`,
      cardsPerPack: pool,
      cardPoolSize: pool,
      cardsToOpen: cardsToOpen,
      poolLimit: pool,
      allowedTypes: data.types || [],
      allowedRarities: data.rarities || [],
      allowedArtists: data.artists || [],
      sourceSetId: data.set || 'all',
      colorFilter: data.color || 'all',
      themeColor: data.theme || 'from-cyan-500 via-blue-600 to-indigo-900',
      guaranteeHighRarity: data.hit ?? true,
      selectedCardIds: data.cards || [],
      packMode: data.mode || (data.cards && data.cards.length > 0 ? 'hybrid' : 'filter'),
      createdAt: new Date().toISOString()
    };

    return config;
  } catch (err: any) {
    console.error('Failed to decode pack code:', err);
    throw new Error(err.message || 'Invalid pack code. Please check that the code is complete.');
  }
}
