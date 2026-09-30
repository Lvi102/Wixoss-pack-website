import React, { useState, useMemo } from 'react';
import { WixossCard, BoosterEra, BoosterSet } from '../types/wixoss';
import { WIXOSS_BOOSTER_SETS, BOOSTER_ERAS, getWikiCardImageUrl, getCardArtPlaceholder, getPackCoverArtPlaceholder, getCardBoosterSet } from '../data/wixossSets';
import { HoloCard } from './HoloCard';
import { playSound } from '../utils/audio';
import {
  BookOpen,
  Search,
  Filter,
  Lock,
  X,
  LayoutGrid,
  List,
  ExternalLink,
  Package,
  Sparkles,
  Check,
  SlidersHorizontal,
  RotateCcw,
  Trash2,
  AlertTriangle,
  PieChart as PieIcon,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  Zap,
  Clock,
  Calendar,
  Shield,
  Maximize2,
  Eye
} from 'lucide-react';

export type CollectionSortOption =
  | 'number'
  | 'rarity-desc'
  | 'rarity-asc'
  | 'power-desc'
  | 'power-asc'
  | 'acquired-desc'
  | 'acquired-asc'
  | 'name'
  | 'qty-desc';

interface CollectionProps {
  collection: Record<string, number>;
  acquisitionDates?: Record<string, string>;
  onOpenCardDetails: (card: WixossCard) => void;
  onUpdateQuantity?: (cardId: string, count: number) => void;
  onNavigateToSimulator?: () => void;
  globalRarityCounts?: Record<string, number>;
  totalLifetimePacks?: number;
  onOpenProbabilityTracker?: () => void;
  onResetCollection?: (options?: { resetStats?: boolean; setId?: string }) => void;
}

export function formatAcquisitionDate(isoString?: string): string {
  if (!isoString) return 'In Binder';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'In Binder';
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  } catch {
    return 'In Binder';
  }
}

interface RarityOption {
  id: string;
  label: string;
  fullName: string;
  group: 'hit' | 'base' | 'special';
  badgeStyle: string;
  activeStyle: string;
}

const RARITY_FILTER_OPTIONS: RarityOption[] = [
  {
    id: 'C',
    label: 'C',
    fullName: 'Common',
    group: 'base',
    badgeStyle: 'border-slate-500/30 text-slate-300 hover:border-slate-400/50 hover:bg-slate-800/40',
    activeStyle: 'bg-slate-700/90 border-slate-300 text-white shadow-md shadow-slate-900/50 font-bold ring-1 ring-slate-400/50'
  },
  {
    id: 'R',
    label: 'R',
    fullName: 'Rare',
    group: 'base',
    badgeStyle: 'border-blue-500/30 text-blue-300 hover:border-blue-400/50 hover:bg-blue-900/30',
    activeStyle: 'bg-blue-600/90 border-blue-300 text-white shadow-md shadow-blue-900/50 font-bold ring-1 ring-blue-400/50'
  },
  {
    id: 'LC',
    label: 'LC',
    fullName: 'LRIG Common',
    group: 'base',
    badgeStyle: 'border-indigo-500/30 text-indigo-300 hover:border-indigo-400/50 hover:bg-indigo-900/30',
    activeStyle: 'bg-indigo-600/90 border-indigo-300 text-white shadow-md shadow-indigo-900/50 font-bold ring-1 ring-indigo-400/50'
  },
  {
    id: 'SR',
    label: 'SR',
    fullName: 'Super Rare',
    group: 'hit',
    badgeStyle: 'border-amber-500/40 text-amber-300 hover:border-amber-400/60 hover:bg-amber-900/30',
    activeStyle: 'bg-gradient-to-r from-amber-600 to-yellow-500 border-amber-300 text-white shadow-lg shadow-amber-950/60 font-bold ring-1 ring-amber-400/60'
  },
  {
    id: 'LR',
    label: 'LR',
    fullName: 'LRIG Rare',
    group: 'hit',
    badgeStyle: 'border-purple-500/40 text-purple-300 hover:border-purple-400/60 hover:bg-purple-900/30',
    activeStyle: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 border-purple-300 text-white shadow-lg shadow-purple-950/60 font-bold ring-1 ring-purple-400/60'
  },
  {
    id: 'PI',
    label: 'PI',
    fullName: 'Piece Rare',
    group: 'hit',
    badgeStyle: 'border-teal-500/40 text-teal-300 hover:border-teal-400/60 hover:bg-teal-900/30',
    activeStyle: 'bg-gradient-to-r from-teal-600 to-emerald-600 border-teal-300 text-white shadow-lg shadow-teal-950/60 font-bold ring-1 ring-teal-400/60'
  },
  {
    id: 'SLR',
    label: 'SLR',
    fullName: 'Super LRIG Rare',
    group: 'hit',
    badgeStyle: 'border-fuchsia-500/40 text-fuchsia-300 hover:border-fuchsia-400/60 hover:bg-fuchsia-900/30',
    activeStyle: 'bg-gradient-to-r from-fuchsia-600 to-rose-600 border-fuchsia-300 text-white shadow-lg shadow-fuchsia-950/60 font-bold ring-1 ring-fuchsia-400/60'
  },
  {
    id: 'FAR',
    label: 'FAR',
    fullName: 'Frame Rare / Full Art Rare',
    group: 'hit',
    badgeStyle: 'border-rose-400/40 text-rose-300 hover:border-rose-300 hover:bg-rose-900/30',
    activeStyle: 'bg-gradient-to-r from-rose-600 to-pink-500 border-rose-300 text-white shadow-lg shadow-rose-950/60 font-bold ring-1 ring-rose-400/60'
  },
  {
    id: 'DiR',
    label: 'DiR',
    fullName: 'Diva Rare',
    group: 'hit',
    badgeStyle: 'border-rose-500/40 text-rose-300 hover:border-rose-400/60 hover:bg-rose-900/30',
    activeStyle: 'bg-gradient-to-r from-pink-600 to-rose-600 border-pink-300 text-white shadow-lg shadow-rose-950/60 font-bold ring-1 ring-pink-400/60'
  },
  {
    id: 'LRe',
    label: 'LRe',
    fullName: 'LRIG Rare Extra / Encore',
    group: 'hit',
    badgeStyle: 'border-sky-500/40 text-sky-300 hover:border-sky-400/60 hover:bg-sky-900/30',
    activeStyle: 'bg-gradient-to-r from-cyan-600 to-blue-600 border-cyan-300 text-white shadow-lg shadow-cyan-950/60 font-bold ring-1 ring-cyan-400/60'
  },
  {
    id: 'UAR',
    label: 'UAR',
    fullName: 'Ultra Art Rare',
    group: 'hit',
    badgeStyle: 'border-violet-400/40 text-violet-200 hover:border-violet-300 hover:bg-violet-900/30',
    activeStyle: 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 border-violet-200 text-white shadow-lg shadow-violet-950/60 font-bold ring-1 ring-violet-300/60'
  },
  {
    id: 'UR',
    label: 'UR',
    fullName: 'Ultra Rare (10th Anniversary Gold)',
    group: 'hit',
    badgeStyle: 'border-yellow-400/50 text-yellow-300 hover:border-yellow-300 hover:bg-yellow-950/40',
    activeStyle: 'bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600 border-yellow-200 text-slate-950 shadow-xl shadow-yellow-500/40 font-black ring-2 ring-yellow-400'
  },
  {
    id: 'SCR',
    label: 'SCR / SEC',
    fullName: 'Secret Rare',
    group: 'hit',
    badgeStyle: 'border-fuchsia-400/50 text-fuchsia-200 hover:border-fuchsia-300 hover:bg-fuchsia-950/40',
    activeStyle: 'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-cyan-500 border-fuchsia-200 text-white shadow-xl shadow-fuchsia-500/40 font-black ring-2 ring-fuchsia-400'
  },
  {
    id: 'LRP',
    label: 'LRP',
    fullName: 'LR Parallel',
    group: 'special',
    badgeStyle: 'border-purple-400/40 text-purple-200 hover:border-purple-300 hover:bg-purple-900/30',
    activeStyle: 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-200 text-white font-bold ring-1 ring-purple-300'
  },
  {
    id: 'SRP',
    label: 'SRP',
    fullName: 'SR Parallel',
    group: 'special',
    badgeStyle: 'border-amber-400/40 text-amber-200 hover:border-amber-300 hover:bg-amber-900/30',
    activeStyle: 'bg-gradient-to-r from-amber-600 to-orange-600 border-amber-200 text-white font-bold ring-1 ring-amber-300'
  },
  {
    id: 'TK',
    label: 'TK',
    fullName: 'Token / Coin / Craft',
    group: 'base',
    badgeStyle: 'border-zinc-600/40 text-zinc-400 hover:border-zinc-500 hover:bg-zinc-800/40',
    activeStyle: 'bg-zinc-700 border-zinc-300 text-white font-bold ring-1 ring-zinc-400'
  },
  {
    id: 'PR',
    label: 'PR',
    fullName: 'Promotional Card',
    group: 'special',
    badgeStyle: 'border-rose-400/40 text-rose-300 hover:border-rose-300 hover:bg-rose-950/40',
    activeStyle: 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 border-rose-200 text-white shadow-xl shadow-rose-500/40 font-black ring-2 ring-rose-400'
  },
  {
    id: 'SP',
    label: 'SP',
    fullName: 'Special Promo (SP01 ~ SP38)',
    group: 'special',
    badgeStyle: 'border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-950/40',
    activeStyle: 'bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-500 border-cyan-200 text-white shadow-xl shadow-cyan-500/40 font-black ring-2 ring-cyan-400'
  }
];

export const Collection: React.FC<CollectionProps> = ({
  collection,
  acquisitionDates = {},
  onOpenCardDetails,
  onUpdateQuantity,
  onNavigateToSimulator,
  globalRarityCounts,
  totalLifetimePacks,
  onOpenProbabilityTracker,
  onResetCollection
}) => {
  // Reset Collection States
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetScope, setResetScope] = useState<'all' | 'set'>('all');
  const [resetStatsToo, setResetStatsToo] = useState(false);
  const [resetNotification, setResetNotification] = useState<string | null>(null);

  // View & Filter States
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSetId, setSelectedSetId] = useState<string>('wxdi-p01');
  const [selectedEraFilter, setSelectedEraFilter] = useState<string>('all');
  const [inspectedPack, setInspectedPack] = useState<BoosterSet | null>(null);
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'unowned'>('all');
  const [selectedRarities, setSelectedRarities] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedLrigType, setSelectedLrigType] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [powerFilter, setPowerFilter] = useState<string>('all');
  const [acquisitionFilter, setAcquisitionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<CollectionSortOption>('number');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  // Pagination States (Default: 100 card slots per page)
  const [pageSize, setPageSize] = useState<number | 'all'>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Reset to page 1 whenever any filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedSetId,
    selectedEraFilter,
    ownershipFilter,
    selectedRarities,
    selectedColor,
    selectedType,
    selectedLrigType,
    selectedClass,
    powerFilter,
    acquisitionFilter,
    sortBy
  ]);

  // All Master Cards in the entire database (deduplicated by card.id)
  const allCards = useMemo(() => {
    const cardMap = new Map<string, WixossCard>();
    for (const set of WIXOSS_BOOSTER_SETS) {
      for (const card of set.cards) {
        if (!cardMap.has(card.id)) {
          cardMap.set(card.id, card);
        }
      }
    }
    return Array.from(cardMap.values());
  }, []);

  // Currently selected set metadata
  const currentSet = useMemo(() => {
    return WIXOSS_BOOSTER_SETS.find(s => s.id === selectedSetId);
  }, [selectedSetId]);

  // Set-specific statistics per booster set (deduplicated by card.id)
  const setStatsMap = useMemo(() => {
    const map: Record<string, { total: number; owned: number; percentage: number; isCompleted: boolean }> = {};
    for (const set of WIXOSS_BOOSTER_SETS) {
      const uniqueCardIds = new Set(set.cards.map(c => c.id));
      const total = uniqueCardIds.size;
      let owned = 0;
      uniqueCardIds.forEach(id => {
        if ((collection[id] || 0) > 0) {
          owned++;
        }
      });
      const percentage = total > 0 ? (owned / total) * 100 : 0;
      map[set.id] = {
        total,
        owned,
        percentage,
        isCompleted: total > 0 && owned === total
      };
    }
    return map;
  }, [collection]);

  // Unique cards for active selection (current set or all sets)
  const activeSetUniqueCards = useMemo(() => {
    if (!currentSet) {
      return allCards;
    }
    const map = new Map<string, WixossCard>();
    for (const card of currentSet.cards) {
      if (!map.has(card.id)) {
        map.set(card.id, card);
      }
    }
    return Array.from(map.values());
  }, [currentSet, allCards]);

  const activeSetTotalCount = activeSetUniqueCards.length;
  const activeSetOwnedCount = useMemo(() => {
    return activeSetUniqueCards.filter(c => (collection[c.id] || 0) > 0).length;
  }, [activeSetUniqueCards, collection]);

  const activeSetPercentage = activeSetTotalCount > 0
    ? (activeSetOwnedCount / activeSetTotalCount) * 100
    : 0;

  const activeSetMissingCount = Math.max(0, activeSetTotalCount - activeSetOwnedCount);
  const isActiveSetCompleted = activeSetTotalCount > 0 && activeSetOwnedCount === activeSetTotalCount;

  // Global Collection Stats Calculation
  const totalUniqueInDb = allCards.length;
  const uniqueOwnedCount = allCards.filter(c => (collection[c.id] || 0) > 0).length;
  const totalCardsOwned = Object.values(collection).reduce<number>((sum, qty) => sum + (Number(qty) || 0), 0);
  const masterCompletionPercentage = totalUniqueInDb > 0 ? (uniqueOwnedCount / totalUniqueInDb) * 100 : 0;

  // Available LRIG Types across all cards
  const availableLrigTypes = useMemo(() => {
    const types = new Set<string>();
    for (const card of allCards) {
      if (card.lrigType && card.lrigType.trim()) {
        types.add(card.lrigType.trim());
      }
    }
    return Array.from(types).sort((a, b) => a.localeCompare(b));
  }, [allCards]);

  // Available SIGNI Classes across all cards
  const availableSigniClasses = useMemo(() => {
    const classes = new Set<string>();
    for (const card of allCards) {
      if (card.signiClass && card.signiClass.trim()) {
        classes.add(card.signiClass.trim());
      }
    }
    return Array.from(classes).sort((a, b) => a.localeCompare(b));
  }, [allCards]);

  // Base cards before rarity filter (for accurate dynamic badge counts per rarity)
  const baseMatchingCards = useMemo(() => {
    return allCards.filter(card => {
      // Search
      if (searchQuery.trim()) {
        const rawQuery = searchQuery.toLowerCase().trim();
        const isClassPrefix = rawQuery.startsWith('class:');
        const isLrigPrefix = rawQuery.startsWith('lrig:') || rawQuery.startsWith('lrigtype:');
        const isRarityPrefix = rawQuery.startsWith('rarity:');

        if (isClassPrefix) {
          const classQuery = rawQuery.replace('class:', '').trim().replace(/[<>]/g, '');
          if (!card.signiClass || !card.signiClass.toLowerCase().includes(classQuery)) {
            return false;
          }
        } else if (isLrigPrefix) {
          const lrigQuery = rawQuery.replace(/^lrig(type)?:/, '').trim();
          if (!card.lrigType || !card.lrigType.toLowerCase().includes(lrigQuery)) {
            return false;
          }
        } else if (isRarityPrefix) {
          const rarityQuery = rawQuery.replace('rarity:', '').trim();
          const cardRarityLower = card.rarity.toLowerCase();
          const matchesRarity = cardRarityLower === rarityQuery || cardRarityLower.includes(rarityQuery);
          const rarityOpt = RARITY_FILTER_OPTIONS.find(
            o => o.id.toLowerCase() === cardRarityLower || (cardRarityLower === 'sec' && o.id === 'SCR')
          );
          const matchesRarityFullName = rarityOpt ? rarityOpt.fullName.toLowerCase().includes(rarityQuery) : false;
          if (!matchesRarity && !matchesRarityFullName) {
            return false;
          }
        } else {
          // General search matching name, code, ability, japanese, lrigType, class, team, rarity
          const cleanQuery = rawQuery.replace(/[<>]/g, '');
          const cleanQueryAlpha = rawQuery.replace(/[^a-z0-9]/gi, '');
          const cleanCodeAlpha = card.code.toLowerCase().replace(/[^a-z0-9]/gi, '');
          const matchesName = card.name.toLowerCase().includes(rawQuery);
          const matchesCode = card.code.toLowerCase().includes(rawQuery) || 
                              (cleanQueryAlpha.length >= 2 && cleanCodeAlpha.includes(cleanQueryAlpha)) ||
                              (card.id && card.id.toLowerCase().includes(rawQuery));
          const matchesAbility = card.ability ? card.ability.toLowerCase().includes(rawQuery) : false;
          const matchesJapanese = card.japaneseName ? card.japaneseName.toLowerCase().includes(rawQuery) : false;
          const matchesLrig = card.lrigType ? card.lrigType.toLowerCase().includes(cleanQuery) : false;
          const matchesClass = card.signiClass ? card.signiClass.toLowerCase().includes(cleanQuery) : false;
          const matchesTeam = card.team ? card.team.toLowerCase().includes(rawQuery) : false;
          
          // Rarity matching
          const cardRarityLower = card.rarity.toLowerCase();
          const matchesRarity = cardRarityLower === rawQuery || cardRarityLower.includes(rawQuery);
          const rarityOpt = RARITY_FILTER_OPTIONS.find(
            o => o.id.toLowerCase() === cardRarityLower || (cardRarityLower === 'sec' && o.id === 'SCR')
          );
          const matchesRarityFullName = rarityOpt ? rarityOpt.fullName.toLowerCase().includes(rawQuery) : false;

          if (
            !matchesName &&
            !matchesCode &&
            !matchesAbility &&
            !matchesJapanese &&
            !matchesLrig &&
            !matchesClass &&
            !matchesTeam &&
            !matchesRarity &&
            !matchesRarityFullName
          ) {
            return false;
          }
        }
      }

      // Era filter
      if (selectedEraFilter !== 'all') {
        const matchingSets = WIXOSS_BOOSTER_SETS.filter(s => s.era === selectedEraFilter);
        if (!matchingSets.some(s => s.cards.some(c => c.id === card.id))) {
          return false;
        }
      }

      // Set filter
      if (selectedSetId !== 'all') {
        const set = WIXOSS_BOOSTER_SETS.find(s => s.id === selectedSetId);
        if (set && !set.cards.some(c => c.id === card.id)) return false;
      }

      // Ownership filter
      const qty = collection[card.id] || 0;
      if (ownershipFilter === 'owned' && qty === 0) return false;
      if (ownershipFilter === 'unowned' && qty > 0) return false;

      // Color filter
      if (selectedColor !== 'all' && card.color !== selectedColor && !card.color.includes(selectedColor)) return false;

      // Type filter
      if (selectedType !== 'all' && card.type !== selectedType) return false;

      // LRIG Type filter
      if (selectedLrigType !== 'all') {
        if (!card.lrigType || card.lrigType !== selectedLrigType) return false;
      }

      // SIGNI Class filter
      if (selectedClass !== 'all') {
        if (!card.signiClass || (!card.signiClass.includes(selectedClass) && card.signiClass !== selectedClass)) {
          return false;
        }
      }

      // Power filter
      if (powerFilter !== 'all') {
        const pwr = card.power;
        if (powerFilter === '12000+') {
          if (pwr === undefined || pwr < 12000) return false;
        } else if (powerFilter === '8000-11000') {
          if (pwr === undefined || pwr < 8000 || pwr > 11000) return false;
        } else if (powerFilter === '5000-7000') {
          if (pwr === undefined || pwr < 5000 || pwr > 7000) return false;
        } else if (powerFilter === '1000-4000') {
          if (pwr === undefined || pwr < 1000 || pwr > 4000) return false;
        } else if (powerFilter === 'has-power') {
          if (pwr === undefined) return false;
        } else if (powerFilter === 'no-power') {
          if (pwr !== undefined) return false;
        }
      }

      // Acquisition Date filter
      if (acquisitionFilter !== 'all') {
        const cardQty = collection[card.id] || 0;
        if (acquisitionFilter === 'unacquired') {
          if (cardQty > 0) return false;
        } else {
          if (cardQty === 0) return false;
          const acqIso = acquisitionDates?.[card.id];
          const acqTime = acqIso ? new Date(acqIso).getTime() : 0;
          const ageMs = Date.now() - acqTime;
          if (acquisitionFilter === '24h' && ageMs > 24 * 60 * 60 * 1000) return false;
          if (acquisitionFilter === '7d' && ageMs > 7 * 24 * 60 * 60 * 1000) return false;
          if (acquisitionFilter === '30d' && ageMs > 30 * 24 * 60 * 60 * 1000) return false;
        }
      }

      return true;
    });
  }, [allCards, searchQuery, selectedEraFilter, selectedSetId, ownershipFilter, selectedColor, selectedType, selectedLrigType, selectedClass, powerFilter, acquisitionFilter, collection, acquisitionDates]);

  // Compute live count of cards for each rarity in the active view
  const rarityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const card of baseMatchingCards) {
      counts[card.rarity] = (counts[card.rarity] || 0) + 1;
      if (card.rarity === 'SEC') {
        counts['SCR'] = (counts['SCR'] || 0) + 1;
      }
    }
    return counts;
  }, [baseMatchingCards]);

  // Toggle single or multiple rarities
  const handleToggleRarity = (rarityId: string) => {
    playSound.click();
    setSelectedRarities(prev => {
      // If currently all/empty, clicking one isolates that specific rarity
      if (prev.length === 0) {
        return [rarityId];
      }
      if (prev.includes(rarityId)) {
        const next = prev.filter(r => r !== rarityId);
        return next; // empty array means show all
      } else {
        return [...prev, rarityId];
      }
    });
  };

  const handleSelectAllRarities = () => {
    playSound.click();
    setSelectedRarities([]);
  };

  const handleSelectHitsOnly = () => {
    playSound.click();
    setSelectedRarities(['SR', 'LR', 'PI', 'DiR', 'LRe', 'UAR', 'UR', 'SCR', 'SEC', 'LRP', 'SRP']);
  };

  const handleSelectBaseOnly = () => {
    playSound.click();
    setSelectedRarities(['C', 'R', 'LC', 'TK']);
  };

  // Filter & Sort Logic
  const filteredCards = useMemo(() => {
    const RARITY_RANK_MAP: Record<string, number> = {
      UR: 14,
      UAR: 13,
      SEC: 12,
      SCR: 12,
      DiR: 11,
      LRP: 10,
      SLR: 9.5,
      FAR: 9.5,
      LRe: 9,
      SSR: 8.5,
      SRP: 8,
      PR: 7.5,
      LR: 7,
      PI: 6.5,
      SR: 6,
      LC: 5,
      R: 4,
      'P-ST': 3.5,
      ST: 3,
      C: 2,
      TK: 1
    };

    return baseMatchingCards.filter(card => {
      // Rarity Multi-Toggle Filter
      if (selectedRarities.length > 0) {
        const matchesSelected = selectedRarities.some(r => {
          if (r === 'SCR' || r === 'SEC') {
            return card.rarity === 'SCR' || card.rarity === 'SEC';
          }
          return card.rarity === r;
        });
        if (!matchesSelected) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'qty-desc') {
        const qtyA = collection[a.id] || 0;
        const qtyB = collection[b.id] || 0;
        if (qtyA !== qtyB) return qtyB - qtyA;
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'rarity-desc') {
        const rankA = RARITY_RANK_MAP[a.rarity] || 0;
        const rankB = RARITY_RANK_MAP[b.rarity] || 0;
        if (rankA !== rankB) return rankB - rankA;
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'rarity-asc') {
        const rankA = RARITY_RANK_MAP[a.rarity] || 0;
        const rankB = RARITY_RANK_MAP[b.rarity] || 0;
        if (rankA !== rankB) return rankA - rankB;
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'power-desc') {
        const hasA = typeof a.power === 'number';
        const hasB = typeof b.power === 'number';
        if (hasA && hasB) {
          if (a.power !== b.power) return b.power! - a.power!;
        } else if (hasA && !hasB) {
          return -1;
        } else if (!hasA && hasB) {
          return 1;
        }
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'power-asc') {
        const hasA = typeof a.power === 'number';
        const hasB = typeof b.power === 'number';
        if (hasA && hasB) {
          if (a.power !== b.power) return a.power! - b.power!;
        } else if (hasA && !hasB) {
          return -1;
        } else if (!hasA && hasB) {
          return 1;
        }
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'acquired-desc') {
        const qtyA = collection[a.id] || 0;
        const qtyB = collection[b.id] || 0;
        const ownedA = qtyA > 0;
        const ownedB = qtyB > 0;
        if (ownedA !== ownedB) return ownedA ? -1 : 1;
        if (ownedA && ownedB) {
          const timeA = acquisitionDates?.[a.id] ? new Date(acquisitionDates[a.id]).getTime() : 0;
          const timeB = acquisitionDates?.[b.id] ? new Date(acquisitionDates[b.id]).getTime() : 0;
          if (timeA !== timeB) return timeB - timeA;
        }
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortBy === 'acquired-asc') {
        const qtyA = collection[a.id] || 0;
        const qtyB = collection[b.id] || 0;
        const ownedA = qtyA > 0;
        const ownedB = qtyB > 0;
        if (ownedA !== ownedB) return ownedA ? -1 : 1;
        if (ownedA && ownedB) {
          const timeA = acquisitionDates?.[a.id] ? new Date(acquisitionDates[a.id]).getTime() : Number.MAX_SAFE_INTEGER;
          const timeB = acquisitionDates?.[b.id] ? new Date(acquisitionDates[b.id]).getTime() : Number.MAX_SAFE_INTEGER;
          if (timeA !== timeB) return timeA - timeB;
        }
        return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
      }
      // default: card code number
      return a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [baseMatchingCards, selectedRarities, sortBy, collection, acquisitionDates]);

  const resetFilters = () => {
    playSound.click();
    setSearchQuery('');
    setSelectedSetId('all');
    setSelectedEraFilter('all');
    setOwnershipFilter('all');
    setSelectedRarities([]);
    setSelectedColor('all');
    setSelectedType('all');
    setSelectedLrigType('all');
    setSelectedClass('all');
    setPowerFilter('all');
    setAcquisitionFilter('all');
    setSortBy('number');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedSetId !== 'all' ||
    selectedEraFilter !== 'all' ||
    ownershipFilter !== 'all' ||
    selectedRarities.length > 0 ||
    selectedColor !== 'all' ||
    selectedType !== 'all' ||
    selectedLrigType !== 'all' ||
    selectedClass !== 'all' ||
    powerFilter !== 'all' ||
    acquisitionFilter !== 'all' ||
    sortBy !== 'number';

  // -------------------------------------------------------------------------
  // PAGINATION COMPUTATION (Default 100 card slots per page)
  // -------------------------------------------------------------------------
  const totalCards = filteredCards.length;
  const effectivePageSize = pageSize === 'all' ? (totalCards > 0 ? totalCards : 1) : pageSize;
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalCards / effectivePageSize));

  // Clamped valid current page
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const startCardIndex = totalCards === 0 ? 0 : (validCurrentPage - 1) * effectivePageSize + 1;
  const endCardIndex = totalCards === 0 ? 0 : Math.min(validCurrentPage * effectivePageSize, totalCards);

  const paginatedCards = useMemo(() => {
    if (pageSize === 'all') return filteredCards;
    const startIndex = (validCurrentPage - 1) * effectivePageSize;
    return filteredCards.slice(startIndex, startIndex + effectivePageSize);
  }, [filteredCards, validCurrentPage, effectivePageSize, pageSize]);

  const handlePageChange = (newPage: number) => {
    const clamped = Math.min(Math.max(1, newPage), totalPages);
    if (clamped !== validCurrentPage) {
      playSound.click();
      setCurrentPage(clamped);
      const el = document.getElementById('collection-card-display');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handlePageSizeChange = (newSize: number | 'all') => {
    playSound.click();
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (validCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (validCurrentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', validCurrentPage - 1, validCurrentPage, validCurrentPage + 1, '...', totalPages];
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-5 animate-fade-in text-slate-100">
      
      {/* 1. TOP HEADER & HIGH-LEVEL STATS */}
      <div className="bg-[#131318] p-4 sm:p-5 rounded-2xl border border-white/[0.08] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span>Card Binder & Collection</span>
              </h1>
              <p className="text-xs text-white/50">
                WIXOSS Official Card Database, Binder Tracker & Pack Opener
              </p>
            </div>
          </div>
        </div>

        {/* COMPACT STAT BADGES & PACK SIMULATOR BUTTON */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center space-x-3 bg-[#0D0D11] px-3.5 py-1.5 rounded-xl border border-white/[0.08]">
            <div>
              <span className="text-[9px] uppercase font-bold text-white/40 block">Master Binder</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-xs font-mono font-bold text-indigo-300">{masterCompletionPercentage.toFixed(0)}%</span>
                <span className="text-[10px] font-mono text-white/40">({uniqueOwnedCount}/{totalUniqueInDb})</span>
              </div>
            </div>
            <div className="h-5 w-px bg-white/10" />
            <div>
              <span className="text-[9px] uppercase font-bold text-white/40 block">Total Owned</span>
              <span className="text-xs font-mono font-bold text-white">{totalCardsOwned.toLocaleString()} <span className="text-[10px] text-white/40 font-normal">cards</span></span>
            </div>
          </div>

          {onOpenProbabilityTracker && (
            <button
              onClick={onOpenProbabilityTracker}
              className="px-3.5 py-2 rounded-xl bg-[#1A1A22] hover:bg-[#22222E] border border-fuchsia-500/30 text-fuchsia-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-sm transition-all active:scale-95 shrink-0"
              title="View Pull Probability & Rates Distribution Tracker"
            >
              <PieIcon className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Rates Tracker</span>
            </button>
          )}

          {onNavigateToSimulator && (
            <button
              onClick={onNavigateToSimulator}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-sm transition-transform active:scale-95 shrink-0"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Open Packs</span>
            </button>
          )}

          <button
            id="reset-card-collection-btn"
            onClick={() => {
              setResetScope(selectedSetId !== 'all' && currentSet ? 'set' : 'all');
              setIsResetModalOpen(true);
              playSound.click();
            }}
            className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-sm transition-all active:scale-95 shrink-0"
            title="Reset your card collection"
          >
            <RotateCcw className="w-3.5 h-3.5 text-red-400" />
            <span>Reset Collection</span>
          </button>
        </div>
      </div>

      {/* RESET NOTIFICATION BANNER */}
      {resetNotification && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{resetNotification}</span>
          </div>
          <button
            type="button"
            onClick={() => setResetNotification(null)}
            className="p-1 rounded-md hover:bg-emerald-500/20 text-emerald-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. BOOSTER SET SELECTOR & ERA TABS */}
      <div className="space-y-2">
        {/* ERA FILTER TABS */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => {
              setSelectedEraFilter('all');
              playSound.click();
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              selectedEraFilter === 'all'
                ? 'bg-fuchsia-600 text-white shadow-sm'
                : 'bg-white/[0.04] text-white/50 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            All Format ({WIXOSS_BOOSTER_SETS.length})
          </button>
          {BOOSTER_ERAS.map(era => {
            const count = WIXOSS_BOOSTER_SETS.filter(s => s.era === era).length;
            return (
              <button
                key={era}
                onClick={() => {
                  setSelectedEraFilter(era);
                  playSound.click();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  selectedEraFilter === era
                    ? 'bg-fuchsia-600 text-white shadow-sm'
                    : 'bg-white/[0.04] text-white/50 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {era} ({count})
              </button>
            );
          })}
        </div>

        {/* SET CARDS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {selectedEraFilter === 'all' && (
            <button
              onClick={() => { setSelectedSetId('all'); playSound.click(); }}
              className={`p-2 rounded-xl border text-xs font-bold transition-all text-left flex flex-col justify-between relative overflow-hidden group ${
                selectedSetId === 'all'
                  ? 'bg-fuchsia-950/40 border-fuchsia-500/60 text-white shadow-md ring-1 ring-fuchsia-500/40'
                  : 'bg-[#131318] border-white/[0.06] text-white/60 hover:text-white hover:border-white/20'
              }`}
            >
              <div className="flex items-start space-x-2">
                <div className="relative w-8 sm:w-9 h-14 sm:h-16 rounded overflow-hidden shrink-0 border border-white/15 bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 flex flex-col items-center justify-center shadow">
                  <Package className="w-4 h-4 text-fuchsia-400 mb-0.5" />
                  <span className="text-[7px] font-mono uppercase tracking-widest text-white/70 font-bold">ALL</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[11px] text-white">All Sets</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-black/40">
                      {masterCompletionPercentage.toFixed(0)}%
                    </span>
                  </div>
                  <span className="text-[9px] font-normal opacity-70 mt-1 font-mono block">
                    {uniqueOwnedCount}/{totalUniqueInDb}
                  </span>
                  <span className="text-[8px] text-fuchsia-400 font-mono block">Complete Archive</span>
                </div>
              </div>
              <div className="w-full bg-white/10 h-0.5 absolute bottom-0 left-0">
                <div
                  className="h-full bg-cyan-400 transition-all duration-500"
                  style={{ width: `${masterCompletionPercentage}%` }}
                />
              </div>
            </button>
          )}

          {WIXOSS_BOOSTER_SETS
            .filter(set => selectedEraFilter === 'all' || set.era === selectedEraFilter)
            .map(set => {
            const isSelected = selectedSetId === set.id;
            const stats = setStatsMap[set.id] || { total: set.cards.length, owned: 0, percentage: 0, isCompleted: false };

            return (
              <button
                key={set.id}
                onClick={() => { setSelectedSetId(set.id); playSound.click(); }}
                className={`p-2 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between group ${
                  isSelected
                    ? 'bg-fuchsia-950/40 border-fuchsia-500/60 shadow-md text-white ring-1 ring-fuchsia-500/40'
                    : 'bg-[#131318] border-white/[0.06] text-white/60 hover:text-white hover:border-white/20'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {/* Mini Booster Pack Image */}
                  <div className="relative w-8 sm:w-9 h-14 sm:h-16 rounded overflow-hidden shrink-0 border border-white/15 bg-black shadow group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={set.coverImage}
                      alt={set.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(set);
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-t from-white/30 to-transparent pointer-events-none" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {set.era && (
                      <div className="text-[7px] font-mono uppercase tracking-wider text-fuchsia-400 font-semibold mb-0.5 truncate">
                        {set.era}
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-white truncate">{set.code}</span>
                      <span className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ml-1 ${
                        stats.isCompleted
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : isSelected
                          ? 'bg-fuchsia-500/20 text-fuchsia-300'
                          : 'bg-white/5 text-white/50'
                      }`}>
                        {stats.percentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="text-[10px] font-semibold truncate mt-0.5 text-white/90 group-hover:text-white">
                      {set.name}
                    </div>
                    <div className="text-[8px] text-white/40 mt-0.5 font-mono">
                      {stats.owned}/{stats.total}
                    </div>
                  </div>
                </div>

                <div className="w-full bg-white/5 h-0.5 absolute bottom-0 left-0 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      stats.isCompleted
                        ? 'bg-emerald-400'
                        : isSelected
                        ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500'
                        : 'bg-white/20'
                    }`}
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. BOOSTER PACK SHOWCASE & QUICK ACTIONS */}
      {currentSet ? (
        <div className="bg-[#131318] p-4 sm:p-5 rounded-2xl border border-white/[0.08] shadow-xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 relative overflow-hidden">
          {/* Subtle atmospheric backdrop glowing with set theme color */}
          <div className={`absolute -right-16 -top-16 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none bg-gradient-to-br ${currentSet.themeColor}`} />

          {/* LEFT: PACK WRAPPER ART + SET INFO */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 min-w-0 z-10">
            {/* AUTHENTIC FOIL BOOSTER PACK IMAGE (Clickable to enlarge) */}
            <div
              className="relative group cursor-pointer shrink-0"
              onClick={() => {
                playSound.click();
                setInspectedPack(currentSet);
              }}
              title="Click to view full Booster Pack wrapper art & official specs"
            >
              <div className="relative h-28 sm:h-32 aspect-[505/1007] rounded-lg overflow-hidden border-2 border-white/20 shadow-2xl group-hover:border-fuchsia-400/80 group-hover:scale-105 transition-all duration-300 bg-black">
                <img
                  src={currentSet.coverImage}
                  alt={currentSet.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(currentSet);
                  }}
                  className="w-full h-full object-cover"
                />
                {/* Holographic foil shimmer on hover */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                {/* Foil crimp indicators */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-t from-white/40 to-transparent pointer-events-none" />

                {/* Quick Enlarge Overlay on hover */}
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="bg-black/80 px-2 py-1 rounded-md text-[10px] font-mono text-white flex items-center gap-1 border border-white/20">
                    <Maximize2 className="w-3 h-3 text-fuchsia-400" /> Full Art
                  </span>
                </div>
              </div>
            </div>

            {/* SET METADATA */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/25 text-xs font-mono font-bold text-fuchsia-300">
                  {currentSet.code}
                </span>
                {currentSet.era && (
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono font-semibold">
                    {currentSet.era}
                  </span>
                )}
                <span className="text-xs text-white/50 font-mono">
                  {currentSet.releaseDate}
                </span>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-white truncate">
                  {currentSet.name}
                </h2>
                <p className="text-xs text-white/60 line-clamp-1 sm:line-clamp-none">
                  {currentSet.subName}
                </p>
              </div>

              {/* SPECS & FEATURED LRIGS */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-mono text-white/60">
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/80">
                  {currentSet.cardsPerPack} Cards/Pack
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/80">
                  {currentSet.packsPerBox} Packs/Box
                </span>
                {currentSet.featuredLRIGs && currentSet.featuredLRIGs.length > 0 && (
                  <span className="text-[10px] text-fuchsia-300/80 truncate max-w-xs sm:max-w-md">
                    Featured: {currentSet.featuredLRIGs.join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: PROGRESS & ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-5 z-10">
            {/* COLLECTION COMPLETION PROGRESS */}
            <div className="w-full sm:w-auto text-left lg:text-right space-y-1">
              <div className="flex items-center sm:justify-end gap-2">
                <span className="text-xs font-mono text-white/50">Completion:</span>
                <span className="text-xs sm:text-sm font-mono font-bold text-white">
                  {activeSetOwnedCount} <span className="text-white/40 font-normal">/ {activeSetTotalCount} Unique</span>
                </span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  isActiveSetCompleted
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                }`}>
                  {activeSetPercentage.toFixed(1)}%
                </span>
              </div>

              {/* PROGRESS BAR */}
              <div className="w-full sm:w-48 bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isActiveSetCompleted
                      ? 'bg-emerald-400'
                      : 'bg-gradient-to-r from-indigo-500 to-fuchsia-500'
                  }`}
                  style={{ width: `${activeSetPercentage}%` }}
                />
              </div>
              <div className="text-[10px] font-mono text-white/40">
                {activeSetMissingCount > 0 ? `${activeSetMissingCount} cards remaining to complete` : 'Set Completed! 🎉'}
              </div>
            </div>

            {/* ACTION BUTTONS: OPEN PACK IN SIMULATOR + FULL ART + EXTERNAL LINKS */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  playSound.click();
                  onNavigateToSimulator?.();
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-fuchsia-500/20 flex items-center space-x-1.5 transition-all hover:scale-105"
                title="Jump to Pack Simulator to open this booster pack"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Open Packs</span>
              </button>

              <button
                onClick={() => {
                  playSound.click();
                  setInspectedPack(currentSet);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs font-medium flex items-center space-x-1 transition-colors"
                title="View full booster pack artwork"
              >
                <Maximize2 className="w-3 h-3 text-fuchsia-400" />
                <span>Pack Art</span>
              </button>

              {currentSet.wikiUrl && (
                <a
                  href={currentSet.wikiUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-xs font-medium text-indigo-200 transition-colors flex items-center space-x-1"
                  title="WIXOSS Wiki Page"
                >
                  <span>Wiki</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              <a
                href={`https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?product_no=${currentSet.code}`}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-xs font-medium text-amber-200 transition-colors flex items-center space-x-1"
                title="Takara Tomy Official Card Database"
              >
                <span>Official</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* ALL SETS BOOSTER PACK SHOWCASE GALLERY */
        <div className="bg-[#131318] p-4 rounded-2xl border border-white/[0.08] shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="w-4 h-4 text-fuchsia-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                All Booster Packs Gallery ({WIXOSS_BOOSTER_SETS.length} Sets)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-white/50">
              Click any pack to focus that set
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
            {WIXOSS_BOOSTER_SETS.map((set) => {
              const stats = setStatsMap[set.id] || { total: set.cards.length, owned: 0, percentage: 0, isCompleted: false };
              return (
                <button
                  key={set.id}
                  onClick={() => {
                    setSelectedSetId(set.id);
                    playSound.click();
                  }}
                  className="group flex flex-col items-center p-2 rounded-xl bg-[#0D0D11] border border-white/[0.06] hover:border-fuchsia-500/50 hover:bg-fuchsia-950/20 transition-all text-left"
                >
                  <div className="relative w-full aspect-[505/1007] rounded-md overflow-hidden border border-white/10 shadow-sm group-hover:scale-105 group-hover:border-fuchsia-400/80 transition-all duration-300 bg-black mb-1.5">
                    <img
                      src={set.coverImage}
                      alt={set.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(set);
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-black/70 py-0.5 text-center text-[8px] font-mono font-bold text-white">
                      {stats.percentage.toFixed(0)}%
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-white/90 truncate w-full text-center">
                    {set.code}
                  </span>
                  <span className="text-[8px] text-white/40 truncate w-full text-center">
                    {stats.owned}/{stats.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CLEAN SEARCH & COMPREHENSIVE FILTER CONTROL PANEL */}
      <div className="bg-[#131318] p-4 rounded-2xl border border-white/[0.08] shadow-lg space-y-3">
        
        {/* ROW 1: SEARCH + OWNERSHIP SEGMENTED TOGGLE + ADVANCED TOGGLE */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {/* SEARCH */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              id="collection-card-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search cards by name, rarity (e.g. SR), LRIG type (e.g. Tama), class (e.g. Armed), ability, code..."
              className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500/50 transition-all"
            />
            {searchQuery && (
              <button
                id="collection-clear-search-btn"
                onClick={() => {
                  setSearchQuery('');
                  playSound.click();
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* OWNERSHIP SEGMENTED BUTTONS */}
          <div className="flex items-center bg-[#0D0D11] p-1 rounded-xl border border-white/[0.08] shrink-0">
            <button
              onClick={() => { setOwnershipFilter('all'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                ownershipFilter === 'all'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              All ({activeSetTotalCount})
            </button>
            <button
              onClick={() => { setOwnershipFilter('owned'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                ownershipFilter === 'owned'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Owned ({activeSetOwnedCount})
            </button>
            <button
              onClick={() => { setOwnershipFilter('unowned'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                ownershipFilter === 'unowned'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Missing ({activeSetMissingCount})
            </button>
          </div>

          {/* MORE FILTERS TOGGLE */}
          <button
            id="collection-toggle-advanced-filters-btn"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center space-x-1.5 transition-all ${
              showAdvancedFilters || selectedColor !== 'all' || selectedType !== 'all' || selectedLrigType !== 'all' || selectedClass !== 'all' || powerFilter !== 'all' || acquisitionFilter !== 'all' || sortBy !== 'number'
                ? 'bg-fuchsia-500/15 border-fuchsia-500/30 text-fuchsia-300'
                : 'bg-[#0D0D11] border-white/[0.08] text-white/60 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Advanced Filters</span>
            {(selectedColor !== 'all' || selectedType !== 'all' || selectedLrigType !== 'all' || selectedClass !== 'all' || powerFilter !== 'all' || acquisitionFilter !== 'all' || sortBy !== 'number') && (
              <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400" />
            )}
          </button>
        </div>

        {/* QUICK SORT & ORDER BAR */}
        <div className="pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase font-bold tracking-wider text-white/60 flex items-center gap-1.5 mr-1 select-none">
              <ArrowUpDown className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Sort:</span>
            </span>

            {/* RARITY SORT BUTTON */}
            <button
              id="sort-btn-rarity"
              type="button"
              onClick={() => {
                playSound.click();
                if (sortBy === 'rarity-desc') {
                  setSortBy('rarity-asc');
                } else {
                  setSortBy('rarity-desc');
                }
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                sortBy === 'rarity-desc' || sortBy === 'rarity-asc'
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold shadow-sm shadow-amber-950/40 ring-1 ring-amber-400/40'
                  : 'bg-[#0D0D11] border-white/[0.08] text-white/60 hover:text-white hover:border-white/20'
              }`}
              title={
                sortBy === 'rarity-desc'
                  ? 'Sorted: Highest Rarity first. Click for Lowest first.'
                  : sortBy === 'rarity-asc'
                  ? 'Sorted: Lowest Rarity first. Click for Highest first.'
                  : 'Sort by Rarity'
              }
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Rarity</span>
              {sortBy === 'rarity-desc' && <ArrowDown className="w-3 h-3 text-amber-300" />}
              {sortBy === 'rarity-asc' && <ArrowUp className="w-3 h-3 text-amber-300" />}
            </button>

            {/* POWER SORT BUTTON */}
            <button
              id="sort-btn-power"
              type="button"
              onClick={() => {
                playSound.click();
                if (sortBy === 'power-desc') {
                  setSortBy('power-asc');
                } else {
                  setSortBy('power-desc');
                }
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                sortBy === 'power-desc' || sortBy === 'power-asc'
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold shadow-sm shadow-rose-950/40 ring-1 ring-rose-400/40'
                  : 'bg-[#0D0D11] border-white/[0.08] text-white/60 hover:text-white hover:border-white/20'
              }`}
              title={
                sortBy === 'power-desc'
                  ? 'Sorted: Highest Power first. Click for Lowest first.'
                  : sortBy === 'power-asc'
                  ? 'Sorted: Lowest Power first. Click for Highest first.'
                  : 'Sort by SIGNI Power'
              }
            >
              <Zap className="w-3 h-3 text-rose-400" />
              <span>Power</span>
              {sortBy === 'power-desc' && <ArrowDown className="w-3 h-3 text-rose-300" />}
              {sortBy === 'power-asc' && <ArrowUp className="w-3 h-3 text-rose-300" />}
            </button>

            {/* ACQUISITION DATE SORT BUTTON */}
            <button
              id="sort-btn-acquisition"
              type="button"
              onClick={() => {
                playSound.click();
                if (sortBy === 'acquired-desc') {
                  setSortBy('acquired-asc');
                } else {
                  setSortBy('acquired-desc');
                }
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                sortBy === 'acquired-desc' || sortBy === 'acquired-asc'
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 font-bold shadow-sm shadow-cyan-950/40 ring-1 ring-cyan-400/40'
                  : 'bg-[#0D0D11] border-white/[0.08] text-white/60 hover:text-white hover:border-white/20'
              }`}
              title={
                sortBy === 'acquired-desc'
                  ? 'Sorted: Newest Acquired first. Click for Oldest first.'
                  : sortBy === 'acquired-asc'
                  ? 'Sorted: Oldest Acquired first. Click for Newest first.'
                  : 'Sort by Acquisition Date'
              }
            >
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>Acquired</span>
              {sortBy === 'acquired-desc' && <ArrowDown className="w-3 h-3 text-cyan-300" />}
              {sortBy === 'acquired-asc' && <ArrowUp className="w-3 h-3 text-cyan-300" />}
            </button>

            {/* CARD CODE NUMBER SORT BUTTON */}
            <button
              id="sort-btn-number"
              type="button"
              onClick={() => {
                playSound.click();
                setSortBy('number');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                sortBy === 'number'
                  ? 'bg-white/15 border-white/25 text-white font-bold'
                  : 'bg-[#0D0D11] border-white/[0.08] text-white/60 hover:text-white hover:border-white/20'
              }`}
              title="Set Order (Card #)"
            >
              <span>Card #</span>
            </button>
          </div>

          {/* FULL SORT SELECT DROPDOWN */}
          <div className="flex items-center space-x-2">
            <select
              id="collection-quick-sort-select"
              value={sortBy}
              onChange={e => {
                setSortBy(e.target.value as CollectionSortOption);
                playSound.click();
              }}
              aria-label="Sort Collection By"
              className="bg-[#0D0D11] border border-white/[0.12] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-fuchsia-500 cursor-pointer"
            >
              <option value="number">Set Order (Card #)</option>
              <option value="rarity-desc">Rarity: Highest → Lowest</option>
              <option value="rarity-asc">Rarity: Lowest → Highest</option>
              <option value="power-desc">Power: Highest → Lowest</option>
              <option value="power-asc">Power: Lowest → Highest</option>
              <option value="acquired-desc">Acquisition Date: Newest First</option>
              <option value="acquired-asc">Acquisition Date: Oldest First</option>
              <option value="name">Card Name: A → Z</option>
              <option value="qty-desc">Quantity Owned: High → Low</option>
            </select>
          </div>
        </div>

        {/* ROW 2: CLEAN RARITY FILTER BAR */}
        <div className="pt-2.5 border-t border-white/[0.06] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-white/70 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Rarity:</span>
              </span>
              {selectedRarities.length > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-mono font-bold border border-amber-500/25">
                  {selectedRarities.length} selected
                </span>
              ) : (
                <span className="text-[10px] text-white/40">Showing all</span>
              )}
            </div>

            {/* QUICK PRESETS */}
            <div className="flex items-center space-x-1 text-[10px]">
              <button
                onClick={handleSelectAllRarities}
                className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                  selectedRarities.length === 0
                    ? 'bg-white/15 text-white font-bold'
                    : 'text-white/40 hover:text-white'
                }`}
              >
                All
              </button>
              <span className="text-white/20">|</span>
              <button
                onClick={handleSelectHitsOnly}
                className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                  selectedRarities.length > 0 && selectedRarities.includes('SR') && selectedRarities.includes('UR') && !selectedRarities.includes('C')
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold'
                    : 'text-amber-300/70 hover:text-amber-300'
                }`}
              >
                Hits (SR+)
              </button>
              <span className="text-white/20">|</span>
              <button
                onClick={handleSelectBaseOnly}
                className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                  selectedRarities.length > 0 && selectedRarities.includes('C') && !selectedRarities.includes('SR')
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold'
                    : 'text-blue-300/70 hover:text-blue-300'
                }`}
              >
                Base (C / R / LC)
              </button>
              {hasActiveFilters && (
                <>
                  <span className="text-white/20">|</span>
                  <button
                    onClick={resetFilters}
                    className="px-2 py-0.5 rounded-md text-white/40 hover:text-rose-400 font-semibold transition-colors flex items-center space-x-0.5"
                    title="Reset all filters"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Reset</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RARITY TOGGLE CHIPS */}
          <div className="flex flex-wrap gap-1.5">
            {RARITY_FILTER_OPTIONS.map(option => {
              const count = rarityCounts[option.id] || 0;
              const isSelected = selectedRarities.length === 0 || selectedRarities.includes(option.id) || (option.id === 'SCR' && selectedRarities.includes('SEC'));
              const isSpecificallyFiltered = selectedRarities.length > 0 && isSelected;
              const isDimmed = selectedRarities.length > 0 && !isSelected;

              return (
                <button
                  key={option.id}
                  onClick={() => handleToggleRarity(option.id)}
                  title={`${option.fullName} — ${count} cards. Click to filter.`}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-all duration-150 flex items-center space-x-1.5 select-none active:scale-95 ${
                    isSpecificallyFiltered
                      ? `${option.activeStyle} scale-[1.02]`
                      : isDimmed
                      ? 'opacity-30 border-white/5 bg-[#0D0D11] text-white/30 hover:opacity-60'
                      : `bg-[#0D0D11] ${option.badgeStyle}`
                  }`}
                >
                  {isSpecificallyFiltered && (
                    <Check className="w-3 h-3 text-white shrink-0 -ml-0.5" />
                  )}
                  <span className="font-mono font-bold">{option.label}</span>
                  <span
                    className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                      isSpecificallyFiltered
                        ? 'bg-black/30 text-white font-bold'
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ROW 3: EXPANDABLE ADVANCED FILTERS (POWER, ACQUISITION DATE, LRIG TYPE, SIGNI CLASS, COLOR, TYPE, SORT) */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in text-xs">
            {/* POWER FILTER */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 mb-1 flex items-center space-x-1">
                <Zap className="w-3 h-3 text-rose-400" />
                <span>Power (PWR)</span>
              </label>
              <select
                id="collection-filter-power-select"
                value={powerFilter}
                onChange={e => {
                  setPowerFilter(e.target.value);
                  playSound.click();
                }}
                className={`w-full bg-[#0D0D11] border rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-rose-500 transition-colors ${
                  powerFilter !== 'all' ? 'border-rose-500/50 bg-rose-950/20 text-rose-200' : 'border-white/[0.08]'
                }`}
              >
                <option value="all">All Power Levels</option>
                <option value="12000+">12,000+ PWR (Boss SIGNI)</option>
                <option value="8000-11000">8,000 – 11,000 PWR (Mid-High)</option>
                <option value="5000-7000">5,000 – 7,000 PWR (Mid)</option>
                <option value="1000-4000">1,000 – 4,000 PWR (Low)</option>
                <option value="has-power">Any Card with Power</option>
                <option value="no-power">No Power (Spells / LRIGs / Arts)</option>
              </select>
            </div>

            {/* ACQUISITION DATE FILTER */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 mb-1 flex items-center space-x-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>Acquisition Date</span>
              </label>
              <select
                id="collection-filter-acquisition-select"
                value={acquisitionFilter}
                onChange={e => {
                  setAcquisitionFilter(e.target.value);
                  playSound.click();
                }}
                className={`w-full bg-[#0D0D11] border rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 transition-colors ${
                  acquisitionFilter !== 'all' ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-200' : 'border-white/[0.08]'
                }`}
              >
                <option value="all">All Dates</option>
                <option value="24h">Acquired Today (Past 24 Hours)</option>
                <option value="7d">Acquired Past 7 Days</option>
                <option value="30d">Acquired Past 30 Days</option>
                <option value="unacquired">Unacquired / Missing Only</option>
              </select>
            </div>

            {/* CARD TYPE */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">Card Type</label>
              <select
                id="collection-filter-card-type-select"
                value={selectedType}
                onChange={e => {
                  setSelectedType(e.target.value);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="all">All Types</option>
                <option value="LRIG">LRIG</option>
                <option value="SIGNI">SIGNI</option>
                <option value="SPELL">SPELL</option>
                <option value="PIECE">PIECE</option>
                <option value="ARTS">ARTS</option>
                <option value="COIN">COIN</option>
                <option value="TOKEN">TOKEN</option>
              </select>
            </div>

            {/* COLOR */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">Color</label>
              <select
                id="collection-filter-color-select"
                value={selectedColor}
                onChange={e => {
                  setSelectedColor(e.target.value);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="all">All Colors</option>
                <option value="White">White</option>
                <option value="Red">Red</option>
                <option value="White/Red">White/Red</option>
                <option value="Blue">Blue</option>
                <option value="White/Blue">White/Blue</option>
                <option value="Green">Green</option>
                <option value="White/Green">White/Green</option>
                <option value="Black">Black</option>
                <option value="Blue/Black">Blue/Black</option>
                <option value="Green/Black">Green/Black</option>
                <option value="Colorless">Colorless</option>
              </select>
            </div>

            {/* LRIG TYPE */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">LRIG Type</label>
              <select
                id="collection-filter-lrig-type-select"
                value={selectedLrigType}
                onChange={e => {
                  setSelectedLrigType(e.target.value);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="all">All LRIG Types ({availableLrigTypes.length})</option>
                {availableLrigTypes.map(lrig => (
                  <option key={lrig} value={lrig}>{lrig}</option>
                ))}
              </select>
            </div>

            {/* SIGNI CLASS */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">SIGNI Class</label>
              <select
                id="collection-filter-class-select"
                value={selectedClass}
                onChange={e => {
                  setSelectedClass(e.target.value);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="all">All Classes ({availableSigniClasses.length})</option>
                {availableSigniClasses.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>

            {/* ERA SELECT */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">Era</label>
              <select
                id="collection-filter-era-select"
                value={selectedEraFilter}
                onChange={e => {
                  setSelectedEraFilter(e.target.value);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="all">All Eras</option>
                {BOOSTER_ERAS.map(era => (
                  <option key={era} value={era}>{era}</option>
                ))}
              </select>
            </div>

            {/* SORT SELECT */}
            <div>
              <label className="text-[10px] uppercase font-bold text-white/40 block mb-1">Sort Order</label>
              <select
                id="collection-filter-sort-select"
                value={sortBy}
                onChange={e => {
                  setSortBy(e.target.value as CollectionSortOption);
                  playSound.click();
                }}
                className="w-full bg-[#0D0D11] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-fuchsia-500"
              >
                <option value="number">Set Order (Card #)</option>
                <option value="rarity-desc">Rarity: Highest → Lowest</option>
                <option value="rarity-asc">Rarity: Lowest → Highest</option>
                <option value="power-desc">Power: Highest → Lowest</option>
                <option value="power-asc">Power: Lowest → Highest</option>
                <option value="acquired-desc">Acquisition Date: Newest First</option>
                <option value="acquired-asc">Acquisition Date: Oldest First</option>
                <option value="name">Card Name: A → Z</option>
                <option value="qty-desc">Quantity Owned: High → Low</option>
              </select>
            </div>
          </div>
        )}

        {/* ACTIVE FILTER & SORT CHIPS BAR */}
        {hasActiveFilters && (
          <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-white/40 text-[10px] uppercase font-bold mr-1">Active:</span>

            {/* SORT CHIP */}
            {sortBy !== 'number' && (
              <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-200 flex items-center space-x-1">
                <span>
                  Sort:{' '}
                  {sortBy === 'rarity-desc'
                    ? 'Rarity (High→Low)'
                    : sortBy === 'rarity-asc'
                    ? 'Rarity (Low→High)'
                    : sortBy === 'power-desc'
                    ? 'Power (High→Low)'
                    : sortBy === 'power-asc'
                    ? 'Power (Low→High)'
                    : sortBy === 'acquired-desc'
                    ? 'Acquired (Newest)'
                    : sortBy === 'acquired-asc'
                    ? 'Acquired (Oldest)'
                    : sortBy === 'name'
                    ? 'Name (A→Z)'
                    : 'Copies Owned'}
                </span>
                <button
                  type="button"
                  onClick={() => setSortBy('number')}
                  className="hover:text-white"
                  title="Reset sort"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* POWER FILTER CHIP */}
            {powerFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-200 flex items-center space-x-1">
                <span>
                  Power:{' '}
                  {powerFilter === '12000+'
                    ? '12,000+ PWR'
                    : powerFilter === '8000-11000'
                    ? '8,000–11,000 PWR'
                    : powerFilter === '5000-7000'
                    ? '5,000–7,000 PWR'
                    : powerFilter === '1000-4000'
                    ? '1,000–4,000 PWR'
                    : powerFilter === 'has-power'
                    ? 'Has Power'
                    : 'No Power'}
                </span>
                <button
                  type="button"
                  onClick={() => setPowerFilter('all')}
                  className="hover:text-white"
                  title="Clear power filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* ACQUISITION FILTER CHIP */}
            {acquisitionFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 flex items-center space-x-1">
                <span>
                  Acquired:{' '}
                  {acquisitionFilter === '24h'
                    ? 'Past 24h'
                    : acquisitionFilter === '7d'
                    ? 'Past 7 Days'
                    : acquisitionFilter === '30d'
                    ? 'Past 30 Days'
                    : 'Unacquired Only'}
                </span>
                <button
                  type="button"
                  onClick={() => setAcquisitionFilter('all')}
                  className="hover:text-white"
                  title="Clear acquisition date filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* COLOR FILTER CHIP */}
            {selectedColor !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 flex items-center space-x-1">
                <span>Color: {selectedColor}</span>
                <button
                  type="button"
                  onClick={() => setSelectedColor('all')}
                  className="hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* TYPE FILTER CHIP */}
            {selectedType !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 flex items-center space-x-1">
                <span>Type: {selectedType}</span>
                <button
                  type="button"
                  onClick={() => setSelectedType('all')}
                  className="hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* LRIG TYPE CHIP */}
            {selectedLrigType !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 flex items-center space-x-1">
                <span>LRIG: {selectedLrigType}</span>
                <button
                  type="button"
                  onClick={() => setSelectedLrigType('all')}
                  className="hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* SIGNI CLASS CHIP */}
            {selectedClass !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 flex items-center space-x-1">
                <span>Class: {selectedClass}</span>
                <button
                  type="button"
                  onClick={() => setSelectedClass('all')}
                  className="hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* CLEAR ALL BUTTON */}
            <button
              type="button"
              onClick={resetFilters}
              className="px-2 py-0.5 rounded-full text-[10px] text-white/40 hover:text-rose-400 underline font-semibold transition-colors"
            >
              Reset All
            </button>
          </div>
        )}
      </div>

      {/* 5. VIEW CONTROLS & RESULT COUNT */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/60 px-1">
        <div className="flex items-center space-x-2">
          <span>
            Showing <strong className="text-white font-mono font-bold">{startCardIndex}–{endCardIndex}</strong> of{' '}
            <strong className="text-white font-mono font-bold">{totalCards}</strong> cards
            {pageSize !== 'all' && totalPages > 1 && (
              <span className="text-white/40 ml-1.5 hidden sm:inline">
                • Page <strong className="text-white font-mono">{validCurrentPage}</strong> of{' '}
                <strong className="text-white font-mono">{totalPages}</strong>
              </span>
            )}
          </span>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-[10px] text-fuchsia-300 hover:text-fuchsia-200 underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* SLOTS PER PAGE SELECTOR */}
          <div className="flex items-center bg-[#131318] border border-white/[0.08] rounded-lg p-0.5 text-xs">
            <span className="text-white/40 text-[10px] uppercase font-mono px-2 hidden sm:inline">Slots / Page:</span>
            {([
              { label: '50', value: 50 },
              { label: '60', value: 60 },
              { label: '100', value: 100 },
              { label: '200', value: 200 },
              { label: 'All', value: 'all' as const },
            ] as const).map(option => (
              <button
                key={option.label}
                type="button"
                onClick={() => handlePageSizeChange(option.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold transition-all ${
                  pageSize === option.value
                    ? 'bg-fuchsia-600 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
                title={option.value === 'all' ? 'Show all cards on one page' : `Show ${option.value} card slots per page`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* GRID / LIST VIEW TOGGLE */}
          <div className="flex items-center bg-[#131318] border border-white/[0.08] rounded-lg p-0.5">
            <button
              onClick={() => { setViewMode('grid'); playSound.click(); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-fuchsia-600 text-white shadow-sm font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Grid Binder View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              onClick={() => { setViewMode('list'); playSound.click(); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-fuchsia-600 text-white shadow-sm font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Table List View"
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6. CARD DISPLAY (GRID / LIST / EMPTY) */}
      {filteredCards.length === 0 ? (
        <div className="bg-[#131318] border border-white/[0.08] rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-white/40">
            <Filter className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">No Matching Cards</h3>
          <p className="text-xs text-white/50 max-w-sm mx-auto">
            Try adjusting your search query, booster set, or rarity filters.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white font-bold text-xs uppercase tracking-wider shadow-md"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div id="collection-card-display" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 justify-items-center">
          {paginatedCards.map((card, idx) => {
            const slotNumber = (validCurrentPage - 1) * (pageSize === 'all' ? 0 : pageSize) + idx + 1;
            const qty = collection[card.id] || 0;
            const isOwned = qty > 0;

            return (
              <div
                key={card.id}
                className="relative group flex flex-col items-center transition-transform hover:scale-105"
              >
                {/* SLOT NUMBER & RARITY TAG / ACTIVE SORT BADGE */}
                <div className="w-full flex items-center justify-between px-1 mb-1 text-[9px] font-mono text-white/40">
                  <span className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-[9px] font-bold text-white/70">
                    Slot #{slotNumber}
                  </span>
                  {(sortBy === 'power-desc' || sortBy === 'power-asc' || powerFilter !== 'all') && card.power !== undefined ? (
                    <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold flex items-center space-x-0.5">
                      <Zap className="w-2.5 h-2.5" />
                      <span>{card.power.toLocaleString()}</span>
                    </span>
                  ) : (sortBy === 'acquired-desc' || sortBy === 'acquired-asc' || acquisitionFilter !== 'all') ? (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold flex items-center space-x-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{isOwned ? formatAcquisitionDate(acquisitionDates[card.id]) : 'Unowned'}</span>
                    </span>
                  ) : (
                    <span className="truncate max-w-[70px] text-right font-medium text-white/50">
                      {card.rarity}
                    </span>
                  )}
                </div>

                <div className={`relative ${!isOwned ? 'opacity-35 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300' : ''}`}>
                  <HoloCard
                    card={card}
                    isFlipped={true}
                    showQuantity={qty}
                    onClick={() => {
                      playSound.click();
                      onOpenCardDetails(card);
                    }}
                    size="sm"
                  />

                  {!isOwned && (
                    <div className="absolute top-2 left-2 z-30 px-1.5 py-0.5 rounded bg-slate-950/80 backdrop-blur border border-white/20 text-[9px] font-bold text-white/60 flex items-center space-x-1">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Unowned</span>
                    </div>
                  )}
                </div>

                <div className="mt-1.5 text-center w-full max-w-[130px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-[10px] font-mono font-bold text-indigo-300 truncate">
                      {card.code}
                    </span>
                    {isOwned && (
                      <span className="text-[9px] font-mono font-bold text-emerald-400">
                        x{qty}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] text-white/60 block truncate">
                    {card.name}
                  </span>
                  {/* EXTRA CONTEXT WHEN SORTING BY POWER OR ACQUISITION */}
                  {(sortBy === 'power-desc' || sortBy === 'power-asc') && card.power !== undefined && (
                    <span className="text-[9px] font-mono font-bold text-rose-400 block truncate">
                      {card.power.toLocaleString()} PWR
                    </span>
                  )}
                  {(sortBy === 'acquired-desc' || sortBy === 'acquired-asc') && isOwned && (
                    <span className="text-[8px] font-mono text-cyan-300 block truncate">
                      {formatAcquisitionDate(acquisitionDates[card.id])}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE LIST VIEW WITH INTERACTIVE COLUMN SORTING */
        <div id="collection-card-display" className="bg-[#131318] border border-white/[0.08] rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-white/80">
              <thead className="bg-[#0D0D11] text-[10px] uppercase font-mono tracking-wider text-white/50 border-b border-white/[0.08]">
                <tr>
                  <th className="py-3 px-2.5 text-center">Slot</th>
                  <th
                    className="py-3 px-3 cursor-pointer hover:text-white transition-colors"
                    onClick={() => {
                      playSound.click();
                      setSortBy('number');
                    }}
                    title="Click to sort by Card Code"
                  >
                    <div className="flex items-center space-x-1">
                      <span>Card Code</span>
                      {sortBy === 'number' && <span className="text-fuchsia-400 font-bold">•</span>}
                    </div>
                  </th>
                  <th
                    className="py-3 px-3 cursor-pointer hover:text-white transition-colors"
                    onClick={() => {
                      playSound.click();
                      setSortBy('name');
                    }}
                    title="Click to sort by Name (A-Z)"
                  >
                    <div className="flex items-center space-x-1">
                      <span>Name & Japanese</span>
                      {sortBy === 'name' && <span className="text-fuchsia-400 font-bold">•</span>}
                    </div>
                  </th>
                  <th className="py-3 px-2">Type</th>
                  <th className="py-3 px-2">Color</th>
                  <th
                    className="py-3 px-2 cursor-pointer hover:text-white transition-colors"
                    onClick={() => {
                      playSound.click();
                      setSortBy(sortBy === 'rarity-desc' ? 'rarity-asc' : 'rarity-desc');
                    }}
                    title="Click to sort by Rarity"
                  >
                    <div className="flex items-center space-x-1">
                      <span>Rarity</span>
                      {sortBy === 'rarity-desc' && <ArrowDown className="w-3 h-3 text-amber-300" />}
                      {sortBy === 'rarity-asc' && <ArrowUp className="w-3 h-3 text-amber-300" />}
                    </div>
                  </th>
                  <th
                    className="py-3 px-2 cursor-pointer hover:text-white transition-colors"
                    onClick={() => {
                      playSound.click();
                      setSortBy(sortBy === 'power-desc' ? 'power-asc' : 'power-desc');
                    }}
                    title="Click to sort by Power"
                  >
                    <div className="flex items-center space-x-1">
                      <span>Lvl / Power</span>
                      {sortBy === 'power-desc' && <ArrowDown className="w-3 h-3 text-rose-300" />}
                      {sortBy === 'power-asc' && <ArrowUp className="w-3 h-3 text-rose-300" />}
                    </div>
                  </th>
                  <th
                    className="py-3 px-2.5 cursor-pointer hover:text-white transition-colors whitespace-nowrap"
                    onClick={() => {
                      playSound.click();
                      setSortBy(sortBy === 'acquired-desc' ? 'acquired-asc' : 'acquired-desc');
                    }}
                    title="Click to sort by Acquisition Date"
                  >
                    <div className="flex items-center space-x-1">
                      <span>Acquired</span>
                      {sortBy === 'acquired-desc' && <ArrowDown className="w-3 h-3 text-cyan-300" />}
                      {sortBy === 'acquired-asc' && <ArrowUp className="w-3 h-3 text-cyan-300" />}
                    </div>
                  </th>
                  <th className="py-3 px-3">Ability & Timing</th>
                  <th
                    className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors"
                    onClick={() => {
                      playSound.click();
                      setSortBy('qty-desc');
                    }}
                    title="Click to sort by Copies Owned"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Copies</span>
                      {sortBy === 'qty-desc' && <span className="text-emerald-400 font-bold">•</span>}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {paginatedCards.map((card, idx) => {
                  const slotNumber = (validCurrentPage - 1) * (pageSize === 'all' ? 0 : pageSize) + idx + 1;
                  const qty = collection[card.id] || 0;
                  const isOwned = qty > 0;
                  const acqDate = acquisitionDates[card.id];

                  return (
                    <tr
                      key={card.id}
                      onClick={() => {
                        playSound.click();
                        onOpenCardDetails(card);
                      }}
                      className={`hover:bg-white/5 cursor-pointer transition-colors ${
                        !isOwned ? 'opacity-50' : 'bg-fuchsia-950/5'
                      }`}
                    >
                      {/* SLOT # */}
                      <td className="py-2.5 px-2.5 text-center font-mono text-[10px] text-white/40 whitespace-nowrap">
                        <span className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded font-bold text-white/60">
                          #{slotNumber}
                        </span>
                      </td>

                      {/* CODE */}
                      <td className="py-2.5 px-3 font-mono font-bold text-fuchsia-400 whitespace-nowrap">
                        {card.code}
                      </td>

                      {/* NAME */}
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-white group-hover:text-fuchsia-300">
                          {card.name}
                        </div>
                        {card.japaneseName && (
                          <div className="text-[10px] text-white/40 font-mono">
                            {card.japaneseName}
                          </div>
                        )}
                      </td>

                      {/* TYPE */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold">
                          {card.type}
                        </span>
                      </td>

                      {/* COLOR */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            card.color === 'Red'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                              : card.color === 'Blue'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : card.color === 'Green'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : card.color === 'White'
                              ? 'bg-amber-100/20 text-amber-200 border border-amber-100/30'
                              : card.color === 'Black'
                              ? 'bg-purple-900/40 text-purple-300 border border-purple-700/30'
                              : 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                          }`}
                        >
                          {card.color}
                        </span>
                      </td>

                      {/* RARITY */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-extrabold ${
                            card.rarity === 'UR'
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-sm'
                              : card.rarity === 'SEC' || card.rarity === 'SCR'
                              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                              : card.rarity === 'SLR'
                              ? 'bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white shadow-sm'
                              : card.rarity === 'FAR'
                              ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-sm'
                              : card.rarity === 'P-ST'
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-sm'
                              : card.rarity === 'LRP'
                              ? 'bg-gradient-to-r from-indigo-500 to-cyan-400 text-white'
                              : card.rarity === 'LR'
                              ? 'bg-indigo-600 text-white'
                              : card.rarity === 'SR'
                              ? 'bg-amber-600/40 text-amber-300 border border-amber-500/40'
                              : card.rarity === 'R'
                              ? 'bg-blue-600/30 text-blue-300 border border-blue-500/30'
                              : 'bg-white/5 text-white/50'
                          }`}
                        >
                          {card.rarity}
                        </span>
                      </td>

                      {/* LEVEL / POWER */}
                      <td className="py-2.5 px-2 font-mono text-[11px] whitespace-nowrap">
                        {!['SPELL', 'ARTS', 'PIECE', 'COIN'].includes(card.type) && card.level !== undefined && (
                          <span className="text-white font-bold">Lv.{card.level}</span>
                        )}
                        {card.power !== undefined && (
                          <span className={`block text-[10px] font-mono ${
                            sortBy === 'power-desc' || sortBy === 'power-asc' || powerFilter !== 'all'
                              ? 'text-rose-300 font-bold'
                              : 'text-white/50'
                          }`}>
                            {card.power.toLocaleString()} PWR
                          </span>
                        )}
                        {card.signiClass && (
                          <span className="text-[9px] text-fuchsia-300/80 block">
                            [{card.signiClass}]
                          </span>
                        )}
                      </td>

                      {/* ACQUISITION DATE */}
                      <td className="py-2.5 px-2.5 font-mono text-[10px] whitespace-nowrap">
                        {isOwned ? (
                          <span className={`flex items-center space-x-1 ${
                            sortBy === 'acquired-desc' || sortBy === 'acquired-asc' || acquisitionFilter !== 'all'
                              ? 'text-cyan-300 font-bold'
                              : 'text-white/60'
                          }`}>
                            <Clock className="w-2.5 h-2.5 shrink-0 opacity-70" />
                            <span>{formatAcquisitionDate(acqDate)}</span>
                          </span>
                        ) : (
                          <span className="text-white/20">—</span>
                        )}
                      </td>

                      {/* ABILITY */}
                      <td className="py-2.5 px-3 max-w-xs sm:max-w-md">
                        <p className="text-[11px] text-white/80 line-clamp-2">
                          {card.ability}
                        </p>
                        {card.lifeBurst && (
                          <span className="text-[9px] font-bold text-amber-400 block mt-0.5 truncate">
                            {card.lifeBurst}
                          </span>
                        )}
                      </td>

                      {/* STATUS & QUANTITY */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5" onClick={e => e.stopPropagation()}>
                          {onUpdateQuantity && (
                            <div className="flex items-center space-x-1 bg-black/40 border border-white/10 rounded p-0.5 mr-1">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(card.id, Math.max(0, qty - 1))}
                                className="w-5 h-5 rounded bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center font-mono text-[10px]"
                                title="Decrease quantity"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(card.id, qty + 1)}
                                className="w-5 h-5 rounded bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center font-mono text-[10px]"
                                title="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                          )}
                          {isOwned ? (
                            <span className="px-2 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold font-mono text-[10px]">
                              x{qty} Owned
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-white/40 text-[10px]">
                              0 Owned
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. PAGINATION BAR (100 CARDS PER PAGE) */}
      {totalPages > 1 && (
        <div className="bg-[#131318] border border-white/[0.08] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="text-xs text-white/60 text-center sm:text-left">
            Showing slots <strong className="text-white font-mono font-bold">{startCardIndex}–{endCardIndex}</strong> of{' '}
            <strong className="text-white font-mono font-bold">{totalCards}</strong> cards{' '}
            <span className="text-white/40">
              (Page <span className="text-white font-mono font-bold">{validCurrentPage}</span> of{' '}
              <span className="text-white font-mono font-bold">{totalPages}</span>)
            </span>
          </div>

          <div className="flex items-center flex-wrap justify-center gap-1 sm:gap-1.5">
            {/* FIRST PAGE */}
            <button
              type="button"
              onClick={() => handlePageChange(1)}
              disabled={validCurrentPage === 1}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-white/[0.08] bg-[#0D0D11] hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center space-x-1 transition-colors"
              title="First Page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
              <span className="hidden md:inline">First</span>
            </button>

            {/* PREVIOUS PAGE */}
            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage - 1)}
              disabled={validCurrentPage === 1}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-white/[0.08] bg-[#0D0D11] hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center space-x-1 transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            {/* PAGE NUMBERS */}
            <div className="flex items-center space-x-1">
              {getPageNumbers().map((pageItem, pIdx) => {
                if (pageItem === '...') {
                  return (
                    <span key={`ellipsis-${pIdx}`} className="px-1.5 text-white/30 text-xs font-mono">
                      …
                    </span>
                  );
                }
                const pageNum = pageItem as number;
                const isActive = pageNum === validCurrentPage;
                return (
                  <button
                    key={`page-${pageNum}`}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    className={`min-w-[32px] h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-fuchsia-600 text-white shadow-md ring-1 ring-fuchsia-400'
                        : 'bg-[#0D0D11] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* NEXT PAGE */}
            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage + 1)}
              disabled={validCurrentPage === totalPages}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-white/[0.08] bg-[#0D0D11] hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center space-x-1 transition-colors"
              title="Next Page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* LAST PAGE */}
            <button
              type="button"
              onClick={() => handlePageChange(totalPages)}
              disabled={validCurrentPage === totalPages}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-white/[0.08] bg-[#0D0D11] hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center space-x-1 transition-colors"
              title="Last Page"
            >
              <span className="hidden md:inline">Last</span>
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* RESET CARD COLLECTION MODAL */}
      {isResetModalOpen && (
        <div
          id="reset-collection-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsResetModalOpen(false)}
        >
          <div
            id="reset-collection-modal"
            className="relative w-full max-w-md bg-[#13131A] border border-red-500/30 rounded-2xl shadow-2xl overflow-hidden text-white flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/60 via-red-900/30 to-black/60 border-b border-red-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Reset Card Collection</h3>
                  <p className="text-xs text-white/50">Clear cards from your binder</p>
                </div>
              </div>
              <button
                type="button"
                id="close-reset-modal-btn"
                onClick={() => {
                  playSound.click();
                  setIsResetModalOpen(false);
                }}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {totalCardsOwned === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-white/70">Your collection is already empty</p>
                  <p className="text-xs text-white/40 max-w-xs mx-auto">
                    You currently have 0 cards in your binder. Open booster packs in the simulator to add cards!
                  </p>
                </div>
              ) : (
                <>
                  {/* Warning Callout */}
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-red-200">
                      <p className="font-bold text-red-300">Are you sure you want to reset?</p>
                      <p className="mt-0.5 text-red-200/80 leading-relaxed">
                        This action will remove owned cards from your binder and cannot be undone.
                      </p>
                    </div>
                  </div>

                  {/* Current Collection Stats */}
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs">
                    <div>
                      <span className="text-white/40 text-[10px] uppercase font-bold block">Total Cards Owned</span>
                      <span className="font-mono font-bold text-white text-sm">{totalCardsOwned.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-white/40 text-[10px] uppercase font-bold block">Unique Binder Cards</span>
                      <span className="font-mono font-bold text-indigo-300 text-sm">{uniqueOwnedCount} / {totalUniqueInDb}</span>
                    </div>
                  </div>

                  {/* Reset Scope Selector */}
                  {selectedSetId !== 'all' && currentSet && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-white/60">Reset Scope</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          id="reset-scope-all-btn"
                          onClick={() => {
                            playSound.click();
                            setResetScope('all');
                          }}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                            resetScope === 'all'
                              ? 'bg-red-500/20 border-red-500/60 text-white font-bold ring-1 ring-red-500/40'
                              : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                          }`}
                        >
                          <div className="font-bold">All Sets</div>
                          <div className="text-[10px] text-white/50">{totalCardsOwned.toLocaleString()} cards in binder</div>
                        </button>

                        <button
                          type="button"
                          id="reset-scope-set-btn"
                          onClick={() => {
                            playSound.click();
                            setResetScope('set');
                          }}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                            resetScope === 'set'
                              ? 'bg-red-500/20 border-red-500/60 text-white font-bold ring-1 ring-red-500/40'
                              : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                          }`}
                        >
                          <div className="font-bold truncate">{currentSet.code} Only</div>
                          <div className="text-[10px] text-white/50">{setStatsMap[currentSet.id]?.owned || 0} unique in set</div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Reset Stats Option */}
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] cursor-pointer hover:bg-white/[0.04] transition-colors">
                    <input
                      type="checkbox"
                      id="reset-stats-checkbox"
                      checked={resetStatsToo}
                      onChange={e => setResetStatsToo(e.target.checked)}
                      className="mt-0.5 rounded border-white/20 bg-black/40 text-red-500 focus:ring-red-500 focus:ring-offset-0"
                    />
                    <div className="text-xs">
                      <span className="font-semibold text-white">Also reset pack opening statistics</span>
                      <p className="text-[11px] text-white/40 mt-0.5">
                        Resets total packs opened, money spent, and secret rare drop rates to zero.
                      </p>
                    </div>
                  </label>
                </>
              )}
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-[#0F0F14] border-t border-white/[0.06] flex items-center justify-end gap-2.5">
              <button
                type="button"
                id="cancel-reset-modal-btn"
                onClick={() => {
                  playSound.click();
                  setIsResetModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white text-xs font-semibold transition-colors"
              >
                {totalCardsOwned === 0 ? 'Close' : 'Cancel'}
              </button>

              {totalCardsOwned > 0 && (
                <button
                  type="button"
                  id="confirm-reset-collection-btn"
                  onClick={() => {
                    playSound.click();
                    if (onResetCollection) {
                      onResetCollection({
                        resetStats: resetStatsToo,
                        setId: resetScope === 'set' && selectedSetId !== 'all' ? selectedSetId : undefined
                      });
                    }
                    setIsResetModalOpen(false);
                    const msg = resetScope === 'set' && selectedSetId !== 'all' && currentSet
                      ? `Cards for set ${currentSet.code} have been reset.`
                      : 'Entire card collection has been reset to 0.';
                    setResetNotification(msg);
                    setTimeout(() => setResetNotification(null), 5000);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-red-950/50 transition-all active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {resetScope === 'set' && selectedSetId !== 'all' && currentSet
                      ? `Reset ${currentSet.code} Cards`
                      : 'Confirm Reset Collection'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BOOSTER PACK ARTWORK & OFFICIAL SPECIFICATIONS MODAL */}
      {inspectedPack && (
        <div
          id="pack-art-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => {
            playSound.click();
            setInspectedPack(null);
          }}
        >
          <div
            id="pack-art-modal-container"
            className="relative w-full max-w-2xl bg-[#131318] border border-white/20 rounded-2xl shadow-2xl p-5 sm:p-6 text-white space-y-5 overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              id="close-pack-art-modal-btn"
              onClick={() => {
                playSound.click();
                setInspectedPack(null);
              }}
              aria-label="Close pack details"
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* LARGE BOOSTER PACK WRAPPER ART */}
              <div className="shrink-0 flex flex-col items-center">
                <div className="relative w-44 sm:w-52 aspect-[505/1007] rounded-xl overflow-hidden border-2 border-white/25 shadow-2xl bg-black group">
                  <img
                    src={inspectedPack.coverImage}
                    alt={inspectedPack.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(inspectedPack);
                    }}
                    className="w-full h-full object-cover"
                  />
                  {/* Holographic Prismatic Sheen On Foil */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />
                  {/* Foil Crimps */}
                  <div className="h-2 w-full absolute top-0 inset-x-0 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
                  <div className="h-2 w-full absolute bottom-0 inset-x-0 bg-gradient-to-t from-white/40 to-transparent pointer-events-none" />
                </div>
                <span className="text-[10px] font-mono text-white/40 mt-2 uppercase tracking-wider">
                  Booster Pack Packaging
                </span>
              </div>

              {/* PACK METADATA & SPECS */}
              <div className="flex-1 space-y-3.5 min-w-0">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-500/40 text-xs font-mono font-bold text-fuchsia-300">
                      {inspectedPack.code}
                    </span>
                    {inspectedPack.era && (
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/30 text-[10px] font-mono font-semibold text-indigo-300">
                        {inspectedPack.era}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold uppercase tracking-wide text-white">
                    {inspectedPack.name}
                  </h3>
                  <p className="text-xs text-white/60">
                    {inspectedPack.subName}
                  </p>
                </div>

                <p className="text-xs text-white/80 leading-relaxed font-sans bg-[#0D0D11] p-3 rounded-xl border border-white/[0.08]">
                  {inspectedPack.description}
                </p>

                {/* SPECIFICATIONS GRID */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-white/40 text-[10px] uppercase block">Release Date</span>
                    <strong className="text-white">{inspectedPack.releaseDate}</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-white/40 text-[10px] uppercase block">Cards Per Pack</span>
                    <strong className="text-white">{inspectedPack.cardsPerPack} Cards</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-white/40 text-[10px] uppercase block">Packs Per Box</span>
                    <strong className="text-white">{inspectedPack.packsPerBox} Packs ({inspectedPack.cardsPerPack * inspectedPack.packsPerBox} cards)</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-white/40 text-[10px] uppercase block">Set Size</span>
                    <strong className="text-white">{inspectedPack.cards.length} Cards</strong>
                  </div>
                </div>

                {inspectedPack.featuredLRIGs && inspectedPack.featuredLRIGs.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-white/40 block">Featured LRIGs</span>
                    <div className="flex flex-wrap gap-1">
                      {inspectedPack.featuredLRIGs.map((lrig) => (
                        <span
                          key={lrig}
                          className="px-2 py-0.5 rounded-md bg-fuchsia-950/40 border border-fuchsia-500/30 text-[10px] font-medium text-fuchsia-200"
                        >
                          {lrig}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* COLLECTION COMPLETION STATS */}
                {(() => {
                  const stats = setStatsMap[inspectedPack.id];
                  if (!stats) return null;
                  return (
                    <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-950/40 to-fuchsia-950/40 border border-fuchsia-500/20 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-white/70">Collection Completion:</span>
                        <span className="font-bold text-white">
                          {stats.owned} / {stats.total} unique ({stats.percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full"
                          style={{ width: `${stats.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* MODAL ACTION BUTTONS */}
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      playSound.click();
                      setInspectedPack(null);
                      setSelectedSetId(inspectedPack.id);
                      onNavigateToSimulator?.();
                    }}
                    className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-fuchsia-600/30 flex items-center justify-center space-x-1.5 transition-all"
                  >
                    <Package className="w-4 h-4" />
                    <span>Open in Simulator</span>
                  </button>

                  <button
                    onClick={() => {
                      playSound.click();
                      setSelectedSetId(inspectedPack.id);
                      setInspectedPack(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
                  >
                    Filter Collection To Set
                  </button>

                  {inspectedPack.wikiUrl && (
                    <a
                      href={inspectedPack.wikiUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-200 transition-colors flex items-center space-x-1"
                    >
                      <span>Wiki</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
