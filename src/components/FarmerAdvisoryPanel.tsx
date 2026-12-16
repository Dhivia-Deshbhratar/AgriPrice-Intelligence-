import { useEffect, useState } from 'react';
import { Languages, RefreshCw } from 'lucide-react';
import type {
  AdvisoryLanguage,
  MeasurementUnitId,
} from '../data/agriData';
import { SourceBadge } from './SourceBadge';

interface FarmerAdvisoryPanelProps {
  farmerName: string;
  region: string;
  district: string;
  place: string;
  dateIndex?: number;
  activeDateLabel?: string;
  selectedMandiIds?: string[];
  produceId: string;
  unitId: MeasurementUnitId;
  quantity: number;
  freightRatePerKm: number;
  handlingExpense: number | null;
}

const LANGUAGES: { id: AdvisoryLanguage; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'te', label: 'తెలుగు (Telugu)' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
];

export function FarmerAdvisoryPanel({
  farmerName,
  region,
  district,
  place,
  dateIndex = 6,
  activeDateLabel,
  selectedMandiIds,
  produceId,
  unitId,
  quantity,
  freightRatePerKm,
  handlingExpense,
}: FarmerAdvisoryPanelProps) {
  const [language, setLanguage] = useState<AdvisoryLanguage>('en');
  const [summary, setSummary] = useState<string>('');
  const [engine, setEngine] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const selectedMandisKey = selectedMandiIds?.join(',') ?? '';

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/advisory', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'AgriPriceClient',
          },
          signal: controller.signal,
          body: JSON.stringify({
            language,
            farmerName,
            region,
            district,
            place,
            dateIndex,
            selectedMandiIds,
            produceId,
            unitId,
            quantity,
            freightRatePerKm,
            handlingExpense,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not generate farmer advisory.');
        }
        setSummary(data.summary || '');
        setEngine(data.engine || 'built-in-template');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load advisory summary.');
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    language,
    farmerName,
    region,
    district,
    place,
    dateIndex,
    selectedMandisKey,
    produceId,
    unitId,
    quantity,
    freightRatePerKm,
    handlingExpense,
    refreshTick,
  ]);

  return (
    <section className="rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#F2F7F3] border border-[#D4DDD3] text-[#15613B] shrink-0 mt-0.5">
            <Languages className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#142119]">
              Farmer Advisory Summary
            </h2>
            <p className="text-xs text-[#4E5D52]">
              Plain-language net profit guidance explaining which mandi yields the highest take-home
              income after transport costs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F5F0] border border-[#DCE3DA]"
            role="group"
            aria-label="Advisory language selector"
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                    active
                      ? 'bg-white text-[#142119] shadow-xs'
                      : 'text-[#4E5D52] hover:text-[#142119]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            disabled={loading}
            aria-label="Regenerate farmer advisory summary"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8CE] bg-white px-3 py-1.5 text-xs font-medium text-[#2C3D32] hover:bg-[#F7F8F5] min-h-[38px] whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : loading && !summary ? (
        <div className="space-y-2 rounded-lg border border-[#E8ECE6] bg-[#FAFBF9] p-4 animate-pulse">
          <div className="h-4 bg-[#E2E6DF] rounded w-3/4" />
          <div className="h-4 bg-[#E2E6DF] rounded w-full" />
          <div className="h-4 bg-[#E2E6DF] rounded w-5/6" />
        </div>
      ) : (
        <div className="rounded-lg border border-[#DCE3DA] bg-[#FAFBF9] p-4 sm:p-5 space-y-3">
          <p className="text-[15px] leading-relaxed text-[#142119]">{summary}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6EBE4]">
            <SourceBadge compact dateLabel={activeDateLabel} />
            <span className="text-[11px] text-[#5D6E62]">
              {engine === 'gemini-4-hydrogen'
                ? 'Generated via Gemini Advisory Engine'
                : 'Generated via Built-in Agrarian Advisory Model'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
