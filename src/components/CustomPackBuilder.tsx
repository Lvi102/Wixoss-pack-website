import React, { useState, useMemo, useRef } from 'react';
import { WixossCard, CustomPackConfig, CardType, CardRarity } from '../types/wixoss';
import {
  getAllAvailableCards,
  getAllArtistsWithCounts,
  filterCardsForCustomPack,
  openCustomPack,
  openBatchCustomPacks,
  DEFAULT_CUSTOM_PACK_PRESETS,
  getSavedCustomPresets,
  saveCustomPreset,
  deleteCustomPreset,
  encodePackToCode,
  decodeCodeToPack,
  ArtistInfo
} from '../utils/customPackEngine';
import { WIXOSS_BOOSTER_SETS, getWikiCardImageUrl, getCardArtPlaceholder } from '../data/wixossSets';
import { HoloCard } from './HoloCard';
import { playSound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Package,
  Layers,
  Palette,
  Check,
  RotateCcw,
  Sliders,
  Plus,
  Minus,
  Search,
  Eye,
  BookmarkPlus,
  Flame,
  Award,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Crown,
  BookOpen,
  Code,
  Copy,
  Upload,
  Download,
  Terminal,
  CheckCircle2,
  Filter,
  Wand2,
  RefreshCw,
  Shuffle,
  MousePointerClick,
  Star,
  Zap,
  History,
  Box,
  Play,
  Database
} from 'lucide-react';

const CARD_TYPES: { id: CardType; label: string; desc: string }[] = [
  { id: 'LRIG', label: 'LRIG', desc: 'Avatar Master' },
  { id: 'SIGNI', label: 'SIGNI', desc: 'Spirit Warriors' },
  { id: 'SPELL', label: 'SPELL', desc: 'Magic Arts' },
  { id: 'ARTS', label: 'ARTS', desc: 'Tactical Arts' },
  { id: 'PIECE', label: 'PIECE', desc: 'Team Synergy' },
  { id: 'TOKEN', label: 'TOKEN', desc: 'Tokens & Crafts' },
  { id: 'COIN', label: 'COIN', desc: 'Coin Bet' }
];

const CARD_RARITIES: { id: CardRarity; label: string; tier: 'ultra' | 'high' | 'mid' | 'base' }[] = [
  { id: 'UR', label: 'UR (Ultra Rare Gold)', tier: 'ultra' },
  { id: 'UAR', label: 'UAR (Ultra Art)', tier: 'ultra' },
  { id: 'SEC', label: 'SEC (Secret)', tier: 'ultra' },
  { id: 'SCR', label: 'SCR (Secret Rare)', tier: 'ultra' },
  { id: 'DiR', label: 'DiR (Diva Rare)', tier: 'ultra' },
  { id: '???', label: '??? (Phantom Secret)', tier: 'ultra' },
  { id: 'FAR', label: 'FAR (Full Art Rare)', tier: 'high' },
  { id: 'SLR', label: 'SLR (Super LRIG)', tier: 'high' },
  { id: 'SSR', label: 'SSR (Special Super)', tier: 'high' },
  { id: 'LR', label: 'LR (LRIG Rare)', tier: 'high' },
  { id: 'LRP', label: 'LRP (LR Parallel)', tier: 'high' },
  { id: 'LRe', label: 'LRe (LR Encore)', tier: 'high' },
  { id: 'SR', label: 'SR (Super Rare)', tier: 'mid' },
  { id: 'SRP', label: 'SRP (SR Parallel)', tier: 'mid' },
  { id: 'PI', label: 'PI (Piece Rare)', tier: 'mid' },
  { id: 'P-ST', label: 'P-ST (Parallel ST)', tier: 'mid' },
  { id: 'LC', label: 'LC (LRIG Common)', tier: 'base' },
  { id: 'R', label: 'R (Rare)', tier: 'base' },
  { id: 'C', label: 'C (Common)', tier: 'base' },
  { id: 'TK', label: 'TK (Token/Craft)', tier: 'base' }
];

const QUICK_COUNT_PRESETS: { count: number; label: string; presetId?: string }[] = [
  { count: 50, label: '50 Pool (Deck)', presetId: 'preset-handpicked-divas' },
  { count: 100, label: '100 Pool (Mini Booster)', presetId: 'preset-5-card-small' },
  { count: 200, label: '200 Pool (Vintage/New)', presetId: 'preset-8-card-normal' },
  { count: 300, label: '300 Pool (Cube / Max)', presetId: 'preset-20-card-cube' },
  { count: 8, label: '8 Pool' },
  { count: 20, label: '20 Pool' },
  { count: 30, label: '30 Pool' },
  { count: 40, label: '40 Pool' },
];

export const getRarityBadgeStyle = (rarity: string): string => {
  switch (rarity) {
    case 'UR':
      return 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 text-black font-black border border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.6)]';
    case 'UAR':
      return 'bg-gradient-to-r from-yellow-300 via-amber-400 to-rose-400 text-black font-black border border-yellow-200 shadow-[0_0_8px_rgba(251,191,36,0.5)]';
    case 'SEC':
      return 'bg-gradient-to-r from-fuchsia-400 via-pink-300 to-indigo-300 text-black font-black border border-pink-300 shadow-[0_0_10px_rgba(236,72,153,0.5)]';
    case 'SCR':
      return 'bg-gradient-to-r from-purple-500 via-pink-400 to-rose-400 text-white font-bold border border-pink-400 shadow-md';
    case 'DiR':
      return 'bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 text-white font-bold border border-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.5)]';
    case '???':
      return 'bg-gradient-to-r from-purple-900 via-fuchsia-600 to-indigo-900 text-yellow-300 font-black border border-yellow-400/80 shadow-[0_0_12px_rgba(168,85,247,0.6)] animate-pulse';
    case 'FAR':
      return 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-black font-black border border-emerald-300 shadow-sm';
    case 'SLR':
      return 'bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-black font-bold border border-cyan-300 shadow-sm';
    case 'LR':
    case 'LRP':
    case 'LRe':
      return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold border border-blue-400';
    case 'SR':
    case 'SRP':
    case 'SSR':
      return 'bg-gradient-to-r from-purple-600 to-violet-700 text-white font-bold border border-purple-400';
    case 'PI':
      return 'bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold border border-pink-400';
    case 'R':
      return 'bg-slate-700 text-slate-200 font-bold border border-slate-500';
    case 'LC':
      return 'bg-teal-900 text-teal-200 font-bold border border-teal-700';
    case 'C':
    case 'TK':
    default:
      return 'bg-zinc-800 text-zinc-300 font-medium border border-zinc-700';
  }
};

interface CustomPackBuilderProps {
  onCardsOpened: (cards: WixossCard[], cost: number) => void;
  onOpenCardDetails: (card: WixossCard) => void;
  onNavigateToCollection?: () => void;
}

export const CustomPackBuilder: React.FC<CustomPackBuilderProps> = ({
  onCardsOpened,
  onOpenCardDetails,
  onNavigateToCollection
}) => {
  // All cards and artists database
  const allCards = useMemo(() => getAllAvailableCards(), []);
  const allArtists = useMemo(() => getAllArtistsWithCounts(), []);

  // Presets state
  const [presets, setPresets] = useState<CustomPackConfig[]>(() => getSavedCustomPresets());
  // Pack Code Share & Import modal state
  const [isPackCodeModalOpen, setIsPackCodeModalOpen] = useState<boolean>(false);
  const [packCodeMode, setPackCodeMode] = useState<'export' | 'import'>('export');
  const [inputPackCode, setInputPackCode] = useState<string>('');
  const [generatedPackCode, setGeneratedPackCode] = useState<string>('');
  const [hasCopiedCode, setHasCopiedCode] = useState<boolean>(false);
  const [packCodeError, setPackCodeError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('preset-handpicked-divas');

  // Custom pack configuration form state
  const [packName, setPackName] = useState<string>('Hand-Picked Secret Showcase');
  const [cardsPerPack, setCardsPerPack] = useState<number>(50); // Card pool size (total number in card pool)
  const [cardsToOpen, setCardsToOpen] = useState<number>(8); // Cards drawn when opening a booster pack (official standard: 8 cards)
  const [allowedTypes, setAllowedTypes] = useState<CardType[]>([]);
  const [allowedRarities, setAllowedRarities] = useState<CardRarity[]>([]);
  const [allowedArtists, setAllowedArtists] = useState<string[]>([]);
  const [sourceSetId, setSourceSetId] = useState<string>('all');
  const [colorFilter, setColorFilter] = useState<string>('all');
  const [guaranteeHighRarity, setGuaranteeHighRarity] = useState<boolean>(true);
  const [themeColor, setThemeColor] = useState<string>('from-amber-500 via-rose-500 to-indigo-600');

  // Hand-picked chosen cards state
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>(() => {
    const initialPreset = presets.find(p => p.id === 'preset-handpicked-divas') || presets[0];
    return initialPreset?.selectedCardIds || [];
  });

  // Card rarity overrides & slot rarities
  const [cardRarityOverrides, setCardRarityOverrides] = useState<Record<string, CardRarity>>(() => {
    const initialPreset = presets.find(p => p.id === 'preset-handpicked-divas') || presets[0];
    return initialPreset?.cardRarityOverrides || {
      'slot_0': 'SLR',
      'slot_1': 'UR',
      'slot_2': 'SEC',
      'slot_3': 'DiR',
      'slot_4': 'FAR'
    };
  });
  const [slotRarities, setSlotRarities] = useState<Record<number, CardRarity | 'ANY'>>(() => {
    const initialPreset = presets.find(p => p.id === 'preset-handpicked-divas') || presets[0];
    return initialPreset?.slotRarities || {};
  });
  const [poolLimit, setPoolLimit] = useState<number | undefined>(undefined);

  // Track which slot card currently has its rarity dropdown menu open
  const [openRaritySlot, setOpenRaritySlot] = useState<number | null>(null);

  // Picker modal card rarity overrides
  const [pickerCardRarities, setPickerCardRarities] = useState<Record<string, CardRarity>>({});

  // Card Picker Modal state
  const [isCardPickerOpen, setIsCardPickerOpen] = useState<boolean>(false);
  const [targetSlotIndex, setTargetSlotIndex] = useState<number | null>(null);
  const [pickerSearchQuery, setPickerSearchQuery] = useState<string>('');
  const [pickerSetId, setPickerSetId] = useState<string>('all');
  const [pickerType, setPickerType] = useState<string>('all');
  const [pickerRarity, setPickerRarity] = useState<string>('all');
  const [pickerColor, setPickerColor] = useState<string>('all');
  const [pickerArtist, setPickerArtist] = useState<string>('');
  const [pickerHitsOnly, setPickerHitsOnly] = useState<boolean>(false);
  const [pickerPageSize, setPickerPageSize] = useState<number>(40);

  // Search filter for artists
  const [artistSearchQuery, setArtistSearchQuery] = useState<string>('');
  const [isPreviewPoolOpen, setIsPreviewPoolOpen] = useState<boolean>(false);
  const [isSlotsExpanded, setIsSlotsExpanded] = useState<boolean>(true);

  // Active Pack Opening State
  const [isOpening, setIsOpening] = useState<boolean>(false);
  const [packPhase, setPackPhase] = useState<'config' | 'sealed' | 'revealing' | 'batch_summary'>('config');
  const [openedCards, setOpenedCards] = useState<WixossCard[]>([]);
  const [cardFlips, setCardFlips] = useState<boolean[]>([]);
  const [batchResults, setBatchResults] = useState<{ packs: WixossCard[][]; allCards: WixossCard[]; topHits: WixossCard[] } | null>(null);
  const [hasAddedToCollection, setHasAddedToCollection] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Slot pagination and filter states for packs up to 300 cards
  const [slotsPage, setSlotsPage] = useState<number>(1);
  const [slotsPerPage, setSlotsPerPage] = useState<number>(25);
  const [slotFilterMode, setSlotFilterMode] = useState<'all' | 'filled' | 'empty'>('all');
  const [jumpToSlotInput, setJumpToSlotInput] = useState<string>('');
  const [continuousPickMode, setContinuousPickMode] = useState<boolean>(true);

  // Reveal pagination and view mode for large packs
  const [revealPage, setRevealPage] = useState<number>(1);
  const [revealCardsPerPage, setRevealCardsPerPage] = useState<number>(25);
  const [revealViewMode, setRevealViewMode] = useState<'stage' | 'grid'>('stage');

  const wrapperRef = useRef<HTMLDivElement>(null);

  // Map of all cards by ID
  const cardMap = useMemo(() => {
    const map = new Map<string, WixossCard>();
    allCards.forEach(c => map.set(c.id, c));
    return map;
  }, [allCards]);

  // Resolved hand-picked card objects with custom card rarities applied
  const chosenCards = useMemo(() => {
    return selectedCardIds.map((id, slotIdx) => {
      const card = cardMap.get(id);
      if (!card) return null;
      const customRarity =
        cardRarityOverrides[`slot_${slotIdx}`] ||
        cardRarityOverrides[id] ||
        (slotRarities[slotIdx] && slotRarities[slotIdx] !== 'ANY' ? slotRarities[slotIdx] : undefined);
      if (customRarity && customRarity !== 'ANY') {
        return { ...card, rarity: customRarity as CardRarity };
      }
      return card;
    }).filter(Boolean) as WixossCard[];
  }, [selectedCardIds, cardMap, cardRarityOverrides, slotRarities]);

  // Current pack configuration object
  const currentConfig: CustomPackConfig = useMemo(() => {
    return {
      id: activePresetId || 'custom-pack',
      name: packName || 'Custom Booster Pack',
      cardsPerPack, // Total cards in card pool
      cardPoolSize: cardsPerPack,
      cardsToOpen, // Cards drawn when opening a pack
      poolLimit,
      allowedTypes,
      allowedRarities,
      allowedArtists,
      sourceSetId,
      colorFilter,
      guaranteeHighRarity,
      themeColor,
      selectedCardIds,
      cardRarityOverrides,
      slotRarities,
      packMode: selectedCardIds.length >= cardsPerPack ? 'exact' : selectedCardIds.length > 0 ? 'hybrid' : 'filter'
    };
  }, [
    activePresetId,
    packName,
    cardsPerPack,
    cardsToOpen,
    poolLimit,
    allowedTypes,
    allowedRarities,
    allowedArtists,
    sourceSetId,
    colorFilter,
    guaranteeHighRarity,
    themeColor,
    selectedCardIds,
    cardRarityOverrides,
    slotRarities
  ]);

  // Matching card pool in real-time
  const matchingCards = useMemo(() => {
    let pool = filterCardsForCustomPack(currentConfig, allCards);
    if (poolLimit && poolLimit > 0 && pool.length > poolLimit) {
      pool = pool.slice(0, poolLimit);
    }
    return pool;
  }, [currentConfig, allCards, poolLimit]);

  // Filtered cards for the Card Picker modal
  const pickerFilteredCards = useMemo(() => {
    const q = pickerSearchQuery.toLowerCase().trim();
    return allCards.filter(c => {
      if (q) {
        const matchName = c.name.toLowerCase().includes(q);
        const matchJp = c.japaneseName?.toLowerCase().includes(q);
        const matchCode = c.code.toLowerCase().includes(q);
        const matchId = c.id.toLowerCase().includes(q);
        const matchType = c.type.toLowerCase().includes(q);
        const matchArtist = c.artCredit?.toLowerCase().includes(q);
        if (!matchName && !matchJp && !matchCode && !matchId && !matchType && !matchArtist) {
          return false;
        }
      }
      if (pickerSetId !== 'all') {
        const foundSet = WIXOSS_BOOSTER_SETS.find(s => s.id === pickerSetId);
        if (foundSet && !foundSet.cards.some(sc => sc.id === c.id)) {
          return false;
        }
      }
      if (pickerType !== 'all' && c.type !== pickerType) {
        return false;
      }
      if (pickerRarity !== 'all' && c.rarity !== pickerRarity) {
        return false;
      }
      if (pickerColor !== 'all' && c.color !== pickerColor) {
        return false;
      }
      if (pickerArtist && (!c.artCredit || !c.artCredit.toLowerCase().includes(pickerArtist.toLowerCase()))) {
        return false;
      }
      if (pickerHitsOnly) {
        const isHit = ['UR', 'UAR', 'SEC', 'SCR', 'DiR', 'FAR', 'SLR', 'LR', 'LRP', 'LRe', 'SR', 'SRP'].includes(c.rarity);
        if (!isHit) return false;
      }
      return true;
    });
  }, [allCards, pickerSearchQuery, pickerSetId, pickerType, pickerRarity, pickerColor, pickerArtist, pickerHitsOnly]);

  const pickerVisibleCards = useMemo(() => {
    return pickerFilteredCards.slice(0, pickerPageSize);
  }, [pickerFilteredCards, pickerPageSize]);

  // Filtered and paginated slot indices for packs up to 300 cards
  const filteredSlotIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < cardsPerPack; i++) {
      const isFilled = !!selectedCardIds[i];
      if (slotFilterMode === 'all') {
        indices.push(i);
      } else if (slotFilterMode === 'filled' && isFilled) {
        indices.push(i);
      } else if (slotFilterMode === 'empty' && !isFilled) {
        indices.push(i);
      }
    }
    return indices;
  }, [cardsPerPack, selectedCardIds, slotFilterMode]);

  const effectiveSlotsPerPage = slotsPerPage === -1 ? filteredSlotIndices.length : slotsPerPage;
  const totalSlotPages = Math.max(1, Math.ceil(filteredSlotIndices.length / Math.max(1, effectiveSlotsPerPage)));
  const currentSlotPageSafe = Math.min(slotsPage, totalSlotPages);

  const visibleSlotIndices = useMemo(() => {
    if (cardsPerPack <= 25 && slotFilterMode === 'all') {
      return filteredSlotIndices;
    }
    if (slotsPerPage === -1) {
      return filteredSlotIndices;
    }
    const start = (currentSlotPageSafe - 1) * slotsPerPage;
    return filteredSlotIndices.slice(start, start + slotsPerPage);
  }, [filteredSlotIndices, currentSlotPageSafe, slotsPerPage, cardsPerPack, slotFilterMode]);

  // Load a preset
  const handleSelectPreset = (preset: CustomPackConfig) => {
    setActivePresetId(preset.id);
    setPackName(preset.name);
    const pool = preset.cardPoolSize || preset.poolLimit || preset.cardsPerPack || 50;
    setCardsPerPack(pool);
    setCardsToOpen(preset.cardsToOpen || Math.min(8, pool));
    setPoolLimit(preset.poolLimit);
    setAllowedTypes(preset.allowedTypes || []);
    setAllowedRarities(preset.allowedRarities || []);
    setAllowedArtists(preset.allowedArtists || []);
    setSourceSetId(preset.sourceSetId || 'all');
    setColorFilter(preset.colorFilter || 'all');
    setGuaranteeHighRarity(!!preset.guaranteeHighRarity);
    if (preset.themeColor) setThemeColor(preset.themeColor);
    setSelectedCardIds(preset.selectedCardIds || []);
    setCardRarityOverrides(preset.cardRarityOverrides || {});
    setSlotRarities(preset.slotRarities || {});
    setOpenRaritySlot(null);
    setSlotsPage(1);
    setPackPhase('config');
    setHasAddedToCollection(false);
  };

  // Open preset directly in one click
  const handleOpenPresetDirectly = (preset: CustomPackConfig) => {
    setActivePresetId(preset.id);
    setPackName(preset.name);
    const pool = preset.cardPoolSize || preset.poolLimit || preset.cardsPerPack || 50;
    setCardsPerPack(pool);
    setCardsToOpen(preset.cardsToOpen || Math.min(8, pool));
    setPoolLimit(preset.poolLimit);
    setAllowedTypes(preset.allowedTypes || []);
    setAllowedRarities(preset.allowedRarities || []);
    setAllowedArtists(preset.allowedArtists || []);
    setSourceSetId(preset.sourceSetId || 'all');
    setColorFilter(preset.colorFilter || 'all');
    setGuaranteeHighRarity(!!preset.guaranteeHighRarity);
    if (preset.themeColor) setThemeColor(preset.themeColor);
    setSelectedCardIds(preset.selectedCardIds || []);
    setCardRarityOverrides(preset.cardRarityOverrides || {});
    setSlotRarities(preset.slotRarities || {});
    setOpenRaritySlot(null);
    setSlotsPage(1);
    setRevealPage(1);

    playSound.packTear();
    setIsOpening(true);
    setPackPhase('sealed');
    setHasAddedToCollection(false);

    setTimeout(() => {
      const cards = openCustomPack(preset, allCards);
      setOpenedCards(cards);
      setCardFlips(Array(cards.length).fill(false));
      setIsOpening(false);
      setPackPhase('revealing');

      // Auto-add to collection so progress is saved
      onCardsOpened(cards, 0);
      setHasAddedToCollection(true);

      // Check for ultra rare climax
      const hasUltra = cards.some(c => ['UR', 'UAR', 'SEC', 'SCR', 'DiR', '???', 'FAR'].includes(c.rarity));
      if (hasUltra) {
        setTimeout(() => {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 }
          });
        }, 500);
      }
    }, 600);
  };

  // Set rarity for a specific slot/card
  const handleSetCardRarity = (slotIndex: number, cardId: string, rarity: CardRarity | null) => {
    playSound.cardFlip();
    if (rarity && ['UR', 'SEC', 'DiR', '???', 'FAR'].includes(rarity)) {
      playSound.rareChime();
    }
    setCardRarityOverrides(prev => {
      const next = { ...prev };
      if (rarity === null) {
        delete next[`slot_${slotIndex}`];
        delete next[cardId];
      } else {
        next[`slot_${slotIndex}`] = rarity;
      }
      return next;
    });
    if (rarity) {
      showToast(`Set Slot ${slotIndex + 1} rarity to ${rarity}!`);
    } else {
      showToast(`Reset Slot ${slotIndex + 1} to original rarity`);
    }
  };

  // Set slot guaranteed rarity
  const handleSetSlotRarity = (slotIndex: number, rarity: CardRarity | 'ANY') => {
    playSound.cardFlip();
    if (rarity !== 'ANY' && ['UR', 'SEC', 'DiR', '???'].includes(rarity)) {
      playSound.rareChime();
    }
    setSlotRarities(prev => ({
      ...prev,
      [slotIndex]: rarity
    }));
    if (rarity !== 'ANY') {
      showToast(`Slot ${slotIndex + 1} will pull ${rarity} card!`);
    } else {
      showToast(`Slot ${slotIndex + 1} set to any random rarity`);
    }
  };

  // Add / Assign card to slot with optional chosen rarity
  const handleAssignCardToSlot = (
    card: WixossCard,
    slotIndex: number | null,
    customRarity?: CardRarity,
    forceClose: boolean = false
  ) => {
    playSound.cardFlip();
    let assignedIndex = 0;
    setSelectedCardIds(prev => {
      const next = [...prev];
      if (slotIndex !== null) {
        assignedIndex = slotIndex;
        if (slotIndex < next.length) {
          next[slotIndex] = card.id;
        } else {
          while (next.length < slotIndex) {
            next.push(card.id);
          }
          next[slotIndex] = card.id;
        }
        return next.slice(0, cardsPerPack);
      } else {
        if (next.length < cardsPerPack) {
          assignedIndex = next.length;
          return [...next, card.id];
        } else {
          assignedIndex = cardsPerPack - 1;
          return [...next.slice(0, cardsPerPack - 1), card.id];
        }
      }
    });

    const chosenRarity = customRarity || pickerCardRarities[card.id];
    if (chosenRarity && chosenRarity !== card.rarity) {
      setCardRarityOverrides(prev => ({
        ...prev,
        [`slot_${assignedIndex}`]: chosenRarity
      }));
      showToast(`Added ${card.name} as ${chosenRarity} to slot ${assignedIndex + 1}!`);
    } else {
      showToast(`Added ${card.name} (${card.rarity}) to slot ${assignedIndex + 1}!`);
    }

    if (continuousPickMode && !forceClose) {
      // Advance to next slot for continuous rapid picking
      if (slotIndex !== null && slotIndex + 1 < cardsPerPack) {
        setTargetSlotIndex(slotIndex + 1);
      } else if (slotIndex !== null && slotIndex + 1 >= cardsPerPack) {
        setTargetSlotIndex(null);
      }
    } else {
      setIsCardPickerOpen(false);
      setTargetSlotIndex(null);
    }
  };

  // Start picking from Slot 50: Ensure capacity is at least 50 cards, jump pagination to slot 50, and open card picker directly at slot 50
  const handleOpenSlot50Start = () => {
    if (cardsPerPack < 50) {
      setCardsPerPack(50);
    }
    const targetIdx = 49; // Slot 50 (0-indexed)
    setTargetSlotIndex(targetIdx);

    // Compute appropriate page for slot 50
    const perPage = effectiveSlotsPerPage > 0 ? effectiveSlotsPerPage : 50;
    const pageForSlot50 = Math.floor(targetIdx / perPage) + 1;
    setSlotsPage(pageForSlot50);
    setSlotFilterMode('all');

    setIsCardPickerOpen(true);
    playSound.cardFlip();
    showToast('Choose Cards in Pack: Started card picker from Slot 50');
  };

  // Batch add filtered cards from picker modal to pack
  const handleAddAllFilteredToPack = (cardsToAdd: WixossCard[]) => {
    const availableSlots = cardsPerPack - selectedCardIds.length;
    if (availableSlots <= 0) {
      showToast(`Pack is at full capacity (${cardsPerPack}/${cardsPerPack}). Increase pack cards to add more.`);
      return;
    }

    const cardsToInsert = cardsToAdd.slice(0, availableSlots);
    const addedIds = cardsToInsert.map(c => c.id);

    // Apply any chosen picker rarities
    const newOverrides: Record<string, CardRarity> = {};
    cardsToInsert.forEach((c, idx) => {
      const targetSlot = selectedCardIds.length + idx;
      const customRarity = pickerCardRarities[c.id];
      if (customRarity && customRarity !== c.rarity) {
        newOverrides[`slot_${targetSlot}`] = customRarity;
      }
    });

    setSelectedCardIds(prev => [...prev, ...addedIds].slice(0, cardsPerPack));
    if (Object.keys(newOverrides).length > 0) {
      setCardRarityOverrides(prev => ({ ...prev, ...newOverrides }));
    }

    playSound.rareChime();
    showToast(`Added ${cardsToInsert.length} card(s) to pack! (${selectedCardIds.length + cardsToInsert.length}/${cardsPerPack})`);
  };

  // Remove card from slot
  const handleRemoveCardFromSlot = (index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedCardIds(prev => prev.filter((_, i) => i !== index));
    setCardRarityOverrides(prev => {
      const next = { ...prev };
      delete next[`slot_${index}`];
      return next;
    });
    setOpenRaritySlot(null);
    showToast('Removed card from slot');
  };

  // Clear all hand-picked cards
  const handleClearAllSelectedCards = () => {
    setSelectedCardIds([]);
    setCardRarityOverrides({});
    setSlotRarities({});
    setOpenRaritySlot(null);
    showToast('Cleared all hand-picked cards and slot rarities');
  };

  // Auto-fill slots up to 300 cards
  const handleAutoFillSlots = (strategy: 'top_hits' | 'random_pool', targetCount?: number) => {
    const fillUpTo = targetCount || cardsPerPack;
    const slotsNeeded = fillUpTo - selectedCardIds.length;
    if (slotsNeeded <= 0) {
      showToast(`All ${fillUpTo} pack slots are already filled!`);
      return;
    }

    let candidatePool: WixossCard[] = [];
    if (strategy === 'top_hits') {
      candidatePool = allCards.filter(c => ['UR', 'UAR', 'SEC', 'SCR', 'DiR', 'FAR', 'SLR', 'LR', 'SR'].includes(c.rarity));
    } else {
      candidatePool = matchingCards.length > 0 ? matchingCards : allCards;
    }

    if (candidatePool.length === 0) candidatePool = allCards;

    // Shuffle and pick, repeating pool if needed to fill up to 300 slots
    const addedIds: string[] = [];
    while (addedIds.length < slotsNeeded) {
      const shuffled = [...candidatePool].sort(() => Math.random() - 0.5);
      for (const card of shuffled) {
        if (addedIds.length < slotsNeeded) {
          addedIds.push(card.id);
        } else {
          break;
        }
      }
    }

    setSelectedCardIds(prev => [...prev, ...addedIds].slice(0, fillUpTo));
    playSound.cardFlip();
    showToast(`Filled ${addedIds.length} slot(s)! (${selectedCardIds.length + addedIds.length}/${fillUpTo})`);
  };

  // Toggle card type
  const toggleCardType = (type: CardType) => {
    setAllowedTypes(prev => {
      if (prev.includes(type)) {
        return prev.filter(t => t !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  // Toggle rarity
  const toggleRarity = (rarity: CardRarity) => {
    setAllowedRarities(prev => {
      if (prev.includes(rarity)) {
        return prev.filter(r => r !== rarity);
      } else {
        return [...prev, rarity];
      }
    });
  };

  // Quick rarity filters
  const applyRarityPreset = (presetType: 'all' | 'high' | 'ultra' | 'clear') => {
    if (presetType === 'all') {
      setAllowedRarities([]);
    } else if (presetType === 'high') {
      setAllowedRarities(['SR', 'SRP', 'LR', 'LRP', 'SLR', 'FAR', 'SSR', 'SEC', 'SCR', 'UR', 'UAR', 'DiR']);
    } else if (presetType === 'ultra') {
      setAllowedRarities(['UR', 'UAR', 'SEC', 'SCR', 'DiR', '???']);
    } else if (presetType === 'clear') {
      setAllowedRarities([]);
    }
  };

  // Toggle artist
  const toggleArtist = (artistName: string) => {
    setAllowedArtists(prev => {
      if (prev.includes(artistName)) {
        return prev.filter(a => a !== artistName);
      } else {
        return [...prev, artistName];
      }
    });
  };

  // Handle Open Pack Code Share / Export
  const handleOpenExportPackCode = () => {
    try {
      const code = encodePackToCode(currentConfig);
      setGeneratedPackCode(code);
      setPackCodeMode('export');
      setPackCodeError(null);
      setHasCopiedCode(false);
      setIsPackCodeModalOpen(true);
    } catch (err: any) {
      showToast(err.message || 'Failed to generate pack code.');
    }
  };

  // Handle Open Pack Code Import
  const handleOpenImportPackCode = () => {
    setInputPackCode('');
    setPackCodeMode('import');
    setPackCodeError(null);
    setIsPackCodeModalOpen(true);
  };

  // Copy pack code to clipboard
  const handleCopyPackCode = async () => {
    if (!generatedPackCode) return;
    try {
      await navigator.clipboard.writeText(generatedPackCode);
      setHasCopiedCode(true);
      showToast('Pack code copied to clipboard!');
      setTimeout(() => setHasCopiedCode(false), 3000);
    } catch (err) {
      showToast('Could not copy automatically. Please select and copy manually.');
    }
  };

  // Execute Import of Pack Code
  const handleExecuteImportCode = () => {
    if (!inputPackCode.trim()) {
      setPackCodeError('Please paste or type a valid pack code.');
      return;
    }
    try {
      const importedPack = decodeCodeToPack(inputPackCode);
      // Save to presets
      const updated = saveCustomPreset(importedPack);
      setPresets(updated);
      handleSelectPreset(importedPack);
      setIsPackCodeModalOpen(false);
      setInputPackCode('');
      setPackCodeError(null);
      playSound.rareChime();
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.6 } });
      showToast(`Successfully imported: "${importedPack.name}"!`);
    } catch (err: any) {
      setPackCodeError(err.message || 'Invalid pack code format. Please check the code.');
    }
  };

  // Save current configuration as preset
  const handleSavePreset = () => {
    const newPreset: CustomPackConfig = {
      ...currentConfig,
      id: `custom-preset-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = saveCustomPreset(newPreset);
    setPresets(updated);
    setActivePresetId(newPreset.id);
    showToast('Saved custom pack preset successfully!');
  };

  // Delete preset
  const handleDeletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteCustomPreset(id);
    setPresets(updated);
    if (activePresetId === id && updated.length > 0) {
      handleSelectPreset(updated[0]);
    }
    showToast('Deleted preset');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered artist list according to search query
  const filteredArtists = useMemo(() => {
    if (!artistSearchQuery.trim()) {
      return allArtists.slice(0, 32);
    }
    const q = artistSearchQuery.toLowerCase().trim();
    return allArtists.filter(a => a.name.toLowerCase().includes(q));
  }, [allArtists, artistSearchQuery]);

  // Open single custom pack
  const handleOpenSinglePack = () => {
    playSound.packTear();
    setIsOpening(true);
    setPackPhase('sealed');
    setHasAddedToCollection(false);

    setTimeout(() => {
      const cards = openCustomPack(currentConfig, allCards);
      setOpenedCards(cards);
      setCardFlips(Array(cards.length).fill(false));
      setIsOpening(false);
      setPackPhase('revealing');

      // Auto-add to collection so progress is saved
      onCardsOpened(cards, 0);
      setHasAddedToCollection(true);

      // Check for ultra rare climax
      const hasUltra = cards.some(c => ['UR', 'UAR', 'SEC', 'SCR', 'DiR', '???', 'FAR'].includes(c.rarity));
      if (hasUltra) {
        setTimeout(() => {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 }
          });
        }, 500);
      }
    }, 600);
  };

  // Open 5 packs in batch
  const handleOpenBatch = (count: number = 5) => {
    playSound.packTear();
    const batch = openBatchCustomPacks(currentConfig, count, allCards);
    setBatchResults(batch);
    setPackPhase('batch_summary');
    setHasAddedToCollection(true);
    onCardsOpened(batch.allCards, 0);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.5 }
    });
  };

  // Flip individual card
  const handleFlipCard = (index: number) => {
    playSound.cardFlip();
    setCardFlips(prev => {
      const copy = [...prev];
      copy[index] = true;
      return copy;
    });

    // If flipping the climax card and it's rare, celebratory confetti
    if (index === openedCards.length - 1) {
      const card = openedCards[index];
      if (['UR', 'UAR', 'SEC', 'SCR', 'DiR', 'FAR', 'LR', 'SR'].includes(card.rarity)) {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.6 }
        });
      }
    }
  };

  // Reveal all cards
  const handleRevealAll = () => {
    playSound.cardFlip();
    setCardFlips(Array(openedCards.length).fill(true));
  };

  return (
    <div className="w-full flex flex-col gap-6" ref={wrapperRef}>
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#16161E] border border-fuchsia-500/50 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-fade-in text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-fuchsia-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-fuchsia-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-600 text-white shadow-md">
                <Sliders className="w-5 h-5" />
              </div>
              <h2 className="text-xl md:text-2xl font-black tracking-wide text-white flex items-center gap-2">
                <span>Custom Booster Pack Studio</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 uppercase tracking-wider">
                  Configurator
                </span>
              </h2>
            </div>
            <p className="text-white/60 text-xs md:text-sm max-w-2xl">
              Build and open custom WIXOSS packs: choose your exact <strong className="text-white/90">number of cards</strong>, filter by <strong className="text-white/90">card types</strong>, pick <strong className="text-white/90">rarities</strong>, and spotlight specific <strong className="text-white/90">artists/illustrators</strong>.
            </p>
          </div>

          {/* QUICK PRESET BUTTONS */}
          <div className="flex items-center gap-2 self-stretch md:self-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => {
                setActivePresetId('custom-new');
                setPackName('My Custom Pack');
                setCardsPerPack(8);
                setAllowedTypes([]);
                setAllowedRarities([]);
                setAllowedArtists([]);
                setSourceSetId('all');
                setColorFilter('all');
                setPackPhase('config');
              }}
              className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-white/80 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Reset / Blank Pack</span>
            </button>

            <button
              onClick={handleSavePreset}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md whitespace-nowrap"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Save Preset</span>
            </button>
          </div>
        </div>

        {/* PRESET CHIPS BAR */}
        <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Crown className="w-3 h-3 text-amber-400" /> Presets:
          </span>
          {presets.map(p => {
            const isSelected = activePresetId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                className={`group px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all shrink-0 border ${
                  isSelected
                    ? 'bg-fuchsia-500/20 border-fuchsia-500/50 text-white shadow-sm'
                    : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span>{p.name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 text-white/70 font-mono">
                  {p.cardsPerPack} cards
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenPresetDirectly(p);
                  }}
                  className="px-2 py-0.5 rounded bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-[10px] flex items-center gap-1 transition-all shadow-xs"
                  title="Open this pack immediately"
                >
                  <Flame className="w-2.5 h-2.5 text-amber-300" />
                  <span>Open</span>
                </button>
                {p.id.startsWith('custom-preset-') && (
                  <button
                    type="button"
                    onClick={(e) => handleDeletePreset(p.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity ml-1"
                    title="Delete Preset"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* FEATURED FORMAT PRESETS QUICK CARDS SHELF */}
      {packPhase === 'config' && (
        <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-4 md:p-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Card Pool & Booster Pack Formats
              </h3>
              <span className="text-[11px] font-mono text-white/40">
                (Card pool size sets available pool; opening a pack draws cards from that pool)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { id: 'preset-5-card-small', name: '5 Card (Small Pack)', count: 5, pool: 100, tag: 'Mini Booster', desc: '5 card pack and 100 in card pool', color: 'from-pink-500/20 to-rose-500/10 border-pink-500/30 text-pink-300' },
              { id: 'preset-7-card-old', name: '7 Card (Vintage ver Selector)', count: 7, pool: 200, tag: 'Vintage ver Selector', desc: '7 card pack and 200 in card pool', color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300' },
              { id: 'preset-8-card-normal', name: '8 Card (New Pack ver)', count: 8, pool: 200, tag: 'New Pack ver', desc: '8 card pack and 200 in card pool', color: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-300' },
              { id: 'preset-20-card-cube', name: '20 Card (Cube Pack)', count: 20, pool: 300, tag: 'Cube Pack', desc: '20 Card pack and 300 in card pool', color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300' },
              { id: 'preset-30-card-cube-plus', name: '30 card (Cube Pack+)', count: 30, pool: 300, tag: 'Cube Pack+', desc: '30 card pack and 300 in card pool', color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300' },
              { id: 'preset-40-card-cube-plus-plus', name: '40 Card (Cube Pack++)', count: 40, pool: 300, tag: 'Cube Pack++', desc: '40 card pack and 300 in card pool', color: 'from-amber-400/20 to-rose-500/10 border-amber-400/30 text-yellow-300' }
            ].map(fmt => {
              const basePreset = presets.find(p => p.id === fmt.id);
              const matchingPreset: CustomPackConfig = {
                id: fmt.id,
                name: fmt.name,
                cardsPerPack: fmt.pool,
                cardPoolSize: fmt.pool,
                cardsToOpen: fmt.count,
                poolLimit: fmt.pool,
                allowedTypes: basePreset?.allowedTypes || [],
                allowedRarities: basePreset?.allowedRarities || [],
                allowedArtists: basePreset?.allowedArtists || [],
                sourceSetId: basePreset?.sourceSetId || 'all',
                themeColor: basePreset?.themeColor || 'from-indigo-600 to-fuchsia-600',
                guaranteeHighRarity: true
              };
              const isCurrent = activePresetId === fmt.id || (cardsPerPack === fmt.pool && cardsToOpen === fmt.count && packName === fmt.name);

              return (
                <div
                  key={fmt.id}
                  className={`flex flex-col justify-between p-3.5 rounded-xl border transition-all bg-gradient-to-b ${fmt.color} ${
                    isCurrent ? 'ring-2 ring-amber-400 shadow-md scale-[1.02]' : 'hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold opacity-80">
                        {fmt.tag}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/40 text-amber-300">
                        {fmt.count} in pack / {fmt.pool} pool
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white mb-1 leading-snug">
                      {fmt.name}
                    </h4>
                    <p className="text-[11px] text-white/60 leading-tight line-clamp-2 mb-3">
                      {fmt.desc}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 mt-auto pt-2 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => handleOpenPresetDirectly(matchingPreset)}
                      className="w-full py-1.5 px-2 rounded-lg bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm transition-all active:scale-95"
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-300" />
                      <span>Open Pack ({fmt.count} Cards)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectPreset(matchingPreset)}
                      className="w-full py-1 px-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white font-semibold text-[11px] transition-colors"
                    >
                      Customize
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODES: CONFIGURATION VS PACK OPENING REVEAL */}
      {packPhase === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT 8 COLS: CONFIGURATION CONTROLS */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* 1. NUMBER OF CARDS IN PACK CARD POOL */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Number of Cards in Pack card pool
                    </h3>
                    <p className="text-xs text-white/50">
                      Determine how many cards will be in this pack's card pool ({cardsPerPack} cards in pool)
                    </p>
                  </div>
                </div>
                {/* LARGE NUMERIC COUNTER BADGE */}
                <div className="flex items-center gap-2 bg-[#17171F] px-3.5 py-1.5 rounded-xl border border-indigo-500/30">
                  <input
                    type="number"
                    min={1}
                    max={300}
                    value={cardsPerPack}
                    onChange={e => {
                      const v = parseInt(e.target.value, 10);
                      if (!isNaN(v)) {
                        setCardsPerPack(Math.max(1, Math.min(300, v)));
                      }
                    }}
                    className="w-16 px-1.5 py-0.5 bg-black/60 border border-indigo-500/40 rounded-lg text-2xl font-black text-indigo-300 font-mono text-center focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                  />
                  <span className="text-xs text-white/50 uppercase font-semibold">/ 300 in pool</span>
                </div>
              </div>

              {/* STEPPER & SLIDER */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 mt-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(prev => Math.max(1, prev - 10))}
                    className="px-2 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white text-xs font-mono transition-all"
                    title="Subtract 10 cards"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(prev => Math.max(1, prev - 1))}
                    className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none"
                    disabled={cardsPerPack <= 1}
                    title="Subtract 1 card"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 min-w-[200px] flex flex-col gap-1">
                  <input
                    type="range"
                    min={1}
                    max={300}
                    value={cardsPerPack}
                    onChange={e => setCardsPerPack(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-white/30 font-mono">
                    <span>1 (Solo)</span>
                    <span>8 (Official)</span>
                    <span>20 (Mega)</span>
                    <span>50 (Deck)</span>
                    <span>100 (Box)</span>
                    <span>200</span>
                    <span>300 (Max)</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(prev => Math.min(300, prev + 1))}
                    className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none"
                    disabled={cardsPerPack >= 300}
                    title="Add 1 card"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(prev => Math.min(300, prev + 10))}
                    className="px-2 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white text-xs font-mono transition-all"
                    title="Add 10 cards"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(prev => Math.min(300, prev + 50))}
                    className="px-2 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white text-xs font-mono transition-all"
                    title="Add 50 cards"
                  >
                    +50
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardsPerPack(300)}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold transition-all"
                    title="Set to max 300 cards"
                  >
                    300 Max
                  </button>
                </div>
              </div>

              {/* QUICK CHIPS */}
              <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                <span className="text-[11px] font-semibold text-white/40 mr-1">Quick Presets:</span>
                {QUICK_COUNT_PRESETS.map(preset => {
                  const matchingPreset = preset.presetId ? presets.find(p => p.id === preset.presetId) : null;
                  return (
                    <button
                      key={preset.count}
                      type="button"
                      onClick={() => {
                        if (matchingPreset) {
                          handleSelectPreset(matchingPreset);
                        } else {
                          setCardsPerPack(preset.count);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all border ${
                        cardsPerPack === preset.count
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                          : 'bg-white/[0.04] text-white/60 hover:text-white border-white/[0.06] hover:bg-white/[0.08]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* CARD POOL SELECTION CHIPS & CARD POOL BUTTON */}
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3.5 pt-3 border-t border-white/[0.08]">
                <div className="flex items-center gap-2 flex-wrap">
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                    Number of Cards in Pack card pool:
                  </span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">
                    {poolLimit ? `${poolLimit} Cards Pool` : `All Cards Pool (${matchingCards.length})`}
                  </span>
                  <button
                    type="button"
                    id="quick-get-slot-chip-btn"
                    onClick={() => {
                      setTargetSlotIndex(null);
                      setIsCardPickerOpen(true);
                      setIsSlotsExpanded(true);
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
                    title="Card pool: Pick specific cards for your card pool slots"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Card pool</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-black/40 rounded-full">
                      {selectedCardIds.length}/{cardsPerPack}
                    </span>
                  </button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { label: '100 (Mini Booster Pool)', value: 100 },
                    { label: '200 (Vintage/New Pool)', value: 200 },
                    { label: '300 (Cube Pack Pool)', value: 300 },
                    { label: 'All Cards Pool', value: undefined }
                  ].map(opt => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setPoolLimit(opt.value);
                        showToast(opt.value ? `Card pool limited to ${opt.value} cards` : 'Card pool set to all cards');
                      }}
                      className={`px-2 py-0.5 rounded-lg text-xs font-mono transition-all border ${
                        poolLimit === opt.value || (!poolLimit && opt.value === undefined)
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-xs'
                          : 'bg-white/[0.04] text-white/60 border-white/10 hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CARDS TO OPEN PER BOOSTER PACK */}
              <div className="mt-4 pt-4 border-t border-white/[0.08] bg-fuchsia-950/15 -mx-5 px-5 py-4 rounded-xl border border-fuchsia-500/25 shadow-inner">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center font-bold text-xs">
                      <Package className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                          Cards to Open per Booster Pack
                        </h4>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 font-semibold border border-fuchsia-500/30">
                          {cardsToOpen} Drawn from {cardsPerPack} in Pool
                        </span>
                      </div>
                      <p className="text-xs text-white/50">
                        When opening a booster pack, {cardsToOpen} cards are drawn from this {cardsPerPack}-card pool (Official WIXOSS boosters: 8 cards)
                      </p>
                    </div>
                  </div>

                  {/* LARGE NUMERIC COUNTER BADGE FOR CARDS TO OPEN */}
                  <div className="flex items-center gap-2 bg-[#17171F] px-3.5 py-1.5 rounded-xl border border-fuchsia-500/40">
                    <button
                      type="button"
                      onClick={() => setCardsToOpen(prev => Math.max(1, prev - 1))}
                      disabled={cardsToOpen <= 1}
                      className="w-7 h-7 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-white flex items-center justify-center transition-all disabled:opacity-30"
                      title="Decrease cards to open"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={cardsPerPack}
                      value={cardsToOpen}
                      onChange={e => {
                        const v = parseInt(e.target.value, 10);
                        if (!isNaN(v)) {
                          setCardsToOpen(Math.max(1, Math.min(cardsPerPack, v)));
                        }
                      }}
                      className="w-14 px-1.5 py-0.5 bg-black/60 border border-fuchsia-500/40 rounded-lg text-xl font-black text-fuchsia-300 font-mono text-center focus:outline-none focus:border-fuchsia-400 focus:ring-1 focus:ring-fuchsia-400"
                    />
                    <button
                      type="button"
                      onClick={() => setCardsToOpen(prev => Math.min(cardsPerPack, prev + 1))}
                      disabled={cardsToOpen >= cardsPerPack}
                      className="w-7 h-7 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-white flex items-center justify-center transition-all disabled:opacity-30"
                      title="Increase cards to open"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs text-white/50 uppercase font-semibold">cards drawn</span>
                  </div>
                </div>

                {/* DRAW QUICK CHIPS */}
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-[11px] font-semibold text-white/40 mr-1">Quick Draw:</span>
                  {[
                    { count: 4, label: '4 Cards' },
                    { count: 6, label: '6 Cards' },
                    { count: 8, label: '8 Cards (Official Booster)' },
                    { count: 10, label: '10 Cards' },
                    { count: 12, label: '12 Cards' },
                    { count: 20, label: '20 Cards (Mega)' },
                    { count: cardsPerPack, label: `All (${cardsPerPack} from Pool)` }
                  ].map(opt => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setCardsToOpen(Math.min(cardsPerPack, opt.count))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all border ${
                        cardsToOpen === opt.count || (opt.count === cardsPerPack && cardsToOpen >= cardsPerPack)
                          ? 'bg-fuchsia-600 text-white border-fuchsia-400 shadow-sm'
                          : 'bg-white/[0.04] text-white/60 hover:text-white border-white/[0.06] hover:bg-white/[0.08]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CARD POOL - PACK BOOSTER SLOTS */}
              <div className="mt-4 pt-4 border-t border-white/[0.08]" id="card-pool-section">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                          Card pool
                        </h4>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                          Card pool Selection ({selectedCardIds.length}/{cardsPerPack})
                        </span>
                      </div>
                      <p className="text-xs text-white/50">
                        Pick exact cards for your card pool, or leave slots empty to draw randomly from filters
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      id="card-pool-main-btn"
                      onClick={() => {
                        setTargetSlotIndex(null);
                        setIsCardPickerOpen(true);
                        setIsSlotsExpanded(true);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                      title="Open card picker to choose cards for card pool"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Card pool</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] font-mono">
                        {selectedCardIds.length}/{cardsPerPack}
                      </span>
                    </button>

                    <button
                      type="button"
                      id="get-slot-50-btn"
                      onClick={() => {
                        handleOpenSlot50Start();
                        setIsSlotsExpanded(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                      title="Jump directly to Card Pool Slot 50 and pick cards"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Slot 50</span>
                    </button>

                    <button
                      type="button"
                      id="toggle-slots-grid-btn"
                      onClick={() => setIsSlotsExpanded(prev => !prev)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white border border-white/10 text-xs font-medium flex items-center gap-1 transition-all"
                      title={isSlotsExpanded ? 'Collapse card pool grid' : 'Expand card pool grid'}
                    >
                      <span>{isSlotsExpanded ? 'Hide Card pool' : 'Show Card pool'}</span>
                      {isSlotsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* CAPACITY PROGRESS BAR */}
                <div className="mb-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-white/80 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      Card Pool Filled: <span className="text-amber-300">{selectedCardIds.length}</span> / <span className="text-white">{cardsPerPack}</span> cards
                    </span>
                    <span className="text-[11px] font-mono text-white/50">
                      {Math.round((selectedCardIds.length / cardsPerPack) * 100)}% Chosen ({cardsPerPack - selectedCardIds.length} Random)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500 transition-all duration-300 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(2, (selectedCardIds.length / cardsPerPack) * 100))}%` }}
                    />
                  </div>
                </div>

                {isSlotsExpanded && (
                  <>
                    {/* ACTION TOOLBAR */}
                    <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#171720] border border-white/[0.06] mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAutoFillSlots('top_hits')}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-amber-300 hover:text-amber-200 border border-amber-500/20 text-xs font-medium flex items-center gap-1.5 transition-all"
                        >
                          <Wand2 className="w-3 h-3 text-amber-400" />
                          <span>Fill Top Hits</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAutoFillSlots('random_pool')}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-cyan-300 hover:text-cyan-200 border border-cyan-500/20 text-xs font-medium flex items-center gap-1.5 transition-all"
                        >
                          <Shuffle className="w-3 h-3 text-cyan-400" />
                          <span>Auto-Fill Pool</span>
                        </button>

                        {cardsPerPack > 25 && selectedCardIds.length < cardsPerPack && (
                          <button
                            type="button"
                            onClick={() => handleAutoFillSlots('top_hits', cardsPerPack)}
                            className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                          >
                            <Sparkles className="w-3 h-3 text-indigo-400" />
                            <span>Fill All Remaining to {cardsPerPack}</span>
                          </button>
                        )}
                      </div>

                      {selectedCardIds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllSelectedCards}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear Card pool ({selectedCardIds.length})</span>
                        </button>
                      )}
                    </div>

                    {/* PAGINATION & VIEWING CONTROLS FOR LARGE PACKS */}
                    {cardsPerPack > 25 && (
                      <div className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 rounded-xl bg-black/40 border border-white/[0.08] mb-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => { setSlotFilterMode('all'); setSlotsPage(1); }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                              slotFilterMode === 'all'
                                ? 'bg-white/20 text-white border-white/30 shadow-sm'
                                : 'bg-white/[0.02] text-white/50 hover:text-white border-transparent'
                            }`}
                          >
                            All ({cardsPerPack})
                          </button>
                          <button
                            type="button"
                            onClick={() => { setSlotFilterMode('filled'); setSlotsPage(1); }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                              slotFilterMode === 'filled'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                                : 'bg-white/[0.02] text-white/50 hover:text-white border-transparent'
                            }`}
                          >
                            Filled ({selectedCardIds.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => { setSlotFilterMode('empty'); setSlotsPage(1); }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                              slotFilterMode === 'empty'
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-sm'
                                : 'bg-white/[0.02] text-white/50 hover:text-white border-transparent'
                            }`}
                          >
                            Empty ({Math.max(0, cardsPerPack - selectedCardIds.length)})
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 text-xs text-white/50">
                            <span className="text-[11px]">View:</span>
                            {[25, 50, 100, -1].map(size => (
                              <button
                                key={`size-${size}`}
                                type="button"
                                onClick={() => { setSlotsPerPage(size); setSlotsPage(1); }}
                                className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-all ${
                                  slotsPerPage === size
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-white/[0.04] text-white/60 hover:text-white'
                                }`}
                              >
                                {size === -1 ? 'All' : size}
                              </button>
                            ))}
                          </div>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const num = parseInt(jumpToSlotInput, 10);
                              if (!isNaN(num) && num >= 1 && num <= cardsPerPack) {
                                const targetIdx = num - 1;
                                const pos = filteredSlotIndices.indexOf(targetIdx);
                                if (pos !== -1 && effectiveSlotsPerPage > 0) {
                                  const page = Math.floor(pos / effectiveSlotsPerPage) + 1;
                                  setSlotsPage(page);
                                  showToast(`Showing page ${page} for Slot ${num}`);
                                } else {
                                  showToast(`Slot ${num} is hidden by active filter.`);
                                }
                              } else {
                                showToast(`Enter a slot between 1 and ${cardsPerPack}`);
                              }
                            }}
                            className="flex items-center gap-1"
                          >
                            <input
                              type="number"
                              min={1}
                              max={cardsPerPack}
                              placeholder="Slot #"
                              value={jumpToSlotInput}
                              onChange={e => setJumpToSlotInput(e.target.value)}
                              className="w-16 px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-xs font-mono text-center text-white focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              type="submit"
                              className="px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-medium text-white/80"
                            >
                              Go
                            </button>
                          </form>

                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-white/40 font-mono">Jump:</span>
                            <button
                              type="button"
                              onClick={() => { setSlotsPage(1); showToast('Jumped to Slot 1'); }}
                              className="px-1.5 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.1] text-[10px] font-mono text-white/70"
                            >
                              S1
                            </button>
                            {cardsPerPack >= 25 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const perPage = effectiveSlotsPerPage > 0 ? effectiveSlotsPerPage : 25;
                                  setSlotsPage(Math.floor(24 / perPage) + 1);
                                  showToast('Jumped to Slot 25');
                                }}
                                className="px-1.5 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.1] text-[10px] font-mono text-white/70"
                              >
                                S25
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (cardsPerPack < 50) setCardsPerPack(50);
                                const perPage = effectiveSlotsPerPage > 0 ? effectiveSlotsPerPage : 25;
                                setSlotsPage(Math.floor(49 / perPage) + 1);
                                showToast('Jumped to Slot 50');
                              }}
                              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[10px] font-mono font-bold text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-xs"
                            >
                              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                              <span>Slot 50</span>
                            </button>
                            {cardsPerPack >= 100 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const perPage = effectiveSlotsPerPage > 0 ? effectiveSlotsPerPage : 25;
                                  setSlotsPage(Math.floor(99 / perPage) + 1);
                                  showToast('Jumped to Slot 100');
                                }}
                                className="px-1.5 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.1] text-[10px] font-mono text-white/70"
                              >
                                S100
                              </button>
                            )}
                          </div>

                          {totalSlotPages > 1 && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setSlotsPage(p => Math.max(1, p - 1))}
                                disabled={currentSlotPageSafe <= 1}
                                className="px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-white/80 disabled:opacity-30 disabled:pointer-events-none"
                              >
                                Prev
                              </button>
                              <span className="text-[11px] font-mono text-white/60 px-1">
                                {currentSlotPageSafe} / {totalSlotPages}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSlotsPage(p => Math.min(totalSlotPages, p + 1))}
                                disabled={currentSlotPageSafe >= totalSlotPages}
                                className="px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-white/80 disabled:opacity-30 disabled:pointer-events-none"
                              >
                                Next
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* SLOTS GRID */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {visibleSlotIndices.map(slotIdx => {
                        const cardId = selectedCardIds[slotIdx];
                        const card = cardId ? cardMap.get(cardId) : null;
                        const isClimaxSlot = slotIdx === cardsPerPack - 1;
                        const isSlot50 = slotIdx === 49;

                        if (card) {
                          const cardRarityOverride = cardRarityOverrides[`slot_${slotIdx}`] || cardRarityOverrides[card.id];
                          const currentCardRarity = (cardRarityOverride || card.rarity) as CardRarity;
                          const hasCustomRarity = !!cardRarityOverride && cardRarityOverride !== card.rarity;

                          return (
                            <div
                              key={`slot-${slotIdx}-${card.id}`}
                              className={`group relative rounded-xl bg-[#161622] p-2.5 flex flex-col gap-2 transition-all shadow-md ${
                                isSlot50
                                  ? 'border-2 border-amber-400 ring-2 ring-amber-400/30 shadow-amber-950/40'
                                  : 'border border-amber-500/40 hover:border-amber-400 hover:shadow-amber-950/30'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                                  <span>Slot {slotIdx + 1}</span>
                                  {isSlot50 && <span className="text-amber-400 font-bold">★ Slot 50</span>}
                                  {isClimaxSlot && <span className="text-amber-400">★ Finale</span>}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => handleRemoveCardFromSlot(slotIdx, e)}
                                  className="p-1 rounded-md text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                  title="Remove card from slot"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div
                                onClick={() => onOpenCardDetails({ ...card, rarity: currentCardRarity })}
                                className="relative aspect-[2.5/3.5] w-full rounded-lg overflow-hidden bg-black/60 cursor-pointer border border-white/10 group-hover:border-white/30 transition-all"
                              >
                                <img
                                  src={getWikiCardImageUrl(card)}
                                  alt={card.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  loading="lazy"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = getCardArtPlaceholder(card);
                                  }}
                                />
                                <div className={`absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shadow ${getRarityBadgeStyle(currentCardRarity)}`}>
                                  {currentCardRarity}
                                </div>
                              </div>

                              <div className="flex flex-col gap-0.5">
                                <span className="text-[11px] font-bold text-white truncate" title={card.name}>
                                  {card.name}
                                </span>
                                <div className="flex items-center justify-between text-[9px] font-mono text-white/50">
                                  <span>{card.code}</span>
                                  <span className="truncate max-w-[60px] text-pink-300">{card.artCredit || card.type}</span>
                                </div>
                              </div>

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRaritySlot(openRaritySlot === slotIdx ? null : slotIdx);
                                  }}
                                  className={`w-full py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-between gap-1 transition-all border shadow-sm ${
                                    hasCustomRarity
                                      ? `${getRarityBadgeStyle(currentCardRarity)} ring-1 ring-amber-400/50`
                                      : 'bg-black/60 hover:bg-black/80 text-amber-300 border-amber-500/30 hover:border-amber-400'
                                  }`}
                                  title="Choose rarity for this card"
                                >
                                  <div className="flex items-center gap-1 truncate">
                                    <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                                    <span className="font-mono text-white/70">Rarity:</span>
                                    <span className="font-mono font-black">{currentCardRarity}</span>
                                    {hasCustomRarity && (
                                      <span className="text-[7.5px] uppercase tracking-wider px-1 rounded bg-black/60 text-amber-300 font-semibold border border-amber-500/40">
                                        Custom
                                      </span>
                                    )}
                                  </div>
                                  <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${openRaritySlot === slotIdx ? 'rotate-180' : ''}`} />
                                </button>

                                {openRaritySlot === slotIdx && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute bottom-full left-0 right-0 mb-1 z-30 p-2 rounded-xl bg-[#12121A] border border-white/20 shadow-2xl backdrop-blur-md flex flex-col gap-1.5 animate-in fade-in zoom-in-95 max-h-56 overflow-y-auto"
                                  >
                                    <div className="flex items-center justify-between pb-1 border-b border-white/10">
                                      <span className="text-[9px] font-mono font-bold text-white/70 uppercase">
                                        Select Rarity
                                      </span>
                                      {hasCustomRarity && (
                                        <button
                                          type="button"
                                          onClick={() => handleSetCardRarity(slotIdx, card.id, null)}
                                          className="text-[8.5px] text-amber-400 hover:text-amber-300 underline font-semibold"
                                        >
                                          Reset ({card.rarity})
                                        </button>
                                      )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-1">
                                      {CARD_RARITIES.map(r => {
                                        const isSelected = currentCardRarity === r.id;
                                        return (
                                          <button
                                            key={`rarity-${slotIdx}-${r.id}`}
                                            type="button"
                                            onClick={() => {
                                              handleSetCardRarity(slotIdx, card.id, r.id as CardRarity);
                                              setOpenRaritySlot(null);
                                            }}
                                            className={`px-1.5 py-1 rounded text-[9.5px] font-mono font-bold flex items-center justify-between transition-all ${
                                              isSelected
                                                ? `${getRarityBadgeStyle(r.id)} ring-1 ring-white`
                                                : 'bg-white/[0.04] hover:bg-white/[0.1] text-white/80'
                                            }`}
                                          >
                                            <span>{r.id}</span>
                                            {r.tier === 'ultra' && <span className="text-[8px] text-amber-300">★</span>}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setTargetSlotIndex(slotIdx);
                                  setIsCardPickerOpen(true);
                                }}
                                className="w-full py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-white/70 hover:text-white text-[10px] font-medium border border-white/[0.06] flex items-center justify-center gap-1 transition-colors"
                              >
                                <RefreshCw className="w-2.5 h-2.5" />
                                <span>Replace</span>
                              </button>
                            </div>
                          );
                        }

                        // Empty Slot
                        const slotRarity = slotRarities[slotIdx] || 'ANY';

                        return (
                          <div
                            key={`empty-slot-${slotIdx}`}
                            onClick={() => {
                              setTargetSlotIndex(slotIdx);
                              setIsCardPickerOpen(true);
                            }}
                            className={`cursor-pointer group relative rounded-xl border-2 border-dashed p-3 flex flex-col items-center justify-between aspect-[2.5/3.5] transition-all ${
                              isSlot50
                                ? 'border-amber-400/80 bg-amber-500/[0.05] hover:border-amber-300 ring-2 ring-amber-400/20 shadow-amber-950/30'
                                : 'border-white/10 hover:border-indigo-500/60 bg-white/[0.01] hover:bg-indigo-500/[0.04]'
                            }`}
                          >
                            <div className="w-full flex items-center justify-between text-[10px] font-mono text-white/40">
                              <span className={isSlot50 ? 'text-amber-300 font-bold' : ''}>Slot {slotIdx + 1}</span>
                              {isSlot50 && <span className="text-amber-400 font-bold px-1 rounded bg-amber-500/20 border border-amber-500/30">★ Slot 50</span>}
                              {isClimaxSlot && <span className="text-amber-400 font-bold">★ Finale</span>}
                            </div>

                            <div className="flex flex-col items-center gap-1.5 my-auto">
                              <div className="w-8 h-8 rounded-full bg-white/[0.04] group-hover:bg-indigo-500/20 text-white/40 group-hover:text-indigo-300 flex items-center justify-center transition-all group-hover:scale-110">
                                <Plus className="w-4 h-4" />
                              </div>
                              <div className="text-center">
                                <span className="text-[11px] font-bold text-white/70 group-hover:text-white block">
                                  + Choose Card
                                </span>
                                <span className="text-[9px] text-white/40 block">
                                  (Random if empty)
                                </span>
                              </div>
                            </div>

                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="w-full pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[9px] gap-1"
                            >
                              <span className="text-white/40 font-mono shrink-0">Rarity:</span>
                              <select
                                value={slotRarity}
                                onChange={(e) => handleSetSlotRarity(slotIdx, e.target.value as CardRarity | 'ANY')}
                                className="w-full px-1.5 py-0.5 rounded bg-[#171724] border border-white/10 text-[9px] font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-400"
                              >
                                <option value="ANY">Any (Random)</option>
                                <option value="UR">UR (Gold)</option>
                                <option value="UAR">UAR (Ultra Art)</option>
                                <option value="SEC">SEC (Secret)</option>
                                <option value="SCR">SCR (Secret Rare)</option>
                                <option value="DiR">DiR (Diva Rare)</option>
                                <option value="???">??? (Phantom)</option>
                                <option value="FAR">FAR (Full Art)</option>
                                <option value="SLR">SLR (Super LRIG)</option>
                                <option value="LR">LR (LRIG Rare)</option>
                                <option value="SR">SR (Super Rare)</option>
                                <option value="R">R (Rare)</option>
                                <option value="C">C (Common)</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 2. CARD TYPE SELECTION */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Card Types Allowed
                    </h3>
                    <p className="text-xs text-white/50">
                      Include specific card categories, or leave empty for all types
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAllowedTypes([])}
                    className="text-[11px] text-white/50 hover:text-white underline uppercase tracking-wider font-semibold"
                  >
                    All Types
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CARD_TYPES.map(type => {
                  const isSelected = allowedTypes.includes(type.id);
                  const typeCount = allCards.filter(c => c.type === type.id).length;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => toggleCardType(type.id)}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-purple-600/20 border-purple-500/60 text-white shadow-md'
                          : 'bg-white/[0.02] border-white/[0.06] text-white/70 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs tracking-wider">{type.label}</span>
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                            isSelected ? 'bg-purple-500 text-white' : 'border border-white/20'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-white/40">
                        <span>{type.desc}</span>
                        <span className="font-mono">{typeCount}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. RARITY SELECTION */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Rarity Distribution
                    </h3>
                    <p className="text-xs text-white/50">
                      Filter by specific rarities (e.g. FAR, SEC, UR, SR, LR)
                    </p>
                  </div>
                </div>

                {/* QUICK FILTERS */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => applyRarityPreset('all')}
                    className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                      allowedRarities.length === 0
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-white/[0.03] text-white/50 border-white/10 hover:text-white'
                    }`}
                  >
                    Any Rarity
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRarityPreset('high')}
                    className="px-2 py-1 rounded text-[11px] font-semibold bg-white/[0.03] text-white/70 border border-white/10 hover:text-white"
                  >
                    Hits Only (SR+)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRarityPreset('ultra')}
                    className="px-2 py-1 rounded text-[11px] font-semibold bg-white/[0.03] text-white/70 border border-white/10 hover:text-white"
                  >
                    Ultra/Secrets Only
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {CARD_RARITIES.map(rarity => {
                  const isSelected = allowedRarities.includes(rarity.id);
                  const count = allCards.filter(c => c.rarity === rarity.id).length;
                  let borderTier = 'border-white/10';
                  if (rarity.tier === 'ultra') borderTier = isSelected ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-amber-500/20 text-amber-400/70';
                  else if (rarity.tier === 'high') borderTier = isSelected ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-cyan-500/20 text-cyan-400/70';
                  else if (rarity.tier === 'mid') borderTier = isSelected ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-emerald-500/20 text-emerald-400/70';
                  else borderTier = isSelected ? 'border-white/50 bg-white/10 text-white' : 'border-white/10 text-white/60';

                  return (
                    <button
                      key={rarity.id}
                      type="button"
                      onClick={() => toggleRarity(rarity.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${borderTier} ${
                        isSelected ? 'shadow-md scale-[1.02]' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <span>{rarity.id}</span>
                      <span className="text-[10px] font-mono opacity-60">({count})</span>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. ARTIST / ILLUSTRATOR FILTER */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold text-xs">
                    4
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Artist / Illustrator Spotlight
                    </h3>
                    <p className="text-xs text-white/50">
                      Pack cards illustrated by specific master artists (e.g. かわすみ, トリダモノ, いとうのいぢ, keypot)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {allowedArtists.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAllowedArtists([])}
                      className="text-[11px] text-pink-400 hover:text-pink-300 font-semibold"
                    >
                      Clear Artists ({allowedArtists.length})
                    </button>
                  )}
                  <span className="text-xs text-white/40 font-mono">
                    {allArtists.length} artists in DB
                  </span>
                </div>
              </div>

              {/* ACTIVE ARTIST TAGS */}
              {allowedArtists.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mb-3 p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20">
                  <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider mr-1">
                    Selected:
                  </span>
                  {allowedArtists.map(artist => (
                    <span
                      key={artist}
                      className="px-2.5 py-1 rounded-lg bg-pink-500/30 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                    >
                      <span>{artist}</span>
                      <button
                        type="button"
                        onClick={() => toggleArtist(artist)}
                        className="hover:text-pink-200"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* SEARCH ARTIST INPUT */}
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search artist name (e.g. かわすみ, トリダモノ, keypot, bomi, いとうのいぢ, あらいずみるい)..."
                  value={artistSearchQuery}
                  onChange={e => setArtistSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#17171F] border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500/50"
                />
              </div>

              {/* ARTIST CHIPS GRID */}
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                {filteredArtists.map(art => {
                  const isSelected = allowedArtists.includes(art.name);
                  return (
                    <button
                      key={art.name}
                      type="button"
                      onClick={() => toggleArtist(art.name)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-pink-600 text-white border-pink-400 shadow-sm font-bold'
                          : 'bg-white/[0.03] text-white/70 border-white/[0.06] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span>{art.name}</span>
                      <span className="text-[10px] font-mono opacity-60">({art.cardCount})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. ADDITIONAL SET & COLOR TUNING */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  5
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Set Pool & Climax Rule
                  </h3>
                  <p className="text-xs text-white/50">
                    Source set limiter and guaranteed high-rarity finale
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* SET SELECTION */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 uppercase mb-1.5">
                    Source Booster Set
                  </label>
                  <select
                    value={sourceSetId}
                    onChange={e => setSourceSetId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#17171F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">All Booster Sets (Global Pool)</option>
                    {WIXOSS_BOOSTER_SETS.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name} ({s.cards.length} cards)
                      </option>
                    ))}
                  </select>
                </div>

                {/* COLOR FILTER */}
                <div>
                  <label className="block text-xs font-semibold text-white/70 uppercase mb-1.5">
                    Color Filter
                  </label>
                  <select
                    value={colorFilter}
                    onChange={e => setColorFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-[#17171F] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">All Colors</option>
                    <option value="White">White</option>
                    <option value="Red">Red</option>
                    <option value="Blue">Blue</option>
                    <option value="Green">Green</option>
                    <option value="Black">Black</option>
                    <option value="Colorless">Colorless</option>
                  </select>
                </div>
              </div>

              {/* GUARANTEE HIT CHECKBOX */}
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Guarantee High Hit Finale
                  </h4>
                  <p className="text-[11px] text-white/50">
                    Guarantees the last card in the pack is a high rarity hit (SR, LR, FAR, SEC, UR)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuaranteeHighRarity(!guaranteeHighRarity)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    guaranteeHighRarity ? 'bg-indigo-600' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      guaranteeHighRarity ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: DYNAMIC PACK PREVIEW & ACTIONS */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* BOOSTER PACK FOIL WRAPPER CARD */}
            <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-5 shadow-xl sticky top-20 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white/50 uppercase tracking-widest flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-fuchsia-400" />
                  Booster Preview
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 font-bold">
                  {matchingCards.length} Cards in Pool
                </span>
              </div>

              {/* FOIL PACK WRAPPER VISUAL */}
              <div className="relative group mx-auto w-56 sm:w-64 aspect-[3/4.6] rounded-2xl p-4 flex flex-col justify-between overflow-hidden shadow-2xl transition-transform duration-300 hover:scale-[1.02] border border-white/20 bg-gradient-to-b from-[#181822] via-[#12121A] to-[#0A0A0F]">
                {/* HOLOGRAPHIC FOIL SHINE EFFECT */}
                <div
                  className={`absolute inset-0 opacity-40 bg-gradient-to-tr ${themeColor} mix-blend-color-dodge`}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.05] to-black/80 pointer-events-none" />

                {/* PACK CRIMPS (TOP) */}
                <div className="relative z-10 flex justify-between items-center border-b border-white/20 pb-2">
                  <span className="text-[9px] font-black tracking-widest uppercase text-white/70">
                    WIXOSS TCG
                  </span>
                  <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-500/30">
                    {cardsPerPack} POOL
                  </span>
                </div>

                {/* CENTER PACK TITLE & ICON */}
                <div className="relative z-10 flex flex-col items-center text-center my-auto py-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-fuchsia-900/50 mb-3 border border-white/30">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-black text-white leading-tight px-2 drop-shadow-md">
                    {packName || 'Custom Booster Pack'}
                  </h3>
                  <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 border border-white/20 text-[11px] font-mono font-bold text-amber-300">
                    <span>{cardsToOpen} CARDS PER PACK • {cardsPerPack} IN POOL</span>
                  </div>
                </div>

                {/* PACK DETAILS (BOTTOM) */}
                <div className="relative z-10 pt-2 border-t border-white/20 flex flex-col gap-1 text-[9px] text-white/70">
                  <div className="flex justify-between">
                    <span>Types:</span>
                    <span className="font-semibold text-white">
                      {allowedTypes.length === 0 ? 'All Types' : allowedTypes.join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rarities:</span>
                    <span className="font-semibold text-white truncate max-w-[120px]">
                      {allowedRarities.length === 0 ? 'All' : allowedRarities.join(', ')}
                    </span>
                  </div>
                  {allowedArtists.length > 0 && (
                    <div className="flex justify-between">
                      <span>Artists:</span>
                      <span className="font-semibold text-pink-300 truncate max-w-[120px]">
                        {allowedArtists.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* CHOSEN CARDS MINI TRAY IN PREVIEW */}
              {selectedCardIds.length > 0 && (
                <div className="p-3 rounded-xl bg-[#161622] border border-amber-500/30 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Guaranteed Hand-Picked:</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-white font-bold border border-amber-500/40">
                      {selectedCardIds.length} of {cardsPerPack}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {chosenCards.slice(0, 35).map((c, idx) => (
                      <div
                        key={`preview-chosen-${c.id}-${idx}`}
                        onClick={() => onOpenCardDetails(c)}
                        title={`${c.name} (${c.rarity})`}
                        className="relative w-10 h-14 rounded-lg overflow-hidden shrink-0 border border-amber-500/40 cursor-pointer hover:scale-110 hover:border-amber-300 transition-all shadow bg-black group"
                      >
                        <img
                          src={getWikiCardImageUrl(c)}
                          alt={c.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = getCardArtPlaceholder(c);
                          }}
                        />
                        <div className={`absolute bottom-0 inset-x-0 text-[7px] font-mono font-black text-center py-0.5 leading-none shadow ${getRarityBadgeStyle(c.rarity)}`}>
                          {c.rarity}
                        </div>
                      </div>
                    ))}
                    {chosenCards.length > 35 && (
                      <div className="flex items-center justify-center w-10 h-14 rounded-lg bg-white/[0.05] border border-white/10 text-[9px] font-mono text-white/60 shrink-0 text-center px-1">
                        +{chosenCards.length - 35} more
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex flex-col gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={handleOpenSinglePack}
                  disabled={matchingCards.length === 0}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-cyan-500 hover:from-fuchsia-500 hover:to-cyan-400 text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-fuchsia-950/50 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98]"
                >
                  <Flame className="w-4 h-4 text-amber-300" />
                  <span>Tear & Open Pack ({cardsToOpen} Cards from {cardsPerPack} Pool)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenBatch(5)}
                  disabled={matchingCards.length === 0}
                  className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Open 5 Custom Packs ({cardsToOpen * 5} Cards Total)</span>
                </button>

                {cardsToOpen < cardsPerPack && (
                  <button
                    type="button"
                    onClick={() => {
                      const tempConfig = { ...currentConfig, cardsToOpen: cardsPerPack };
                      playSound.packTear();
                      setIsOpening(true);
                      setPackPhase('sealed');
                      setHasAddedToCollection(false);
                      setTimeout(() => {
                        const cards = openCustomPack(tempConfig, allCards);
                        setOpenedCards(cards);
                        setCardFlips(Array(cards.length).fill(false));
                        setIsOpening(false);
                        setPackPhase('revealing');
                        onCardsOpened(cards, 0);
                        setHasAddedToCollection(true);
                      }, 600);
                    }}
                    disabled={matchingCards.length === 0}
                    className="w-full py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Open Entire Card Pool ({cardsPerPack} Cards)</span>
                  </button>
                )}
              </div>

              {/* POOL PEEK DRAWER TOGGLE */}
              <div className="border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  onClick={() => setIsPreviewPoolOpen(!isPreviewPoolOpen)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-white/60 hover:text-white transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Browse Matching Cards ({matchingCards.length})</span>
                  </span>
                  {isPreviewPoolOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {/* COLLAPSIBLE MINI GALLERY */}
                {isPreviewPoolOpen && (
                  <div className="mt-3 max-h-64 overflow-y-auto grid grid-cols-3 gap-2 pr-1 animate-fade-in">
                    {matchingCards.slice(0, 18).map(c => (
                      <div
                        key={c.id}
                        onClick={() => onOpenCardDetails(c)}
                        className="cursor-pointer group flex flex-col gap-1 p-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
                      >
                        <div className="w-full aspect-[2.5/3.5] overflow-hidden rounded bg-black/40">
                          <img
                            src={getWikiCardImageUrl(c)}
                            alt={c.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = getCardArtPlaceholder(c);
                            }}
                          />
                        </div>
                        <span className="text-[9px] font-bold truncate text-white/80">{c.name}</span>
                        <div className="flex justify-between text-[8px] text-white/40 font-mono">
                          <span>{c.rarity}</span>
                          <span className="truncate max-w-[50px]">{c.artCredit || c.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVEALING PHASE: INDIVIDUAL PACK CARDS FLIP */}
      {packPhase === 'revealing' && (
        <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-6 shadow-2xl flex flex-col gap-6 animate-fade-in">
          {/* REVEAL CONTROLS HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-fuchsia-400 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Custom Pack Opened • {openedCards.length} Cards Drawn (from {cardsPerPack} Card Pool)
              </span>
              <h3 className="text-xl font-black text-white">
                {currentConfig.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRevealAll}
                className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Reveal All ({openedCards.length})</span>
              </button>

              <button
                type="button"
                onClick={handleOpenSinglePack}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Open Again</span>
              </button>

              <button
                type="button"
                onClick={() => setPackPhase('config')}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/80 text-xs font-semibold transition-all"
              >
                Edit Pack
              </button>
            </div>
          </div>

          {/* LARGE PACK REVEAL TOOLBAR & STATS (PAGINATION FOR > 25 CARDS) */}
          {openedCards.length > 25 && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-black/40 border border-white/[0.08]">
              {/* FLIP PROGRESS BADGE */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white/70">
                  Revealed: <span className="text-amber-300">{cardFlips.filter(Boolean).length}</span> / <span className="text-white">{openedCards.length}</span> cards
                </span>
                <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${(cardFlips.filter(Boolean).length / openedCards.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* PAGINATION CONTROLS */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-white/50 mr-2">
                  <span className="text-[11px]">View:</span>
                  {[25, 50, 100, -1].map(size => (
                    <button
                      key={`reveal-size-${size}`}
                      type="button"
                      onClick={() => {
                        setRevealCardsPerPage(size);
                        setRevealPage(1);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-all ${
                        revealCardsPerPage === size
                          ? 'bg-fuchsia-600 text-white shadow-xs'
                          : 'bg-white/[0.04] text-white/60 hover:text-white'
                      }`}
                    >
                      {size === -1 ? 'All' : size}
                    </button>
                  ))}
                </div>

                {revealCardsPerPage > 0 && Math.ceil(openedCards.length / revealCardsPerPage) > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setRevealPage(p => Math.max(1, p - 1))}
                      disabled={revealPage <= 1}
                      className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-white/80 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      Prev
                    </button>
                    <span className="text-xs font-mono text-white/70 px-1.5">
                      Page {revealPage} / {Math.ceil(openedCards.length / revealCardsPerPage)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealPage(p => Math.min(Math.ceil(openedCards.length / revealCardsPerPage), p + 1))}
                      disabled={revealPage >= Math.ceil(openedCards.length / revealCardsPerPage)}
                      className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-white/80 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CARDS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {(revealCardsPerPage === -1 || openedCards.length <= 25
              ? openedCards
              : openedCards.slice((revealPage - 1) * revealCardsPerPage, revealPage * revealCardsPerPage)
            ).map((card, localIdx) => {
              const globalIdx = (revealCardsPerPage === -1 || openedCards.length <= 25)
                ? localIdx
                : (revealPage - 1) * revealCardsPerPage + localIdx;
              const isFlipped = cardFlips[globalIdx] || false;
              const isLastClimax = globalIdx === openedCards.length - 1;

              return (
                <div
                  key={`${card.id}-${globalIdx}`}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div className="relative">
                    {/* CLIMAX GLOW FOR LAST CARD */}
                    {isLastClimax && (
                      <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 rounded-2xl blur-sm opacity-70 group-hover:opacity-100 transition-opacity animate-pulse" />
                    )}

                    <HoloCard
                      card={card}
                      isFlipped={isFlipped}
                      onFlip={() => handleFlipCard(globalIdx)}
                      onClick={() => {
                        if (isFlipped) {
                          onOpenCardDetails(card);
                        } else {
                          handleFlipCard(globalIdx);
                        }
                      }}
                      size="md"
                      showFlipHint={!isFlipped}
                    />
                  </div>

                  {/* SLOT INFO BADGE */}
                  <div className="flex items-center gap-1.5 text-center">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-white/60">
                      Slot {globalIdx + 1} {isLastClimax ? '★ Climax' : ''}
                    </span>
                    {isFlipped && card.artCredit && (
                      <span className="text-[10px] font-medium text-pink-300 truncate max-w-[90px]">
                        {card.artCredit}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* FOOTER ACTIONS */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-white/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                Cards automatically saved to your <strong className="text-white">Active Account Collection</strong>
              </span>
            </div>

            {onNavigateToCollection && (
              <button
                type="button"
                onClick={onNavigateToCollection}
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>View in Collection</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* BATCH OPENING SUMMARY */}
      {packPhase === 'batch_summary' && batchResults && (
        <div className="bg-[#111116] border border-white/[0.08] rounded-2xl p-6 shadow-2xl flex flex-col gap-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                Batch Result • 5 Custom Packs ({batchResults.allCards.length} Cards Total)
              </span>
              <h3 className="text-xl font-black text-white">
                {currentConfig.name}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenBatch(5)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Open 5 More Packs</span>
              </button>
              <button
                type="button"
                onClick={() => setPackPhase('config')}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/80 text-xs font-semibold"
              >
                Back to Studio
              </button>
            </div>
          </div>

          {/* TOP HITS SECTION */}
          {batchResults.topHits.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                <Crown className="w-4 h-4" /> Top Climax Hits Pulled ({batchResults.topHits.length})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {batchResults.topHits.map((card, i) => (
                  <div key={`${card.id}-${i}`} className="flex flex-col items-center">
                    <HoloCard
                      card={card}
                      isFlipped={true}
                      onClick={() => onOpenCardDetails(card)}
                      size="sm"
                    />
                    <span className="text-[10px] font-semibold text-white/80 mt-1 truncate max-w-[100px]">
                      {card.name}
                    </span>
                    <span className="text-[9px] font-mono text-amber-300">{card.rarity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ALL PULLED CARDS ACCORDION / GRID */}
          <div className="pt-4 border-t border-white/[0.08]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-3">
              All Pulled Cards ({batchResults.allCards.length})
            </h4>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {batchResults.allCards.map((card, i) => (
                <div
                  key={`${card.id}-batch-${i}`}
                  onClick={() => onOpenCardDetails(card)}
                  className="cursor-pointer group flex flex-col gap-1 p-1 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] transition-all"
                >
                  <div className="w-full aspect-[2.5/3.5] overflow-hidden rounded bg-black/40">
                    <img
                      src={getWikiCardImageUrl(card)}
                      alt={card.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getCardArtPlaceholder(card);
                      }}
                    />
                  </div>
                  <span className="text-[8px] font-bold truncate text-white/80">{card.name}</span>
                  <div className="flex justify-between text-[7px] text-white/40 font-mono">
                    <span>{card.rarity}</span>
                    <span className="truncate max-w-[40px]">{card.artCredit || card.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CARD PICKER MODAL */}
      {isCardPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-6xl max-h-[92vh] bg-[#111118] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* MODAL HEADER */}
            <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#151522]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 via-pink-600 to-indigo-600 text-white shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    <span>
                      {targetSlotIndex !== null
                        ? `Choose Card for Slot ${targetSlotIndex + 1}`
                        : 'Choose Card for Card pool'}
                    </span>
                    <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {pickerFilteredCards.length} Available
                    </span>
                  </h3>
                  <p className="text-xs text-white/50">
                    Search and select official WIXOSS cards to add to your card pool
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCardPickerOpen(false)}
                className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* TARGET SLOT SELECTOR TRAY & RAPID PICK CONTROLS */}
            <div className="px-4 py-2.5 bg-[#13131C] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
                  Target Slot:
                </span>
                <button
                  type="button"
                  onClick={() => setTargetSlotIndex(null)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    targetSlotIndex === null
                      ? 'bg-amber-500 text-black font-bold shadow'
                      : 'bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  Next Available ({selectedCardIds.length < cardsPerPack ? `Pool Slot ${selectedCardIds.length + 1}` : 'Pool Full'})
                </button>

                {cardsPerPack <= 14 ? (
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {Array.from({ length: cardsPerPack }).map((_, sIdx) => {
                      const sCardId = selectedCardIds[sIdx];
                      const sCard = sCardId ? cardMap.get(sCardId) : null;
                      const isTarget = targetSlotIndex === sIdx;
                      return (
                        <button
                          key={`modal-slot-tab-${sIdx}`}
                          type="button"
                          onClick={() => setTargetSlotIndex(sIdx)}
                          className={`px-2 py-0.5 rounded text-[11px] font-mono transition-all flex items-center gap-1 border ${
                            isTarget
                              ? 'bg-indigo-600 text-white border-indigo-400 font-bold shadow-sm ring-1 ring-indigo-400'
                              : sCard
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                              : 'bg-white/[0.03] text-white/40 border-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span>S{sIdx + 1}</span>
                          {sCard && (
                            <span className="text-[9px] font-bold text-amber-300">
                              {sCard.rarity}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setTargetSlotIndex(prev => prev === null ? 0 : Math.max(0, prev - 1))}
                      className="p-1 text-white/60 hover:text-white"
                      title="Previous Slot"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-mono font-bold text-amber-300 min-w-[70px] text-center">
                      {targetSlotIndex !== null ? `Slot ${targetSlotIndex + 1}` : 'Auto Next'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTargetSlotIndex(prev => prev === null ? 0 : Math.min(cardsPerPack - 1, prev + 1))}
                      className="p-1 text-white/60 hover:text-white"
                      title="Next Slot"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="h-3 w-px bg-white/10 mx-1" />
                    <input
                      type="number"
                      min={1}
                      max={cardsPerPack}
                      placeholder="Slot #"
                      value={targetSlotIndex !== null ? targetSlotIndex + 1 : ''}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val) && val >= 1 && val <= cardsPerPack) {
                          setTargetSlotIndex(val - 1);
                        } else if (e.target.value === '') {
                          setTargetSlotIndex(null);
                        }
                      }}
                      className="w-14 px-1 py-0.5 rounded bg-[#171722] border border-white/10 text-xs font-mono text-center text-white focus:outline-none focus:border-amber-400"
                    />
                    <span className="text-[10px] font-mono text-white/40">/ {cardsPerPack}</span>
                  </div>
                )}

                {/* MODAL QUICK TARGET SHORTCUTS */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetSlotIndex(0);
                      showToast('Targeting Slot 1');
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all border ${
                      targetSlotIndex === 0
                        ? 'bg-indigo-600 text-white border-indigo-400 font-bold'
                        : 'bg-white/[0.04] text-white/60 border-white/10 hover:text-white'
                    }`}
                    title="Target Slot 1"
                  >
                    S1
                  </button>
                  {cardsPerPack >= 25 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTargetSlotIndex(24);
                        showToast('Targeting Slot 25');
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all border ${
                        targetSlotIndex === 24
                          ? 'bg-indigo-600 text-white border-indigo-400 font-bold'
                          : 'bg-white/[0.04] text-white/60 border-white/10 hover:text-white'
                      }`}
                      title="Target Slot 25"
                    >
                      S25
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (cardsPerPack < 50) setCardsPerPack(50);
                      setTargetSlotIndex(49);
                      showToast('Targeting Slot 50');
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all border flex items-center gap-1 ${
                      targetSlotIndex === 49
                        ? 'bg-amber-500 text-black border-amber-400 shadow ring-1 ring-amber-400'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                    }`}
                    title="Target Slot 50"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                    <span>Slot 50</span>
                  </button>
                  {cardsPerPack >= 100 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTargetSlotIndex(99);
                        showToast('Targeting Slot 100');
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all border ${
                        targetSlotIndex === 99
                          ? 'bg-indigo-600 text-white border-indigo-400 font-bold'
                          : 'bg-white/[0.04] text-white/60 border-white/10 hover:text-white'
                      }`}
                      title="Target Slot 100"
                    >
                      S100
                    </button>
                  )}
                </div>
              </div>

              {/* RAPID MULTI-PICK & BATCH ADD CONTROLS */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-amber-300 font-semibold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30 hover:bg-amber-500/20 transition-all select-none">
                  <input
                    type="checkbox"
                    checked={continuousPickMode}
                    onChange={e => setContinuousPickMode(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-0 accent-amber-500"
                  />
                  <span>Rapid Multi-Pick (Keep open)</span>
                </label>

                {cardsPerPack > 1 && selectedCardIds.length < cardsPerPack && (
                  <button
                    type="button"
                    onClick={handleAddAllFilteredToPack}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow"
                    title={`Add all cards shown below into available slots (up to ${cardsPerPack})`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                    <span>
                      Add Filtered to Pack ({Math.min(cardsPerPack - selectedCardIds.length, pickerFilteredCards.length)})
                    </span>
                  </button>
                )}

                <div className="text-[11px] font-mono text-white/50 bg-white/[0.03] px-2 py-1 rounded-lg border border-white/[0.06]">
                  {selectedCardIds.length} / {cardsPerPack} Chosen
                </div>
              </div>
            </div>

            {/* SEARCH AND FILTERS TOOLBAR */}
            <div className="p-3 sm:p-4 border-b border-white/[0.08] bg-[#14141E] flex flex-col gap-2.5">
              {/* ROW 1: SEARCH & QUICK TOGGLES */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by card name, Japanese name, card code (e.g. WX24-P1-001F, WX01-033), artist..."
                    value={pickerSearchQuery}
                    onChange={e => setPickerSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-[#1A1A26] border border-white/10 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-indigo-500"
                  />
                  {pickerSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setPickerSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPickerHitsOnly(!pickerHitsOnly)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                      pickerHitsOnly
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow'
                        : 'bg-[#1A1A26] text-white/60 hover:text-white border-white/10'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${pickerHitsOnly ? 'fill-amber-300' : ''}`} />
                    <span>Hits Only (SR+)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPickerSearchQuery('');
                      setPickerSetId('all');
                      setPickerType('all');
                      setPickerRarity('all');
                      setPickerColor('all');
                      setPickerArtist('');
                      setPickerHitsOnly(false);
                    }}
                    className="px-2.5 py-2 rounded-xl text-xs text-white/40 hover:text-white hover:bg-white/[0.05] transition-colors"
                    title="Reset All Filters"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* ROW 2: SELECT DROPDOWNS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* SET SELECT */}
                <select
                  value={pickerSetId}
                  onChange={e => setPickerSetId(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#1A1A26] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Sets</option>
                  {WIXOSS_BOOSTER_SETS.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.code} ({s.cards.length})
                    </option>
                  ))}
                </select>

                {/* TYPE SELECT */}
                <select
                  value={pickerType}
                  onChange={e => setPickerType(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#1A1A26] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Types</option>
                  {CARD_TYPES.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>

                {/* RARITY SELECT */}
                <select
                  value={pickerRarity}
                  onChange={e => setPickerRarity(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#1A1A26] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Rarities</option>
                  {CARD_RARITIES.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.id} ({r.label})
                    </option>
                  ))}
                </select>

                {/* COLOR SELECT */}
                <select
                  value={pickerColor}
                  onChange={e => setPickerColor(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#1A1A26] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Colors</option>
                  <option value="White">White (白)</option>
                  <option value="Red">Red (赤)</option>
                  <option value="Blue">Blue (青)</option>
                  <option value="Green">Green (緑)</option>
                  <option value="Black">Black (黒)</option>
                  <option value="Colorless">Colorless (無)</option>
                </select>
              </div>
            </div>

            {/* CARD GRID RESULTS */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {pickerFilteredCards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.04] text-white/40 flex items-center justify-center mb-3">
                    <Search className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">No cards match your filters</h4>
                  <p className="text-xs text-white/40 max-w-sm mb-4">
                    Try loosening your search terms or clearing the set/rarity filters to view all cards.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerSearchQuery('');
                      setPickerSetId('all');
                      setPickerType('all');
                      setPickerRarity('all');
                      setPickerColor('all');
                      setPickerHitsOnly(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {pickerVisibleCards.map(card => {
                      const inPackIndices = selectedCardIds
                        .map((id, idx) => (id === card.id ? idx + 1 : null))
                        .filter((v): v is number => v !== null);
                      const isInPack = inPackIndices.length > 0;
                      const effectiveRarity = (pickerCardRarities[card.id] || card.rarity) as CardRarity;
                      const isCustomRarity = !!pickerCardRarities[card.id] && pickerCardRarities[card.id] !== card.rarity;

                      return (
                        <div
                          key={`picker-card-${card.id}`}
                          className={`group relative rounded-xl border p-2.5 flex flex-col gap-2 transition-all hover:scale-[1.02] shadow-sm ${
                            isInPack
                              ? 'bg-[#181524] border-amber-500/50 shadow-amber-950/30'
                              : 'bg-[#161622] border-white/[0.08] hover:border-indigo-500/60'
                          }`}
                        >
                          {/* CARD IMAGE */}
                          <div
                            onClick={() => onOpenCardDetails({ ...card, rarity: effectiveRarity })}
                            className="relative aspect-[2.5/3.5] w-full rounded-lg overflow-hidden bg-black/60 cursor-pointer border border-white/10 group-hover:border-white/30 transition-all"
                          >
                            <img
                              src={getWikiCardImageUrl(card)}
                              alt={card.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = getCardArtPlaceholder(card);
                              }}
                            />

                            {/* RARITY BADGE */}
                            <div className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shadow ${getRarityBadgeStyle(effectiveRarity)}`}>
                              {effectiveRarity}
                            </div>

                            {/* IN-PACK BADGE */}
                            {isInPack && (
                              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[9px] font-bold flex items-center gap-0.5 shadow">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                <span>Slot {inPackIndices.join(', ')}</span>
                              </div>
                            )}
                          </div>

                          {/* DETAILS */}
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-bold text-white truncate" title={card.name}>
                              {card.name}
                            </span>
                            <div className="flex items-center justify-between text-[9px] font-mono text-white/50">
                              <span>{card.code}</span>
                              <span className="text-cyan-300">{card.type}</span>
                            </div>
                            {card.artCredit && (
                              <span className="text-[8px] text-pink-300/80 truncate font-mono">
                                🎨 {card.artCredit}
                              </span>
                            )}
                          </div>

                          {/* RARITY SELECTOR DROPDOWN */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center justify-between text-[9px] font-mono gap-1 pt-1 border-t border-white/[0.06]"
                          >
                            <span className="text-white/40 shrink-0">Rarity:</span>
                            <select
                              value={effectiveRarity}
                              onChange={(e) => {
                                e.stopPropagation();
                                const newRarity = e.target.value as CardRarity;
                                setPickerCardRarities(prev => ({
                                  ...prev,
                                  [card.id]: newRarity
                                }));
                              }}
                              className={`w-full px-1.5 py-0.5 rounded text-[9px] font-mono font-bold focus:outline-none border ${
                                isCustomRarity
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                  : 'bg-[#1C1C28] text-white/80 border-white/10'
                              }`}
                            >
                              <option value={card.rarity}>Orig ({card.rarity})</option>
                              <option value="UR">UR (Gold)</option>
                              <option value="UAR">UAR (Ultra Art)</option>
                              <option value="SEC">SEC (Secret)</option>
                              <option value="SCR">SCR (Secret Rare)</option>
                              <option value="DiR">DiR (Diva Rare)</option>
                              <option value="???">??? (Phantom)</option>
                              <option value="FAR">FAR (Full Art)</option>
                              <option value="SLR">SLR (Super LRIG)</option>
                              <option value="LR">LR (LRIG Rare)</option>
                              <option value="SR">SR (Super Rare)</option>
                              <option value="R">R (Rare)</option>
                              <option value="C">C (Common)</option>
                            </select>
                          </div>

                          {/* ADD / SET BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleAssignCardToSlot(card, targetSlotIndex, effectiveRarity)}
                            className="w-full mt-auto py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow transition-all active:scale-95"
                          >
                            <Plus className="w-3 h-3" />
                            <span>
                              {targetSlotIndex !== null
                                ? `Set Slot ${targetSlotIndex + 1}`
                                : isInPack
                                ? 'Add Another'
                                : 'Add to Pack'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* LOAD MORE BUTTON */}
                  {pickerFilteredCards.length > pickerVisibleCards.length && (
                    <div className="flex justify-center pt-2 pb-4">
                      <button
                        type="button"
                        onClick={() => setPickerPageSize(prev => prev + 36)}
                        className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-bold transition-all border border-white/10"
                      >
                        Load More Cards ({pickerVisibleCards.length} of {pickerFilteredCards.length})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    
      {/* PACK CODE SHARE & IMPORT MODAL */}
      {isPackCodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-[#131318] border border-white/10 rounded-2xl shadow-2xl p-6 relative overflow-hidden">
            {/* Top Glow & Header */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500" />
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>{packCodeMode === 'export' ? 'Share Pack Code' : 'Import Custom Pack'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                      WIXPACK CODE
                    </span>
                  </h3>
                  <p className="text-xs text-white/50">
                    {packCodeMode === 'export'
                      ? 'Share your custom pack configuration with friends or save it externally'
                      : 'Paste any WIXPACK code string to instantly load and open that pack'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPackCodeModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switch Tabs */}
            <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl mb-4 border border-white/5">
              <button
                type="button"
                onClick={() => {
                  setPackCodeMode('export');
                  try {
                    const c = encodePackToCode(currentConfig);
                    setGeneratedPackCode(c);
                  } catch (e) {}
                  setPackCodeError(null);
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  packCodeMode === 'export'
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Export Current Pack</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPackCodeMode('import');
                  setPackCodeError(null);
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  packCodeMode === 'import'
                    ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import from Code</span>
              </button>
            </div>

            {/* EXPORT MODE */}
            {packCodeMode === 'export' && (
              <div className="space-y-4">
                <div className="bg-black/50 border border-white/10 rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                    <span className="font-semibold text-white">{currentConfig.name}</span>
                    <span className="font-mono text-[11px] text-cyan-300">
                      Pool: {currentConfig.cardPoolSize || currentConfig.cardsPerPack} | Draw: {currentConfig.cardsToOpen || 8}
                    </span>
                  </div>
                  <div className="relative">
                    <textarea
                      readOnly
                      value={generatedPackCode}
                      rows={4}
                      className="w-full bg-[#09090D] border border-white/10 rounded-lg p-2.5 font-mono text-[11px] text-cyan-200 select-all resize-none focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-white/40 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Contains full rules, rarity overrides & chosen cards
                  </span>
                  <button
                    onClick={handleCopyPackCode}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                  >
                    {hasCopiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>{hasCopiedCode ? 'Copied to Clipboard!' : 'Copy Pack Code'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* IMPORT MODE */}
            {packCodeMode === 'import' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">
                    Paste Pack Code (e.g. WIXPACK-...):
                  </label>
                  <textarea
                    value={inputPackCode}
                    onChange={(e) => {
                      setInputPackCode(e.target.value);
                      if (packCodeError) setPackCodeError(null);
                    }}
                    placeholder="WIXPACK-eyJ2IjoxLCJuYW1lIjoiQ29kZSBQYWNrIi..."
                    rows={4}
                    className="w-full bg-[#09090D] border border-white/10 focus:border-cyan-500/50 rounded-lg p-2.5 font-mono text-xs text-white placeholder-white/20 resize-none focus:outline-none transition-colors"
                  />
                  {packCodeError && (
                    <p className="mt-1.5 text-xs text-rose-400 font-medium">
                      ⚠️ {packCodeError}
                    </p>
                  )}
                </div>

                {/* Quick Sample Pack Codes */}
                <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                  <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider block mb-2">
                    Quick Sample Codes:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const codePreset = DEFAULT_CUSTOM_PACK_PRESETS.find(p => p.id === 'preset-code-pack');
                        if (codePreset) {
                          setInputPackCode(encodePackToCode(codePreset));
                          setPackCodeError(null);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25 text-cyan-300 text-[11px] font-medium transition-colors"
                    >
                      💻 Load Code Pack Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const godPreset = DEFAULT_CUSTOM_PACK_PRESETS.find(p => p.id === 'preset-ultra-secrets');
                        if (godPreset) {
                          setInputPackCode(encodePackToCode(godPreset));
                          setPackCodeError(null);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-300 text-[11px] font-medium transition-colors"
                    >
                      🌟 Load God Pack Code
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPackCodeModalOpen(false)}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteImportCode}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Load & Activate Pack</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
</div>
  );
};
