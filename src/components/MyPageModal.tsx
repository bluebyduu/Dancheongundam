import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChangsalFrameCorners, DancheongSeal } from '@/src/components/DancheongMotifs';
import type { ContactBenefitSelection, MemberAccount } from '@/src/types/saju';
import { maskPhoneNumber } from '@/src/utils/phone';

interface MyPageModalProps {
  isOpen: boolean;
  currentMember: MemberAccount;
  currentNickname: string;
  onClose: () => void;
  onSaveNickname: (nickname: string) => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; reason?: 'wrong-current' | 'invalid-new' | 'not-found' }>;
  onSavePreferences: (
    benefits: ContactBenefitSelection,
    marketingOptionalAgreed: boolean
  ) => void;
}

export function MyPageModal({
  isOpen,
  currentMember,
  currentNickname,
  onClose,
  onSaveNickname,
  onChangePassword,
  onSavePreferences,
}: MyPageModalProps) {
  // 1. Display Nickname state
  const [nicknameInput, setNicknameInput] = useState(currentNickname);
  const [nicknameFeedback, setNicknameFeedback] = useState<string | null>(null);

  // 2. Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showNewPwConfirm, setShowNewPwConfirm] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [isChangingPw, setIsChangingPw] = useState(false);

  // 3. Optional Preferences state
  const [dailyFortuneReminder, setDailyFortuneReminder] = useState(
    Boolean(currentMember.contactBenefits?.dailyFortuneReminder)
  );
  const [loveAndColumnAlert, setLoveAndColumnAlert] = useState(
    Boolean(currentMember.contactBenefits?.loveAndColumnAlert)
  );
  const [marketingOptionalAgreed, setMarketingOptionalAgreed] = useState(
    Boolean(currentMember.contactConsent?.marketingOptionalAgreed)
  );
  const [prefFeedback, setPrefFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNicknameInput(currentMember.nickname ?? currentNickname ?? '');
    setNicknameFeedback(null);

    setCurrentPassword('');
    setNewPassword('');
    setNewPasswordConfirm('');
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowNewPwConfirm(false);
    setPwError(null);
    setPwSuccess(null);

    setDailyFortuneReminder(Boolean(currentMember.contactBenefits?.dailyFortuneReminder));
    setLoveAndColumnAlert(Boolean(currentMember.contactBenefits?.loveAndColumnAlert));
    setMarketingOptionalAgreed(Boolean(currentMember.contactConsent?.marketingOptionalAgreed));
    setPrefFeedback(null);
  }, [isOpen, currentMember, currentNickname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || currentMember.isDemo) return null;

  const trimmedPreviewNick = nicknameInput.trim().slice(0, 12);
  const previewDisplayName = trimmedPreviewNick || currentMember.realName;

  const handleSaveNicknameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nicknameInput.trim().slice(0, 12);
    setNicknameInput(cleaned);
    onSaveNickname(cleaned);
    setNicknameFeedback(
      cleaned
        ? `표시용 닉네임 '${cleaned}'(으)로 저장되어 헤더·분석 결과·풀이 기록에 즉시 반영되었습니다.`
        : `닉네임을 비워두어 가입 실명 '${currentMember.realName}'(으)로 표시되도록 저장했습니다.`
    );
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSuccess(null);

    if (!currentPassword) {
      setPwError('현재 비밀번호를 입력해 주세요.');
      document.getElementById('mypage-current-pw')?.focus();
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setPwError('새 비밀번호는 4자 이상 입력해 주세요.');
      document.getElementById('mypage-new-pw')?.focus();
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setPwError('새 비밀번호와 새 비밀번호 확인이 일치하지 않습니다.');
      document.getElementById('mypage-new-pw-confirm')?.focus();
      return;
    }

    setIsChangingPw(true);
    try {
      const result = await onChangePassword(currentPassword, newPassword);
      if (!result.success) {
        if (result.reason === 'wrong-current') {
          setPwError('현재 비밀번호가 올바르지 않습니다.');
          document.getElementById('mypage-current-pw')?.focus();
        } else if (result.reason === 'invalid-new') {
          setPwError('새 비밀번호를 4자 이상 입력해 주세요.');
        } else {
          setPwError('계정 정보를 확인할 수 없어 비밀번호를 변경하지 못했습니다.');
        }
        return;
      }

      setPwError(null);
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setPwSuccess('비밀번호가 안전하게 변경되었습니다. 다음 로그인부터 새 비밀번호를 사용해 주세요.');
    } finally {
      setIsChangingPw(false);
    }
  };

  const handleSavePreferencesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePreferences(
      {
        dailyFortuneReminder,
        loveAndColumnAlert,
      },
      marketingOptionalAgreed
    );
    setPrefFeedback('선택하신 안내 항목 및 광고성 정보 수신 설정이 저장되었습니다.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="단청운담 마이페이지"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl relative"
      >
        <ChangsalFrameCorners />

        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[var(--border-ink)] bg-[var(--surface-ink)]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <DancheongSeal text="私室" size={38} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-[var(--accent-crimson)]">
                단청운담 · 마이페이지 (會員情報)
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-hanji)] mt-0.5">
                내 계정 및 표시 설정
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="마이페이지 닫기"
            className="w-9 h-9 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10 p-5 sm:p-7 space-y-6">
          {/* Account Profile Summary */}
          <div className="rounded-lg border border-[#4B89C7]/35 bg-[#6BA4D9]/10 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-crimson)]">
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>가입 계정 기본 정보</span>
              </span>
              <span className="font-tabular text-[11px] text-[var(--text-muted)] tabular-nums">
                가입일 {currentMember.joinedAt}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">아이디</p>
                <p className="font-tabular font-semibold text-[var(--text-hanji)] mt-0.5 break-all">
                  {currentMember.username || '-'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">가입 실명 (사주 기준)</p>
                <p className="font-display font-bold text-[var(--text-hanji)] mt-0.5">
                  {currentMember.realName}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">연락처</p>
                <p className="font-tabular font-medium text-[var(--text-hanji)] mt-0.5 tabular-nums">
                  {currentMember.phoneNumber ? maskPhoneNumber(currentMember.phoneNumber) : '-'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">누적 풀이</p>
                <p className="font-tabular font-semibold text-[var(--accent-crimson)] mt-0.5 tabular-nums">
                  {currentMember.readingCount}건
                </p>
              </div>
            </div>
          </div>

          {/* Section 1: Display Nickname Settings */}
          <form
            onSubmit={handleSaveNicknameSubmit}
            className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-4 sm:p-5 space-y-4"
            noValidate
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)]">
                  1. 계정 · 프로필 표시 설정
                </h3>
              </div>
              <span className="text-xs font-medium text-[var(--accent-crimson)]">
                현재 표시 호칭: <strong className="font-display">{previewDisplayName}님</strong>
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="mypage-display-nickname"
                  className="text-xs font-semibold text-[var(--text-hanji)]"
                >
                  표시용 닉네임{' '}
                  <span className="font-normal text-[var(--text-muted)]">
                    (선택 · 최대 12자, 비워두면 실명 적용)
                  </span>
                </label>
                {nicknameInput.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setNicknameInput('');
                      setNicknameFeedback(null);
                    }}
                    className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-crimson)] underline underline-offset-4 cursor-pointer"
                  >
                    실명({currentMember.realName})으로 되돌리기
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mypage-display-nickname"
                    type="text"
                    value={nicknameInput}
                    onChange={(e) => {
                      const isComposing = (e.nativeEvent as InputEvent).isComposing;
                      const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 12);
                      setNicknameInput(nextVal);
                      if (nicknameFeedback) setNicknameFeedback(null);
                    }}
                    onCompositionEnd={(e) => {
                      const clipped = e.currentTarget.value.slice(0, 12);
                      if (clipped !== nicknameInput) {
                        setNicknameInput(clipped);
                      }
                    }}
                    placeholder={`${currentMember.realName} (미입력 시 가입 실명 사용)`}
                    maxLength={12}
                    className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  닉네임 저장하기
                </button>
              </div>

              <p className="mt-2.5 text-[11px] sm:text-xs text-[var(--text-muted)] leading-relaxed">
                ※ 사주 계산과 기록 기준은 가입 실명으로 유지되며, 화면에 보이는 호칭만 닉네임으로 표시됩니다.
              </p>
            </div>

            {nicknameFeedback && (
              <div
                role="status"
                className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/12 px-3.5 py-2.5 text-xs font-medium text-[var(--text-hanji)] flex items-start gap-2 leading-relaxed"
              >
                <Check className="w-4 h-4 text-[var(--accent-crimson)] shrink-0 mt-0.5" />
                <span>{nicknameFeedback}</span>
              </div>
            )}
          </form>

          {/* Section 2: Password Change */}
          <form
            onSubmit={handleChangePasswordSubmit}
            className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-4 sm:p-5 space-y-4"
            noValidate
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)]">
                  2. 비밀번호 변경
                </h3>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                보안을 위해 현재 비밀번호 확인 후 변경됩니다
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label
                  htmlFor="mypage-current-pw"
                  className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                >
                  현재 비밀번호
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mypage-current-pw"
                    type={showCurrentPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (pwError) setPwError(null);
                      if (pwSuccess) setPwSuccess(null);
                    }}
                    placeholder="현재 비밀번호"
                    className="w-full h-11 pl-9 pr-10 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    aria-label={showCurrentPw ? '현재 비밀번호 숨기기' : '현재 비밀번호 보기'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="mypage-new-pw"
                  className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                >
                  새 비밀번호 <span className="font-normal text-[var(--text-muted)]">(4자 이상)</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mypage-new-pw"
                    type={showNewPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (pwError) setPwError(null);
                      if (pwSuccess) setPwSuccess(null);
                    }}
                    placeholder="새 비밀번호"
                    className="w-full h-11 pl-9 pr-10 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    aria-label={showNewPw ? '새 비밀번호 숨기기' : '새 비밀번호 보기'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="mypage-new-pw-confirm"
                  className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                >
                  새 비밀번호 확인
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mypage-new-pw-confirm"
                    type={showNewPwConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPasswordConfirm}
                    onChange={(e) => {
                      setNewPasswordConfirm(e.target.value);
                      if (pwError) setPwError(null);
                      if (pwSuccess) setPwSuccess(null);
                    }}
                    placeholder="새 비밀번호 다시 입력"
                    className={`w-full h-11 pl-9 pr-10 rounded-md border bg-[var(--surface-ink)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                      newPasswordConfirm.length > 0 && newPassword !== newPasswordConfirm
                        ? 'border-[var(--ohaeng-fire-text)]'
                        : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwConfirm((v) => !v)}
                    aria-label={showNewPwConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    {showNewPwConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {newPasswordConfirm.length > 0 && newPassword !== newPasswordConfirm && (
                  <p role="status" className="mt-1.5 text-[11px] font-medium text-[var(--ohaeng-fire-text)]">
                    일치하지 않습니다
                  </p>
                )}
                {newPasswordConfirm.length > 0 &&
                  newPassword.length > 0 &&
                  newPassword === newPasswordConfirm && (
                    <p className="mt-1.5 text-[11px] font-medium text-[var(--ohaeng-wood-text)] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>비밀번호가 일치합니다</span>
                    </p>
                  )}
              </div>
            </div>

            {pwError && (
              <p
                role="alert"
                className="rounded-md border border-[#E695AB]/55 bg-[#F2B5C4]/14 px-3.5 py-2.5 text-xs font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
              >
                {pwError}
              </p>
            )}

            {pwSuccess && (
              <div
                role="status"
                className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/12 px-3.5 py-2.5 text-xs font-medium text-[var(--text-hanji)] flex items-start gap-2 leading-relaxed"
              >
                <Check className="w-4 h-4 text-[var(--accent-crimson)] shrink-0 mt-0.5" />
                <span>{pwSuccess}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isChangingPw}
                className="h-11 px-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs sm:text-sm font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {isChangingPw ? '변경 중...' : '비밀번호 변경하기'}
              </button>
            </div>
          </form>

          {/* Section 3: Optional Benefits & Consent Preferences */}
          <form
            onSubmit={handleSavePreferencesSubmit}
            className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-4 sm:p-5 space-y-4"
            noValidate
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-hanji)]">
                  3. 선택사항 확인 · 수정
                </h3>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                [필수] 개인정보 수집 및 이용 동의: 완료
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-[var(--text-hanji)]">
                함께 받아볼 안내 선택 (선택 사항)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-start gap-2.5 p-3 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/85 hover:border-[var(--accent-crimson)]/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dailyFortuneReminder}
                    onChange={(e) => {
                      setDailyFortuneReminder(e.target.checked);
                      if (prefFeedback) setPrefFeedback(null);
                    }}
                    className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs text-[var(--text-hanji)] leading-relaxed">
                    사주 결과 요약본 · 오늘의 개운법 · 월간 운세 리마인드 받기
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/85 hover:border-[var(--accent-crimson)]/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loveAndColumnAlert}
                    onChange={(e) => {
                      setLoveAndColumnAlert(e.target.checked);
                      if (prefFeedback) setPrefFeedback(null);
                    }}
                    className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs text-[var(--text-hanji)] leading-relaxed">
                    연애운·궁합 심층 콘텐츠 및 새 칼럼 오픈 시 우선 안내 받기
                  </span>
                </label>
              </div>

              <label className="flex items-start gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/85 p-3 hover:border-[var(--accent-crimson)]/50 transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingOptionalAgreed}
                  onChange={(e) => {
                    setMarketingOptionalAgreed(e.target.checked);
                    if (prefFeedback) setPrefFeedback(null);
                  }}
                  className="mt-0.5 accent-[var(--accent-crimson)] w-4 h-4 shrink-0"
                />
                <span className="text-xs text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--text-hanji)]">[선택]</strong> 영리 목적 광고성 정보 수신 동의
                </span>
              </label>
            </div>

            {prefFeedback && (
              <div
                role="status"
                className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/12 px-3.5 py-2.5 text-xs font-medium text-[var(--text-hanji)] flex items-start gap-2 leading-relaxed"
              >
                <Check className="w-4 h-4 text-[var(--accent-crimson)] shrink-0 mt-0.5" />
                <span>{prefFeedback}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-11 px-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors cursor-pointer"
              >
                닫기
              </button>
              <button
                type="submit"
                className="h-11 px-5 rounded-md border border-[#E695AB]/65 bg-[#F2B5C4]/22 text-xs sm:text-sm font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:bg-[#F2B5C4]/32 transition-colors whitespace-nowrap cursor-pointer"
              >
                선택사항 저장하기
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
