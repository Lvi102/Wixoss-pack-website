import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  Sector
} from 'recharts';
import {
  PieChart as PieIcon,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Zap,
  Flame,
  ShieldCheck,
  Percent,
  Layers,
  BarChart3,
  X,
  Scale
} from 'lucide-react';
import {
  calculateProbabilityDistribution,
  ProbabilityDistributionItem,
  OFFICIAL_RARITY_SPECS
} from '../utils/probabilityAnalytics';
import { playSound } from '../utils/audio';
import { D3ProbabilityBarChart } from './D3ProbabilityBarChart';
import { RechartsStackedBarChart } from './RechartsStackedBarChart';

interface ProbabilityTrackerProps {
  rarityCounts: Record<string, number>;
  totalPacks?: number;
  cardsPerPack?: number;
  setId?: string;
  title?: string;
  subtitle?: string;
  isModal?: boolean;
  onClose?: () => void;
  onNavigateToSimulator?: () => void;
}

export const ProbabilityTracker: React.FC<ProbabilityTrackerProps> = ({
  rarityCounts,
  totalPacks,
  cardsPerPack,
  setId,
  title = 'Visual Probability Tracker',
  subtitle = 'Actual Pulled Rarity Distribution vs Official Takara Tomy Set Drop Rates',
  isModal = false,
  onClose,
  onNavigateToSimulator
}) => {
  // Chart Display Mode: 'stacked-bar' (Recharts Stacked Bar Chart), 'd3-bar' (D3 Grouped Comparative Bar Chart), 'dual' (Side-by-Side Pie), 'concentric' (Concentric Rings), or 'focused' (Single Donut with Switcher)
  const [chartMode, setChartMode] = useState<'stacked-bar' | 'd3-bar' | 'dual' | 'concentric' | 'focused'>('stacked-bar');
  // Rarity Scope: 'all' (All 12 rarities) vs 'hits' (SR+ hits only)
  const [rarityScope, setRarityScope] = useState<'hits' | 'all'>('hits');
  // Focused Chart target in 'focused' mode: 'actual' or 'official'
  const [focusedSource, setFocusedSource] = useState<'actual' | 'official'>('actual');
  // Interactive Hover State
  const [hoveredRarity, setHoveredRarity] = useState<string | null>(null);
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  // Compute probability analytics
  const analytics = useMemo(() => {
    return calculateProbabilityDistribution(rarityCounts, totalPacks);
  }, [rarityCounts, totalPacks]);

  // Data for current scope
  const activeDataset: ProbabilityDistributionItem[] = useMemo(() => {
    const raw = rarityScope === 'hits' ? analytics.hitsOnlyItems : analytics.items;
    // Filter out items with 0 count in actual AND 0 official if any, but keep meaningful slices
    return raw;
  }, [analytics, rarityScope]);

  // Format data for Recharts Pie (Actual Pulled)
  const actualPieData = useMemo(() => {
    return activeDataset
      .filter(item => item.actualCount > 0 || item.actualPercent > 0)
      .map(item => ({
        name: item.label,
        fullName: item.fullName,
        rarity: item.rarity,
        value: item.actualPercent,
        count: item.actualCount,
        color: item.color,
        isHit: item.isHit,
        officialPercent: item.officialPercent,
        deltaPercent: item.deltaPercent,
        odds: item.actualOddsText
      }));
  }, [activeDataset]);

  // Format data for Recharts Pie (Official Expected Rates)
  const officialPieData = useMemo(() => {
    return activeDataset
      .filter(item => item.officialPercent > 0)
      .map(item => ({
        name: item.label,
        fullName: item.fullName,
        rarity: item.rarity,
        value: item.officialPercent,
        expectedCount: item.officialExpectedCount,
        color: item.color,
        isHit: item.isHit,
        officialPercent: item.officialPercent,
        odds: item.dropOddsDescription
      }));
  }, [activeDataset]);

  // Fallback if no cards have been pulled yet
  const hasPulledData = actualPieData.length > 0;

  // Custom active shape for highlighted slices
  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 2}
          outerRadius={outerRadius + 6}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke="#ffffff"
          strokeWidth={2}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 9}
          outerRadius={outerRadius + 11}
          fill={fill}
        />
      </g>
    );
  };

  const containerContent = (
    <div className="space-y-6 text-slate-100">
      {/* 1. HEADER WITH CONTROLS & STATS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-pink-500 text-white shadow-lg shadow-fuchsia-950/40 shrink-0">
            <PieIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <span>{title}</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40">
                Official Rates Comparison
              </span>
            </div>
            <p className="text-xs text-white/50 mt-0.5">{subtitle}</p>
          </div>
        </div>

        {/* CONTROLS: SCOPE & CHART TYPE */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* RARITY SCOPE TOGGLE */}
          <div className="flex items-center bg-[#0A0A0E] p-1 rounded-xl border border-white/10">
            <button
              onClick={() => { setRarityScope('hits'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                rarityScope === 'hits'
                  ? 'bg-gradient-to-r from-amber-600 to-fuchsia-600 text-white shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hits Only (SR+)</span>
            </button>
            <button
              onClick={() => { setRarityScope('all'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                rarityScope === 'all'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Rarities (C–UR)</span>
            </button>
          </div>

          {/* CHART LAYOUT MODE */}
          <div className="flex flex-wrap items-center bg-[#0A0A0E] p-1 rounded-xl border border-white/10 gap-0.5">
            <button
              id="tracker-recharts-stacked-bar-btn"
              onClick={() => { setChartMode('stacked-bar'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
                chartMode === 'stacked-bar'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Recharts Stacked Bar Chart of Rarity Distribution"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Stacked Bar</span>
            </button>
            <button
              id="tracker-d3-bar-mode-btn"
              onClick={() => { setChartMode('d3-bar'); playSound.click(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
                chartMode === 'd3-bar'
                  ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-sm'
                  : 'text-white/40 hover:text-white'
              }`}
              title="D3.js Comparative Bar Chart (Pull Rate vs Official Rates)"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>D3 Bar</span>
            </button>
            <button
              id="tracker-dual-pie-mode-btn"
              onClick={() => { setChartMode('dual'); playSound.click(); }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                chartMode === 'dual'
                  ? 'bg-white/20 text-white font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Side-by-Side Pie Charts"
            >
              Side-by-Side
            </button>
            <button
              id="tracker-concentric-mode-btn"
              onClick={() => { setChartMode('concentric'); playSound.click(); }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                chartMode === 'concentric'
                  ? 'bg-white/20 text-white font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Concentric Rings Donut Chart"
            >
              Nested Donut
            </button>
            <button
              id="tracker-focused-pie-mode-btn"
              onClick={() => { setChartMode('focused'); playSound.click(); }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                chartMode === 'focused'
                  ? 'bg-white/20 text-white font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Single Focused Chart"
            >
              Single Pie
            </button>
          </div>

          {isModal && onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. SUMMARY METRICS & LUCK BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* TOTAL PACKS & CARDS */}
        <div className="bg-[#0D0D11] p-3.5 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block">Packs Sampled</span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-mono font-bold text-white">{analytics.totalPacksEstimated}</span>
              <span className="text-xs text-white/40">packs</span>
            </div>
            <span className="text-[10px] font-mono text-white/50">{analytics.totalCards.toLocaleString()} cards total</span>
          </div>
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* FOIL HITS COUNT & HIT RATE */}
        <div className="bg-[#0D0D11] p-3.5 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block">Actual Foil Hit Rate</span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-mono font-bold text-fuchsia-300">{analytics.actualHitRatePercent}%</span>
              <span className="text-[10px] font-mono text-white/40">of all cards</span>
            </div>
            <span className="text-[10px] font-mono text-white/50">{analytics.totalHitsCount} foil hits pulled</span>
          </div>
          <div className="p-2 rounded-lg bg-fuchsia-500/10 text-fuchsia-400">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        {/* OFFICIAL TARGET HIT RATE */}
        <div className="bg-[#0D0D11] p-3.5 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block">Official Set Hit Rate</span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-mono font-bold text-sky-300">{analytics.officialHitRatePercent}%</span>
              <span className="text-[10px] font-mono text-white/40">theoretical</span>
            </div>
            <span className="text-[10px] text-white/50">
              {setId === 'wx-01' || cardsPerPack === 7
                ? 'Slot 7: LR, SR, Secret (SSR/SCR/SEC), ??? or (C/TK/R/LC)'
                : '1 Hit per Pack (Final Hit Slot)'}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        {/* LUCK INDEX RATING */}
        <div className={`p-3.5 rounded-xl border flex items-center justify-between ${analytics.luckRating.badgeBg}`}>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">RNG Luck Rating</span>
            </div>
            <div className="text-base font-black tracking-wide mt-0.5 truncate">
              {analytics.luckRating.title}
            </div>
            <span className="text-[10px] font-mono opacity-80 block">
              Variance: {analytics.luckRating.diffPercent >= 0 ? `+${analytics.luckRating.diffPercent}%` : `${analytics.luckRating.diffPercent}%`}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-black/30">
            {analytics.luckRating.diffPercent >= 2 ? (
              <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
            ) : analytics.luckRating.diffPercent >= 0 ? (
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            ) : (
              <TrendingDown className="w-5 h-5 text-sky-400" />
            )}
          </div>
        </div>
      </div>

      {/* 3. VISUAL PIE CHART SECTION */}
      <div className="bg-[#0D0D11] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-xl space-y-4">
        
        {/* CHART HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center space-x-2">
            <Percent className="w-4 h-4 text-fuchsia-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {rarityScope === 'hits'
                ? 'Hit & Foil Rarities Distribution (% of Hit Pool)'
                : 'Complete Booster Pack Rarity Breakdown (% of Total Cards)'}
            </h3>
          </div>

          <div className="flex items-center space-x-3 text-xs text-white/50">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 inline-block" />
              <span>Actual Pulled</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              <span>Official Drop Rates</span>
            </span>
          </div>
        </div>

        {/* CHART RENDER */}
        {!hasPulledData ? (
          <div className="py-16 text-center space-y-3">
            <PieIcon className="w-12 h-12 text-white/20 mx-auto" />
            <p className="text-sm font-bold text-white/70 uppercase tracking-wider">No Packs Opened Yet</p>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              Open booster packs, boxes, or cases in the Pack Simulator to record actual pull data and visualize your probability curve!
            </p>
            {onNavigateToSimulator && (
              <button
                onClick={onNavigateToSimulator}
                className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:scale-105 transition-transform"
              >
                Open Simulator Packs
              </button>
            )}
          </div>
        ) : chartMode === 'stacked-bar' ? (
          /* RECHARTS STACKED BAR CHART COMPONENT */
          <RechartsStackedBarChart
            data={activeDataset}
            totalCards={analytics.totalCards}
            totalPacks={analytics.totalPacksEstimated}
            hoveredRarity={hoveredRarity}
            onHoverRarity={setHoveredRarity}
            scope={rarityScope}
          />
        ) : chartMode === 'd3-bar' ? (
          /* D3.JS INTERACTIVE COMPARATIVE BAR CHART */
          <D3ProbabilityBarChart
            data={activeDataset}
            totalCards={analytics.totalCards}
            totalPacks={analytics.totalPacksEstimated}
            hoveredRarity={hoveredRarity}
            onHoverRarity={setHoveredRarity}
            scope={rarityScope}
          />
        ) : chartMode === 'dual' ? (
          /* DUAL SIDE-BY-SIDE PIE CHARTS */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* 1. ACTUAL PULLED PIE */}
            <div className="bg-[#0A0A0E] p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Actual Pulled Distribution
                  </span>
                </div>
                <span className="text-[10px] font-mono text-fuchsia-300 font-bold">
                  {rarityScope === 'hits' ? `${analytics.totalHitsCount} Hits` : `${analytics.totalCards} Cards`}
                </span>
              </div>

              <div className="w-full h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={actualPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={2}
                      activeIndex={activePieIndex !== null ? activePieIndex : undefined}
                      activeShape={renderActiveShape}
                      onMouseEnter={(_, index) => {
                        setActivePieIndex(index);
                        setHoveredRarity(actualPieData[index]?.rarity || null);
                      }}
                      onMouseLeave={() => {
                        setActivePieIndex(null);
                        setHoveredRarity(null);
                      }}
                    >
                      {actualPieData.map((entry, index) => (
                        <Cell
                          key={`actual-cell-${index}`}
                          fill={entry.color}
                          stroke="#0A0A0E"
                          strokeWidth={2}
                          className="transition-all cursor-pointer hover:opacity-90"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip source="actual" />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* PIE LEGEND */}
              <div className="flex flex-wrap justify-center gap-1.5 pt-2 max-w-sm">
                {actualPieData.map((item) => (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredRarity(item.rarity)}
                    onMouseLeave={() => setHoveredRarity(null)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono flex items-center space-x-1 transition-all cursor-pointer border ${
                      hoveredRarity === item.rarity
                        ? 'bg-white/20 border-white/40 scale-105'
                        : 'bg-white/5 border-transparent text-white/70'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-bold">{item.name}:</span>
                    <span className="text-white font-semibold">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. OFFICIAL SET RATES PIE */}
            <div className="bg-[#0A0A0E] p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Official Set Rates (Takara Tomy)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-sky-300 font-bold">100% Theoretical</span>
              </div>

              <div className="w-full h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={officialPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={2}
                      onMouseEnter={(_, index) => {
                        setHoveredRarity(officialPieData[index]?.rarity || null);
                      }}
                      onMouseLeave={() => {
                        setHoveredRarity(null);
                      }}
                    >
                      {officialPieData.map((entry, index) => (
                        <Cell
                          key={`official-cell-${index}`}
                          fill={entry.color}
                          opacity={0.85}
                          stroke="#0A0A0E"
                          strokeWidth={2}
                          className="transition-all cursor-pointer hover:opacity-100"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip source="official" />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* PIE LEGEND */}
              <div className="flex flex-wrap justify-center gap-1.5 pt-2 max-w-sm">
                {officialPieData.map((item) => (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredRarity(item.rarity)}
                    onMouseLeave={() => setHoveredRarity(null)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono flex items-center space-x-1 transition-all cursor-pointer border ${
                      hoveredRarity === item.rarity
                        ? 'bg-white/20 border-white/40 scale-105'
                        : 'bg-white/5 border-transparent text-white/70'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-bold">{item.name}:</span>
                    <span className="text-white font-semibold">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : chartMode === 'concentric' ? (
          /* CONCENTRIC NESTED DONUT: OUTER = ACTUAL, INNER = OFFICIAL */
          <div className="bg-[#0A0A0E] p-4 sm:p-6 rounded-xl border border-white/5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Outer Ring: Actual Pulled (%) • Inner Ring: Official Expected (%)
              </span>
              <span className="text-[10px] font-mono text-white/40">Synchronized Concentric Donut</span>
            </div>

            <div className="w-full h-80 sm:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {/* INNER RING: OFFICIAL RATES */}
                  <Pie
                    data={officialPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={1}
                    opacity={0.7}
                    onMouseEnter={(_, index) => setHoveredRarity(officialPieData[index]?.rarity || null)}
                    onMouseLeave={() => setHoveredRarity(null)}
                  >
                    {officialPieData.map((entry, index) => (
                      <Cell key={`inner-${index}`} fill={entry.color} stroke="#0A0A0E" strokeWidth={2} />
                    ))}
                  </Pie>

                  {/* OUTER RING: ACTUAL PULLED */}
                  <Pie
                    data={actualPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={85}
                    outerRadius={120}
                    paddingAngle={2}
                    activeIndex={activePieIndex !== null ? activePieIndex : undefined}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, index) => {
                      setActivePieIndex(index);
                      setHoveredRarity(actualPieData[index]?.rarity || null);
                    }}
                    onMouseLeave={() => {
                      setActivePieIndex(null);
                      setHoveredRarity(null);
                    }}
                  >
                    {actualPieData.map((entry, index) => (
                      <Cell key={`outer-${index}`} fill={entry.color} stroke="#0A0A0E" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip source="both" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {activeDataset.map(item => (
                <div
                  key={item.rarity}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono border flex items-center space-x-1.5 ${
                    hoveredRarity === item.rarity ? 'bg-white/20 border-white/40' : 'bg-white/5 border-transparent'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-bold text-white">{item.label}</span>
                  <span className="text-fuchsia-300 font-semibold">{item.actualPercent}% act</span>
                  <span className="text-white/40">/</span>
                  <span className="text-sky-300">{item.officialPercent}% exp</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* SINGLE FOCUSED PIE */
          <div className="bg-[#0A0A0E] p-4 sm:p-6 rounded-xl border border-white/5 flex flex-col items-center">
            <div className="flex items-center space-x-2 mb-4 bg-[#141418] p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setFocusedSource('actual')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  focusedSource === 'actual' ? 'bg-fuchsia-600 text-white shadow' : 'text-white/50 hover:text-white'
                }`}
              >
                Actual Pulled Distribution ({analytics.totalCards} cards)
              </button>
              <button
                onClick={() => setFocusedSource('official')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  focusedSource === 'official' ? 'bg-sky-600 text-white shadow' : 'text-white/50 hover:text-white'
                }`}
              >
                Official Drop Rates (100% Target)
              </button>
            </div>

            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={focusedSource === 'actual' ? actualPieData : officialPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={110}
                    paddingAngle={2}
                    activeIndex={activePieIndex !== null ? activePieIndex : undefined}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, index) => setActivePieIndex(index)}
                    onMouseLeave={() => setActivePieIndex(null)}
                  >
                    {(focusedSource === 'actual' ? actualPieData : officialPieData).map((entry, index) => (
                      <Cell key={`focused-${index}`} fill={entry.color} stroke="#0A0A0E" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip source={focusedSource} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* 4. PROBABILITY COMPARISON TABLE */}
      <div className="bg-[#0D0D11] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-fuchsia-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Probability Variance & Odds Breakdown Table
            </h3>
          </div>
          <span className="text-[11px] font-mono text-white/50">
            {activeDataset.length} rarities tracked in active scope
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-[10px] text-white/40 uppercase tracking-wider">
                <th className="py-2.5 px-3">Rarity</th>
                <th className="py-2.5 px-3 text-right">Actual Count</th>
                <th className="py-2.5 px-3 text-right">Actual Pull %</th>
                <th className="py-2.5 px-3 text-right">Official Rate %</th>
                <th className="py-2.5 px-3 text-right">Rate Variance (Delta)</th>
                <th className="py-2.5 px-3 text-right">Official Drop Odds</th>
                <th className="py-2.5 px-3 text-right">Actual Pull Frequency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[11px]">
              {activeDataset.map((item) => {
                const isOver = item.deltaPercent > 0;
                const isUnder = item.deltaPercent < 0;
                const isHighlighted = hoveredRarity === item.rarity;

                return (
                  <tr
                    key={item.rarity}
                    onMouseEnter={() => setHoveredRarity(item.rarity)}
                    onMouseLeave={() => setHoveredRarity(null)}
                    className={`transition-colors ${
                      isHighlighted ? 'bg-white/10' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span
                          className="font-bold font-mono px-1.5 py-0.2 rounded text-xs"
                          style={{
                            color: item.color,
                            backgroundColor: `${item.color}15`,
                            border: `1px solid ${item.color}40`
                          }}
                        >
                          {item.label}
                        </span>
                        <span className="text-white/60 font-sans text-xs hidden md:inline truncate max-w-[160px]">
                          {item.fullName}
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right font-bold text-white">
                      {item.actualCount.toLocaleString()} <span className="text-[10px] text-white/40 font-normal">cards</span>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <div className="w-12 bg-white/10 h-1.5 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, item.actualPercent * 2)}%`,
                              backgroundColor: item.color
                            }}
                          />
                        </div>
                        <span className="font-bold text-white">{item.actualPercent.toFixed(2)}%</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right text-sky-300 font-semibold">
                      {item.officialPercent.toFixed(2)}%
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.deltaPercent === 0
                            ? 'bg-slate-800 text-slate-300 border-white/10'
                            : isOver
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        <span>
                          {isOver && '+'}
                          {item.deltaPercent.toFixed(2)}%
                        </span>
                        <span className="text-[9px] font-normal opacity-70">
                          {isOver ? 'Over' : isUnder ? 'Under' : 'Exact'}
                        </span>
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right text-white/50 text-[10px] font-sans">
                      {item.dropOddsDescription}
                    </td>

                    <td className="py-2.5 px-3 text-right font-bold text-fuchsia-300 text-[10px]">
                      {item.actualOddsText}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
        <div className="bg-[#131318] border border-white/[0.08] rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl space-y-6">
          {containerContent}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#131318] p-5 sm:p-6 rounded-2xl border border-white/[0.08] shadow-xl animate-fade-in">
      {containerContent}
    </div>
  );
};

// Custom Pie Tooltip Component
const CustomPieTooltip: React.FC<{ active?: boolean; payload?: any[]; source?: string }> = ({
  active,
  payload,
  source = 'actual'
}) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    if (!data) return null;

    return (
      <div className="bg-[#16161D] p-3 rounded-xl border border-white/20 shadow-2xl space-y-2 font-sans z-50 text-xs min-w-[210px]">
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
            <span className="font-bold text-white text-sm">{data.name}</span>
          </div>
          <span
            className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: `${data.color}25`,
              color: data.color,
              border: `1px solid ${data.color}50`
            }}
          >
            {data.rarity}
          </span>
        </div>

        <div className="space-y-1 font-mono text-[11px]">
          {data.count !== undefined && (
            <div className="flex items-center justify-between text-white/80">
              <span className="text-white/50">Cards Pulled:</span>
              <strong className="text-white text-xs">{data.count}</strong>
            </div>
          )}

          <div className="flex items-center justify-between text-white/90">
            <span className="text-white/50">Actual Share:</span>
            <strong className="text-fuchsia-300 text-xs">{data.value}%</strong>
          </div>

          {data.officialPercent !== undefined && (
            <div className="flex items-center justify-between text-white/70">
              <span className="text-white/50">Official Rate:</span>
              <strong className="text-sky-300">{data.officialPercent}%</strong>
            </div>
          )}

          {data.deltaPercent !== undefined && (
            <div className="flex items-center justify-between pt-1 border-t border-white/10">
              <span className="text-white/50">Delta vs Official:</span>
              <span
                className={`font-bold ${
                  data.deltaPercent > 0
                    ? 'text-emerald-400'
                    : data.deltaPercent < 0
                    ? 'text-rose-400'
                    : 'text-slate-300'
                }`}
              >
                {data.deltaPercent > 0 ? `+${data.deltaPercent}%` : `${data.deltaPercent}%`}
              </span>
            </div>
          )}

          {data.odds && (
            <div className="text-[10px] font-sans text-white/40 pt-1 border-t border-white/5">
              Odds: {data.odds}
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};
