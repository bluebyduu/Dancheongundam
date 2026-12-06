import { BookOpen, Edit3, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboard } from '@/src/components/AdminDashboard';
import { AdminPasswordGate } from '@/src/components/AdminPasswordGate';
import { AuthGate } from '@/src/components/AuthGate';
import { ColumnsSection } from '@/src/components/ColumnsSection';
import { DancheongDivider } from '@/src/components/DancheongMotifs';
import { DeepFortunesView } from '@/src/components/DeepFortunesView';
import { EditSajuModal } from '@/src/components/EditSajuModal';
import { Footer } from '@/src/components/Footer';
import { Header } from '@/src/components/Header';
import { HeroAndInput } from '@/src/components/HeroAndInput';
import { LoadingOverlay } from '@/src/components/LoadingOverlay';
import { LoginModal } from '@/src/components/LoginModal';
import { ManseoryeokChart } from '@/src/components/ManseoryeokChart';
import { MyPageModal } from '@/src/components/MyPageModal';
import { MyReadingsView } from '@/src/components/MyReadingsView';
import { SajuAnalysisTabs } from '@/src/components/SajuAnalysisTabs';
import { DEFAULT_SAJU_INPUT, DEMO_MEMBER } from '@/src/utils/defaults';
import type {
  AnalyticsData,
  AppView,
  ArticlePost,
  ContactBenefitSelection,
  FortuneCategoryKey,
  MemberAccount,
  SajuInput,
  SajuResult,
  SavedReadingRecord,
  SignUpPayload,
  SiteConfig,
} from '@/src/types/saju';
import { submitSajuToFormspree } from '@/src/utils/formspree';
import { getDisplayName } from '@/src/utils/nameDisplay';
import { maskPhoneNumber, summarizeBenefits } from '@/src/utils/phone';
import { calculateSaju, fetchAndMergeAiReport } from '@/src/utils/sajuEngine';
import { buildSajuVisualAtmosphere } from '@/src/utils/sajuVisualTheme';
import {
  apiChangePassword,
  apiCheckUsernameAvailable,
  apiDeleteAdminMembers,
  apiFetchAdminMembers,
  apiFindUsernames,
  apiLogin,
  apiResetAdminMembers,
  apiResetPassword,
  apiSaveReading,
  apiSignUp,
  apiUpdateNickname,
  apiUpdatePreferences,
  apiVerifyPasswordReset,
} from '@/src/utils/serverApi';
import {
  applySeoToDocument,
  applyThemeToDocument,
  authenticateMemberByCredentials,
  changeMemberPassword,
  findUsernamesByNameAndPhone,
  formatKoreanDate,
  formatKoreanDateTime,
  getTodayLabel,
  isUsernameTaken,
  loadAnalytics,
  loadArticles,
  loadCurrentMemberId,
  loadMembers,
  loadSavedReadings,
  loadSiteConfig,
  registerMemberWithCredentials,
  registerOrLoginMember,
  resetAnalytics,
  resetArticles,
  resetMemberPasswordByRecovery,
  resetMembers,
  resetSiteConfig,
  saveAnalytics,
  saveArticles,
  saveCurrentMemberId,
  saveMembers,
  saveSavedReadings,
  saveSiteConfig,
  trackPageVisit,
  updateMemberNickname,
  updateMemberPreferences,
  verifyMemberForPasswordReset,
} from '@/src/utils/storage';

function parseSharedInputFromUrl(): { input: SajuInput; isShared: boolean } {
  if (typeof window === 'undefined') {
    return { input: DEFAULT_SAJU_INPUT, isShared: false };
  }
  const params = new URLSearchParams(window.location.search);
  const y = Number(params.get('y'));
  const m = Number(params.get('m'));
  const d = Number(params.get('d'));
  if (!y || !m || !d) {
    return { input: DEFAULT_SAJU_INPUT, isShared: false };
  }

  const h = Number(params.get('h'));
  const g = params.get('g') === 'female' ? 'female' : 'male';
  const c = params.get('c') === 'lunar' ? 'lunar' : 'solar';
  const ut = params.get('ut') === '1';
  const n = params.get('n') || '';
  const nick = params.get('nick') || '';

  return {
    isShared: true,
    input: {
      name: n,
      nickname: nick,
      gender: g,
      calendarType: c,
      isLeapMonth: false,
      year: Math.min(2100, Math.max(1900, y)),
      month: Math.min(12, Math.max(1, m)),
      day: Math.min(31, Math.max(1, d)),
      hour: Number.isNaN(h) ? 12 : Math.min(23, Math.max(0, h)),
      minute: 0,
      unknownTime: ut,
    },
  };
}

function buildBirthSummary(input: SajuInput): string {
  return `${input.calendarType === 'lunar' ? '음력' : '양력'} ${input.year}.${String(
    input.month
  ).padStart(2, '0')}.${String(input.day).padStart(2, '0')} · ${
    input.unknownTime ? '시주 미상' : `${String(input.hour).padStart(2, '0')}시`
  } · ${input.gender === 'male' ? '남' : '여'}`;
}

function bootstrapSessionState() {
  const urlState = parseSharedInputFromUrl();
  const loadedMembers = loadMembers();
  const loadedReadings = loadSavedReadings();
  const savedMemberId = loadCurrentMemberId();
  const matchedMember =
    savedMemberId && loadedMembers.some((m) => m.id === savedMemberId)
      ? loadedMembers.find((m) => m.id === savedMemberId) || null
      : null;

  if (urlState.isShared) {
    return {
      members: loadedMembers,
      currentMemberId: matchedMember ? matchedMember.id : null,
      savedReadings: loadedReadings,
      initialView: 'result' as AppView,
      hasResult: true,
      initialInput: urlState.input,
      initialResult: calculateSaju(urlState.input),
      isAutoDefault: false,
    };
  }

  if (matchedMember) {
    const memberRecords = loadedReadings.filter((r) => r.memberId === matchedMember.id);
    const latestRecord =
      memberRecords.find((r) => !r.isAutoDefault) || memberRecords[0];

    if (latestRecord) {
      const restoredInput: SajuInput = {
        ...latestRecord.input,
        name: matchedMember.realName,
        nickname:
          matchedMember.nickname !== undefined
            ? matchedMember.nickname
            : latestRecord.nickname || latestRecord.input.nickname || '',
        phoneNumber: latestRecord.input.phoneNumber || matchedMember.phoneNumber || '',
        contactBenefits: matchedMember.contactBenefits || latestRecord.input.contactBenefits,
        contactConsent: matchedMember.contactConsent || latestRecord.input.contactConsent,
      };
      return {
        members: loadedMembers,
        currentMemberId: matchedMember.id,
        savedReadings: loadedReadings,
        initialView: 'result' as AppView,
        hasResult: true,
        initialInput: restoredInput,
        initialResult: calculateSaju(restoredInput),
        isAutoDefault: Boolean(latestRecord.isAutoDefault),
      };
    }

    const autoInput: SajuInput = {
      ...DEFAULT_SAJU_INPUT,
      name: matchedMember.realName,
      nickname: matchedMember.nickname || '',
    };
    return {
      members: loadedMembers,
      currentMemberId: matchedMember.id,
      savedReadings: loadedReadings,
      initialView: 'result' as AppView,
      hasResult: true,
      initialInput: autoInput,
      initialResult: calculateSaju(autoInput),
      isAutoDefault: true,
    };
  }

  return {
    members: loadedMembers,
    currentMemberId: null,
    savedReadings: loadedReadings,
    initialView: 'auth' as AppView,
    hasResult: false,
    initialInput: DEFAULT_SAJU_INPUT,
    initialResult: calculateSaju(DEFAULT_SAJU_INPUT),
    isAutoDefault: false,
  };
}

export default function App() {
  const [initialBoot] = useState(() => bootstrapSessionState());
  const [members, setMembers] = useState<MemberAccount[]>(() => initialBoot.members);
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(
    () => initialBoot.currentMemberId
  );

  const currentMember = useMemo(() => {
    if (currentMemberId === DEMO_MEMBER.id) {
      return { ...DEMO_MEMBER, joinedAt: formatKoreanDate() };
    }
    return members.find((m) => m.id === currentMemberId) || null;
  }, [members, currentMemberId]);
  const isPreviewMode = Boolean(currentMember?.isDemo);

  const [activeView, setActiveView] = useState<AppView>(() => initialBoot.initialView);
  const [activeFortuneCategory, setActiveFortuneCategory] =
    useState<FortuneCategoryKey>('lifetime');
  const [hasResult, setHasResult] = useState<boolean>(() => initialBoot.hasResult);
  const [isCurrentAutoDefault, setIsCurrentAutoDefault] = useState<boolean>(
    () => initialBoot.isAutoDefault
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMyPageOpen, setIsMyPageOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [openSignUpSignal, setOpenSignUpSignal] = useState(0);
  const [resultVersion, setResultVersion] = useState(0);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => loadSiteConfig());
  const [articles, setArticles] = useState<ArticlePost[]>(() => loadArticles());
  const [analytics, setAnalytics] = useState<AnalyticsData>(() => loadAnalytics());
  const [savedReadings, setSavedReadings] = useState<SavedReadingRecord[]>(
    () => initialBoot.savedReadings
  );

  const [sajuInput, setSajuInput] = useState<SajuInput>(() => initialBoot.initialInput);
  const [sajuResult, setSajuResult] = useState<SajuResult>(() => initialBoot.initialResult);
  const sajuAtmosphere = useMemo(
    () => buildSajuVisualAtmosphere(sajuResult),
    [sajuResult]
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loadingName, setLoadingName] = useState('');
  const calcSeqRef = useRef(0);

  const memberReadings = useMemo(
    () =>
      currentMember
        ? savedReadings.filter((r) => r.memberId === currentMember.id)
        : [],
    [savedReadings, currentMember]
  );

  // Track initial session visit
  useEffect(() => {
    setAnalytics((prev) => trackPageVisit(prev));
  }, []);

  // Apply theme CSS variables whenever theme changes
  useEffect(() => {
    applyThemeToDocument(siteConfig.theme);
  }, [siteConfig.theme]);

  // Apply SEO tags whenever seo config changes
  useEffect(() => {
    applySeoToDocument(siteConfig.seo);
  }, [siteConfig.seo]);

  const handleNavigateView = (view: AppView, focusInput = false) => {
    if (view !== 'admin') {
      setIsAdminAuthenticated(false);
      setAdminToken(null);
    }

    if ((view === 'input' || view === 'my-readings' || view === 'fortunes') && !currentMember && !hasResult) {
      setActiveView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'input' && isPreviewMode) {
      setActiveView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveView(view);
    if (view === 'auth' && focusInput) {
      setOpenSignUpSignal((n) => n + 1);
      return;
    }
    if (view === 'input' && focusInput) {
      setTimeout(() => {
        const inputSection = document.getElementById('saju-input-section');
        if (inputSection) {
          inputSection.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setTimeout(() => {
          const nickEl = document.getElementById('saju-nickname') as HTMLInputElement | null;
          nickEl?.focus({ preventScroll: true });
        }, 280);
      }, 40);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFortuneCategory = (category: FortuneCategoryKey) => {
    setIsAdminAuthenticated(false);
    setAdminToken(null);
    if (!currentMember && !hasResult) {
      setActiveView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveFortuneCategory(category);
    setActiveView('fortunes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMemberResultImmediately = (
    member: MemberAccount,
    nextMembersList: MemberAccount[],
    readingsSource: SavedReadingRecord[] = savedReadings
  ) => {
    const memberRecords = readingsSource.filter((r) => r.memberId === member.id);
    const existingRecord =
      memberRecords.find((r) => !r.isAutoDefault) || memberRecords[0];

    if (existingRecord) {
      const restoredInput: SajuInput = {
        ...existingRecord.input,
        name: member.realName,
        nickname:
          member.nickname !== undefined
            ? member.nickname
            : existingRecord.nickname || existingRecord.input.nickname || '',
        phoneNumber: existingRecord.input.phoneNumber || member.phoneNumber || '',
        contactBenefits: member.contactBenefits || existingRecord.input.contactBenefits,
        contactConsent: member.contactConsent || existingRecord.input.contactConsent,
      };
      const restoredResult = calculateSaju(restoredInput);
      setMembers(nextMembersList);
      setCurrentMemberId(member.id);
      saveCurrentMemberId(member.isDemo ? null : member.id);
      setSajuInput(restoredInput);
      setSajuResult(restoredResult);
      setHasResult(true);
      setIsCurrentAutoDefault(Boolean(existingRecord.isAutoDefault));
      setResultVersion((v) => v + 1);
      setActiveView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Read-only preview mode (demo) or first-time fallback: compute in-memory without polluting regular saved records when isDemo
    const defaultInput: SajuInput = {
      ...DEFAULT_SAJU_INPUT,
      name: member.realName,
      nickname: member.nickname || '',
    };
    const baseResult = calculateSaju(defaultInput);

    if (!member.isDemo) {
      const nowFormatted = formatKoreanDateTime();
      const initialRecord: SavedReadingRecord = {
        id: `rec-${Date.now()}`,
        memberId: member.id,
        realName: member.realName,
        nickname: '',
        displayName: member.realName,
        input: defaultInput,
        birthSummary: buildBirthSummary(defaultInput),
        ilganSummary: `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja}) · ${baseResult.ilganProfile.symbolTitle}`,
        createdAt: nowFormatted,
        isAutoDefault: true,
      };

      const nextSaved = [initialRecord, ...savedReadings].slice(0, 40);
      setSavedReadings(nextSaved);
      saveSavedReadings(nextSaved);

      const updatedMembers = nextMembersList.map((m) =>
        m.id === member.id
          ? { ...m, readingCount: Math.max(1, m.readingCount + 1), lastReadingAt: nowFormatted }
          : m
      );
      setMembers(updatedMembers);
      saveMembers(updatedMembers);
    } else {
      setMembers(nextMembersList);
    }

    setCurrentMemberId(member.id);
    saveCurrentMemberId(member.isDemo ? null : member.id);
    setSajuInput(defaultInput);
    setSajuResult(baseResult);
    setHasResult(true);
    setIsCurrentAutoDefault(true);
    setResultVersion((v) => v + 1);
    setActiveView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Non-blocking enrichment in background if server Gemini API key is configured
    const seq = ++calcSeqRef.current;
    fetchAndMergeAiReport(baseResult).then((merged) => {
      if (seq === calcSeqRef.current && merged.isAiEnhanced) {
        setSajuResult(merged);
      }
    });
  };

  const handleCheckUsernameAvailable = async (username: string): Promise<boolean> => {
    const serverAvailable = await apiCheckUsernameAvailable(username);
    if (serverAvailable !== null) {
      return serverAvailable;
    }
    return !isUsernameTaken(members, username);
  };

  const handleSignUp = async (payload: SignUpPayload) => {
    const seq = ++calcSeqRef.current;

    const canonicalInput: SajuInput = {
      ...payload.sajuInput,
      name: payload.realName.trim(),
      nickname: (payload.sajuInput.nickname || '').trim(),
    };
    const displayName = getDisplayName(canonicalInput);
    const baseResult = calculateSaju(canonicalInput);
    const birthSummary = buildBirthSummary(canonicalInput);
    const ilganSummary = `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja}) · ${baseResult.ilganProfile.symbolTitle}`;
    const nowFormatted = formatKoreanDateTime();

    const serverRes = await apiSignUp(
      { ...payload, sajuInput: canonicalInput },
      birthSummary,
      ilganSummary
    );

    let member: MemberAccount;
    let nextMembers: MemberAccount[];
    let nextSaved: SavedReadingRecord[];

    if (serverRes.ok) {
      member = serverRes.data.member;
      setMemberToken(serverRes.data.token);
      nextMembers = [
        member,
        ...members.filter(
          (m) =>
            m.id !== member.id &&
            (m.username || '').toLowerCase() !== (member.username || '').toLowerCase()
        ),
      ];
      saveMembers(nextMembers);

      const serverReadings = serverRes.data.readings;
      const serverIds = new Set(serverReadings.map((r) => r.id));
      nextSaved = [...serverReadings, ...savedReadings.filter((r) => !serverIds.has(r.id))].slice(
        0,
        40
      );
      setSavedReadings(nextSaved);
      saveSavedReadings(nextSaved);
    } else if (serverRes.status === 400 || serverRes.status === 409) {
      throw new Error(serverRes.error || '입력 정보를 다시 확인해 주세요.');
    } else {
      const localResult = await registerMemberWithCredentials(members, {
        username: payload.username,
        password: payload.password,
        realName: canonicalInput.name,
        nickname: canonicalInput.nickname,
        phoneNumber: canonicalInput.phoneNumber || '',
        contactBenefits: canonicalInput.contactBenefits,
        contactConsent: canonicalInput.contactConsent,
      });
      member = localResult.member;
      nextMembers = localResult.nextMembers;
      saveMembers(nextMembers);

      const initialRecord: SavedReadingRecord = {
        id: `rec-${Date.now()}`,
        memberId: member.id,
        realName: member.realName,
        nickname: canonicalInput.nickname || '',
        displayName,
        input: canonicalInput,
        birthSummary,
        ilganSummary,
        createdAt: nowFormatted,
        isAutoDefault: false,
      };
      nextSaved = [initialRecord, ...savedReadings].slice(0, 40);
      setSavedReadings(nextSaved);
      saveSavedReadings(nextSaved);
    }

    setAnalytics((prev) => {
      const today = getTodayLabel();
      const daily = [...prev.dailyMetrics];
      const last = daily[daily.length - 1];
      if (last && last.date === today) {
        daily[daily.length - 1] = { ...last, calculations: last.calculations + 1 };
      } else {
        daily.push({ date: today, visits: 1, calculations: 1, shares: 0 });
        if (daily.length > 14) daily.shift();
      }
      const stemKo = baseResult.ilganProfile.stemKo;
      const hasPhone = Boolean((canonicalInput.phoneNumber || '').trim());
      const readingEntry = {
        id: `rd-${Date.now()}`,
        memberId: member.id,
        name: displayName,
        realName: member.realName,
        nickname: canonicalInput.nickname || '',
        birthSummary,
        ilgan: `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja})`,
        timestamp: '방금 전',
        ...(hasPhone
          ? {
              phoneMasked: maskPhoneNumber(canonicalInput.phoneNumber || ''),
              contactStatusLabel: '가입 접수 완료',
              benefitsSummary: summarizeBenefits(canonicalInput.contactBenefits).join(', '),
              marketingAgreed: Boolean(canonicalInput.contactConsent?.marketingOptionalAgreed),
            }
          : {}),
      };
      const nextAnalytics: AnalyticsData = {
        ...prev,
        totalCalculations: prev.totalCalculations + 1,
        dailyMetrics: daily,
        ilganCounts: {
          ...prev.ilganCounts,
          [stemKo]: (prev.ilganCounts[stemKo] || 0) + 1,
        },
        recentReadings: [readingEntry, ...prev.recentReadings].slice(0, 10),
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });

    setMembers(nextMembers);
    setCurrentMemberId(member.id);
    saveCurrentMemberId(member.id);
    setSajuInput(canonicalInput);
    setSajuResult(baseResult);
    setHasResult(true);
    setIsCurrentAutoDefault(false);
    setResultVersion((v) => v + 1);
    setActiveView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Non-blocking Formspree (never includes credentials) and optional AI enrichment
    void submitSajuToFormspree(canonicalInput, baseResult);
    fetchAndMergeAiReport(baseResult).then((merged) => {
      if (seq === calcSeqRef.current && merged.isAiEnhanced) {
        setSajuResult(merged);
      }
    });
  };

  const handleLoginByCredentials = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    const serverRes = await apiLogin(username, password);
    if (serverRes.ok) {
      const { member: serverMember, readings: serverReadings, token } = serverRes.data;
      setMemberToken(token);
      const updatedMembers = [
        serverMember,
        ...members.filter((m) => m.id !== serverMember.id),
      ];
      saveMembers(updatedMembers);

      const serverIds = new Set(serverReadings.map((r) => r.id));
      const nextSaved = [
        ...serverReadings,
        ...savedReadings.filter((r) => !serverIds.has(r.id)),
      ].slice(0, 40);
      setSavedReadings(nextSaved);
      saveSavedReadings(nextSaved);

      setIsLoginModalOpen(false);
      openMemberResultImmediately(serverMember, updatedMembers, nextSaved);
      return true;
    }

    if (serverRes.reason === 'invalid') {
      return false;
    }

    const authenticated = await authenticateMemberByCredentials(members, username, password);
    if (!authenticated) {
      return false;
    }
    const nowTime = formatKoreanDateTime();
    const updatedMember: MemberAccount = {
      ...authenticated,
      lastLoginAt: nowTime,
    };
    const updatedMembers = members.map((m) =>
      m.id === authenticated.id ? updatedMember : m
    );
    saveMembers(updatedMembers);
    setIsLoginModalOpen(false);
    openMemberResultImmediately(updatedMember, updatedMembers);
    return true;
  };

  const handleFindUsernames = async (
    realName: string,
    phoneNumber: string
  ): Promise<string[]> => {
    const localNames = findUsernamesByNameAndPhone(members, realName, phoneNumber);
    const serverNames = await apiFindUsernames(realName, phoneNumber);
    if (!serverNames) return localNames;
    return Array.from(new Set([...serverNames, ...localNames]));
  };

  const handleVerifyPasswordReset = async (
    username: string,
    realName: string,
    phoneNumber: string
  ): Promise<boolean> => {
    const serverVerified = await apiVerifyPasswordReset(username, realName, phoneNumber);
    if (serverVerified) return true;
    return verifyMemberForPasswordReset(members, username, realName, phoneNumber);
  };

  const handleResetPassword = async (params: {
    username: string;
    realName: string;
    phoneNumber: string;
    newPassword: string;
  }): Promise<boolean> => {
    const [serverOk, localRes] = await Promise.all([
      apiResetPassword(params),
      resetMemberPasswordByRecovery(members, params),
    ]);
    if (localRes.success) {
      setMembers(localRes.nextMembers);
    }
    return Boolean(serverOk || localRes.success);
  };

  const handleStartDemoAccount = () => {
    setIsLoginModalOpen(false);
    setMemberToken(null);
    const { member, nextMembers } = registerOrLoginMember(members, '', true);
    openMemberResultImmediately(member, nextMembers);
  };

  const handleSwitchAccount = () => {
    setIsEditModalOpen(false);
    setIsMyPageOpen(false);
    setIsAdminAuthenticated(false);
    setMemberToken(null);
    setAdminToken(null);
    setOpenSignUpSignal(0);
    setCurrentMemberId(null);
    saveCurrentMemberId(null);
    setHasResult(false);
    setIsCurrentAutoDefault(false);
    handleNavigateView('auth', false);
  };

  const handleExitPreviewToSignUp = () => {
    setIsEditModalOpen(false);
    setIsMyPageOpen(false);
    setIsAdminAuthenticated(false);
    setMemberToken(null);
    setAdminToken(null);
    setCurrentMemberId(null);
    saveCurrentMemberId(null);
    setHasResult(false);
    setIsCurrentAutoDefault(false);
    handleNavigateView('auth', true);
  };

  const handleOpenEditModal = () => {
    if (!currentMember) {
      handleNavigateView('auth', true);
      return;
    }
    if (currentMember.isDemo) {
      return;
    }
    setIsEditModalOpen(true);
  };

  const handleOpenMyPage = () => {
    if (!currentMember || currentMember.isDemo) {
      return;
    }
    setIsMyPageOpen(true);
  };

  const handleSaveDisplayNickname = (nextNickname: string) => {
    if (!currentMember || currentMember.isDemo) return;
    const cleanNickname = nextNickname.trim().slice(0, 12);
    const { updatedMember, nextMembers } = updateMemberNickname(
      members,
      currentMember.id,
      cleanNickname
    );
    if (!updatedMember) return;

    setMembers(nextMembers);
    if (memberToken) {
      void apiUpdateNickname(memberToken, cleanNickname);
    }

    const nextInput: SajuInput = {
      ...sajuInput,
      name: currentMember.realName,
      nickname: cleanNickname,
    };
    const nextDisplayName = getDisplayName(nextInput);
    setSajuInput(nextInput);
    if (hasResult) {
      setSajuResult(calculateSaju(nextInput));
      setResultVersion((v) => v + 1);
    }

    setSavedReadings((prev) => {
      const nextRecords = prev.map((r) =>
        r.memberId === currentMember.id
          ? {
              ...r,
              nickname: cleanNickname,
              displayName: cleanNickname || r.realName,
              input: {
                ...r.input,
                name: r.realName,
                nickname: cleanNickname,
              },
            }
          : r
      );
      saveSavedReadings(nextRecords);
      return nextRecords;
    });

    setAnalytics((prev) => {
      const nextRecent = prev.recentReadings.map((entry) =>
        entry.memberId === currentMember.id
          ? {
              ...entry,
              name: nextDisplayName,
              nickname: cleanNickname,
            }
          : entry
      );
      const nextAnalytics: AnalyticsData = {
        ...prev,
        recentReadings: nextRecent,
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });
  };

  const handleChangeMyPagePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    if (!currentMember || currentMember.isDemo) {
      return { success: false, reason: 'not-found' as const };
    }
    if (memberToken) {
      const serverRes = await apiChangePassword(memberToken, currentPassword, newPassword);
      if (serverRes) {
        if (!serverRes.success) {
          return serverRes;
        }
        const localSync = await changeMemberPassword(
          members,
          currentMember.id,
          currentPassword,
          newPassword
        );
        if (localSync.success) {
          setMembers(localSync.nextMembers);
        }
        return { success: true };
      }
    }
    const result = await changeMemberPassword(
      members,
      currentMember.id,
      currentPassword,
      newPassword
    );
    if (result.success) {
      setMembers(result.nextMembers);
    }
    return { success: result.success, reason: result.reason };
  };

  const handleSaveMyPagePreferences = (
    benefits: ContactBenefitSelection,
    marketingOptionalAgreed: boolean
  ) => {
    if (!currentMember || currentMember.isDemo) return;
    const { updatedMember, nextMembers } = updateMemberPreferences(
      members,
      currentMember.id,
      benefits,
      marketingOptionalAgreed
    );
    if (!updatedMember) return;

    setMembers(nextMembers);
    if (memberToken && updatedMember.contactConsent) {
      void apiUpdatePreferences(memberToken, benefits, updatedMember.contactConsent);
    }
    const nextConsent = updatedMember.contactConsent;
    setSajuInput((prev) => ({
      ...prev,
      contactBenefits: benefits,
      contactConsent: nextConsent,
    }));

    setSavedReadings((prev) => {
      const nextRecords = prev.map((r) =>
        r.memberId === currentMember.id
          ? {
              ...r,
              input: {
                ...r.input,
                contactBenefits: benefits,
                contactConsent: nextConsent,
              },
            }
          : r
      );
      saveSavedReadings(nextRecords);
      return nextRecords;
    });

    const summary = summarizeBenefits(benefits).join(', ');
    setAnalytics((prev) => {
      const nextRecent = prev.recentReadings.map((entry) =>
        entry.memberId === currentMember.id
          ? {
              ...entry,
              benefitsSummary: summary,
              marketingAgreed: marketingOptionalAgreed,
            }
          : entry
      );
      const nextAnalytics: AnalyticsData = {
        ...prev,
        recentReadings: nextRecent,
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });
  };

  const handleCalculateSaju = async (nextInput: SajuInput) => {
    if (currentMember?.isDemo) {
      return;
    }
    const seq = ++calcSeqRef.current;
    // Canonical realName ALWAYS comes from the joined account when logged in
    const canonicalRealName = (currentMember?.realName || nextInput.name).trim();
    const cleanNickname = (nextInput.nickname || '').trim();
    const canonicalInput: SajuInput = {
      ...nextInput,
      name: canonicalRealName,
      nickname: cleanNickname,
    };
    const displayName = getDisplayName(canonicalInput);

    setIsEditModalOpen(false);
    setSajuInput(canonicalInput);
    // Loading screen always shows user-facing displayName (nickname || realName)
    setLoadingName(displayName);
    setIsLoading(true);

    // Internal Saju calculation & AI report ALWAYS run against joined realName
    const baseResult = calculateSaju(canonicalInput);
    setSajuResult(baseResult);

    const birthSummary = buildBirthSummary(canonicalInput);
    const ilganSummary = `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja}) · ${baseResult.ilganProfile.symbolTitle}`;
    const nowFormatted = formatKoreanDateTime();

    // Record calculation analytics
    setAnalytics((prev) => {
      const today = getTodayLabel();
      const daily = [...prev.dailyMetrics];
      const last = daily[daily.length - 1];
      if (last && last.date === today) {
        daily[daily.length - 1] = { ...last, calculations: last.calculations + 1 };
      } else {
        daily.push({ date: today, visits: 1, calculations: 1, shares: 0 });
        if (daily.length > 14) daily.shift();
      }

      const stemKo = baseResult.ilganProfile.stemKo;
      const hasPhone = Boolean((canonicalInput.phoneNumber || '').trim());
      const readingEntry = {
        id: `rd-${Date.now()}`,
        memberId: currentMember?.id,
        name: displayName,
        realName: canonicalRealName,
        nickname: cleanNickname,
        birthSummary,
        ilgan: `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja})`,
        timestamp: '방금 전',
        ...(hasPhone
          ? {
              phoneMasked: maskPhoneNumber(canonicalInput.phoneNumber || ''),
              contactStatusLabel: '사주 접수 완료',
              benefitsSummary: summarizeBenefits(canonicalInput.contactBenefits).join(', '),
              marketingAgreed: Boolean(canonicalInput.contactConsent?.marketingOptionalAgreed),
            }
          : {}),
      };

      const nextAnalytics: AnalyticsData = {
        ...prev,
        totalCalculations: prev.totalCalculations + 1,
        dailyMetrics: daily,
        ilganCounts: {
          ...prev.ilganCounts,
          [stemKo]: (prev.ilganCounts[stemKo] || 0) + 1,
        },
        recentReadings: [readingEntry, ...prev.recentReadings].slice(0, 10),
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });

    // Save customized reading record & increment member readingCount under joined account
    if (currentMember) {
      const newRecord: SavedReadingRecord = {
        id: `rec-${Date.now()}`,
        memberId: currentMember.id,
        realName: canonicalRealName,
        nickname: cleanNickname,
        displayName,
        input: canonicalInput,
        birthSummary,
        ilganSummary,
        createdAt: nowFormatted,
        isAutoDefault: false,
      };
      const autoDefaultIds = savedReadings
        .filter((r) => r.memberId === currentMember.id && r.isAutoDefault)
        .map((r) => r.id);
      const nextReadingCount = currentMember.readingCount + 1;

      setSavedReadings((prev) => {
        // Remove initial auto-default placeholder once user saves their real birth profile
        const cleaned = prev.filter(
          (r) => !(r.memberId === currentMember.id && r.isAutoDefault)
        );
        const nextRecords = [newRecord, ...cleaned].slice(0, 40);
        saveSavedReadings(nextRecords);
        return nextRecords;
      });
      setMembers((prev) => {
        const nextMembers = prev.map((m) =>
          m.id === currentMember.id
            ? {
                ...m,
                nickname: cleanNickname,
                readingCount: nextReadingCount,
                lastReadingAt: nowFormatted,
              }
            : m
        );
        saveMembers(nextMembers);
        return nextMembers;
      });

      if (memberToken) {
        void apiSaveReading(memberToken, newRecord, autoDefaultIds);
      }
    }

    // Night-sky loading transition (~2.65s) while collecting input via Formspree & optional AI report
    const [mergedResult] = await Promise.all([
      fetchAndMergeAiReport(baseResult),
      submitSajuToFormspree(canonicalInput, baseResult),
      new Promise<void>((resolve) => setTimeout(resolve, 2650)),
    ]);

    if (seq !== calcSeqRef.current) return;

    // Transition cleanly to refreshed '내 심층 분석 결과' view
    setSajuResult(mergedResult);
    setHasResult(true);
    setIsCurrentAutoDefault(false);
    setResultVersion((v) => v + 1);
    setIsLoading(false);
    setActiveView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSavedRecord = (record: SavedReadingRecord) => {
    const canonicalInput: SajuInput = {
      ...record.input,
      name: record.realName,
      nickname: record.nickname,
    };
    const recomputed = calculateSaju(canonicalInput);
    setSajuInput(canonicalInput);
    setSajuResult(recomputed);
    setHasResult(true);
    setIsCurrentAutoDefault(Boolean(record.isAutoDefault));
    setResultVersion((v) => v + 1);
    setActiveView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordShare = () => {
    setAnalytics((prev) => {
      const today = getTodayLabel();
      const daily = [...prev.dailyMetrics];
      const last = daily[daily.length - 1];
      if (last && last.date === today) {
        daily[daily.length - 1] = { ...last, shares: last.shares + 1 };
      }
      const next: AnalyticsData = {
        ...prev,
        totalShares: prev.totalShares + 1,
        dailyMetrics: daily,
      };
      saveAnalytics(next);
      return next;
    });
  };

  const handleRecordArticleRead = () => {
    setAnalytics((prev) => {
      const next: AnalyticsData = {
        ...prev,
        totalColumnReads: prev.totalColumnReads + 1,
      };
      saveAnalytics(next);
      return next;
    });
  };

  const handleUpdateSiteConfig = (next: SiteConfig) => {
    setSiteConfig(next);
    saveSiteConfig(next);
  };

  const handleResetSiteConfig = () => {
    const restored = resetSiteConfig();
    setSiteConfig(restored);
  };

  const handleUpdateArticles = (next: ArticlePost[]) => {
    setArticles(next);
    saveArticles(next);
  };

  const handleResetArticles = () => {
    const restored = resetArticles();
    setArticles(restored);
  };

  const handleResetAnalytics = () => {
    const restored = resetAnalytics();
    setAnalytics(restored);
  };

  const handleResetMembers = () => {
    const restored = resetMembers();
    setMembers(restored);
    setSavedReadings([]);
    saveSavedReadings([]);
    if (adminToken) {
      void apiResetAdminMembers(adminToken);
    }
    setAnalytics((prev) => {
      const nextAnalytics: AnalyticsData = {
        ...prev,
        recentReadings: [],
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });
    if (currentMemberId && !restored.some((m) => m.id === currentMemberId)) {
      setCurrentMemberId(null);
      setMemberToken(null);
      saveCurrentMemberId(null);
      setHasResult(false);
      setActiveView('auth');
    }
  };

  const handleDeleteMembers = (memberIds: string[]) => {
    if (memberIds.length === 0) return;
    const idSet = new Set(memberIds);
    const membersToDelete = members.filter((m) => idSet.has(m.id));
    const removedRealNames = new Set(
      membersToDelete.map((m) => m.realName.trim())
    );
    const nextMembers = members.filter((m) => !idSet.has(m.id));
    const remainingRealNames = new Set(
      nextMembers.filter((m) => !m.isDemo).map((m) => m.realName.trim())
    );

    setMembers(nextMembers);
    saveMembers(nextMembers);

    setSavedReadings((prev) => {
      const nextReadings = prev.filter((r) => !idSet.has(r.memberId));
      saveSavedReadings(nextReadings);
      return nextReadings;
    });

    if (adminToken) {
      void apiDeleteAdminMembers(adminToken, memberIds);
    }

    setAnalytics((prev) => {
      const nextRecent = prev.recentReadings.filter((entry) => {
        if (entry.memberId && idSet.has(entry.memberId)) {
          return false;
        }
        const entryRealName = (entry.realName || entry.name || '').trim();
        if (
          !entry.memberId &&
          removedRealNames.has(entryRealName) &&
          !remainingRealNames.has(entryRealName)
        ) {
          return false;
        }
        return true;
      });
      const nextAnalytics: AnalyticsData = {
        ...prev,
        recentReadings: nextRecent,
      };
      saveAnalytics(nextAnalytics);
      return nextAnalytics;
    });

    if (currentMemberId && idSet.has(currentMemberId)) {
      setCurrentMemberId(null);
      setMemberToken(null);
      saveCurrentMemberId(null);
      setHasResult(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-ink)] text-[var(--text-hanji)] relative">
      {/* Dynamic Saju Element & Day Master Atmospheric Background (Result & Deep Fortunes) */}
      {(activeView === 'result' || activeView === 'fortunes') && (
        <div
          className="fixed inset-0 pointer-events-none z-[1] transition-all duration-700"
          style={{ backgroundImage: sajuAtmosphere.ambientBackgroundGradient }}
          aria-hidden="true"
        >
          <img
            src={sajuAtmosphere.artworkUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="hidden md:block absolute top-14 right-0 w-[420px] h-[420px] object-cover opacity-[0.055] [mask-image:radial-gradient(circle_at_75%_25%,black_0%,transparent_72%)]"
          />
        </div>
      )}

      {/* Hanji Paper Grain & Ink Vignette */}
      <div className="hanji-vignette" aria-hidden="true" />
      <div className="hanji-grain-overlay" aria-hidden="true" />

      {/* Loading Transition */}
      {isLoading && <LoadingOverlay name={loadingName} />}

      {/* '내 사주 명식 수정하기' Modal (미리보기 모드에서는 비활성화) */}
      {currentMember && !isPreviewMode && (
        <EditSajuModal
          isOpen={isEditModalOpen}
          currentMember={currentMember}
          currentInput={sajuInput}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleCalculateSaju}
        />
      )}

      {/* '마이페이지' Modal (정식 가입 회원 전용) */}
      {currentMember && !isPreviewMode && (
        <MyPageModal
          isOpen={isMyPageOpen}
          currentMember={currentMember}
          currentNickname={currentMember.nickname ?? sajuInput.nickname ?? ''}
          onClose={() => setIsMyPageOpen(false)}
          onSaveNickname={handleSaveDisplayNickname}
          onChangePassword={handleChangeMyPagePassword}
          onSavePreferences={handleSaveMyPagePreferences}
        />
      )}

      {/* 기존 회원 로그인 및 아이디·비밀번호 찾기 모달 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginByCredentials={handleLoginByCredentials}
        onFindUsernames={handleFindUsernames}
        onVerifyPasswordReset={handleVerifyPasswordReset}
        onResetPassword={handleResetPassword}
        onStartDemoAccount={handleStartDemoAccount}
        onGoToSignUp={() => handleNavigateView('auth', true)}
      />

      <Header
        brandTitle={siteConfig.texts.brandTitle}
        activeView={activeView}
        activeFortuneCategory={activeFortuneCategory}
        hasResult={hasResult}
        currentMember={currentMember}
        myReadingCount={memberReadings.length}
        onNavigateView={handleNavigateView}
        onSelectFortuneCategory={handleSelectFortuneCategory}
        onOpenEditModal={handleOpenEditModal}
        onOpenMyPage={handleOpenMyPage}
        onLogout={handleSwitchAccount}
        onExitPreviewToSignUp={handleExitPreviewToSignUp}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
      />

      <main className="flex-1 relative z-10">
        {/* Step 1: 비로그인 회원가입 · 로그인 화면 */}
        {activeView === 'auth' && (
          <AuthGate
            texts={siteConfig.texts}
            openSignUpSignal={openSignUpSignal}
            onSignUp={handleSignUp}
            onCheckUsernameAvailable={handleCheckUsernameAvailable}
            onStartDemoAccount={handleStartDemoAccount}
          />
        )}

        {/* Fallback Direct Input View if navigated directly (미리보기 모드 제외) */}
        {activeView === 'input' && currentMember && !isPreviewMode && (
          <HeroAndInput
            texts={siteConfig.texts}
            currentMember={currentMember}
            currentInput={sajuInput}
            myReadingCount={memberReadings.length}
            onCalculate={handleCalculateSaju}
            onSwitchAccount={handleSwitchAccount}
            onOpenMyReadings={() => handleNavigateView('my-readings')}
          />
        )}

        {/* Immediate Main View after Login: '내 심층 분석 결과' */}
        {activeView === 'result' && (
          <div className="pt-4 pb-8">
            {/* Initial Auto-Default Profile or Read-Only Preview Prompt Banner */}
            {currentMember && (
              <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-8 pt-2">
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <Sparkles className="w-4 h-4 text-[var(--accent-crimson)] shrink-0 mt-0.5 sm:mt-0" />
                    <p className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed">
                      {isPreviewMode ? (
                        <>
                          <strong className="text-[var(--accent-crimson)]">
                            결과 화면 미리보기
                          </strong>
                          로 샘플 명식(양력 1995.05.15 · 오시)을 열람 중입니다. 미리보기에서는 정보를 수정할 수 없으며, 회원가입 후 본인 명식을 입력하실 수 있습니다.
                        </>
                      ) : isCurrentAutoDefault ? (
                        <>
                          <strong className="text-[var(--accent-crimson)]">
                            {(currentMember.nickname || '').trim() || currentMember.realName}님
                          </strong>
                          을 위한 기본 명식(양력 1995.05.15 · 오시)으로 먼저 풀어드렸습니다. 아래 버튼에서 본인의 생년월일시와 닉네임을 입력해 보세요.
                        </>
                      ) : (currentMember.nickname || '').trim() &&
                        (currentMember.nickname || '').trim() !== currentMember.realName ? (
                        <>
                          표시 호칭{' '}
                          <strong className="text-[var(--accent-crimson)]">
                            {(currentMember.nickname || '').trim()}님
                          </strong>{' '}
                          · 가입 실명{' '}
                          <strong className="text-[var(--text-hanji)]">
                            {currentMember.realName}님
                          </strong>{' '}
                          기준으로 산출된 맞춤 명식입니다.
                        </>
                      ) : (
                        <>
                          가입 실명{' '}
                          <strong className="text-[var(--accent-crimson)]">
                            {currentMember.realName}님
                          </strong>{' '}
                          기준으로 산출된 맞춤 명식입니다.
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isPreviewMode ? (
                      <button
                        type="button"
                        onClick={handleExitPreviewToSignUp}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent-crimson)] text-xs font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>회원가입하고 내 사주 보기</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenEditModal}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent-crimson)] text-xs font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 shrink-0" />
                        <span>내 사주 명식 수정하기</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <ManseoryeokChart
              result={sajuResult}
              allowEdit={!isPreviewMode}
              onShareRecorded={handleRecordShare}
              onRetryInput={handleOpenEditModal}
            />

            <SajuAnalysisTabs
              key={resultVersion}
              result={sajuResult}
              isPreviewMode={isPreviewMode || !currentMember}
              onRequestSignUp={handleExitPreviewToSignUp}
              onRequestLogin={() => setIsLoginModalOpen(true)}
            />

            {/* Bottom Step Action Bar */}
            <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-8 mt-6">
              <DancheongDivider className="mb-6" />
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 overflow-hidden">
                <div className="text-center lg:text-left min-w-0">
                  <p className="font-display text-base font-bold text-[var(--text-hanji)]">
                    {isPreviewMode
                      ? '내 생년월일시와 이름으로 직접 사주를 확인해 보시겠습니까?'
                      : '생년월일시나 표시 닉네임을 바꾸어 다시 확인하시겠습니까?'}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    {isPreviewMode
                      ? '미리보기 화면에서는 정보 수정이 제한됩니다. 회원가입을 완료하시면 바로 맞춤 풀이를 보실 수 있습니다.'
                      : '수정된 생년월일시와 닉네임은 로딩 후 갱신된 분석 결과로 바로 저장됩니다.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 w-full lg:w-auto min-w-0">
                  <button
                    type="button"
                    onClick={() => handleSelectFortuneCategory('lifetime')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--accent-crimson)]/45 bg-[var(--surface-inset)] text-xs sm:text-sm font-semibold text-[var(--accent-crimson)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap max-w-full cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>다양한 운세 보기</span>
                  </button>
                  {currentMember && (
                    <button
                      type="button"
                      onClick={() => handleNavigateView('my-readings')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap max-w-full cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                      <span>내 풀이 기록 ({memberReadings.length})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavigateView('columns')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap max-w-full cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                    <span>명리 서재 읽기</span>
                  </button>
                  {isPreviewMode ? (
                    <button
                      type="button"
                      onClick={handleExitPreviewToSignUp}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap max-w-full cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>회원가입하고 내 사주 보기</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenEditModal}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap max-w-full cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span>내 사주 명식 수정하기</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Dedicated View: 다양한 운세 보기 (7대 분야 심층 풀이) */}
        {activeView === 'fortunes' && (
          <DeepFortunesView
            result={sajuResult}
            initialCategory={activeFortuneCategory}
            allowEdit={!isPreviewMode}
            onCategoryChange={setActiveFortuneCategory}
            onBackToResult={() => handleNavigateView('result')}
            onOpenEditModal={handleOpenEditModal}
          />
        )}

        {/* Member History View: 내 풀이 기록 */}
        {activeView === 'my-readings' && currentMember && (
          <MyReadingsView
            currentMember={currentMember}
            records={memberReadings}
            onOpenRecord={handleOpenSavedRecord}
            onNewReading={handleOpenEditModal}
          />
        )}

        {/* Auxiliary View: 명리 서재 */}
        {activeView === 'columns' && (
          <div className="pt-4 pb-8">
            <ColumnsSection
              title={siteConfig.texts.columnsSectionTitle}
              description={siteConfig.texts.columnsSectionDesc}
              articles={articles}
              onReadArticle={handleRecordArticleRead}
            />
            <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-8 mt-4 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  currentMember ? handleNavigateView('result') : handleNavigateView('auth', true)
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{currentMember ? '내 심층 분석 결과로 돌아가기' : '가입 화면으로 돌아가기'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Auxiliary View: 관리자 대시보드 (비밀번호 인증 필수) */}
        {activeView === 'admin' &&
          (!isAdminAuthenticated ? (
            <AdminPasswordGate
              onVerifySuccess={async (token) => {
                setAdminToken(token);
                setIsAdminAuthenticated(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const data = await apiFetchAdminMembers(token);
                if (data) {
                  setMembers(data.members);
                  saveMembers(data.members);
                  setSavedReadings(data.readings);
                  saveSavedReadings(data.readings);
                }
              }}
              onCancel={() => handleNavigateView(currentMember ? 'result' : 'auth')}
            />
          ) : (
            <div>
              <div className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-8 pt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminAuthenticated(false);
                    setAdminToken(null);
                    handleNavigateView(currentMember ? 'result' : 'auth');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                  <span>관리자 화면 잠금</span>
                </button>
              </div>
              <AdminDashboard
                siteConfig={siteConfig}
                articles={articles}
                analytics={analytics}
                members={members}
                adminToken={adminToken}
                onUpdateSiteConfig={handleUpdateSiteConfig}
                onResetSiteConfig={handleResetSiteConfig}
                onUpdateArticles={handleUpdateArticles}
                onResetArticles={handleResetArticles}
                onResetAnalytics={handleResetAnalytics}
                onResetMembers={handleResetMembers}
                onDeleteMembers={handleDeleteMembers}
              />
            </div>
          ))}
      </main>

      <Footer
        brandTitle={siteConfig.texts.brandTitle}
        noticeText={siteConfig.texts.footerNotice}
        hasResult={hasResult}
        currentMember={currentMember}
        onNavigateView={handleNavigateView}
        onOpenEditModal={handleOpenEditModal}
        onOpenMyPage={handleOpenMyPage}
        onLogout={handleSwitchAccount}
      />
    </div>
  );
}
