import { Check, Copy, Download, Phone, RotateCcw, Share2, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DancheongSeal, OhaengEmblem } from '@/src/components/DancheongMotifs';
import type { PillarInfo, SajuResult } from '@/src/types/saju';
import { getDisplayName } from '@/src/utils/nameDisplay';
import { summarizeBenefits } from '@/src/utils/phone';
import { OHAENG_META } from '@/src/utils/sajuEngine';
import { buildSajuVisualAtmosphere } from '@/src/utils/sajuVisualTheme';

interface ManseoryeokChartProps {
  result: SajuResult;
  allowEdit?: boolean;
  onShareRecorded: () => void;
  onRetryInput: () => void;
}

export function ManseoryeokChart({
  result,
  allowEdit = true,
  onShareRecorded,
  onRetryInput,
}: ManseoryeokChartProps) {
  const [copiedType, setCopiedType] = useState<'link' | 'summary' | 'image' | null>(null);

  // Required column order: 시주 Hour | 일주 Day | 월주 Month | 년주 Year
  const orderedPillars: PillarInfo[] = [
    result.pillars.hour,
    result.pillars.day,
    result.pillars.month,
    result.pillars.year,
  ];

  const pillarSubLabels: Record<PillarInfo['key'], string> = {
    hour: 'Hour',
    day: 'Day',
    month: 'Month',
    year: 'Year',
  };

  const displayName = getDisplayName(result.input);
  const genderLabel = result.input.gender === 'male' ? '남성 · 乾命' : '여성 · 坤命';
  const solarDateLabel = `${result.resolvedSolar.year}년 ${result.resolvedSolar.month}월 ${result.resolvedSolar.day}일`;
  const atmosphere = useMemo(() => buildSajuVisualAtmosphere(result), [result]);

  const shareSummaryText = `[단청운담 | 丹靑運談] ${displayName}님의 심층 분석 결과\n• 생년월일: 양력 ${solarDateLabel} (${genderLabel}, ${result.birthContext.age}세)\n• 사주원국: ${
    result.pillars.hour.isUnknown
      ? '시주 미상'
      : `${result.pillars.hour.stemKo}${result.pillars.hour.branchKo}(${result.pillars.hour.stemHanja}${result.pillars.hour.branchHanja})`
  } · ${result.pillars.day.stemKo}${result.pillars.day.branchKo}(${result.pillars.day.stemHanja}${result.pillars.day.branchHanja}) · ${result.pillars.month.stemKo}${result.pillars.month.branchKo}(${result.pillars.month.stemHanja}${result.pillars.month.branchHanja}) · ${result.pillars.year.stemKo}${result.pillars.year.branchKo}(${result.pillars.year.stemHanja}${result.pillars.year.branchHanja})\n• 일간 상징: ${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja}) — ${result.ilganProfile.symbolTitle}\n• 대운 흐름: ${result.daeunDirection}(${result.daeunDirectionHanja}) · ${result.daeunStartAge}세 시작\n\n[총평]\n${result.totalSummary}`;

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('y', String(result.input.year));
    url.searchParams.set('m', String(result.input.month));
    url.searchParams.set('d', String(result.input.day));
    url.searchParams.set('h', String(result.input.hour));
    url.searchParams.set('g', result.input.gender);
    url.searchParams.set('c', result.input.calendarType);
    if (result.input.unknownTime) url.searchParams.set('ut', '1');
    else url.searchParams.delete('ut');
    if (result.input.name.trim()) url.searchParams.set('n', result.input.name.trim());
    else url.searchParams.delete('n');
    if ((result.input.nickname || '').trim()) {
      url.searchParams.set('nick', (result.input.nickname || '').trim());
    } else {
      url.searchParams.delete('nick');
    }
    return url.toString();
  };

  const handleCopy = async (type: 'link' | 'summary') => {
    const text = type === 'link' ? buildShareUrl() : shareSummaryText;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      onShareRecorded();
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      setCopiedType(null);
    }
  };

  const handleNativeShare = async () => {
    const url = buildShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `단청운담 | ${displayName}님의 심층 분석 결과`,
          text: shareSummaryText,
          url,
        });
        onShareRecorded();
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    await handleCopy('link');
  };

  const handleDownloadImageCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Hanji Ivory backdrop
    ctx.fillStyle = '#F6F4EF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dynamic Day Master & Yongsin Ohaeng glow accents
    const primaryGrad = ctx.createRadialGradient(180, 120, 20, 180, 120, 400);
    primaryGrad.addColorStop(0, atmosphere.dominantGlowRgba);
    primaryGrad.addColorStop(1, 'rgba(246, 244, 239, 0)');
    ctx.fillStyle = primaryGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const secondaryGrad = ctx.createRadialGradient(900, 140, 20, 900, 140, 400);
    secondaryGrad.addColorStop(0, atmosphere.yongsinGlowRgba);
    secondaryGrad.addColorStop(1, 'rgba(246, 244, 239, 0)');
    ctx.fillStyle = secondaryGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer frame
    ctx.strokeStyle = 'rgba(27, 34, 48, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    // Top accent rule
    const topBarGrad = ctx.createLinearGradient(36, 36, canvas.width - 36, 36);
    topBarGrad.addColorStop(0, atmosphere.dominantHex);
    topBarGrad.addColorStop(1, atmosphere.yongsinHex);
    ctx.fillStyle = topBarGrad;
    ctx.fillRect(36, 36, canvas.width - 72, 5);

    // Header text
    ctx.fillStyle = atmosphere.dominantHex;
    ctx.font = '600 20px "Noto Sans KR", sans-serif';
    ctx.fillText(`단청운담 | 丹靑運談 · ${atmosphere.themeTitleKo}`, 72, 92);

    ctx.fillStyle = '#1B2230';
    ctx.font = '700 36px "Gowun Batang", "Noto Serif KR", serif';
    ctx.fillText(`${displayName}님의 심층 분석 결과`, 72, 144);

    ctx.fillStyle = '#505C70';
    ctx.font = '400 18px "Noto Sans KR", sans-serif';
    ctx.fillText(
      `양력 ${solarDateLabel} · ${genderLabel} · ${result.ilganProfile.symbolTitle} (${result.ilganProfile.stemKo}·${result.ilganProfile.stemHanja})`,
      72,
      182
    );

    // Draw 4 Pillar Cards
    const startX = 72;
    const gap = 24;
    const cardW = (canvas.width - 144 - gap * 3) / 4;
    const startY = 225;
    const cardH = 320;

    orderedPillars.forEach((p, idx) => {
      const x = startX + idx * (cardW + gap);
      ctx.fillStyle = p.key === 'day' ? '#FCFBF8' : '#EEEBE3';
      ctx.strokeStyle = p.key === 'day' ? '#4B89C7' : 'rgba(27, 34, 48, 0.16)';
      ctx.lineWidth = p.key === 'day' ? 2.5 : 1.5;
      ctx.fillRect(x, startY, cardW, cardH);
      ctx.strokeRect(x, startY, cardW, cardH);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#505C70';
      ctx.font = '600 18px "Noto Sans KR", sans-serif';
      ctx.fillText(`${p.labelKo} (${p.labelHanja})`, x + cardW / 2, startY + 36);

      if (p.isUnknown) {
        ctx.fillStyle = '#505C70';
        ctx.font = '700 42px "Gowun Batang", serif';
        ctx.fillText('未詳', x + cardW / 2, startY + 175);
        ctx.font = '400 16px "Noto Sans KR", sans-serif';
        ctx.fillText('시간 모름', x + cardW / 2, startY + 215);
      } else {
        ctx.fillStyle = '#4B89C7';
        ctx.font = '600 17px "Noto Sans KR", sans-serif';
        ctx.fillText(p.key === 'day' ? '나 (Master)' : p.stemTenGod, x + cardW / 2, startY + 76);

        ctx.fillStyle = '#1B2230';
        ctx.font = '700 58px "Gowun Batang", serif';
        ctx.fillText(p.stemHanja, x + cardW / 2, startY + 148);
        ctx.font = '500 17px "Noto Sans KR", sans-serif';
        ctx.fillText(`${p.stemKo} · ${OHAENG_META[p.stemOhaeng].ko}(${OHAENG_META[p.stemOhaeng].hanja})`, x + cardW / 2, startY + 178);

        ctx.font = '700 58px "Gowun Batang", serif';
        ctx.fillText(p.branchHanja, x + cardW / 2, startY + 245);
        ctx.font = '500 17px "Noto Sans KR", sans-serif';
        ctx.fillText(`${p.branchKo} · ${OHAENG_META[p.branchOhaeng].ko}(${OHAENG_META[p.branchOhaeng].hanja})`, x + cardW / 2, startY + 275);

        ctx.fillStyle = '#505C70';
        ctx.font = '500 16px "Noto Sans KR", sans-serif';
        ctx.fillText(p.branchTenGod, x + cardW / 2, startY + 305);
      }
      ctx.textAlign = 'left';
    });

    // Bottom summary strip
    ctx.fillStyle = '#1B2230';
    ctx.font = '600 18px "Noto Sans KR", sans-serif';
    ctx.fillText(
      `대운: ${result.daeunDirection}(${result.daeunDirectionHanja}) · ${result.daeunStartAge}세 시작   |   오늘의 일진: ${result.todayFortune.todayPillarText}`,
      72,
      610
    );
    ctx.fillStyle = '#505C70';
    ctx.font = '400 15px "Noto Sans KR", sans-serif';
    ctx.fillText('단청운담(丹靑運談) — 한지 위에 청자와 노을빛으로 새긴 만세력 기록', 72, 648);

    const link = document.createElement('a');
    link.download = `단청운담_${displayName}_사주원국.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    setCopiedType('image');
    onShareRecorded();
    setTimeout(() => setCopiedType(null), 2200);
  };

  const encodedShareUrl = encodeURIComponent(typeof window !== 'undefined' ? buildShareUrl() : '');
  const encodedShareText = encodeURIComponent(
    `단청운담(丹靑運談) — ${displayName}님의 일간은 '${result.ilganProfile.symbolTitle}'입니다.`
  );

  return (
    <section id="manseoryeok-section" className="mx-auto max-w-[1200px] px-4 sm:px-5 py-6 md:px-8">
      <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-4 sm:p-6 md:p-8">
        {/* Top Result Identity & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <DancheongSeal
              text={`${result.pillars.day.stemHanja}${result.pillars.day.branchHanja}命式`}
              size={48}
            />
            <div>
              <h2 className="font-display text-xl sm:text-2xl md:text-[1.7rem] font-bold text-[var(--text-hanji)]">
                {displayName}님의 심층 분석 결과
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs md:text-sm text-[var(--text-muted)]">
                <span>{genderLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {result.resolvedSolar.wasConvertedFromLunar
                    ? `음력 ${result.input.year}.${result.input.month}.${result.input.day} → 양력 ${solarDateLabel}`
                    : `양력 ${solarDateLabel}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{result.birthContext.age}세</span>
                <span aria-hidden="true">·</span>
                <span>
                  {result.input.unknownTime
                    ? '시주 미상'
                    : `${String(result.input.hour).padStart(2, '0')}시 ${String(result.input.minute).padStart(2, '0')}분`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[var(--accent-crimson)]">
                  대운 {result.daeunDirection}({result.daeunDirectionHanja}) {result.daeunStartAge}세
                </span>
              </div>
              <p className="mt-1.5 text-[11px] sm:text-xs text-[var(--text-muted)] break-keep">
                <strong className="font-semibold text-[var(--text-hanji)]">원국 화폭 무드</strong>{' '}
                · {atmosphere.atmosphereSummaryKo}
              </p>
            </div>
          </div>

          {/* Save / Share / Retry Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadImageCard}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedType === 'image' ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              )}
              <span>{copiedType === 'image' ? '이미지 저장됨' : '이미지 저장'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('summary')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedType === 'summary' ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              )}
              <span>{copiedType === 'summary' ? '텍스트 복사됨' : '텍스트 복사'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              <span>{copiedType === 'link' ? '링크 복사됨' : '공유하기'}</span>
            </button>

            <a
              href={`https://twitter.com/intent/tweet?text=${encodedShareText}&url=${encodedShareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onShareRecorded}
              className="inline-flex items-center px-2.5 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0"
            >
              X
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onShareRecorded}
              className="inline-flex items-center px-2.5 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0"
            >
              FB
            </a>

            {allowEdit && (
              <button
                type="button"
                onClick={onRetryInput}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[var(--accent-jade)] text-xs font-semibold text-[var(--accent-on-secondary)] hover:brightness-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>내 사주 명식 수정하기</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Pillar Manseoryeok Table (시주 Hour | 일주 Day | 월주 Month | 년주 Year) */}
        <div className="relative z-10 mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base md:text-lg font-bold text-[var(--text-hanji)]">
              사주 원국표 · 四柱元局 (시주 | 일주 | 월주 | 년주)
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              일간(일주 천간)은 <strong className="text-[var(--accent-crimson)]">나 (Master)</strong> 기준
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-3.5">
            {orderedPillars.map((pillar) => {
              const stemMeta = OHAENG_META[pillar.stemOhaeng];
              const branchMeta = OHAENG_META[pillar.branchOhaeng];
              const isDayPillar = pillar.key === 'day';

              return (
                <div
                  key={pillar.key}
                  className={`min-w-0 rounded-md border p-2 sm:p-4 flex flex-col items-center text-center transition-colors ${
                    isDayPillar
                      ? 'border-[var(--accent-crimson)] bg-[var(--surface-ink)] ring-1 ring-[var(--accent-crimson)]/25'
                      : 'border-[var(--border-ink)] bg-[var(--surface-inset)]/65'
                  }`}
                >
                  {/* Column Header */}
                  <div className="pb-2 w-full border-b border-[var(--border-subtle)]">
                    <div className="text-[11px] sm:text-xs font-semibold text-[var(--text-hanji)]">
                      {pillar.labelKo}{' '}
                      <span className="hidden sm:inline font-normal text-[var(--text-muted)]">
                        {pillar.labelHanja}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      {pillarSubLabels[pillar.key]}
                    </div>
                  </div>

                  {pillar.isUnknown ? (
                    <div className="py-10 sm:py-12 flex flex-col items-center justify-center text-center">
                      <span className="font-display text-xl sm:text-2xl text-[var(--text-muted)]/60">
                        未詳
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] mt-2">시간 모름</span>
                    </div>
                  ) : (
                    <>
                      {/* Top Ten God (or 나 Master for Day Stem) */}
                      <div className="mt-2.5 min-h-[1.25rem] flex items-center justify-center">
                        {isDayPillar ? (
                          <span className="text-[11px] sm:text-xs font-bold text-[var(--accent-crimson)]">
                            나 (Master)
                          </span>
                        ) : (
                          <span className="text-[11px] sm:text-xs font-semibold text-[var(--text-hanji)]">
                            {pillar.stemTenGod}
                            <span className="hidden md:inline font-normal text-[var(--text-muted)] ml-1">
                              ({pillar.stemTenGodHanja})
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Stem Row (천간) */}
                      <div
                        className="mt-1.5 w-full rounded py-2.5 sm:py-3.5 px-1 border border-[var(--border-subtle)] flex flex-col items-center"
                        style={{ backgroundColor: stemMeta.bgTint }}
                      >
                        <span
                          className="font-display font-bold leading-none"
                          style={{
                            color: stemMeta.textHex,
                            fontSize: 'clamp(1.45rem, 5vw, 2.35rem)',
                          }}
                        >
                          {pillar.stemHanja}
                        </span>
                        <div className="mt-1.5 flex items-center justify-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs text-[var(--text-hanji)]">
                          <span className="font-semibold">{pillar.stemKo}</span>
                          <span className="opacity-50">·</span>
                          <span
                            className="inline-flex items-center gap-0.5 font-medium"
                            style={{ color: stemMeta.textHex }}
                          >
                            <OhaengEmblem ohaeng={pillar.stemOhaeng} className="w-3 h-3 hidden sm:inline" />
                            <span>
                              {stemMeta.ko}({stemMeta.hanja})
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Branch Row (지지) */}
                      <div
                        className="mt-1.5 sm:mt-2 w-full rounded py-2.5 sm:py-3.5 px-1 border border-[var(--border-subtle)] flex flex-col items-center"
                        style={{ backgroundColor: branchMeta.bgTint }}
                      >
                        <span
                          className="font-display font-bold leading-none"
                          style={{
                            color: branchMeta.textHex,
                            fontSize: 'clamp(1.45rem, 5vw, 2.35rem)',
                          }}
                        >
                          {pillar.branchHanja}
                        </span>
                        <div className="mt-1.5 flex items-center justify-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs text-[var(--text-hanji)]">
                          <span className="font-semibold">{pillar.branchKo}</span>
                          <span className="opacity-50">·</span>
                          <span
                            className="inline-flex items-center gap-0.5 font-medium"
                            style={{ color: branchMeta.textHex }}
                          >
                            <OhaengEmblem ohaeng={pillar.branchOhaeng} className="w-3 h-3 hidden sm:inline" />
                            <span>
                              {branchMeta.ko}({branchMeta.hanja})
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Bottom Ten God (지지 십성) */}
                      <div className="mt-2 text-[11px] sm:text-xs text-[var(--text-muted)] font-medium">
                        {pillar.branchTenGod}
                        <span className="hidden md:inline opacity-75 ml-1 font-normal">
                          ({pillar.branchTenGodHanja})
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Contact & Benefit Delivery Readiness Strip */}
        {result.input.phoneNumber && (
          <div className="mt-6 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/65 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--text-hanji)]">
                <Phone className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                <span>
                  결과 링크 발송 준비 ({result.input.phoneNumber})
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-crimson)]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>발송 대기 · 시뮬레이션 상태</span>
              </span>
            </div>

            <div className="text-xs text-[var(--text-muted)] space-y-1 leading-relaxed">
              <p>
                <strong className="text-[var(--text-hanji)]">신청 안내:</strong>{' '}
                {summarizeBenefits(result.input.contactBenefits).join(' · ')}
              </p>
              <p>
                <strong className="text-[var(--text-hanji)]">동의 내역:</strong>{' '}
                개인정보 수집 및 이용 동의(필수) 완료 · 광고성 정보 수신{' '}
                {result.input.contactConsent?.marketingOptionalAgreed ? '동의함' : '미동의 (기본 결과 안내만 발송)'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
