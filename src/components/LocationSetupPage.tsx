import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  Globe,
  LogOut,
  MapPin,
  Navigation,
  Search,
  Sprout,
  Truck,
} from 'lucide-react';
import {
  formatINR,
  INDIA_REGIONS,
  resolveAllMandisForLocation,
  resolveMandisForLocation,
  TELANGANA_ACT_SUMMARY,
  type ProduceCategory,
} from '../data/agriData';
import { AppFooter, type FooterCategoryFilter } from './AppFooter';
import { InteractiveRouteMap } from './InteractiveRouteMap';
import { SourceBadge } from './SourceBadge';

export interface FarmerLocationSelection {
  region: string;
  district: string;
  place: string;
  selectedMandiIds: string[];
}

interface LocationSetupPageProps {
  farmerName: string;
  initialLocation?: {
    region: string;
    district: string;
    place: string;
    selectedMandiIds?: string[];
  } | null;
  onProceedToDashboard: (
    selection: FarmerLocationSelection,
    initialCategory?: 'All' | ProduceCategory
  ) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function LocationSetupPage({
  farmerName,
  initialLocation,
  onProceedToDashboard,
  onLogout,
}: LocationSetupPageProps) {
  const defaultRegion =
    INDIA_REGIONS.find((r) => r.name === initialLocation?.region)?.name ?? INDIA_REGIONS[0].name;
  const defaultDistrictObj =
    INDIA_REGIONS.find((r) => r.name === defaultRegion)?.districts.find(
      (d) => d.name === initialLocation?.district
    ) ?? INDIA_REGIONS.find((r) => r.name === defaultRegion)!.districts[0];

  const [region, setRegion] = useState(defaultRegion);
  const [district, setDistrict] = useState(defaultDistrictObj.name);
  const [place, setPlace] = useState(
    initialLocation?.place || defaultDistrictObj.places[0]
  );
  const [placeSearch, setPlaceSearch] = useState('');
  const [customMandiIds, setCustomMandiIds] = useState<string[] | undefined>(
    initialLocation?.selectedMandiIds
  );
  const [focusedMandiId, setFocusedMandiId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentRegionObj = useMemo(
    () => INDIA_REGIONS.find((r) => r.name === region) ?? INDIA_REGIONS[0],
    [region]
  );

  const currentDistrictObj = useMemo(
    () =>
      currentRegionObj.districts.find((d) => d.name === district) ??
      currentRegionObj.districts[0],
    [currentRegionObj, district]
  );

  const filteredPlaces = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    if (!q) return currentDistrictObj.places;
    return currentDistrictObj.places.filter((p) => p.toLowerCase().includes(q));
  }, [currentDistrictObj, placeSearch]);

  const effectivePlace = place.trim() || currentDistrictObj.places[0];

  const allMandis = useMemo(
    () =>
      resolveAllMandisForLocation(
        currentRegionObj.name,
        currentDistrictObj.name,
        effectivePlace
      ),
    [currentRegionObj.name, currentDistrictObj.name, effectivePlace]
  );

  const comparisonMandis = useMemo(
    () =>
      resolveMandisForLocation(
        currentRegionObj.name,
        currentDistrictObj.name,
        effectivePlace,
        customMandiIds
      ),
    [currentRegionObj.name, currentDistrictObj.name, effectivePlace, customMandiIds]
  );

  const comparisonIdSet = useMemo(
    () => new Set(comparisonMandis.map((m) => m.id)),
    [comparisonMandis]
  );

  const activeMapMandiId = comparisonMandis.some((m) => m.id === focusedMandiId)
    ? focusedMandiId
    : comparisonMandis[0]?.id ?? '';

  function handleRegionChange(nextRegion: string) {
    setRegion(nextRegion);
    const rObj = INDIA_REGIONS.find((r) => r.name === nextRegion) ?? INDIA_REGIONS[0];
    const firstDist = rObj.districts[0];
    setDistrict(firstDist.name);
    setPlace(firstDist.places[0]);
    setPlaceSearch('');
    setCustomMandiIds(undefined);
    setFocusedMandiId('');
  }

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    const dObj =
      currentRegionObj.districts.find((d) => d.name === nextDistrict) ??
      currentRegionObj.districts[0];
    setPlace(dObj.places[0]);
    setPlaceSearch('');
    setCustomMandiIds(undefined);
    setFocusedMandiId('');
  }

  function toggleMandiInComparison(mandiId: string) {
    const current = comparisonMandis.map((m) => m.id);
    if (current.includes(mandiId)) {
      if (current.length <= 2) return;
      setCustomMandiIds(current.filter((id) => id !== mandiId));
    } else if (current.length < 4) {
      setCustomMandiIds([...current, mandiId]);
    } else {
      setCustomMandiIds([...current.slice(0, 3), mandiId]);
    }
    setFocusedMandiId(mandiId);
  }

  async function handleProceed(initialCategory?: FooterCategoryFilter) {
    setError(null);
    if (!effectivePlace || effectivePlace.length < 2) {
      setError('Please select or enter your village, town, or mandal name.');
      return;
    }
    setSaving(true);
    try {
      await onProceedToDashboard(
        {
          region: currentRegionObj.name,
          district: currentDistrictObj.name,
          place: effectivePlace,
          selectedMandiIds: comparisonMandis.map((m) => m.id),
        },
        initialCategory
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save location setup.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#E2E6DF] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#15613B] text-white">
              <Sprout className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#142119]">
              AgriPrice Intelligence
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-sm text-[#4E5D52]">
            <span className="whitespace-nowrap shrink-0">
              Farmer: <strong className="text-[#142119]">{farmerName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0 text-[#15613B] font-semibold">
              Step 3 of 4 · Location &amp; Route Setup
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#3D4E42] border border-[#CFD8CE] rounded-lg hover:bg-[#F2F5F0] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#15613B] mb-1">
              Step 3 of 4 · Regulated AMC Yards &amp; Regional Freight Routes
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142119]">
              Select your Region, District &amp; Village
            </h1>
            <p className="text-sm text-[#4E5D52] mt-1">
              {currentRegionObj.name === 'Telangana'
                ? `Regulated under the ${TELANGANA_ACT_SUMMARY.actName} (${TELANGANA_ACT_SUMMARY.totalAmcs} AMCs, ${TELANGANA_ACT_SUMMARY.totalSubYards} sub-yards, ${TELANGANA_ACT_SUMMARY.totalEnamMandis} e-NAM mandis).`
                : 'Calculate road distances, primary highway routes, and trip freight estimates to nearby regulated mandis.'}
            </p>
          </div>
          <SourceBadge />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Cascading Location Selectors */}
          <section className="lg:col-span-5 rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6 space-y-5">
            <div>
              <label
                htmlFor="loc-region"
                className="block text-sm font-semibold text-[#142119] mb-1.5"
              >
                1. Region / State
              </label>
              <select
                id="loc-region"
                value={currentRegionObj.name}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 text-sm text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
              >
                {INDIA_REGIONS.map((r) => (
                  <option key={r.code} value={r.name}>
                    {r.name} ({r.districts.length}{' '}
                    {r.districts.length === 1 ? 'district' : 'districts'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="loc-district"
                className="block text-sm font-semibold text-[#142119] mb-1.5"
              >
                2. District ({currentRegionObj.districts.length} available in{' '}
                {currentRegionObj.name})
              </label>
              <select
                id="loc-district"
                value={currentDistrictObj.name}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 text-sm text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
              >
                {currentRegionObj.districts.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#4E5D52] mt-1.5">
                Key district commodities:{' '}
                <strong className="text-[#142119]">
                  {currentDistrictObj.keyCommodities.join(', ')}
                </strong>
              </p>
            </div>

            <div className="space-y-2.5">
              <label
                htmlFor="loc-place-input"
                className="block text-sm font-semibold text-[#142119]"
              >
                3. Place / Village or Mandal (select or enter custom)
              </label>

              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#6D7E72] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={placeSearch}
                  onChange={(e) => setPlaceSearch(e.target.value)}
                  placeholder={`Filter places in ${currentDistrictObj.name}...`}
                  aria-label="Filter suggested places"
                  className="w-full rounded-lg border border-[#CFD8CE] bg-[#FAFBF9] pl-9 pr-3.5 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[40px]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {filteredPlaces.map((p) => {
                  const active = place.trim().toLowerCase() === p.toLowerCase();
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlace(p)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                        active
                          ? 'border-[#15613B] bg-[#15613B] text-white'
                          : 'border-[#D4DDD3] bg-[#F7F9F6] text-[#2C3D32] hover:bg-[#ECF1EA]'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                {filteredPlaces.length === 0 && (
                  <p className="text-xs text-[#5D6E62]">
                    No preset match—enter your custom village or mandal below.
                  </p>
                )}
              </div>

              <div className="pt-1">
                <label
                  htmlFor="loc-place-input"
                  className="block text-xs font-medium text-[#4E5D52] mb-1"
                >
                  Selected / Custom Village or Mandal
                </label>
                <input
                  id="loc-place-input"
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="Type your village or mandal name"
                  className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 text-sm font-medium text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#E8ECE6] space-y-2.5">
              <p className="text-xs text-[#4E5D52]">
                Comparing{' '}
                <strong className="text-[#142119]">{comparisonMandis.length} markets</strong>:{' '}
                {comparisonMandis.map((m) => m.shortName).join(', ')}.
              </p>
              <button
                type="button"
                onClick={() => handleProceed()}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#15613B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#114F30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15613B] transition-colors min-h-[46px] disabled:opacity-60"
              >
                <span>{saving ? 'Saving Route Setup...' : 'Proceed to Dashboard'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Right: Interactive Map + Regulated District AMCs & Regional Hubs */}
          <section className="lg:col-span-7 space-y-5">
            <InteractiveRouteMap
              placeName={effectivePlace}
              districtName={currentDistrictObj.name}
              regionName={currentRegionObj.name}
              mandis={comparisonMandis}
              selectedMandiId={activeMapMandiId}
              onSelectMandi={setFocusedMandiId}
            />

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#142119]">
                    Regulated AMCs in {currentDistrictObj.name} &amp; Nearby Major Hubs
                  </h2>
                  <p className="text-xs text-[#4E5D52]">
                    {allMandis.length} markets loaded from {effectivePlace} · Click any yard to
                    include it in your 4-market Dashboard comparison
                  </p>
                </div>
                <span className="text-xs text-[#15613B] font-mono tabular-nums font-semibold">
                  {comparisonMandis.length}/4 active for comparison
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {allMandis.map((mandi) => {
                  const inComparison = comparisonIdSet.has(mandi.id);
                  const isFocused = mandi.id === activeMapMandiId;

                  return (
                    <button
                      key={mandi.id}
                      type="button"
                      onClick={() => toggleMandiInComparison(mandi.id)}
                      className={`text-left rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                        inComparison
                          ? isFocused
                            ? 'border-[#15613B] bg-[#EFF6F1]'
                            : 'border-[#73A385] bg-[#F7FBF8]'
                          : 'border-[#E2E6DF] bg-white hover:border-[#B9C7BA]'
                      }`}
                    >
                      <div className="space-y-2 w-full">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              {mandi.isEnam && (
                                <span className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                                  <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                                  e-NAM Integrated
                                </span>
                              )}
                              {mandi.isRegionalHub && (
                                <span className="inline-flex items-center rounded border border-[#CBD5CA] bg-[#F2F5F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#3D4E42]">
                                  Major Regional Hub
                                </span>
                              )}
                              {inComparison && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-[#15613B] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                  In 4-Way Compare
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-base font-semibold text-[#142119]">
                              {mandi.name}
                            </h3>
                            <p className="text-[11px] text-[#5D6E62]">{mandi.mandiType}</p>
                          </div>

                          <span className="font-mono tabular-nums text-sm font-semibold text-[#15613B] whitespace-nowrap shrink-0">
                            {mandi.distanceKm} km
                          </span>
                        </div>

                        <p className="text-[11px] text-[#3D4E42]">
                          <strong className="text-[#142119]">Key Commodities:</strong>{' '}
                          {mandi.keyCommodities.join(', ')}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[#E8ECE6] space-y-1.5 text-xs text-[#3D4E42] w-full">
                        <div className="flex items-center gap-1.5">
                          <Navigation className="h-3.5 w-3.5 text-[#15613B] shrink-0" aria-hidden="true" />
                          <span className="truncate">{mandi.routeHighway}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#4E5D52]">
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            ~{mandi.durationMins} mins
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#142119]">
                            <Truck className="h-3.5 w-3.5 text-[#B45309] shrink-0" aria-hidden="true" />
                            Est. Freight: {formatINR(mandi.estimatedTripFreightRs)}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-[11px] text-[#5D6E62]">
                          {mandi.isSubYard ? (
                            <CalendarClock className="h-3.5 w-3.5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <span>{mandi.scheduleNote}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>

      <AppFooter
        onEditLocation={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          document.getElementById('loc-region')?.focus();
        }}
        onSelectCategory={(cat) => {
          void handleProceed(cat);
        }}
      />
    </div>
  );
}
