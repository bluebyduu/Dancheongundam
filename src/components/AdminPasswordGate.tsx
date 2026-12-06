import { Eye, EyeOff, Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ChangsalFrameCorners, DancheongSeal } from '@/src/components/DancheongMotifs';
import {
  apiAdminBootstrap,
  apiAdminLogin,
  apiGetAdminStatus,
} from '@/src/utils/serverApi';

interface AdminPasswordGateProps {
  onVerifySuccess: (adminToken: string) => void;
  onCancel: () => void;
}

export function AdminPasswordGate({ onVerifySuccess, onCancel }: AdminPasswordGateProps) {
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isUnclaimedSetup, setIsUnclaimedSetup] = useState(false);
  const [authMode, setAuthMode] = useState<'server' | 'local'>('server');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    apiGetAdminStatus()
      .then((status) => {
        if (!active) return;
        setAuthMode(status.mode);
        setIsUnclaimedSetup(!status.configured);
      })
      .catch(() => {
        if (!active) return;
        setAuthMode('local');
        setIsUnclaimedSetup(true);
      })
      .finally(() => {
        if (!active) return;
        setIsCheckingStatus(false);
        setTimeout(() => inputRef.current?.focus(), 40);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passcode.trim();
    if (!trimmed) {
      setErrorMsg('관리자 비밀번호를 입력해 주세요.');
      inputRef.current?.focus();
      return;
    }

    if (isUnclaimedSetup) {
      if (trimmed.length < 4) {
        setErrorMsg('관리자 비밀번호는 4자 이상으로 설정해 주세요.');
        inputRef.current?.focus();
        return;
      }
      if (trimmed !== confirmPasscode.trim()) {
        setErrorMsg('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        return;
      }
      setIsSubmitting(true);
      setErrorMsg(null);
      try {
        const res = await apiAdminBootstrap(trimmed);
        if (!res.ok || !res.token) {
          setErrorMsg(res.error || '초기 관리자 비밀번호 설정에 실패했습니다.');
          return;
        }
        onVerifySuccess(res.token);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiAdminLogin(trimmed);
      if (!res.ok || !res.token) {
        setErrorMsg(res.error || '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.');
        setPasscode('');
        inputRef.current?.focus();
        return;
      }
      onVerifySuccess(res.token);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-label="관리자 대시보드 비밀번호 확인"
      className="mx-auto max-w-[1200px] px-4 sm:px-5 md:px-8 py-12 md:py-16"
    >
      <div className="mx-auto max-w-md rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-6 sm:p-8 relative">
        <ChangsalFrameCorners />

        <div className="relative z-10">
          <div className="pb-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-wider text-[var(--accent-crimson)]">
                관리자 인증 · 管理者認證
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-hanji)]">
                {isUnclaimedSetup ? '최초 관리자 비밀번호 설정' : '관리자 대시보드 잠금 해제'}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                {isUnclaimedSetup
                  ? authMode === 'local'
                    ? '정적 호스팅 환경에서 처음 접속하셨습니다. 이 브라우저에서 사용할 관리자 비밀번호(4자 이상)를 설정하시면 대시보드로 바로 이동합니다.'
                    : '아직 관리자 비밀번호가 등록되지 않았습니다. 앞으로 사용할 관리자 비밀번호를 설정하시면 대시보드로 바로 이동합니다.'
                  : '관리자 대시보드를 열람하려면 관리자 비밀번호를 입력해야 합니다.'}
              </p>
            </div>
            <DancheongSeal text="管理" size={42} className="hidden sm:inline-flex shrink-0" />
          </div>

          {isCheckingStatus ? (
            <div className="py-10 text-center text-xs sm:text-sm text-[var(--text-muted)]">
              관리자 보안 설정을 확인하고 있습니다...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-semibold text-[var(--text-hanji)] mb-2"
                >
                  {isUnclaimedSetup ? '새 관리자 비밀번호 (4자 이상)' : '비밀번호'}{' '}
                  <span className="text-[var(--ohaeng-fire-text)]">*</span>
                </label>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={inputRef}
                    id="admin-passcode-input"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="off"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={
                      isUnclaimedSetup ? '사용할 관리자 비밀번호 입력' : '비밀번호를 입력하세요'
                    }
                    className={`w-full h-12 pl-10 pr-11 rounded-md border bg-[var(--surface-inset)] text-sm sm:text-base text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:outline-none ${
                      errorMsg
                        ? 'border-[var(--ohaeng-fire-text)]'
                        : 'border-[var(--border-ink)] focus:border-[var(--accent-crimson)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? '비밀번호 숨기기' : '비밀번호 보기'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isUnclaimedSetup && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-2"
                  >
                    관리자 비밀번호 확인 <span className="text-[var(--ohaeng-fire-text)]">*</span>
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-passcode-confirm"
                      type={showPasscode ? 'text' : 'password'}
                      autoComplete="off"
                      value={confirmPasscode}
                      onChange={(e) => {
                        setConfirmPasscode(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="비밀번호 다시 입력"
                      className="w-full h-12 pl-10 pr-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm sm:text-base text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[var(--ohaeng-fire-text)]"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    {isSubmitting
                      ? '확인 중...'
                      : isUnclaimedSetup
                      ? '비밀번호 설정 후 입장'
                      : '대시보드 입장하기'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onCancel}
                  className="h-11 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] px-4 text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>돌아가기</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
