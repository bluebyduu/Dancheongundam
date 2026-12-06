import {
  CheckCircle2,
  Download,
  Heart,
  Info,
  LogIn,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { SajuResult } from '@/src/types/saju';
import { getDisplayName } from '@/src/utils/nameDisplay';
import {
  buildSpousePortraitAttemptProfile,
  downloadSpousePortraitImage,
  MAX_SPOUSE_ATTEMPTS,
  requestSpousePortraitAttempt,
  type FallbackReasonCode,
  type SpousePortraitResult,
} from '@/src/utils/spousePortrait';

interface SpousePortraitSectionProps {
  result: SajuResult;
  sectionId?: string;
  isPreviewMode?: boolean;
  onRequestSignUp?: () => void;
  onRequestLogin?: () => void;
}

function formatFallbackHint(reason?: FallbackReasonCode): string {
  switch (reason) {
    case 'no_api_key':
      return 'API 키 미설정';
    case 'static_host':
      return '정적 환경 대체';
    case 'no_inline_image':
      return '이미지 미반환 대체';
    case 'network_or_timeout':
      return '네트워크 지연 대체';
    case 'api_error':
      return 'API 오류·한도 대체';
    default:
      return '사주 매칭 보관함';
  }
}

export function SpousePortraitSection({
  result,
  sectionId = 'spouse-portrait-section',
  isPreviewMode = false,
  onRequestSignUp,
  onRequestLogin,
}: SpousePortraitSectionProps) {
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [portrait, setPortrait] = useState<SpousePortraitResult | null>(null);

  const displayName = getDisplayName(result.input);

  const birthSignature = useMemo(() => {
    const inp = result.input;
    return [
      inp.name.trim(),
      inp.gender,
      inp.calendarType,
      inp.isLeapMonth,
      inp.year,
      inp.month,
      inp.day,
      inp.hour,
      inp.minute,
      inp.unknownTime,
      result.pillars.year.stemIdx,
      result.pillars.day.stemIdx,
      result.pillars.day.branchIdx,
      result.pillars.hour.stemIdx,
    ].join('|');
  }, [result]);

  useEffect(() => {
    setPortrait(null);
    setAttemptsUsed(0);
    setIsLoading(false);
    setIsSaving(false);
  }, [birthSignature]);

  const remainingAttempts = Math.max(0, MAX_SPOUSE_ATTEMPTS - attemptsUsed);
  const isLimitReached = remainingAttempts <= 0;

  const activePreview = useMemo(
    () =>
      portrait?.profile ??
      buildSpousePortraitAttemptProfile(result, Math.max(1, attemptsUsed || 1)),
    [portrait, result, attemptsUsed]
  );

  const handleGenerateNext = async () => {
    if (isLoading || isLimitReached) return;
    const nextAttempt = attemptsUsed + 1;
    setIsLoading(true);

    const startedAt = Date.now();
    const generated = await requestSpousePortraitAttempt(result, nextAttempt);
    const elapsed = Date.now() - startedAt;
    const minWaitMs = 750;
    if (elapsed < minWaitMs) {
      await new Promise((resolve) => setTimeout(resolve, minWaitMs - elapsed));
    }

    setAttemptsUsed(nextAttempt);
    setPortrait(generated);
    setIsLoading(false);
  };

  const handleSavePortrait = async () => {
    if (!portrait || isSaving) return;
    setIsSaving(true);
    try {
      await downloadSpousePortraitImage(
        portrait.imageUrl,
        displayName,
        portrait.profile
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id={sectionId}
      className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-6 md:p-7 space-y-5"
    >
      {/* Header + Primary CTA Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--ohaeng-fire-text)]">
            <Heart className="w-4 h-4 shrink-0" />
            <span className="break-keep">
              사주 원국 기반 미래 인연 · {activePreview.atmosphereMoodLabel}
            </span>
            <span className="px-2 py-0.5 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-[11px] font-bold text-[var(--accent-crimson)] tabular-nums whitespace-nowrap">
              {remainingAttempts}/{MAX_SPOUSE_ATTEMPTS}회 남음
            </span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-hanji)] break-keep">
            {isPreviewMode
              ? '내 미래 배우자 얼굴 만들기 (미리보기)'
              : `${displayName}님의 미래 배우자 얼굴 만들기`}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed break-keep">
            사주 원국과 오행의 결을 채워 주는 어울리는 인연의 인상을 한 장씩 생성해 보세요 ·{' '}
            <span className="text-[var(--accent-crimson)] font-medium">
              {activePreview.sajuConnectionTag}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading || isLimitReached}
          onClick={handleGenerateNext}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-gradient-to-r from-[var(--accent-crimson)] to-[var(--accent-jade)] text-[var(--accent-on-primary)] text-xs sm:text-sm font-semibold shadow-sm hover:brightness-95 transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed shrink-0 w-full md:w-auto whitespace-nowrap"
        >
          <Sparkles className={`w-4 h-4 shrink-0 ${isLoading ? 'animate-spin' : ''}`} />
          <span>
            {isLoading
              ? '인연의 모습을 그리는 중...'
              : isLimitReached
              ? `생성 횟수 완료 (0/${MAX_SPOUSE_ATTEMPTS}회 남음)`
              : portrait
              ? `다른 인상으로 다시 그리기 (${remainingAttempts}/${MAX_SPOUSE_ATTEMPTS}회 남음)`
              : `내 미래 배우자 얼굴 만들기 (${remainingAttempts}/${MAX_SPOUSE_ATTEMPTS}회 남음)`}
          </span>
        </button>
      </div>

      {/* Preview-mode Sign-up / Login Prompt Banner */}
      {isPreviewMode && (
        <div className="rounded-md border border-[#E695AB]/55 bg-[#F2B5C4]/14 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed break-keep">
            현재는 <strong className="text-[var(--ohaeng-fire-text)]">비로그인 미리보기</strong>{' '}
            화면입니다. 회원가입 또는 로그인 후 본인 생년월일시와 실명 사주를 입력하시면 내 사주에 딱 맞춘 미래 배우자 인상을 확인하실 수 있습니다.
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRequestLogin && (
              <button
                type="button"
                onClick={onRequestLogin}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                <span>로그인</span>
              </button>
            )}
            {onRequestSignUp && (
              <button
                type="button"
                onClick={onRequestSignUp}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent-crimson)] text-xs font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>회원가입하고 내 사주 보기</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="rounded-md border border-[var(--accent-crimson)]/40 bg-[var(--surface-inset)]/75 p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-3.5">
          <div className="w-12 h-12 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] flex items-center justify-center text-[var(--accent-crimson)] shadow-sm">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <p className="font-display text-sm sm:text-base font-semibold text-[var(--text-hanji)] leading-relaxed max-w-md break-keep">
            {displayName}님의 {attemptsUsed + 1}회차 사주 원국·오행 조합에 맞춰 새로운 인연의 인상을 그려내는 중입니다...
          </p>
          <p className="text-xs text-[var(--text-muted)] break-keep">
            일간 {result.ilganProfile.stemKo}({result.ilganProfile.stemHanja}) ·{' '}
            {activePreview.dayPalaceLabel} · {activePreview.harmonizingLabel}
          </p>
        </div>
      )}

      {/* Single-Card Result View (One Portrait at a Time, Max 5 Attempts) */}
      {!isLoading && portrait && (
        <div className="space-y-4">
          <article
            key={portrait.profile.personaId}
            className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-4 sm:p-5 md:p-6 grid grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)] gap-5 md:gap-6 items-start"
          >
            {/* Chest-up 3:4 Portrait */}
            <div className="w-full max-w-[300px] mx-auto md:mx-0 space-y-2">
              <div className="w-full aspect-[3/4] rounded-md overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--surface-ink)] shadow-sm relative">
                <img
                  src={portrait.imageUrl}
                  alt={`${displayName}님의 미래 배우자 ${portrait.profile.slotLabel} 상체 인물 사진`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-1.5"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${portrait.profile.dominantHex}, ${portrait.profile.yongsinHex})`,
                  }}
                />
              </div>

              {/* Card Bottom Generation Source Verification Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                {!portrait.isFallback ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-600/35 bg-emerald-500/12 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>사주 맞춤 생성</span>
                  </span>
                ) : (
                  <span
                    title={portrait.fallbackMessage}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap"
                  >
                    <Info className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                    <span>대체 이미지 · {formatFallbackHint(portrait.fallbackReason)}</span>
                  </span>
                )}
                <span className="text-[11px] font-tabular text-[var(--text-muted)] whitespace-nowrap">
                  {portrait.profile.attemptNumber} / {portrait.profile.maxAttempts}회차
                </span>
              </div>
            </div>

            {/* Right Column: Saju Match Summary + Appearance Breakdown + Save */}
            <div className="flex flex-col justify-between gap-4 min-w-0 h-full">
              <div className="space-y-3.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="px-2.5 py-0.5 rounded border border-[#4B89C7]/45 bg-[#6BA4D9]/12 text-[11px] font-bold text-[var(--accent-crimson)] whitespace-nowrap">
                      {portrait.profile.slotLabel}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                      {remainingAttempts}/{MAX_SPOUSE_ATTEMPTS}회 남음
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[var(--ohaeng-fire-text)] whitespace-nowrap">
                    {portrait.profile.harmonizingLabel}
                  </span>
                </div>

                {/* Saju-specific visual attributes reflected in prompt/match */}
                <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/75 p-3 sm:p-3.5 space-y-1.5 text-xs leading-[1.65] break-keep">
                  <p className="text-[var(--text-hanji)]">
                    <strong className="font-semibold text-[var(--accent-crimson)]">
                      헤어 ·{' '}
                    </strong>
                    <span className="text-[var(--text-muted)]">
                      {portrait.profile.hairSummaryKo}
                    </span>
                  </p>
                  <p className="text-[var(--text-hanji)]">
                    <strong className="font-semibold text-[var(--accent-crimson)]">
                      이목구비 ·{' '}
                    </strong>
                    <span className="text-[var(--text-muted)]">
                      {portrait.profile.facialSummaryKo}
                    </span>
                  </p>
                  <p className="text-[var(--text-hanji)]">
                    <strong className="font-semibold text-[var(--accent-crimson)]">
                      착장 · 조명 ·{' '}
                    </strong>
                    <span className="text-[var(--text-muted)]">
                      {portrait.profile.attireSummaryKo} / {portrait.profile.lightingSummaryKo}
                    </span>
                  </p>
                </div>

                <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-ink)]/85 p-3.5 sm:p-4 space-y-2.5">
                  <div className="text-xs font-bold text-[var(--ohaeng-fire-text)] break-keep">
                    왜 이 사람이 내 사주와 맞을까요?
                  </div>
                  <p className="text-xs sm:text-sm leading-[1.7] text-[var(--text-hanji)] break-keep">
                    <strong className="font-semibold text-[var(--accent-crimson)]">
                      사주 근거 ·{' '}
                    </strong>
                    {portrait.profile.sajuBasisSummary}
                  </p>
                  <p className="text-xs sm:text-sm leading-[1.7] text-[var(--text-muted)] break-keep">
                    {portrait.profile.reasonBody}
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSavePortrait}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-[var(--accent-crimson)] text-[var(--accent-on-primary)] text-xs sm:text-sm font-semibold hover:brightness-95 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{isSaving ? '저장 중...' : '이 인상으로 저장하기'}</span>
                </button>
                {isLimitReached && (
                  <span className="text-[11px] text-[var(--text-muted)] break-keep">
                    현재 사주 원국의 5회 생성 한도를 모두 사용했습니다.
                  </span>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
