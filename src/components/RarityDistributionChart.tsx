import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Sector
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Flame,
  BarChart3,
  Zap,
  PieChart as PieIcon
} from 'lucide-react';
import { WixossCard } from '../types/wixoss';
import { calculateProbabilityDistribution } from '../utils/probabilityAnalytics';
import { playSound } from '../utils/audio';

interface RarityDistributionChartProps {
  rarityCounts: Record<string, number>;
  totalPacks: number;
  simulationType: 'box' | 'case';
  topHits: WixossCard[];
}

export const RarityDistributionChart: React.FC<RarityDistributionChartProps> = ({
  rarityCounts,
  totalPacks,
  simulationType,
  topHits
}) => {
  // Toggle between Pie Chart (Percentage Distribution %) and Bar Chart (Count vs Expected)
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  // Toggle between viewing all rarities or focusing on high-rarity hits
  const [viewScope, setViewScope] = useState<'hits' | 'all'>('hits');
  // Pie chart active slice highlight
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);
  const [hoveredRarity, setHoveredRarity] = useState<string | null>(null);

  // Compute theoretical probability analytics
  const analytics = useMemo(() => {
    return calculateProbabilityDistribution(rarityCounts, totalPacks);
  }, [rarityCounts, totalPacks]);

  // Compute theoretical expected values based on authentic WIXOSS rate specs
  const chartData = useMemo(() => {
    const isBox = simulationType === 'box';
    const hasPIInSimulation = (rarityCounts.PI || 0) > 0;
    const hasDiRInSimulation = (rarityCounts.DiR || 0) > 0;
    const hasSSRInSimulation = (rarityCounts.SSR || 0) > 0;
    const hasURInSimulation = (rarityCounts.UR || 0) > 0 || (rarityCounts.UAR || 0) > 0;

    const isRecollectSSR = topHits.some(c => c.code.includes('WX24-P1')) || (rarityCounts.SSR || 0) >= 1;
    const expected = {
      SCR: isBox ? 1.0 : 7.5,
      SSR: isRecollectSSR ? (isBox ? 2.0 : 32.0) : (isBox ? 0.25 : 3.0),
      UR: isBox ? 0.25 : 4.0,
      UAR: isBox ? 0.08 : 1.0,
      DiR: isBox ? 0.15 : 2.0,
      SLR: isBox ? 2.0 : 32.0,
      FAR: isBox ? 4.0 : 64.0,
      LRe: isBox ? 0.25 : 4.5,
      PI: hasPIInSimulation ? (isBox ? 3.0 : 30.0) : 0,
      LR: isBox ? 5.0 : 80.0,
      SR: isBox ? 5.0 : 80.0,
      LC: totalPacks * 1.0,
      R: totalPacks * 2.0,
      TK: totalPacks * 0.2,
      C: totalPacks * 3.8
    };

    const definitions = [
      {
        rarity: 'SCR',
        label: 'SCR / SEC',
        fullName: 'Secret Rare (SCR / SEC)',
        color: '#F59E0B',
        expected: expected.SCR,
        actual: (rarityCounts.SCR || 0) + (rarityCounts.SEC || 0),
        isHit: true
      },
      ...(hasSSRInSimulation ? [{
        rarity: 'SSR',
        label: 'SSR',
        fullName: 'Special Super Rare',
        color: '#F43F5E',
        expected: expected.SSR,
        actual: rarityCounts.SSR || 0,
        isHit: true
      }] : []),
      ...(hasDiRInSimulation ? [{
        rarity: 'DiR',
        label: 'DiR',
        fullName: 'Diva Rare (DiR)',
        color: '#EF4444',
        expected: expected.DiR,
        actual: rarityCounts.DiR || 0,
        isHit: true
      }] : []),
      ...(hasURInSimulation ? [{
        rarity: 'UR',
        label: 'UR / 10th',
        fullName: 'Utopian Rare / 10th Gold',
        color: '#FBBF24',
        expected: expected.UR,
        actual: (rarityCounts.UR || 0) + (rarityCounts.LRP || 0),
        isHit: true
      }] : []),
      ...((rarityCounts.UAR || 0) > 0 ? [{
        rarity: 'UAR',
        label: 'UAR',
        fullName: 'Ultra Art Rare',
        color: '#F472B6',
        expected: expected.UAR,
        actual: rarityCounts.UAR || 0,
        isHit: true
      }] : []),
      ...((rarityCounts.LRe || 0) > 0 ? [{
        rarity: 'LRe',
        label: 'LRe',
        fullName: 'LRIG Rare Extra',
        color: '#D946EF',
        expected: expected.LRe,
        actual: rarityCounts.LRe || 0,
        isHit: true
      }] : []),
      ...((rarityCounts.SLR || 0) > 0 ? [{
        rarity: 'SLR',
        label: 'SLR',
        fullName: 'Super LRIG Rare (SLR)',
        color: '#E879F9',
        expected: expected.SLR,
        actual: rarityCounts.SLR || 0,
        isHit: true
      }] : []),
      ...((rarityCounts.FAR || 0) > 0 ? [{
        rarity: 'FAR',
        label: 'FAR',
        fullName: 'Frame Rare (FAR)',
        color: '#FB7185',
        expected: expected.FAR,
        actual: rarityCounts.FAR || 0,
        isHit: true
      }] : []),
      ...(hasPIInSimulation ? [{
        rarity: 'PI',
        label: 'PI',
        fullName: 'Piece Rare (PI)',
        color: '#FB7185',
        expected: expected.PI,
        actual: rarityCounts.PI || 0,
        isHit: true
      }] : []),
      {
        rarity: 'LR',
        label: 'LR',
        fullName: 'LRIG Rare',
        color: '#A855F7',
        expected: expected.LR,
        actual: rarityCounts.LR || 0,
        isHit: true
      },
      {
        rarity: 'SR',
        label: 'SR',
        fullName: 'Super Rare',
        color: '#3B82F6',
        expected: expected.SR,
        actual: (rarityCounts.SR || 0) + (rarityCounts.SRP || 0),
        isHit: true
      },
      {
        rarity: 'LC',
        label: 'LC',
        fullName: 'LRIG Common',
        color: '#8B5CF6',
        expected: expected.LC,
        actual: rarityCounts.LC || 0,
        isHit: false
      },
      {
        rarity: 'R',
        label: 'R',
        fullName: 'Rare',
        color: '#06B6D4',
        expected: expected.R,
        actual: rarityCounts.R || 0,
        isHit: false
      },
      {
        rarity: 'TK',
        label: 'TK',
        fullName: 'Token / Craft / Coin',
        color: '#14B8A6',
        expected: expected.TK,
        actual: rarityCounts.TK || 0,
        isHit: false
      },
      {
        rarity: 'C',
        label: 'C',
        fullName: 'Common',
        color: '#64748B',
        expected: expected.C,
        actual: rarityCounts.C || 0,
        isHit: false
      }
    ];

    return definitions.map(d => {
      const delta = Number((d.actual - d.expected).toFixed(2));
      const deltaPercent = d.expected > 0 ? Number(((d.actual - d.expected) / d.expected * 100).toFixed(1)) : 0;
      return {
        ...d,
        delta,
        deltaPercent,
        expectedFormatted: Number(d.expected.toFixed(2))
      };
    });
  }, [rarityCounts, totalPacks, simulationType]);

  // Calculate Luck Index Rating
  const luckAnalysis = useMemo(() => {
    const weights: Record<string, number> = {
      UR: 50,
      UAR: 35,
      LRe: 18,
      PI: 12,
      LR: 8,
      SR: 3,
      LC: 1,
      R: 0.5,
      TK: 0.2,
      C: 0.1
    };

    let actualScore = 0;
    let expectedScore = 0;

    chartData.forEach(item => {
      const w = weights[item.rarity] || 1;
      actualScore += item.actual * w;
      expectedScore += item.expected * w;
    });

    const diffPercent = expectedScore > 0 ? ((actualScore - expectedScore) / expectedScore) * 100 : 0;

    let rating: { title: string; desc: string; color: string; bg: string; icon: React.ReactNode };

    if (diffPercent >= 25) {
      rating = {
        title: 'GOD TIER PULL',
        desc: `Incredible fortune! Pulled +${diffPercent.toFixed(1)}% above theoretical expected value.`,
        color: 'text-amber-300',
        bg: 'bg-gradient-to-r from-amber-950/60 via-amber-900/30 to-amber-950/60 border-amber-500/40 shadow-amber-500/10',
        icon: <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
      };
    } else if (diffPercent >= 8) {
      rating = {
        title: 'LUCKY HIT',
        desc: `Great roll! Yielded +${diffPercent.toFixed(1)}% extra rare card value.`,
        color: 'text-emerald-300',
        bg: 'bg-gradient-to-r from-emerald-950/60 via-emerald-900/30 to-emerald-950/60 border-emerald-500/40 shadow-emerald-500/10',
        icon: <TrendingUp className="w-5 h-5 text-emerald-400" />
      };
    } else if (diffPercent >= -8) {
      rating = {
        title: 'ON-RATE (BALANCED)',
        desc: `Fair distribution matching authentic WIXOSS booster rates closely (${diffPercent > 0 ? '+' : ''}${diffPercent.toFixed(1)}%).`,
        color: 'text-indigo-300',
        bg: 'bg-gradient-to-r from-indigo-950/60 via-indigo-900/30 to-indigo-950/60 border-indigo-500/40 shadow-indigo-500/10',
        icon: <Zap className="w-5 h-5 text-indigo-400" />
      };
    } else {
      rating = {
        title: 'BELOW AVERAGE',
        desc: `Slightly cold box (${diffPercent.toFixed(1)}% vs expected). Better luck on the next box!`,
        color: 'text-sky-300',
        bg: 'bg-gradient-to-r from-sky-950/60 via-slate-900/40 to-sky-950/60 border-sky-500/40 shadow-sky-500/10',
        icon: <TrendingDown className="w-5 h-5 text-sky-400" />
      };
    }

    return {
      actualScore: actualScore.toFixed(1),
      expectedScore: expectedScore.toFixed(1),
      diffPercent: diffPercent.toFixed(1),
      rating
    };
  }, [chartData]);

  const filteredData = viewScope === 'hits' ? chartData.filter(d => d.isHit) : chartData;

  // Active dataset for Probability Pie representation
  const probabilityItems = viewScope === 'hits' ? analytics.hitsOnlyItems : analytics.items;

  const actualPieData = useMemo(() => {
    return probabilityItems
      .filter(item => item.actualCount > 0 || item.actualPercent > 0)
      .map(item => ({
        name: item.label,
        fullName: item.fullName,
        rarity: item.rarity,
        value: item.actualPercent,
        count: item.actualCount,
        color: item.color,
        officialPercent: item.officialPercent,
        deltaPercent: item.deltaPercent,
        odds: item.actualOddsText
      }));
  }, [probabilityItems]);

  const officialPieData = useMemo(() => {
    return probabilityItems
      .filter(item => item.officialPercent > 0)
      .map(item => ({
        name: item.label,
        fullName: item.fullName,
        rarity: item.rarity,
        value: item.officialPercent,
        color: item.color,
        officialPercent: item.officialPercent,
        odds: item.dropOddsDescription
      }));
  }, [probabilityItems]);

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 2}
          outerRadius={outerRadius + 5}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke="#ffffff"
          strokeWidth={2}
        />
      </g>
    );
  };

  return (
    <div className="bg-[#141418] p-5 sm:p-6 rounded-xl border border-white/10 shadow-xl space-y-6">
      {/* HEADER WITH TITLE & CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            {chartType === 'pie' ? (
              <PieIcon className="w-5 h-5 text-fuchsia-400" />
            ) : (
              <BarChart3 className="w-5 h-5 text-fuchsia-400" />
            )}
            <h3 className="text-base font-bold uppercase tracking-wider text-white">
              {chartType === 'pie'
                ? 'Visual Probability Distribution (% vs Official Rates)'
                : 'Pull Distribution vs Theoretical Drop Rates'}
            </h3>
          </div>
          <p className="text-xs text-white/50 mt-0.5">
            Compare actual cards pulled against official WIXOSS booster box mathematical probabilities.
          </p>
        </div>

        {/* CONTROLS: CHART TYPE & SCOPE */}
        <div className="flex flex-wrap items-center gap-2">
          {/* CHART TYPE SELECTOR */}
          <div className="flex items-center bg-[#0F0F12] p-1 rounded-lg border border-white/10">
            <button
              onClick={() => { setChartType('pie'); playSound.click(); }}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1.5 ${
                chartType === 'pie'
                  ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5" />
              <span>Pie Chart (%)</span>
            </button>
            <button
              onClick={() => { setChartType('bar'); playSound.click(); }}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1.5 ${
                chartType === 'bar'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Bar Chart</span>
            </button>
          </div>

          {/* VIEW SCOPE TABS */}
          <div className="flex items-center bg-[#0F0F12] p-1 rounded-lg border border-white/10">
            <button
              onClick={() => { setViewScope('hits'); playSound.click(); }}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                viewScope === 'hits'
                  ? 'bg-fuchsia-600 text-white shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Hits Only (SR+)
            </button>
            <button
              onClick={() => { setViewScope('all'); playSound.click(); }}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                viewScope === 'all'
                  ? 'bg-fuchsia-600 text-white shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              All Rarities (C–UR)
            </button>
          </div>
        </div>
      </div>

      {/* LUCK INDEX METRICS BANNER */}
      <div className={`p-4 rounded-xl border shadow-lg ${luckAnalysis.rating.bg} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
            {luckAnalysis.rating.icon}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                Box Luck Rating:
              </span>
              <span className={`text-xs font-black uppercase tracking-wider ${luckAnalysis.rating.color}`}>
                {luckAnalysis.rating.title}
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              {luckAnalysis.rating.desc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right self-end sm:self-auto shrink-0">
          <div className="bg-black/30 px-3 py-1.5 rounded border border-white/10 text-center">
            <span className="text-[9px] uppercase tracking-widest text-white/40 block">Luck Variance</span>
            <span className={`text-sm font-mono font-bold ${Number(luckAnalysis.diffPercent) >= 0 ? 'text-emerald-400' : 'text-sky-300'}`}>
              {Number(luckAnalysis.diffPercent) >= 0 ? `+${luckAnalysis.diffPercent}%` : `${luckAnalysis.diffPercent}%`}
            </span>
          </div>
          <div className="bg-black/30 px-3 py-1.5 rounded border border-white/10 text-center">
            <span className="text-[9px] uppercase tracking-widest text-white/40 block">Total Hits</span>
            <span className="text-sm font-mono font-bold text-fuchsia-300">
              {topHits.length} Cards
            </span>
          </div>
        </div>
      </div>

      {/* MAIN VISUALIZATION: PIE CHART (PROBABILITY PERCENTAGES) OR BAR CHART */}
      {chartType === 'pie' ? (
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* PIE 1: ACTUAL PULLED PERCENTAGE DISTRIBUTION */}
            <div className="bg-[#0D0D11] p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Actual Pulled Percentage (%)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-fuchsia-300 font-bold">
                  {viewScope === 'hits' ? `${analytics.totalHitsCount} Hits` : `${analytics.totalCards} Cards`}
                </span>
              </div>

              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={actualPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={80}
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
                          key={`act-${index}`}
                          fill={entry.color}
                          stroke="#0D0D11"
                          strokeWidth={2}
                          className="cursor-pointer transition-all hover:opacity-90"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {actualPieData.map(item => (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredRarity(item.rarity)}
                    onMouseLeave={() => setHoveredRarity(null)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center space-x-1 border transition-all ${
                      hoveredRarity === item.rarity ? 'bg-white/20 border-white/40' : 'bg-white/5 border-transparent text-white/70'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-bold">{item.name}:</span>
                    <span className="text-white">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* PIE 2: OFFICIAL TAKARA TOMY DROP RATES */}
            <div className="bg-[#0D0D11] p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Official Set Rates (Takara Tomy)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-sky-300 font-bold">100% Rate Model</span>
              </div>

              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={officialPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={80}
                      paddingAngle={2}
                      onMouseEnter={(_, index) => setHoveredRarity(officialPieData[index]?.rarity || null)}
                      onMouseLeave={() => setHoveredRarity(null)}
                    >
                      {officialPieData.map((entry, index) => (
                        <Cell
                          key={`off-${index}`}
                          fill={entry.color}
                          opacity={0.85}
                          stroke="#0D0D11"
                          strokeWidth={2}
                          className="cursor-pointer transition-all hover:opacity-100"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip isOfficial={true} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {officialPieData.map(item => (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredRarity(item.rarity)}
                    onMouseLeave={() => setHoveredRarity(null)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center space-x-1 border transition-all ${
                      hoveredRarity === item.rarity ? 'bg-white/20 border-white/40' : 'bg-white/5 border-transparent text-white/70'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-bold">{item.name}:</span>
                    <span className="text-white">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* BAR CHART (COUNT VS THEORETICAL EXPECTED) */
        <div className="w-full h-72 sm:h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredData}
              margin={{ top: 20, right: 20, left: -10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 700 }}
                axisLine={{ stroke: '#ffffff20' }}
                tickLine={{ stroke: '#ffffff20' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#ffffff20' }}
                tickLine={{ stroke: '#ffffff20' }}
                allowDecimals={true}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: 10 }}
                formatter={(value) => (
                  <span className="text-xs text-white/80 font-bold ml-1 mr-3">
                    {value === 'actual' ? 'Actual Pulled Cards' : 'Theoretical Expected (Official Rate)'}
                  </span>
                )}
              />
              <Bar
                dataKey="actual"
                name="actual"
                fill="#d946ef"
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
              />
              <Bar
                dataKey="expectedFormatted"
                name="expectedFormatted"
                fill="#38bdf8"
                opacity={0.4}
                stroke="#38bdf8"
                strokeWidth={1}
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* DETAILED STATS TABLE MINI-GRID WITH RATE PROBABILITY COMPARISON */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 pt-2 border-t border-white/5">
        {probabilityItems.map((item) => {
          const isPositive = item.deltaPercent >= 0;
          const isHighlighted = hoveredRarity === item.rarity;

          return (
            <div
              key={item.rarity}
              onMouseEnter={() => setHoveredRarity(item.rarity)}
              onMouseLeave={() => setHoveredRarity(null)}
              className={`bg-[#0F0F12] p-2.5 rounded-lg border transition-all flex flex-col justify-between ${
                isHighlighted ? 'border-white/40 bg-white/10' : 'border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-black font-mono" style={{ color: item.color }}>
                  {item.label}
                </span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                  item.deltaPercent === 0
                    ? 'bg-slate-800 text-slate-300'
                    : isPositive
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-950/80 text-rose-300 border border-rose-500/30'
                }`}>
                  {isPositive && item.deltaPercent > 0 ? `+${item.deltaPercent}%` : `${item.deltaPercent}%`}
                </span>
              </div>

              <div className="space-y-0.5 text-[11px] font-mono">
                <div className="flex items-baseline justify-between">
                  <span className="text-white/40 text-[10px]">Actual %:</span>
                  <span className="text-white font-bold">{item.actualPercent}%</span>
                </div>
                <div className="flex items-baseline justify-between text-[10px]">
                  <span className="text-white/40">Official %:</span>
                  <span className="text-sky-300">{item.officialPercent}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Custom Tooltip component for Recharts Bar Chart
interface TooltipPayload {
  payload?: {
    rarity: string;
    label: string;
    fullName: string;
    color: string;
    actual: number;
    expectedFormatted: number;
    delta: number;
    deltaPercent: number;
  };
}

const CustomTooltip: React.FC<{ active?: boolean; payload?: TooltipPayload[] }> = ({
  active,
  payload
}) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    if (!data) return null;

    const isPositive = data.delta >= 0;

    return (
      <div className="bg-[#18181D] p-3 rounded-lg border border-white/20 shadow-2xl space-y-2 font-sans z-50 text-xs min-w-[200px]">
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <div className="flex items-center space-x-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-white text-sm">{data.fullName}</span>
          </div>
          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-fuchsia-300">
            {data.label}
          </span>
        </div>

        <div className="space-y-1 font-mono text-[11px]">
          <div className="flex items-center justify-between text-white/80">
            <span>Actual Pulled:</span>
            <strong className="text-fuchsia-400 text-sm">{data.actual}</strong>
          </div>
          <div className="flex items-center justify-between text-white/60">
            <span>Theoretical Expected:</span>
            <strong className="text-sky-300">{data.expectedFormatted}</strong>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-white/10">
            <span className="text-white/60">Variance (Delta):</span>
            <span className={`font-bold ${isPositive && data.delta > 0 ? 'text-emerald-400' : data.delta < 0 ? 'text-rose-400' : 'text-slate-300'}`}>
              {isPositive && data.delta > 0 ? `+${data.delta}` : data.delta}
              {data.expectedFormatted > 0 && ` (${isPositive ? '+' : ''}${data.deltaPercent}%)`}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Custom Tooltip component for Recharts Pie Chart
const CustomPieTooltip: React.FC<{ active?: boolean; payload?: any[]; isOfficial?: boolean }> = ({
  active,
  payload,
  isOfficial = false
}) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    if (!data) return null;

    return (
      <div className="bg-[#18181D] p-3 rounded-lg border border-white/20 shadow-2xl space-y-1.5 font-sans z-50 text-xs min-w-[210px]">
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
            <span className="font-bold text-white text-sm">{data.name}</span>
          </div>
          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-fuchsia-300">
            {data.rarity}
          </span>
        </div>

        <div className="space-y-1 font-mono text-[11px]">
          {data.count !== undefined && (
            <div className="flex items-center justify-between text-white/80">
              <span>Cards Pulled:</span>
              <strong className="text-white">{data.count}</strong>
            </div>
          )}
          <div className="flex items-center justify-between text-white/90">
            <span>{isOfficial ? 'Official Rate %:' : 'Actual Share %:'}</span>
            <strong className="text-fuchsia-300">{data.value}%</strong>
          </div>
          {data.officialPercent !== undefined && !isOfficial && (
            <div className="flex items-center justify-between text-white/60">
              <span>Official Rate %:</span>
              <strong className="text-sky-300">{data.officialPercent}%</strong>
            </div>
          )}
          {data.deltaPercent !== undefined && !isOfficial && (
            <div className="flex items-center justify-between pt-1 border-t border-white/10">
              <span className="text-white/60">Variance:</span>
              <span className={`font-bold ${data.deltaPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {data.deltaPercent >= 0 ? `+${data.deltaPercent}%` : `${data.deltaPercent}%`}
              </span>
            </div>
          )}
          {data.odds && (
            <div className="text-[10px] text-white/50 pt-1 border-t border-white/5">
              Odds: {data.odds}
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};
