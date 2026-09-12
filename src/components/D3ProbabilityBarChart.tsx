import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { ProbabilityDistributionItem } from '../utils/probabilityAnalytics';
import {
  BarChart3,
  ArrowUpDown,
  Scale
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface D3ProbabilityBarChartProps {
  data: ProbabilityDistributionItem[];
  totalCards: number;
  totalPacks: number;
  hoveredRarity?: string | null;
  onHoverRarity?: (rarity: string | null) => void;
  scope?: 'hits' | 'all';
}

type MetricMode = 'percent' | 'count';
type SortMode = 'tier' | 'actual_desc' | 'delta_desc';

export const D3ProbabilityBarChart: React.FC<D3ProbabilityBarChartProps> = ({
  data,
  totalCards,
  totalPacks,
  hoveredRarity = null,
  onHoverRarity,
  scope = 'hits'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 800,
    height: 380
  });

  const [metricMode, setMetricMode] = useState<MetricMode>('percent');
  const [sortMode, setSortMode] = useState<SortMode>('tier');
  const [tooltipData, setTooltipData] = useState<{
    item: ProbabilityDistributionItem;
    x: number;
    y: number;
  } | null>(null);

  // ResizeObserver for fluid responsive chart sizing
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const entry = entries[0];
      const newWidth = Math.max(320, entry.contentRect.width);
      // Adaptive height based on width
      const newHeight = newWidth < 640 ? 420 : 380;
      setDimensions({ width: newWidth, height: newHeight });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Sorted data based on selected sort option
  const processedData = useMemo(() => {
    const cloned = [...data];
    if (sortMode === 'actual_desc') {
      return cloned.sort((a, b) =>
        metricMode === 'percent'
          ? b.actualPercent - a.actualPercent
          : b.actualCount - a.actualCount
      );
    }
    if (sortMode === 'delta_desc') {
      return cloned.sort((a, b) =>
        metricMode === 'percent'
          ? b.deltaPercent - a.deltaPercent
          : b.deltaCount - a.deltaCount
      );
    }
    // Default tier order (inherits from OFFICIAL_RARITY_SPECS)
    return cloned;
  }, [data, sortMode, metricMode]);

  // Render D3 chart
  useEffect(() => {
    if (!svgRef.current || processedData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const isMobile = width < 640;

    const margin = {
      top: 36,
      right: isMobile ? 16 : 28,
      bottom: isMobile ? 70 : 54,
      left: isMobile ? 48 : 58
    };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    // Defs: Gradients & Patterns for bars
    const defs = svg.append('defs');

    // Diagonal stripe pattern for official expected rate bars
    const pattern = defs
      .append('pattern')
      .attr('id', 'd3-diagonal-stripes')
      .attr('patternUnits', 'userSpaceOnUse')
      .attr('width', 6)
      .attr('height', 6)
      .attr('patternTransform', 'rotate(45)');

    pattern
      .append('rect')
      .attr('width', 6)
      .attr('height', 6)
      .attr('fill', '#0284c7')
      .attr('fill-opacity', 0.25);

    pattern
      .append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', 6)
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6);

    // Glow filter for highlighted bars
    const filter = defs.append('filter').attr('id', 'd3-glow').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Create unique vertical gradients for each rarity
    processedData.forEach((item) => {
      const gradId = `d3-grad-${item.rarity}`;
      const grad = defs
        .append('linearGradient')
        .attr('id', gradId)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '0%')
        .attr('y2', '100%');

      grad.append('stop').attr('offset', '0%').attr('stop-color', item.color).attr('stop-opacity', 0.95);
      grad.append('stop').attr('offset', '100%').attr('stop-color', item.color).attr('stop-opacity', 0.45);
    });

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const x0Scale = d3
      .scaleBand()
      .domain(processedData.map((d) => d.label))
      .range([0, innerWidth])
      .paddingInner(0.24)
      .paddingOuter(0.12);

    const x1Scale = d3
      .scaleBand()
      .domain(['actual', 'official'])
      .range([0, x0Scale.bandwidth()])
      .padding(0.08);

    // Compute max value for Y domain
    const maxVal = d3.max(processedData, (d: ProbabilityDistributionItem) =>
      metricMode === 'percent'
        ? Math.max(d.actualPercent, d.officialPercent)
        : Math.max(d.actualCount, d.officialExpectedCount)
    ) || 10;

    const yMax = Math.max(metricMode === 'percent' ? 5 : 2, maxVal * 1.18);

    const yScale = d3
      .scaleLinear()
      .domain([0, yMax])
      .range([innerHeight, 0])
      .nice();

    // Horizontal Grid Lines
    const yGrid = d3
      .axisLeft(yScale)
      .ticks(isMobile ? 4 : 6)
      .tickSize(-innerWidth)
      .tickFormat(() => '');

    g.append('g')
      .attr('class', 'd3-grid')
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', 'rgba(255, 255, 255, 0.07)')
      .attr('stroke-dasharray', '3,3');

    g.select('.d3-grid .domain').remove();

    // Y Axis
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(isMobile ? 4 : 6)
      .tickFormat((d) => (metricMode === 'percent' ? `${d}%` : `${d}`));

    const yAxisG = g.append('g').attr('class', 'd3-y-axis').call(yAxis);

    yAxisG.select('.domain').attr('stroke', 'rgba(255, 255, 255, 0.15)');
    yAxisG.selectAll('.tick line').attr('stroke', 'rgba(255, 255, 255, 0.15)');
    yAxisG
      .selectAll('.tick text')
      .attr('fill', '#94a3b8')
      .attr('font-size', isMobile ? '10px' : '11px')
      .attr('font-family', 'monospace')
      .attr('font-weight', '600');

    // Y Axis Label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', isMobile ? -36 : -42)
      .attr('x', -innerHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', '#64748b')
      .attr('font-size', isMobile ? '10px' : '11px')
      .attr('font-weight', '600')
      .attr('font-family', 'system-ui, sans-serif')
      .text(metricMode === 'percent' ? 'Rate Share (% of Pool)' : 'Cards Sampled (Count)');

    // X Axis
    const xAxisG = g
      .append('g')
      .attr('class', 'd3-x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x0Scale));

    xAxisG.select('.domain').attr('stroke', 'rgba(255, 255, 255, 0.2)');
    xAxisG.selectAll('.tick line').remove();

    xAxisG
      .selectAll('.tick text')
      .attr('fill', '#e2e8f0')
      .attr('font-size', isMobile ? '10px' : '11px')
      .attr('font-weight', '700')
      .attr('font-family', 'monospace')
      .attr('transform', isMobile && processedData.length > 7 ? 'rotate(-32)' : 'rotate(0)')
      .attr('text-anchor', isMobile && processedData.length > 7 ? 'end' : 'middle')
      .attr('dy', isMobile && processedData.length > 7 ? '0.8em' : '1.1em');

    // Render Grouped Bars
    const groupG = g
      .selectAll('.d3-rarity-group')
      .data(processedData, (d: any) => d.rarity)
      .enter()
      .append('g')
      .attr('class', 'd3-rarity-group')
      .attr('transform', (d: ProbabilityDistributionItem) => `translate(${x0Scale(d.label) || 0},0)`)
      .attr('cursor', 'pointer')
      .on('mouseenter', (event, d: ProbabilityDistributionItem) => {
        if (onHoverRarity) onHoverRarity(d.rarity);
        const [mx, my] = d3.pointer(event, containerRef.current);
        setTooltipData({ item: d, x: mx, y: my });
      })
      .on('mousemove', (event, d: ProbabilityDistributionItem) => {
        const [mx, my] = d3.pointer(event, containerRef.current);
        setTooltipData({ item: d, x: mx, y: my });
      })
      .on('mouseleave', () => {
        if (onHoverRarity) onHoverRarity(null);
        setTooltipData(null);
      });

    // 1. BAR: Actual Pulled (User's stats)
    groupG
      .append('rect')
      .attr('class', 'd3-bar-actual')
      .attr('x', x1Scale('actual') || 0)
      .attr('width', x1Scale.bandwidth())
      .attr('y', innerHeight)
      .attr('height', 0)
      .attr('rx', 3)
      .attr('ry', 3)
      .attr('fill', (d: any) => `url(#d3-grad-${d.rarity})`)
      .attr('stroke', (d: any) => d.color)
      .attr('stroke-width', (d: any) => (hoveredRarity === d.rarity ? 2 : 1))
      .attr('filter', (d: any) => (hoveredRarity === d.rarity ? 'url(#d3-glow)' : null))
      .attr('opacity', (d: any) => (hoveredRarity && hoveredRarity !== d.rarity ? 0.4 : 1))
      .transition()
      .duration(700)
      .ease(d3.easeCubicOut)
      .attr('y', (d: any) => {
        const val = metricMode === 'percent' ? d.actualPercent : d.actualCount;
        return yScale(val);
      })
      .attr('height', (d: any) => {
        const val = metricMode === 'percent' ? d.actualPercent : d.actualCount;
        return Math.max(0, innerHeight - yScale(val));
      });

    // 2. BAR: Official Expected Rates (Takara Tomy Set Rate)
    groupG
      .append('rect')
      .attr('class', 'd3-bar-official')
      .attr('x', x1Scale('official') || 0)
      .attr('width', x1Scale.bandwidth())
      .attr('y', innerHeight)
      .attr('height', 0)
      .attr('rx', 3)
      .attr('ry', 3)
      .attr('fill', 'url(#d3-diagonal-stripes)')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', (d: any) => (hoveredRarity && hoveredRarity !== d.rarity ? 0.35 : 0.9))
      .transition()
      .duration(700)
      .delay(100)
      .ease(d3.easeCubicOut)
      .attr('y', (d: any) => {
        const val = metricMode === 'percent' ? d.officialPercent : d.officialExpectedCount;
        return yScale(val);
      })
      .attr('height', (d: any) => {
        const val = metricMode === 'percent' ? d.officialPercent : d.officialExpectedCount;
        return Math.max(0, innerHeight - yScale(val));
      });

    // 3. Floating Value Labels & Delta Badges above bars
    if (!isMobile || processedData.length <= 8) {
      groupG.each(function (d: any) {
        const parent = d3.select(this);
        const actualVal = metricMode === 'percent' ? d.actualPercent : d.actualCount;
        const officialVal = metricMode === 'percent' ? d.officialPercent : d.officialExpectedCount;
        const topY = Math.min(yScale(actualVal), yScale(officialVal));

        // Only draw delta if there's enough room above
        const delta = metricMode === 'percent' ? d.deltaPercent : d.deltaCount;
        const isOver = delta > 0;
        const isUnder = delta < 0;

        if (actualVal > 0 || officialVal > 0) {
          const deltaText =
            delta === 0
              ? '='
              : `${isOver ? '+' : ''}${metricMode === 'percent' ? delta.toFixed(1) + '%' : delta.toFixed(1)}`;

          parent
            .append('text')
            .attr('class', 'd3-delta-label')
            .attr('x', (x0Scale.bandwidth()) / 2)
            .attr('y', topY - 8)
            .attr('text-anchor', 'middle')
            .attr('font-size', isMobile ? '9px' : '10px')
            .attr('font-family', 'monospace')
            .attr('font-weight', '700')
            .attr('fill', isOver ? '#34d399' : isUnder ? '#f87171' : '#94a3b8')
            .attr('opacity', 0)
            .text(deltaText)
            .transition()
            .duration(600)
            .delay(650)
            .attr('opacity', hoveredRarity && hoveredRarity !== d.rarity ? 0.3 : 1);
        }
      });
    }

    // Interactive Highlight Rect for entire column zone
    groupG
      .append('rect')
      .attr('class', 'd3-hitbox')
      .attr('x', -2)
      .attr('y', 0)
      .attr('width', x0Scale.bandwidth() + 4)
      .attr('height', innerHeight)
      .attr('fill', 'transparent');
  }, [processedData, dimensions, metricMode, hoveredRarity, onHoverRarity]);

  return (
    <div id="d3-probability-tracker-container" className="space-y-4">
      {/* CONTROLS BAR: METRIC TOGGLE, SORTING, & LEGEND */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0A0A0E] p-3 rounded-xl border border-white/5">
        {/* LEFT: METRIC MODE (PERCENT % VS CARD COUNT) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#141418] p-1 rounded-lg border border-white/10">
            <button
              id="d3-metric-percent-btn"
              onClick={() => {
                setMetricMode('percent');
                playSound.click();
              }}
              className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center space-x-1.5 ${
                metricMode === 'percent'
                  ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Pull Rate (% Share)</span>
            </button>
            <button
              id="d3-metric-count-btn"
              onClick={() => {
                setMetricMode('count');
                playSound.click();
              }}
              className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center space-x-1.5 ${
                metricMode === 'count'
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Cards Pulled (Count)</span>
            </button>
          </div>

          {/* SORTING SELECTOR */}
          <div className="flex items-center space-x-1.5 bg-[#141418] px-2.5 py-1 rounded-lg border border-white/10 text-xs">
            <ArrowUpDown className="w-3 h-3 text-white/40" />
            <span className="text-white/40 text-[11px]">Sort:</span>
            <select
              id="d3-chart-sort-select"
              value={sortMode}
              onChange={(e) => {
                setSortMode(e.target.value as SortMode);
                playSound.click();
              }}
              className="bg-transparent text-white text-xs font-mono focus:outline-none cursor-pointer pr-1 font-semibold"
            >
              <option value="tier" className="bg-[#141418] text-white">
                Rarity Tier Order
              </option>
              <option value="actual_desc" className="bg-[#141418] text-white">
                Highest Pull Rate
              </option>
              <option value="delta_desc" className="bg-[#141418] text-white">
                Highest Luck Variance (Delta)
              </option>
            </select>
          </div>
        </div>

        {/* RIGHT: D3 CHART LEGEND */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-white/70">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-gradient-to-t from-fuchsia-600 to-pink-500 border border-pink-400 inline-block shadow-sm" />
            <span className="font-semibold text-white">User Pull Rate</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-sky-950 border border-sky-400 border-dashed inline-block" />
            <span className="font-semibold text-sky-300">Official Expected Rate</span>
          </div>
          <div className="hidden sm:flex items-center space-x-1 text-[11px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">
            <span>+Δ Over / -Δ Under</span>
          </div>
        </div>
      </div>

      {/* D3 SVG CANVAS CONTAINER */}
      <div
        ref={containerRef}
        id="d3-svg-bar-chart-stage"
        className="relative w-full bg-[#0A0A0E] rounded-xl border border-white/5 p-2 sm:p-4 overflow-hidden"
      >
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          className="w-full overflow-visible select-none"
        />

        {/* D3 INTERACTIVE FLOATING TOOLTIP */}
        {tooltipData && (
          <div
            id="d3-probability-tooltip"
            className="absolute pointer-events-none z-50 bg-[#16161D] border border-white/20 p-3 rounded-xl shadow-2xl space-y-2 text-xs font-sans transition-all duration-75"
            style={{
              left: Math.min(
                dimensions.width - 240,
                Math.max(12, tooltipData.x + 15)
              ),
              top: Math.max(10, tooltipData.y - 120)
            }}
          >
            {/* TOOLTIP HEADER */}
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <div className="flex items-center space-x-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: tooltipData.item.color }}
                />
                <span className="font-bold text-white text-sm">
                  {tooltipData.item.fullName}
                </span>
              </div>
              <span
                className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: `${tooltipData.item.color}25`,
                  color: tooltipData.item.color,
                  border: `1px solid ${tooltipData.item.color}50`
                }}
              >
                {tooltipData.item.label}
              </span>
            </div>

            {/* TOOLTIP BODY */}
            <div className="space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-white/80">
                <span className="text-white/50">Cards Pulled:</span>
                <strong className="text-white">
                  {tooltipData.item.actualCount.toLocaleString()}{' '}
                  <span className="text-[10px] text-white/40 font-normal">cards</span>
                </strong>
              </div>

              <div className="flex items-center justify-between text-white/90">
                <span className="text-white/50">Actual Pull Rate:</span>
                <strong className="text-fuchsia-300 text-xs">
                  {tooltipData.item.actualPercent}%
                </strong>
              </div>

              <div className="flex items-center justify-between text-white/70">
                <span className="text-white/50">Official Rate:</span>
                <strong className="text-sky-300">
                  {tooltipData.item.officialPercent}%
                </strong>
              </div>

              <div className="flex items-center justify-between text-white/60">
                <span className="text-white/50">Theoretical Expected:</span>
                <strong className="text-sky-200">
                  {tooltipData.item.officialExpectedCount} cards
                </strong>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-white/10">
                <span className="text-white/50">Rate Variance:</span>
                <span
                  className={`font-bold ${
                    tooltipData.item.deltaPercent > 0
                      ? 'text-emerald-400'
                      : tooltipData.item.deltaPercent < 0
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}
                >
                  {tooltipData.item.deltaPercent > 0
                    ? `+${tooltipData.item.deltaPercent}% Over`
                    : tooltipData.item.deltaPercent < 0
                    ? `${tooltipData.item.deltaPercent}% Under`
                    : 'Exact match (0.00%)'}
                </span>
              </div>

              <div className="text-[10px] font-sans text-white/40 pt-1 border-t border-white/5">
                Official Odds: {tooltipData.item.dropOddsDescription}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QUICK STATS CARDS FOR HIGHLIGHTED RARITIES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
        {processedData.slice(0, 6).map((item) => {
          const isOver = item.deltaPercent > 0;
          const isUnder = item.deltaPercent < 0;
          const isHighlighted = hoveredRarity === item.rarity;

          return (
            <div
              key={item.rarity}
              onMouseEnter={() => onHoverRarity && onHoverRarity(item.rarity)}
              onMouseLeave={() => onHoverRarity && onHoverRarity(null)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                isHighlighted
                  ? 'bg-white/15 border-white/40 scale-[1.02]'
                  : 'bg-[#0A0A0E] border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className="font-bold text-xs font-mono truncate"
                  style={{ color: item.color }}
                >
                  {item.label}
                </span>
                <span
                  className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${
                    isOver
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : isUnder
                      ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {isOver && '+'}
                  {item.deltaPercent}%
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] font-mono">
                <span className="text-white/40 text-[10px]">Actual:</span>
                <span className="font-bold text-white">{item.actualPercent}%</span>
              </div>
              <div className="flex items-baseline justify-between text-[10px] font-mono text-white/40">
                <span>Official:</span>
                <span className="text-sky-300">{item.officialPercent}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
