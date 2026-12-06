export type OhaengKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export type Gender = 'male' | 'female';

export type CalendarType = 'solar' | 'lunar';

export type TenGodName =
  | '비견'
  | '겁재'
  | '식신'
  | '상관'
  | '편재'
  | '정재'
  | '편관'
  | '정관'
  | '편인'
  | '정인'
  | '일간';

export interface ContactBenefitSelection {
  dailyFortuneReminder: boolean;
  loveAndColumnAlert: boolean;
}

export interface ContactConsent {
  privacyRequiredAgreed: boolean;
  marketingOptionalAgreed: boolean;
}

export interface SajuInput {
  name: string;
  nickname?: string;
  gender: Gender;
  calendarType: CalendarType;
  isLeapMonth: boolean;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  unknownTime: boolean;
  phoneNumber?: string;
  contactBenefits?: ContactBenefitSelection;
  contactConsent?: ContactConsent;
}

export interface PillarInfo {
  key: 'year' | 'month' | 'day' | 'hour';
  labelKo: string;
  labelHanja: string;
  stemIdx: number;
  branchIdx: number;
  stemKo: string;
  stemHanja: string;
  branchKo: string;
  branchHanja: string;
  stemOhaeng: OhaengKey;
  branchOhaeng: OhaengKey;
  stemTenGod: TenGodName;
  stemTenGodHanja: string;
  branchTenGod: TenGodName;
  branchTenGodHanja: string;
  isUnknown?: boolean;
}

export interface OhaengStat {
  key: OhaengKey;
  labelKo: string;
  labelHanja: string;
  count: number;
  percentage: number;
  status: '부족' | '적정' | '발달';
  elementTrait: string;
  organFocus: string;
}

export interface DaeunCycle {
  index: number;
  startAge: number;
  endAge: number;
  stemIdx: number;
  branchIdx: number;
  stemKo: string;
  stemHanja: string;
  branchKo: string;
  branchHanja: string;
  stemOhaeng: OhaengKey;
  branchOhaeng: OhaengKey;
  stemTenGod: TenGodName;
  stemTenGodHanja: string;
  branchTenGod: TenGodName;
  branchTenGodHanja: string;
  advice: string;
}

export interface GeunmyoStage {
  periodKey: 'year' | 'month' | 'day' | 'hour';
  stageName: string;
  stageHanja: string;
  ageRange: string;
  pillarText: string;
  tenGodSummary: string;
  interpretation: string;
}

export interface IlganProfile {
  stemKo: string;
  stemHanja: string;
  ohaeng: OhaengKey;
  symbolTitle: string;
  keyword: string;
  coreNature: string;
  strengths: string;
  caution: string;
}

export interface TodayFortune {
  dateLabel: string;
  todayPillarText: string;
  todayStemTenGod: TenGodName;
  todayBranchTenGod: TenGodName;
  harmonyScore: number;
  summaryTitle: string;
  summaryText: string;
  actionTip: string;
}

export interface AiMergedReport {
  isAiEnhanced: boolean;
  total_summary: string;
  today_luck_title: string;
  today_luck_detail: string;
  personality_deep: string;
  wealth_strategy: string;
  social_analysis: string;
  love_romance: string;
  health_analysis: string;
  balance_text: string;
  ohaeng_advice: string;
  daewoon_trend: string;
  gmhs: {
    year: string;
    month: string;
    day: string;
    hour: string;
  };
}

export interface SajuResult {
  input: SajuInput;
  birthContext: {
    age: number;
    lifeStageLabel: string;
    currentDaeunIndex: number;
  };
  resolvedSolar: {
    year: number;
    month: number;
    day: number;
    wasConvertedFromLunar: boolean;
  };
  pillars: {
    year: PillarInfo;
    month: PillarInfo;
    day: PillarInfo;
    hour: PillarInfo;
  };
  ohaengStats: OhaengStat[];
  tenGodCounts: Record<string, number>;
  dominantOhaeng: OhaengKey;
  lackingOhaeng: OhaengKey;
  balanceText: string;
  ohaengAdvice: string;
  daeunDirection: '순행' | '역행';
  daeunDirectionHanja: '順行' | '逆行';
  daeunStartAge: number;
  daewoonTrend: string;
  daeunCycles: DaeunCycle[];
  geunmyohwasil: GeunmyoStage[];
  ilganProfile: IlganProfile;
  totalSummary: string;
  personalityDeep: string;
  wealthFortune: string;
  socialAnalysis: string;
  loveFortune: string;
  healthAnalysis: string;
  todayFortune: TodayFortune;
  isAiEnhanced?: boolean;
}

export interface ArticlePost {
  id: string;
  title: string;
  hanjaSubtitle: string;
  category: '명리학 칼럼' | '운세 이야기' | '공지사항';
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  summary: string;
  content: string;
  featured?: boolean;
}

export interface ThemePalette {
  presetId: string;
  bgInk: string;
  surfaceInk: string;
  accentPrimary: string;
  accentSecondary: string;
  accentGold: string;
  grainIntensity: number;
  displayFont: 'Gowun Batang' | 'Noto Serif KR' | 'Noto Sans KR';
  bodyFont: 'Noto Sans KR' | 'Gowun Batang' | 'Noto Serif KR';
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
}

export interface SiteTexts {
  brandTitle: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubcopy: string;
  inputSectionTitle: string;
  columnsSectionTitle: string;
  columnsSectionDesc: string;
  footerNotice: string;
}

export interface SiteConfig {
  texts: SiteTexts;
  theme: ThemePalette;
  seo: SeoConfig;
}

export interface DailyVisitMetric {
  date: string;
  visits: number;
  calculations: number;
  shares: number;
}

export interface MemberAccount {
  id: string;
  ownerUid?: string;
  username?: string;
  passwordHash?: string;
  passwordSalt?: string;
  phoneNumber?: string;
  realName: string;
  nickname?: string;
  joinedAt: string;
  readingCount: number;
  lastLoginAt?: string;
  lastReadingAt?: string;
  isDemo?: boolean;
  contactBenefits?: ContactBenefitSelection;
  contactConsent?: ContactConsent;
}

export interface SignUpPayload {
  username: string;
  password: string;
  realName: string;
  sajuInput: SajuInput;
}

export interface SavedReadingRecord {
  id: string;
  ownerUid?: string;
  memberId: string;
  realName: string;
  nickname: string;
  displayName: string;
  input: SajuInput;
  birthSummary: string;
  ilganSummary: string;
  createdAt: string;
  isAutoDefault?: boolean;
}

export interface AnalyticsData {
  totalVisits: number;
  totalCalculations: number;
  totalColumnReads: number;
  totalShares: number;
  dailyMetrics: DailyVisitMetric[];
  ilganCounts: Record<string, number>;
  deviceCounts: {
    desktop: number;
    tablet: number;
    mobile: number;
  };
  recentReadings: Array<{
    id: string;
    memberId?: string;
    name: string;
    realName?: string;
    nickname?: string;
    birthSummary: string;
    ilgan: string;
    timestamp: string;
    phoneMasked?: string;
    contactStatusLabel?: string;
    benefitsSummary?: string;
    marketingAgreed?: boolean;
  }>;
}

export type FortuneCategoryKey =
  | 'lifetime'
  | 'wealth'
  | 'career'
  | 'love'
  | 'marriage'
  | 'health'
  | 'relationships';

export interface SaeunYearInfo {
  year: number;
  stemKo: string;
  stemHanja: string;
  branchKo: string;
  branchHanja: string;
  stemTenGod: TenGodName;
  branchTenGod: TenGodName;
  keyword: string;
  summary: string;
}

export interface MyeongriStructureSummary {
  strengthLabel: '극신강' | '신강' | '중화' | '신약' | '극신약';
  strengthScore: number;
  deukryeong: boolean;
  deukji: boolean;
  deukseCount: number;
  yongsin: OhaengKey;
  heesin: OhaengKey;
  gisin: OhaengKey;
  yongsinReason: string;
  relations: string[];
  hasChung: boolean;
  hasHap: boolean;
  tenGodGroups: {
    bigeop: number;
    siksang: number;
    jaeseong: number;
    gwanseong: number;
    inseong: number;
  };
  dominantGroup: 'bigeop' | 'siksang' | 'jaeseong' | 'gwanseong' | 'inseong';
  weakGroup: 'bigeop' | 'siksang' | 'jaeseong' | 'gwanseong' | 'inseong';
  upcomingSaeun: SaeunYearInfo[];
}

export interface DeepFortuneTermGuide {
  term: string;
  myeongriDef: string;
  plainMeaning: string;
  lifeManifestation: string;
}

export interface DeepFortuneSubSection {
  title: string;
  subtitle: string;
  body: string;
}

export interface DeepFortuneReport {
  category: FortuneCategoryKey;
  title: string;
  hanjaTitle: string;
  summaryLead: string;
  basisTags: string[];
  termGuides: DeepFortuneTermGuide[];
  structureSection: {
    title: string;
    paragraphs: string[];
  };
  detailedSubsections: DeepFortuneSubSection[];
  cautionPatterns: {
    title: string;
    items: Array<{ heading: string; detail: string }>;
  };
  actionStrategies: {
    title: string;
    items: Array<{ heading: string; detail: string }>;
  };
  isAiEnhanced?: boolean;
}

export type AppView =
  | 'auth'
  | 'input'
  | 'result'
  | 'fortunes'
  | 'my-readings'
  | 'columns'
  | 'admin';
