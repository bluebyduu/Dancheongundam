import {
  DEFAULT_ARTICLES,
  DEFAULT_SITE_CONFIG,
  DEMO_MEMBER,
} from '@/src/utils/defaults';
import type {
  AnalyticsData,
  ArticlePost,
  ContactBenefitSelection,
  ContactConsent,
  DailyVisitMetric,
  MemberAccount,
  SavedReadingRecord,
  SeoConfig,
  SiteConfig,
  ThemePalette,
} from '@/src/types/saju';
import {
  generatePasswordSalt,
  hashPasswordWithSalt,
  verifyPasswordWithSalt,
} from '@/src/utils/authCrypto';
import { maskPhoneNumber, summarizeBenefits } from '@/src/utils/phone';

const KEYS = {
  SITE_CONFIG: 'dancheong_site_config_v2',
  ARTICLES: 'dancheong_articles_v2',
  ANALYTICS: 'dancheong_analytics_v2',
  LEGACY_ANALYTICS: 'dancheong_analytics_v1',
  SESSION_VISIT: 'dancheong_session_visited',
  MEMBERS: 'dancheong_members_v1',
  MEMBERS_MIGRATED: 'dancheong_real_members_migrated_v1',
  CURRENT_MEMBER_ID: 'dancheong_current_member_id_v1',
  SAVED_READINGS: 'dancheong_saved_readings_v1',
};

const LEGACY_SEED_MEMBER_IDS = new Set(['mem-seed-1', 'mem-seed-2', 'mem-seed-3']);

const EMPTY_ILGAN_COUNTS: Record<string, number> = {
  갑: 0,
  을: 0,
  병: 0,
  정: 0,
  무: 0,
  기: 0,
  경: 0,
  신: 0,
  임: 0,
  계: 0,
};

function buildRolling14DayDates(): string[] {
  const dates: string[] = [];
  const now = new Date();
  for (let offset = 13; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${m}.${day}`);
  }
  return dates;
}

export function createEmptyAnalytics(): AnalyticsData {
  return {
    totalVisits: 0,
    totalCalculations: 0,
    totalColumnReads: 0,
    totalShares: 0,
    dailyMetrics: buildRolling14DayDates().map((date) => ({
      date,
      visits: 0,
      calculations: 0,
      shares: 0,
    })),
    ilganCounts: { ...EMPTY_ILGAN_COUNTS },
    deviceCounts: {
      desktop: 0,
      tablet: 0,
      mobile: 0,
    },
    recentReadings: [],
  };
}

function alignRollingDailyMetrics(existing: DailyVisitMetric[]): DailyVisitMetric[] {
  const byDate = new Map<string, DailyVisitMetric>();
  for (const item of existing) {
    if (item && item.date) {
      byDate.set(item.date, item);
    }
  }
  return buildRolling14DayDates().map((date) => {
    const found = byDate.get(date);
    return found
      ? {
          date,
          visits: Number(found.visits) || 0,
          calculations: Number(found.calculations) || 0,
          shares: Number(found.shares) || 0,
        }
      : { date, visits: 0, calculations: 0, shares: 0 };
  });
}

function getHexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length !== 6) return 0.9;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLin = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function loadSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(KEYS.SITE_CONFIG);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      texts: { ...DEFAULT_SITE_CONFIG.texts, ...parsed.texts },
      theme: { ...DEFAULT_SITE_CONFIG.theme, ...parsed.theme },
      seo: { ...DEFAULT_SITE_CONFIG.seo, ...parsed.seo },
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveSiteConfig(config: SiteConfig): void {
  try {
    localStorage.setItem(KEYS.SITE_CONFIG, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

export function resetSiteConfig(): SiteConfig {
  try {
    localStorage.removeItem(KEYS.SITE_CONFIG);
  } catch {
    // Ignore
  }
  return DEFAULT_SITE_CONFIG;
}

export function loadArticles(): ArticlePost[] {
  try {
    const raw = localStorage.getItem(KEYS.ARTICLES);
    if (!raw) return DEFAULT_ARTICLES;
    const parsed = JSON.parse(raw) as ArticlePost[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ARTICLES;
  } catch {
    return DEFAULT_ARTICLES;
  }
}

export function saveArticles(articles: ArticlePost[]): void {
  try {
    localStorage.setItem(KEYS.ARTICLES, JSON.stringify(articles));
  } catch {
    // Ignore
  }
}

export function resetArticles(): ArticlePost[] {
  try {
    localStorage.removeItem(KEYS.ARTICLES);
  } catch {
    // Ignore
  }
  return DEFAULT_ARTICLES;
}

function buildAnalyticsFromRealRecords(): AnalyticsData {
  const base = createEmptyAnalytics();
  const realMembers = loadMembers().filter((m) => !m.isDemo);
  const memberIds = new Set(realMembers.map((m) => m.id));
  const memberMap = new Map(realMembers.map((m) => [m.id, m]));
  const readings = loadSavedReadings().filter((r) => memberIds.has(r.memberId));

  if (readings.length === 0) {
    return base;
  }

  const today = getTodayLabel();
  const ilganCounts = { ...EMPTY_ILGAN_COUNTS };
  for (const r of readings) {
    const stem = r.ilganSummary.slice(0, 1);
    if (stem in ilganCounts) {
      ilganCounts[stem] += 1;
    }
  }

  const dailyMetrics = base.dailyMetrics.map((d) =>
    d.date === today ? { ...d, calculations: readings.length } : d
  );

  const recentReadings = readings.slice(0, 10).map((r) => {
    const m = memberMap.get(r.memberId);
    const phone = r.input.phoneNumber || m?.phoneNumber || '';
    const hasPhone = Boolean(phone.trim());
    const benefits = r.input.contactBenefits || m?.contactBenefits;
    const consent = r.input.contactConsent || m?.contactConsent;
    return {
      id: `rd-${r.id}`,
      memberId: r.memberId,
      name: r.displayName || r.realName,
      realName: r.realName,
      nickname: r.nickname,
      birthSummary: r.birthSummary,
      ilgan: r.ilganSummary.split(' · ')[0] || r.ilganSummary,
      timestamp: r.createdAt,
      ...(hasPhone
        ? {
            phoneMasked: maskPhoneNumber(phone),
            contactStatusLabel: '사주 접수 완료',
            benefitsSummary: summarizeBenefits(benefits).join(', '),
            marketingAgreed: Boolean(consent?.marketingOptionalAgreed),
          }
        : {}),
    };
  });

  return {
    ...base,
    totalCalculations: readings.length,
    dailyMetrics,
    ilganCounts,
    recentReadings,
  };
}

export function loadAnalytics(): AnalyticsData {
  try {
    const raw = localStorage.getItem(KEYS.ANALYTICS);
    if (!raw) {
      // Remove legacy mock analytics key if present and seed from actual saved records
      try {
        localStorage.removeItem(KEYS.LEGACY_ANALYTICS);
      } catch {
        // Ignore
      }
      const initial = buildAnalyticsFromRealRecords();
      saveAnalytics(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AnalyticsData>;
    const empty = createEmptyAnalytics();
    return {
      totalVisits: Number(parsed.totalVisits) || 0,
      totalCalculations: Number(parsed.totalCalculations) || 0,
      totalColumnReads: Number(parsed.totalColumnReads) || 0,
      totalShares: Number(parsed.totalShares) || 0,
      dailyMetrics: alignRollingDailyMetrics(
        Array.isArray(parsed.dailyMetrics) ? parsed.dailyMetrics : empty.dailyMetrics
      ),
      ilganCounts: { ...EMPTY_ILGAN_COUNTS, ...parsed.ilganCounts },
      deviceCounts: {
        desktop: Number(parsed.deviceCounts?.desktop) || 0,
        tablet: Number(parsed.deviceCounts?.tablet) || 0,
        mobile: Number(parsed.deviceCounts?.mobile) || 0,
      },
      recentReadings: Array.isArray(parsed.recentReadings) ? parsed.recentReadings : [],
    };
  } catch {
    return createEmptyAnalytics();
  }
}

export function saveAnalytics(data: AnalyticsData): void {
  try {
    localStorage.setItem(KEYS.ANALYTICS, JSON.stringify(data));
  } catch {
    // Ignore
  }
}

export function resetAnalytics(): AnalyticsData {
  const fresh = createEmptyAnalytics();
  try {
    localStorage.setItem(KEYS.ANALYTICS, JSON.stringify(fresh));
  } catch {
    // Ignore
  }
  return fresh;
}

export function getTodayLabel(): string {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${m}.${d}`;
}

export function detectDeviceCategory(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function trackPageVisit(current: AnalyticsData): AnalyticsData {
  try {
    if (sessionStorage.getItem(KEYS.SESSION_VISIT)) {
      return current;
    }
    sessionStorage.setItem(KEYS.SESSION_VISIT, '1');
  } catch {
    // Ignore sessionStorage restrictions
  }

  const today = getTodayLabel();
  const device = detectDeviceCategory();
  const daily = [...current.dailyMetrics];
  const last = daily[daily.length - 1];
  if (last && last.date === today) {
    daily[daily.length - 1] = { ...last, visits: last.visits + 1 };
  } else {
    daily.push({ date: today, visits: 1, calculations: 0, shares: 0 });
    if (daily.length > 14) daily.shift();
  }

  const updated: AnalyticsData = {
    ...current,
    totalVisits: current.totalVisits + 1,
    dailyMetrics: daily,
    deviceCounts: {
      ...current.deviceCounts,
      [device]: current.deviceCounts[device] + 1,
    },
  };
  saveAnalytics(updated);
  return updated;
}

export function applyThemeToDocument(theme: ThemePalette): void {
  const root = document.documentElement;
  const isDarkBg = getHexLuminance(theme.bgInk) < 0.35;
  const primaryTextColor = getHexLuminance(theme.accentPrimary) > 0.55 ? '#1B2230' : '#FCFBF8';
  const secondaryTextColor = getHexLuminance(theme.accentSecondary) > 0.55 ? '#1B2230' : '#FCFBF8';

  root.setAttribute('data-theme', isDarkBg ? 'dark' : 'light');
  root.style.setProperty('--bg-ink', theme.bgInk);
  root.style.setProperty('--surface-ink', theme.surfaceInk);
  root.style.setProperty('--accent-crimson', theme.accentPrimary);
  root.style.setProperty('--accent-jade', theme.accentSecondary);
  root.style.setProperty('--accent-gold', theme.accentGold);
  root.style.setProperty('--accent-on-primary', primaryTextColor);
  root.style.setProperty('--accent-on-secondary', secondaryTextColor);
  root.style.setProperty('--grain-opacity', String(theme.grainIntensity));

  if (isDarkBg) {
    root.style.setProperty('--surface-inset', '#131823');
    root.style.setProperty('--text-hanji', '#F6F4EF');
    root.style.setProperty('--text-muted', '#A9B4C6');
    root.style.setProperty('--border-ink', 'rgba(107, 164, 217, 0.22)');
    root.style.setProperty('--border-subtle', 'rgba(246, 244, 239, 0.1)');
  } else {
    root.style.setProperty('--surface-inset', '#EEEBE3');
    root.style.setProperty('--text-hanji', '#1B2230');
    root.style.setProperty('--text-muted', '#505C70');
    root.style.setProperty('--border-ink', 'rgba(27, 34, 48, 0.14)');
    root.style.setProperty('--border-subtle', 'rgba(27, 34, 48, 0.08)');
  }

  const displayMap: Record<ThemePalette['displayFont'], string> = {
    'Gowun Batang': '"Gowun Batang", "Noto Serif KR", serif',
    'Noto Serif KR': '"Noto Serif KR", "Gowun Batang", serif',
    'Noto Sans KR': '"Noto Sans KR", sans-serif',
  };
  const bodyMap: Record<ThemePalette['bodyFont'], string> = {
    'Noto Sans KR': '"Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif',
    'Gowun Batang': '"Gowun Batang", serif',
    'Noto Serif KR': '"Noto Serif KR", serif',
  };

  root.style.setProperty('--font-display', displayMap[theme.displayFont]);
  root.style.setProperty('--font-body', bodyMap[theme.bodyFont]);
}

export function applySeoToDocument(seo: SeoConfig): void {
  document.title = seo.title;

  const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', seo.description);
  setMeta('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
  setMeta('meta[property="og:title"]', 'property', 'og:title', seo.ogTitle);
  setMeta('meta[property="og:description"]', 'property', 'og:description', seo.ogDescription);
  setMeta('meta[property="og:image"]', 'property', 'og:image', seo.ogImage);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.ogTitle);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.ogDescription);
}

export function formatKoreanDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function formatKoreanDateTime(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${formatKoreanDate(date)} ${hh}:${mm}`;
}

export function loadMembers(): MemberAccount[] {
  try {
    const raw = localStorage.getItem(KEYS.MEMBERS);
    const migrated = localStorage.getItem(KEYS.MEMBERS_MIGRATED) === '1';

    if (!raw) {
      if (!migrated) {
        localStorage.setItem(KEYS.MEMBERS_MIGRATED, '1');
      }
      return [];
    }

    const parsed = JSON.parse(raw) as MemberAccount[];
    if (!Array.isArray(parsed)) return [];

    if (!migrated) {
      const cleaned = parsed.filter(
        (m) => !m.isDemo && !LEGACY_SEED_MEMBER_IDS.has(m.id)
      );
      localStorage.setItem(KEYS.MEMBERS, JSON.stringify(cleaned));
      localStorage.setItem(KEYS.MEMBERS_MIGRATED, '1');
      return cleaned;
    }

    return parsed.filter((m) => !m.isDemo);
  } catch {
    return [];
  }
}

export function saveMembers(members: MemberAccount[]): void {
  try {
    const regularOnly = members.filter((m) => !m.isDemo);
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(regularOnly));
    localStorage.setItem(KEYS.MEMBERS_MIGRATED, '1');
  } catch {
    // Ignore quota errors
  }
}

export function resetMembers(): MemberAccount[] {
  try {
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify([]));
    localStorage.setItem(KEYS.MEMBERS_MIGRATED, '1');
    localStorage.setItem(KEYS.SAVED_READINGS, JSON.stringify([]));
  } catch {
    // Ignore
  }
  return [];
}

export function loadCurrentMemberId(): string | null {
  try {
    return localStorage.getItem(KEYS.CURRENT_MEMBER_ID);
  } catch {
    return null;
  }
}

export function saveCurrentMemberId(memberId: string | null): void {
  try {
    if (memberId) {
      localStorage.setItem(KEYS.CURRENT_MEMBER_ID, memberId);
    } else {
      localStorage.removeItem(KEYS.CURRENT_MEMBER_ID);
    }
  } catch {
    // Ignore
  }
}

export function findExistingMemberByName(
  members: MemberAccount[],
  realName: string
): MemberAccount | null {
  const cleanName = realName.trim().slice(0, 5);
  if (!cleanName) return null;
  return members.find((m) => !m.isDemo && m.realName.trim() === cleanName) || null;
}

export function isValidUsernameFormat(username: string): boolean {
  return /^[a-z0-9_]{4,16}$/.test(username.trim().toLowerCase());
}

export function isUsernameTaken(members: MemberAccount[], username: string): boolean {
  const normalized = username.trim().toLowerCase();
  if (!normalized) return false;
  return members.some((m) => !m.isDemo && (m.username || '').trim().toLowerCase() === normalized);
}

export async function registerMemberWithCredentials(
  members: MemberAccount[],
  params: {
    username: string;
    password: string;
    realName: string;
    nickname?: string;
    phoneNumber: string;
    contactBenefits?: ContactBenefitSelection;
    contactConsent?: ContactConsent;
  }
): Promise<{ member: MemberAccount; nextMembers: MemberAccount[] }> {
  const cleanUsername = params.username.trim().toLowerCase();
  const cleanRealName = params.realName.trim().slice(0, 5);
  const cleanNickname = (params.nickname || '').trim().slice(0, 12);
  const salt = generatePasswordSalt();
  const passwordHash = await hashPasswordWithSalt(params.password, salt);

  const nowTime = formatKoreanDateTime();
  const created: MemberAccount = {
    id: `mem-${Date.now()}`,
    username: cleanUsername,
    passwordSalt: salt,
    passwordHash,
    phoneNumber: params.phoneNumber.trim(),
    realName: cleanRealName,
    nickname: cleanNickname,
    joinedAt: formatKoreanDate(),
    readingCount: 1,
    lastLoginAt: nowTime,
    lastReadingAt: nowTime,
    isDemo: false,
    contactBenefits: params.contactBenefits,
    contactConsent: params.contactConsent,
  };

  const nextMembers = [created, ...members.filter((m) => !m.isDemo)];
  saveMembers(nextMembers);
  return { member: created, nextMembers };
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function findUsernamesByNameAndPhone(
  members: MemberAccount[],
  realName: string,
  phoneNumber: string
): string[] {
  const cleanName = realName.trim().slice(0, 5);
  const targetDigits = normalizePhoneDigits(phoneNumber);
  if (!cleanName || targetDigits.length < 9) return [];

  return members
    .filter(
      (m) =>
        !m.isDemo &&
        Boolean(m.username) &&
        m.realName.trim() === cleanName &&
        normalizePhoneDigits(m.phoneNumber || '') === targetDigits
    )
    .map((m) => (m.username || '').trim());
}

export function verifyMemberForPasswordReset(
  members: MemberAccount[],
  username: string,
  realName: string,
  phoneNumber: string
): boolean {
  const cleanUsername = username.trim().toLowerCase();
  const cleanName = realName.trim().slice(0, 5);
  const targetDigits = normalizePhoneDigits(phoneNumber);
  if (!cleanUsername || !cleanName || targetDigits.length < 9) return false;

  return members.some(
    (m) =>
      !m.isDemo &&
      (m.username || '').trim().toLowerCase() === cleanUsername &&
      m.realName.trim() === cleanName &&
      normalizePhoneDigits(m.phoneNumber || '') === targetDigits
  );
}

export async function resetMemberPasswordByRecovery(
  members: MemberAccount[],
  params: {
    username: string;
    realName: string;
    phoneNumber: string;
    newPassword: string;
  }
): Promise<{ success: boolean; nextMembers: MemberAccount[] }> {
  const cleanUsername = params.username.trim().toLowerCase();
  const cleanName = params.realName.trim().slice(0, 5);
  const targetDigits = normalizePhoneDigits(params.phoneNumber);
  if (!cleanUsername || !cleanName || targetDigits.length < 9 || params.newPassword.length < 4) {
    return { success: false, nextMembers: members };
  }

  let matched = false;
  const salt = generatePasswordSalt();
  const passwordHash = await hashPasswordWithSalt(params.newPassword, salt);

  const nextMembers = members.map((m) => {
    if (
      !m.isDemo &&
      (m.username || '').trim().toLowerCase() === cleanUsername &&
      m.realName.trim() === cleanName &&
      normalizePhoneDigits(m.phoneNumber || '') === targetDigits
    ) {
      matched = true;
      return {
        ...m,
        passwordSalt: salt,
        passwordHash,
      };
    }
    return m;
  });

  if (!matched) {
    return { success: false, nextMembers: members };
  }

  saveMembers(nextMembers);
  return { success: true, nextMembers };
}

export async function authenticateMemberByCredentials(
  members: MemberAccount[],
  username: string,
  password: string
): Promise<MemberAccount | null> {
  const normalized = username.trim().toLowerCase();
  if (!normalized || !password) return null;
  const target = members.find(
    (m) => !m.isDemo && (m.username || '').trim().toLowerCase() === normalized
  );
  if (!target || !target.passwordHash || !target.passwordSalt) {
    return null;
  }
  const ok = await verifyPasswordWithSalt(password, target.passwordSalt, target.passwordHash);
  return ok ? target : null;
}

export function updateMemberNickname(
  members: MemberAccount[],
  memberId: string,
  nickname: string
): { updatedMember: MemberAccount | null; nextMembers: MemberAccount[] } {
  const cleanNickname = nickname.trim().slice(0, 12);
  let updatedMember: MemberAccount | null = null;
  const nextMembers = members.map((m) => {
    if (m.id === memberId && !m.isDemo) {
      updatedMember = { ...m, nickname: cleanNickname };
      return updatedMember;
    }
    return m;
  });
  if (updatedMember) {
    saveMembers(nextMembers);
  }
  return { updatedMember, nextMembers };
}

export async function changeMemberPassword(
  members: MemberAccount[],
  memberId: string,
  currentPassword: string,
  newPassword: string
): Promise<{
  success: boolean;
  reason?: 'wrong-current' | 'invalid-new' | 'not-found';
  nextMembers: MemberAccount[];
}> {
  const target = members.find((m) => m.id === memberId && !m.isDemo);
  if (!target || !target.passwordSalt || !target.passwordHash) {
    return { success: false, reason: 'not-found', nextMembers: members };
  }
  const currentOk = await verifyPasswordWithSalt(
    currentPassword,
    target.passwordSalt,
    target.passwordHash
  );
  if (!currentOk) {
    return { success: false, reason: 'wrong-current', nextMembers: members };
  }
  if (!newPassword || newPassword.length < 4) {
    return { success: false, reason: 'invalid-new', nextMembers: members };
  }

  const salt = generatePasswordSalt();
  const passwordHash = await hashPasswordWithSalt(newPassword, salt);
  const nextMembers = members.map((m) =>
    m.id === memberId ? { ...m, passwordSalt: salt, passwordHash } : m
  );
  saveMembers(nextMembers);
  return { success: true, nextMembers };
}

export function updateMemberPreferences(
  members: MemberAccount[],
  memberId: string,
  contactBenefits: ContactBenefitSelection,
  marketingOptionalAgreed: boolean
): { updatedMember: MemberAccount | null; nextMembers: MemberAccount[] } {
  let updatedMember: MemberAccount | null = null;
  const nextMembers = members.map((m) => {
    if (m.id === memberId && !m.isDemo) {
      updatedMember = {
        ...m,
        contactBenefits: { ...contactBenefits },
        contactConsent: {
          privacyRequiredAgreed: m.contactConsent?.privacyRequiredAgreed ?? true,
          marketingOptionalAgreed,
        },
      };
      return updatedMember;
    }
    return m;
  });
  if (updatedMember) {
    saveMembers(nextMembers);
  }
  return { updatedMember, nextMembers };
}

export function registerOrLoginMember(
  members: MemberAccount[],
  realName: string,
  isDemo = false
): { member: MemberAccount; nextMembers: MemberAccount[]; isNew: boolean } {
  if (isDemo) {
    const createdDemo: MemberAccount = {
      ...DEMO_MEMBER,
      joinedAt: formatKoreanDate(),
    };
    return { member: createdDemo, nextMembers: members, isNew: false };
  }

  const cleanName = realName.trim().slice(0, 5);
  const existing = members.find((m) => !m.isDemo && m.realName.trim() === cleanName);
  if (existing) {
    return { member: existing, nextMembers: members, isNew: false };
  }

  const created: MemberAccount = {
    id: `mem-${Date.now()}`,
    realName: cleanName,
    joinedAt: formatKoreanDate(),
    readingCount: 0,
    isDemo: false,
  };
  const nextMembers = [created, ...members];
  saveMembers(nextMembers);
  return { member: created, nextMembers, isNew: true };
}

export function loadSavedReadings(): SavedReadingRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.SAVED_READINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedReadingRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedReadings(records: SavedReadingRecord[]): void {
  try {
    localStorage.setItem(KEYS.SAVED_READINGS, JSON.stringify(records));
  } catch {
    // Ignore quota errors
  }
}

