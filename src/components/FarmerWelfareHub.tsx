import { ExternalLink, Landmark, ShieldCheck } from 'lucide-react';
import { formatINR } from '../data/agriData';

interface FarmerWelfareHubProps {
  produceName: string;
  quantity: number;
  unitLabel: string;
  estimatedGrossValue: number;
  bestMandiName: string;
}

const PLEDGE_RATE = 0.75;
const PLEDGE_CAP_RS = 200000;
const INTEREST_FREE_DAYS = 180;

const OFFICIAL_PORTALS = [
  {
    name: 'Telangana Agricultural Marketing',
    domain: 'tgmarketing.co.in',
    url: 'https://tgmarketing.co.in',
    description: 'State AMC yards, arrivals, e-NAM tenders & Rythu Bandhu pledge circulars',
  },
  {
    name: 'National Agmarknet Portal',
    domain: 'agmarknet.gov.in',
    url: 'https://agmarknet.gov.in',
    description: 'Directorate of Marketing & Inspection daily commodity bulletins',
  },
  {
    name: 'e-NAM Digital Trading',
    domain: 'enam.gov.in',
    url: 'https://www.enam.gov.in',
    description: 'Pan-India electronic auction & inter-mandi trading platform',
  },
];

export function FarmerWelfareHub({
  produceName,
  quantity,
  unitLabel,
  estimatedGrossValue,
  bestMandiName,
}: FarmerWelfareHubProps) {
  const safeGross = Math.max(0, estimatedGrossValue);
  const rawSeventyFivePct = Math.round(safeGross * PLEDGE_RATE);
  const eligiblePledgeLoan = Math.min(PLEDGE_CAP_RS, rawSeventyFivePct);
  const capApplied = rawSeventyFivePct > PLEDGE_CAP_RS;

  return (
    <section className="rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#142119]">
            Farmer Credit &amp; Official Portals
          </h2>
          <p className="text-xs text-[#4E5D52]">
            AMC storage pledge loan estimator, farmer welfare notice, and official market portals
          </p>
        </div>
        <span className="text-[11px] font-medium text-[#4E5D52]">
          Telangana Regulated AMC Reference Guide
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Rythu Bandhu Pathakam Pledge Loan Estimator */}
        <div className="lg:col-span-7 rounded-xl border border-[#CFE0D3] bg-[#F4F9F5] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#15613B] shrink-0" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#142119]">
                Rythu Bandhu Pathakam Pledge Loan Estimator
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#3D4E42]">
              If mandi rates today are lower than your target price, you can store your{' '}
              <strong className="text-[#142119]">
                {quantity} {unitLabel} of {produceName}
              </strong>{' '}
              in a regulated AMC godown and access an instant pledge loan of{' '}
              <strong className="text-[#142119]">75% of estimated produce value</strong> (up to{' '}
              <strong className="text-[#142119]">₹2,00,000</strong>),{' '}
              <strong className="text-[#15613B]">interest-free for the first 180 days</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#D7E4DA] font-mono tabular-nums">
            <div className="rounded-lg border border-[#DCE6DE] bg-white px-3 py-2.5">
              <p className="font-sans text-[11px] text-[#5D6E62]">
                Est. Gross Value ({bestMandiName.split(' ')[0]})
              </p>
              <p className="text-base font-bold text-[#142119] mt-0.5">
                {formatINR(safeGross)}
              </p>
            </div>
            <div className="rounded-lg border border-[#DCE6DE] bg-white px-3 py-2.5">
              <p className="font-sans text-[11px] text-[#5D6E62]">
                75% Pledge Eligibility
              </p>
              <p className="text-base font-bold text-[#15613B] mt-0.5">
                {formatINR(eligiblePledgeLoan)}
              </p>
              {capApplied && (
                <p className="font-sans text-[10px] text-[#B45309]">
                  Capped at ₹2,00,000 limit
                </p>
              )}
            </div>
            <div className="rounded-lg border border-[#DCE6DE] bg-white px-3 py-2.5">
              <p className="font-sans text-[11px] text-[#5D6E62]">Interest-Free Window</p>
              <p className="text-base font-bold text-[#142119] mt-0.5">
                {INTEREST_FREE_DAYS} Days
              </p>
              <p className="font-sans text-[10px] text-[#15613B]">0% interest on pledge</p>
            </div>
          </div>

          {/* Rythu Bheema Insurance Notice */}
          <div className="rounded-lg border border-[#D4DDD3] bg-white px-3.5 py-3 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#15613B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-[#3D4E42] leading-relaxed">
              <strong className="text-[#142119]">Rythu Bheema Insurance Notice:</strong>{' '}
              Registered farmers and licensed market workers/hamalis operating at regulated
              Telangana AMCs are eligible for welfare and insurance protection—confirm your active
              pattadar/e-KYC enrollment with the local AMC secretary office.
            </div>
          </div>
        </div>

        {/* Direct Official Portals */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-[#142119]">
              Official Agricultural Marketing Portals
            </h3>
            {OFFICIAL_PORTALS.map((portal) => (
              <a
                key={portal.domain}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-[#E2E6DF] bg-[#FAFBF9] p-3.5 hover:border-[#15613B] hover:bg-[#F3F8F4] transition-colors group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#142119] group-hover:text-[#15613B]">
                      {portal.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#15613B] mt-0.5">
                      {portal.domain}
                    </p>
                    <p className="text-xs text-[#4E5D52] mt-1">{portal.description}</p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-[#5D6E62] group-hover:text-[#15613B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
