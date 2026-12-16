import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  calculateNetRevenueRanking,
  computeProducePricesForMandis,
  formatINR,
  getSourceBadgeForDate,
  HISTORICAL_DATES,
  INDIA_REGIONS,
  MEASUREMENT_UNITS,
  PRODUCE_CATALOG,
  REFERENCE_DATE_LABEL,
  REFERENCE_SOURCE_BADGE,
  resolveMandisForLocation,
  type AdvisoryLanguage,
  type FarmingCategory,
  type MeasurementUnitId,
} from './src/data/agriData.ts';

const PORT = 3000;
const SESSION_COOKIE_NAME = 'agriprice_session';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'farmers.json');

interface StoredLocation {
  region: string;
  district: string;
  place: string;
  selectedMandiIds?: string[];
  updatedAt: string;
}

interface StoredFarmer {
  id: string;
  fullName: string;
  contact: string;
  contactNormalized: string;
  farmingCategory: FarmingCategory;
  passwordSalt: string;
  passwordHash: string;
  isDemo?: boolean;
  createdAt: string;
  savedLocation: StoredLocation | null;
}

interface StoreFile {
  farmers: StoredFarmer[];
}

function ensureStore(): StoreFile {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreFile = { farmers: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreFile;
    if (!Array.isArray(parsed.farmers)) {
      return { farmers: [] };
    }
    return parsed;
  } catch {
    return { farmers: [] };
  }
}

function writeStore(store: StoreFile): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function normalizeContact(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, '');
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface SessionPayload {
  uid: string;
  fullName: string;
  contact: string;
  farmingCategory: FarmingCategory;
  isDemo: boolean;
  exp: number;
}

function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.uid !== 'string' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function setSessionCookie(res: express.Response, req: express.Request, token: string): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    req.hostname !== 'localhost';
  const maxAgeSec = 7 * 24 * 60 * 60;
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
    'SameSite=None',
  ];
  if (isHttps) {
    parts.push('Secure');
    parts.push('Partitioned');
  } else {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(res: express.Response): void {
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure; Partitioned`,
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure`,
  ]);
}

function extractRequestToken(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string') {
    return cookieToken;
  }
  return undefined;
}

function isSameOriginMutationAllowed(req: express.Request): boolean {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return true;
  }
  if (req.headers['x-requested-with'] === 'AgriPriceClient') {
    return true;
  }
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

function sanitizeFarmerPublic(farmer: StoredFarmer) {
  return {
    uid: farmer.id,
    fullName: farmer.fullName,
    contact: farmer.contact,
    farmingCategory: farmer.farmingCategory,
    isDemo: Boolean(farmer.isDemo),
    authMode: 'server' as const,
    savedLocation: farmer.savedLocation,
  };
}

function buildFallbackAdvisory(params: {
  language: AdvisoryLanguage;
  farmerName: string;
  place: string;
  district: string;
  produceName: string;
  produceLocalTe: string;
  produceLocalHi: string;
  unitLabel: string;
  quantity: number;
  bestMandiName: string;
  bestNetProfit: number;
  bestUnitPrice: number;
  bestDistanceKm: number;
  bestExpenses: number;
  highestGrossMandiName: string;
  highestGrossUnitPrice: number;
  highestGrossNetProfit: number;
  secondBestMandiName: string;
  profitAdvantage: number;
}): string {
  const {
    language,
    farmerName,
    place,
    produceName,
    produceLocalTe,
    produceLocalHi,
    unitLabel,
    quantity,
    bestMandiName,
    bestNetProfit,
    bestUnitPrice,
    bestDistanceKm,
    bestExpenses,
    highestGrossMandiName,
    highestGrossUnitPrice,
    highestGrossNetProfit,
    secondBestMandiName,
    profitAdvantage,
  } = params;

  const isHigherGrossElsewhere = highestGrossMandiName !== bestMandiName;

  if (language === 'te') {
    const compareSentence = isHigherGrossElsewhere
      ? `${highestGrossMandiName} లో ${unitLabel} ధర ఎక్కువగా (${formatINR(highestGrossUnitPrice, true)}) ఉన్నప్పటికీ, దూరం మరియు రవాణా ఖర్చుల వల్ల అక్కడ నికర ఆదాయం ${formatINR(highestGrossNetProfit)} మాత్రమే వస్తుంది.`
      : `ఇతర మార్కెట్లతో పోలిస్తే ఇక్కడ ధర మరియు తక్కువ రవాణా ఖర్చు రెండూ అనుకూలంగా ఉన్నాయి.`;

    return `రైతు సోదరుడు ${farmerName} గారికి సూచన (${place}): మీరు ${quantity} ${unitLabel} ${produceLocalTe} (${produceName}) విక్రయించడానికి ${bestMandiName} అత్యంత లాభదాయకం. ఇక్కడ యూనిట్ ధర ${formatINR(bestUnitPrice, true)} కాగా, ${bestDistanceKm} కి.మీ రవాణా మరియు హమాలీ ఖర్చులు ${formatINR(bestExpenses)} పోను మీకు నికరంగా ${formatINR(bestNetProfit)} చేతికి వస్తాయి. ${compareSentence} రెండవ ఉత్తమ మార్కెట్ (${secondBestMandiName}) కంటే ఇది ${formatINR(profitAdvantage)} అదనపు లాభాన్ని ఇస్తుంది. (గమనిక: ${REFERENCE_SOURCE_BADGE})`;
  }

  if (language === 'hi') {
    const compareSentence = isHigherGrossElsewhere
      ? `भले ही ${highestGrossMandiName} में भाव अधिक (${formatINR(highestGrossUnitPrice, true)}/${unitLabel}) है, लेकिन अधिक दूरी और भाड़े के कारण वहाँ शुद्ध कमाई केवल ${formatINR(highestGrossNetProfit)} बचती है।`
      : `यहाँ मंडी भाव और कम परिवहन खर्च दोनों का संतुलन सबसे बेहतर है।`;

    return `${farmerName} जी के लिए मंडी सलाह (${place}): ${quantity} ${unitLabel} ${produceLocalHi} (${produceName}) बेचने के लिए ${bestMandiName} सबसे अधिक मुनाफा देगी। यहाँ भाव ${formatINR(bestUnitPrice, true)} प्रति ${unitLabel} है और ${bestDistanceKm} किमी भाड़ा व मंडी खर्च (${formatINR(bestExpenses)}) घटाने के बाद आपकी शुद्ध कमाई ${formatINR(bestNetProfit)} होगी। ${compareSentence} दूसरे स्थान की मंडी (${secondBestMandiName}) की तुलना में आपको ${formatINR(profitAdvantage)} अधिक शुद्ध लाभ मिलेगा। (स्रोत: ${REFERENCE_SOURCE_BADGE})`;
  }

  const compareSentence = isHigherGrossElsewhere
    ? `Even though ${highestGrossMandiName} quotes a higher gross rate (${formatINR(highestGrossUnitPrice, true)} per ${unitLabel}), extra road distance and freight reduce its net take-home to ${formatINR(highestGrossNetProfit)}.`
    : `It combines strong mandi bidding with manageable road freight over ${bestDistanceKm} km.`;

  return `Advisory for ${farmerName} (${place}): For selling ${quantity} ${unitLabel} of ${produceName}, ${bestMandiName} delivers the highest net take-home revenue at ${formatINR(bestNetProfit)} after deducting ${formatINR(bestExpenses)} in freight and mandi handling expenses (at ${formatINR(bestUnitPrice, true)} per ${unitLabel}). ${compareSentence} Compared to the next-best option (${secondBestMandiName}), choosing ${bestMandiName} protects ${formatINR(profitAdvantage)} more in net profit. (${REFERENCE_SOURCE_BADGE})`;
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, referenceDate: REFERENCE_DATE_LABEL });
  });

  // Register new farmer
  app.post('/api/auth/register', (req, res) => {
    const { fullName, contact, password, confirmPassword, farmingCategory } = req.body ?? {};
    if (
      typeof fullName !== 'string' ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 120
    ) {
      res.status(400).json({ error: 'Please enter your full name (2–120 characters).' });
      return;
    }
    if (typeof contact !== 'string' || contact.trim().length < 5 || contact.trim().length > 160) {
      res.status(400).json({ error: 'Please enter a valid mobile number or email address.' });
      return;
    }
    const hasStrongPassword =
      typeof password === 'string' &&
      password.length >= 8 &&
      password.length <= 128 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password);
    if (!hasStrongPassword) {
      res.status(400).json({
        error:
          'Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.',
      });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }
    const validCategories: FarmingCategory[] = ['Field Crops', 'Vegetables', 'Fruits', 'Mixed'];
    if (!validCategories.includes(farmingCategory)) {
      res.status(400).json({ error: 'Please select a valid primary farming category.' });
      return;
    }

    const store = ensureStore();
    const contactNormalized = normalizeContact(contact);
    const exists = store.farmers.find((f) => f.contactNormalized === contactNormalized);
    if (exists) {
      res.status(409).json({
        error: 'An account with this mobile number or email already exists. Please sign in.',
      });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newFarmer: StoredFarmer = {
      id: `farmer_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      fullName: fullName.trim(),
      contact: contact.trim(),
      contactNormalized,
      farmingCategory,
      passwordSalt: salt,
      passwordHash: hash,
      isDemo: false,
      createdAt: new Date().toISOString(),
      savedLocation: null,
    };

    store.farmers.push(newFarmer);
    writeStore(store);

    res.status(201).json({
      message: 'Registration successful! Please sign in to continue.',
      contact: newFarmer.contact,
    });
  });

  // Login with email/mobile + password (strictly registered users only)
  app.post('/api/auth/login', (req, res) => {
    const { contact, password } = req.body ?? {};
    if (typeof contact !== 'string' || typeof password !== 'string' || !contact.trim() || !password) {
      res.status(400).json({ error: 'Mobile number/email and password are required.' });
      return;
    }

    const store = ensureStore();
    const normalized = normalizeContact(contact);
    const farmer = store.farmers.find((f) => f.contactNormalized === normalized);
    if (!farmer) {
      res.status(404).json({
        code: 'ACCOUNT_NOT_FOUND',
        error: 'Account not found. Please register first before signing in.',
      });
      return;
    }

    if (!verifyPassword(password, farmer.passwordSalt, farmer.passwordHash)) {
      res.status(401).json({
        code: 'INCORRECT_PASSWORD',
        error: 'Incorrect password. Please try again.',
      });
      return;
    }

    const token = signSessionToken({
      uid: farmer.id,
      fullName: farmer.fullName,
      contact: farmer.contact,
      farmingCategory: farmer.farmingCategory,
      isDemo: Boolean(farmer.isDemo),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    setSessionCookie(res, req, token);
    res.json({
      token,
      user: sanitizeFarmerPublic(farmer),
    });
  });

  // One-click Demo Farmer bypass
  app.post('/api/auth/demo', (req, res) => {
    const store = ensureStore();
    const demoId = 'farmer_demo_ravi_ts';
    let demoFarmer = store.farmers.find((f) => f.id === demoId);

    if (!demoFarmer) {
      const { salt, hash } = hashPassword(crypto.randomBytes(16).toString('hex'));
      demoFarmer = {
        id: demoId,
        fullName: 'Ravi Kumar Reddy (Demo)',
        contact: '+91 98480 12345',
        contactNormalized: '+919848012345',
        farmingCategory: 'Mixed',
        passwordSalt: salt,
        passwordHash: hash,
        isDemo: true,
        createdAt: new Date().toISOString(),
        savedLocation: {
          region: 'Telangana',
          district: 'Medchal-Malkajgiri',
          place: 'Domara Pochampally',
          updatedAt: new Date().toISOString(),
        },
      };
      store.farmers.push(demoFarmer);
      writeStore(store);
    }

    const token = signSessionToken({
      uid: demoFarmer.id,
      fullName: demoFarmer.fullName,
      contact: demoFarmer.contact,
      farmingCategory: demoFarmer.farmingCategory,
      isDemo: true,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    setSessionCookie(res, req, token);
    res.json({
      token,
      user: sanitizeFarmerPublic(demoFarmer),
    });
  });

  // Restore server session
  app.get('/api/auth/me', (req, res) => {
    const token = extractRequestToken(req);
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const store = ensureStore();
    const farmer = store.farmers.find((f) => f.id === session.uid);
    if (!farmer) {
      res.status(401).json({ error: 'Session expired' });
      return;
    }
    res.json({ user: sanitizeFarmerPublic(farmer) });
  });

  // Logout
  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Save location & route setup for server-authenticated farmer
  app.post('/api/location', (req, res) => {
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Forbidden request origin' });
      return;
    }
    const token = extractRequestToken(req);
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Please sign in to save your route setup.' });
      return;
    }

    const { region, district, place, selectedMandiIds } = req.body ?? {};
    if (
      typeof region !== 'string' ||
      typeof district !== 'string' ||
      typeof place !== 'string' ||
      !region.trim() ||
      !district.trim() ||
      !place.trim()
    ) {
      res.status(400).json({ error: 'Region, District, and Place are required.' });
      return;
    }

    const validRegion = INDIA_REGIONS.find((r) => r.name === region.trim());
    const validDistrict = validRegion?.districts.find((d) => d.name === district.trim());
    if (!validRegion || !validDistrict) {
      res.status(400).json({ error: 'Invalid Region or District selection.' });
      return;
    }

    const cleanMandiIds = Array.isArray(selectedMandiIds)
      ? selectedMandiIds.filter((id): id is string => typeof id === 'string').slice(0, 4)
      : undefined;

    const store = ensureStore();
    const farmer = store.farmers.find((f) => f.id === session.uid);
    if (!farmer) {
      res.status(404).json({ error: 'Farmer profile not found.' });
      return;
    }

    farmer.savedLocation = {
      region: validRegion.name,
      district: validDistrict.name,
      place: place.trim().slice(0, 120),
      selectedMandiIds: cleanMandiIds,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    const mandis = resolveMandisForLocation(
      farmer.savedLocation.region,
      farmer.savedLocation.district,
      farmer.savedLocation.place,
      cleanMandiIds
    );

    res.json({
      savedLocation: farmer.savedLocation,
      mandis,
      sourceBadge: REFERENCE_SOURCE_BADGE,
    });
  });

  // Market reference prices API
  app.get('/api/market-prices', (req, res) => {
    const region = String(req.query.region || 'Telangana');
    const district = String(req.query.district || 'Medchal-Malkajgiri');
    const place = String(req.query.place || 'Domara Pochampally');
    const produceId = String(req.query.produceId || 'paddy');
    const unitId = (String(req.query.unit || 'quintal') as MeasurementUnitId);
    const rawDateIdx = Number(req.query.dateIndex);
    const dateIndex = Number.isInteger(rawDateIdx)
      ? Math.min(6, Math.max(0, rawDateIdx))
      : 6;

    const produce = PRODUCE_CATALOG.find((p) => p.id === produceId) ?? PRODUCE_CATALOG[0];
    const mandis = resolveMandisForLocation(region, district, place);
    const snapshots = computeProducePricesForMandis(produce, mandis, unitId, dateIndex);
    const activeDate = HISTORICAL_DATES[dateIndex] ?? REFERENCE_DATE_LABEL;

    res.json({
      referenceDate: activeDate,
      sourceBadge: getSourceBadgeForDate(activeDate),
      produce,
      mandis,
      snapshots,
    });
  });

  // Farmer Advisory Summary via Gemini Interactions API (with reliable template fallback)
  app.post('/api/advisory', async (req, res) => {
    const {
      language = 'en',
      farmerName = 'Farmer',
      region = 'Telangana',
      district = 'Medchal-Malkajgiri',
      place = 'Domara Pochampally',
      dateIndex = 6,
      selectedMandiIds,
      produceId = 'paddy',
      unitId = 'quintal',
      quantity = 20,
      freightRatePerKm = 19,
      handlingExpense = null,
    } = req.body ?? {};

    const validLang: AdvisoryLanguage =
      language === 'te' || language === 'hi' ? language : 'en';

    const produce = PRODUCE_CATALOG.find((p) => p.id === produceId) ?? PRODUCE_CATALOG[0];
    const unitMeta = MEASUREMENT_UNITS.find((u) => u.id === unitId) ?? MEASUREMENT_UNITS[0];
    const cleanMandiIds = Array.isArray(selectedMandiIds)
      ? selectedMandiIds.filter((id): id is string => typeof id === 'string').slice(0, 4)
      : undefined;
    const activeDateIdx = Number.isInteger(Number(dateIndex))
      ? Math.min(6, Math.max(0, Number(dateIndex)))
      : 6;
    const activeDateLabel = HISTORICAL_DATES[activeDateIdx] ?? REFERENCE_DATE_LABEL;
    const activeBadge = getSourceBadgeForDate(activeDateLabel);

    const mandis = resolveMandisForLocation(
      String(region),
      String(district),
      String(place),
      cleanMandiIds
    );
    const snapshots = computeProducePricesForMandis(
      produce,
      mandis,
      unitMeta.id,
      activeDateIdx
    );

    const safeQty = Math.max(1, Number(quantity) || 20);
    const safeFreight = Math.max(0, Number(freightRatePerKm) || 19);
    const safeHandling =
      handlingExpense !== null && handlingExpense !== undefined && handlingExpense !== ''
        ? Math.max(0, Number(handlingExpense) || 0)
        : null;

    const ranked = calculateNetRevenueRanking(
      mandis,
      snapshots,
      safeQty,
      safeFreight,
      safeHandling
    );

    const best = ranked[0];
    const second = ranked[1] ?? ranked[0];
    const highestGross = [...ranked].sort(
      (a, b) => b.snapshot.convertedUnitPrice - a.snapshot.convertedUnitPrice
    )[0];

    const fallbackText = buildFallbackAdvisory({
      language: validLang,
      farmerName: String(farmerName).slice(0, 80),
      place: String(place).slice(0, 80),
      district: String(district).slice(0, 80),
      produceName: produce.name,
      produceLocalTe: produce.localNameTe,
      produceLocalHi: produce.localNameHi,
      unitLabel: unitMeta.label,
      quantity: safeQty,
      bestMandiName: best.mandi.name,
      bestNetProfit: best.netRevenue,
      bestUnitPrice: best.snapshot.convertedUnitPrice,
      bestDistanceKm: best.mandi.distanceKm,
      bestExpenses: best.totalExpenses,
      highestGrossMandiName: highestGross.mandi.name,
      highestGrossUnitPrice: highestGross.snapshot.convertedUnitPrice,
      highestGrossNetProfit: highestGross.netRevenue,
      secondBestMandiName: second.mandi.name,
      profitAdvantage: Math.max(0, best.netRevenue - second.netRevenue),
    });

    const apiKey = process.env.GEMINI_API_KEY;
    const hasUsableKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);

    if (!hasUsableKey) {
      res.json({
        summary: fallbackText,
        language: validLang,
        engine: 'built-in-template',
        sourceBadge: activeBadge,
      });
      return;
    }

    const langInstruction =
      validLang === 'te'
        ? 'Write in simple, natural, farmer-friendly Telugu (తెలుగు) script.'
        : validLang === 'hi'
        ? 'Write in simple, natural, farmer-friendly Hindi (हिन्दी) Devanagari script.'
        : 'Write in clear, simple, farmer-friendly English.';

    const comparisonLines = ranked
      .map(
        (r) =>
          `- Rank #${r.rank}: ${r.mandi.name} | Distance: ${r.mandi.distanceKm} km (${r.mandi.routeSummary}) | Unit Rate: ${formatINR(r.snapshot.convertedUnitPrice, true)}/${unitMeta.shortLabel} | Gross: ${formatINR(r.grossRevenue)} | Transport+Handling: ${formatINR(r.totalExpenses)} | Net Revenue: ${formatINR(r.netRevenue)}`
      )
      .join('\n');

    const prompt = [
      `Farmer: ${String(farmerName).slice(0, 80)} from ${String(place).slice(0, 80)}, ${String(district).slice(0, 80)}, ${String(region).slice(0, 80)}.`,
      `Produce: ${produce.name} (${produce.gradeLabel}), Quantity: ${safeQty} ${unitMeta.label}.`,
      `Reference Data Note: ${activeBadge}.`,
      `Market Net Revenue Comparison:\n${comparisonLines}`,
      `Highest Gross Unit Price Mandi: ${highestGross.mandi.name} (${formatINR(highestGross.snapshot.convertedUnitPrice, true)}/${unitMeta.shortLabel}, Net ${formatINR(highestGross.netRevenue)}).`,
      `Best Net Profit Mandi: ${best.mandi.name} (Net ${formatINR(best.netRevenue)}).`,
      `Task: ${langInstruction} Explain in 3–4 short, practical sentences which mandi gives the highest take-home profit after transportation expenses, why a nearby mandi can beat a higher gross-price distant mandi (if applicable), and remind the farmer these are simulated reference prices dated ${activeDateLabel}. Do not use markdown bullet symbols or asterisks.`,
    ].join('\n\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' }, timeout: 7000 },
      });

      let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction:
            'You are a practical Indian agricultural market advisor helping farmers maximize net selling profit after road freight and mandi handling expenses. Keep advice concise, warm, accurate to the provided numbers, and never invent live market prices.',
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        new Promise<never>((_resolve, reject) => {
          timeoutHandle = setTimeout(() => reject(new Error('Gemini request timeout')), 7000);
        }),
      ]).finally(() => {
        if (timeoutHandle) clearTimeout(timeoutHandle);
      });

      const text = interaction.output_text?.trim();
      if (text) {
        res.json({
          summary: text,
          language: validLang,
          engine: 'gemini-4-hydrogen',
          sourceBadge: activeBadge,
        });
        return;
      }
    } catch (err) {
      console.warn('Gemini advisory fallback triggered:', err instanceof Error ? err.message : err);
    }

    res.json({
      summary: fallbackText,
      language: validLang,
      engine: 'built-in-template',
      sourceBadge: activeBadge,
    });
  });

  // Serve Vite middleware in development or built dist in production
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgriPrice Intelligence server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
