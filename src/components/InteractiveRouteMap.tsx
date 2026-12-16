import { Award, Globe } from 'lucide-react';
import { formatINR, type ResolvedMandi } from '../data/agriData';

interface InteractiveRouteMapProps {
  placeName: string;
  districtName: string;
  regionName: string;
  mandis: ResolvedMandi[];
  selectedMandiId: string;
  onSelectMandi: (mandiId: string) => void;
  bestMandiId?: string;
}

const ORIGIN_X = 220;
const ORIGIN_Y = 145;

export function InteractiveRouteMap({
  placeName,
  districtName,
  regionName,
  mandis,
  selectedMandiId,
  onSelectMandi,
  bestMandiId,
}: InteractiveRouteMapProps) {
  const selectedMandi = mandis.find((m) => m.id === selectedMandiId) ?? mandis[0];

  return (
    <div className="rounded-xl border border-[#E2E6DF] bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#E8ECE6] bg-[#FAFBF9]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#142119]">
            Regional Mandi Route &amp; Road Network Preview
          </h3>
          <p className="text-xs text-[#4E5D52]">
            Click any market node to inspect road distance, highway corridor, and trip freight
          </p>
        </div>
        {selectedMandi && (
          <span className="font-mono tabular-nums text-xs font-medium text-[#15613B]">
            {selectedMandi.shortName}: {selectedMandi.distanceKm} km ·{' '}
            {formatINR(selectedMandi.estimatedTripFreightRs)}/trip
          </span>
        )}
      </div>

      <div className="relative bg-[#F5F7F3] p-2 sm:p-4">
        <svg
          viewBox="0 0 440 290"
          className="w-full h-auto max-h-[300px] select-none"
          role="img"
          aria-label={`Interactive road route map from ${placeName} to ${mandis.length} regional agricultural markets`}
        >
          <defs>
            <pattern id="agri-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="#E2E8DF"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="440" height="290" rx="8" fill="url(#agri-grid)" />

          {/* Distance rings */}
          <circle
            cx={ORIGIN_X}
            cy={ORIGIN_Y}
            r={58}
            fill="none"
            stroke="#D6DFD4"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle
            cx={ORIGIN_X}
            cy={ORIGIN_Y}
            r={114}
            fill="none"
            stroke="#D6DFD4"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <text
            x={ORIGIN_X + 42}
            y={ORIGIN_Y - 44}
            fontSize="8.5"
            fill="#6D7E72"
            fontFamily="JetBrains Mono, monospace"
          >
            ~25 km
          </text>
          <text
            x={ORIGIN_X + 84}
            y={ORIGIN_Y - 82}
            fontSize="8.5"
            fill="#6D7E72"
            fontFamily="JetBrains Mono, monospace"
          >
            ~50 km
          </text>

          {/* Curved highway routes */}
          {mandis.map((mandi) => {
            const isSelected = mandi.id === selectedMandiId;
            const isBest = mandi.id === bestMandiId;
            const mx = mandi.mapCoords.x;
            const my = mandi.mapCoords.y;
            const cx = (ORIGIN_X + mx) / 2 + (my > ORIGIN_Y ? -14 : 14);
            const cy = (ORIGIN_Y + my) / 2 + (mx > ORIGIN_X ? 12 : -12);
            const pathD = `M ${ORIGIN_X} ${ORIGIN_Y} Q ${cx} ${cy} ${mx} ${my}`;

            return (
              <g key={`route-${mandi.id}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isSelected ? '#15613B' : isBest ? '#16A34A' : '#B7C5B9'}
                  strokeWidth={isSelected ? 3.2 : 2}
                  strokeDasharray={isSelected ? undefined : '5 4'}
                  strokeLinecap="round"
                  className="transition-all duration-200 cursor-pointer"
                  onClick={() => onSelectMandi(mandi.id)}
                />
                <g onClick={() => onSelectMandi(mandi.id)} className="cursor-pointer">
                  <rect
                    x={(ORIGIN_X + mx) / 2 - 22}
                    y={(ORIGIN_Y + my) / 2 - 9}
                    width="44"
                    height="17"
                    rx="4"
                    fill={isSelected ? '#15613B' : '#FFFFFF'}
                    stroke={isSelected ? '#15613B' : '#CFD8CE'}
                    strokeWidth="1"
                  />
                  <text
                    x={(ORIGIN_X + mx) / 2}
                    y={(ORIGIN_Y + my) / 2 + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                    fill={isSelected ? '#FFFFFF' : '#2C3D32'}
                  >
                    {mandi.distanceKm} km
                  </text>
                </g>
              </g>
            );
          })}

          {/* Origin Node */}
          <g>
            <circle
              cx={ORIGIN_X}
              cy={ORIGIN_Y}
              r="13"
              fill="#142119"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx={ORIGIN_X} cy={ORIGIN_Y} r="4.5" fill="#4ADE80" />
            <rect
              x={ORIGIN_X - 66}
              y={ORIGIN_Y + 17}
              width="132"
              height="20"
              rx="4"
              fill="#142119"
            />
            <text
              x={ORIGIN_X}
              y={ORIGIN_Y + 30}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="#FFFFFF"
            >
              {placeName.length > 20 ? `${placeName.slice(0, 19)}…` : placeName}
            </text>
          </g>

          {/* Mandi Nodes */}
          {mandis.map((mandi) => {
            const isSelected = mandi.id === selectedMandiId;
            const isBest = mandi.id === bestMandiId;
            const mx = mandi.mapCoords.x;
            const my = mandi.mapCoords.y;

            return (
              <g
                key={mandi.id}
                onClick={() => onSelectMandi(mandi.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Select ${mandi.name}, ${mandi.distanceKm} km away`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMandi(mandi.id);
                  }
                }}
              >
                <circle
                  cx={mx}
                  cy={my}
                  r={isSelected ? 12 : 9.5}
                  fill={isSelected ? '#15613B' : isBest ? '#16A34A' : '#FFFFFF'}
                  stroke={isSelected ? '#0E4429' : isBest ? '#15803D' : '#526356'}
                  strokeWidth="2.2"
                />
                <circle
                  cx={mx}
                  cy={my}
                  r="3.5"
                  fill={isSelected || isBest ? '#FFFFFF' : '#15613B'}
                />
                <rect
                  x={mx - 54}
                  y={my - 29}
                  width="108"
                  height="17"
                  rx="4"
                  fill={isSelected ? '#15613B' : '#FFFFFF'}
                  stroke={isSelected ? '#15613B' : '#CBD5CA'}
                  strokeWidth="1"
                />
                <text
                  x={mx}
                  y={my - 17.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill={isSelected ? '#FFFFFF' : '#142119'}
                >
                  {mandi.shortName.length > 15
                    ? `${mandi.shortName.slice(0, 14)}…`
                    : mandi.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {selectedMandi && (
          <div className="mt-2 rounded-lg border border-[#DCE3DA] bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-[#142119]">
              <span className="font-semibold">{placeName}</span>
              <span className="text-[#6D7E72]">→</span>
              <span className="font-semibold text-[#15613B]">{selectedMandi.name}</span>
              <span className="text-[#4E5D52]">
                ({districtName}, {regionName})
              </span>
              {selectedMandi.isEnam && (
                <span className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                  <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                  e-NAM Integrated
                </span>
              )}
              {selectedMandi.id === bestMandiId && (
                <span className="inline-flex items-center gap-1 rounded bg-[#15613B] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  <Award className="h-2.5 w-2.5" aria-hidden="true" />
                  Best Net
                </span>
              )}
            </div>
            <div className="font-mono tabular-nums text-[#3D4E42]">
              {selectedMandi.routeSummary} · Freight est.{' '}
              {formatINR(selectedMandi.estimatedTripFreightRs)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
