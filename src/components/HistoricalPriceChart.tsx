import { useState } from 'react';
import {
  formatINR,
  HISTORICAL_DATES,
  HISTORICAL_SHORT_DATES,
  type MarketPriceSnapshot,
  type MeasurementUnit,
  type ProduceItem,
  type ResolvedMandi,
} from '../data/agriData';
import { SourceBadge } from './SourceBadge';

interface HistoricalPriceChartProps {
  produce: ProduceItem;
  unit: MeasurementUnit;
  mandis: ResolvedMandi[];
  snapshots: Record<string, MarketPriceSnapshot>;
  bestMandiId: string;
}

const SERIES_COLORS = ['#15613B', '#B45309', '#1D4ED8', '#7C3AED'];

export function HistoricalPriceChart({
  produce,
  unit,
  mandis,
  snapshots,
  bestMandiId,
}: HistoricalPriceChartProps) {
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number>(6);
  const [hiddenMandis, setHiddenMandis] = useState<Record<string, boolean>>({});

  const visibleMandis = mandis.filter((m) => !hiddenMandis[m.id]);
  const activeMandis = visibleMandis.length > 0 ? visibleMandis : mandis;

  const allValues = activeMandis.flatMap(
    (m) => snapshots[m.id]?.history7dConverted ?? []
  );
  const rawMin = allValues.length > 0 ? Math.min(...allValues) : 0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 100;
  const pad = Math.max((rawMax - rawMin) * 0.18, rawMax * 0.04, 1);
  const yMin = Math.max(0, rawMin - pad);
  const yMax = rawMax + pad;

  const width = 680;
  const height = 250;
  const marginLeft = 64;
  const marginRight = 22;
  const marginTop = 20;
  const marginBottom = 34;
  const plotW = width - marginLeft - marginRight;
  const plotH = height - marginTop - marginBottom;

  function xForDay(dayIdx: number): number {
    return marginLeft + (dayIdx / 6) * plotW;
  }

  function yForVal(val: number): number {
    if (yMax === yMin) return marginTop + plotH / 2;
    return marginTop + ((yMax - val) / (yMax - yMin)) * plotH;
  }

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + (yMax - yMin) * t);

  function toggleMandi(id: string) {
    setHiddenMandis((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section className="rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#142119]">
            7-Day Historical Price Trend — {produce.name} ({unit.shortLabel})
          </h2>
          <p className="text-xs text-[#4E5D52] mt-0.5">
            Daily reference price trajectory from 10 Dec 2026 to 16 Dec 2026 across all 4 regional
            markets
          </p>
        </div>
        <SourceBadge variant="history" />
      </div>

      {/* Legend Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {mandis.map((mandi, idx) => {
          const color = SERIES_COLORS[idx % SERIES_COLORS.length];
          const isHidden = Boolean(hiddenMandis[mandi.id]);
          const isBest = mandi.id === bestMandiId;
          return (
            <button
              key={mandi.id}
              type="button"
              onClick={() => toggleMandi(mandi.id)}
              aria-pressed={!isHidden}
              className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                isHidden
                  ? 'border-[#E2E6DF] bg-[#FAFBF9] text-[#7D8C81] opacity-60'
                  : 'border-[#CFD8CE] bg-white text-[#142119] hover:bg-[#F7F8F5]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <span>{mandi.shortName}</span>
              {isBest && (
                <span className="text-[10px] font-semibold text-[#15613B]">(Best Net)</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Responsive Chart Canvas */}
      <div className="w-full overflow-x-auto">
        <div className="min-w-[520px]">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={`7-day historical price line chart for ${produce.name} per ${unit.label}`}
          >
            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((tickVal, i) => {
              const y = yForVal(tickVal);
              return (
                <g key={i}>
                  <line
                    x1={marginLeft}
                    y1={y}
                    x2={width - marginRight}
                    y2={y}
                    stroke="#ECEFE9"
                    strokeWidth="1"
                  />
                  <text
                    x={marginLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#5D6E62"
                  >
                    {formatINR(tickVal, true)}
                  </text>
                </g>
              );
            })}

            {/* Vertical hover guide line */}
            <line
              x1={xForDay(hoveredDayIdx)}
              y1={marginTop}
              x2={xForDay(hoveredDayIdx)}
              y2={marginTop + plotH}
              stroke="#C5D1C7"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* X axis date labels */}
            {HISTORICAL_SHORT_DATES.map((label, dayIdx) => {
              const x = xForDay(dayIdx);
              const isActive = dayIdx === hoveredDayIdx;
              return (
                <text
                  key={label}
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="JetBrains Mono, monospace"
                  fill={isActive ? '#142119' : '#5D6E62'}
                >
                  {label}
                </text>
              );
            })}

            {/* Market Price Lines */}
            {mandis.map((mandi, idx) => {
              if (hiddenMandis[mandi.id]) return null;
              const snap = snapshots[mandi.id];
              if (!snap) return null;
              const color = SERIES_COLORS[idx % SERIES_COLORS.length];
              const points = snap.history7dConverted.map(
                (val, dayIdx) => `${xForDay(dayIdx)},${yForVal(val)}`
              );
              return (
                <g key={mandi.id}>
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth={mandi.id === bestMandiId ? 2.8 : 2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={points.join(' ')}
                  />
                  {snap.history7dConverted.map((val, dayIdx) => {
                    const isFocused = dayIdx === hoveredDayIdx;
                    return (
                      <circle
                        key={`${mandi.id}-${dayIdx}`}
                        cx={xForDay(dayIdx)}
                        cy={yForVal(val)}
                        r={isFocused ? 4.8 : 2.8}
                        fill={isFocused ? color : '#FFFFFF'}
                        stroke={color}
                        strokeWidth="2"
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Invisible interactive hover columns */}
            {HISTORICAL_DATES.map((dateStr, dayIdx) => {
              const colW = plotW / 6;
              const x = Math.max(marginLeft, xForDay(dayIdx) - colW / 2);
              return (
                <rect
                  key={dateStr}
                  x={x}
                  y={marginTop}
                  width={dayIdx === 0 || dayIdx === 6 ? colW / 2 + 12 : colW}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredDayIdx(dayIdx)}
                  onClick={() => setHoveredDayIdx(dayIdx)}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Day Readout Strip */}
      <div className="rounded-lg border border-[#E2E6DF] bg-[#FAFBF9] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[#142119]">
            Dated Price Breakdown: <span className="font-mono">{HISTORICAL_DATES[hoveredDayIdx]}</span>
          </span>
          <span className="text-[11px] text-[#4E5D52]">
            Hover or tap any date column above to inspect daily rates (per {unit.label})
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {mandis.map((mandi, idx) => {
            const snap = snapshots[mandi.id];
            const val = snap?.history7dConverted[hoveredDayIdx] ?? 0;
            const color = SERIES_COLORS[idx % SERIES_COLORS.length];
            return (
              <div
                key={mandi.id}
                className="rounded-md border border-[#E2E6DF] bg-white px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#2C3D32] truncate">
                    {mandi.shortName}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-[#142119] whitespace-nowrap">
                  {formatINR(val, true)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
