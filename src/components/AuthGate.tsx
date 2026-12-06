import {
  Calendar,
  Check,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ChangsalFrameCorners,
  DancheongSeal,
  MinhwaLineAccent,
} from '@/src/components/DancheongMotifs';
import { DEFAULT_SAJU_INPUT, HERO_ARTWORK_PATH } from '@/src/utils/defaults';
import type {
  CalendarType,
  Gender,
  SajuInput,
  SignUpPayload,
  SiteTexts,
} from '@/src/types/saju';
import { formatKoreanPhone, isValidOptionalPhone } from '@/src/utils/phone';
import { TWELVE_BRANCH_TIME_OPTIONS } from '@/src/utils/sajuEngine';
import { isValidUsernameFormat } from '@/src/utils/storage';

interface AuthGateProps {
  texts: SiteTexts;
  openSignUpSignal?: number;
  onSignUp: (payload: SignUpPayload) => Promise<void> | void;
  onCheckUsernameAvailable: (username: string) => Promise<boolean> | boolean;
  onStartDemoAccount: () => void;
}

interface PreviewFortuneItem {
  number: string;
  hanja: string;
  title: string;
  items: string;
  tone: 'blue' | 'pink';
}

const PREVIEW_FORTUNE_CARDS: PreviewFortuneItem[] = [
  {
    number: '①',
    hanja: '平生總運 · 原局',
    title: '평생 총운 & 원국 구조',
    items: '일간 기질 · 신강/신약 · 용신과 희신 · 10대~60대 시기별 흐름',
    tone: 'blue',
  },
  {
    number: '②',
    hanja: '金錢運 · 財星',
    title: '금전운 상세 풀이',
    items: '돈 버는 방식 · 축적력과 소비·지출 성향 · 손재 주의 시기 · 축재 전략',
    tone: 'pink',
  },
  {
    number: '③',
    hanja: '職業成功 · 官印',
    title: '직업·성공운 상세 풀이',
    items: '타고난 적성 · 조직형/창업형 구분 · 이직과 독립 타이밍 · 커리어 도약기',
    tone: 'blue',
  },
  {
    number: '④',
    hanja: '戀愛運 · 桃花',
    title: '연애운 상세 풀이',
    items: '사랑 시작 방식 · 끌리는 상대 유형 · 연애 반복 패턴 · 잘 맞는 인연 성향',
    tone: 'pink',
  },
  {
    number: '⑤',
    hanja: '婚姻運 · 配偶者',
    title: '결혼·배우자운 상세 풀이',
    items: '결혼 적령기와 성사 시기 · 배우자 분위기와 성향 · 결혼 후 생활 변화',
    tone: 'blue',
  },
  {
    number: '⑥',
    hanja: '健康運 · 五行養生',
    title: '건강·체질운 상세 풀이',
    items: '타고난 체질 약점 · 스트레스 반응 패턴 · 취약 시기 및 생활 관리법',
    tone: 'pink',
  },
  {
    number: '⑦',
    hanja: '關係 · 大運歲運',
    title: '인간관계·가족 & 대운·세운',
    items: '부모·가족 인연 · 귀인운 · 10년 대운 키워드 · 주요 연도별 세운 전환점',
    tone: 'blue',
  },
];

function toDateString(y: number, m: number, d: number): string {
  const yy = String(Math.min(2100, Math.max(1900, y))).padStart(4, '0');
  const mm = String(Math.min(12, Math.max(1, m))).padStart(2, '0');
  const dd = String(Math.min(31, Math.max(1, d))).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function toTimeString(h: number, min: number): string {
  return `${String(Math.min(23, Math.max(0, h))).padStart(2, '0')}:${String(
    Math.min(59, Math.max(0, min))
  ).padStart(2, '0')}`;
}

export function AuthGate({
  texts,
  openSignUpSignal = 0,
  onSignUp,
  onCheckUsernameAvailable,
  onStartDemoAccount,
}: AuthGateProps) {
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<{
    checkedFor: string;
    available: boolean;
    message: string;
  } | null>(null);
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const [realName, setRealName] = useState('');
  const [nickname, setNickname] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [gender, setGender] = useState<Gender>(DEFAULT_SAJU_INPUT.gender);
  const [calendarType, setCalendarType] = useState<CalendarType>(DEFAULT_SAJU_INPUT.calendarType);
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [birthDate, setBirthDate] = useState(
    toDateString(DEFAULT_SAJU_INPUT.year, DEFAULT_SAJU_INPUT.month, DEFAULT_SAJU_INPUT.day)
  );
  const [birthTime, setBirthTime] = useState(
    toTimeString(DEFAULT_SAJU_INPUT.hour, DEFAULT_SAJU_INPUT.minute)
  );
  const [unknownTime, setUnknownTime] = useState(false);

  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isMarqueeTouchPaused, setIsMarqueeTouchPaused] = useState(false);
  const [showSignUpForm, setShowSignUpForm] = useState(false);

  const parsedHour = Number(birthTime.split(':')[0] || 12);
  const parsedMinute = Number(birthTime.split(':')[1] || 0);
  const selectedBranchIdx = Math.floor((parsedHour + 1) / 2) % 12;

  const handleFocusAuthInput = () => {
    setShowSignUpForm(true);
    setTimeout(() => {
      const gate = document.getElementById('auth-gate-section');
      gate?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const inputEl = document.getElementById('auth-username') as HTMLInputElement | null;
        inputEl?.focus({ preventScroll: true });
      }, 260);
    }, 50);
  };

  useEffect(() => {
    if (openSignUpSignal > 0) {
      handleFocusAuthInput();
    }
  }, [openSignUpSignal]);

  const handleCheckUsername = async () => {
    const normalized = username.trim().toLowerCase();
    if (!normalized || !isValidUsernameFormat(normalized)) {
      setUsernameStatus({
        checkedFor: normalized,
        available: false,
        message: '아이디는 영문 소문자, 숫자, 밑줄(_) 조합 4~16자로 입력해 주세요.',
      });
      document.getElementById('auth-username')?.focus();
      return;
    }
    const available = await onCheckUsernameAvailable(normalized);
    setUsername(normalized);
    setUsernameStatus({
      checkedFor: normalized,
      available,
      message: available
        ? '사용 가능한 아이디입니다.'
        : '이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.',
    });
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    const cleanRealName = realName.trim();
    const cleanNickname = nickname.trim().slice(0, 12);
    const cleanPhone = phoneNumber.trim();

    if (!cleanUsername || !isValidUsernameFormat(cleanUsername)) {
      setErrorMsg('아이디(필수)는 영문 소문자·숫자·밑줄(_) 조합 4~16자로 입력해 주세요.');
      document.getElementById('auth-username')?.focus();
      return;
    }
    if (!password || password.length < 4) {
      setErrorMsg('비밀번호(필수)를 4자 이상 입력해 주세요.');
      document.getElementById('auth-password')?.focus();
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMsg('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      document.getElementById('auth-password-confirm')?.focus();
      return;
    }
    if (!cleanRealName) {
      setErrorMsg('사주 계산 기준이 되는 이름(실명, 필수)을 입력해 주세요.');
      document.getElementById('auth-real-name')?.focus();
      return;
    }
    if (cleanRealName.length > 5) {
      setErrorMsg('성함은 최대 5글자까지 입력할 수 있습니다.');
      document.getElementById('auth-real-name')?.focus();
      return;
    }
    if (!cleanPhone) {
      setErrorMsg('전화번호(필수)를 입력해 주세요.');
      document.getElementById('auth-phone')?.focus();
      return;
    }
    if (!isValidOptionalPhone(cleanPhone)) {
      setErrorMsg('올바른 전화번호 형식(예: 010-1234-5678)을 확인해 주세요.');
      document.getElementById('auth-phone')?.focus();
      return;
    }
    if (!birthDate) {
      setErrorMsg('생년월일(필수)을 선택해 주세요.');
      document.getElementById('auth-birth-date')?.focus();
      return;
    }
    if (!unknownTime && !birthTime) {
      setErrorMsg("태어난 시(필수)를 입력하거나 '태어난 시 모름'을 선택해 주세요.");
      document.getElementById('auth-birth-time')?.focus();
      return;
    }

    const [yStr, mStr, dStr] = birthDate.split('-');
    const safeYear = Math.min(2100, Math.max(1900, Number(yStr) || 1995));
    const safeMonth = Math.min(12, Math.max(1, Number(mStr) || 5));
    const safeDay = Math.min(31, Math.max(1, Number(dStr) || 15));
    const safeHour = unknownTime ? 12 : Math.min(23, Math.max(0, parsedHour || 0));
    const safeMinute = unknownTime ? 0 : Math.min(59, Math.max(0, parsedMinute || 0));

    const sajuInput: SajuInput = {
      name: cleanRealName,
      nickname: cleanNickname,
      gender,
      calendarType,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : false,
      year: safeYear,
      month: safeMonth,
      day: safeDay,
      hour: safeHour,
      minute: safeMinute,
      unknownTime,
      phoneNumber: cleanPhone,
      contactBenefits: {
        dailyFortuneReminder: false,
        loveAndColumnAlert: false,
      },
      contactConsent: {
        privacyRequiredAgreed: true,
        marketingOptionalAgreed: false,
      },
    };

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const available = await onCheckUsernameAvailable(cleanUsername);
      if (!available) {
        setErrorMsg('이미 등록된 아이디입니다. 다른 아이디로 중복 확인 후 진행해 주세요.');
        setUsernameStatus({
          checkedFor: cleanUsername,
          available: false,
          message: '이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.',
        });
        document.getElementById('auth-username')?.focus();
        return;
      }

      await onSignUp({
        username: cleanUsername,
        password,
        realName: cleanRealName,
        sajuInput,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : '회원가입 처리 중 오류가 발생했습니다. 입력 내용을 다시 확인해 주세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="top" className="mx-auto max-w-[1200px] px-4 sm:px-5 pt-6 pb-8 md:px-8 md:pt-12">
      {/* Editorial Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-6 md:p-10 relative">
          <ChangsalFrameCorners />
          <div className="space-y-5 relative z-10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium tracking-wider text-[var(--accent-crimson)]">
                {texts.heroKicker}
              </span>
              <MinhwaLineAccent className="hidden sm:block w-36 h-9 opacity-80 shrink-0" />
            </div>

            <div className="flex items-start gap-4">
              <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-bold leading-[1.32] text-[var(--text-hanji)] [text-wrap:balance]">
                {texts.heroHeadline}
              </h1>
              <DancheongSeal text="丹靑運談" size={46} className="hidden sm:inline-flex mt-1" />
            </div>

            <p className="text-sm md:text-base leading-relaxed text-[var(--text-muted)] max-w-2xl">
              {texts.heroSubcopy}
            </p>
          </div>

          {/* 3-Column Operational Metric Strip */}
          <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-3 sm:gap-4 relative z-10">
            <div>
              <p className="text-[11px] sm:text-xs text-[var(--text-muted)]">정통 계산 체계</p>
              <p className="font-display text-xs sm:text-base font-bold text-[var(--text-hanji)] mt-1">
                사주팔자 · 四柱八字
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs text-[var(--text-muted)]">오행 및 십성 분석</p>
              <p className="font-display text-xs sm:text-base font-bold text-[var(--text-hanji)] mt-1">
                목화토금수 · 十星
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs text-[var(--text-muted)]">생애 주기 대운</p>
              <p className="font-display text-xs sm:text-base font-bold text-[var(--text-hanji)] mt-1">
                80년 대운 · 根苗花實
              </p>
            </div>
          </div>
        </div>

        {/* Hero Artwork Card */}
        <div className="lg:col-span-5 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] overflow-hidden relative min-h-[240px] lg:min-h-0 flex flex-col">
          <div className="relative flex-1 min-h-[240px]">
            {!imageError ? (
              <img
                src={HERO_ARTWORK_PATH}
                alt="조선 민화 청자빛 산수와 노을빛 꽃, 소나무 위 까치와 돌다리가 그려진 단청운담 대표 화폭"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0 duotone-artwork"
              />
            ) : (
              <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center bg-gradient-to-br from-[#e7eff7] via-[#f6f4ef] to-[#fae9ee] p-6 text-center">
                <DancheongSeal text="丹靑運談" size={56} />
                <p className="font-display text-sm text-[var(--text-hanji)] mt-3">
                  단청운담 · 丹靑運談
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1B2230]/82 via-[#1B2230]/42 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#F2B5C4]">단청운담 대표 화폭 · 民畫山水</p>
                <p className="font-display text-sm text-[#F6F4EF] mt-0.5">
                  맑은 청자 하늘과 노을빛 구름 아래 흐르는 운의 결
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Fortune Infinite Marquee Preview Section (Directly Above Sign-Up Card) */}
      <div
        aria-label="7가지 상세 운세 미리보기"
        className="mt-8 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card py-5 sm:py-6 overflow-hidden"
      >
        <div className="px-5 sm:px-7 pb-4 border-b border-[var(--border-subtle)] flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-[var(--accent-crimson)]">
              단청운담에서 펼쳐보는 7가지 명리 심층 풀이
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)] leading-snug [text-wrap:balance]">
              이름만으로 간편하게 회원가입하시면, 아래 7가지 상세한 운세 풀이를 모두 무료로 확인하실 수 있습니다.
            </h2>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] shrink-0">
            카드를 누르거나 아래 버튼을 누르면 회원가입 입력란이 열립니다
          </p>
        </div>

        <div
          className="dancheong-marquee-viewport mt-4 py-1"
          onTouchStart={() => setIsMarqueeTouchPaused(true)}
          onTouchEnd={() => setIsMarqueeTouchPaused(false)}
          onTouchCancel={() => setIsMarqueeTouchPaused(false)}
        >
          <div
            className={`dancheong-marquee-track ${
              isMarqueeTouchPaused ? 'is-paused' : ''
            }`}
          >
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex items-stretch gap-3.5 sm:gap-4 pr-3.5 sm:pr-4 shrink-0"
              >
                {PREVIEW_FORTUNE_CARDS.map((card) => {
                  const isBlue = card.tone === 'blue';
                  return (
                    <button
                      key={`${dupIndex}-${card.number}`}
                      type="button"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      onClick={handleFocusAuthInput}
                      className={`group w-[268px] min-w-[268px] sm:w-[308px] sm:min-w-[308px] shrink-0 text-left rounded-md border bg-[var(--surface-ink)] minhwa-paper-card p-4 sm:p-5 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer ${
                        isBlue
                          ? 'border-[#4B89C7]/35 hover:border-[#4B89C7]/70'
                          : 'border-[#E695AB]/55 hover:border-[#E695AB]/90'
                      }`}
                    >
                      <div className="space-y-2">
                        <span
                          className={`block text-[11px] font-medium tracking-wider ${
                            isBlue
                              ? 'text-[var(--ohaeng-water-text)]'
                              : 'text-[var(--ohaeng-fire-text)]'
                          }`}
                        >
                          {card.hanja}
                        </span>

                        <h3 className="font-display text-sm sm:text-[15px] font-bold text-[var(--text-hanji)] leading-snug">
                          {card.number} {card.title}
                        </h3>

                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {card.items}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-end">
                        <span
                          className={`inline-flex items-center rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            isBlue
                              ? 'border-[#4B89C7]/35 bg-[#6BA4D9]/12 text-[var(--ohaeng-water-text)] group-hover:bg-[#6BA4D9]/22'
                              : 'border-[#E695AB]/45 bg-[#F2B5C4]/16 text-[var(--ohaeng-fire-text)] group-hover:bg-[#F2B5C4]/26'
                          }`}
                        >
                          무료로 전체 풀이 열기 ↓
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons Directly Below 7-Fortune Marquee */}
        <div className="px-5 sm:px-7 pt-5 mt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleFocusAuthInput}
            aria-expanded={showSignUpForm}
            className="sm:min-w-[240px] h-12 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-6 text-sm sm:text-base font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>회원가입하고 내 사주 보기</span>
          </button>

          <button
            type="button"
            onClick={onStartDemoAccount}
            className="sm:min-w-[200px] h-12 inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] px-5 text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
            <span>결과 화면 미리보기</span>
          </button>
        </div>
      </div>

      {/* Step 1: Full Account Sign-Up + Birth Chart Form (Revealed on CTA Click) */}
      {showSignUpForm && (
        <div
          id="auth-gate-section"
          className="mt-6 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-7 md:p-9 relative"
        >
        <div className="max-w-4xl mx-auto">
          <div className="pb-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[var(--accent-crimson)]">
                첫걸음 · 會員登錄 및 命式입력
              </p>
              <h2 className="font-display text-xl md:text-2xl font-bold text-[var(--text-hanji)] mt-1">
                단청운담 회원가입 및 내 사주 명식 세우기
              </h2>
              <p className="text-xs md:text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
                아이디·비밀번호·성함·전화번호와 생년월일시를 입력해 가입하시면, 내 맞춤 만세력과 7가지 심층 운세를 바로 확인하실 수 있습니다.
              </p>
            </div>
            <DancheongSeal text="姓名" size={42} className="hidden sm:inline-flex shrink-0" />
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-6" noValidate>
            {/* Section A: Account & Contact Info (Required) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)]">
                  1. 계정 및 연락처 정보 <span className="text-[var(--ohaeng-fire-text)]">(필수)</span>
                </h3>
                <span className="text-[11px] text-[var(--text-muted)]">
                  상단 &lsquo;로그인&rsquo;에서 아이디·비밀번호로 재접속 가능
                </span>
              </div>

              <p className="text-[11px] sm:text-xs text-[var(--text-muted)] leading-relaxed">
                [필수] 개인정보 수집 및 이용 동의: 입력하신 정보는 계정 관리 및 사주 풀이 제공 목적 외에는 사용되지 않으며, 회원가입 시 이에 동의한 것으로 간주됩니다.{' '}
                <button
                  type="button"
                  onClick={() => setPrivacyModalOpen(true)}
                  className="font-medium text-[var(--text-hanji)]/80 hover:text-[var(--accent-crimson)] underline underline-offset-4 cursor-pointer"
                >
                  상세 내용 보기
                </button>
              </p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Username (Required + Duplicate Check) */}
                <div className="md:col-span-6">
                  <label
                    htmlFor="auth-username"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    아이디 <span className="text-[var(--ohaeng-fire-text)]">*</span>{' '}
                    <span className="font-normal text-[var(--text-muted)]">(영문 소문자·숫자 4~16자)</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 min-w-0">
                      <UserCheck className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-username"
                        type="text"
                        autoComplete="username"
                        required
                        value={username}
                        onChange={(e) => {
                          const nextVal = e.target.value.replace(/\s+/g, '').slice(0, 16);
                          setUsername(nextVal);
                          if (usernameStatus && usernameStatus.checkedFor !== nextVal.toLowerCase()) {
                            setUsernameStatus(null);
                          }
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="예: dancheong95"
                        maxLength={16}
                        className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleCheckUsername}
                      className="h-11 px-3.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      중복 확인
                    </button>
                  </div>
                  {usernameStatus && (
                    <p
                      className={`mt-1.5 text-[11px] font-medium flex items-center gap-1 ${
                        usernameStatus.available
                          ? 'text-[var(--ohaeng-wood-text)]'
                          : 'text-[var(--ohaeng-fire-text)]'
                      }`}
                    >
                      {usernameStatus.available && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{usernameStatus.message}</span>
                    </p>
                  )}
                </div>

                {/* Real Name (Required, max 5 chars) */}
                <div className="md:col-span-6">
                  <label
                    htmlFor="auth-real-name"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    이름 (실명) <span className="text-[var(--ohaeng-fire-text)]">*</span>{' '}
                    <span className="font-normal text-[var(--text-muted)]">(최대 5글자 · 사주 계산 기준)</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-real-name"
                      type="text"
                      required
                      value={realName}
                      onChange={(e) => {
                        const isComposing = (e.nativeEvent as InputEvent).isComposing;
                        const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 5);
                        setRealName(nextVal);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      onCompositionEnd={(e) => {
                        const clipped = e.currentTarget.value.slice(0, 5);
                        if (clipped !== realName) {
                          setRealName(clipped);
                        }
                      }}
                      placeholder="홍길동"
                      maxLength={5}
                      className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--text-muted)] leading-snug">
                    ※ 닉네임이 아닌 본인의 성함을 적어 주세요.
                  </p>
                </div>

                {/* Password (Required) */}
                <div className="md:col-span-4">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    비밀번호 <span className="text-[var(--ohaeng-fire-text)]">*</span>{' '}
                    <span className="font-normal text-[var(--text-muted)]">(4자 이상)</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="비밀번호 입력"
                      className="w-full h-11 pl-9 pr-10 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Password Confirm (Required) */}
                <div className="md:col-span-4">
                  <label
                    htmlFor="auth-password-confirm"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    비밀번호 확인 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password-confirm"
                      type={showPasswordConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={passwordConfirm}
                      onChange={(e) => {
                        setPasswordConfirm(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="비밀번호 다시 입력"
                      className={`w-full h-11 pl-9 pr-10 rounded-md border bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                        passwordConfirm.length > 0 && password !== passwordConfirm
                          ? 'border-[var(--ohaeng-fire-text)]'
                          : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordConfirm((v) => !v)}
                      aria-label={showPasswordConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                    >
                      {showPasswordConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordConfirm.length > 0 && password !== passwordConfirm && (
                    <p
                      role="status"
                      className="mt-1.5 text-[11px] font-medium text-[var(--ohaeng-fire-text)]"
                    >
                      일치하지 않습니다
                    </p>
                  )}
                  {passwordConfirm.length > 0 && password.length > 0 && password === passwordConfirm && (
                    <p className="mt-1.5 text-[11px] font-medium text-[var(--ohaeng-wood-text)] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>비밀번호가 일치합니다</span>
                    </p>
                  )}
                </div>

                {/* Phone Number (Required, auto hyphen) */}
                <div className="md:col-span-4">
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <label
                      htmlFor="auth-phone"
                      className="text-xs font-semibold text-[var(--text-hanji)]"
                    >
                      전화번호 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                    </label>
                    {phoneNumber.trim().length > 0 && (
                      <span className="text-[11px] font-medium text-[var(--accent-crimson)]">
                        자동 하이픈 적용
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(formatKoreanPhone(e.target.value));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="010-1234-5678"
                      maxLength={13}
                      className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section B: Saju Birth Info (Required except nickname & unknownTime) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)]">
                  2. 사주 명식 정보{' '}
                  <span className="text-[var(--ohaeng-fire-text)]">(필수</span>
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}· &lsquo;태어난 시 모름&rsquo; 선택 시 시간은 예외)
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Nickname (Optional display name) */}
                <div className="md:col-span-3">
                  <label
                    htmlFor="auth-nickname"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
                  >
                    닉네임 <span className="text-[var(--accent-crimson)]">(표시용 · 선택)</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-nickname"
                      type="text"
                      value={nickname}
                      onChange={(e) => {
                        const isComposing = (e.nativeEvent as InputEvent).isComposing;
                        const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 12);
                        setNickname(nextVal);
                      }}
                      onCompositionEnd={(e) => {
                        const clipped = e.currentTarget.value.slice(0, 12);
                        if (clipped !== nickname) {
                          setNickname(clipped);
                        }
                      }}
                      placeholder="미입력 시 가입 이름 사용"
                      maxLength={12}
                      className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Gender */}
                <div className="md:col-span-3">
                  <span className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5">
                    성별 · 乾坤 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="성별 선택"
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11"
                  >
                    {(['male', 'female'] as Gender[]).map((g) => {
                      const checked = gender === g;
                      return (
                        <label
                          key={g}
                          className={`flex items-center justify-center rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer select-none ${
                            checked
                              ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="signup-gender"
                            value={g}
                            checked={checked}
                            onChange={() => setGender(g)}
                            className="sr-only"
                          />
                          <span>{g === 'male' ? '남성 (乾)' : '여성 (坤)'}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Calendar Type */}
                <div className="md:col-span-3">
                  <span className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5">
                    달력 구분 · 陽陰 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11">
                    {(['solar', 'lunar'] as CalendarType[]).map((cal) => (
                      <button
                        key={cal}
                        type="button"
                        onClick={() => {
                          setCalendarType(cal);
                          if (cal === 'solar') setIsLeapMonth(false);
                        }}
                        className={`rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          calendarType === cal
                            ? 'bg-[var(--accent-jade)] text-[var(--accent-on-secondary)] font-semibold'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                        }`}
                      >
                        {cal === 'solar' ? '양력 (陽曆)' : '음력 (陰曆)'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Leap Month Option */}
                <div className="md:col-span-3 flex items-end">
                  {calendarType === 'lunar' ? (
                    <label className="flex items-center gap-2.5 h-11 px-3.5 w-full rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] cursor-pointer text-xs text-[var(--text-hanji)]">
                      <input
                        type="checkbox"
                        checked={isLeapMonth}
                        onChange={(e) => setIsLeapMonth(e.target.checked)}
                        className="accent-[var(--accent-crimson)] w-4 h-4"
                      />
                      <span>윤달(閏月) 출생 여부</span>
                    </label>
                  ) : (
                    <div className="h-11 px-3.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-inset)]/60 flex items-center text-xs text-[var(--text-muted)]">
                      <Calendar className="w-3.5 h-3.5 mr-2 opacity-75 shrink-0" />
                      <span>24절기 정통 만세력</span>
                    </div>
                  )}
                </div>

                {/* Birth Date */}
                <div className="md:col-span-5">
                  <label
                    htmlFor="auth-birth-date"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    생년월일 ({calendarType === 'lunar' ? '음력 기준 날짜' : '양력 기준 날짜'}){' '}
                    <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>
                  <input
                    id="auth-birth-date"
                    type="date"
                    required
                    min="1900-01-01"
                    max="2100-12-31"
                    value={birthDate}
                    onChange={(e) => {
                      setBirthDate(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="w-full h-11 px-3.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
                  />
                </div>

                {/* Birth Time + 12-Branch + Unknown Toggle */}
                <div className="md:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="auth-birth-time"
                      className="text-xs font-semibold text-[var(--text-hanji)]"
                    >
                      태어난 시 · 時柱 (시:분 및 12지신 선택){' '}
                      {!unknownTime && <span className="text-[var(--ohaeng-fire-text)]">*</span>}
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={unknownTime}
                        onChange={(e) => setUnknownTime(e.target.checked)}
                        className="accent-[var(--accent-crimson)] w-3.5 h-3.5"
                      />
                      <span>태어난 시 모름</span>
                    </label>
                  </div>

                  {unknownTime ? (
                    <div className="h-11 px-3.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-inset)]/60 flex items-center text-xs text-[var(--text-muted)]">
                      <Clock className="w-3.5 h-3.5 mr-2 opacity-75 shrink-0" />
                      <span>시주(時柱) 미상으로 삼주(년·월·일주) 중심 풀이 진행</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          id="auth-birth-time"
                          aria-label="태어난 시 (24시간)"
                          value={parsedHour}
                          onChange={(e) =>
                            setBirthTime(toTimeString(Number(e.target.value), parsedMinute))
                          }
                          className="w-full h-11 px-2.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
                        >
                          {Array.from({ length: 24 }, (_, h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}시
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="태어난 분"
                          value={parsedMinute}
                          onChange={(e) =>
                            setBirthTime(toTimeString(parsedHour, Number(e.target.value)))
                          }
                          className="w-full h-11 px-2.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
                        >
                          {Array.from({ length: 60 }, (_, m) => (
                            <option key={m} value={m}>
                              {String(m).padStart(2, '0')}분
                            </option>
                          ))}
                        </select>
                      </div>
                      <select
                        aria-label="12지신 시간대 빠른 선택"
                        value={selectedBranchIdx}
                        onChange={(e) => {
                          const opt = TWELVE_BRANCH_TIME_OPTIONS.find(
                            (o) => o.branchIdx === Number(e.target.value)
                          );
                          if (opt) {
                            setBirthTime(toTimeString(opt.representativeHour, 0));
                          }
                        }}
                        className="w-full h-11 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm text-[var(--text-hanji)] focus:border-[var(--accent-crimson)] focus:outline-none"
                      >
                        {TWELVE_BRANCH_TIME_OPTIONS.map((opt) => (
                          <option key={opt.branchIdx} value={opt.branchIdx}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-md border border-[var(--ohaeng-fire-text)]/45 bg-[var(--surface-inset)] px-4 py-3 text-xs sm:text-sm font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-6 text-sm sm:text-base font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isSubmitting ? '가입 처리 중...' : '회원가입하고 내 사주 보기'}</span>
              </button>

              <button
                type="button"
                onClick={onStartDemoAccount}
                className="sm:w-auto h-12 inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] px-5 text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                <span>결과 화면 미리보기</span>
              </button>
            </div>
          </form>
        </div>
      </div>
      )}

      {/* Privacy Detail Modal */}
      {privacyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="개인정보 수집 및 이용 동의 상세 내용"
          onClick={() => setPrivacyModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-hanji)]">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-crimson)]" />
                <span>개인정보 수집 및 이용 동의 상세</span>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                aria-label="상세 내용 닫기"
                className="w-8 h-8 rounded border border-[var(--border-ink)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              <div>
                <p className="font-semibold text-[var(--text-hanji)]">1. 수집 항목</p>
                <p>
                  [필수] 아이디, 비밀번호(암호화 저장), 이름(실명), 전화번호, 생년월일시·성별·달력 구분 / [선택] 표시용 닉네임
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-hanji)]">2. 수집 및 이용 목적</p>
                <p>
                  회원 계정 식별 및 재조회 로그인 지원, 실명 기반 정통 만세력·7대 운세 심층 분석 제공
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-hanji)]">3. 보유 기간 및 동의 철회</p>
                <p>
                  회원 탈퇴 또는 동의 철회 요청 시까지 안전하게 보관하며, 목적 외 제3자 제공은 하지 않습니다.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="px-4 py-2 rounded-md bg-[var(--accent-crimson)] text-xs font-semibold text-[var(--accent-on-primary)] hover:brightness-95 cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
