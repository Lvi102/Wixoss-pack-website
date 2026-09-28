import React, { useState, useRef, useMemo } from 'react';
import { WixossCard, BoosterSet } from '../types/wixoss';
import { getWikiCardImageUrl, getCardArtPlaceholder, getPackCoverArtPlaceholder } from '../data/wixossSets';
import { HoloCard } from './HoloCard';
import { playSound } from '../utils/audio';
import {
  Package,
  Flame,
  Sparkles,
  Crown,
  Clock,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Eye,
  X,
  LayoutGrid,
  Rows3,
  TrendingUp,
  Award
} from 'lucide-react';

export interface RecentPackHistoryEntry {
  id: string;
  packNumber: number;
  timestamp: string;
  set: BoosterSet;
  cards: WixossCard[];
  isGodPack: boolean;
  topHit?: WixossCard;
}

interface RecentPackHistoryProps {
  history: RecentPackHistoryEntry[];
  onClearHistory: () => void;
  onOpenCardDetails: (card: WixossCard) => void;
}

const ULTRA_RARITIES = ['UR', 'SEC', 'SCR', 'UAR', 'DiR', 'LRP'];
const SUPER_RARITIES = ['SR', 'LR', 'PI', 'LRe', 'SRP'];

export const RecentPackHistory: React.FC<RecentPackHistoryProps> = ({
  history,
  onClearHistory,
  onOpenCardDetails
}) => {
  const [filter, setFilter] = useState<'all' | 'hits_only' | 'ultra' | 'god'>('all');
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [selectedPackForModal, setSelectedPackForModal] = useState<RecentPackHistoryEntry | null>(null);
  const [highlightedPackId, setHighlightedPackId] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const packCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Helper: determine if a pack contains a hit (SR, LR, UR, SEC, PI, etc., or God Pack)
  const isPackHit = (pack: RecentPackHistoryEntry): boolean => {
    if (pack.isGodPack) return true;
    return pack.cards.some(
      c => ULTRA_RARITIES.includes(c.rarity) || SUPER_RARITIES.includes(c.rarity) || c.type === 'PIECE'
    );
  };

  const isPackUltra = (pack: RecentPackHistoryEntry): boolean => {
    return pack.cards.some(c => ULTRA_RARITIES.includes(c.rarity));
  };

  // Immediate Luck Streak Calculations (across the up to 50 recent packs)
  const streakStats = useMemo(() => {
    if (history.length === 0) {
      return {
        currentStreakType: 'none' as 'hot' | 'dry' | 'none',
        currentStreakCount: 0,
        longestHitStreak: 0,
        totalHits: 0,
        hitRate: 0,
        ultraHits: 0,
        superHits: 0,
        godPackHits: 0,
        luckStatus: 'Neutral',
        luckStatusColor: 'text-white/60'
      };
    }

    let totalHits = 0;
    let ultraHits = 0;
    let superHits = 0;
    let godPackHits = 0;

    // Track longest hit streak chronologically (older to newer)
    const chronoHistory = [...history].reverse();
    let currentChronoStreak = 0;
    let longestHitStreak = 0;

    chronoHistory.forEach(pack => {
      const isHit = isPackHit(pack);
      if (isHit) {
        totalHits++;
        currentChronoStreak++;
        if (currentChronoStreak > longestHitStreak) {
          longestHitStreak = currentChronoStreak;
        }
      } else {
        currentChronoStreak = 0;
      }

      if (pack.isGodPack) godPackHits++;
      if (isPackUltra(pack)) ultraHits++;
      if (pack.cards.some(c => SUPER_RARITIES.includes(c.rarity) || c.type === 'PIECE')) {
        superHits++;
      }
    });

    // Immediate / Current Streak from index 0 (the latest opened pack)
    const latestIsHit = isPackHit(history[0]);
    let currentStreakCount = 0;

    for (let i = 0; i < history.length; i++) {
      const hit = isPackHit(history[i]);
      if (hit === latestIsHit) {
        currentStreakCount++;
      } else {
        break;
      }
    }

    const currentStreakType = latestIsHit ? ('hot' as const) : ('dry' as const);
    const hitRate = Math.round((totalHits / history.length) * 100);

    // Luck Status description
    let luckStatus = 'Steady';
    let luckStatusColor = 'text-amber-400';

    if (godPackHits > 0 || ultraHits >= 2) {
      luckStatus = 'Blessed';
      luckStatusColor = 'text-amber-300';
    } else if (currentStreakType === 'hot' && currentStreakCount >= 3) {
      luckStatus = 'On Fire!';
      luckStatusColor = 'text-rose-400';
    } else if (hitRate >= 40) {
      luckStatus = 'Hot Streak';
      luckStatusColor = 'text-fuchsia-400';
    } else if (currentStreakType === 'dry' && currentStreakCount >= 5) {
      luckStatus = 'Due for Hit';
      luckStatusColor = 'text-emerald-400';
    } else if (currentStreakType === 'dry' && currentStreakCount >= 3) {
      luckStatus = 'Cooling Down';
      luckStatusColor = 'text-cyan-400';
    }

    return {
      currentStreakType,
      currentStreakCount,
      longestHitStreak,
      totalHits,
      hitRate,
      ultraHits,
      superHits,
      godPackHits,
      luckStatus,
      luckStatusColor
    };
  }, [history]);

  // Filtered packs list
  const filteredHistory = useMemo(() => {
    switch (filter) {
      case 'hits_only':
        return history.filter(isPackHit);
      case 'ultra':
        return history.filter(isPackUltra);
      case 'god':
        return history.filter(p => p.isGodPack);
      case 'all':
      default:
        return history;
    }
  }, [history, filter]);

  // Scroll carousel
  const scroll = (direction: 'left' | 'right') => {
    playSound.click();
    if (scrollContainerRef.current) {
      const amount = 380;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -amount : amount,
        behavior: 'smooth'
      });
    }
  };

  // Jump to pack from streak ribbon
  const handleJumpToPack = (packId: string) => {
    playSound.click();
    setHighlightedPackId(packId);

    const el = packCardRefs.current[packId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    setTimeout(() => {
      setHighlightedPackId(prev => (prev === packId ? null : prev));
    }, 2000);
  };

  return (
    <div id="recent-pack-history-section" className="w-full max-w-5xl bg-[#141418] rounded-2xl border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5">
      {/* HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-fuchsia-500/20 to-indigo-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold uppercase tracking-wider text-white">Recent Pack History</h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold font-mono border border-indigo-500/30">
                {history.length}/50 Packs
              </span>
              <span className="hidden sm:inline-flex text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/10">
                Last 50 Packs
              </span>
            </div>
            <p className="text-xs text-white/50">
              Immediate luck streak tracking and deep inspection across your last 50 opened booster packs.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {/* VIEW MODE TOGGLE */}
          <div className="flex items-center p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setViewMode('carousel');
              }}
              className={`p-1.5 rounded-md text-xs font-mono transition-colors flex items-center gap-1 ${
                viewMode === 'carousel'
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Carousel / Horizontal Scroll View"
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px]">Scroll</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setViewMode('grid');
              }}
              className={`p-1.5 rounded-md text-xs font-mono transition-colors flex items-center gap-1 ${
                viewMode === 'grid'
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Compact Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px]">Grid</span>
            </button>
          </div>

          {/* SCROLL CONTROLS IN CAROUSEL MODE */}
          {viewMode === 'carousel' && history.length > 0 && (
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => scroll('left')}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors"
                title="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll('right')}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors"
                title="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* CLEAR HISTORY BUTTON */}
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playSound.click();
                onClearHistory();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold flex items-center space-x-1 transition-all"
              title="Clear recent pack history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear (50)</span>
            </button>
          )}
        </div>
      </div>

      {/* IMMEDIATE LUCK STREAK ANALYTICS PANEL */}
      {history.length > 0 && (
        <div className="bg-[#0D0D11] border border-white/[0.08] rounded-xl p-3.5 sm:p-4 space-y-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* CURRENT STREAK CARD */}
            <div className={`p-2.5 rounded-lg border flex flex-col justify-between ${
              streakStats.currentStreakType === 'hot'
                ? 'bg-rose-500/10 border-rose-500/30'
                : 'bg-white/[0.03] border-white/[0.06]'
            }`}>
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/50">
                <span>Immediate Streak</span>
                {streakStats.currentStreakType === 'hot' ? (
                  <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                ) : (
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                )}
              </div>
              <div className="mt-1">
                <div className={`text-base sm:text-lg font-mono font-bold ${
                  streakStats.currentStreakType === 'hot' ? 'text-rose-300' : 'text-cyan-300'
                }`}>
                  {streakStats.currentStreakType === 'hot'
                    ? `${streakStats.currentStreakCount} Hit Streak`
                    : `${streakStats.currentStreakCount} Packs Dry`}
                </div>
                <div className="text-[10px] text-white/40 font-mono">
                  {streakStats.currentStreakType === 'hot' ? 'Consecutive SR+ packs' : 'Since last SR+ pull'}
                </div>
              </div>
            </div>

            {/* LUCK STATUS & RATE */}
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/50">
                <span>Luck Gauge</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="mt-1">
                <div className={`text-base sm:text-lg font-mono font-bold ${streakStats.luckStatusColor}`}>
                  {streakStats.luckStatus}
                </div>
                <div className="text-[10px] text-white/40 font-mono">
                  {streakStats.hitRate}% Hit Rate ({streakStats.totalHits}/{history.length})
                </div>
              </div>
            </div>

            {/* LONGEST HIT STREAK */}
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/50">
                <span>Best Hit Streak</span>
                <Award className="w-3.5 h-3.5 text-fuchsia-400" />
              </div>
              <div className="mt-1">
                <div className="text-base sm:text-lg font-mono font-bold text-fuchsia-300">
                  {streakStats.longestHitStreak} Packs
                </div>
                <div className="text-[10px] text-white/40 font-mono">
                  Best streak in last 50
                </div>
              </div>
            </div>

            {/* RARITY HITS SUMMARY */}
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/50">
                <span>High-Tier Pulls</span>
                <Crown className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                {streakStats.godPackHits > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold">
                    {streakStats.godPackHits} God
                  </span>
                )}
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-bold">
                  {streakStats.ultraHits} Ultra
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-300 font-bold">
                  {streakStats.superHits} Super
                </span>
              </div>
            </div>
          </div>

          {/* VISUAL 50-PACK LUCK STREAK TIMELINE RIBBON */}
          <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-white/50">
              <span className="flex items-center gap-1">
                <span>Immediate 50-Pack Timeline:</span>
                <span className="text-white/30">(Click node to inspect pack)</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-amber-300">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
                  <span>Ultra / God</span>
                </span>
                <span className="flex items-center gap-1 text-fuchsia-300">
                  <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                  <span>Super Rare (SR+)</span>
                </span>
                <span className="flex items-center gap-1 text-white/40">
                  <span className="w-2 h-2 rounded-full bg-white/20" />
                  <span>Standard</span>
                </span>
              </div>
            </div>

            {/* INTERACTIVE STREAK STRIP */}
            <div className="flex items-center gap-1 overflow-x-auto py-1.5 px-1 no-scrollbar bg-black/40 rounded-lg border border-white/[0.04]">
              {history.map((pack, idx) => {
                const isUltra = isPackUltra(pack);
                const isHit = isPackHit(pack);
                const isHighlighted = highlightedPackId === pack.id;

                let nodeColor = 'bg-white/10 hover:bg-white/20 text-white/40 border-white/10';
                if (pack.isGodPack) {
                  nodeColor = 'bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-black border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse';
                } else if (isUltra) {
                  nodeColor = 'bg-amber-500/30 hover:bg-amber-500/50 text-amber-200 border-amber-400/50 shadow-[0_0_6px_rgba(245,158,11,0.3)]';
                } else if (isHit) {
                  nodeColor = 'bg-fuchsia-600/30 hover:bg-fuchsia-600/50 text-fuchsia-200 border-fuchsia-500/50';
                }

                return (
                  <button
                    key={`streak-${pack.id}`}
                    type="button"
                    onClick={() => handleJumpToPack(pack.id)}
                    className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-md border text-[9px] font-mono flex items-center justify-center transition-all cursor-pointer ${nodeColor} ${
                      isHighlighted ? 'scale-125 ring-2 ring-amber-400 z-10' : 'hover:scale-110'
                    }`}
                    title={`Pack #${pack.packNumber} [${pack.set.code}] - ${
                      pack.isGodPack
                        ? '★ GOD PACK ★'
                        : pack.topHit
                        ? `${pack.topHit.rarity}: ${pack.topHit.name}`
                        : 'Standard Pack'
                    }`}
                  >
                    {pack.isGodPack ? (
                      <Crown className="w-3.5 h-3.5" />
                    ) : (
                      <span>#{pack.packNumber}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FILTER TABS */}
      {history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setFilter('all');
              }}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors ${
                filter === 'all'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              All Packs ({history.length})
            </button>
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setFilter('hits_only');
              }}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors flex items-center gap-1 ${
                filter === 'hits_only'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3 text-rose-400" />
              <span>Hits Only ({streakStats.totalHits})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setFilter('ultra');
              }}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors flex items-center gap-1 ${
                filter === 'ultra'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Ultra ({streakStats.ultraHits})</span>
            </button>
            {streakStats.godPackHits > 0 && (
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setFilter('god');
                }}
                className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors flex items-center gap-1 ${
                  filter === 'god'
                    ? 'bg-amber-500/30 text-amber-200 border border-amber-400/40 shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Crown className="w-3 h-3 text-amber-400" />
                <span>God Packs ({streakStats.godPackHits})</span>
              </button>
            )}
          </div>

          <div className="text-[11px] font-mono text-white/40">
            Showing <strong className="text-white">{filteredHistory.length}</strong> of{' '}
            <strong className="text-white">{history.length}</strong> packs
          </div>
        </div>
      )}

      {/* EMPTY STATE */}
      {history.length === 0 ? (
        <div className="py-12 px-4 text-center rounded-xl bg-white/[0.02] border border-dashed border-white/10 space-y-2.5">
          <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/30">
            <Package className="w-6 h-6" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">No Recent Packs Opened Yet</h4>
          <p className="text-[11px] text-white/40 max-w-sm mx-auto">
            Tear open or Quick Open booster packs above to start recording your 50-pack history and luck streak in real time!
          </p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl bg-white/[0.02] border border-dashed border-white/10 text-xs text-white/40 font-mono">
          No packs found matching the "{filter}" filter.
        </div>
      ) : (
        /* PACKS CONTAINER (CAROUSEL OR GRID) */
        <div
          ref={scrollContainerRef}
          className={
            viewMode === 'carousel'
              ? 'flex gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth snap-x'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[750px] overflow-y-auto pr-1'
          }
        >
          {filteredHistory.map(pack => {
            const hasUltra = isPackUltra(pack);
            const isHit = isPackHit(pack);
            const isHighlighted = highlightedPackId === pack.id;

            return (
              <div
                key={pack.id}
                ref={el => {
                  packCardRefs.current[pack.id] = el;
                }}
                className={`rounded-xl border p-3.5 flex flex-col justify-between space-y-3 transition-all ${
                  viewMode === 'carousel' ? 'snap-start shrink-0 w-[295px] sm:w-[330px]' : 'w-full'
                } ${
                  isHighlighted
                    ? 'ring-2 ring-amber-400 scale-[1.02] shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                    : ''
                } ${
                  pack.isGodPack
                    ? 'bg-gradient-to-b from-amber-950/20 via-[#111115] to-[#0E0E12] border-amber-500/35 shadow-[0_0_15px_rgba(245,158,11,0.06)]'
                    : hasUltra
                    ? 'bg-gradient-to-b from-amber-950/15 via-[#111115] to-[#0E0E12] border-amber-500/30'
                    : isHit
                    ? 'bg-gradient-to-b from-fuchsia-950/20 via-[#111115] to-[#0E0E12] border-fuchsia-500/25'
                    : 'bg-[#0E0E12] border-white/[0.08] hover:border-white/20'
                }`}
              >
                {/* PACK HEADER ROW */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-300 text-[10px] font-mono font-bold">
                      Pack #{pack.packNumber}
                    </span>
                    {pack.isGodPack && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[9px] font-mono font-black flex items-center gap-0.5">
                        <Crown className="w-2.5 h-2.5 text-amber-400" />
                        <span>GOD</span>
                      </span>
                    )}
                    <span className="text-[10px] font-mono font-bold text-white/80">
                      [{pack.set.code}]
                    </span>
                  </div>

                  <div className="flex items-center space-x-1 text-[10px] font-mono text-white/40">
                    <Clock className="w-3 h-3" />
                    <span>{pack.timestamp}</span>
                  </div>
                </div>

                {/* SET NAME & TOP HIT BANNER */}
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    {pack.set.coverImage && (
                      <img
                        src={pack.set.coverImage}
                        alt={pack.set.name}
                        referrerPolicy="no-referrer"
                        className="w-4 h-7 aspect-[505/1007] object-cover rounded border border-white/10 shrink-0"
                        onError={e => {
                          (e.target as HTMLImageElement).src = getPackCoverArtPlaceholder(pack.set);
                        }}
                      />
                    )}
                    <div className="text-[11px] font-medium text-white/70 truncate">
                      {pack.set.name}
                    </div>
                  </div>

                  {pack.topHit && (
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-white/[0.03] border border-white/[0.06] text-[10px]">
                      <span className="text-white/50 uppercase tracking-wider font-mono text-[9px] flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                        <span>Best Pull:</span>
                      </span>
                      <div className="flex items-center space-x-1 font-mono font-bold truncate max-w-[170px]">
                        <span
                          className={`px-1 py-0.2 rounded text-[9px] ${
                            ULTRA_RARITIES.includes(pack.topHit.rarity)
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : SUPER_RARITIES.includes(pack.topHit.rarity)
                              ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                              : 'bg-white/10 text-white/70'
                          }`}
                        >
                          {pack.topHit.rarity}
                        </span>
                        <span className="text-white truncate">{pack.topHit.name}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* CARDS MINI GRID (4x2) */}
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {pack.cards.map((card, cIdx) => {
                    const isHighRare = ULTRA_RARITIES.includes(card.rarity) || SUPER_RARITIES.includes(card.rarity);
                    return (
                      <div
                        key={`${pack.id}-card-${card.id}-${cIdx}`}
                        onClick={() => {
                          playSound.click();
                          onOpenCardDetails(card);
                        }}
                        className="group/card relative cursor-pointer flex flex-col items-center"
                        title={`${card.name} (${card.code}) - Click to inspect`}
                      >
                        <div className="w-full aspect-[5/7] rounded overflow-hidden border border-white/10 group-hover/card:border-fuchsia-400 group-hover/card:scale-105 transition-all bg-[#09090C] relative shadow-sm">
                          <img
                            src={getWikiCardImageUrl(card)}
                            alt={card.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={e => {
                              (e.target as HTMLImageElement).src = getCardArtPlaceholder(card);
                            }}
                          />
                          {isHighRare && (
                            <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_4px_#fbbf24]" />
                          )}
                        </div>
                        <span
                          className={`mt-0.5 text-[8px] font-mono font-bold leading-none ${
                            ULTRA_RARITIES.includes(card.rarity)
                              ? 'text-amber-300'
                              : SUPER_RARITIES.includes(card.rarity)
                              ? 'text-fuchsia-300'
                              : 'text-white/40'
                          }`}
                        >
                          {card.rarity}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* REVISIT PACK BUTTON */}
                <button
                  type="button"
                  onClick={() => {
                    playSound.click();
                    setSelectedPackForModal(pack);
                  }}
                  className="w-full py-1.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-fuchsia-500/15 border border-white/[0.06] hover:border-fuchsia-500/30 text-white/70 hover:text-white text-[11px] font-bold flex items-center justify-center space-x-1.5 transition-all"
                >
                  <Eye className="w-3 h-3 text-fuchsia-400" />
                  <span>Revisit This Pack</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* REVISIT PACK MODAL (ALL CARDS DETAILED FULL VIEW) */}
      {selectedPackForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#131318] border border-white/[0.08] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* MODAL HEADER */}
            <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#0D0D11]">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">
                      Pack #{selectedPackForModal.packNumber} Revisit
                    </h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/25">
                      {selectedPackForModal.set.code}
                    </span>
                    {selectedPackForModal.isGodPack && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-black flex items-center gap-1">
                        <Crown className="w-3 h-3 text-amber-400" />
                        <span>GOD PACK</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/50">
                    {selectedPackForModal.set.name} • Opened at {selectedPackForModal.timestamp} ({selectedPackForModal.cards.length} Cards)
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  playSound.click();
                  setSelectedPackForModal(null);
                }}
                className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors"
                title="Close Revisit Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MODAL CARDS GRID */}
            <div className="p-4 sm:p-6 overflow-y-auto max-h-[70vh] space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 justify-items-center">
                {selectedPackForModal.cards.map((card, idx) => (
                  <div
                    key={`modal-${selectedPackForModal.id}-${card.id}-${idx}`}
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
                    <div className="mt-1.5 text-center w-full">
                      <span
                        className={`inline-block text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                          ULTRA_RARITIES.includes(card.rarity)
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : SUPER_RARITIES.includes(card.rarity)
                            ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                            : 'text-white/50 bg-white/5'
                        }`}
                      >
                        {card.rarity}
                      </span>
                      <span className="block text-[9px] font-mono text-white/70 truncate mt-0.5 max-w-[90px]">
                        {card.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
