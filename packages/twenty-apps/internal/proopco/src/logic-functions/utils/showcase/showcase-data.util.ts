import { DAY_MS, HOUR_MS } from 'src/constants/time.constant';
import { type PlatformEvent } from 'src/logic-functions/utils/parse-platform-envelope.util';

// Showcase people carry this platformUserId prefix so a rerun finds the earlier run.
export const SHOWCASE_PLATFORM_USER_PREFIX = 'showcase_';

export const SHOWCASE_CONTACT_COUNT = 30;
export const MAX_SHOWCASE_AGENTS = 3;

export const SHOWCASE_ACTIVE_CAMPAIGN_NAME = 'جشنواره پاییزه';
export const SHOWCASE_SCHEDULED_CAMPAIGN_NAME = 'کمپین یلدا';
export const SHOWCASE_FALLBACK_AGENT_NAME = 'کارشناس';
export const SHOWCASE_TRANSFER_REASON = 'تعادل بار کاری بین کارشناسان';
export const SHOWCASE_RELEASE_REASON = 'بازگشت به استخر مشترک';
export const SHOWCASE_OTHER_REASON_TEXT = 'توضیح بیشتری درباره قوانین برداشت سود خواست.';

const FIRST_NAMES: [string, string][] = [
  ['علی', 'ali'], ['مریم', 'maryam'], ['رضا', 'reza'], ['زهرا', 'zahra'], ['حسین', 'hossein'],
  ['فاطمه', 'fatemeh'], ['محمد', 'mohammad'], ['سارا', 'sara'], ['امیر', 'amir'], ['نگار', 'negar'],
  ['مهدی', 'mahdi'], ['الهام', 'elham'], ['سعید', 'saeed'], ['نرگس', 'narges'], ['پویا', 'pouya'],
  ['شیما', 'shima'], ['حمید', 'hamid'], ['لیلا', 'leila'], ['کیان', 'kian'], ['آزاده', 'azadeh'],
  ['بهنام', 'behnam'], ['ترانه', 'taraneh'], ['میلاد', 'milad'], ['یاسمن', 'yasaman'], ['آرش', 'arash'],
  ['پریسا', 'parisa'], ['فرهاد', 'farhad'], ['مینا', 'mina'], ['سینا', 'sina'], ['هانیه', 'haniyeh'],
];
const LAST_NAMES: [string, string][] = [
  ['رضایی', 'rezaei'], ['احمدی', 'ahmadi'], ['کریمی', 'karimi'], ['حسینی', 'hosseini'], ['موسوی', 'mousavi'],
  ['جعفری', 'jafari'], ['صادقی', 'sadeghi'], ['نوری', 'nouri'], ['یزدانی', 'yazdani'], ['محمدی', 'mohammadi'],
  ['قاسمی', 'ghasemi'], ['رحیمی', 'rahimi'], ['اکبری', 'akbari'], ['شریفی', 'sharifi'], ['طاهری', 'taheri'],
  ['کاظمی', 'kazemi'], ['ابراهیمی', 'ebrahimi'], ['زارعی', 'zarei'], ['فرهادی', 'farhadi'], ['نجفی', 'najafi'],
  ['امینی', 'amini'], ['بهرامی', 'bahrami'], ['تهرانی', 'tehrani'], ['سلطانی', 'soltani'], ['عباسی', 'abbasi'],
  ['مرادی', 'moradi'], ['پاکزاد', 'pakzad'], ['خسروی', 'khosravi'], ['وحیدی', 'vahidi'], ['شجاعی', 'shojaei'],
];
const EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com'];
const PHONE_PREFIXES = ['912', '935', '919', '901', '921'];
const SOURCES = ['website', 'telegram', 'zoomit'];
const KYC = ['confirmed', 'pending', 'none', 'confirmed'];
const STAGES = ['step_1', 'step_2', 'funded', null];

const FOLLOW_UP_NOTES = [
  'گفت هفته بعد تماس بگیرید.',
  'به حساب ۵۰ هزار دلاری علاقه دارد، منتظر حقوق این ماه است.',
  'قوانین چالش را توضیح دادم، درباره حداکثر افت روزانه سؤال داشت.',
  'سر کار بود، خواست عصر دوباره زنگ بزنم.',
  'با پراپ دیگری کار می‌کند، قیمت‌ها را مقایسه می‌کند.',
];

export const showcaseNoteOf = (call: ShowcaseCall, seed: number) => {
  if ('doNotContact' in call) {
    return 'خواست دیگر با او تماس نگیریم.';
  }

  if ('retentionDone' in call) {
    return 'از حساب فعلی راضی است، کد پرداخت دو مرحله‌ای را برایش فرستادم.';
  }

  if ('withCode' in call && call.withCode === 'CAMPAIGN') {
    return 'کد تخفیف جشنواره را فرستادم، گفت امشب خرید می‌کند.';
  }

  return FOLLOW_UP_NOTES[seed % FOLLOW_UP_NOTES.length];
};

export const newShowcaseRunId = () => Math.random().toString(36).slice(2, 7);

export const platformUserIdOf = (runId: string, index: number) =>
  `${SHOWCASE_PLATFORM_USER_PREFIX}${runId}_${index}`;

export const runIdOfPlatformUserId = (platformUserId: string) =>
  platformUserId.slice(SHOWCASE_PLATFORM_USER_PREFIX.length).split('_')[0];

// Showcase campaign lists are built from this country.
export const showcaseCountryOf = (group: 'A' | 'B') => (group === 'A' ? 'IR' : 'AE');

export const groupOf = (index: number): 'A' | 'B' => (index % 2 === 0 ? 'A' : 'B');

// Codes are unique, so the run id keeps a fresh run from colliding with an earlier one.
export const showcaseCodeOf = (runId: string, name: string) => `${name}-${runId.toUpperCase()}`;

export const showcaseKey = (runId: string, ...parts: (string | number)[]) =>
  ['showcase', runId, ...parts].join('-');

const emailOf = (index: number, birthYear: number) => {
  const [, first] = FIRST_NAMES[index % FIRST_NAMES.length];
  const [, last] = LAST_NAMES[index % LAST_NAMES.length];
  const local = [`${first}.${last}`, `${first}${last}${birthYear}`, `${first[0]}.${last}`][index % 3];

  return `${local}@${EMAIL_DOMAINS[index % EMAIL_DOMAINS.length]}`;
};

export const contactEventOf = (runId: string, index: number, at: Date): PlatformEvent => {
  const purchaseCount = index % 4 === 0 ? 1 : 0;
  const birthYear = 1985 + (index % 15);

  return {
    eventId: showcaseKey(runId, 'contact', index),
    type: 'contact.upserted',
    schemaVersion: '1.0',
    occurredAt: at.toISOString(),
    data: {
      platformUserId: platformUserIdOf(runId, index),
      updatedAt: at.toISOString(),
      firstName: FIRST_NAMES[index % FIRST_NAMES.length][0],
      lastName: LAST_NAMES[index % LAST_NAMES.length][0],
      phone: `+98${PHONE_PREFIXES[index % PHONE_PREFIXES.length]}${String(1_000_000 + index * 7919).slice(-7)}`,
      email: emailOf(index, birthYear),
      signupAt: new Date(at.getTime() - (90 + index * 3) * DAY_MS).toISOString(),
      hasPhone: true,
      country: showcaseCountryOf(groupOf(index)),
      registrationSource: SOURCES[index % SOURCES.length],
      kycStatus: KYC[index % KYC.length],
      birthDate: `${birthYear}-0${1 + (index % 9)}-1${index % 10}`,
      activeAccountCount: 1 + (index % 3),
      purchaseCount,
      lastPurchaseAt: purchaseCount > 0 ? new Date(at.getTime() - 120 * DAY_MS).toISOString() : null,
      totalPaidUsdt: purchaseCount > 0 ? '199.00' : '0.00',
      currentStage: STAGES[index % STAGES.length],
      lastChallengeFailedAt: index % 3 === 0 ? new Date(at.getTime() - 20 * DAY_MS).toISOString() : null,
      failedChallengeCount: index % 3 === 0 ? 1 : 0,
      hasProfitWithdrawal: index % 5 === 0,
      isReferred: index % 4 === 1,
      lastLoginAt: new Date(at.getTime() - (index % 7) * DAY_MS).toISOString(),
    },
  };
};

export const purchaseEventOf = (
  runId: string,
  key: string,
  platformUserId: string,
  amountUsdt: string,
  codeUsed: string | null,
  at: Date,
): PlatformEvent => ({
  eventId: showcaseKey(runId, 'purchase', key),
  type: 'purchase.settled',
  schemaVersion: '1.0',
  occurredAt: at.toISOString(),
  data: { purchaseId: showcaseKey(runId, 'p', key), platformUserId, amountUsdt, codeUsed },
});

export const lastLostEventOf = (runId: string, index: number, at: Date): PlatformEvent => ({
  eventId: showcaseKey(runId, 'last-lost', index),
  type: 'account.last_lost',
  schemaVersion: '1.0',
  occurredAt: at.toISOString(),
  data: { platformUserId: platformUserIdOf(runId, index) },
});

export type ShowcaseCall =
  | { at: number; status: 'NO_ANSWER'; nextAt: number }
  | { at: number; status: 'ANSWERED'; nextAt: number; withCode?: 'CAMPAIGN' | 'RETENTION' }
  | { at: number; status: 'ANSWERED'; doNotContact: true }
  | { at: number; status: 'ANSWERED'; retentionDone: true; withCode?: 'RETENTION' };

export type ShowcaseScript = {
  index: number;
  claimAt: number;
  calls: ShowcaseCall[];
  purchase?: { at: number; amountUsdt: string; withCode?: boolean };
  lastLostAt?: number;
  retentionCall?: ShowcaseCall;
  transferAt?: number;
  releaseAt?: number;
};

// Offsets are milliseconds relative to the real now; deals that must still be open end up with a future deadline.
const days = (count: number) => count * DAY_MS;
const hours = (count: number) => count * HOUR_MS;

export const SHOWCASE_SCRIPTS: ShowcaseScript[] = [
  { index: 0, claimAt: -hours(1), calls: [] },
  { index: 1, claimAt: -hours(2), calls: [] },
  { index: 2, claimAt: -days(4), calls: [{ at: -days(3), status: 'ANSWERED', nextAt: days(1) }] },
  { index: 3, claimAt: -days(4), calls: [{ at: -days(3), status: 'ANSWERED', nextAt: days(2) }] },
  {
    index: 4,
    claimAt: -days(5),
    calls: [
      { at: -days(4), status: 'NO_ANSWER', nextAt: -days(3) - hours(1) },
      { at: -days(3), status: 'ANSWERED', nextAt: -hours(2) },
    ],
  },
  {
    index: 5,
    claimAt: -days(5),
    calls: [
      { at: -days(4), status: 'NO_ANSWER', nextAt: -days(3) - hours(1) },
      { at: -days(3), status: 'ANSWERED', nextAt: hours(3) },
    ],
  },
  {
    index: 6,
    claimAt: -days(40),
    calls: [{ at: -days(39), status: 'ANSWERED', nextAt: -days(37), withCode: 'CAMPAIGN' }],
    purchase: { at: -days(36), amountUsdt: '450.00', withCode: true },
  },
  {
    index: 7,
    claimAt: -days(40),
    calls: [{ at: -days(39), status: 'ANSWERED', nextAt: -days(37) }],
    purchase: { at: -days(36) + hours(5), amountUsdt: '800.00' },
  },
  {
    index: 8,
    claimAt: -days(35),
    calls: [{ at: -days(34), status: 'ANSWERED', nextAt: -days(33) }],
    purchase: { at: -days(33) + hours(2), amountUsdt: '1200.00' },
    // Retention calls happen while a Customer; losing the last account then opens the rebuy window.
    retentionCall: { at: -days(10), status: 'ANSWERED', retentionDone: true, withCode: 'RETENTION' },
    lastLostAt: -days(1),
  },
  {
    index: 9,
    claimAt: -days(3),
    calls: [{ at: -days(2), status: 'ANSWERED', nextAt: days(1) }],
    purchase: { at: -days(1), amountUsdt: '300.00' },
  },
  { index: 10, claimAt: -days(20), calls: [{ at: -days(19), status: 'NO_ANSWER', nextAt: -days(18) }] },
  { index: 11, claimAt: -days(20), calls: [{ at: -days(19), status: 'NO_ANSWER', nextAt: -days(17) }] },
  { index: 12, claimAt: -days(10), calls: [{ at: -days(9), status: 'ANSWERED', doNotContact: true }] },
  { index: 13, claimAt: -days(6), calls: [{ at: -days(5), status: 'ANSWERED', nextAt: days(1) }], transferAt: -days(1) },
  { index: 14, claimAt: -days(6), calls: [], releaseAt: -days(1) },
  { index: 16, claimAt: -days(2), calls: [{ at: -days(1), status: 'ANSWERED', nextAt: days(2), withCode: 'CAMPAIGN' }] },
  { index: 17, claimAt: -days(3), calls: [{ at: -days(2), status: 'NO_ANSWER', nextAt: days(1) }] },
];

// Contact 15 buys while nobody owns it; contact 17 belongs to the agent that ends up frozen.
export const UNATTRIBUTED_PURCHASE_INDEX = 15;
export const FROZEN_AGENT_CONTACT_INDEX = 17;
