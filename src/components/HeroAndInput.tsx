import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  LogOut,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DancheongSeal } from '@/src/components/DancheongMotifs';
import type { CalendarType, Gender, MemberAccount, SajuInput, SiteTexts } from '@/src/types/saju';
import { formatKoreanPhone, isValidOptionalPhone } from '@/src/utils/phone';
import { TWELVE_BRANCH_TIME_OPTIONS } from '@/src/utils/sajuEngine';

interface HeroAndInputProps {
  texts: SiteTexts;
  currentMember: MemberAccount;
  currentInput: SajuInput;
  myReadingCount: number;
  onCalculate: (input: SajuInput) => void;
  onSwitchAccount: () => void;
  onOpenMyReadings: () => void;
}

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

export function HeroAndInput({
  texts,
  currentMember,
  currentInput,
  myReadingCount,
  onCalculate,
  onSwitchAccount,
  onOpenMyReadings,
}: HeroAndInputProps) {
  const normalizeFormState = (input: SajuInput): SajuInput => ({
    ...input,
    name: currentMember.realName,
    nickname: input.nickname || '',
    phoneNumber: input.phoneNumber || '',
    contactBenefits: {
      dailyFortuneReminder: Boolean(input.contactBenefits?.dailyFortuneReminder),
      loveAndColumnAlert: Boolean(input.contactBenefits?.loveAndColumnAlert),
    },
    contactConsent: {
      privacyRequiredAgreed: Boolean(input.contactConsent?.privacyRequiredAgreed),
      marketingOptionalAgreed: Boolean(input.contactConsent?.marketingOptionalAgreed),
    },
  });

  const [form, setForm] = useState<SajuInput>(() => normalizeFormState(currentInput));
  const [contactError, setContactError] = useState<string | null>(null);
  const [showPrivacyDetail, setShowPrivacyDetail] = useState(false);

  useEffect(() => {
    setForm(normalizeFormState(currentInput));
  }, [currentInput, currentMember.realName]);

  const selectedBranchIdx = Math.floor((form.hour + 1) / 2) % 12;
  const dateInputValue = toDateString(form.year, form.month, form.day);
  const timeInputValue = toTimeString(form.hour, form.minute);
  const phoneValue = form.phoneNumber || '';
  const hasPhoneInput = phoneValue.trim().length > 0;

  const handleDateChange = (val: string) => {
    if (!val) return;
    const [yStr, mStr, dStr] = val.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    const d = Number(dStr);
    if (y && m && d) {
      setForm((prev) => ({ ...prev, year: y, month: m, day: d }));
    }
  };

  const handleTimeChange = (val: string) => {
    if (!val) return;
    const [hStr, minStr] = val.split(':');
    const h = Number(hStr);
    const min = Number(minStr);
    if (!Number.isNaN(h) && !Number.isNaN(min)) {
      setForm((prev) => ({ ...prev, hour: h, minute: min }));
    }
  };

  const handlePhoneChange = (raw: string) => {
    const formatted = formatKoreanPhone(raw);
    setForm((prev) => ({
      ...prev,
      phoneNumber: formatted,
    }));
    if (contactError) setContactError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRealName = currentMember.realName.trim();
    const trimmedNickname = (form.nickname || '').trim().slice(0, 12);

    const trimmedPhone = (form.phoneNumber || '').trim();
    if (!trimmedPhone) {
      setContactError('휴대폰 번호(필수)를 입력해 주세요.');
      document.getElementById('saju-phone')?.focus();
      return;
    }
    if (!isValidOptionalPhone(trimmedPhone)) {
      setContactError('올바른 휴대폰 번호 형식(예: 010-1234-5678)을 확인해 주세요.');
      document.getElementById('saju-phone')?.focus();
      return;
    }
    if (!form.contactConsent?.privacyRequiredAgreed) {
      setContactError(
        "'개인정보 수집 및 이용 동의(필수)'에 체크하셔야 다음 단계로 넘어갈 수 있습니다."
      );
      document.getElementById('saju-privacy-required')?.focus();
      return;
    }
    setContactError(null);

    const safeYear = Math.min(2100, Math.max(1900, Number(form.year) || 1992));
    const safeMonth = Math.min(12, Math.max(1, Number(form.month) || 1));
    const safeDay = Math.min(31, Math.max(1, Number(form.day) || 1));
    const safeHour = Math.min(23, Math.max(0, Number(form.hour) || 0));
    const safeMinute = Math.min(59, Math.max(0, Number(form.minute) || 0));

    const normalized: SajuInput = {
      ...form,
      name: trimmedRealName,
      nickname: trimmedNickname,
      year: safeYear,
      month: safeMonth,
      day: safeDay,
      hour: safeHour,
      minute: safeMinute,
      phoneNumber: trimmedPhone,
      contactBenefits: {
        dailyFortuneReminder: Boolean(form.contactBenefits?.dailyFortuneReminder),
        loveAndColumnAlert: Boolean(form.contactBenefits?.loveAndColumnAlert),
      },
      contactConsent: {
        privacyRequiredAgreed: trimmedPhone
          ? Boolean(form.contactConsent?.privacyRequiredAgreed)
          : false,
        marketingOptionalAgreed: trimmedPhone
          ? Boolean(form.contactConsent?.marketingOptionalAgreed)
          : false,
      },
    };
    setForm(normalized);
    onCalculate(normalized);
  };

  return (
    <section id="top" className="mx-auto max-w-[1200px] px-4 sm:px-5 pt-6 pb-10 md:px-8 md:pt-10">
      {/* Logged-In Member Identity Banner */}
      <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <DancheongSeal text="丹靑" size={38} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-[var(--accent-crimson)] font-medium">
              {currentMember.isDemo ? '체험용 계정 접속 중' : '회원 로그인 완료'} · 사주 계산 실명 기준
            </p>
            <p className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)] mt-0.5">
              {currentMember.realName}님으로 명식을 세웁니다
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {myReadingCount > 0 && (
            <button
              type="button"
              onClick={onOpenMyReadings}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              <span>내 풀이 기록 ({myReadingCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSwitchAccount}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>이름 변경 / 로그아웃</span>
          </button>
        </div>
      </div>

      {/* Saju Birth Input Form */}
      <div
        id="saju-input-section"
        className="mt-6 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-6 md:p-8"
      >
        <div className="pb-6 border-b border-[var(--border-subtle)]">
          <h1 className="font-display text-xl md:text-2xl font-bold text-[var(--text-hanji)]">
            {texts.inputSectionTitle}
          </h1>
          <p className="text-xs md:text-sm text-[var(--text-muted)] mt-1">
            화면 표시용 닉네임(선택)과 생년월일시를 입력하시면 정통 만세력과 4가지 심층 리포트가 펼쳐집니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-5" noValidate>
          {/* Display Nickname (Optional) — Real Saju Identity comes from joined realName */}
          <div className="md:col-span-3">
            <label htmlFor="saju-nickname" className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              닉네임 <span className="text-[var(--accent-crimson)]">(표시용 · 선택)</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="saju-nickname"
                type="text"
                value={form.nickname || ''}
                onChange={(e) => {
                  const isComposing = (e.nativeEvent as InputEvent).isComposing;
                  const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 12);
                  setForm({ ...form, nickname: nextVal });
                }}
                onCompositionEnd={(e) => {
                  const clipped = e.currentTarget.value.slice(0, 12);
                  if (clipped !== (form.nickname || '')) {
                    setForm((prev) => ({ ...prev, nickname: clipped }));
                  }
                }}
                placeholder={`${currentMember.realName} (미입력 시 가입 이름)`}
                maxLength={12}
                className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] leading-snug">
              ※ 실제 사주는 가입하신 실명(<strong className="text-[var(--text-hanji)]">{currentMember.realName}</strong>) 기준으로 계산·저장되며, 결과 화면·기록에는 닉네임이 표시됩니다.
            </p>
          </div>

          {/* Gender Radio Buttons */}
          <div className="md:col-span-3">
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              성별 · 乾坤
            </span>
            <div
              role="radiogroup"
              aria-label="성별 선택"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11"
            >
              {(['male', 'female'] as Gender[]).map((g) => {
                const checked = form.gender === g;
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
                      name="gender"
                      value={g}
                      checked={checked}
                      onChange={() => setForm({ ...form, gender: g })}
                      className="sr-only"
                    />
                    <span>{g === 'male' ? '남성 (乾)' : '여성 (坤)'}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Calendar Type (Solar / Lunar) */}
          <div className="md:col-span-3">
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              달력 구분 · 陽陰
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11">
              {(['solar', 'lunar'] as CalendarType[]).map((cal) => (
                <button
                  key={cal}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      calendarType: cal,
                      isLeapMonth: cal === 'solar' ? false : form.isLeapMonth,
                    })
                  }
                  className={`rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    form.calendarType === cal
                      ? 'bg-[var(--accent-jade)] text-[var(--accent-on-secondary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                  }`}
                >
                  {cal === 'solar' ? '양력 (陽曆)' : '음력 (陰曆)'}
                </button>
              ))}
            </div>
          </div>

          {/* Leap Month option if Lunar */}
          <div className="md:col-span-3 flex items-end">
            {form.calendarType === 'lunar' ? (
              <label className="flex items-center gap-2.5 h-11 px-3.5 w-full rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] cursor-pointer text-xs text-[var(--text-hanji)]">
                <input
                  type="checkbox"
                  checked={form.isLeapMonth}
                  onChange={(e) => setForm({ ...form, isLeapMonth: e.target.checked })}
                  className="accent-[var(--accent-crimson)] w-4 h-4"
                />
                <span>윤달(閏月) 출생 여부</span>
              </label>
            ) : (
              <div className="h-11 px-3.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-inset)]/60 flex items-center text-xs text-[var(--text-muted)]">
                <Calendar className="w-3.5 h-3.5 mr-2 opacity-75 shrink-0" />
                <span>24절기 기준 정통 만세력</span>
              </div>
            )}
          </div>

          {/* Birth Date Input */}
          <div className="md:col-span-5">
            <label htmlFor="saju-date" className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              생년월일 ({form.calendarType === 'lunar' ? '음력 기준 날짜' : '양력 기준 날짜'})
            </label>
            <input
              id="saju-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={dateInputValue}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
            />
          </div>

          {/* Birth Time (time input + 12-branch quick select + unknown toggle) */}
          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="saju-time" className="text-xs font-medium text-[var(--text-muted)]">
                태어난 시 · 時柱 (시:분 및 12지신 선택)
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.unknownTime}
                  onChange={(e) => setForm({ ...form, unknownTime: e.target.checked })}
                  className="accent-[var(--accent-crimson)] w-3.5 h-3.5"
                />
                <span>태어난 시 모름</span>
              </label>
            </div>

            {form.unknownTime ? (
              <div className="h-11 px-3.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-inset)]/60 flex items-center text-xs text-[var(--text-muted)]">
                <Clock className="w-3.5 h-3.5 mr-2 opacity-75 shrink-0" />
                <span>시주(時柱) 미상으로 삼주(년·월·일주) 중심 풀이 진행</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  id="saju-time"
                  type="time"
                  value={timeInputValue}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
                />
                <select
                  aria-label="12지신 시간대 빠른 선택"
                  value={selectedBranchIdx}
                  onChange={(e) => {
                    const opt = TWELVE_BRANCH_TIME_OPTIONS.find(
                      (o) => o.branchIdx === Number(e.target.value)
                    );
                    if (opt) {
                      setForm({ ...form, hour: opt.representativeHour, minute: 0 });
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

          {/* Optional Contact, Benefit Connection & Consent Section (Immediately above CTA) */}
          <div className="md:col-span-12 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-inset)]/65 p-4 sm:p-6 space-y-5">
            {/* Benefit Header & Default Benefit */}
            <div className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                  <span>사주 결과 링크 저장 및 개운 안내 받기</span>
                </h3>
                <span className="text-xs font-medium text-[var(--accent-crimson)]">
                  필수 입력 · 결과 링크 발송
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                생년월일·출생시간 기반 사주 요약 및 결과 링크 발송, 나중에 다시 열어볼 수 있는 재조회 편의를 제공합니다.
              </p>
            </div>

            {/* Phone Input + Optional Benefit Checkboxes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Optional Benefit Selection */}
              <div className="lg:col-span-7 space-y-2.5">
                <p className="text-xs font-semibold text-[var(--text-hanji)]">
                  함께 받아볼 안내 선택 (선택 사항)
                </p>

                <label className="flex items-start gap-2.5 p-3 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/75 hover:border-[var(--accent-crimson)]/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.contactBenefits?.dailyFortuneReminder)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        contactBenefits: {
                          dailyFortuneReminder: e.target.checked,
                          loveAndColumnAlert: Boolean(form.contactBenefits?.loveAndColumnAlert),
                        },
                      })
                    }
                    className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed">
                    오늘의 개운법·행운 아이템 카드 또는 월간 운세 리마인드 받기
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/75 hover:border-[var(--accent-crimson)]/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.contactBenefits?.loveAndColumnAlert)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        contactBenefits: {
                          dailyFortuneReminder: Boolean(form.contactBenefits?.dailyFortuneReminder),
                          loveAndColumnAlert: e.target.checked,
                        },
                      })
                    }
                    className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed">
                    연애운·궁합 심층 콘텐츠 및 새 칼럼 오픈 시 우선 안내 받기
                  </span>
                </label>
              </div>

              {/* Phone Number Input + Calm Reassurance Copy */}
              <div className="lg:col-span-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <label htmlFor="saju-phone" className="text-xs font-semibold text-[var(--text-hanji)]">
                    휴대폰 번호 <span className="text-[var(--ohaeng-fire-text)]">*</span>{' '}
                    <span className="text-[var(--accent-crimson)]">(필수)</span>
                  </label>
                  {hasPhoneInput && (
                    <span className="text-[11px] font-medium text-[var(--accent-crimson)]">
                      하이픈(-) 자동 정리
                    </span>
                  )}
                </div>

                <div className="relative">
                  <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="saju-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phoneValue}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="010-1234-5678"
                    maxLength={13}
                    className={`w-full h-11 pl-9 pr-3 rounded-md border bg-[var(--surface-ink)] text-sm text-[var(--text-hanji)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                      contactError && (!hasPhoneInput || !isValidOptionalPhone(phoneValue))
                        ? 'border-[var(--ohaeng-fire-text)]'
                        : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                    }`}
                  />
                </div>

                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] leading-relaxed">
                  입력하신 연락처는 결과 링크·안내 발송 및 선택하신 혜택 제공 목적 외에는 사용되지 않으며, 원치 않으실 경우 언제든 수신을 중단하실 수 있습니다.
                </p>
              </div>
            </div>

            {/* Required & Optional Consent Checkboxes */}
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              {/* Required Privacy Consent */}
              <div
                className={`rounded-md border bg-[var(--surface-ink)]/75 p-3.5 space-y-2.5 ${
                  contactError && hasPhoneInput && isValidOptionalPhone(phoneValue) && !form.contactConsent?.privacyRequiredAgreed
                    ? 'border-[var(--ohaeng-fire-text)]'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-[200px]">
                    <input
                      id="saju-privacy-required"
                      type="checkbox"
                      required
                      checked={Boolean(form.contactConsent?.privacyRequiredAgreed)}
                      onChange={(e) => {
                        setForm({
                          ...form,
                          contactConsent: {
                            privacyRequiredAgreed: e.target.checked,
                            marketingOptionalAgreed: Boolean(
                              form.contactConsent?.marketingOptionalAgreed
                            ),
                          },
                        });
                        if (contactError) setContactError(null);
                      }}
                      className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                    />
                    <span className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed">
                      <strong className="text-[var(--accent-crimson)]">[필수]</strong>{' '}
                      개인정보 수집 및 이용 동의
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowPrivacyDetail((prev) => !prev)}
                    aria-expanded={showPrivacyDetail}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
                  >
                    <span>상세 내용 보기</span>
                    {showPrivacyDetail ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showPrivacyDetail && (
                  <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-inset)]/70 p-3 text-xs text-[var(--text-muted)] space-y-1.5 leading-relaxed">
                    <p>
                      <strong className="text-[var(--text-hanji)]">· 수집 항목:</strong>{' '}
                      연락처(휴대폰 번호), 선택 혜택 정보
                    </p>
                    <p>
                      <strong className="text-[var(--text-hanji)]">· 이용 목적:</strong>{' '}
                      사주 요약·재조회 결과 링크 안내 및 요청하신 운세 정보 제공
                    </p>
                    <p>
                      <strong className="text-[var(--text-hanji)]">· 보유·이용 기간:</strong>{' '}
                      안내 목적 달성 시 또는 이용자의 동의 철회·수신 중단 요청 시까지
                    </p>
                  </div>
                )}
              </div>

              {/* Optional Marketing Consent */}
              <label className="flex items-start gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/75 p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.contactConsent?.marketingOptionalAgreed)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      contactConsent: {
                        privacyRequiredAgreed: Boolean(form.contactConsent?.privacyRequiredAgreed),
                        marketingOptionalAgreed: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                />
                <span className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--text-hanji)]">[선택]</strong>{' '}
                  영리 목적 광고성 정보 수신 동의 — 신규 운세 콘텐츠·절기 이벤트·프로모션 안내를 받아보며, 원치 않으실 경우 언제든 수신을 거부하실 수 있습니다.
                </span>
              </label>

              {contactError && (
                <p
                  role="alert"
                  className="rounded border border-[var(--ohaeng-fire-text)]/40 bg-[var(--surface-ink)] px-3.5 py-2.5 text-xs font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
                >
                  {contactError}
                </p>
              )}
            </div>
          </div>

          {/* Submit CTA directly beneath Contact & Consent Card */}
          <div className="md:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              생년월일시, 휴대폰 번호 및 필수 동의를 완료하시면 {currentMember.realName}님 기준의 심층 사주풀이가 시작됩니다.
            </p>
            <button
              type="submit"
              className="w-full sm:w-auto sm:min-w-[230px] h-12 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-7 text-sm sm:text-base font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>운세 확인하기</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
