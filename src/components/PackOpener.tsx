import React, { useState, useRef } from 'react';
import { BoosterSet, WixossCard, BoosterEra } from '../types/wixoss';
import { WIXOSS_BOOSTER_SETS, BOOSTER_ERAS, openBoosterPack, openBoosterBox, openBoosterCase, getWikiCardImageUrl, getCardArtPlaceholder, getPackCoverArtPlaceholder } from '../data/wixossSets';
import { HoloCard } from './HoloCard';
import { RarityDistributionChart } from './RarityDistributionChart';
import { RecentPackHistory, RecentPackHistoryEntry } from './RecentPackHistory';
import { playSound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  RefreshCw,
  Eye,
  Package,
  Layers,
  Award,
  CheckCircle2,
  Box,
  FolderOpen,
  ChevronDown,
  ChevronUp,
  X,
  Calendar,
  Check,
  Flame,
  ShieldCheck,
  Crown,
  BookOpen,
  History,
  Clock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkle,
  Search,
  Filter,
  RotateCcw,
  ExternalLink,
  Zap,
  FastForward,
  Lock,
  Sliders
} from 'lucide-react';
import { getStored3DAnimationsEnabled, ANIMATIONS_CHANGED_EVENT } from '../utils/animationAccessibilityManager';

export type SimulationMode = 'pack' | 'box' | 'case';
export type { RecentPackHistoryEntry } from './RecentPackHistory';

export interface RecentPullEntry {
  id: string;
  timestamp: string;
  mode: SimulationMode;
  setName: string;
  setCode: string;
  setCoverImage: string;
  isGodPack: boolean;
  cards: WixossCard[];
  topHits: WixossCard[];
  totalCount: number;
}

const RARITY_RANK: Record<string, number> = {
  UR: 100,
  UAR: 95,
  SEC: 90,
  SCR: 90,
  DiR: 85,
  LRP: 80,
  SRP: 75,
  SLR: 72,
  FAR: 72,
  LRe: 70,
  SSR: 65,
  LR: 60,
  SR: 50,
  PI: 45,
  LC: 35,
  R: 25,
  C: 10,
  TK: 5,
};

const getTopHitFromCards = (cards: WixossCard[]): WixossCard | undefined => {
  if (!cards || cards.length === 0) return undefined;
  return [...cards].sort((a, b) => (RARITY_RANK[b.rarity] || 0) - (RARITY_RANK[a.rarity] || 0))[0];
};

export const SET_RARITY_FILTER_OPTIONS: { value: string; label: string; shortLabel: string }[] = [
  { value: 'all', label: 'All Rarities (Any Set)', shortLabel: 'All Rarities' },
  { value: 'UR', label: 'UR / UAR — Ultra Rare', shortLabel: 'UR / UAR' },
  { value: 'SEC', label: 'SEC / SCR — Secret Rare', shortLabel: 'SEC / SCR' },
  { value: 'DiR', label: 'DiR — Diva Rare', shortLabel: 'DiR' },
  { value: 'LRP', label: 'LRP / LRe — LR Parallel', shortLabel: 'LRP / LRe' },
  { value: 'SSR', label: 'SSR — Special Super Rare', shortLabel: 'SSR' },
  { value: 'SLR', label: 'SLR — Super LRIG Rare', shortLabel: 'SLR' },
  { value: 'FAR', label: 'FAR — Festival Arts Rare', shortLabel: 'FAR' },
  { value: 'PI', label: 'PI — Piece Rare', shortLabel: 'PI' },
  { value: 'P-ST', label: 'P-ST — Parallel Starter', shortLabel: 'P-ST' },
  { value: 'SR', label: 'SR / SRP — Super Rare', shortLabel: 'SR' },
  { value: 'LR', label: 'LR — LRIG Rare', shortLabel: 'LR' },
  { value: 'LC', label: 'LC — LRIG Common', shortLabel: 'LC' },
  { value: 'R', label: 'R — Rare', shortLabel: 'R' },
  { value: 'C', label: 'C — Common', shortLabel: 'C' },
];

export const checkSetHasRarity = (set: BoosterSet, rarity: string): boolean => {
  if (rarity === 'all') return true;
  if (rarity === 'UR') return set.cards.some(c => c.rarity === 'UR' || c.rarity === 'UAR');
  if (rarity === 'SEC') return set.cards.some(c => c.rarity === 'SEC' || c.rarity === 'SCR');
  if (rarity === 'DiR') return set.cards.some(c => c.rarity === 'DiR');
  if (rarity === 'LRP') return set.cards.some(c => c.rarity === 'LRP' || c.rarity === 'LRe');
  if (rarity === 'SSR') return set.cards.some(c => c.rarity === 'SSR');
  if (rarity === 'SLR') return set.cards.some(c => c.rarity === 'SLR');
  if (rarity === 'FAR') return set.cards.some(c => c.rarity === 'FAR');
  if (rarity === 'PI') return set.cards.some(c => c.rarity === 'PI' || c.type === 'PIECE');
  if (rarity === 'P-ST') return set.cards.some(c => c.rarity === 'P-ST');
  if (rarity === 'SR') return set.cards.some(c => c.rarity === 'SR' || c.rarity === 'SRP');
  if (rarity === 'LR') return set.cards.some(c => c.rarity === 'LR');
  if (rarity === 'LC') return set.cards.some(c => c.rarity === 'LC');
  if (rarity === 'R') return set.cards.some(c => c.rarity === 'R');
  if (rarity === 'C') return set.cards.some(c => c.rarity === 'C');
  return set.cards.some(c => c.rarity === rarity);
};

export const countCardsWithRarityInSet = (set: BoosterSet, rarity: string): number => {
  if (rarity === 'all') return set.cards.length;
  if (rarity === 'UR') return set.cards.filter(c => c.rarity === 'UR' || c.rarity === 'UAR').length;
  if (rarity === 'SEC') return set.cards.filter(c => c.rarity === 'SEC' || c.rarity === 'SCR').length;
  if (rarity === 'DiR') return set.cards.filter(c => c.rarity === 'DiR').length;
  if (rarity === 'LRP') return set.cards.filter(c => c.rarity === 'LRP' || c.rarity === 'LRe').length;
  if (rarity === 'SSR') return set.cards.filter(c => c.rarity === 'SSR').length;
  if (rarity === 'SLR') return set.cards.filter(c => c.rarity === 'SLR').length;
  if (rarity === 'FAR') return set.cards.filter(c => c.rarity === 'FAR').length;
  if (rarity === 'PI') return set.cards.filter(c => c.rarity === 'PI' || c.type === 'PIECE').length;
  if (rarity === 'P-ST') return set.cards.filter(c => c.rarity === 'P-ST').length;
  if (rarity === 'SR') return set.cards.filter(c => c.rarity === 'SR' || c.rarity === 'SRP').length;
  if (rarity === 'LR') return set.cards.filter(c => c.rarity === 'LR').length;
  if (rarity === 'LC') return set.cards.filter(c => c.rarity === 'LC').length;
  if (rarity === 'R') return set.cards.filter(c => c.rarity === 'R').length;
  if (rarity === 'C') return set.cards.filter(c => c.rarity === 'C').length;
  return set.cards.filter(c => c.rarity === rarity).length;
};

export const checkSetMatchesSearch = (set: BoosterSet, query: string): boolean => {
  if (!query.trim()) return true;
  const q = query.toLowerCase().trim();
  if (set.code.toLowerCase().includes(q)) return true;
  if (set.name.toLowerCase().includes(q)) return true;
  if (set.subName.toLowerCase().includes(q)) return true;
  if (set.era.toLowerCase().includes(q)) return true;
  if (set.featuredLRIGs?.some(lrig => lrig.toLowerCase().includes(q))) return true;
  if (set.cards.some(card => 
    card.name.toLowerCase().includes(q) || 
    card.japaneseName?.toLowerCase().includes(q) || 
    card.code.toLowerCase().includes(q) ||
    card.lrigType?.toLowerCase().includes(q) ||
    card.signiClass?.toLowerCase().includes(q)
  )) return true;
  return false;
};

export const getKeyRaritiesForSet = (set: BoosterSet): string[] => {
  const checkList = ['UR', 'UAR', 'SEC', 'SCR', 'DiR', 'LRP', 'LRe', 'SSR', 'SLR', 'FAR', 'PI', 'P-ST', 'SR'];
  const res: string[] = [];
  for (const r of checkList) {
    if (set.cards.some(c => c.rarity === r) && !res.includes(r)) {
      res.push(r);
    }
  }
  return res.slice(0, 4);
};

export const getRarityBadgeStyle = (rarity: string): string => {
  switch (rarity) {
    case 'UR':
    case 'UAR':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    case 'SEC':
    case 'SCR':
      return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
    case 'DiR':
      return 'bg-pink-500/20 text-pink-300 border-pink-500/40';
    case 'LRP':
    case 'LRe':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    case 'SSR':
    case 'SLR':
      return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
    case 'FAR':
    case 'PI':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    case 'SR':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    default:
      return 'bg-white/10 text-white/70 border-white/20';
  }
};

interface PackOpenerProps {
  selectedSet: BoosterSet;
  onSelectSet: (set: BoosterSet) => void;
  onCardsOpened: (cards: WixossCard[], cost: number) => void;
  onMassCardsOpened: (cards: WixossCard[], totalCost: number) => void;
  onOpenCardDetails: (card: WixossCard) => void;
  onNavigateToCollection?: () => void;
  onNavigateToCustomPack?: () => void;
  globalRarityCounts?: Record<string, number>;
  totalLifetimePacks?: number;
  onOpenProbabilityTracker?: () => void;
  playerLevel?: number;
  onOpenAccountModal?: () => void;
}

export const PackOpener: React.FC<PackOpenerProps> = ({
  selectedSet,
  onSelectSet,
  onCardsOpened,
  onMassCardsOpened,
  onOpenCardDetails,
  onNavigateToCollection,
  onNavigateToCustomPack,
  globalRarityCounts,
  totalLifetimePacks,
  onOpenProbabilityTracker,
  playerLevel = 1,
  onOpenAccountModal
}) => {
  // Opening Mode: Single Pack, 1 Box, or 1 Case
  const [openMode, setOpenMode] = useState<SimulationMode>('pack');
  const [isSetModalOpen, setIsSetModalOpen] = useState(false);
  const [selectedModalEra, setSelectedModalEra] = useState<string>('all');
  const [setSearchQuery, setSetSearchQuery] = useState<string>('');
  const [selectedRarityFilter, setSelectedRarityFilter] = useState<string>('all');

  // --- GOD PACK TESTING MODE ---
  const [isGodPackMode, setIsGodPackMode] = useState(false);

  // --- QUICK OPEN MODE (SKIPS VISUAL PEELING ANIMATION FOR RAPID OPENING) ---
  const [isQuickOpen, setIsQuickOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('wixoss_quick_open_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleQuickOpen = () => {
    const next = !isQuickOpen;
    setIsQuickOpen(next);
    playSound.click();
    try {
      localStorage.setItem('wixoss_quick_open_mode', String(next));
    } catch {
      // ignore
    }
  };

  // --- 3D PACK OPENING & CARD REVEAL ACCESSIBILITY TOGGLE ---
  const [is3DAnimEnabled, setIs3DAnimEnabled] = useState<boolean>(() => getStored3DAnimationsEnabled());

  React.useEffect(() => {
    const handleAnimChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (typeof customEvent.detail === 'boolean') {
        setIs3DAnimEnabled(customEvent.detail);
      } else {
        setIs3DAnimEnabled(getStored3DAnimationsEnabled());
      }
    };
    window.addEventListener(ANIMATIONS_CHANGED_EVENT, handleAnimChange);
    return () => {
      window.removeEventListener(ANIMATIONS_CHANGED_EVENT, handleAnimChange);
    };
  }, []);


  // --- SINGLE PACK STATE ---
  const [packState, setPackState] = useState<'sealed' | 'tearing' | 'opened'>('sealed');
  const [openedCards, setOpenedCards] = useState<WixossCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<boolean[]>(Array(selectedSet.cardsPerPack || 8).fill(false));

  // --- BOX / CASE SIMULATION STATE ---
  const [isSimulating, setIsSimulating] = useState(false);
  const [boxResults, setBoxResults] = useState<{
    type: 'box' | 'case';
    totalPacks: number;
    totalCost: number;
    cards: WixossCard[];
    topHits: WixossCard[];
    godPackCount: number;
    rarityCounts: Record<string, number>;
  } | null>(null);

  // --- RECENT PACK HISTORY (LAST 50 PACKS) ---
  const [recentPackHistory, setRecentPackHistory] = useState<RecentPackHistoryEntry[]>([]);
  const [packSequenceCount, setPackSequenceCount] = useState<number>(1);

  // --- RECENT PULLS LOG (SESSION HISTORY) ---
  const [recentPulls, setRecentPulls] = useState<RecentPullEntry[]>([]);
  const [recentPullsFilter, setRecentPullsFilter] = useState<'all' | 'pack' | 'box' | 'case' | 'hits_only'>('all');
  const [expandedPullIds, setExpandedPullIds] = useState<Record<string, boolean>>({});
  const isCurrentSetLocked = Boolean(selectedSet.requiredLevel && playerLevel < selectedSet.requiredLevel);
  const isSetLocked = (set: BoosterSet) => Boolean(set.requiredLevel && playerLevel < set.requiredLevel);

  const toggleExpandPull = (id: string) => {
    playSound.click();
    setExpandedPullIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleClearRecentPulls = () => {
    playSound.click();
    setRecentPulls([]);
  };

  const handleClearPackHistory = () => {
    playSound.click();
    setRecentPackHistory([]);
  };

  // Single Pack Tear Handler
  const handleTearOpen = (forceQuick?: boolean) => {
    if (isCurrentSetLocked) {
      playSound.click();
      return;
    }
    if ((packState !== 'sealed' && packState !== 'opened') || selectedSet.cards.length === 0) return;

    const quick = forceQuick !== undefined ? forceQuick : isQuickOpen;
    const cards = openBoosterPack(selectedSet, undefined, isGodPackMode);
    setOpenedCards(cards);

    if (quick) {
      // QUICK OPEN: Instantly bypass peeling animation, auto-reveal cards & register statistics
      playSound.cardFlip();
      setPackState('opened');
      setFlippedCards(Array(cards.length).fill(true));

      if (isGodPackMode) {
        playSound.godPackFanfare();
      } else {
        const hasUltra = cards.some(c => ['SCR', 'SEC', 'UR', 'UAR', 'LRP', 'DiR'].includes(c.rarity));
        const hasSuper = cards.some(c => ['SR', 'LR', 'PI', 'LRe'].includes(c.rarity) || c.type === 'PIECE');
        if (hasUltra) {
          playSound.superRareFanfare();
        } else if (hasSuper) {
          playSound.rareChime();
        }
      }

      // Record opened cards in active collection (Free opening)
      onCardsOpened(cards, 0);

      // Record in Recent Pack History (Last 10 packs)
      const topHit = getTopHitFromCards(cards);
      const packHistoryItem: RecentPackHistoryEntry = {
        id: `pack-history-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        packNumber: packSequenceCount,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        set: selectedSet,
        cards: cards,
        isGodPack: isGodPackMode,
        topHit: topHit
      };
      setPackSequenceCount(prev => prev + 1);
      setRecentPackHistory(prev => [packHistoryItem, ...prev].slice(0, 50));

      // Record in Recent Pulls Session Log
      const packTopHits = cards.filter(c => ['SCR', 'SEC', 'SR', 'LR', 'PI', 'LRe', 'UAR', 'UR', 'DiR', 'LRP', 'SRP'].includes(c.rarity) || c.type === 'PIECE');
      const newEntry: RecentPullEntry = {
        id: `pull-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        mode: 'pack',
        setName: selectedSet.name,
        setCode: selectedSet.code,
        setCoverImage: selectedSet.coverImage,
        isGodPack: isGodPackMode,
        cards: cards,
        topHits: packTopHits,
        totalCount: cards.length
      };
      setRecentPulls(prev => [newEntry, ...prev].slice(0, 40));
      return;
    }

    playSound.packTear();

    // If 3D animations are disabled for accessibility / reduced motion, open immediately without peeling delay
    if (!is3DAnimEnabled) {
      setPackState('opened');
      setFlippedCards(Array(cards.length).fill(false));
      playSound.cardFlip();

      if (isGodPackMode) {
        playSound.godPackFanfare();
      } else {
        const hasUltra = cards.some(c => ['SCR', 'SEC', 'UR', 'UAR', 'LRP', 'DiR'].includes(c.rarity));
        const hasSuper = cards.some(c => ['SR', 'LR', 'PI', 'LRe'].includes(c.rarity) || c.type === 'PIECE');
        if (hasUltra) {
          playSound.superRareFanfare();
        } else if (hasSuper) {
          playSound.rareChime();
        }
      }

      // Record opened cards in active collection (Free opening)
      onCardsOpened(cards, 0);

      // Record in Recent Pack History (Last 10 packs)
      const topHit = getTopHitFromCards(cards);
      const packHistoryItem: RecentPackHistoryEntry = {
        id: `pack-history-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        packNumber: packSequenceCount,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        set: selectedSet,
        cards: cards,
        isGodPack: isGodPackMode,
        topHit: topHit
      };
      setPackSequenceCount(prev => prev + 1);
      setRecentPackHistory(prev => [packHistoryItem, ...prev].slice(0, 50));

      // Record in Recent Pulls Session Log
      const packTopHits = cards.filter(c => ['SCR', 'SEC', 'SR', 'LR', 'PI', 'LRe', 'UAR', 'UR', 'DiR', 'LRP', 'SRP'].includes(c.rarity) || c.type === 'PIECE');
      const newEntry: RecentPullEntry = {
        id: `pull-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        mode: 'pack',
        setName: selectedSet.name,
        setCode: selectedSet.code,
        setCoverImage: selectedSet.coverImage,
        isGodPack: isGodPackMode,
        cards: cards,
        topHits: packTopHits,
        totalCount: cards.length
      };
      setRecentPulls(prev => [newEntry, ...prev].slice(0, 40));
      return;
    }

    setPackState('tearing');
    setFlippedCards(Array(cards.length).fill(false));

    // Allow 1.3s for the dramatic foil peeling and card emerging animation
    setTimeout(() => {
      setPackState('opened');
      playSound.cardFlip();

      if (isGodPackMode) {
        playSound.godPackFanfare();
        confetti({
          particleCount: 120,
          spread: 140,
          origin: { y: 0.5 },
          colors: ['#fbbf24', '#f59e0b', '#ec4899', '#8b5cf6', '#38bdf8', '#ffffff']
        });
      } else {
        // Check if pack has ultra or super rare for special sound
        const hasUltra = cards.some(c => ['SCR', 'SEC', 'UR', 'UAR', 'LRP', 'DiR'].includes(c.rarity));
        const hasSuper = cards.some(c => ['SR', 'LR', 'PI', 'LRe'].includes(c.rarity) || c.type === 'PIECE');
        if (hasUltra) {
          playSound.superRareFanfare();
        } else if (hasSuper) {
          playSound.rareChime();
        }
      }

      // Record opened cards in active collection (Free opening)
      onCardsOpened(cards, 0);

      // Record in Recent Pack History (Last 10 packs)
      const topHit = getTopHitFromCards(cards);
      const packHistoryItem: RecentPackHistoryEntry = {
        id: `pack-history-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        packNumber: packSequenceCount,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        set: selectedSet,
        cards: cards,
        isGodPack: isGodPackMode,
        topHit: topHit
      };
      setPackSequenceCount(prev => prev + 1);
      setRecentPackHistory(prev => [packHistoryItem, ...prev].slice(0, 50));

      // Record in Recent Pulls Session Log
      const packTopHits = cards.filter(c => ['SCR', 'SEC', 'SR', 'LR', 'PI', 'LRe', 'UAR', 'UR', 'DiR', 'LRP', 'SRP'].includes(c.rarity) || c.type === 'PIECE');
      const newEntry: RecentPullEntry = {
        id: `pull-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        mode: 'pack',
        setName: selectedSet.name,
        setCode: selectedSet.code,
        setCoverImage: selectedSet.coverImage,
        isGodPack: isGodPackMode,
        cards: cards,
        topHits: packTopHits,
        totalCount: cards.length
      };
      setRecentPulls(prev => [newEntry, ...prev].slice(0, 40));
    }, 1300);
  };

  // Rapid Batch Opener for fast statistics gathering
  const handleQuickOpenBatch = (packCount: number = 10) => {
    if (isCurrentSetLocked || selectedSet.cards.length === 0) return;
    playSound.cardFlip();

    const allBatchCards: WixossCard[] = [];
    const newHistoryItems: RecentPackHistoryEntry[] = [];

    for (let i = 0; i < packCount; i++) {
      const pCards = openBoosterPack(selectedSet, undefined, isGodPackMode);
      allBatchCards.push(...pCards);

      const topHit = getTopHitFromCards(pCards);
      newHistoryItems.push({
        id: `pack-history-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        packNumber: packSequenceCount + i,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        set: selectedSet,
        cards: pCards,
        isGodPack: isGodPackMode,
        topHit: topHit
      });
    }

    setPackSequenceCount(prev => prev + packCount);
    setRecentPackHistory(prev => [...newHistoryItems.reverse(), ...prev].slice(0, 50));

    // Show the last pack's cards in the active view
    const lastPackCards = allBatchCards.slice(-selectedSet.cardsPerPack);
    setOpenedCards(lastPackCards);
    setFlippedCards(Array(lastPackCards.length).fill(true));
    setPackState('opened');

    // Register all cards in collection
    onCardsOpened(allBatchCards, 0);

    // Record in Recent Pulls Session Log
    const batchTopHits = allBatchCards.filter(c => ['SCR', 'SEC', 'SR', 'LR', 'PI', 'LRe', 'UAR', 'UR', 'DiR', 'LRP', 'SRP'].includes(c.rarity) || c.type === 'PIECE');
    const newEntry: RecentPullEntry = {
      id: `pull-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      mode: 'pack',
      setName: selectedSet.name,
      setCode: selectedSet.code,
      setCoverImage: selectedSet.coverImage,
      isGodPack: isGodPackMode,
      cards: allBatchCards,
      topHits: batchTopHits,
      totalCount: allBatchCards.length
    };
    setRecentPulls(prev => [newEntry, ...prev].slice(0, 40));

    if (isGodPackMode) {
      playSound.godPackFanfare();
    } else {
      playSound.rareChime();
    }
  };

  const handleFlipCard = (index: number) => {
    if (flippedCards[index]) return;

    const newFlipped = [...flippedCards];
    newFlipped[index] = true;
    setFlippedCards(newFlipped);

    const card = openedCards[index];
    const isUltra = ['SCR', 'SEC', 'UR', 'LRP', 'DiR', 'UAR'].includes(card.rarity);
    const isSuper = ['SR', 'LR', 'PI', 'LRe', 'SRP'].includes(card.rarity) || card.type === 'PIECE';

    if (isUltra) {
      playSound.superRareFanfare();
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#ffffff']
      });
    } else if (isSuper) {
      playSound.rareChime();
    } else {
      playSound.cardFlip();
    }
  };

  const handleRevealAll = () => {
    if (isGodPackMode) {
      playSound.godPackFanfare();
    } else {
      playSound.rareChime();
    }
    setFlippedCards(Array(openedCards.length).fill(true));

    const hasUltra = openedCards.some(c => ['SCR', 'SEC', 'UR', 'LRP', 'DiR', 'SR', 'LR'].includes(c.rarity));
    if (hasUltra || isGodPackMode) {
      confetti({
        particleCount: isGodPackMode ? 100 : 60,
        spread: isGodPackMode ? 120 : 80,
        origin: { y: 0.6 }
      });
    }
  };

  const handleResetPack = () => {
    playSound.click();
    setPackState('sealed');
    setOpenedCards([]);
    setFlippedCards(Array(selectedSet.cardsPerPack || 8).fill(false));
  };

  // Mass Box / Case Simulator Handler
  const handleOpenBoxOrCase = (type: 'box' | 'case') => {
    if (isCurrentSetLocked || selectedSet.cards.length === 0) return;
    playSound.click();
    setIsSimulating(true);

    const cost = 0; // Free opening

    setTimeout(() => {
      let allCards: WixossCard[] = [];
      let totalPacks = 0;
      let godPackCount = 0;
      let boxPacks: WixossCard[][] = [];
      let caseResult: ReturnType<typeof openBoosterCase> | null = null;

      if (type === 'box') {
        boxPacks = openBoosterBox(selectedSet, selectedSet.packsPerBox || 14, isGodPackMode);
        totalPacks = boxPacks.length;
        godPackCount = (boxPacks as any).godPackCount ?? (isGodPackMode ? boxPacks.length : 0);
        boxPacks.forEach(p => allCards.push(...p));
      } else {
        const caseBoxCount = selectedSet.boxesPerCase || (selectedSet.era === 'All Star' || selectedSet.era === 'Key' ? 18 : 16);
        caseResult = openBoosterCase(selectedSet, caseBoxCount, isGodPackMode);
        totalPacks = caseResult.boxes.length * (selectedSet.packsPerBox || 14);
        allCards = caseResult.allCards;
        godPackCount = caseResult.godPackCount;
      }

      const rarityCounts: Record<string, number> = {
        C: 0, TK: 0, R: 0, LC: 0, SR: 0, LR: 0, PI: 0, LRe: 0, UAR: 0, SCR: 0, SEC: 0, DiR: 0, UR: 0, LRP: 0, SRP: 0, PR: 0
      };

      allCards.forEach(c => {
        rarityCounts[c.rarity] = (rarityCounts[c.rarity] || 0) + 1;
      });

      const rarityPriority: Record<string, number> = {
        UR: 100,
        UAR: 90,
        SEC: 80,
        SCR: 80,
        DiR: 70,
        LRP: 65,
        SRP: 60,
        LRe: 55,
        LR: 50,
        PR: 45,
        SR: 40,
        PI: 35
      };

      const topHits = [...allCards]
        .filter(c => ['SCR', 'SEC', 'SR', 'LR', 'PI', 'LRe', 'UAR', 'UR', 'DiR', 'LRP', 'SRP', 'PR'].includes(c.rarity) || c.type === 'PIECE')
        .sort((a, b) => (rarityPriority[b.rarity] || 0) - (rarityPriority[a.rarity] || 0));

      setBoxResults({
        type,
        totalPacks,
        totalCost: cost,
        cards: allCards,
        topHits,
        godPackCount,
        rarityCounts
      });

      onMassCardsOpened(allCards, cost);
      setIsSimulating(false);

      // Record in Recent Pack History (up to 10 newest packs)
      const newPackHistoryItems: RecentPackHistoryEntry[] = [];
      if (type === 'box') {
        boxPacks.forEach((packCards, idx) => {
          newPackHistoryItems.push({
            id: `boxpack-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
            packNumber: packSequenceCount + idx,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            set: selectedSet,
            cards: packCards,
            isGodPack: isGodPackMode || (godPackCount > 0 && idx < godPackCount),
            topHit: getTopHitFromCards(packCards)
          });
        });
        setPackSequenceCount(prev => prev + boxPacks.length);
      } else if (caseResult) {
        let packIdx = 0;
        caseResult.boxes.forEach(box => {
          box.forEach(packCards => {
            newPackHistoryItems.push({
              id: `casepack-${Date.now()}-${packIdx}-${Math.random().toString(36).substring(2, 6)}`,
              packNumber: packSequenceCount + packIdx,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              set: selectedSet,
              cards: packCards,
              isGodPack: isGodPackMode,
              topHit: getTopHitFromCards(packCards)
            });
            packIdx++;
          });
        });
        setPackSequenceCount(prev => prev + packIdx);
      }
      setRecentPackHistory(prev => [...newPackHistoryItems.reverse(), ...prev].slice(0, 50));

      // Record in Recent Pulls Session Log
      const newEntry: RecentPullEntry = {
        id: `pull-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        mode: type,
        setName: selectedSet.name,
        setCode: selectedSet.code,
        setCoverImage: selectedSet.coverImage,
        isGodPack: isGodPackMode,
        cards: allCards,
        topHits: topHits,
        totalCount: allCards.length
      };
      setRecentPulls(prev => [newEntry, ...prev].slice(0, 40));

      if (isGodPackMode) {
        playSound.godPackFanfare();
        confetti({
          particleCount: 150,
          spread: 150,
          origin: { y: 0.5 }
        });
      } else if (topHits.some(h => ['SCR', 'SEC', 'UR', 'UAR', 'LRP', 'DiR'].includes(h.rarity))) {
        playSound.superRareFanfare();
        confetti({
          particleCount: 100,
          spread: 120,
          origin: { y: 0.5 }
        });
      } else {
        playSound.rareChime();
      }
    }, isQuickOpen ? 80 : 600);
  };

  const allFlipped = flippedCards.length > 0 && flippedCards.every(f => f);

  // Keyboard shortcut listener: Space or Enter to rapidly open packs
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName) || isSetModalOpen) {
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        if (openMode === 'pack') {
          e.preventDefault();
          if (packState === 'sealed') {
            handleTearOpen();
          } else if (packState === 'opened') {
            if (isQuickOpen) {
              handleTearOpen(true);
            } else if (!allFlipped) {
              handleRevealAll();
            } else {
              handleResetPack();
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openMode, packState, isQuickOpen, isSetModalOpen, allFlipped, selectedSet, isGodPackMode]);

  const totalRecentCards = recentPulls.reduce((sum, p) => sum + p.totalCount, 0);
  const totalRecentHits = recentPulls.reduce((sum, p) => sum + p.topHits.length, 0);

  return (
    <div className="flex flex-col items-center justify-center w-full space-y-5">
      {/* BOOSTER SET & OPENING MODE SELECTOR BAR */}
      <div className="w-full bg-[#111116] p-4 sm:p-5 rounded-2xl border border-white/[0.08] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden">
        {/* Subtle background ambient glow of set */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-600/[0.04] rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        {/* LEFT: SET INFORMATION */}
        <div className="flex items-center space-x-4 w-full md:w-auto relative z-10">
          <div className="relative group shrink-0">
            <img
              src={selectedSet.coverImage}
              alt={selectedSet.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(selectedSet);
              }}
              className="h-24 aspect-[505/1007] object-cover rounded-xl border border-white/15 shadow-xl transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 pointer-events-none" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2 text-[11px] mb-1">
              <span className="font-mono font-bold uppercase tracking-wider text-fuchsia-400">
                {selectedSet.code}
              </span>
              {isCurrentSetLocked && (
                <>
                  <span className="text-white/30" aria-hidden="true">·</span>
                  <span className="text-amber-300 font-medium font-mono text-[10px] tracking-wide flex items-center gap-1 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">
                    <Lock className="w-2.5 h-2.5" /> Requires Lv.{selectedSet.requiredLevel}
                  </span>
                </>
              )}
              <span className="text-white/30" aria-hidden="true">·</span>
              {selectedSet.era && (
                <span className="text-indigo-300 font-medium font-mono text-[10px] tracking-wide">
                  {selectedSet.era}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white truncate max-w-sm sm:max-w-md md:max-w-lg">
              {selectedSet.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-white/50 mt-0.5">
              <span className="truncate max-w-[240px] sm:max-w-xs">{selectedSet.subName}</span>
              <span className="text-white/20" aria-hidden="true">/</span>
              <span className="font-mono text-white/60 shrink-0">{selectedSet.cards.length} Cards in Set</span>
            </div>
          </div>
        </div>

        {/* RIGHT: MODE SWITCHER & SEPARATE SET SELECTOR BUTTON */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-start md:justify-end relative z-10">
          {/* OPENING MODE TABS */}
          <div className="flex items-center bg-[#09090D] border border-white/[0.08] p-1 rounded-xl shrink-0 shadow-inner">
            <button
              onClick={() => {
                setOpenMode('pack');
                playSound.click();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center space-x-1.5 transition-all ${
                openMode === 'pack'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-900/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Pack ({selectedSet.cardsPerPack || 8}C)</span>
            </button>

            <button
              onClick={() => {
                setOpenMode('box');
                playSound.click();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center space-x-1.5 transition-all ${
                openMode === 'box'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-900/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>Box ({selectedSet.packsPerBox || 14}P)</span>
            </button>

            <button
              onClick={() => {
                setOpenMode('case');
                playSound.click();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center space-x-1.5 transition-all ${
                openMode === 'case'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-900/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                Case ({selectedSet.boxesPerCase || (selectedSet.era === 'All Star' || selectedSet.era === 'Key' ? 18 : 16)}B)
              </span>
            </button>
          </div>

          {/* CUSTOM PACK STUDIO BUTTON */}
          {onNavigateToCustomPack && (
            <button
              onClick={() => {
                playSound.click();
                onNavigateToCustomPack();
              }}
              className="px-3 py-2 rounded-xl bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/30 hover:border-fuchsia-400 text-fuchsia-300 hover:text-white font-medium text-xs flex items-center space-x-1.5 transition-all shadow-sm shrink-0"
              title="Create custom packs: configure card count, card types, rarities and artists"
            >
              <Sliders className="w-3.5 h-3.5 text-fuchsia-400" />
              <span className="hidden sm:inline">Custom Pack</span>
            </button>
          )}

          {/* DEDICATED SEPARATE 'CHANGE BOOSTER SET' BUTTON */}
          <button
            onClick={() => {
              playSound.click();
              setIsSetModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] hover:border-fuchsia-500/50 text-white font-semibold text-xs tracking-wide flex items-center space-x-2 transition-all shadow-sm shrink-0 active:scale-95"
          >
            <FolderOpen className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Set: <strong className="text-fuchsia-300 font-mono ml-0.5">{selectedSet.code}</strong></span>
            <ChevronDown className="w-3 h-3 text-white/50" />
          </button>
        </div>
      </div>

      {/* 0 CARDS / COLLABORATION SET INITIALIZED BANNER */}
      {selectedSet.cards.length === 0 && (
        <div className="w-full p-4 rounded-2xl bg-sky-950/30 border border-sky-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-sky-200">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 shrink-0">
              <Sparkles className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white tracking-wide">
                  {selectedSet.name} ({selectedSet.code}) • 0 Cards
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  Profile Initialized
                </span>
              </div>
              <p className="text-xs text-sky-200/80 mt-1">
                Booster pack profile is registered with 0 cards. View official collaboration set details on WIXOSS Fandom Wiki.
              </p>
            </div>
          </div>
          {selectedSet.wikiUrl && (
            <a
              href={selectedSet.wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-2 transition-all shrink-0"
            >
              <span>Wiki Set Page</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1" />
            </a>
          )}
        </div>
      )}

      {/* LOCKED BOOSTER PACK BANNER */}
      {isCurrentSetLocked && (
        <div className="w-full p-4.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-amber-200 shadow-xl shadow-amber-950/20">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 shrink-0">
              <Lock className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white tracking-wide">
                  {selectedSet.name} ({selectedSet.code}) Locked
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Requires Level {selectedSet.requiredLevel}
                </span>
              </div>
              <p className="text-xs text-amber-200/80 mt-1">
                You are currently <strong className="text-white">Selector Level {playerLevel}</strong>. Gain EXP by opening booster packs and acquiring cards to reach <strong className="text-amber-300">Level {selectedSet.requiredLevel}</strong> and unlock this pack!
              </p>
            </div>
          </div>
          {onOpenAccountModal && (
            <button
              onClick={() => {
                playSound.click();
                onOpenAccountModal();
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-2 transition-all shrink-0 active:scale-95"
            >
              <span>View Selector Level ({playerLevel}/{selectedSet.requiredLevel})</span>
            </button>
          )}
        </div>
      )}

      {/* SIMULATOR QUICK CONTROLS: QUICK OPEN & GOD PACK MODE */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* QUICK OPEN TOGGLE BANNER */}
        <div
          id="quick-open-banner"
          className={`p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-3 ${
            isQuickOpen
              ? 'bg-cyan-950/20 border-cyan-500/40 shadow-lg shadow-cyan-950/30'
              : 'bg-[#111116] border-white/[0.08]'
          }`}
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl border transition-all shrink-0 ${
                isQuickOpen
                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-white/40'
              }`}
            >
              <Zap className={`w-4 h-4 ${isQuickOpen ? 'fill-cyan-300 text-cyan-300 animate-pulse' : ''}`} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold tracking-wide text-white">
                  Quick Open
                </span>
                <span className={`text-[10px] font-mono tracking-wider ${isQuickOpen ? 'text-cyan-300 font-bold' : 'text-white/40'}`}>
                  {isQuickOpen ? '· Instant' : '· Normal'}
                </span>
              </div>
              <p className="text-[11px] text-white/50 mt-0.5 truncate">
                {isQuickOpen
                  ? 'Instant batch roll.'
                  : 'Normal pack sequence.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {openMode === 'pack' && (
              <button
                type="button"
                onClick={() => handleQuickOpenBatch(10)}
                disabled={selectedSet.cards.length === 0}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-[11px] font-mono font-bold flex items-center gap-1 transition-all active:scale-95 disabled:opacity-40"
                title="Rapidly roll 10 packs instantly for fast statistics"
              >
                <FastForward className="w-3 h-3 text-cyan-400" />
                <span>+10</span>
              </button>
            )}
            <button
              id="quick-open-mode-toggle"
              type="button"
              role="switch"
              aria-checked={isQuickOpen}
              onClick={toggleQuickOpen}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none ${
                isQuickOpen
                  ? 'bg-cyan-500 border-cyan-400'
                  : 'bg-zinc-800 border-white/20'
              }`}
              title="Toggle Quick Open mode"
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out mt-[2px] ml-[2px] flex items-center justify-center ${
                  isQuickOpen ? 'translate-x-5 bg-cyan-50' : 'translate-x-0'
                }`}
              >
                {isQuickOpen ? <Zap className="w-2.5 h-2.5 text-cyan-600 fill-cyan-500" /> : null}
              </span>
            </button>
          </div>
        </div>


        {/* GOD PACK MODE TESTING TOGGLE BANNER */}
        <div
          id="god-pack-banner"
          className={`p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-3 ${
            isGodPackMode
              ? 'bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-950/30'
              : 'bg-[#111116] border-white/[0.08]'
          }`}
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl border transition-all shrink-0 ${
                isGodPackMode
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                  : 'bg-white/[0.04] border-white/[0.08] text-white/40'
              }`}
            >
              <Crown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold tracking-wide text-white">
                  God Pack Mode
                </span>
                <span className={`text-[10px] font-mono tracking-wider ${isGodPackMode ? 'text-amber-300 font-bold' : 'text-white/40'}`}>
                  {isGodPackMode ? '· 100% Foils' : '· Official Rates'}
                </span>
              </div>
              <p className="text-[11px] text-white/50 mt-0.5 truncate">
                {isGodPackMode
                  ? 'Guaranteed 100% High-Rarity hits.'
                  : 'Official drop rates.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              id="god-pack-mode-toggle"
              type="button"
              role="switch"
              aria-checked={isGodPackMode}
              onClick={() => {
                const nextState = !isGodPackMode;
                setIsGodPackMode(nextState);
                if (nextState) {
                  playSound.godPackFanfare();
                  confetti({
                    particleCount: 50,
                    spread: 60,
                    origin: { y: 0.3 },
                    colors: ['#fbbf24', '#f59e0b', '#ec4899', '#ffffff']
                  });
                } else {
                  playSound.click();
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none ${
                isGodPackMode
                  ? 'bg-amber-500 border-amber-400'
                  : 'bg-zinc-800 border-white/20'
              }`}
              title="Toggle God Pack mode"
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out mt-[2px] ml-[2px] flex items-center justify-center ${
                  isGodPackMode ? 'translate-x-5 bg-amber-50' : 'translate-x-0'
                }`}
              >
                {isGodPackMode ? <Flame className="w-2.5 h-2.5 text-amber-600 fill-amber-500" /> : null}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* BOOSTER SET SELECTION MODAL */}
      {isSetModalOpen && (() => {
        // Calculate filtered sets and counts (omit standalone sets without pack)
        const allFilteredSets = WIXOSS_BOOSTER_SETS.filter(set => {
          if (set.hasPack === false) return false;
          const matchesEra = selectedModalEra === 'all' || set.era === selectedModalEra;
          const matchesRarity = checkSetHasRarity(set, selectedRarityFilter);
          const matchesQuery = checkSetMatchesSearch(set, setSearchQuery);
          return matchesEra && matchesRarity && matchesQuery;
        });

        const isFilteringActive = setSearchQuery.trim() !== '' || selectedRarityFilter !== 'all' || selectedModalEra !== 'all';

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="bg-[#131318] border border-white/[0.08] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
              {/* MODAL HEADER */}
              <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#0D0D11]">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">Select Booster Set</h3>
                    <p className="text-xs text-white/50">Choose an official expansion set across WIXOSS eras</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    playSound.click();
                    setIsSetModalOpen(false);
                  }}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* SEARCH BAR & RARITY FILTER CONTROLS */}
              <div className="p-3 sm:px-5 sm:py-3.5 bg-[#0D0D11] border-b border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {/* Text Search Input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                  <input
                    type="text"
                    value={setSearchQuery}
                    onChange={(e) => setSetSearchQuery(e.target.value)}
                    placeholder="Search sets by name, code (e.g. WX24-P1), LRIG, or card..."
                    className="w-full pl-9 pr-8 py-2 bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.08] focus:border-fuchsia-500/50 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none transition-all"
                  />
                  {setSearchQuery && (
                    <button
                      onClick={() => setSetSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-0.5 rounded transition-colors"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Rarity Filter Dropdown */}
                <div className="relative shrink-0 sm:w-64">
                  <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-fuchsia-400 pointer-events-none" />
                  <select
                    value={selectedRarityFilter}
                    onChange={(e) => {
                      setSelectedRarityFilter(e.target.value);
                      playSound.click();
                    }}
                    className="w-full pl-8 pr-8 py-2 bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.08] focus:border-fuchsia-500/50 rounded-xl text-xs text-white appearance-none cursor-pointer focus:outline-none transition-all font-medium"
                  >
                    {SET_RARITY_FILTER_OPTIONS.map(opt => {
                      const count = opt.value === 'all'
                        ? WIXOSS_BOOSTER_SETS.filter(s => s.hasPack !== false).length
                        : WIXOSS_BOOSTER_SETS.filter(s => s.hasPack !== false && checkSetHasRarity(s, opt.value)).length;
                      return (
                        <option key={opt.value} value={opt.value} className="bg-[#141418] text-white">
                          {opt.label} ({count} {count === 1 ? 'Set' : 'Sets'})
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                </div>
              </div>

              {/* ERA FILTER TABS */}
              <div className="px-4 sm:px-5 py-2.5 bg-[#0D0D11]/90 border-b border-white/[0.06] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      playSound.click();
                      setSelectedModalEra('all');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                      selectedModalEra === 'all'
                        ? 'bg-fuchsia-600 text-white shadow-sm'
                        : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    All Format ({WIXOSS_BOOSTER_SETS.filter(s => s.hasPack !== false && checkSetHasRarity(s, selectedRarityFilter) && checkSetMatchesSearch(s, setSearchQuery)).length})
                  </button>
                  {BOOSTER_ERAS.map(era => {
                    const count = WIXOSS_BOOSTER_SETS.filter(
                      s => s.hasPack !== false && s.era === era && checkSetHasRarity(s, selectedRarityFilter) && checkSetMatchesSearch(s, setSearchQuery)
                    ).length;
                    return (
                      <button
                        key={era}
                        onClick={() => {
                          playSound.click();
                          setSelectedModalEra(era);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                          selectedModalEra === era
                            ? 'bg-fuchsia-600 text-white shadow-sm'
                            : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08]'
                        }`}
                      >
                        {era} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* ACTIVE FILTER RESET BUTTON */}
                {isFilteringActive && (
                  <button
                    onClick={() => {
                      setSetSearchQuery('');
                      setSelectedRarityFilter('all');
                      setSelectedModalEra('all');
                      playSound.click();
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[11px] font-medium transition-colors shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>

              {/* MODAL BODY: SET GRID GROUPED BY ERA */}
              <div className="p-4 sm:p-5 overflow-y-auto space-y-6 max-h-[60vh]">
                {allFilteredSets.length === 0 ? (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center space-y-3.5">
                    <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-fuchsia-400/70 shadow-inner">
                      <Search className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">No Booster Sets Found</h4>
                      <p className="text-xs text-white/50 max-w-sm mt-1">
                        No expansion sets matched your search{setSearchQuery ? ` "${setSearchQuery}"` : ''} 
                        {selectedRarityFilter !== 'all' ? ` with rarity ${selectedRarityFilter}` : ''}.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSetSearchQuery('');
                        setSelectedRarityFilter('all');
                        setSelectedModalEra('all');
                        playSound.click();
                      }}
                      className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  BOOSTER_ERAS
                    .filter(era => selectedModalEra === 'all' || selectedModalEra === era)
                    .map(era => {
                      const eraSets = WIXOSS_BOOSTER_SETS.filter(
                        s => s.hasPack !== false &&
                             s.era === era && 
                             checkSetHasRarity(s, selectedRarityFilter) && 
                             checkSetMatchesSearch(s, setSearchQuery)
                      );
                      if (eraSets.length === 0) return null;

                      return (
                        <div key={era} className="space-y-2.5">
                          {/* ERA HEADER */}
                          <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                            <div className="flex items-center space-x-2">
                              <span className="w-2 h-2 rounded-full bg-fuchsia-400"></span>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-white/90">
                                {era}
                              </h4>
                            </div>
                            <span className="text-[10px] font-mono text-white/40 font-semibold">
                              {eraSets.length} {eraSets.length === 1 ? 'Set' : 'Sets'}
                            </span>
                          </div>

                          {/* SETS IN THIS ERA */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {eraSets.map(set => {
                              const isSelected = selectedSet.id === set.id;
                              const keyRarities = getKeyRaritiesForSet(set);
                              const matchingRarityCount = selectedRarityFilter !== 'all' 
                                ? countCardsWithRarityInSet(set, selectedRarityFilter) 
                                : 0;

                              return (
                                <div
                                  key={set.id}
                                  onClick={() => {
                                    if (packState !== 'sealed') handleResetPack();
                                    setBoxResults(null);
                                    onSelectSet(set);
                                    playSound.click();
                                    setIsSetModalOpen(false);
                                  }}
                                  className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer flex gap-3.5 ${
                                    isSelected
                                      ? 'bg-fuchsia-950/20 border-fuchsia-500/60 shadow-md'
                                      : 'bg-[#0D0D11] border-white/[0.06] hover:border-white/[0.15] hover:bg-white/[0.02]'
                                  }`}
                                >
                                  <img
                                    src={set.coverImage}
                                    alt={set.name}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(set);
                                    }}
                                    className="h-28 aspect-[505/1007] object-cover rounded-lg border border-white/[0.08] shadow shrink-0"
                                  />

                                  <div className="flex flex-col justify-between flex-1 min-w-0">
                                    <div>
                                      <div className="flex items-center justify-between gap-1 mb-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/25">
                                            {set.code}
                                          </span>
                                          {isSetLocked(set) && (
                                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                                              <Lock className="w-2.5 h-2.5" /> Lv.{set.requiredLevel}
                                            </span>
                                          )}
                                        </div>
                                        {isSelected && (
                                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                                            <Check className="w-3 h-3" /> Selected
                                          </span>
                                        )}
                                      </div>
                                      <h4 className="text-sm font-bold text-white truncate group-hover:text-fuchsia-300 transition-colors">
                                        {set.name}
                                      </h4>
                                      <p className="text-[11px] text-white/50 truncate mt-0.5">
                                        {set.subName}
                                      </p>

                                      {/* KEY RARITIES BADGES */}
                                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                                        {keyRarities.map(r => (
                                          <span
                                            key={r}
                                            className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${getRarityBadgeStyle(r)}`}
                                          >
                                            {r}
                                          </span>
                                        ))}

                                        {selectedRarityFilter !== 'all' && matchingRarityCount > 0 && (
                                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 flex items-center gap-0.5">
                                            <Sparkle className="w-2.5 h-2.5" />
                                            {matchingRarityCount} {selectedRarityFilter}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-white/40">
                                      <span className="flex items-center gap-1 font-mono">
                                        <Calendar className="w-3 h-3 text-white/30" />
                                        {set.releaseDate}
                                      </span>
                                      <span className={`font-mono font-semibold ${set.cards.length === 0 ? 'text-sky-400' : 'text-emerald-400'}`}>
                                        {set.cards.length === 0 ? '0 Cards (Catalog)' : `${set.cards.length} Cards`} • {set.cardsPerPack || 8}/pack
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>

              {/* MODAL FOOTER */}
              <div className="p-4 border-t border-white/[0.08] bg-[#0D0D11] flex items-center justify-between">
                <span className="text-xs text-white/50 font-mono">
                  Showing <strong className="text-white">{allFilteredSets.length}</strong> of {WIXOSS_BOOSTER_SETS.filter(s => s.hasPack !== false).length} Sets
                </span>
                <button
                  onClick={() => setIsSetModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODE 1: SINGLE PACK OPENER VIEW */}
      {openMode === 'pack' && (
        <>
          {packState === 'sealed' && (
            <div className="flex flex-col items-center space-y-6 animate-fade-in my-6">
              {/* REALISTIC FOIL BOOSTER PACK WITH SERRATED CRIMP & TEAR STRIP (SIZE 505x1007) */}
              <div
                onClick={selectedSet.cards.length === 0 ? undefined : handleTearOpen}
                className={`group relative w-[320px] sm:w-[380px] md:w-[420px] max-w-[90vw] aspect-[505/1007] rounded-2xl ${
                  selectedSet.cards.length === 0 ? 'cursor-default' : 'cursor-pointer'
                } select-none overflow-hidden border-2 transition-all duration-300 hover:scale-[1.015] bg-slate-950 flex flex-col justify-between shadow-2xl ${
                  isGodPackMode
                    ? 'border-amber-400/80 shadow-[0_0_60px_rgba(245,158,11,0.4)] hover:shadow-[0_0_80px_rgba(245,158,11,0.7)]'
                    : 'border-fuchsia-500/50 shadow-[0_0_50px_rgba(217,70,239,0.25)] hover:shadow-[0_0_75px_rgba(217,70,239,0.5)]'
                }`}
              >
                {/* AMBIENT RUNNING FOIL LIGHT SWEEP */}
                <div className="pack-ambient-foil-glare z-25" />

                {/* TOP SERRATED FOIL CRIMP */}
                <div className="h-8 w-full pack-crimp-top flex items-center justify-between px-4 z-30 shrink-0 border-b border-black/40">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-black tracking-widest px-1.5 py-0.5 rounded bg-white/10 text-white border border-white/20 shadow-inner">
                      {selectedSet.code}
                    </span>
                    <span className="text-[9px] font-mono tracking-widest text-white/50">
                      {isGodPackMode ? 'WX-GOD-FOIL SEAL' : 'OFFICIAL FOIL SEAL'}
                    </span>
                  </div>
                  <div className="flex space-x-1.5 items-center">
                    <div className={`w-1.5 h-1.5 rounded-full ${isGodPackMode ? 'bg-amber-400 animate-ping' : 'bg-fuchsia-400/70'}`} />
                    <div className={`w-1.5 h-1.5 rounded-full ${isGodPackMode ? 'bg-yellow-300' : 'bg-indigo-400/70'}`} />
                  </div>
                </div>

                {/* TEAR HERE PERFORATION STRIP */}
                <div
                  className={`relative z-20 py-2.5 px-4 border-y border-dashed flex items-center justify-between transition-colors shadow-md ${
                    isGodPackMode
                      ? 'bg-gradient-to-r from-amber-950/95 via-yellow-950/95 to-amber-950/95 border-amber-400/70 text-amber-200'
                      : 'bg-gradient-to-r from-fuchsia-950/95 via-indigo-950/95 to-fuchsia-950/95 border-fuchsia-400/40 text-fuchsia-200 group-hover:border-fuchsia-300'
                  }`}
                >
                  <div className="flex items-center space-x-2 font-bold text-xs uppercase tracking-[0.2em]">
                    {isGodPackMode ? (
                      <>
                        <Crown className="w-4 h-4 text-amber-400 animate-bounce" />
                        <span className="text-amber-300 animate-pulse">★ GOD PACK: TEAR OPEN ★</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-fuchsia-400 animate-spin" />
                        <span className="tracking-widest">TEAR & PEEL OPEN</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center space-x-1.5 font-mono text-[10px]">
                    <span className={isGodPackMode ? 'text-amber-200' : 'text-white/60'}>PULL</span>
                    <span className={`font-black ${isGodPackMode ? 'text-amber-400' : 'text-fuchsia-400'} group-hover:translate-x-1 transition-transform`}>▶▶</span>
                  </div>
                </div>

                {/* PACK MAIN ARTWORK & HOLOGRAPHIC SHEEN */}
                <div className="relative flex-1 w-full overflow-hidden bg-slate-900">
                  <img
                    src={selectedSet.coverImage}
                    alt={selectedSet.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(selectedSet);
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Holographic Prismatic Sheen On Foil */}
                  <div className={`holo-rainbow-prism-layer transition-opacity ${isGodPackMode ? 'opacity-70 group-hover:opacity-100' : 'opacity-40 group-hover:opacity-70'}`} />
                  <div className={`holo-shimmer-layer transition-opacity ${isGodPackMode ? 'opacity-80 group-hover:opacity-100' : 'opacity-50 group-hover:opacity-100'}`} />

                  {/* Glass Gloss Reflex Diagonal */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                  {/* LOCKED OVERLAY IF CURRENT SET IS LOCKED */}
                  {isCurrentSetLocked && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center z-20">
                      <div className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 mb-3 shadow-lg animate-pulse">
                        <Lock className="w-8 h-8 text-amber-300" />
                      </div>
                      <span className="text-sm font-bold text-white uppercase tracking-wider block">
                        LOCKED PACK
                      </span>
                      <span className="text-xs text-amber-300 font-semibold font-mono mt-1 block">
                        Requires Selector Level {selectedSet.requiredLevel}
                      </span>
                      <span className="text-[11px] text-white/50 mt-1 block max-w-[200px]">
                        Current Level: {playerLevel} / {selectedSet.requiredLevel}
                      </span>
                    </div>
                  )}

                  {/* Pack Overlay Badge */}
                  <div className="absolute bottom-4 inset-x-4 bg-[#0A0A0E]/85 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10 text-center shadow-lg">
                    {isCurrentSetLocked ? (
                      <span className="text-[10px] font-mono font-bold block uppercase tracking-widest text-amber-300">
                        🔒 LOCKED · REQUIRES LEVEL {selectedSet.requiredLevel}
                      </span>
                    ) : isGodPackMode ? (
                      <span className="text-[10px] font-mono font-bold block uppercase tracking-widest text-amber-300">
                        ★ GUARANTEED 100% HIGH RARITY ★
                      </span>
                    ) : null}
                    <span className="text-xs sm:text-sm text-white/95 font-semibold mt-0.5 block">
                      {isCurrentSetLocked ? `Reach Selector Level ${selectedSet.requiredLevel} to unlock` : isGodPackMode ? `${selectedSet.cardsPerPack || 8} Ultra & Super Foils Inside` : `${selectedSet.cardsPerPack} Cards Per Pack · ${selectedSet.name}`}
                    </span>
                  </div>
                </div>

                {/* BOTTOM SERRATED FOIL CRIMP */}
                <div className="h-8 w-full pack-crimp-bottom flex items-center justify-between px-4 z-30 shrink-0 border-t border-black/40">
                  <div className="flex items-center space-x-2">
                    <span className="text-[9px] font-mono font-bold text-white/70">
                      {selectedSet.code}
                    </span>
                    <span className="text-[9px] font-mono text-white/40">
                      • {isGodPackMode ? 'GOD TIER SIMULATION' : `${selectedSet.era.toUpperCase()} ERA`}
                    </span>
                  </div>
                  <span className={`text-[9px] font-mono font-medium ${isGodPackMode ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {isGodPackMode ? '100% FOIL HITS' : 'AUTHENTIC SEAL'}
                  </span>
                </div>
              </div>

              <div className="w-full max-w-[440px] flex flex-col items-center gap-2">
                <button
                  onClick={() => handleTearOpen()}
                  disabled={selectedSet.cards.length === 0 || isCurrentSetLocked}
                  className={`w-full py-4 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-[0.3em] flex items-center justify-center space-x-2 transition-all transform ${
                    selectedSet.cards.length === 0 || isCurrentSetLocked
                      ? 'bg-slate-800/80 border border-white/10 text-white/40 cursor-not-allowed'
                      : 'hover:scale-[1.02] active:scale-95 shadow-lg ' + (
                          isGodPackMode
                            ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black shadow-[0_0_35px_rgba(245,158,11,0.5)] border border-amber-200/50'
                            : isQuickOpen
                            ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_25px_rgba(6,182,212,0.4)] border border-cyan-400/40'
                            : 'bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white shadow-[0_0_25px_rgba(217,70,239,0.4)]'
                        )
                  }`}
                  title={isCurrentSetLocked ? `Requires Selector Level ${selectedSet.requiredLevel} to open` : isQuickOpen ? "Open pack instantly (skips peeling animation) [Space/Enter]" : "Tear and peel pack"}
                >
                  {isCurrentSetLocked ? (
                    <span className="flex items-center gap-2 text-amber-300">
                      <Lock className="w-4 h-4 text-amber-400" />
                      LOCKED • REQUIRES LEVEL {selectedSet.requiredLevel}
                    </span>
                  ) : selectedSet.cards.length === 0 ? (
                    <span>BOOSTER PACK REGISTERED (0 CARDS)</span>
                  ) : isGodPackMode ? (
                    <>
                      <Crown className="w-4 h-4 text-slate-950 animate-bounce" />
                      <span>★ {isQuickOpen ? 'QUICK OPEN GOD PACK' : 'TEAR GOD PACK'} (100% HITS) ★</span>
                    </>
                  ) : isQuickOpen ? (
                    <>
                      <Zap className="w-4 h-4 text-cyan-200 fill-cyan-300 animate-pulse" />
                      <span>Quick Open 1 Pack (Instant)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white animate-spin" />
                      <span>Tear & Peel 1 Pack (FREE)</span>
                    </>
                  )}
                </button>

                {isQuickOpen && selectedSet.cards.length > 0 && (
                  <button
                    onClick={() => handleQuickOpenBatch(10)}
                    disabled={isCurrentSetLocked}
                    className={`w-full py-2.5 rounded-xl font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm ${
                      isCurrentSetLocked
                        ? 'bg-slate-800/40 border border-white/5 text-white/30 cursor-not-allowed'
                        : 'bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-400/30 text-cyan-300 hover:text-cyan-200 active:scale-95'
                    }`}
                    title={isCurrentSetLocked ? `Requires Selector Level ${selectedSet.requiredLevel}` : "Instantly roll and add 10 packs to statistics"}
                  >
                    <FastForward className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Quick Open 10 Packs (Batch Roll)</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* REALISTIC 3D PEELING & DRAMATIC CARD REVEAL SEQUENCE (SIZE 505x1007) */}
          {packState === 'tearing' && (
            <div className="relative w-[340px] sm:w-[390px] md:w-[440px] max-w-[90vw] aspect-[505/1007] my-6 flex items-center justify-center select-none overflow-visible">
              {/* Radiance Energy Shockwave */}
              <div
                className={`absolute w-[450px] h-[450px] sm:w-[550px] sm:h-[550px] rounded-full border-4 pack-shockwave-anim pointer-events-none ${
                  isGodPackMode
                    ? 'border-amber-400 shadow-[0_0_60px_rgba(245,158,11,0.9)]'
                    : 'border-fuchsia-400 shadow-[0_0_50px_rgba(217,70,239,0.8)]'
                }`}
              />

              {/* Prismatic Rotating Burst Rays */}
              <div
                className={`absolute w-[500px] h-[500px] sm:w-[700px] sm:h-[700px] rounded-full pack-burst-rays-anim pointer-events-none blur-xl ${
                  isGodPackMode
                    ? 'bg-gradient-to-r from-amber-400/50 via-yellow-300/50 to-amber-500/50'
                    : 'bg-gradient-to-r from-amber-400/30 via-fuchsia-500/40 to-cyan-400/30'
                }`}
              />

              {/* TOP FOIL CRIMP TEARING & FLYING OFF */}
              <div
                className={`absolute top-0 inset-x-0 h-[19%] rounded-t-2xl overflow-hidden pack-peel-top-anim z-40 shadow-2xl border-2 bg-slate-950 ${
                  isGodPackMode ? 'border-amber-400' : 'border-fuchsia-400/80'
                }`}
              >
                <div className="h-8 w-full pack-crimp-top" />
                <img
                  src={selectedSet.coverImage}
                  alt="Pack Top"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(selectedSet);
                  }}
                  className="w-full h-full object-cover object-top filter brightness-125"
                />
                {/* Glowing Laser Tear Cut */}
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-300 via-white to-fuchsia-400 shadow-[0_0_15px_#fff]" />
              </div>

              {/* REVEALING 3D CARD STACK INSIDE */}
              <div className="absolute w-64 h-[370px] sm:w-72 sm:h-[420px] rounded-xl bg-[#141418] border-2 border-white/40 pack-cards-emerge-anim z-30 shadow-[0_0_40px_rgba(255,255,255,0.4)] flex flex-col items-center justify-center p-4 overflow-hidden">
                {/* Rainbow Foil Shimmer on Emerging Card Back */}
                <div className="holo-rainbow-prism-layer opacity-80" />
                <div className="holo-ur-shimmer-layer opacity-70" />
                <div className="holo-foil-sparkles" />

                <div className="relative z-10 text-center space-y-2">
                  {isGodPackMode ? (
                    <Crown className="w-12 h-12 text-amber-300 animate-bounce mx-auto drop-shadow-[0_0_15px_rgba(251,191,36,0.9)]" />
                  ) : (
                    <Sparkles className="w-10 h-10 text-amber-300 animate-spin mx-auto drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
                  )}
                  <span className="text-xs font-mono font-black uppercase tracking-[0.25em] text-white block drop-shadow-md">
                    {isGodPackMode ? 'GOD PACK UNLEASHED' : 'REVEALING CARDS'}
                  </span>
                  <span className={`text-[10px] font-mono block font-bold ${isGodPackMode ? 'text-amber-300' : 'text-fuchsia-300'}`}>
                    {isGodPackMode ? '8x GUARANTEED HIGH-RARITY FOILS' : `${openedCards.length} WIXOSS DIVAS READY`}
                  </span>
                </div>
              </div>

              {/* BOTTOM FOIL SLEEVE DROPPING DOWN */}
              <div
                className={`absolute bottom-0 inset-x-0 h-[81%] rounded-b-2xl overflow-hidden pack-peel-bottom-anim z-35 shadow-2xl border-2 bg-slate-950 ${
                  isGodPackMode ? 'border-amber-400' : 'border-fuchsia-500/60'
                }`}
              >
                {/* Glowing Laser Tear Top Edge */}
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-300 via-white to-fuchsia-400 shadow-[0_0_15px_#fff]" />
                <img
                  src={selectedSet.coverImage}
                  alt="Pack Bottom"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(selectedSet);
                  }}
                  className="w-full h-full object-cover object-bottom"
                />
                <div className="h-8 w-full pack-crimp-bottom absolute bottom-0 inset-x-0" />
              </div>

              {/* Tearing Status Banner */}
              <div className="absolute -bottom-12 inset-x-0 text-center">
                <p
                  className={`text-xs font-mono font-black uppercase tracking-[0.3em] animate-pulse ${
                    isGodPackMode
                      ? 'text-amber-300 drop-shadow-[0_0_12px_rgba(245,158,11,0.9)]'
                      : 'text-fuchsia-300 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]'
                  }`}
                >
                  {isGodPackMode ? '★ GOD PACK FOILS REVEALING... ★' : '★ FOIL PEELING & TEARING... ★'}
                </p>
              </div>
            </div>
          )}

          {packState === 'opened' && (
            <div className="w-full max-w-5xl flex flex-col items-center space-y-6 animate-fade-in">
              {/* GOD PACK CELEBRATION BANNER IF ACTIVE */}
              {isGodPackMode && (
                <div className="w-full bg-gradient-to-r from-amber-950/60 via-yellow-950/50 to-amber-950/60 p-3.5 rounded-xl border border-amber-400/60 shadow-lg flex items-center justify-between gap-2 animate-fade-in">
                  <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                    <Crown className="w-4 h-4 text-amber-400 animate-bounce" />
                    <span>God Pack Results • 8/8 Guaranteed Super/Ultra Rare Foil Hits!</span>
                  </div>
                  <span className="text-[10px] font-mono font-black text-amber-300 uppercase tracking-widest px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400/50">
                    100% GOD TIER
                  </span>
                </div>
              )}

              <div className="w-full flex flex-wrap items-center justify-between gap-3 bg-[#111116] p-3 sm:p-4 rounded-2xl border border-white/[0.08] shadow-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleRevealAll}
                    disabled={allFlipped}
                    className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 disabled:opacity-40 text-white font-medium text-xs tracking-wide flex items-center space-x-1.5 transition-all"
                  >
                    <Eye className="w-4 h-4 text-fuchsia-400" />
                    <span>Reveal All</span>
                  </button>

                  <button
                    id="open-next-pack-btn"
                    onClick={() => {
                      if (isQuickOpen) {
                        handleTearOpen(true);
                      } else {
                        handleResetPack();
                      }
                    }}
                    className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-md transition-all active:scale-95 ${
                      isGodPackMode
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-amber-900/30'
                        : isQuickOpen
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-900/30 border border-cyan-400/30'
                        : 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white shadow-fuchsia-900/30'
                    }`}
                    title={isQuickOpen ? "Open next pack instantly [Space/Enter]" : "Tear next pack"}
                  >
                    {isQuickOpen ? <Zap className="w-4 h-4 text-cyan-200 fill-cyan-300" /> : <RefreshCw className="w-4 h-4" />}
                    <span>
                      {isGodPackMode
                        ? (isQuickOpen ? 'Next God Pack' : 'Tear Next God Pack')
                        : (isQuickOpen ? 'Quick Next Pack' : 'Tear Next Pack')}
                    </span>
                  </button>

                  {isQuickOpen && (
                    <>
                      <button
                        onClick={() => handleQuickOpenBatch(10)}
                        className="px-3 py-2 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-400/30 text-cyan-300 hover:text-cyan-200 text-xs font-mono font-bold flex items-center space-x-1 transition-all active:scale-95 shadow-sm"
                        title="Instantly roll and add 10 packs to statistics"
                      >
                        <FastForward className="w-3.5 h-3.5" />
                        <span>+10</span>
                      </button>

                      <button
                        onClick={handleResetPack}
                        className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/60 hover:text-white text-xs font-mono transition-all flex items-center space-x-1"
                        title="Return to sealed pack preview"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Sealed</span>
                      </button>
                    </>
                  )}

                  {onNavigateToCollection && (
                    <button
                      onClick={onNavigateToCollection}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/80 hover:text-white font-medium text-xs tracking-wide flex items-center space-x-1.5 transition-all shadow-sm"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-fuchsia-400" />
                      <span>Collection</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center space-x-2 text-xs text-white/50 font-mono">
                  <span>Pack contents:</span>
                  <span className={`font-bold ${isGodPackMode ? 'text-amber-300' : 'text-fuchsia-400'}`}>
                    {openedCards.length} Cards
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 justify-items-center w-full py-4">
                {openedCards.map((card, idx) => (
                  <div
                    key={`${card.id}-${idx}`}
                    className={`flex flex-col items-center space-y-1.5 ${is3DAnimEnabled ? 'card-reveal-pop' : ''}`}
                    style={is3DAnimEnabled ? { animationDelay: `${idx * 75}ms` } : undefined}
                  >
                    <HoloCard
                      card={card}
                      isFlipped={flippedCards[idx]}
                      disableAnimations={!is3DAnimEnabled}
                      onFlip={() => handleFlipCard(idx)}
                      onClick={() => {
                        if (flippedCards[idx]) {
                          onOpenCardDetails(card);
                        } else {
                          handleFlipCard(idx);
                        }
                      }}
                      size="md"
                      highlightRarity={true}
                    />
                    {flippedCards[idx] && (
                      <div className="flex items-center space-x-1 mt-1">
                        {['UR', 'SEC', 'UAR', 'DiR', 'LRP'].includes(card.rarity) ? (
                          <span className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 flex items-center gap-1 shadow-sm">
                            <Sparkles className="w-3 h-3 text-amber-300" /> {card.rarity} PULL
                          </span>
                        ) : ['SR', 'LR', 'PI', 'LRe', 'SRP'].includes(card.rarity) || card.type === 'PIECE' ? (
                          <span className="text-[10px] font-mono font-semibold text-fuchsia-300 uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-400/25 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-fuchsia-400" /> {card.rarity}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-white/50 tracking-wide">
                            {card.code} · {card.rarity}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* MODE 2 & 3: BOOSTER BOX & CASE SIMULATOR VIEW */}
      {(openMode === 'box' || openMode === 'case') && (() => {
        const isAllStarOrKey = selectedSet.era === 'All Star' || selectedSet.era === 'Key';
        const caseBoxCount = selectedSet.boxesPerCase || (isAllStarOrKey ? 18 : 16);
        const packsInBox = selectedSet.packsPerBox || (isAllStarOrKey ? 20 : 14);
        const totalCasePacks = caseBoxCount * packsInBox;

        const hasSCR = selectedSet.cards.some(c => c.rarity === 'SCR' || c.rarity === 'SEC' || c.code.includes('SEC'));
        const hasSSR = isAllStarOrKey || selectedSet.cards.some(c => c.rarity === 'SSR');
        const hasSLR = selectedSet.cards.some(c => c.rarity === 'SLR') || selectedSet.era === 'Diva 10 Anniversary';
        const hasFAR = selectedSet.cards.some(c => c.rarity === 'FAR');
        const hasPI = !isAllStarOrKey && selectedSet.cards.some(c => c.rarity === 'PI' || c.type === 'PIECE');
        const hasDiR = !isAllStarOrKey && selectedSet.cards.some(c => c.rarity === 'DiR');
        const hasUR = !isAllStarOrKey && selectedSet.cards.some(c => c.rarity === 'UR' || c.rarity === 'LRP');
        const hasUAR = !isAllStarOrKey && selectedSet.cards.some(c => c.rarity === 'UAR');
        const hasLRe = !isAllStarOrKey && selectedSet.cards.some(c => c.rarity === 'LRe');
        const hasPST = selectedSet.cards.some(c => c.rarity === 'P-ST');

        return (
          <div className="w-full max-w-5xl space-y-6">
            {/* RARITY SYSTEM OVERVIEW BANNER */}
            <div className="bg-gradient-to-r from-fuchsia-950/30 via-[#141418] to-indigo-950/30 p-5 rounded-xl border border-fuchsia-500/20 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-fuchsia-400" />
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                    Official WIXOSS Pack & Rarity Pull System
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-300">
                    {caseBoxCount}-Box Case ({totalCasePacks} Packs)
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/70">
                    {selectedSet.era} Era
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* PACK STRUCTURE */}
                <div className="bg-[#0F0F12]/80 p-3.5 rounded-lg border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-fuchsia-300 block">
                      Pack Structure ({selectedSet.cardsPerPack || 8} Cards)
                    </span>
                  </div>
                  <ul className="text-white/70 space-y-1 font-mono text-[11px]">
                    <li className="flex items-center justify-between">
                      <span>• Slots 1–4:</span> <strong className="text-white">4x Common (C) / Token (TK)</strong>
                    </li>
                    {selectedSet.cardsPerPack === 7 ? (
                      <>
                        <li className="flex items-center justify-between">
                          <span>• Slot 5:</span> <strong className="text-white">1x Rare (R)</strong>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>• Slot 6:</span> <strong className="text-white">1x LRIG Common (LC)</strong>
                        </li>
                        <li className="flex items-start justify-between gap-2">
                          <span className="shrink-0">• Slot 7:</span>
                          <strong className="text-right text-fuchsia-400 font-mono text-[11px] leading-snug">
                            LRIG Rare (LR), Super Rare (SR), Secret (SSR/SCR/SEC), ??? or (C/TK/R/LC)
                          </strong>
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="flex items-center justify-between">
                          <span>• Slots 5–6:</span> <strong className="text-white">2x Rare (R)</strong>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>• Slot 7:</span> <strong className="text-white">1x LRIG Common (LC)</strong>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>• Slot 8 (Hit):</span>{' '}
                          <strong className="text-fuchsia-400">
                            {isAllStarOrKey
                              ? '1x SSR (Special Super Rare), LR, SR, SCR / SEC (or C/TK/R/LC)'
                              : selectedSet.id === 'wx24-p1'
                              ? '1x UR (10th Gold), SLR, FAR, SSR, P-ST, LR, SR, SCR (or C/TK/R/LC)'
                              : hasFAR
                              ? '1x UR (10th Gold), SLR, FAR (Frame Rare), LR, SR, SCR (or C/TK/R/LC)'
                              : hasSLR
                              ? '1x UR (10th Gold), SLR (Super LRIG Rare), LR, SR, SCR (or C/TK/R/LC)'
                              : hasUR
                              ? '1x UR (10th Gold), UAR, LRe, LR, SR, SCR (or C/TK/R/LC)'
                              : '1x PI (Piece), LR, DiR, SCR, SR (or C/TK/R/LC)'}
                          </strong>
                        </li>
                      </>
                    )}
                  </ul>
                </div>

                {/* BOX & CASE RATES */}
                <div className="bg-[#0F0F12]/80 p-3.5 rounded-lg border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 block">
                      Guaranteed Box & Case Rarity Rates ({caseBoxCount} Boxes)
                    </span>
                  </div>
                  <ul className="text-white/70 space-y-1 font-mono text-[11px]">
                    {hasSCR && (
                      <li className="flex items-center justify-between">
                        <span>• SCR / SEC (Secret Rare):</span> <strong className="text-amber-300">{isAllStarOrKey ? '0 to 1 / box • 2 to 6 / case' : '1 / box • 5 to 10 / case'}</strong>
                      </li>
                    )}
                    {hasSSR && (
                      <li className="flex items-center justify-between">
                        <span>• SSR (Special Super Rare):</span> <strong className="text-rose-400 font-bold">{selectedSet.id === 'wx24-p1' ? '1 to 3 / box • 16 to 48 / case' : isAllStarOrKey ? '0 to 1 / box • 2 to 5 / case' : '0 to 1 / box • 2 to 4 / case'}</strong>
                      </li>
                    )}
                    {hasSLR && (
                      <li className="flex items-center justify-between">
                        <span>• SLR (Super LRIG Rare):</span> <strong className="text-rose-400 font-bold">2 / box • 32 / case</strong>
                      </li>
                    )}
                    {hasFAR && (
                      <li className="flex items-center justify-between">
                        <span>• FAR (Frame Rare):</span> <strong className="text-rose-400 font-bold">4 / box • 64 / case</strong>
                      </li>
                    )}
                    {hasPST && (
                      <li className="flex items-center justify-between">
                        <span>• P-ST (Parallel Starter):</span> <strong className="text-emerald-400 font-bold">0 to 1 / box • 2 to 4 / case</strong>
                      </li>
                    )}
                    {hasPI && (
                      <li className="flex items-center justify-between">
                        <span>• PI (Piece Rare):</span> <strong className="text-rose-400">2 to 4 / box • 20 to 40 / case</strong>
                      </li>
                    )}
                    <li className="flex items-center justify-between">
                      <span>• LR (LRIG Rare):</span> <strong className="text-purple-400">{isAllStarOrKey ? '4 to 6 / box • 72 to 108 / case' : '4 to 6 / box • 64 to 96 / case'}</strong>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>• SR (Super Rare):</span> <strong className="text-blue-400">{isAllStarOrKey ? '4 to 6 / box • 72 to 108 / case' : '4 to 6 / box • 64 to 96 / case'}</strong>
                    </li>
                    {hasDiR && (
                      <li className="flex items-center justify-between">
                        <span>• DiR (Diva Rare):</span> <strong className="text-red-400">0 to 1 / box • 1 to 3 / case</strong>
                      </li>
                    )}
                    {hasLRe && (
                      <li className="flex items-center justify-between">
                        <span>• LRe (LRIG Rare Extra):</span> <strong className="text-fuchsia-400">0 to 1 / box • 3 to 6 / case</strong>
                      </li>
                    )}
                    {hasUAR && (
                      <li className="flex items-center justify-between">
                        <span>• UAR (Ultra Art Rare):</span> <strong className="text-pink-400">0 to 1 / box • 0 to 2 / case</strong>
                      </li>
                    )}
                    {hasUR && (
                      <li className="flex items-center justify-between">
                        <span>• UR / 10th Gold:</span> <strong className="text-yellow-300">0 to 1 / box • 2 to 6 / case</strong>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

          <div className="bg-[#141418] p-6 rounded-xl border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
                {openMode === 'box' ? <Box className="w-5 h-5 text-fuchsia-400" /> : <Layers className="w-5 h-5 text-indigo-400" />}
                <span>
                  {openMode === 'box'
                    ? `Simulate 1 Booster Box (${packsInBox} Packs)${isGodPackMode ? ' [GOD PACK MODE]' : ''}`
                    : `Simulate ${caseBoxCount}-Box Case (${totalCasePacks} Packs)${isGodPackMode ? ' [GOD PACK MODE]' : ''}`}
                </span>
              </h3>
              <p className="text-xs text-white/50 mt-1">
                {isGodPackMode
                  ? 'God Pack Mode Active: Generating 100% Super Rare and Ultra Rare foils across all packs in this simulation.'
                  : `Instantly roll authentic WIXOSS ${selectedSet.era} pack distribution, verify ${caseBoxCount}-box case ratios (${totalCasePacks} packs), and collect all cards into your binder.`}
              </p>
            </div>

            <button
              onClick={() => handleOpenBoxOrCase(openMode === 'box' ? 'box' : 'case')}
              disabled={isSimulating || selectedSet.cards.length === 0 || isCurrentSetLocked}
              className={`px-8 py-3.5 rounded disabled:opacity-50 font-bold text-xs uppercase tracking-[0.25em] flex items-center space-x-2 shadow-lg transition-transform active:scale-95 shrink-0 ${
                selectedSet.cards.length === 0 || isCurrentSetLocked
                  ? 'bg-slate-800 border border-white/10 text-white/40 cursor-not-allowed'
                  : isGodPackMode
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black shadow-amber-900/40'
                  : 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white shadow-fuchsia-900/30'
              }`}
            >
              {isCurrentSetLocked ? (
                <span className="flex items-center gap-1.5 text-amber-300">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Locked (Requires Lv. {selectedSet.requiredLevel})</span>
                </span>
              ) : selectedSet.cards.length === 0 ? (
                <span>SET PROFILE INITIALIZED (0 CARDS)</span>
              ) : isGodPackMode ? (
                <>
                  <Crown className="w-4 h-4 text-slate-950" />
                  <span>{openMode === 'box' ? 'Open God Box (FREE)' : `Open God Case (${caseBoxCount} Boxes)`}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>{openMode === 'box' ? 'Open 1 Box (FREE)' : `Open 1 Case (${caseBoxCount} Boxes)`}</span>
                </>
              )}
            </button>
          </div>

          {isSimulating && (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <div
                className={`w-16 h-16 rounded-full border-4 border-t-transparent animate-spin ${
                  isGodPackMode
                    ? 'border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.5)]'
                    : 'border-fuchsia-500 shadow-[0_0_25px_rgba(217,70,239,0.4)]'
                }`}
              />
              <p
                className={`font-bold text-xs uppercase tracking-[0.3em] animate-pulse ${
                  isGodPackMode ? 'text-amber-300' : 'text-fuchsia-300'
                }`}
              >
                {isGodPackMode ? 'Simulating 100% God Pack Rolls & Rarity Drops...' : 'Simulating Pack Rolls & Rarity Drops...'}
              </p>
            </div>
          )}

          {!isSimulating && boxResults && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#141418] p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Packs Opened</span>
                  <span className="text-lg font-mono font-bold text-fuchsia-400">{boxResults.totalPacks} Packs</span>
                </div>

                <div className="bg-[#141418] p-4 rounded-xl border border-amber-500/20 bg-gradient-to-b from-amber-950/20 to-transparent">
                  <span className="text-[10px] text-amber-300/60 uppercase tracking-widest block mb-1">God Packs Pulled</span>
                  <div className="flex items-center space-x-1.5 text-amber-300 font-bold text-lg font-mono">
                    <Crown className="w-4 h-4 text-amber-400" />
                    <span>{boxResults.godPackCount} {boxResults.godPackCount === 1 ? 'Pack' : 'Packs'}</span>
                  </div>
                </div>

                <div className="bg-[#141418] p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Rare / Super Rare Hits</span>
                  <span className={`text-lg font-mono font-bold ${isGodPackMode ? 'text-amber-300' : 'text-indigo-400'}`}>
                    {boxResults.topHits.length} Hits
                  </span>
                </div>

                <div className="bg-[#141418] p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Collection Added</span>
                  <div className="flex items-center space-x-1 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{boxResults.cards.length} Cards Saved</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#141418] p-4 rounded-xl border border-white/5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Rarity Breakdown:</span>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  {Object.entries(boxResults.rarityCounts)
                    .map(([rarity, count]) => (
                    (count as number) > 0 && (
                      <span key={rarity} className="px-2.5 py-1 bg-[#0F0F12] rounded border border-white/10">
                        <strong className={['UR', 'UAR', 'SCR', 'SEC', 'DiR'].includes(rarity) ? 'text-amber-300 font-black' : rarity === 'P-ST' ? 'text-emerald-400 font-bold' : 'text-fuchsia-400'}>
                          {rarity}
                        </strong>: {count as number}
                      </span>
                    )
                  ))}
                </div>
              </div>

              {/* LUCK & RARITY DISTRIBUTION BAR CHART (RECHARTS) */}
              <RarityDistributionChart
                rarityCounts={boxResults.rarityCounts}
                totalPacks={boxResults.totalPacks}
                simulationType={boxResults.type}
                topHits={boxResults.topHits}
              />

              <div className="bg-[#141418] p-6 rounded-xl border border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" /> Top Pulled Hits ({boxResults.topHits.length})
                  </h3>
                  <span className="text-[10px] uppercase tracking-widest text-white/40">Inspectable Cards</span>
                </div>

                {boxResults.topHits.length === 0 ? (
                  <p className="text-xs text-white/40 py-4 text-center">No high rare hits pulled in this simulation.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {boxResults.topHits.slice(0, 10).map((card, idx) => (
                      <div key={`${card.id}-${idx}`} className="flex flex-col items-center">
                        <HoloCard
                          card={card}
                          isFlipped={true}
                          onClick={() => onOpenCardDetails(card)}
                          size="sm"
                        />
                        <span className="mt-1 text-[10px] font-mono font-bold text-fuchsia-300">
                          {card.code} • {card.rarity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        );
      })()}

      {/* RECENT PACK HISTORY COMPONENT (LAST 50 PACKS WITH IMMEDIATE LUCK STREAK) */}
      <RecentPackHistory
        history={recentPackHistory}
        onClearHistory={handleClearPackHistory}
        onOpenCardDetails={onOpenCardDetails}
      />

      {/* RECENT PULLS LOG (SESSION HISTORY) */}
      <div className="w-full max-w-5xl bg-[#141418] rounded-2xl border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5">
        {/* HEADER & CONTROLS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400 shrink-0 shadow-inner">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold uppercase tracking-wider text-white">Recent Pulls Log</h3>
                <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[10px] font-bold font-mono border border-fuchsia-500/30">
                  {recentPulls.length} {recentPulls.length === 1 ? 'Opening' : 'Openings'}
                </span>
                {totalRecentHits > 0 && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold font-mono border border-amber-500/30">
                    <Sparkles className="w-2.5 h-2.5" />
                    {totalRecentHits} Hits
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50">
                Live chronological record of all packs, boxes, and cases opened in your current session.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* FILTER BUTTONS */}
            <div className="flex items-center bg-[#0F0F12] border border-white/10 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setRecentPullsFilter('all');
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                  recentPullsFilter === 'all'
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                All ({recentPulls.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setRecentPullsFilter('pack');
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                  recentPullsFilter === 'pack'
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                Packs
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setRecentPullsFilter('box');
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                  recentPullsFilter === 'box'
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                Boxes
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setRecentPullsFilter('hits_only');
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center space-x-1 ${
                  recentPullsFilter === 'hits_only'
                    ? 'bg-amber-500/20 text-amber-300 shadow-sm border border-amber-500/30'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Hits Only</span>
              </button>
            </div>

            {/* CLEAR HISTORY BUTTON */}
            {recentPulls.length > 0 && (
              <button
                type="button"
                onClick={handleClearRecentPulls}
                className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold flex items-center space-x-1.5 transition-all"
                title="Clear current session recent pulls"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Log</span>
              </button>
            )}
          </div>
        </div>

        {/* RECENT PULLS FEED */}
        {recentPulls.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl bg-white/[0.02] border border-dashed border-white/10 space-y-2.5">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/30">
              <History className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">No Recent Pulls Yet</h4>
            <p className="text-xs text-white/40 max-w-md mx-auto">
              Tear open a single booster pack or simulate a booster box/case above. Your pulled cards and high-rarity hits will be automatically logged here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentPulls
              .filter(entry => {
                if (recentPullsFilter === 'pack') return entry.mode === 'pack';
                if (recentPullsFilter === 'box') return entry.mode === 'box';
                if (recentPullsFilter === 'case') return entry.mode === 'case';
                if (recentPullsFilter === 'hits_only') return entry.topHits.length > 0;
                return true;
              })
              .map((entry, index) => {
                const isExpanded = expandedPullIds[entry.id] ?? false;
                const hasUltra = entry.topHits.some(h => ['UR', 'SEC', 'SCR', 'UAR', 'DiR', 'LRP'].includes(h.rarity));

                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border transition-all ${
                      entry.isGodPack
                        ? 'bg-gradient-to-r from-amber-950/20 via-[#121216] to-[#121216] border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.08)]'
                        : hasUltra
                        ? 'bg-gradient-to-r from-fuchsia-950/20 via-[#121216] to-[#121216] border-fuchsia-500/30'
                        : 'bg-[#0F0F12] border-white/5 hover:border-white/15'
                    } p-4 space-y-3`}
                  >
                    {/* TOP META ROW */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* MODE BADGE */}
                        <span
                          className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 ${
                            entry.mode === 'pack'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : entry.mode === 'box'
                              ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}
                        >
                          {entry.mode === 'pack' ? (
                            <>
                              <Package className="w-3 h-3" />
                              <span>Pack (8 Cards)</span>
                            </>
                          ) : entry.mode === 'box' ? (
                            <>
                              <Box className="w-3 h-3" />
                              <span>Booster Box</span>
                            </>
                          ) : (
                            <>
                              <Layers className="w-3 h-3" />
                              <span>Booster Case</span>
                            </>
                          )}
                        </span>

                        {/* GOD PACK TAG */}
                        {entry.isGodPack && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-black flex items-center space-x-1 shadow-sm">
                            <Crown className="w-3 h-3 text-amber-400" />
                            <span>GOD PACK</span>
                          </span>
                        )}

                        {/* SET CODE & NAME */}
                        <div className="flex items-center space-x-1.5 text-xs text-white">
                          <span className="font-mono font-bold text-fuchsia-400">[{entry.setCode}]</span>
                          <span className="font-semibold text-white/90 truncate max-w-[200px] sm:max-w-xs">
                            {entry.setName}
                          </span>
                        </div>
                      </div>

                      {/* RIGHT META: TIMESTAMP & HITS COUNT */}
                      <div className="flex items-center space-x-3 text-xs text-white/60">
                        {entry.topHits.length > 0 && (
                          <span className="font-mono text-[11px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                            {entry.topHits.length} {entry.topHits.length === 1 ? 'Hit' : 'Hits'}
                          </span>
                        )}

                        <div className="flex items-center space-x-1 font-mono text-[11px] text-white/40">
                          <Clock className="w-3 h-3" />
                          <span>{entry.timestamp}</span>
                        </div>
                      </div>
                    </div>

                    {/* CARDS DISPLAY */}
                    {entry.mode === 'pack' ? (
                      /* SINGLE PACK: 8 CARDS DIRECT GRID */
                      <div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 justify-items-center pt-1">
                          {entry.cards.map((card, cardIdx) => {
                            const isUltra = ['SCR', 'SEC', 'UR', 'UAR', 'LRP', 'DiR'].includes(card.rarity);
                            const isSuper = ['SR', 'LR', 'PI', 'LRe', 'SRP'].includes(card.rarity) || card.type === 'PIECE';

                            return (
                              <div
                                key={`${entry.id}-c-${card.id}-${cardIdx}`}
                                className="flex flex-col items-center group cursor-pointer"
                                onClick={() => {
                                  playSound.click();
                                  onOpenCardDetails(card);
                                }}
                              >
                                <div className="transform transition-transform group-hover:scale-105">
                                  <HoloCard
                                    card={card}
                                    isFlipped={true}
                                    size="sm"
                                  />
                                </div>
                                <div className="mt-1 text-center w-full">
                                  <span
                                    className={`inline-block text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                                      isUltra
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : isSuper
                                        ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                        : 'text-white/50 bg-white/5'
                                    }`}
                                  >
                                    {card.rarity}
                                  </span>
                                  <span className="block text-[9px] font-mono text-white/60 truncate mt-0.5">
                                    {card.code}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* BOX / CASE: TOP HITS & OPTIONAL EXPANDABLE VIEW */
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11px] text-white/60 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Highlighted Hits ({entry.topHits.length} of {entry.totalCount} Cards)</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => toggleExpandPull(entry.id)}
                            className="text-[11px] font-bold text-fuchsia-400 hover:text-fuchsia-300 flex items-center space-x-1 px-2 py-0.5 rounded bg-fuchsia-500/10 hover:bg-fuchsia-500/20 transition-colors"
                          >
                            <span>{isExpanded ? 'Show Top Hits Only' : `View All Pulled Hits (${entry.topHits.length})`}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {entry.topHits.length === 0 ? (
                          <p className="text-xs text-white/40 py-2 font-mono">No high rarity hits found in this batch.</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 justify-items-center">
                            {(isExpanded ? entry.topHits : entry.topHits.slice(0, 8)).map((card, hitIdx) => (
                              <div
                                key={`${entry.id}-hit-${card.id}-${hitIdx}`}
                                className="flex flex-col items-center group cursor-pointer"
                                onClick={() => {
                                  playSound.click();
                                  onOpenCardDetails(card);
                                }}
                              >
                                <div className="transform transition-transform group-hover:scale-105">
                                  <HoloCard
                                    card={card}
                                    isFlipped={true}
                                    size="sm"
                                  />
                                </div>
                                <div className="mt-1 text-center w-full">
                                  <span
                                    className={`inline-block text-[9px] font-mono font-black px-1.5 py-0.2 rounded ${
                                      ['UR', 'SEC', 'SCR', 'UAR', 'DiR', 'LRP'].includes(card.rarity)
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                    }`}
                                  >
                                    {card.rarity}
                                  </span>
                                  <span className="block text-[9px] font-mono text-white/60 truncate mt-0.5">
                                    {card.code}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};
