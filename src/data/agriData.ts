import {
  TELANGANA_ACT_SUMMARY,
  TELANGANA_DISTRICTS,
  TELANGANA_ENAM_MANDIS,
  TELANGANA_MAJOR_HUBS,
} from './telanganaAmcs.js';

export type FarmingCategory = 'Field Crops' | 'Vegetables' | 'Fruits' | 'Mixed';
export type ProduceCategory = 'Field Crops' | 'Vegetables' | 'Fruits';
export type MeasurementUnitId =
  | 'kg'
  | 'quintal'
  | 'tonne'
  | 'maund'
  | 'crate'
  | 'bag'
  | 'dozen';

export type AdvisoryLanguage = 'en' | 'te' | 'hi';

export const REFERENCE_DATE_LABEL = '16 Dec 2026';

export function getSourceBadgeForDate(dateLabel: string = REFERENCE_DATE_LABEL): string {
  return `Simulated Reference Data • Source: Telangana Dept. of Agricultural Marketing Reference Model (tgmarketing.co.in) • Dated: ${dateLabel}`;
}

export const REFERENCE_SOURCE_BADGE = getSourceBadgeForDate(REFERENCE_DATE_LABEL);
export const REFERENCE_HISTORY_BADGE =
  'Simulated Reference Data • Source: Telangana Dept. of Agricultural Marketing Reference Model (tgmarketing.co.in) • Dated: 10–16 Dec 2026';

export { TELANGANA_ACT_SUMMARY };

export interface MeasurementUnit {
  id: MeasurementUnitId;
  label: string;
  shortLabel: string;
  kgEquivalent: number;
  note: string;
  isDozen?: boolean;
}

export const MEASUREMENT_UNITS: MeasurementUnit[] = [
  {
    id: 'quintal',
    label: 'Quintal (100 kg)',
    shortLabel: 'qtl',
    kgEquivalent: 100,
    note: 'Standard Indian mandi benchmark (100 kg)',
  },
  {
    id: 'kg',
    label: 'Kilogram (1 kg)',
    shortLabel: 'kg',
    kgEquivalent: 1,
    note: 'Retail & farm-gate weight (1 kg)',
  },
  {
    id: 'tonne',
    label: 'Metric Tonne (1,000 kg)',
    shortLabel: 'MT',
    kgEquivalent: 1000,
    note: 'Bulk truckload weight (1,000 kg)',
  },
  {
    id: 'maund',
    label: 'Maund (37.32 kg)',
    shortLabel: 'md',
    kgEquivalent: 37.32,
    note: 'Traditional regional weight (37.32 kg)',
  },
  {
    id: 'crate',
    label: 'Crate / Box (25 kg)',
    shortLabel: 'crate',
    kgEquivalent: 25,
    note: 'Standard 25 kg produce crate for vegetables & fruits',
  },
  {
    id: 'bag',
    label: 'Bag / Sack (50 kg)',
    shortLabel: 'bag',
    kgEquivalent: 50,
    note: 'Standard 50 kg jute/PP sack for grains, onion & potato',
  },
  {
    id: 'dozen',
    label: 'Dozen (12 pieces)',
    shortLabel: 'doz',
    kgEquivalent: 1.8,
    note: '12 pieces using item avg piece weight (fruits & select produce)',
    isDozen: true,
  },
];

export interface ProduceItem {
  id: string;
  name: string;
  localNameTe: string;
  localNameHi: string;
  category: ProduceCategory;
  basePricePerQuintal: number;
  avgPieceWeightKg: number;
  defaultUnit: MeasurementUnitId;
  gradeLabel: string;
  trendBias: number;
  aliases: string[];
}

export const PRODUCE_CATALOG: ProduceItem[] = [
  // Field Crops
  {
    id: 'paddy',
    name: 'Paddy',
    localNameTe: 'వరి (ధాన్యం)',
    localNameHi: 'धान',
    category: 'Field Crops',
    basePricePerQuintal: 2700,
    avgPieceWeightKg: 0.08,
    defaultUnit: 'quintal',
    gradeLabel: 'Grade A Common',
    trendBias: 0.012,
    aliases: ['paddy', 'grains'],
  },
  {
    id: 'cotton',
    name: 'Cotton',
    localNameTe: 'పత్తి',
    localNameHi: 'कपास',
    category: 'Field Crops',
    basePricePerQuintal: 8900,
    avgPieceWeightKg: 0.1,
    defaultUnit: 'quintal',
    gradeLabel: 'Long Staple FAQ',
    trendBias: 0.018,
    aliases: ['cotton'],
  },
  {
    id: 'maize',
    name: 'Maize',
    localNameTe: 'మొక్కజొన్న',
    localNameHi: 'मक्का',
    category: 'Field Crops',
    basePricePerQuintal: 2800,
    avgPieceWeightKg: 0.2,
    defaultUnit: 'quintal',
    gradeLabel: 'Yellow Hybrid',
    trendBias: -0.008,
    aliases: ['maize'],
  },
  {
    id: 'red-chilli',
    name: 'Red Chilli',
    localNameTe: 'ఎండు మిర్చి',
    localNameHi: 'लाल मिर्च',
    category: 'Field Crops',
    basePricePerQuintal: 11000,
    avgPieceWeightKg: 0.05,
    defaultUnit: 'quintal',
    gradeLabel: 'Teja / Warangal S4',
    trendBias: 0.025,
    aliases: ['red chillies', 'chillies', 'red chilli'],
  },
  {
    id: 'turmeric',
    name: 'Turmeric',
    localNameTe: 'పసుపు',
    localNameHi: 'हल्दी',
    category: 'Field Crops',
    basePricePerQuintal: 13500,
    avgPieceWeightKg: 0.06,
    defaultUnit: 'quintal',
    gradeLabel: 'Finger Polished',
    trendBias: 0.015,
    aliases: ['turmeric'],
  },
  {
    id: 'red-gram',
    name: 'Red Gram (Tur Dal)',
    localNameTe: 'కందులు (తాండూర్ తుర్)',
    localNameHi: 'अरहर / तूर दाल',
    category: 'Field Crops',
    basePricePerQuintal: 7800,
    avgPieceWeightKg: 0.05,
    defaultUnit: 'quintal',
    gradeLabel: 'Tandur GI / FAQ',
    trendBias: 0.019,
    aliases: ['red gram', 'pulses', 'tur dal', 'black gram'],
  },
  {
    id: 'soybean',
    name: 'Soybean',
    localNameTe: 'సోయాబీన్',
    localNameHi: 'सोयाबीन',
    category: 'Field Crops',
    basePricePerQuintal: 4850,
    avgPieceWeightKg: 0.05,
    defaultUnit: 'quintal',
    gradeLabel: 'Yellow Oilseed FAQ',
    trendBias: 0.014,
    aliases: ['soybean'],
  },
  {
    id: 'groundnut',
    name: 'Groundnut',
    localNameTe: 'వేరుశనగ',
    localNameHi: 'मूंगफली',
    category: 'Field Crops',
    basePricePerQuintal: 6700,
    avgPieceWeightKg: 0.05,
    defaultUnit: 'quintal',
    gradeLabel: 'Pods Bold FAQ',
    trendBias: 0.011,
    aliases: ['groundnut', 'castor'],
  },

  // Vegetables
  {
    id: 'tomato',
    name: 'Tomato',
    localNameTe: 'టమాటా',
    localNameHi: 'टमाटर',
    category: 'Vegetables',
    basePricePerQuintal: 1800,
    avgPieceWeightKg: 0.09,
    defaultUnit: 'crate',
    gradeLabel: 'Hybrid Deshi',
    trendBias: 0.045,
    aliases: ['vegetables', 'tomato'],
  },
  {
    id: 'onion',
    name: 'Onion',
    localNameTe: 'ఉల్లిపాయ',
    localNameHi: 'प्याज',
    category: 'Vegetables',
    basePricePerQuintal: 3400,
    avgPieceWeightKg: 0.11,
    defaultUnit: 'bag',
    gradeLabel: 'Red Nasik FAQ',
    trendBias: -0.022,
    aliases: ['onions', 'onion', 'vegetables'],
  },
  {
    id: 'potato',
    name: 'Potato',
    localNameTe: 'బంగాళాదుంప',
    localNameHi: 'आलू',
    category: 'Vegetables',
    basePricePerQuintal: 1400,
    avgPieceWeightKg: 0.13,
    defaultUnit: 'bag',
    gradeLabel: 'Table Jyoti',
    trendBias: 0.009,
    aliases: ['potato', 'vegetables'],
  },
  {
    id: 'brinjal',
    name: 'Brinjal',
    localNameTe: 'వంకాయ',
    localNameHi: 'बैंगन',
    category: 'Vegetables',
    basePricePerQuintal: 2200,
    avgPieceWeightKg: 0.14,
    defaultUnit: 'crate',
    gradeLabel: 'Round Purple',
    trendBias: 0.016,
    aliases: ['brinjal', 'vegetables'],
  },
  {
    id: 'okra',
    name: 'Okra',
    localNameTe: 'బెండకాయ',
    localNameHi: 'भिंडी',
    category: 'Vegetables',
    basePricePerQuintal: 2800,
    avgPieceWeightKg: 0.02,
    defaultUnit: 'crate',
    gradeLabel: 'Tender Green',
    trendBias: 0.028,
    aliases: ['okra', 'vegetables'],
  },

  // Fruits
  {
    id: 'banana',
    name: 'Banana',
    localNameTe: 'అరటిపండు',
    localNameHi: 'केला',
    category: 'Fruits',
    basePricePerQuintal: 2100,
    avgPieceWeightKg: 0.15,
    defaultUnit: 'dozen',
    gradeLabel: 'Robusta / Cavendish',
    trendBias: 0.014,
    aliases: ['fruits', 'banana'],
  },
  {
    id: 'mango',
    name: 'Mango',
    localNameTe: 'మామిడి',
    localNameHi: 'आम',
    category: 'Fruits',
    basePricePerQuintal: 4200,
    avgPieceWeightKg: 0.25,
    defaultUnit: 'crate',
    gradeLabel: 'Banganapalle',
    trendBias: 0.021,
    aliases: ['mangoes', 'mango', 'fruits'],
  },
  {
    id: 'pomegranate',
    name: 'Pomegranate',
    localNameTe: 'దానిమ్మ',
    localNameHi: 'अनार',
    category: 'Fruits',
    basePricePerQuintal: 7500,
    avgPieceWeightKg: 0.22,
    defaultUnit: 'crate',
    gradeLabel: 'Bhagwa Export',
    trendBias: 0.019,
    aliases: ['pomegranate', 'fruits'],
  },
  {
    id: 'sweet-lime',
    name: 'Sweet Lime',
    localNameTe: 'బత్తాయి (మోసంబి)',
    localNameHi: 'मौसंबी',
    category: 'Fruits',
    basePricePerQuintal: 3100,
    avgPieceWeightKg: 0.18,
    defaultUnit: 'dozen',
    gradeLabel: 'Mosambi A-Grade',
    trendBias: -0.011,
    aliases: ['sweet lime', 'mosambi', 'fruits'],
  },
  {
    id: 'papaya',
    name: 'Papaya',
    localNameTe: 'బొప్పాయి',
    localNameHi: 'पपीता',
    category: 'Fruits',
    basePricePerQuintal: 1600,
    avgPieceWeightKg: 0.9,
    defaultUnit: 'quintal',
    gradeLabel: 'Red Lady',
    trendBias: 0.012,
    aliases: ['papaya', 'fruits'],
  },
];

export interface RegionalMandiTemplate {
  id: string;
  name: string;
  shortName: string;
  mandiType: string;
  baseDistanceKm: number;
  routeHighway: string;
  avgSpeedKmph: number;
  priceMultiplier: number;
  handlingExpenseRs: number;
  defaultFreightPerKm: number;
  mapOffset: { x: number; y: number };
  isEnam?: boolean;
  isSubYard?: boolean;
  isRegionalHub?: boolean;
  keyCommodities?: string[];
  scheduleNote?: string;
}

export interface DistrictEntry {
  name: string;
  places: string[];
  keyCommodities: string[];
  mandis: RegionalMandiTemplate[];
}

export interface RegionEntry {
  name: string;
  code: string;
  districts: DistrictEntry[];
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function shortenAmcName(name: string): string {
  return name.replace(/\s*\(.*?\)\s*/g, '').trim();
}

function buildTelanganaDistrictEntry(
  dist: (typeof TELANGANA_DISTRICTS)[number]
): DistrictEntry {
  const amcTemplates: RegionalMandiTemplate[] = dist.amcs.map((amcName, idx) => {
    const isEnam = TELANGANA_ENAM_MANDIS.has(amcName);
    const isPrimaryYard = idx === 0 || amcName.toLowerCase().includes('yard') || amcName.toLowerCase().includes('market');
    const isSubYard = !isEnam && idx >= 2;
    const seed = hashString(`ts:${dist.name}:${amcName}`);
    const baseDist = idx === 0 ? 12 + (seed % 7) : 19 + idx * 7 + (seed % 9);
    const angle = (idx / Math.max(4, dist.amcs.length)) * Math.PI * 2 + ((seed % 10) * 0.12);
    const radius = 64 + (idx % 3) * 24;

    return {
      id: `ts-${slugifyId(dist.name)}-${slugifyId(amcName)}`,
      name: amcName.includes('Yard') || amcName.includes('Market') ? amcName : `${amcName} AMC`,
      shortName: shortenAmcName(amcName),
      mandiType: isEnam
        ? 'Regulated AMC · e-NAM Integrated'
        : isSubYard
        ? 'Regulated Sub-Yard (1966 Act)'
        : 'Regulated Principal AMC',
      baseDistanceKm: baseDist,
      routeHighway: dist.highway,
      avgSpeedKmph: isPrimaryYard ? 44 : 40,
      priceMultiplier: isEnam ? 1.02 + (seed % 4) * 0.01 : 0.98 + (seed % 3) * 0.01,
      handlingExpenseRs: isEnam ? 260 + (seed % 5) * 20 : 200 + (seed % 4) * 15,
      defaultFreightPerKm: 18 + (seed % 3),
      mapOffset: {
        x: Math.round(Math.cos(angle) * Math.min(132, radius)),
        y: Math.round(Math.sin(angle) * Math.min(84, radius * 0.72)),
      },
      isEnam,
      isSubYard,
      isRegionalHub: false,
      keyCommodities: dist.keyCommodities,
      scheduleNote: isSubYard
        ? 'Seasonal sub-yard: Peak Kharif/Rabi arrivals & bi-weekly auction schedule'
        : 'Regulated daily yard (Mon–Sat, 07:00–17:00)',
    };
  });

  // Append nearby major regional terminal hubs (excluding hubs already in the district AMCs)
  const existingShortNames = new Set(amcTemplates.map((m) => m.shortName.toLowerCase()));
  const nearbyHubs: RegionalMandiTemplate[] = TELANGANA_MAJOR_HUBS.filter(
    (hub) => !existingShortNames.has(shortenAmcName(hub.name).toLowerCase())
  )
    .map((hub) => {
      const roadKm = Math.max(24, Math.round(haversineKm(dist.coords, hub.coords) * 1.24));
      return { hub, roadKm };
    })
    .sort((a, b) => a.roadKm - b.roadKm)
    .slice(0, 3)
    .map(({ hub, roadKm }, idx) => {
      const angle = 0.7 + idx * 2.1;
      return {
        id: `ts-hub-${slugifyId(dist.name)}-${slugifyId(hub.name)}`,
        name: hub.name,
        shortName: shortenAmcName(hub.name),
        mandiType: `Major Regional Terminal (${hub.district})`,
        baseDistanceKm: roadKm,
        routeHighway: hub.highway,
        avgSpeedKmph: 52,
        priceMultiplier: hub.priceMultiplier,
        handlingExpenseRs: hub.handlingExpenseRs,
        defaultFreightPerKm: 20,
        mapOffset: {
          x: Math.round(Math.cos(angle) * 136),
          y: Math.round(Math.sin(angle) * 86),
        },
        isEnam: hub.isEnam,
        isSubYard: false,
        isRegionalHub: true,
        keyCommodities: hub.keyCommodities,
        scheduleNote: 'Major regional e-NAM terminal yard (Daily electronic auction)',
      };
    });

  return {
    name: dist.name,
    places: dist.places,
    keyCommodities: dist.keyCommodities,
    mandis: [...amcTemplates, ...nearbyHubs],
  };
}

const NON_TELANGANA_REGIONS: RegionEntry[] = [
  {
    name: 'Andhra Pradesh',
    code: 'AP',
    districts: [
      {
        name: 'Guntur',
        places: ['Tenali', 'Mangalagiri', 'Ponnur', 'Sattenapalli', 'Guntur Rural'],
        keyCommodities: ['Red Chillies', 'Cotton', 'Paddy', 'Maize'],
        mandis: [
          {
            id: 'ap-guntur',
            name: 'Guntur NTR Agricultural Market',
            shortName: 'Guntur AMC',
            mandiType: 'Asia Chilli & Spice Terminal',
            baseDistanceKm: 15,
            routeHighway: 'via NH-16 Grand Trunk Rd',
            avgSpeedKmph: 42,
            priceMultiplier: 1.06,
            handlingExpenseRs: 330,
            defaultFreightPerKm: 19,
            mapOffset: { x: -64, y: -56 },
            isEnam: true,
            keyCommodities: ['Red Chillies', 'Cotton', 'Turmeric'],
            scheduleNote: 'Regulated e-NAM auction yard (Mon–Sat)',
          },
          {
            id: 'ap-tenali',
            name: 'Tenali Rythu & Paddy Yard',
            shortName: 'Tenali',
            mandiType: 'Delta Grain Market',
            baseDistanceKm: 24,
            routeHighway: 'via Guntur–Tenali Channel Rd',
            avgSpeedKmph: 38,
            priceMultiplier: 1.0,
            handlingExpenseRs: 230,
            defaultFreightPerKm: 18,
            mapOffset: { x: 96, y: 52 },
            isEnam: true,
            keyCommodities: ['Paddy', 'Black Gram', 'Vegetables'],
            scheduleNote: 'Regulated daily yard',
          },
          {
            id: 'ap-vijayawada',
            name: 'Vijayawada Nunna Mango & Veg Hub',
            shortName: 'Nunna Hub',
            mandiType: 'Terminal Fruit & Veg Yard',
            baseDistanceKm: 44,
            routeHighway: 'via NH-16 & Prakasam Barrage',
            avgSpeedKmph: 46,
            priceMultiplier: 1.07,
            handlingExpenseRs: 390,
            defaultFreightPerKm: 21,
            mapOffset: { x: 82, y: -76 },
            isEnam: true,
            isRegionalHub: true,
            keyCommodities: ['Mango', 'Vegetables', 'Banana'],
            scheduleNote: 'Regional terminal market (Daily auction)',
          },
          {
            id: 'ap-sattenapalli',
            name: 'Sattenapalli Cotton & Crop Mandi',
            shortName: 'Sattenapalli',
            mandiType: 'APMC Regional Yard',
            baseDistanceKm: 33,
            routeHighway: 'via NH-167A Palnadu Rd',
            avgSpeedKmph: 44,
            priceMultiplier: 0.98,
            handlingExpenseRs: 220,
            defaultFreightPerKm: 18,
            mapOffset: { x: -134, y: 38 },
            isSubYard: true,
            keyCommodities: ['Cotton', 'Red Chillies', 'Paddy'],
            scheduleNote: 'Seasonal sub-yard: Kharif & Rabi peak arrivals',
          },
        ],
      },
      {
        name: 'Kurnool',
        places: ['Adoni', 'Nandyal', 'Yemmiganur', 'Dhone', 'Kodumur'],
        keyCommodities: ['Onion', 'Cotton', 'Groundnut', 'Maize'],
        mandis: [
          {
            id: 'kn-kurnool',
            name: 'Kurnool Agricultural Market Yard',
            shortName: 'Kurnool AMC',
            mandiType: 'Rayalaseema Onion & Maize Hub',
            baseDistanceKm: 19,
            routeHighway: 'via NH-44 & Bellary Rd',
            avgSpeedKmph: 46,
            priceMultiplier: 1.04,
            handlingExpenseRs: 280,
            defaultFreightPerKm: 18,
            mapOffset: { x: 48, y: -74 },
            isEnam: true,
            keyCommodities: ['Onion', 'Maize', 'Groundnut'],
            scheduleNote: 'Regulated e-NAM yard',
          },
          {
            id: 'kn-adoni',
            name: 'Adoni Cotton & Groundnut Mandi',
            shortName: 'Adoni',
            mandiType: 'Principal Cotton Yard',
            baseDistanceKm: 36,
            routeHighway: 'via NH-167 Adoni Hwy',
            avgSpeedKmph: 48,
            priceMultiplier: 1.06,
            handlingExpenseRs: 330,
            defaultFreightPerKm: 19,
            mapOffset: { x: -132, y: -24 },
            isEnam: true,
            keyCommodities: ['Cotton', 'Groundnut'],
            scheduleNote: 'Regulated daily yard',
          },
          {
            id: 'kn-nandyal',
            name: 'Nandyal Paddy & Chilli Yard',
            shortName: 'Nandyal',
            mandiType: 'APMC Regional Hub',
            baseDistanceKm: 48,
            routeHighway: 'via NH-40 Rayalaseema Hwy',
            avgSpeedKmph: 52,
            priceMultiplier: 1.02,
            handlingExpenseRs: 290,
            defaultFreightPerKm: 19,
            mapOffset: { x: 126, y: 46 },
            isEnam: true,
            keyCommodities: ['Paddy', 'Red Chillies', 'Maize'],
            scheduleNote: 'Regulated regional yard',
          },
          {
            id: 'kn-dhone',
            name: 'Dhone Produce Sub-Yard',
            shortName: 'Dhone',
            mandiType: 'Highway Collection Yard',
            baseDistanceKm: 28,
            routeHighway: 'via NH-44 South',
            avgSpeedKmph: 50,
            priceMultiplier: 0.98,
            handlingExpenseRs: 210,
            defaultFreightPerKm: 18,
            mapOffset: { x: -42, y: 82 },
            isSubYard: true,
            keyCommodities: ['Groundnut', 'Tomato', 'Red Gram'],
            scheduleNote: 'Seasonal sub-yard schedule',
          },
        ],
      },
    ],
  },
  {
    name: 'Karnataka',
    code: 'KA',
    districts: [
      {
        name: 'Kolar',
        places: ['Kolar Town', 'Malur', 'Bangarapet', 'Mulbagal', 'Srinivaspur'],
        keyCommodities: ['Tomato', 'Mango', 'Potato'],
        mandis: [
          {
            id: 'ka-kolar',
            name: 'Kolar APMC Vegetable Market',
            shortName: 'Kolar APMC',
            mandiType: 'Major Tomato & Potato Hub',
            baseDistanceKm: 14,
            routeHighway: 'via NH-75 Old Madras Rd',
            avgSpeedKmph: 42,
            priceMultiplier: 1.04,
            handlingExpenseRs: 270,
            defaultFreightPerKm: 19,
            mapOffset: { x: -58, y: -56 },
            isEnam: true,
            keyCommodities: ['Tomato', 'Potato', 'Mango'],
            scheduleNote: 'Regulated e-NAM yard',
          },
          {
            id: 'ka-srinivaspur',
            name: 'Srinivaspur Mango & Crop Yard',
            shortName: 'Srinivaspur',
            mandiType: 'Horticulture Mandi',
            baseDistanceKm: 26,
            routeHighway: 'via SH-96 Kolar–Chintamani Rd',
            avgSpeedKmph: 40,
            priceMultiplier: 1.01,
            handlingExpenseRs: 230,
            defaultFreightPerKm: 18,
            mapOffset: { x: 102, y: -58 },
            isEnam: true,
            keyCommodities: ['Mango', 'Tomato'],
            scheduleNote: 'Peak summer mango & daily vegetable yard',
          },
          {
            id: 'ka-malur',
            name: 'Malur Produce Collection Yard',
            shortName: 'Malur',
            mandiType: 'APMC Sub-Yard',
            baseDistanceKm: 29,
            routeHighway: 'via SH-95 Hoskote Rd',
            avgSpeedKmph: 42,
            priceMultiplier: 0.99,
            handlingExpenseRs: 220,
            defaultFreightPerKm: 18,
            mapOffset: { x: -124, y: 54 },
            isSubYard: true,
            keyCommodities: ['Vegetables', 'Potato'],
            scheduleNote: 'Seasonal sub-yard: Morning arrivals',
          },
          {
            id: 'ka-binnypet',
            name: 'Bengaluru Yeshwanthpur APMC',
            shortName: 'Yeshwanthpur',
            mandiType: 'Metro Terminal Mandi',
            baseDistanceKm: 68,
            routeHighway: 'via NH-75 & Outer Ring Rd',
            avgSpeedKmph: 48,
            priceMultiplier: 1.08,
            handlingExpenseRs: 460,
            defaultFreightPerKm: 23,
            mapOffset: { x: 84, y: 82 },
            isEnam: true,
            isRegionalHub: true,
            keyCommodities: ['Onion', 'Potato', 'Tomato', 'Grains'],
            scheduleNote: 'Metro e-NAM terminal market',
          },
        ],
      },
    ],
  },
  {
    name: 'Maharashtra',
    code: 'MH',
    districts: [
      {
        name: 'Nashik',
        places: ['Lasalgaon', 'Pimpalgaon Baswant', 'Niphad', 'Sinnar', 'Malegaon'],
        keyCommodities: ['Onion', 'Tomato', 'Pomegranate'],
        mandis: [
          {
            id: 'mh-lasalgaon',
            name: 'Lasalgaon APMC Onion Market',
            shortName: 'Lasalgaon',
            mandiType: 'Asia Largest Onion Auction Yard',
            baseDistanceKm: 14,
            routeHighway: 'via NH-60 & Vinchur Rd',
            avgSpeedKmph: 42,
            priceMultiplier: 1.06,
            handlingExpenseRs: 290,
            defaultFreightPerKm: 19,
            mapOffset: { x: 88, y: -56 },
            isEnam: true,
            keyCommodities: ['Onion', 'Maize'],
            scheduleNote: 'Regulated e-NAM yard',
          },
          {
            id: 'mh-pimpalgaon',
            name: 'Pimpalgaon Baswant Tomato & Grape Hub',
            shortName: 'Pimpalgaon',
            mandiType: 'Horticulture Export Mandi',
            baseDistanceKm: 25,
            routeHighway: 'via NH-60 Mumbai–Agra Hwy',
            avgSpeedKmph: 48,
            priceMultiplier: 1.04,
            handlingExpenseRs: 280,
            defaultFreightPerKm: 19,
            mapOffset: { x: -72, y: -64 },
            isEnam: true,
            keyCommodities: ['Tomato', 'Onion', 'Pomegranate'],
            scheduleNote: 'Regulated daily yard',
          },
          {
            id: 'mh-nashik',
            name: 'Nashik Panchavati Main APMC',
            shortName: 'Nashik APMC',
            mandiType: 'Metropolitan Produce Yard',
            baseDistanceKm: 39,
            routeHighway: 'via NH-60 & Adgaon Ring Rd',
            avgSpeedKmph: 46,
            priceMultiplier: 1.07,
            handlingExpenseRs: 380,
            defaultFreightPerKm: 21,
            mapOffset: { x: -124, y: 44 },
            isEnam: true,
            isRegionalHub: true,
            keyCommodities: ['Vegetables', 'Fruits', 'Onion'],
            scheduleNote: 'Regional e-NAM terminal',
          },
          {
            id: 'mh-niphad',
            name: 'Niphad Sub-Market Yard',
            shortName: 'Niphad',
            mandiType: 'Regional Collection Yard',
            baseDistanceKm: 19,
            routeHighway: 'via SH-30 Niphad–Ozar Rd',
            avgSpeedKmph: 38,
            priceMultiplier: 0.98,
            handlingExpenseRs: 210,
            defaultFreightPerKm: 18,
            mapOffset: { x: 64, y: 74 },
            isSubYard: true,
            keyCommodities: ['Onion', 'Soybean'],
            scheduleNote: 'Seasonal sub-yard schedule',
          },
        ],
      },
    ],
  },
];

export const INDIA_REGIONS: RegionEntry[] = [
  {
    name: 'Telangana',
    code: 'TS',
    districts: TELANGANA_DISTRICTS.map(buildTelanganaDistrictEntry),
  },
  ...NON_TELANGANA_REGIONS,
];

export interface ResolvedMandi {
  id: string;
  name: string;
  shortName: string;
  mandiType: string;
  distanceKm: number;
  durationMins: number;
  routeHighway: string;
  routeSummary: string;
  priceMultiplier: number;
  handlingExpenseRs: number;
  defaultFreightPerKm: number;
  estimatedTripFreightRs: number;
  mapCoords: { x: number; y: number };
  isEnam: boolean;
  isSubYard: boolean;
  isRegionalHub: boolean;
  keyCommodities: string[];
  scheduleNote: string;
}

export function resolveAllMandisForLocation(
  regionName: string,
  districtName: string,
  placeName: string
): ResolvedMandi[] {
  const region = INDIA_REGIONS.find((r) => r.name === regionName) ?? INDIA_REGIONS[0];
  const district =
    region.districts.find((d) => d.name === districtName) ?? region.districts[0];

  const placeIndex = district.places.findIndex(
    (p) => p.toLowerCase() === placeName.trim().toLowerCase()
  );
  const placeSeed = hashString(`${regionName}:${districtName}:${placeName.trim().toLowerCase()}`);

  return district.mandis.map((m, idx) => {
    const deltaKm = placeIndex === 0 ? 0 : ((placeSeed + idx * 7) % 13) - 4;
    const distanceKm = Math.max(6, m.baseDistanceKm + deltaKm);
    const durationMins = Math.max(12, Math.round((distanceKm / m.avgSpeedKmph) * 60) + 6);
    const estimatedTripFreightRs = Math.round(distanceKm * m.defaultFreightPerKm);

    return {
      id: m.id,
      name: m.name,
      shortName: m.shortName,
      mandiType: m.mandiType,
      distanceKm,
      durationMins,
      routeHighway: m.routeHighway,
      routeSummary: `${m.routeHighway} • ~${durationMins} mins`,
      priceMultiplier: m.priceMultiplier,
      handlingExpenseRs: m.handlingExpenseRs,
      defaultFreightPerKm: m.defaultFreightPerKm,
      estimatedTripFreightRs,
      mapCoords: {
        x: 220 + m.mapOffset.x,
        y: 145 + m.mapOffset.y,
      },
      isEnam: Boolean(m.isEnam),
      isSubYard: Boolean(m.isSubYard),
      isRegionalHub: Boolean(m.isRegionalHub),
      keyCommodities: m.keyCommodities ?? district.keyCommodities,
      scheduleNote:
        m.scheduleNote ??
        (m.isSubYard
          ? 'Seasonal sub-yard: Peak Kharif/Rabi arrivals & bi-weekly auction schedule'
          : 'Regulated daily market yard'),
    };
  });
}

/**
 * Selects 4 balanced comparison markets (local AMCs + nearby regional terminal hub)
 * or uses explicit user-selected mandi IDs from Step 3.
 */
export function resolveMandisForLocation(
  regionName: string,
  districtName: string,
  placeName: string,
  selectedMandiIds?: string[]
): ResolvedMandi[] {
  const all = resolveAllMandisForLocation(regionName, districtName, placeName);

  if (selectedMandiIds && selectedMandiIds.length > 0) {
    const picked = all.filter((m) => selectedMandiIds.includes(m.id));
    if (picked.length >= 2) {
      return picked.slice(0, 4);
    }
  }

  // Default balanced 4: up to 3 local district AMCs (prioritizing e-NAM/nearest) + 1 major regional hub
  const locals = all.filter((m) => !m.isRegionalHub);
  const hubs = all.filter((m) => m.isRegionalHub);

  const chosen: ResolvedMandi[] = [];
  for (const m of locals) {
    if (chosen.length < 3) chosen.push(m);
  }
  for (const h of hubs) {
    if (chosen.length < 4) chosen.push(h);
  }
  for (const m of all) {
    if (chosen.length < 4 && !chosen.some((c) => c.id === m.id)) {
      chosen.push(m);
    }
  }

  // Spread the 4 chosen map nodes cleanly so SVG route labels never overlap
  const spreadOffsets = [
    { x: -78, y: -62 },
    { x: 108, y: -54 },
    { x: -116, y: 58 },
    { x: 98, y: 72 },
  ];

  return chosen.slice(0, 4).map((m, idx) => ({
    ...m,
    mapCoords: {
      x: 220 + spreadOffsets[idx].x,
      y: 145 + spreadOffsets[idx].y,
    },
  }));
}

export function getDistrictSignatureInfo(
  regionName: string,
  districtName: string
): {
  keyCommodityLabels: string[];
  signatureProduceIds: string[];
} {
  const region = INDIA_REGIONS.find((r) => r.name === regionName) ?? INDIA_REGIONS[0];
  const district =
    region.districts.find((d) => d.name === districtName) ?? region.districts[0];

  const keyLabels = district.keyCommodities ?? [];
  const matchedIds: string[] = [];

  for (const label of keyLabels) {
    const lower = label.toLowerCase();
    for (const item of PRODUCE_CATALOG) {
      if (
        item.aliases.some((alias) => lower.includes(alias)) &&
        !matchedIds.includes(item.id)
      ) {
        matchedIds.push(item.id);
      }
    }
  }

  return {
    keyCommodityLabels: keyLabels,
    signatureProduceIds: matchedIds,
  };
}

export function getUnitKgFactor(
  unitId: MeasurementUnitId,
  produce: ProduceItem
): number {
  if (unitId === 'dozen') {
    return produce.avgPieceWeightKg * 12;
  }
  const found = MEASUREMENT_UNITS.find((u) => u.id === unitId);
  return found ? found.kgEquivalent : 100;
}

export function convertQuintalPriceToUnit(
  pricePerQuintal: number,
  unitId: MeasurementUnitId,
  produce: ProduceItem
): number {
  const kgFactor = getUnitKgFactor(unitId, produce);
  const raw = (pricePerQuintal / 100) * kgFactor;
  return raw < 100 ? Math.round(raw * 100) / 100 : Math.round(raw);
}

export const HISTORICAL_DATES = [
  '10 Dec 2026',
  '11 Dec 2026',
  '12 Dec 2026',
  '13 Dec 2026',
  '14 Dec 2026',
  '15 Dec 2026',
  '16 Dec 2026',
];

export const HISTORICAL_SHORT_DATES = [
  '10 Dec',
  '11 Dec',
  '12 Dec',
  '13 Dec',
  '14 Dec',
  '15 Dec',
  '16 Dec',
];

export interface MarketPriceSnapshot {
  mandiId: string;
  currentPricePerQuintal: number;
  convertedUnitPrice: number;
  previousDayPricePerQuintal: number;
  dayChangePct: number;
  history7dQuintal: number[];
  history7dConverted: number[];
}

export function computeProducePricesForMandis(
  produce: ProduceItem,
  mandis: ResolvedMandi[],
  unitId: MeasurementUnitId,
  selectedDateIndex = 6
): Record<string, MarketPriceSnapshot> {
  const result: Record<string, MarketPriceSnapshot> = {};
  const activeIdx = Math.min(6, Math.max(0, selectedDateIndex));

  mandis.forEach((mandi, mandiIdx) => {
    const seed = hashString(`${produce.id}:${mandi.id}`);
    const itemMandiJitter = ((seed % 9) - 4) * 0.008;
    const latestQuintal = Math.round(
      produce.basePricePerQuintal * (mandi.priceMultiplier + itemMandiJitter)
    );

    const history7dQuintal: number[] = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      if (dayIdx === 6) {
        history7dQuintal.push(latestQuintal);
      } else {
        const daysBack = 6 - dayIdx;
        const wave = Math.sin((dayIdx + mandiIdx + (seed % 5)) * 1.15) * 0.018;
        const trendBack = -produce.trendBias * (daysBack / 6);
        const val = Math.round(latestQuintal * (1 + trendBack + wave));
        history7dQuintal.push(Math.max(200, val));
      }
    }

    const activeQuintal = history7dQuintal[activeIdx];
    const previousQuintal = activeIdx > 0 ? history7dQuintal[activeIdx - 1] : history7dQuintal[0];
    const dayChangePct =
      activeIdx === 0
        ? 0
        : Math.round(((activeQuintal - previousQuintal) / previousQuintal) * 1000) / 10;

    result[mandi.id] = {
      mandiId: mandi.id,
      currentPricePerQuintal: activeQuintal,
      convertedUnitPrice: convertQuintalPriceToUnit(activeQuintal, unitId, produce),
      previousDayPricePerQuintal: previousQuintal,
      dayChangePct,
      history7dQuintal,
      history7dConverted: history7dQuintal.map((p) =>
        convertQuintalPriceToUnit(p, unitId, produce)
      ),
    };
  });

  return result;
}

export interface NetRevenueCalculation {
  mandi: ResolvedMandi;
  snapshot: MarketPriceSnapshot;
  grossRevenue: number;
  transportCost: number;
  handlingCost: number;
  totalExpenses: number;
  netRevenue: number;
  rank: number;
  isBestNetProfit: boolean;
  isHighestGrossPrice: boolean;
}

export function calculateNetRevenueRanking(
  mandis: ResolvedMandi[],
  snapshots: Record<string, MarketPriceSnapshot>,
  quantity: number,
  freightRatePerKm: number,
  handlingExpenseOverride?: number | null
): NetRevenueCalculation[] {
  const safeQty = Math.max(0, Number.isFinite(quantity) ? quantity : 0);
  const safeFreight = Math.max(0, Number.isFinite(freightRatePerKm) ? freightRatePerKm : 0);

  const rawRows = mandis.map((mandi) => {
    const snapshot = snapshots[mandi.id];
    const grossRevenue = Math.round(snapshot.convertedUnitPrice * safeQty);
    const transportCost = Math.round(mandi.distanceKm * safeFreight);
    const handlingCost =
      handlingExpenseOverride !== null && handlingExpenseOverride !== undefined
        ? Math.max(0, Math.round(handlingExpenseOverride))
        : mandi.handlingExpenseRs;
    const totalExpenses = transportCost + handlingCost;
    const netRevenue = grossRevenue - totalExpenses;

    return {
      mandi,
      snapshot,
      grossRevenue,
      transportCost,
      handlingCost,
      totalExpenses,
      netRevenue,
      rank: 0,
      isBestNetProfit: false,
      isHighestGrossPrice: false,
    };
  });

  const sortedByNet = [...rawRows].sort((a, b) => b.netRevenue - a.netRevenue);
  const highestGrossVal = Math.max(...rawRows.map((r) => r.snapshot.convertedUnitPrice));

  return sortedByNet.map((row, idx) => ({
    ...row,
    rank: idx + 1,
    isBestNetProfit: idx === 0,
    isHighestGrossPrice: row.snapshot.convertedUnitPrice === highestGrossVal,
  }));
}

export function formatINR(value: number, allowDecimals = false): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: allowDecimals && abs < 100 && abs % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: allowDecimals && abs < 100 ? 2 : 0,
  });
  return value < 0 ? `-₹${formatted}` : `₹${formatted}`;
}
