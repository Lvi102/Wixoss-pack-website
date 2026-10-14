import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import { ProbabilityDistributionItem } from '../utils/probabilityAnalytics';
import {
  BarChart2,
  Percent,
  Layers,
  Info
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface RechartsStackedBarChartProps {
  data: ProbabilityDistributionItem[];
  totalCards: number;
  totalPacks: number;
  hoveredRarity?: string | null;
  onHoverRarity?: (rarity: string | null) => void;
  scope?: 'hits' | 'all';
}

type ViewType = 'comparative-100' | 'by-rarity';

export const RechartsStackedBarChart: React.FC<RechartsStackedBarChartProps> = ({
  data,
  totalCards,
  totalPacks,
  hoveredRarity = null,
  onHoverRarity,
  scope = 'hits'
}) => {
  const [viewType, setViewType] = useState<ViewType>('comparative-100');
  const [activeBarKey, setActiveBarKey] = useState<string | null>(null);

  // Filter items that have either actual pulls or expected rates
  const validItems = useMemo(() => {
    return data.filter(d => (d.actualCount > 0 || d.officialPercent > 0));
  }, [data]);

  // Compute 100% normalized pool distribution for comparative stacked bar
  const comparative100Data = useMemo(() => {
    const actualEntry: Record<string, any> = {
      category: 'Actual Pulled',
      label: `Actual Pulled (${totalCards.toLocaleString()} cards)`
    };
    const officialEntry: Record<string, any> = {
      category: 'Official Rates',
      label: 'Official Target Rates'
    };

    const totalActualScopePercent = validItems.reduce((acc, it) => acc + (it.actualPercent || 0), 0) || 1;
    const totalOfficialScopePercent = validItems.reduce((acc, it) => acc + (it.officialPercent || 0), 0) || 1;

    validItems.forEach(item => {
      const normActual = scope === 'hits'
        ? Number(((item.actualPercent / totalActualScopePercent) * 100).toFixed(2))
        : Number(item.actualPercent.toFixed(2));

      const normOfficial = scope === 'hits'
        ? Number(((item.officialPercent / totalOfficialScopePercent) * 100).toFixed(2))
        : Number(item.officialPercent.toFixed(2));

      actualEntry[item.rarity] = normActual;
      officialEntry[item.rarity] = normOfficial;

      actualEntry[`${item.rarity}_count`] = item.actualCount;
      actualEntry[`${item.rarity}_official`] = item.officialPercent;
      actualEntry[`${item.rarity}_color`] = item.color;
      actualEntry[`${item.rarity}_fullName`] = item.fullName;

      officialEntry[`${item.rarity}_count`] = Math.round(item.officialExpectedCount);
      officialEntry[`${item.rarity}_official`] = item.officialPercent;
      officialEntry[`${item.rarity}_color`] = item.color;
      officialEntry[`${item.rarity}_fullName`] = item.fullName;
    });

    return [actualEntry, officialEntry];
  }, [validItems, totalCards, scope]);

  // Per-rarity stacked comparison data
  const byRarityData = useMemo(() => {
    return validItems.map(item => ({
      name: item.label,
      rarity: item.rarity,
      fullName: item.fullName,
      color: item.color,
      actualPercent: Number(item.actualPercent.toFixed(2)),
      officialPercent: Number(item.officialPercent.toFixed(2)),
      actualCount: item.actualCount,
      expectedCount: Number(item.officialExpectedCount.toFixed(1)),
      deltaPercent: Number(item.deltaPercent.toFixed(2)),
      deltaCount: Number(item.deltaCount.toFixed(1)),
      isHit: item.isHit,
      odds: item.actualOddsText
    }));
  }, [validItems]);

  // Custom Tooltip for Recharts 100% Stacked Bar
  const renderStacked100Tooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    const hoveredItem = payload.find((p: any) => p.dataKey === activeBarKey) || payload[0];
    const rarityKey = hoveredItem?.dataKey;
    const meta = validItems.find(it => it.rarity === rarityKey);

    return (
      <div className="bg-[#121218]/95 backdrop-blur-md p-3.5 rounded-xl border border-white/15 shadow-2xl text-xs max-w-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <span
              className="w-3 h-3 rounded-full shadow-sm"
              style={{ backgroundColor: meta?.color || hoveredItem?.color }}
            />
            <span className="font-bold text-white uppercase tracking-wider font-mono">
              {meta?.label || rarityKey}
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-white/70">
            {label}
          </span>
        </div>

        <p className="text-[11px] text-white/80 font-medium mb-2">
          {meta?.fullName}
        </p>

        <div className="space-y-1 font-mono text-[11px]">
          <div className="flex justify-between py-0.5">
            <span className="text-white/50">Share of Pool:</span>
            <span className="font-bold text-white">{hoveredItem?.value}%</span>
          </div>

          {meta && (
            <>
              <div className="flex justify-between py-0.5">
                <span className="text-white/50">Actual Pulled:</span>
                <span className="font-semibold text-fuchsia-300">
                  {meta.actualCount.toLocaleString()} cards ({meta.actualPercent}%)
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-white/50">Official Rate:</span>
                <span className="font-semibold text-sky-300">{meta.officialPercent}%</span>
              </div>
              <div className="flex justify-between py-0.5 border-t border-white/10 pt-1">
                <span className="text-white/50">RNG Variance:</span>
                <span
                  className={`font-bold ${
                    meta.deltaPercent >= 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {meta.deltaPercent >= 0 ? `+${meta.deltaPercent}%` : `${meta.deltaPercent}%`}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-white/50">Pull Odds:</span>
                <span className="text-amber-300 text-[10px]">{meta.actualOddsText}</span>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // Custom Tooltip for Per-Rarity Stacked Bar
  const renderByRarityTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const dataItem = payload[0]?.payload;
    if (!dataItem) return null;

    return (
      <div className="bg-[#121218]/95 backdrop-blur-md p-3.5 rounded-xl border border-white/15 shadow-2xl text-xs max-w-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <span
              className="w-3 h-3 rounded-full shadow-sm"
              style={{ backgroundColor: dataItem.color }}
            />
            <span className="font-bold text-white uppercase tracking-wider font-mono">
              {dataItem.name}
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-white/70">
            {dataItem.rarity}
          </span>
        </div>

        <p className="text-[11px] text-white/80 font-medium mb-2">
          {dataItem.fullName}
        </p>

        <div className="space-y-1 font-mono text-[11px]">
          <div className="flex justify-between py-0.5">
            <span className="text-white/50">Actual Pulled:</span>
            <span className="font-bold text-fuchsia-300">
              {dataItem.actualPercent}% ({dataItem.actualCount} cards)
            </span>
          </div>
          <div className="flex justify-between py-0.5">
            <span className="text-white/50">Official Rate:</span>
            <span className="font-bold text-sky-300">
              {dataItem.officialPercent}% ({dataItem.expectedCount} exp)
            </span>
          </div>
          <div className="flex justify-between py-0.5 border-t border-white/10 pt-1">
            <span className="text-white/50">Net Variance:</span>
            <span
              className={`font-bold ${
                dataItem.deltaPercent >= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {dataItem.deltaPercent >= 0 ? `+${dataItem.deltaPercent}%` : `${dataItem.deltaPercent}%`}
            </span>
          </div>
          <div className="flex justify-between py-0.5">
            <span className="text-white/50">Observed Odds:</span>
            <span className="text-amber-300 text-[10px]">{dataItem.odds}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* CONTROLS HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0A0A0E] p-3 rounded-xl border border-white/5">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Recharts Stacked Distribution Visualizer
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            {scope === 'hits' ? 'High-Rarity Hits' : 'Full 100% Set'}
          </span>
        </div>

        {/* VIEW TYPE TOGGLE */}
        <div className="flex items-center bg-[#131318] p-1 rounded-lg border border-white/10">
          <button
            onClick={() => {
              setViewType('comparative-100');
              playSound.click();
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center space-x-1 ${
              viewType === 'comparative-100'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
            title="100% Stacked Bar comparing Actual Pool vs Official Rates"
          >
            <Layers className="w-3 h-3" />
            <span>100% Stacked Pool</span>
          </button>

          <button
            onClick={() => {
              setViewType('by-rarity');
              playSound.click();
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center space-x-1 ${
              viewType === 'by-rarity'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
            title="Comparative Stacked Bar breakdown per individual rarity"
          >
            <Percent className="w-3 h-3" />
            <span>Rate Breakdown</span>
          </button>
        </div>
      </div>

      {/* CHART CONTAINER */}
      <div className="w-full bg-[#0A0A0E] p-4 sm:p-5 rounded-xl border border-white/5">
        {viewType === 'comparative-100' ? (
          <div>
            <div className="mb-3 flex items-center justify-between text-xs text-white/60">
              <span className="flex items-center gap-1.5 font-medium">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  Hover over any color segment to inspect its individual pull share, count, and RNG variance.
                </span>
              </span>
              <span className="font-mono text-[11px] text-cyan-300">
                Normalized Pool: 100%
              </span>
            </div>

            <div className="w-full h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparative100Data}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
                  barCategoryGap={30}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(val) => `${val}%`}
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'monospace' }}
                    stroke="rgba(255,255,255,0.1)"
                  />
                  <YAxis
                    dataKey="category"
                    type="category"
                    tick={{ fill: '#FFFFFF', fontSize: 12, fontWeight: 700 }}
                    stroke="rgba(255,255,255,0.1)"
                    width={110}
                  />
                  <Tooltip content={renderStacked100Tooltip} />
                  {validItems.map((item) => (
                    <Bar
                      key={`stacked-bar-${item.rarity}`}
                      dataKey={item.rarity}
                      name={item.label}
                      stackId="pool"
                      fill={item.color}
                      onMouseEnter={() => {
                        setActiveBarKey(item.rarity);
                        if (onHoverRarity) onHoverRarity(item.rarity);
                      }}
                      onMouseLeave={() => {
                        setActiveBarKey(null);
                        if (onHoverRarity) onHoverRarity(null);
                      }}
                    >
                      {comparative100Data.map((_, index) => (
                        <Cell
                          key={`cell-${item.rarity}-${index}`}
                          fill={item.color}
                          opacity={
                            hoveredRarity === null || hoveredRarity === item.rarity
                              ? 1
                              : 0.35
                          }
                          stroke={hoveredRarity === item.rarity ? '#FFFFFF' : 'transparent'}
                          strokeWidth={hoveredRarity === item.rarity ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          /* PER-RARITY COMPARISON BAR CHART */
          <div>
            <div className="mb-3 flex items-center justify-between text-xs text-white/60">
              <span className="flex items-center gap-1.5 font-medium">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  Side-by-side grouped bars for every rarity: Actual Pulled % vs Official Rate %.
                </span>
              </span>
              <div className="flex items-center space-x-3 text-[11px] font-mono">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-fuchsia-500 inline-block" />
                  <span className="text-white">Actual</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-sky-400 inline-block" />
                  <span className="text-white">Official</span>
                </span>
              </div>
            </div>

            <div className="w-full h-80 sm:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byRarityData}
                  margin={{ top: 20, right: 20, left: 10, bottom: 35 }}
                  barCategoryGap={18}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#FFFFFF', fontSize: 11, fontWeight: 600, fontFamily: 'monospace' }}
                    stroke="rgba(255,255,255,0.1)"
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                  />
                  <YAxis
                    tickFormatter={(val) => `${val}%`}
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'monospace' }}
                    stroke="rgba(255,255,255,0.1)"
                  />
                  <Tooltip content={renderByRarityTooltip} />
                  <Bar
                    dataKey="actualPercent"
                    name="Actual Pulled %"
                    fill="#d946ef"
                    radius={[4, 4, 0, 0]}
                    onMouseEnter={(data) => {
                      if (onHoverRarity && data?.rarity) onHoverRarity(data.rarity);
                    }}
                    onMouseLeave={() => {
                      if (onHoverRarity) onHoverRarity(null);
                    }}
                  >
                    {byRarityData.map((entry, index) => (
                      <Cell
                        key={`cell-actual-${index}`}
                        fill={entry.color}
                        opacity={
                          hoveredRarity === null || hoveredRarity === entry.rarity ? 1 : 0.35
                        }
                        stroke={hoveredRarity === entry.rarity ? '#FFFFFF' : 'transparent'}
                        strokeWidth={hoveredRarity === entry.rarity ? 2 : 0}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="officialPercent"
                    name="Official Rate %"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    opacity={0.85}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* INTERACTIVE RARITY BADGE LEGEND */}
        <div className="flex flex-wrap justify-center gap-1.5 pt-4 border-t border-white/5">
          {validItems.map((item) => {
            const isHovered = hoveredRarity === item.rarity;
            return (
              <button
                key={`legend-${item.rarity}`}
                onMouseEnter={() => {
                  if (onHoverRarity) onHoverRarity(item.rarity);
                }}
                onMouseLeave={() => {
                  if (onHoverRarity) onHoverRarity(null);
                }}
                onClick={() => {
                  playSound.click();
                  if (onHoverRarity) {
                    onHoverRarity(isHovered ? null : item.rarity);
                  }
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono flex items-center space-x-1.5 transition-all border ${
                  isHovered
                    ? 'bg-white/20 border-white/50 scale-105 shadow-md text-white'
                    : 'bg-white/5 border-white/5 text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-bold">{item.label}</span>
                <span className="text-white/40">|</span>
                <span className="text-fuchsia-300 font-semibold">{item.actualCount}</span>
                <span className="text-white/30">/</span>
                <span className="text-sky-300 font-semibold">{item.officialPercent}%</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
