import { ExternalLink, MapPin, ShieldCheck, Sprout } from 'lucide-react';
import type { ProduceCategory } from '../data/agriData';

export type FooterCategoryFilter = 'All' | ProduceCategory;

interface AppFooterProps {
  onEditLocation: () => void;
  onSelectCategory: (category: FooterCategoryFilter) => void;
}

const PORTAL_LINKS = [
  {
    name: 'Telangana Agricultural Marketing',
    href: 'https://tgmarketing.co.in',
    subtitle: 'Official Daily Arrivals & Modal Rates',
  },
  {
    name: 'Agmarknet Portal',
    href: 'https://agmarknet.gov.in',
    subtitle: 'National Commodity Price Reference',
  },
  {
    name: 'e-NAM Digital Trading',
    href: 'https://enam.gov.in',
    subtitle: '57 Integrated Telangana Mandis',
  },
];

const QUICK_CATEGORIES: { id: FooterCategoryFilter; label: string }[] = [
  { id: 'Field Crops', label: 'Field Crops' },
  { id: 'Vegetables', label: 'Vegetables' },
  { id: 'Fruits', label: 'Fruits' },
  { id: 'All', label: 'All Produce' },
];

export function AppFooter({ onEditLocation, onSelectCategory }: AppFooterProps) {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* 3-Column Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {/* Column 1: Brand & Problem Statement Summary */}
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white shrink-0">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                AgriPrice Intelligence
              </span>
              <span className="rounded border border-emerald-700/80 bg-emerald-950/70 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-300 whitespace-nowrap">
                PS-AG01 • AgriTech
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-400">
              Empowering farmers to compare dated commodity prices across Telangana markets, deduct
              transport and handling expenses, and estimate true net take-home profit.
            </p>
          </div>

          {/* Column 2: Official Market & e-NAM Portals + Quick Internal Navigation */}
          <div className="space-y-4">
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-white">
                Official Market &amp; e-NAM Portals
              </h2>
              <ul className="space-y-2.5">
                {PORTAL_LINKS.map((portal) => (
                  <li key={portal.href}>
                    <a
                      href={portal.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex flex-col text-left transition-colors duration-150"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 group-hover:text-emerald-300 transition-colors duration-150">
                        <span>{portal.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                      </span>
                      <span className="text-xs text-slate-400">{portal.subtitle}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <p className="text-xs font-semibold text-slate-300">Quick Navigation</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-600 hover:bg-slate-800 hover:text-emerald-300 transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[32px]"
                  >
                    {cat.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onEditLocation}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-700/80 bg-emerald-950/60 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/70 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[32px]"
                >
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Edit Location / Route</span>
                </button>
              </div>
            </div>
          </div>

          {/* Column 3: Telangana AMC Coverage & Farmer Welfare */}
          <div className="space-y-3.5">
            <h2 className="font-display text-sm font-semibold text-white">
              Telangana AMC Coverage &amp; Farmer Welfare
            </h2>

            <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-3.5 space-y-1">
              <p className="font-mono tabular-nums text-xs font-semibold text-emerald-300">
                33 Districts • 197 Regulated AMCs • 87 Sub-Yards
              </p>
              <p className="text-xs text-slate-400">
                Regulated under the Telangana Agricultural Produce &amp; Livestock Markets Act,
                1966.
              </p>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-slate-400">
              <p>
                <strong className="text-slate-200">Rythu Bandhu Pathakam:</strong> Pledge loans up
                to 75% of produce value, capped at ₹2,00,000, interest-free for 180 days.
              </p>
              <p>
                <strong className="text-slate-200">Rythu Bheema:</strong> Farmer life insurance and
                livelihood protection support across regulated market committees.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Mandatory Data Transparency Disclaimer & Copyright */}
        <div className="pt-6 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300 max-w-4xl">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-white">Data Transparency Notice:</strong> Displayed commodity
              rates are from a Simulated Reference Dataset modeled on Telangana Dept. of
              Agricultural Marketing &amp; Agmarknet structures and are explicitly labeled with
              source and date. Simulated prices are never presented as live market feeds.
            </p>
          </div>

          <p className="text-xs text-slate-400 whitespace-nowrap shrink-0 lg:text-right">
            &copy; 2026 AgriPrice Intelligence
          </p>
        </div>
      </div>
    </footer>
  );
}
