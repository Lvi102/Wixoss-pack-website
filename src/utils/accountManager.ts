import { UserAccount, AccountTransferPayload, AvatarOption } from '../types/account';
import { PlayerStats, WixossCard } from '../types/wixoss';
import { WIXOSS_BOOSTER_SETS } from '../data/wixossSets';

const STORAGE_ACTIVE_ID_KEY = 'wixoss_active_account_id';
const STORAGE_REGISTRY_KEY = 'wixoss_account_registry';
const STORAGE_LEGACY_COLLECTION_KEY = 'wixoss_collection';
const STORAGE_LEGACY_STATS_KEY = 'wixoss_stats';
const STORAGE_LEGACY_HOF_KEY = 'wixoss_hall_of_fame';

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'tama',
    name: 'Tama (White)',
    color: '#E0E7FF',
    lrigClass: 'White LRIG',
    gradient: 'from-amber-200 via-rose-100 to-indigo-100 text-amber-950',
    iconLetter: 'T',
    quote: 'Batoru, tanoshii!'
  },
  {
    id: 'piruluk',
    name: 'Piruluk (Blue)',
    color: '#38BDF8',
    lrigClass: 'Blue LRIG',
    gradient: 'from-sky-500 via-cyan-400 to-blue-600 text-white',
    iconLetter: 'P',
    quote: 'Calculation complete.'
  },
  {
    id: 'yuzuki',
    name: 'Yuzuki (Red)',
    color: '#EF4444',
    lrigClass: 'Red LRIG',
    gradient: 'from-rose-500 via-red-500 to-amber-600 text-white',
    iconLetter: 'Y',
    quote: 'Burn with roaring flames!'
  },
  {
    id: 'midoriko',
    name: 'Midoriko (Green)',
    color: '#22C55E',
    lrigClass: 'Green LRIG',
    gradient: 'from-emerald-500 via-green-400 to-teal-600 text-white',
    iconLetter: 'M',
    quote: 'Unlimited growth and power!'
  },
  {
    id: 'urith',
    name: 'Urith (Black)',
    color: '#A855F7',
    lrigClass: 'Black LRIG',
    gradient: 'from-purple-600 via-fuchsia-600 to-violet-900 text-white',
    iconLetter: 'U',
    quote: 'Despair is sweetest victory.'
  },
  {
    id: 'layla',
    name: 'Layla (Ride)',
    color: '#F59E0B',
    lrigClass: 'Red / Ride LRIG',
    gradient: 'from-orange-500 via-amber-500 to-rose-600 text-white',
    iconLetter: 'L',
    quote: 'Full throttle, ride on!'
  },
  {
    id: 'at',
    name: 'At (Poison)',
    color: '#EC4899',
    lrigClass: 'Black LRIG',
    gradient: 'from-pink-500 via-rose-500 to-purple-800 text-white',
    iconLetter: 'A',
    quote: 'A dose of sweet poison.'
  },
  {
    id: 'carnival',
    name: 'Carnival (Colorless)',
    color: '#F43F5E',
    lrigClass: 'Colorless LRIG',
    gradient: 'from-fuchsia-600 via-rose-500 to-amber-500 text-white',
    iconLetter: 'C',
    quote: 'Welcome to the masquerade!'
  }
];

export interface SelectorTitleTier {
  title: string;
  minLevel: number;
  maxLevel: number;
  description: string;
}

export const SELECTOR_TITLE_TIERS: SelectorTitleTier[] = [
  { title: 'Novice Selector', minLevel: 1, maxLevel: 50, description: 'Level 1 - 50' },
  { title: 'Normal Selector', minLevel: 51, maxLevel: 100, description: 'Level 51 - 100' },
  { title: 'Servant Selector', minLevel: 101, maxLevel: 550, description: 'Level 101 - 550' },
  { title: 'Legendary Selector', minLevel: 551, maxLevel: 800, description: 'Level 551 - 800' },
  { title: 'Mugen Selector', minLevel: 801, maxLevel: 999, description: 'Level 801 - 999' }
];

export const SELECTOR_TITLES = SELECTOR_TITLE_TIERS.map(t => t.title);

export function getTitleForLevel(level: number): string {
  const tier = SELECTOR_TITLE_TIERS.find(t => level >= t.minLevel && level <= t.maxLevel);
  return tier ? tier.title : 'Novice Selector';
}

/**
 * Generate a random Account Number (ID) formatted as AA000-00000-AAA00
 * - Part 1: AA000 (2 random uppercase letters + 3 random digits)
 * - Part 2: 00000 (5 random digits)
 * - Part 3: AAA00 (3 random uppercase letters + 2 random digits)
 * Example: WX104-83921-SEL42
 */
export function generateAccountNumber(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';

  const randomLetter = () => letters.charAt(Math.floor(Math.random() * letters.length));
  const randomDigit = () => digits.charAt(Math.floor(Math.random() * digits.length));

  // Part 1: AA000
  const part1 = `${randomLetter()}${randomLetter()}${randomDigit()}${randomDigit()}${randomDigit()}`;
  // Part 2: 00000
  const part2 = `${randomDigit()}${randomDigit()}${randomDigit()}${randomDigit()}${randomDigit()}`;
  // Part 3: AAA00
  const part3 = `${randomLetter()}${randomLetter()}${randomLetter()}${randomDigit()}${randomDigit()}`;

  return `${part1}-${part2}-${part3}`;
}

/**
 * Clean account number (removes dashes/spaces, converts to uppercase alphanumeric)
 */
export function cleanAccountNumber(str: string): string {
  return str.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export const cleanNumeric = cleanAccountNumber;

/**
 * Format raw input into standard AA000-00000-AAA00 Account Number format
 */
export function formatAccountNumber(raw: string): string {
  const clean = cleanAccountNumber(raw).slice(0, 15);
  if (clean.length <= 5) return clean;
  if (clean.length <= 10) return `${clean.slice(0, 5)}-${clean.slice(5)}`;
  return `${clean.slice(0, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 15)}`;
}

/**
 * Generate a random Transfer PIN in "AAA 000000" format (3 random uppercase letters + 6 random digits)
 */
export function generateNumericPin(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let prefix = '';
  for (let i = 0; i < 3; i++) {
    prefix += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  const digits = Math.floor(100000 + Math.random() * 900000).toString();
  return `${prefix} ${digits}`;
}

export const generateTransferPin = generateNumericPin;

/**
 * Format raw input into standard "AAA 000000" Transfer PIN format
 */
export function formatTransferPin(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)} ${clean.slice(3, 9)}`;
}

/**
 * Clean PIN for flexible matching (removes spaces, dashes, ignores case)
 */
export function cleanPinForComparison(pin: string): string {
  return pin.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// Fast lookup cache for card rarities across all booster sets
let cardRarityCache: Record<string, string> | null = null;

export function getCardRarityMap(): Record<string, string> {
  if (!cardRarityCache) {
    cardRarityCache = {};
    for (const set of WIXOSS_BOOSTER_SETS) {
      for (const card of set.cards) {
        if (card.id) cardRarityCache[card.id] = card.rarity;
        if (card.code) cardRarityCache[card.code] = card.rarity;
      }
    }
  }
  return cardRarityCache;
}

/**
 * Returns the EXP yield for a card:
 * - Tier 1 (C, R, LC, TK, PR, SP, ST, P-ST): 10 EXP
 * - Tier 2 (SR, LR, PI, FAR, LRe, SSR): 20 EXP
 * - Tier 3 (SLR, LRP, SRP): 35 EXP
 * - Tier 4 (UR, UAR, SCR, SEC, DiR, ???): 50 EXP
 */
export function getCardExpValue(rarityOrId?: string): number {
  if (!rarityOrId) return 10;
  
  let rarity = rarityOrId;
  const map = getCardRarityMap();
  if (map[rarityOrId]) {
    rarity = map[rarityOrId];
  }
  
  const upper = rarity.toUpperCase().trim();

  // Tier 4: UR / UAR / SCR / SEC / DiR (50 EXP)
  if (
    upper === 'UR' || 
    upper === 'UAR' || 
    upper === 'SCR' || 
    upper === 'SEC' || 
    upper === 'DIR' ||
    upper === '???' ||
    upper.endsWith('SCR') ||
    upper.endsWith('SEC') ||
    upper.endsWith('UR') ||
    upper.endsWith('DIR') ||
    upper.endsWith('UAR')
  ) {
    return 50;
  }

  // Tier 3: SLR / LRP / SRP (35 EXP)
  if (
    upper === 'SLR' ||
    upper === 'LRP' ||
    upper === 'SRP' ||
    upper.endsWith('SLR') ||
    upper.endsWith('LRP') ||
    upper.endsWith('SRP')
  ) {
    return 35;
  }

  // Tier 2: SR / LR / PI / FAR (and LRe, SSR) (20 EXP)
  if (
    upper === 'SR' ||
    upper === 'LR' ||
    upper === 'PI' ||
    upper === 'FAR' ||
    upper === 'LRE' ||
    upper === 'SSR' ||
    upper.endsWith('SR') ||
    upper.endsWith('LR') ||
    upper.endsWith('FAR')
  ) {
    return 20;
  }

  // Tier 1: C / R / LC / TK / PR / SP (and ST, P-ST) -> 10 EXP
  return 10;
}

/**
 * Returns the EXP required to advance to the next level for a given level:
 * - Level 1 to 10: 250 EXP
 * - Level 11 to 100: 3,000 EXP
 * - Level 101 to 999: 100,500 EXP
 */
export function getExpRequiredForLevelUp(level: number): number {
  if (level <= 10) return 250;
  if (level <= 100) return 3000;
  return 100500;
}

// Thresholds for level brackets
export const EXP_THRESHOLD_LV11 = 10 * 250; // 2,500 EXP (Levels 1-10 complete)
export const EXP_THRESHOLD_LV101 = EXP_THRESHOLD_LV11 + (90 * 3000); // 272,500 EXP (Levels 11-100 complete)

/**
 * Calculate user level and progress from stats and collection:
 * - High Tier cards (UR, DiR, SCR): 100 EXP each
 * - Standard Tier cards (C to LR / PI): 10 EXP each
 * - Selector Level 1 to 10: 250 EXP / level
 * - Selector Level 11 to 100: 3,000 EXP / level
 * - Selector Level 101 to 999: 100,500 EXP / level
 */
export function calculateLevelAndExp(
  stats: PlayerStats, 
  collection: Record<string, number> = {}
): { 
  level: number; 
  exp: number; 
  nextLevelExp: number; 
  currentLevelBaseExp: number;
  expIntoCurrentLevel: number;
  expRequiredForNext: number;
  progressPercent: number 
} {
  let totalExp = 0;
  const rarityMap = getCardRarityMap();

  for (const [cardId, count] of Object.entries(collection)) {
    if (!count || count <= 0) continue;
    const rarity = rarityMap[cardId] || '';
    const expPerCard = getCardExpValue(rarity || cardId);
    totalExp += expPerCard * count;
  }

  let level = 1;
  let currentLevelBaseExp = 0;
  let expRequiredForNext = 250;

  if (totalExp < EXP_THRESHOLD_LV11) {
    // Levels 1 to 10: 250 EXP per level
    level = 1 + Math.floor(totalExp / 250);
    currentLevelBaseExp = (level - 1) * 250;
    expRequiredForNext = 250;
  } else if (totalExp < EXP_THRESHOLD_LV101) {
    // Levels 11 to 100: 3,000 EXP per level
    const expAboveLv11 = totalExp - EXP_THRESHOLD_LV11;
    const levelsAboveLv11 = Math.floor(expAboveLv11 / 3000);
    level = 11 + levelsAboveLv11;
    currentLevelBaseExp = EXP_THRESHOLD_LV11 + (levelsAboveLv11 * 3000);
    expRequiredForNext = 3000;
  } else {
    // Levels 101 to 999: 100,500 EXP per level
    const expAboveLv101 = totalExp - EXP_THRESHOLD_LV101;
    const levelsAboveLv101 = Math.floor(expAboveLv101 / 100500);
    level = Math.min(999, 101 + levelsAboveLv101);
    currentLevelBaseExp = EXP_THRESHOLD_LV101 + ((level - 101) * 100500);
    expRequiredForNext = 100500;
  }

  const nextLevelExp = level >= 999 ? currentLevelBaseExp : currentLevelBaseExp + expRequiredForNext;
  const expIntoCurrentLevel = Math.max(0, totalExp - currentLevelBaseExp);
  const progressPercent = level >= 999 
    ? 100 
    : Math.min(100, Math.round((expIntoCurrentLevel / expRequiredForNext) * 100));

  return {
    level,
    exp: totalExp,
    nextLevelExp,
    currentLevelBaseExp,
    expIntoCurrentLevel,
    expRequiredForNext,
    progressPercent
  };
}

/**
 * Get all stored accounts from the local registry
 */
export function getAllAccounts(): Record<string, UserAccount> {
  try {
    const raw = localStorage.getItem(STORAGE_REGISTRY_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load accounts registry', e);
    return {};
  }
}

/**
 * Save accounts registry to local storage
 */
export function saveAccountsRegistry(registry: Record<string, UserAccount>): void {
  try {
    localStorage.setItem(STORAGE_REGISTRY_KEY, JSON.stringify(registry));
  } catch (e) {
    console.error('Failed to save accounts registry', e);
  }
}

/**
 * Migrate legacy localStorage data into the initial primary account if needed
 */
function createDefaultInitialAccount(): UserAccount {
  let initialCollection: Record<string, number> = {};
  let initialStats: PlayerStats = {
    totalPacksOpened: 0,
    totalBoxesOpened: 0,
    totalSpent: 0,
    totalPulledValue: 0,
    secretsCount: 0,
    lrigRaresCount: 0,
    superRaresCount: 0
  };
  let initialHof: WixossCard[] = [];

  try {
    const savedCol = localStorage.getItem(STORAGE_LEGACY_COLLECTION_KEY);
    if (savedCol) initialCollection = JSON.parse(savedCol);
  } catch (e) {}

  try {
    const savedStats = localStorage.getItem(STORAGE_LEGACY_STATS_KEY);
    if (savedStats) initialStats = JSON.parse(savedStats);
  } catch (e) {}

  try {
    const savedHof = localStorage.getItem(STORAGE_LEGACY_HOF_KEY);
    if (savedHof) initialHof = JSON.parse(savedHof);
  } catch (e) {}

  const now = new Date().toISOString();
  const accNumber = generateAccountNumber();
  const pin = generateNumericPin();
  const { level, exp } = calculateLevelAndExp(initialStats, initialCollection);

  const defaultAccount: UserAccount = {
    id: `acc_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    accountNumber: accNumber,
    numericTransferPin: pin,
    username: 'Selector #1',
    avatarId: 'tama',
    title: getTitleForLevel(level),
    level,
    exp,
    createdAt: now,
    lastActiveAt: now,
    collection: initialCollection,
    cardAcquisitionDates: Object.keys(initialCollection).reduce((acc, id) => {
      acc[id] = now;
      return acc;
    }, {} as Record<string, string>),
    stats: initialStats,
    hallOfFame: initialHof,
    transferCodeIssuedAt: now
  };

  return defaultAccount;
}

/**
 * Initialize or get active user account
 */
export function getActiveAccount(): UserAccount {
  const registry = getAllAccounts();
  const activeId = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);

  if (activeId && registry[activeId]) {
    const activeAcc = registry[activeId];
    let needsSave = false;
    // Upgrade legacy pure numeric PINs to new AAA 000000 format if needed
    if (!activeAcc.numericTransferPin || /^\d{6}$/.test(activeAcc.numericTransferPin)) {
      activeAcc.numericTransferPin = generateNumericPin();
      needsSave = true;
    }
    // Upgrade legacy account numbers to AA000-00000-AAA00 format if needed
    if (!activeAcc.accountNumber || !/^[A-Z]{2}\d{3}-\d{5}-[A-Z]{3}\d{2}$/.test(activeAcc.accountNumber)) {
      activeAcc.accountNumber = generateAccountNumber();
      needsSave = true;
    }
    if (needsSave) {
      registry[activeAcc.id] = activeAcc;
      saveAccountsRegistry(registry);
    }
    return activeAcc;
  }

  // If there are accounts in registry, pick the first one
  const existingAccounts = Object.values(registry);
  if (existingAccounts.length > 0) {
    const firstAcc = existingAccounts[0];
    let needsSave = false;
    if (!firstAcc.numericTransferPin || /^\d{6}$/.test(firstAcc.numericTransferPin)) {
      firstAcc.numericTransferPin = generateNumericPin();
      needsSave = true;
    }
    if (!firstAcc.accountNumber || !/^[A-Z]{2}\d{3}-\d{5}-[A-Z]{3}\d{2}$/.test(firstAcc.accountNumber)) {
      firstAcc.accountNumber = generateAccountNumber();
      needsSave = true;
    }
    if (needsSave) {
      registry[firstAcc.id] = firstAcc;
      saveAccountsRegistry(registry);
    }
    localStorage.setItem(STORAGE_ACTIVE_ID_KEY, firstAcc.id);
    return firstAcc;
  }

  // Otherwise create first default account from current localStorage
  const newAccount = createDefaultInitialAccount();
  registry[newAccount.id] = newAccount;
  saveAccountsRegistry(registry);
  localStorage.setItem(STORAGE_ACTIVE_ID_KEY, newAccount.id);
  return newAccount;
}

/**
 * Save changes to the active account
 */
export function saveActiveAccount(account: UserAccount): void {
  const registry = getAllAccounts();
  const { level, exp } = calculateLevelAndExp(account.stats, account.collection);
  
  const updated: UserAccount = {
    ...account,
    level,
    exp,
    lastActiveAt: new Date().toISOString()
  };

  registry[account.id] = updated;
  saveAccountsRegistry(registry);
  localStorage.setItem(STORAGE_ACTIVE_ID_KEY, account.id);

  // Sync to legacy keys for compatibility
  try {
    localStorage.setItem(STORAGE_LEGACY_COLLECTION_KEY, JSON.stringify(updated.collection));
    localStorage.setItem(STORAGE_LEGACY_STATS_KEY, JSON.stringify(updated.stats));
    localStorage.setItem(STORAGE_LEGACY_HOF_KEY, JSON.stringify(updated.hallOfFame));
  } catch (e) {}
}

/**
 * Create a brand new account profile
 */
export function createNewAccount(username: string = 'New Selector', avatarId: string = 'tama'): UserAccount {
  const registry = getAllAccounts();
  const now = new Date().toISOString();
  const accNumber = generateAccountNumber();
  const pin = generateNumericPin();

  const newAccount: UserAccount = {
    id: `acc_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    accountNumber: accNumber,
    numericTransferPin: pin,
    username: username.trim() || `Selector #${Object.keys(registry).length + 1}`,
    avatarId,
    title: 'Novice Selector',
    level: 1,
    exp: 0,
    createdAt: now,
    lastActiveAt: now,
    collection: {},
    cardAcquisitionDates: {},
    stats: {
      totalPacksOpened: 0,
      totalBoxesOpened: 0,
      totalSpent: 0,
      totalPulledValue: 0,
      secretsCount: 0,
      lrigRaresCount: 0,
      superRaresCount: 0
    },
    hallOfFame: [],
    transferCodeIssuedAt: now
  };

  registry[newAccount.id] = newAccount;
  saveAccountsRegistry(registry);
  localStorage.setItem(STORAGE_ACTIVE_ID_KEY, newAccount.id);

  // Sync legacy keys
  try {
    localStorage.setItem(STORAGE_LEGACY_COLLECTION_KEY, JSON.stringify(newAccount.collection));
    localStorage.setItem(STORAGE_LEGACY_STATS_KEY, JSON.stringify(newAccount.stats));
    localStorage.setItem(STORAGE_LEGACY_HOF_KEY, JSON.stringify(newAccount.hallOfFame));
  } catch (e) {}

  return newAccount;
}

/**
 * Switch active account
 */
export function switchAccount(accountId: string): UserAccount | null {
  const registry = getAllAccounts();
  if (!registry[accountId]) return null;

  const targetAccount = registry[accountId];
  targetAccount.lastActiveAt = new Date().toISOString();
  registry[accountId] = targetAccount;
  saveAccountsRegistry(registry);
  localStorage.setItem(STORAGE_ACTIVE_ID_KEY, accountId);

  // Sync legacy keys
  try {
    localStorage.setItem(STORAGE_LEGACY_COLLECTION_KEY, JSON.stringify(targetAccount.collection));
    localStorage.setItem(STORAGE_LEGACY_STATS_KEY, JSON.stringify(targetAccount.stats));
    localStorage.setItem(STORAGE_LEGACY_HOF_KEY, JSON.stringify(targetAccount.hallOfFame));
  } catch (e) {}

  return targetAccount;
}

/**
 * Delete an account (as long as it's not the only one, or creates a new one)
 */
export function deleteAccount(accountId: string): UserAccount {
  const registry = getAllAccounts();
  delete registry[accountId];
  saveAccountsRegistry(registry);

  const remaining = Object.values(registry);
  if (remaining.length > 0) {
    const nextAcc = remaining[0];
    localStorage.setItem(STORAGE_ACTIVE_ID_KEY, nextAcc.id);
    try {
      localStorage.setItem(STORAGE_LEGACY_COLLECTION_KEY, JSON.stringify(nextAcc.collection));
      localStorage.setItem(STORAGE_LEGACY_STATS_KEY, JSON.stringify(nextAcc.stats));
      localStorage.setItem(STORAGE_LEGACY_HOF_KEY, JSON.stringify(nextAcc.hallOfFame));
    } catch (e) {}
    return nextAcc;
  } else {
    const fresh = createDefaultInitialAccount();
    registry[fresh.id] = fresh;
    saveAccountsRegistry(registry);
    localStorage.setItem(STORAGE_ACTIVE_ID_KEY, fresh.id);
    return fresh;
  }
}

/**
 * Issue / re-roll a new numeric PIN and refresh transfer timestamp
 */
export function issueNewTransferNumber(account: UserAccount): UserAccount {
  const newPin = generateNumericPin();
  const updated: UserAccount = {
    ...account,
    numericTransferPin: newPin,
    transferCodeIssuedAt: new Date().toISOString()
  };
  saveActiveAccount(updated);
  return updated;
}

/**
 * Transfer / Restore an account by Account Number and PIN from registry or encoded token
 */
export function transferAccountByNumber(inputAccountNumber: string, inputPin: string): { success: boolean; account?: UserAccount; error?: string } {
  const cleanInputNumber = cleanAccountNumber(inputAccountNumber);
  const cleanInputPin = cleanPinForComparison(inputPin);

  if (!cleanInputNumber || cleanInputNumber.length < 8) {
    return { success: false, error: 'Please enter a valid Account Number (format: AA000-00000-AAA00).' };
  }
  if (!cleanInputPin || cleanInputPin.length < 4) {
    return { success: false, error: 'Please enter a valid Transfer PIN (format: AAA 000000).' };
  }

  const registry = getAllAccounts();
  const allAccounts = Object.values(registry);

  const matched = allAccounts.find(acc => {
    const accNum = cleanAccountNumber(acc.accountNumber || '');
    const pin = cleanPinForComparison(acc.numericTransferPin || '');
    return accNum === cleanInputNumber && pin === cleanInputPin;
  });

  if (!matched) {
    return {
      success: false,
      error: `No matching account found with Account ID "${formatAccountNumber(cleanInputNumber)}" and the provided PIN. Check your account number and PIN or use Full Code Restore.`
    };
  }

  matched.lastActiveAt = new Date().toISOString();
  saveActiveAccount(matched);

  return { success: true, account: matched };
}

/**
 * Export full account data into an ultra-compact Base64 / JSON Data Transfer token
 */
export function exportAccountBackupToken(account: UserAccount): string {
  const payload: AccountTransferPayload = {
    accountNumber: account.accountNumber,
    pin: account.numericTransferPin,
    username: account.username,
    avatarId: account.avatarId,
    title: account.title,
    level: account.level,
    exp: account.exp,
    collection: account.collection,
    cardAcquisitionDates: account.cardAcquisitionDates,
    stats: account.stats,
    hallOfFame: account.hallOfFame,
    exportedAt: new Date().toISOString()
  };

  try {
    const jsonStr = JSON.stringify(payload);
    // Base64 encode safe for clipboard
    return btoa(unescape(encodeURIComponent(jsonStr)));
  } catch (e) {
    return JSON.stringify(payload);
  }
}

/**
 * Import full account data from a Transfer Token or JSON string
 */
export function importAccountBackupToken(tokenOrJson: string): { success: boolean; account?: UserAccount; error?: string } {
  try {
    let payload: AccountTransferPayload;
    const trimmed = tokenOrJson.trim();

    if (trimmed.startsWith('{')) {
      payload = JSON.parse(trimmed);
    } else {
      const decoded = decodeURIComponent(escape(atob(trimmed)));
      payload = JSON.parse(decoded);
    }

    if (!payload.accountNumber || !payload.stats || typeof payload.collection !== 'object') {
      return { success: false, error: 'Invalid or corrupted account data transfer token.' };
    }

    const registry = getAllAccounts();
    const existingId = Object.keys(registry).find(id => registry[id].accountNumber === payload.accountNumber);

    const targetId = existingId || `acc_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const restoredAccount: UserAccount = {
      id: targetId,
      accountNumber: payload.accountNumber || generateAccountNumber(),
      numericTransferPin: payload.pin || generateNumericPin(),
      username: payload.username || 'Restored Selector',
      avatarId: payload.avatarId || 'tama',
      title: payload.title || 'Novice Selector',
      level: payload.level || 1,
      exp: payload.exp || 0,
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      collection: payload.collection || {},
      cardAcquisitionDates: payload.cardAcquisitionDates || {},
      stats: payload.stats,
      hallOfFame: payload.hallOfFame || [],
      transferCodeIssuedAt: new Date().toISOString()
    };

    registry[targetId] = restoredAccount;
    saveAccountsRegistry(registry);
    localStorage.setItem(STORAGE_ACTIVE_ID_KEY, targetId);

    // Sync legacy keys
    try {
      localStorage.setItem(STORAGE_LEGACY_COLLECTION_KEY, JSON.stringify(restoredAccount.collection));
      localStorage.setItem(STORAGE_LEGACY_STATS_KEY, JSON.stringify(restoredAccount.stats));
      localStorage.setItem(STORAGE_LEGACY_HOF_KEY, JSON.stringify(restoredAccount.hallOfFame));
    } catch (e) {}

    return { success: true, account: restoredAccount };
  } catch (e) {
    return { success: false, error: 'Could not decode or parse the transfer token. Please check format.' };
  }
}
