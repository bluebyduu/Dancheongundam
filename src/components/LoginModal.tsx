import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Phone,
  Search,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ChangsalFrameCorners, DancheongSeal } from '@/src/components/DancheongMotifs';
import { formatKoreanPhone, isValidOptionalPhone } from '@/src/utils/phone';

type ModalMode = 'login' | 'find-id' | 'reset-pw';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginByCredentials: (username: string, password: string) => Promise<boolean>;
  onFindUsernames: (realName: string, phoneNumber: string) => Promise<string[]> | string[];
  onVerifyPasswordReset: (
    username: string,
    realName: string,
    phoneNumber: string
  ) => Promise<boolean> | boolean;
  onResetPassword: (params: {
    username: string;
    realName: string;
    phoneNumber: string;
    newPassword: string;
  }) => Promise<boolean>;
  onStartDemoAccount: () => void;
  onGoToSignUp: () => void;
}

export function LoginModal({
  isOpen,
  onClose,
  onLoginByCredentials,
  onFindUsernames,
  onVerifyPasswordReset,
  onResetPassword,
  onStartDemoAccount,
  onGoToSignUp,
}: LoginModalProps) {
  const [mode, setMode] = useState<ModalMode>('login');

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find ID state
  const [findName, setFindName] = useState('');
  const [findPhone, setFindPhone] = useState('');
  const [findError, setFindError] = useState<string | null>(null);
  const [foundUsernames, setFoundUsernames] = useState<string[] | null>(null);

  // Reset Password state
  const [resetUsername, setResetUsername] = useState('');
  const [resetName, setResetName] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [resetVerified, setResetVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewPasswordConfirm, setShowNewPasswordConfirm] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode('login');
    setErrorMsg(null);
    setShowPassword(false);
    setFindError(null);
    setFoundUsernames(null);
    setResetVerified(false);
    setResetError(null);
    setResetDone(false);
    setNewPassword('');
    setNewPasswordConfirm('');
    setShowNewPassword(false);
    setShowNewPasswordConfirm(false);

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchToMode = (nextMode: ModalMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setFindError(null);
    setFoundUsernames(null);
    setResetError(null);
    setResetVerified(false);
    setResetDone(false);
    setNewPassword('');
    setNewPasswordConfirm('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = username.trim().toLowerCase();
    if (!trimmedUsername || !password) {
      setErrorMsg('아이디와 비밀번호를 모두 입력해 주세요.');
      if (!trimmedUsername) {
        inputRef.current?.focus();
      } else {
        document.getElementById('modal-login-password')?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await onLoginByCredentials(trimmedUsername, password);
      if (!ok) {
        setErrorMsg(
          '아이디 또는 비밀번호가 일치하지 않습니다. 첫 화면에서 먼저 회원가입을 진행해 주세요.'
        );
        inputRef.current?.focus();
        return;
      }

      setUsername('');
      setPassword('');
      setErrorMsg(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFindIdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = findName.trim();
    const cleanPhone = findPhone.trim();

    if (!cleanName) {
      setFindError('가입 시 등록한 이름(실명)을 입력해 주세요.');
      setFoundUsernames(null);
      document.getElementById('find-id-realname')?.focus();
      return;
    }
    if (!cleanPhone || !isValidOptionalPhone(cleanPhone)) {
      setFindError('가입 시 등록한 연락처(예: 010-1234-5678)를 정확히 입력해 주세요.');
      setFoundUsernames(null);
      document.getElementById('find-id-phone')?.focus();
      return;
    }

    const results = await onFindUsernames(cleanName, cleanPhone);
    if (results.length === 0) {
      setFindError('입력하신 이름과 연락처로 등록된 회원 정보를 찾을 수 없습니다.');
      setFoundUsernames(null);
      return;
    }

    setFindError(null);
    setFoundUsernames(results);
  };

  const handleVerifyForReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = resetUsername.trim().toLowerCase();
    const cleanName = resetName.trim();
    const cleanPhone = resetPhone.trim();

    if (!cleanUsername) {
      setResetError('가입하신 아이디를 입력해 주세요.');
      document.getElementById('reset-pw-username')?.focus();
      return;
    }
    if (!cleanName) {
      setResetError('가입 시 등록한 이름(실명)을 입력해 주세요.');
      document.getElementById('reset-pw-realname')?.focus();
      return;
    }
    if (!cleanPhone || !isValidOptionalPhone(cleanPhone)) {
      setResetError('가입 시 등록한 연락처(예: 010-1234-5678)를 정확히 입력해 주세요.');
      document.getElementById('reset-pw-phone')?.focus();
      return;
    }

    const matched = await onVerifyPasswordReset(cleanUsername, cleanName, cleanPhone);
    if (!matched) {
      setResetError('아이디, 이름, 연락처가 일치하는 회원을 찾을 수 없습니다.');
      return;
    }

    setResetError(null);
    setResetVerified(true);
    setTimeout(() => {
      document.getElementById('reset-pw-new')?.focus();
    }, 40);
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      setResetError('새 비밀번호를 4자 이상 입력해 주세요.');
      document.getElementById('reset-pw-new')?.focus();
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setResetError('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      document.getElementById('reset-pw-confirm')?.focus();
      return;
    }

    setIsResetting(true);
    try {
      const ok = await onResetPassword({
        username: resetUsername.trim().toLowerCase(),
        realName: resetName.trim(),
        phoneNumber: resetPhone.trim(),
        newPassword,
      });
      if (!ok) {
        setResetError('비밀번호 변경 중 회원 확인에 실패했습니다. 다시 시도해 주세요.');
        return;
      }

      setResetError(null);
      setResetDone(true);
      setUsername(resetUsername.trim().toLowerCase());
      setPassword('');
    } finally {
      setIsResetting(false);
    }
  };

  const handleDemoClick = () => {
    setErrorMsg(null);
    onClose();
    onStartDemoAccount();
  };

  const handleSignUpRedirect = () => {
    setErrorMsg(null);
    onClose();
    onGoToSignUp();
  };

  const modalTitle =
    mode === 'find-id'
      ? '아이디 찾기'
      : mode === 'reset-pw'
      ? '비밀번호 찾기 · 재설정'
      : '기존 회원 로그인';

  const modalKicker =
    mode === 'find-id'
      ? '단청운담 · 尋帳號'
      : mode === 'reset-pw'
      ? '단청운담 · 密號再設定'
      : '단청운담 · 會員登入';

  const sealText = mode === 'find-id' ? '尋號' : mode === 'reset-pw' ? '再設' : '登入';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="단청운담 회원 로그인 및 계정 찾기"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl relative overflow-hidden"
      >
        <ChangsalFrameCorners />

        <div className="relative z-10 p-6 sm:p-7">
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3 min-w-0">
              <DancheongSeal text={sealText} size={40} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[var(--accent-crimson)]">
                  {modalKicker}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-hanji)] mt-0.5">
                  {modalTitle}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="로그인 창 닫기"
              className="w-9 h-9 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* MODE 1: LOGIN */}
          {mode === 'login' && (
            <>
              <p className="mt-4 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                회원가입 시 등록한 아이디와 비밀번호를 입력하시면 내 사주 명식과 풀이 기록을 바로 확인하실 수 있습니다.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-4 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="modal-login-username"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    아이디 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>

                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={inputRef}
                      id="modal-login-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value.replace(/\s+/g, '').slice(0, 16));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="가입하신 아이디"
                      maxLength={16}
                      className={`w-full h-11 pl-10 pr-4 rounded-md border bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                        errorMsg
                          ? 'border-[var(--ohaeng-fire-text)]'
                          : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modal-login-password"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    비밀번호 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>

                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="modal-login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="비밀번호 입력"
                      className={`w-full h-11 pl-10 pr-10 rounded-md border bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                        errorMsg
                          ? 'border-[var(--ohaeng-fire-text)]'
                          : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                      }`}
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

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#E695AB]/50 bg-[#F2B5C4]/14 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ohaeng-fire-text)]"
                  >
                    <p className="font-medium">{errorMsg}</p>
                    <button
                      type="button"
                      onClick={handleSignUpRedirect}
                      className="mt-1.5 inline-flex items-center font-semibold underline underline-offset-4 hover:opacity-80 cursor-pointer"
                    >
                      첫 화면 회원가입 입력란으로 이동하기 →
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>{isSubmitting ? '확인 중...' : '로그인하기'}</span>
                </button>

                {/* Find ID & Reset Password Links */}
                <div className="flex items-center justify-center gap-3 text-xs text-[var(--text-muted)] pt-0.5">
                  <button
                    type="button"
                    onClick={() => switchToMode('find-id')}
                    className="hover:text-[var(--accent-crimson)] underline-offset-4 hover:underline cursor-pointer"
                  >
                    아이디 찾기
                  </button>
                  <span aria-hidden="true" className="opacity-40">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => switchToMode('reset-pw')}
                    className="hover:text-[var(--accent-crimson)] underline-offset-4 hover:underline cursor-pointer"
                  >
                    비밀번호 찾기
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE 2: FIND ID */}
          {mode === 'find-id' && (
            <div className="mt-4 space-y-4">
              <button
                type="button"
                onClick={() => switchToMode('login')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-crimson)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>로그인으로 돌아가기</span>
              </button>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                회원가입 시 등록하신 <strong className="text-[var(--text-hanji)]">이름(실명)</strong>과{' '}
                <strong className="text-[var(--text-hanji)]">연락처</strong>를 입력하시면 가입된 아이디를 찾아드립니다.
              </p>

              <form onSubmit={handleFindIdSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label
                    htmlFor="find-id-realname"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    이름 (실명) <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="find-id-realname"
                      type="text"
                      value={findName}
                      onChange={(e) => {
                        const isComposing = (e.nativeEvent as InputEvent).isComposing;
                        const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 5);
                        setFindName(nextVal);
                        if (findError) setFindError(null);
                      }}
                      onCompositionEnd={(e) => {
                        const clipped = e.currentTarget.value.slice(0, 5);
                        if (clipped !== findName) setFindName(clipped);
                      }}
                      placeholder="홍길동"
                      maxLength={5}
                      className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="find-id-phone"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    연락처 (전화번호) <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="find-id-phone"
                      type="tel"
                      inputMode="numeric"
                      value={findPhone}
                      onChange={(e) => {
                        setFindPhone(formatKoreanPhone(e.target.value));
                        if (findError) setFindError(null);
                      }}
                      placeholder="010-1234-5678"
                      maxLength={13}
                      className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                </div>

                {findError && (
                  <p
                    role="alert"
                    className="rounded-md border border-[#E695AB]/50 bg-[#F2B5C4]/14 px-3.5 py-2.5 text-xs font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
                  >
                    {findError}
                  </p>
                )}

                {foundUsernames && foundUsernames.length > 0 && (
                  <div className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/10 p-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-crimson)]">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>입력하신 정보와 일치하는 아이디를 찾았습니다</span>
                    </div>
                    <div className="space-y-1.5">
                      {foundUsernames.map((foundId) => (
                        <div
                          key={foundId}
                          className="flex items-center justify-between gap-2 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] px-3 py-2"
                        >
                          <span className="font-tabular text-sm font-bold text-[var(--text-hanji)]">
                            {foundId}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUsername(foundId);
                              setPassword('');
                              switchToMode('login');
                            }}
                            className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                          >
                            이 아이디로 로그인 →
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetUsername(foundUsernames[0]);
                        setResetName(findName.trim());
                        setResetPhone(findPhone.trim());
                        switchToMode('reset-pw');
                      }}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-crimson)] underline underline-offset-4 cursor-pointer"
                    >
                      비밀번호도 잊으셨나요? 비밀번호 재설정하기 →
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>아이디 찾기</span>
                </button>
              </form>
            </div>
          )}

          {/* MODE 3: RESET PASSWORD */}
          {mode === 'reset-pw' && (
            <div className="mt-4 space-y-4">
              <button
                type="button"
                onClick={() => switchToMode('login')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-crimson)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>로그인으로 돌아가기</span>
              </button>

              {resetDone ? (
                <div className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/10 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent-crimson)]">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>비밀번호가 새로 설정되었습니다</span>
                  </div>
                  <p className="text-xs text-[var(--text-hanji)] leading-relaxed">
                    아이디 <strong className="font-tabular">{resetUsername.trim().toLowerCase()}</strong> 계정의 비밀번호가 안전하게 변경되었습니다. 새 비밀번호로 바로 로그인해 주세요.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchToMode('login')}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span>로그인 화면으로 이동</span>
                  </button>
                </div>
              ) : !resetVerified ? (
                <>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    비밀번호는 안전하게 암호화되어 보관됩니다. 가입하신 <strong className="text-[var(--text-hanji)]">아이디·이름·연락처</strong>를 확인한 뒤 새 비밀번호를 설정하실 수 있습니다.
                  </p>

                  <form onSubmit={handleVerifyForReset} className="space-y-3.5" noValidate>
                    <div>
                      <label
                        htmlFor="reset-pw-username"
                        className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                      >
                        아이디 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                      </label>
                      <div className="relative">
                        <UserCheck className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-pw-username"
                          type="text"
                          value={resetUsername}
                          onChange={(e) => {
                            setResetUsername(e.target.value.replace(/\s+/g, '').slice(0, 16));
                            if (resetError) setResetError(null);
                          }}
                          placeholder="가입하신 아이디"
                          maxLength={16}
                          className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reset-pw-realname"
                        className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                      >
                        이름 (실명) <span className="text-[var(--ohaeng-fire-text)]">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-pw-realname"
                          type="text"
                          value={resetName}
                          onChange={(e) => {
                            const isComposing = (e.nativeEvent as InputEvent).isComposing;
                            const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 5);
                            setResetName(nextVal);
                            if (resetError) setResetError(null);
                          }}
                          onCompositionEnd={(e) => {
                            const clipped = e.currentTarget.value.slice(0, 5);
                            if (clipped !== resetName) setResetName(clipped);
                          }}
                          placeholder="홍길동"
                          maxLength={5}
                          className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reset-pw-phone"
                        className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                      >
                        연락처 (전화번호) <span className="text-[var(--ohaeng-fire-text)]">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-pw-phone"
                          type="tel"
                          inputMode="numeric"
                          value={resetPhone}
                          onChange={(e) => {
                            setResetPhone(formatKoreanPhone(e.target.value));
                            if (resetError) setResetError(null);
                          }}
                          placeholder="010-1234-5678"
                          maxLength={13}
                          className="w-full h-11 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                        />
                      </div>
                    </div>

                    {resetError && (
                      <p
                        role="alert"
                        className="rounded-md border border-[#E695AB]/50 bg-[#F2B5C4]/14 px-3.5 py-2.5 text-xs font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
                      >
                        {resetError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 shrink-0" />
                      <span>회원 정보 확인하기</span>
                    </button>
                  </form>
                </>
              ) : (
                <form onSubmit={handleConfirmPasswordReset} className="space-y-3.5" noValidate>
                  <div className="rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/10 px-3.5 py-2.5 text-xs text-[var(--text-hanji)] flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                    <span>
                      본인 확인 완료: <strong className="font-tabular">{resetUsername.trim().toLowerCase()}</strong> ({resetName.trim()}님)
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="reset-pw-new"
                      className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                    >
                      새 비밀번호 <span className="text-[var(--ohaeng-fire-text)]">*</span>{' '}
                      <span className="font-normal text-[var(--text-muted)]">(4자 이상)</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-pw-new"
                        type={showNewPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (resetError) setResetError(null);
                        }}
                        placeholder="새 비밀번호 입력"
                        className="w-full h-11 pl-10 pr-10 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? '새 비밀번호 숨기기' : '새 비밀번호 보기'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reset-pw-confirm"
                      className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                    >
                      새 비밀번호 확인 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-pw-confirm"
                        type={showNewPasswordConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPasswordConfirm}
                        onChange={(e) => {
                          setNewPasswordConfirm(e.target.value);
                          if (resetError) setResetError(null);
                        }}
                        placeholder="새 비밀번호 다시 입력"
                        className={`w-full h-11 pl-10 pr-10 rounded-md border bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                          newPasswordConfirm.length > 0 && newPassword !== newPasswordConfirm
                            ? 'border-[var(--ohaeng-fire-text)]'
                            : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPasswordConfirm((v) => !v)}
                        aria-label={showNewPasswordConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                      >
                        {showNewPasswordConfirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {newPasswordConfirm.length > 0 && newPassword !== newPasswordConfirm && (
                      <p
                        role="status"
                        className="mt-1.5 text-[11px] font-medium text-[var(--ohaeng-fire-text)]"
                      >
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

                  {resetError && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#E695AB]/50 bg-[#F2B5C4]/14 px-3.5 py-2.5 text-xs font-medium text-[var(--ohaeng-fire-text)] leading-relaxed"
                    >
                      {resetError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isResetting}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <KeyRound className="w-4 h-4 shrink-0" />
                    <span>{isResetting ? '변경 중...' : '새 비밀번호로 변경하기'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Divider & Trial Account Button */}
          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <button
              type="button"
              onClick={handleDemoClick}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md border border-[#E695AB]/55 bg-[#F2B5C4]/14 px-4 text-xs sm:text-sm font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:bg-[#6BA4D9]/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
              <span>체험용 계정으로 바로 시작하기</span>
            </button>

            <p className="text-center text-[11px] text-[var(--text-muted)]">
              처음이신가요?{' '}
              <button
                type="button"
                onClick={handleSignUpRedirect}
                className="font-semibold text-[var(--accent-crimson)] hover:underline underline-offset-4 cursor-pointer"
              >
                첫 화면에서 회원가입하기
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
