import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  Calendar,
  CalendarClock,
  Globe,
  LogOut,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Sprout,
  TrendingDown,
  TrendingUp,
  Truck,
} from 'lucide-react';
import {
  calculateNetRevenueRanking,
  computeProducePricesForMandis,
  formatINR,
  getDistrictSignatureInfo,
  getUnitKgFactor,
  HISTORICAL_DATES,
  MEASUREMENT_UNITS,
  PRODUCE_CATALOG,
  resolveMandisForLocation,
  type MeasurementUnitId,
  type ProduceCategory,
} from '../data/agriData';
import { CATEGORY_IMAGES } from '../data/categoryImages';
import { AppFooter, type FooterCategoryFilter } from './AppFooter';
import { FarmerAdvisoryPanel } from './FarmerAdvisoryPanel';
import { FarmerWelfareHub } from './FarmerWelfareHub';
import { HistoricalPriceChart } from './HistoricalPriceChart';
import { InteractiveRouteMap } from './InteractiveRouteMap';
import { SourceBadge } from './SourceBadge';

type CategoryFilter = 'All' | ProduceCategory;

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Field Crops', label: 'Crops' },
  { id: 'Vegetables', label: 'Vegetables' },
  { id: 'Fruits', label: 'Fruits' },
];

interface DashboardPageProps {
  farmerName: string;
  region: string;
  district: string;
  place: string;
  selectedMandiIds?: string[];
  initialCategory?: CategoryFilter;
  onChangeLocation: () => void;
  onLogout: () => Promise<void>;
}

export function DashboardPage({
  farmerName,
  region,
  district,
  place,
  selectedMandiIds,
  initialCategory = 'All',
  onChangeLocation,
  onLogout,
}: DashboardPageProps) {
  const signatureInfo = useMemo(
    () => getDistrictSignatureInfo(region, district),
    [region, district]
  );

  const [categoryTab, setCategoryTab] = useState<CategoryFilter>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduceId, setSelectedProduceId] = useState<string>(
    () => signatureInfo.signatureProduceIds[0] ?? 'paddy'
  );
  const [unitId, setUnitId] = useState<MeasurementUnitId>('quintal');
  const [selectedDateIndex, setSelectedDateIndex] = useState<number>(
    HISTORICAL_DATES.length - 1
  );
  const [quantityInput, setQuantityInput] = useState<string>('25');
  const [freightRateInput, setFreightRateInput] = useState<string>('19');
  const [handlingMode, setHandlingMode] = useState<'yard' | 'custom'>('yard');
  const [customHandlingInput, setCustomHandlingInput] = useState<string>('300');
  const [focusedMapMandiId, setFocusedMapMandiId] = useState<string>('');

  useEffect(() => {
    setCategoryTab(initialCategory);
    if (initialCategory !== 'All') {
      const firstMatch = PRODUCE_CATALOG.find((p) => p.category === initialCategory);
      if (firstMatch) setSelectedProduceId(firstMatch.id);
    }
  }, [initialCategory]);

  // When district changes, prioritize its primary signature crop at the top
  useEffect(() => {
    if (initialCategory === 'All' && signatureInfo.signatureProduceIds.length > 0) {
      setSelectedProduceId(signatureInfo.signatureProduceIds[0]);
    }
  }, [region, district, signatureInfo.signatureProduceIds, initialCategory]);

  const mandis = useMemo(
    () => resolveMandisForLocation(region, district, place, selectedMandiIds),
    [region, district, place, selectedMandiIds]
  );

  const activeDateLabel = HISTORICAL_DATES[selectedDateIndex] ?? HISTORICAL_DATES[6];

  const signatureIdSet = useMemo(
    () => new Set(signatureInfo.signatureProduceIds),
    [signatureInfo.signatureProduceIds]
  );

  const filteredProduce = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCE_CATALOG.filter((item) => {
      const catMatch = categoryTab === 'All' || item.category === categoryTab;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.gradeLabel.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const aSig = signatureIdSet.has(a.id) ? 0 : 1;
      const bSig = signatureIdSet.has(b.id) ? 0 : 1;
      return aSig - bSig;
    });
  }, [categoryTab, searchQuery, signatureIdSet]);

  const signatureProduceItems = useMemo(
    () =>
      signatureInfo.signatureProduceIds
        .map((id) => PRODUCE_CATALOG.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [signatureInfo.signatureProduceIds]
  );

  const selectedProduce = useMemo(
    () => PRODUCE_CATALOG.find((p) => p.id === selectedProduceId) ?? PRODUCE_CATALOG[0],
    [selectedProduceId]
  );

  const selectedUnit = useMemo(
    () => MEASUREMENT_UNITS.find((u) => u.id === unitId) ?? MEASUREMENT_UNITS[0],
    [unitId]
  );

  const unitKgFactor = useMemo(
    () => getUnitKgFactor(selectedUnit.id, selectedProduce),
    [selectedUnit.id, selectedProduce]
  );

  const snapshots = useMemo(
    () =>
      computeProducePricesForMandis(
        selectedProduce,
        mandis,
        selectedUnit.id,
        selectedDateIndex
      ),
    [selectedProduce, mandis, selectedUnit.id, selectedDateIndex]
  );

  const quantity = Math.max(0, Number.parseFloat(quantityInput) || 0);
  const freightRatePerKm = Math.max(0, Number.parseFloat(freightRateInput) || 0);
  const handlingOverride =
    handlingMode === 'custom'
      ? Math.max(0, Number.parseFloat(customHandlingInput) || 0)
      : null;

  const rankedResults = useMemo(
    () =>
      calculateNetRevenueRanking(
        mandis,
        snapshots,
        quantity,
        freightRatePerKm,
        handlingOverride
      ),
    [mandis, snapshots, quantity, freightRatePerKm, handlingOverride]
  );

  const bestResult = rankedResults[0];
  const highestGrossResult = useMemo(
    () =>
      [...rankedResults].sort(
        (a, b) => b.snapshot.convertedUnitPrice - a.snapshot.convertedUnitPrice
      )[0],
    [rankedResults]
  );

  const activeMapMandiId = mandis.some((m) => m.id === focusedMapMandiId)
    ? focusedMapMandiId
    : bestResult?.mandi.id ?? mandis[0]?.id ?? '';

  const totalProduceKg = Math.round(quantity * unitKgFactor * 10) / 10;

  function handleFooterSelectCategory(cat: FooterCategoryFilter) {
    setCategoryTab(cat);
    if (cat !== 'All') {
      const currentMatches = selectedProduce.category === cat;
      if (!currentMatches) {
        const firstInCat = PRODUCE_CATALOG.find((p) => p.category === cat);
        if (firstInCat) setSelectedProduceId(firstInCat.id);
      }
    }
    const el = document.getElementById('produce-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col">
      {/* Top Context Bar */}
      <header className="border-b border-[#E2E6DF] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#15613B] text-white">
              <Sprout className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#142119]">
              AgriPrice Intelligence
            </span>
          </div>

          <div className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-2 text-sm text-[#3D4E42] border-t lg:border-t-0 pt-2 lg:pt-0 border-[#ECEFE9]">
            <MapPin className="h-4 w-4 text-[#15613B] shrink-0" aria-hidden="true" />
            <span className="truncate">
              <strong className="text-[#142119]">{farmerName}</strong>
              <span className="mx-1.5 text-[#8A988E]" aria-hidden="true">
                |
              </span>
              <span>
                {place}, {district}, {region}
              </span>
            </span>
          </div>

          <div className="order-2 lg:order-3 flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onChangeLocation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7D4CA] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#15613B] hover:bg-[#F2F5F0] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Change Location / Route</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#3D4E42] hover:bg-[#F2F5F0] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Global Reference Data Disclosure + Date Filter + Active Measurement Unit Bar */}
        <section className="rounded-xl border border-[#E2E6DF] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#142119]">
                Regional Market Comparison &amp; Net Revenue Intelligence
              </h1>
              <p className="text-xs sm:text-sm text-[#4E5D52] mt-0.5">
                Showing dated commodity reference rates, unit conversions, and net selling revenue
                from {place} ({district}) after freight &amp; handling expenses.
              </p>
            </div>
            <SourceBadge dateLabel={activeDateLabel} />
          </div>

          {/* Date Filter & Measurement Unit Selector */}
          <div className="pt-3 border-t border-[#ECEFE9] grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="dash-date-filter"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#142119] mb-1.5"
              >
                <Calendar className="h-3.5 w-3.5 text-[#15613B]" aria-hidden="true" />
                <span>Price Date Filter</span>
              </label>
              <select
                id="dash-date-filter"
                value={selectedDateIndex}
                onChange={(e) => setSelectedDateIndex(Number(e.target.value))}
                className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 font-mono text-xs sm:text-sm font-medium text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[40px]"
              >
                {HISTORICAL_DATES.map((d, idx) => (
                  <option key={d} value={idx}>
                    {d} {idx === HISTORICAL_DATES.length - 1 ? '(Latest)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-9 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#142119]">
                  Measurement Unit (Synchronized Across Dashboard)
                </span>
                <span className="font-mono tabular-nums text-xs text-[#4E5D52]">
                  1 {selectedUnit.label} ={' '}
                  <strong className="text-[#142119]">
                    {unitKgFactor.toFixed(2).replace(/\.00$/, '')} kg
                  </strong>
                  {selectedUnit.id === 'dozen'
                    ? ` (12 pcs × ${Math.round(selectedProduce.avgPieceWeightKg * 1000)}g avg)`
                    : ''}
                </span>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Measurement unit selector"
              >
                {MEASUREMENT_UNITS.map((u) => {
                  const active = u.id === unitId;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnitId(u.id)}
                      aria-pressed={active}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                        active
                          ? 'border-[#15613B] bg-[#15613B] text-white'
                          : 'border-[#D4DDD3] bg-[#FAFBF9] text-[#2C3D32] hover:bg-[#EDF3EE]'
                      }`}
                    >
                      {u.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Grid: Left Produce Catalog | Right Net Calculator & Market Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Multi-Category Produce Catalog with Pre-Highlighted District Signature Crops */}
          <aside
            id="produce-catalog"
            className="lg:col-span-4 rounded-xl border border-[#E2E6DF] bg-white overflow-hidden"
          >
            <div className="relative h-36 w-full bg-[#1C2B22]">
              <img
                src={
                  CATEGORY_IMAGES[selectedProduce.category] ??
                  CATEGORY_IMAGES['Field Crops']
                }
                alt={`${selectedProduce.category} produce reference view`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] text-emerald-200">{selectedProduce.category}</p>
                  <p className="font-display text-xl font-bold leading-tight">
                    {selectedProduce.name}
                  </p>
                  <p className="text-xs text-white/80">{selectedProduce.gradeLabel}</p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="text-[11px] text-white/80">Base Rate</p>
                  <p className="text-sm font-semibold">
                    {formatINR(
                      (selectedProduce.basePricePerQuintal / 100) * unitKgFactor,
                      true
                    )}
                    /{selectedUnit.shortLabel}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-3.5">
              {signatureProduceItems.length > 0 && (
                <div className="rounded-lg border border-[#CFE0D3] bg-[#F4F9F5] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15613B]">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Signature Crops in {district}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {signatureProduceItems.map((item) => {
                      const active = item.id === selectedProduce.id;
                      return (
                        <button
                          key={`sig-${item.id}`}
                          type="button"
                          onClick={() => {
                            setCategoryTab('All');
                            setSelectedProduceId(item.id);
                          }}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                            active
                              ? 'border-[#15613B] bg-[#15613B] text-white'
                              : 'border-[#B9D1C0] bg-white text-[#142119] hover:bg-[#E8F2EB]'
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Category Tabs */}
              <div
                className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#F2F5F0] border border-[#E2E6DF]"
                role="tablist"
                aria-label="Produce categories"
              >
                {CATEGORY_TABS.map((tab) => {
                  const active = categoryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryTab(tab.id)}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                        active
                          ? 'bg-white text-[#142119] shadow-xs'
                          : 'text-[#4E5D52] hover:text-[#142119]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#6D7E72] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search paddy, red gram, turmeric..."
                  aria-label="Search produce catalog"
                  className="w-full rounded-lg border border-[#CFD8CE] bg-[#FAFBF9] pl-9 pr-3 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[40px]"
                />
              </div>

              <SourceBadge compact dateLabel={activeDateLabel} className="w-full" />

              {/* Produce Items List */}
              <div className="divide-y divide-[#ECEFE9] max-h-[500px] overflow-y-auto pr-0.5">
                {filteredProduce.map((item) => {
                  const isSelected = item.id === selectedProduce.id;
                  const isSig = signatureIdSet.has(item.id);
                  const itemPrices = computeProducePricesForMandis(
                    item,
                    mandis,
                    selectedUnit.id,
                    selectedDateIndex
                  );
                  const pricesArr = Object.values(itemPrices).map((s) => s.convertedUnitPrice);
                  const minPrice = Math.min(...pricesArr);
                  const maxPrice = Math.max(...pricesArr);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedProduceId(item.id)}
                      className={`w-full text-left px-3 py-3 transition-colors flex items-center justify-between gap-3 ${
                        isSelected ? 'bg-[#EFF6F1]' : 'bg-white hover:bg-[#FAFBF9]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm font-semibold truncate ${
                              isSelected ? 'text-[#15613B]' : 'text-[#142119]'
                            }`}
                          >
                            {item.name}
                          </span>
                          {isSig && (
                            <span className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 shrink-0">
                              Signature
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5D6E62] truncate">
                          {item.category} · {item.gradeLabel}
                        </p>
                      </div>

                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <p className="text-xs font-semibold text-[#142119]">
                          {formatINR(minPrice, true)} – {formatINR(maxPrice, true)}
                        </p>
                        <p className="text-[10px] text-[#5D6E62]">
                          per {selectedUnit.shortLabel} · {activeDateLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {filteredProduce.length === 0 && (
                  <div className="py-8 text-center space-y-2">
                    <p className="text-sm text-[#4E5D52]">
                      No produce matches &ldquo;{searchQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryTab('All');
                      }}
                      className="text-xs font-semibold text-[#15613B] hover:underline"
                    >
                      Reset catalog filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Right Column: Net Revenue Calculator + Ranked 4-Market Comparison */}
          <div className="lg:col-span-8 space-y-6">
            {/* Net Selling Revenue Calculator Inputs */}
            <section className="rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-[#15613B]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-[#142119]">
                    Net Selling Revenue Calculator — {selectedProduce.name}
                  </h2>
                </div>
                <span className="font-mono tabular-nums text-xs text-[#4E5D52]">
                  Total load:{' '}
                  <strong className="text-[#142119]">
                    {totalProduceKg.toLocaleString('en-IN')} kg
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="calc-qty"
                    className="block text-xs font-semibold text-[#142119] mb-1.5"
                  >
                    Quantity ({selectedUnit.shortLabel})
                  </label>
                  <input
                    id="calc-qty"
                    type="number"
                    min="0"
                    step="1"
                    value={quantityInput}
                    onChange={(e) => setQuantityInput(e.target.value)}
                    className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 font-mono tabular-nums text-sm font-semibold text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-freight"
                    className="block text-xs font-semibold text-[#142119] mb-1.5"
                  >
                    Transport Freight Rate (₹ per km)
                  </label>
                  <input
                    id="calc-freight"
                    type="number"
                    min="0"
                    step="1"
                    value={freightRateInput}
                    onChange={(e) => setFreightRateInput(e.target.value)}
                    className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 font-mono tabular-nums text-sm font-semibold text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="calc-handling"
                      className="block text-xs font-semibold text-[#142119]"
                    >
                      Loading / Mandi Expenses (₹)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setHandlingMode((m) => (m === 'yard' ? 'custom' : 'yard'))
                      }
                      className="text-[11px] font-semibold text-[#15613B] hover:underline"
                    >
                      {handlingMode === 'yard' ? 'Use Custom ₹' : 'Use Yard Default'}
                    </button>
                  </div>
                  {handlingMode === 'custom' ? (
                    <input
                      id="calc-handling"
                      type="number"
                      min="0"
                      step="10"
                      value={customHandlingInput}
                      onChange={(e) => setCustomHandlingInput(e.target.value)}
                      className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3.5 py-2.5 font-mono tabular-nums text-sm font-semibold text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[44px]"
                    />
                  ) : (
                    <div
                      id="calc-handling"
                      className="w-full rounded-lg border border-[#DCE3DA] bg-[#FAFBF9] px-3.5 py-2.5 text-xs font-medium text-[#3D4E42] flex items-center min-h-[44px]"
                    >
                      Yard-specific handling (₹200–₹460)
                    </div>
                  )}
                </div>
              </div>

              {/* Best Net Profit Summary Strip */}
              {bestResult && (
                <div className="rounded-lg border border-[#CFE0D3] bg-[#F2F7F3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-[#15613B]" aria-hidden="true" />
                      <span className="text-xs font-bold text-[#15613B]">
                        Best Net Profit Recommendation ({activeDateLabel})
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#142119]">
                      Sell at {bestResult.mandi.name} ({bestResult.mandi.distanceKm} km) for{' '}
                      <span className="font-mono tabular-nums text-[#15613B]">
                        {formatINR(bestResult.netRevenue)}
                      </span>{' '}
                      net take-home
                    </p>
                    {highestGrossResult &&
                      highestGrossResult.mandi.id !== bestResult.mandi.id && (
                        <p className="text-xs text-[#3D4E42]">
                          Note: {highestGrossResult.mandi.shortName} quotes a higher gross rate (
                          {formatINR(highestGrossResult.snapshot.convertedUnitPrice, true)}/
                          {selectedUnit.shortLabel}), but extra transport costs lower its net
                          profit to {formatINR(highestGrossResult.netRevenue)}.
                        </p>
                      )}
                  </div>
                  <div className="text-left sm:text-right shrink-0 font-mono tabular-nums">
                    <p className="text-[11px] text-[#4E5D52]">Est. Net Selling Revenue</p>
                    <p className="text-2xl font-bold text-[#15613B]">
                      {formatINR(bestResult.netRevenue)}
                    </p>
                  </div>
                </div>
              )}

              <SourceBadge dateLabel={activeDateLabel} />
            </section>

            {/* 4 Ranked Market Cards */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#142119]">
                  {mandis.length} Mandis Ranked by Net Take-Home Revenue
                </h2>
                <SourceBadge compact dateLabel={activeDateLabel} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rankedResults.map((row) => {
                  const isUp = row.snapshot.dayChangePct >= 0;
                  return (
                    <article
                      key={row.mandi.id}
                      onClick={() => setFocusedMapMandiId(row.mandi.id)}
                      className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 cursor-pointer transition-colors ${
                        row.isBestNetProfit
                          ? 'border-[#15613B] bg-[#F4FBF6]'
                          : 'border-[#E2E6DF] bg-white hover:border-[#B9C7BA]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono tabular-nums text-xs font-bold text-[#4E5D52]">
                                #{row.rank}
                              </span>
                              {row.isBestNetProfit && (
                                <span className="inline-flex items-center gap-1 rounded bg-[#15613B] px-2 py-0.5 text-[10px] font-semibold text-white">
                                  <Award className="h-3 w-3" aria-hidden="true" />
                                  Best Net Profit
                                </span>
                              )}
                              {row.mandi.isEnam && (
                                <span className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                                  <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                                  e-NAM
                                </span>
                              )}
                              {row.isHighestGrossPrice && !row.isBestNetProfit && (
                                <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                                  Highest Gross Rate
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-base font-bold text-[#142119] mt-1">
                              {row.mandi.name}
                            </h3>
                            <p className="text-xs text-[#4E5D52]">
                              {row.mandi.distanceKm} km · {row.mandi.routeSummary}
                            </p>
                          </div>

                          <div className="text-right font-mono tabular-nums shrink-0">
                            <p className="text-base font-bold text-[#142119]">
                              {formatINR(row.snapshot.convertedUnitPrice, true)}
                            </p>
                            <p className="text-[11px] text-[#5D6E62]">
                              per {selectedUnit.shortLabel}
                            </p>
                            <p
                              className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                                isUp ? 'text-[#16A34A]' : 'text-[#DC2626]'
                              }`}
                            >
                              {isUp ? (
                                <TrendingUp className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <TrendingDown className="h-3 w-3" aria-hidden="true" />
                              )}
                              {isUp ? '+' : ''}
                              {row.snapshot.dayChangePct}%
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 text-[11px] text-[#5D6E62]">
                          {row.mandi.isSubYard ? (
                            <CalendarClock
                              className="h-3.5 w-3.5 text-[#B45309] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <MapPin
                              className="h-3.5 w-3.5 text-[#15613B] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {row.mandi.scheduleNote} · Key:{' '}
                            {row.mandi.keyCommodities.slice(0, 3).join(', ')}
                          </span>
                        </div>

                        {/* Breakdown rows */}
                        <div className="pt-2.5 border-t border-[#E6EBE4] space-y-1.5 text-xs font-mono tabular-nums">
                          <div className="flex justify-between text-[#3D4E42]">
                            <span>
                              Gross ({quantity} × {formatINR(row.snapshot.convertedUnitPrice, true)})
                            </span>
                            <span className="font-semibold text-[#142119]">
                              {formatINR(row.grossRevenue)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#B45309]">
                            <span className="inline-flex items-center gap-1 font-sans">
                              <Truck className="h-3 w-3" aria-hidden="true" />
                              Freight ({row.mandi.distanceKm} km × {formatINR(freightRatePerKm)}/km)
                            </span>
                            <span>−{formatINR(row.transportCost)}</span>
                          </div>
                          <div className="flex justify-between text-[#5D6E62]">
                            <span className="font-sans">Loading &amp; Mandi Handling</span>
                            <span>−{formatINR(row.handlingCost)}</span>
                          </div>
                          <div className="flex justify-between pt-1.5 border-t border-[#E6EBE4] text-sm font-bold">
                            <span className="font-sans text-[#142119]">Net Selling Revenue</span>
                            <span
                              className={
                                row.netRevenue >= 0 ? 'text-[#15613B]' : 'text-[#DC2626]'
                              }
                            >
                              {formatINR(row.netRevenue)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <SourceBadge compact dateLabel={activeDateLabel} />
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Side-by-Side Comparison Table */}
            <section className="rounded-xl border border-[#E2E6DF] bg-white overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E8ECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#142119]">
                    Side-by-Side Market Comparison Table
                  </h2>
                  <p className="text-xs text-[#4E5D52]">
                    Showing {selectedProduce.name} converted to {selectedUnit.label} for{' '}
                    {quantity} units on {activeDateLabel}
                  </p>
                </div>
                <SourceBadge compact dateLabel={activeDateLabel} />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-[#E8ECE6] bg-[#FAFBF9] text-[11px] font-semibold text-[#4E5D52]">
                      <th className="py-3 px-4">Rank &amp; Mandi</th>
                      <th className="py-3 px-3 text-right">Distance</th>
                      <th className="py-3 px-3 text-right">
                        Rate ({selectedUnit.shortLabel})
                      </th>
                      <th className="py-3 px-3 text-right">Gross Value</th>
                      <th className="py-3 px-3 text-right">Freight + Handling</th>
                      <th className="py-3 px-4 text-right">Net Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFE9] text-sm">
                    {rankedResults.map((row) => (
                      <tr
                        key={row.mandi.id}
                        className={
                          row.isBestNetProfit ? 'bg-[#F3F8F4]' : 'hover:bg-[#FAFBF9]'
                        }
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono tabular-nums text-xs font-bold text-[#4E5D52]">
                              #{row.rank}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="font-semibold text-[#142119]">
                                  {row.mandi.name}
                                </p>
                                {row.mandi.isEnam && (
                                  <span className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                                    e-NAM
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#5D6E62]">
                                {row.mandi.routeSummary} · Simulated Ref (tgmarketing.co.in ·{' '}
                                {activeDateLabel})
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-[#3D4E42]">
                          {row.mandi.distanceKm} km
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#142119]">
                          {formatINR(row.snapshot.convertedUnitPrice, true)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-[#3D4E42]">
                          {formatINR(row.grossRevenue)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-[#B45309]">
                          −{formatINR(row.totalExpenses)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                          <span
                            className={
                              row.isBestNetProfit
                                ? 'text-[#15613B]'
                                : row.netRevenue < 0
                                ? 'text-[#DC2626]'
                                : 'text-[#142119]'
                            }
                          >
                            {formatINR(row.netRevenue)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>

        {/* Farmer Welfare, Rythu Bandhu Pledge Loan Estimator & Official Portals Hub */}
        {bestResult && (
          <FarmerWelfareHub
            produceName={selectedProduce.name}
            quantity={quantity}
            unitLabel={selectedUnit.label}
            estimatedGrossValue={bestResult.grossRevenue}
            bestMandiName={bestResult.mandi.name}
          />
        )}

        {/* 7-Day Historical Chart + Multilingual Advisory & Route Map */}
        <div className="space-y-6">
          <HistoricalPriceChart
            produce={selectedProduce}
            unit={selectedUnit}
            mandis={mandis}
            snapshots={snapshots}
            bestMandiId={bestResult?.mandi.id ?? mandis[0]?.id ?? ''}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <FarmerAdvisoryPanel
                farmerName={farmerName}
                region={region}
                district={district}
                place={place}
                dateIndex={selectedDateIndex}
                activeDateLabel={activeDateLabel}
                selectedMandiIds={mandis.map((m) => m.id)}
                produceId={selectedProduce.id}
                unitId={selectedUnit.id}
                quantity={quantity}
                freightRatePerKm={freightRatePerKm}
                handlingExpense={handlingOverride}
              />
            </div>

            <div className="lg:col-span-5">
              <InteractiveRouteMap
                placeName={place}
                districtName={district}
                regionName={region}
                mandis={mandis}
                selectedMandiId={activeMapMandiId}
                onSelectMandi={setFocusedMapMandiId}
                bestMandiId={bestResult?.mandi.id}
              />
            </div>
          </div>
        </div>
      </main>

      <AppFooter
        onEditLocation={onChangeLocation}
        onSelectCategory={handleFooterSelectCategory}
      />
    </div>
  );
}
