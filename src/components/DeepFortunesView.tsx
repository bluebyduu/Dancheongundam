import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Coins,
  Compass,
  Edit3,
  GitBranch,
  Heart,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DancheongSeal } from '@/src/components/DancheongMotifs';
import type {
  DeepFortuneReport,
  FortuneCategoryKey,
  SajuResult,
} from '@/src/types/saju';
import {
  FORTUNE_CATEGORIES,
  analyzeMyeongriStructure,
  buildDeepFortuneReport,
  fetchAiDeepFortuneReport,
} from '@/src/utils/deepFortunes';
import { applyDisplayHonorific, getDisplayName } from '@/src/utils/nameDisplay';
import { OHAENG_META } from '@/src/utils/sajuEngine';
import { buildSajuVisualAtmosphere } from '@/src/utils/sajuVisualTheme';

interface DeepFortunesViewProps {
  result: SajuResult;
  initialCategory?: FortuneCategoryKey;
  allowEdit?: boolean;
  onCategoryChange?: (category: FortuneCategoryKey) => void;
  onBackToResult: () => void;
  onOpenEditModal: () => void;
}

const CATEGORY_ICONS: Record<FortuneCategoryKey, typeof Compass> = {
  lifetime: Compass,
  wealth: Coins,
  career: Briefcase,
  love: Heart,
  marriage: Users,
  health: Activity,
  relationships: GitBranch,
};

export function DeepFortunesView({
  result,
  initialCategory = 'lifetime',
  allowEdit = true,
  onCategoryChange,
  onBackToResult,
  onOpenEditModal,
}: DeepFortunesViewProps) {
  const [activeCategory, setActiveCategory] = useState<FortuneCategoryKey>(initialCategory);
  const [reportCache, setReportCache] = useState<Partial<Record<FortuneCategoryKey, DeepFortuneReport>>>({});
  const [aiEnhancing, setAiEnhancing] = useState(false);
  const reportContainerRef = useRef<HTMLDivElement | null>(null);

  // Build stable signature for the current SajuResult so cache resets when birth info changes
  const resultSignature = useMemo(() => {
    const inp = result.input;
    return `${inp.name}|${inp.gender}|${inp.calendarType}|${inp.year}-${inp.month}-${inp.day}|${inp.hour}:${inp.minute}|${inp.unknownTime}`;
  }, [result]);

  useEffect(() => {
    setReportCache({});
  }, [resultSignature]);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  // Immediately available built-in report + background AI enhancement when server key exists
  useEffect(() => {
    if (reportCache[activeCategory]?.isAiEnhanced) return;

    let cancelled = false;
    setAiEnhancing(true);

    fetchAiDeepFortuneReport(result, activeCategory).then((fetched) => {
      if (cancelled) return;
      setReportCache((prev) => ({
        ...prev,
        [activeCategory]: fetched,
      }));
      setAiEnhancing(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activeCategory, result, resultSignature]);

  const realName = result.input.name.trim();
  const displayName = getDisplayName(result.input);
  const structure = useMemo(() => analyzeMyeongriStructure(result), [result]);
  const atmosphere = useMemo(() => buildSajuVisualAtmosphere(result), [result]);

  const rawReport = useMemo(
    () => reportCache[activeCategory] || buildDeepFortuneReport(result, activeCategory),
    [reportCache, activeCategory, result]
  );

  // Enforce realName vs nickname display separation across every rendered text
  const h = (text: string) => applyDisplayHonorific(text, realName, displayName);

  const handleSelectCategory = (key: FortuneCategoryKey) => {
    setActiveCategory(key);
    onCategoryChange?.(key);
    setTimeout(() => {
      reportContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const currentIdx = FORTUNE_CATEGORIES.findIndex((c) => c.key === activeCategory);
  const prevCat = currentIdx > 0 ? FORTUNE_CATEGORIES[currentIdx - 1] : null;
  const nextCat =
    currentIdx >= 0 && currentIdx < FORTUNE_CATEGORIES.length - 1
      ? FORTUNE_CATEGORIES[currentIdx + 1]
      : null;

  const ActiveIcon = CATEGORY_ICONS[activeCategory];

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-5 pt-6 pb-12 md:px-8 space-y-6">
      {/* Top Hub Summary & Structural Anchor */}
      <div
        className="relative overflow-hidden rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-7"
        style={{ backgroundImage: atmosphere.cardAuraGradient }}
      >
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <img
            src={atmosphere.artworkUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute right-0 top-0 h-56 w-80 object-cover opacity-[0.1] [mask-image:radial-gradient(ellipse_at_85%_18%,black_0%,transparent_75%)]"
          />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-start gap-3.5 min-w-0">
            <DancheongSeal
              text={`${result.pillars.day.stemHanja}${result.pillars.day.branchHanja}運`}
              size={46}
              className="shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--accent-crimson)]">
                분야별 정밀 명리 상담실 · 七大運勢
              </p>
              <h1 className="font-display text-xl sm:text-2xl md:text-[1.75rem] font-bold text-[var(--text-hanji)] mt-1">
                {displayName}님의 다양한 운세 상세 풀이
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                일간{' '}
                <strong className="text-[var(--text-hanji)]">
                  {result.ilganProfile.stemKo}({result.ilganProfile.stemHanja})
                </strong>{' '}
                · 월지{' '}
                <strong className="text-[var(--text-hanji)]">
                  {result.pillars.month.branchKo}({result.pillars.month.branchHanja})
                </strong>{' '}
                · <strong className="text-[var(--accent-crimson)]">{structure.strengthLabel}</strong> · 용신{' '}
                <strong className="text-[var(--text-hanji)]">
                  {OHAENG_META[structure.yongsin].ko}({OHAENG_META[structure.yongsin].hanja})
                </strong>{' '}
                구조를 근거로 7가지 영역을 깊이 풀어냅니다.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToResult}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>원국표 · 기본 요약</span>
            </button>
            {allowEdit && (
              <button
                type="button"
                onClick={onOpenEditModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--accent-crimson)] text-xs font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>내 사주 명식 수정하기</span>
              </button>
            )}
          </div>
        </div>

        {/* 7-Topic Navigation Grid */}
        <div className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {FORTUNE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.key];
            const isSelected = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleSelectCategory(cat.key)}
                aria-current={isSelected ? 'page' : undefined}
                className={`text-left rounded-md border p-3.5 transition-all cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson)] text-[var(--accent-on-primary)] shadow-sm'
                    : 'border-[var(--border-ink)] bg-[var(--surface-inset)]/65 text-[var(--text-hanji)] hover:border-[var(--accent-crimson)]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-white/18 text-[var(--accent-on-primary)]'
                      : 'bg-[var(--surface-ink)] border border-[var(--border-subtle)] text-[var(--accent-crimson)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] opacity-80 font-tabular">
                    <span>{cat.numberLabel}</span>
                    <span>·</span>
                    <span className="truncate">{cat.hanjaTitle}</span>
                  </div>
                  <p className="font-display text-sm font-bold mt-0.5 leading-snug">
                    {cat.shortTitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Detailed Consultation Report */}
      <div
        ref={reportContainerRef}
        className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-7 md:p-9 space-y-8"
      >
        {/* Report Title & Structural Basis */}
        <div className="pb-6 border-b border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] flex items-center justify-center text-[var(--accent-crimson)] shrink-0 mt-0.5">
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--accent-crimson)]">
                  {rawReport.hanjaTitle}
                </p>
                <h2 className="font-display text-xl sm:text-2xl md:text-[1.65rem] font-bold text-[var(--text-hanji)] mt-0.5">
                  {rawReport.title}
                </h2>
              </div>
            </div>

            {rawReport.isAiEnhanced ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[var(--accent-crimson)]/40 bg-[var(--surface-inset)] text-[11px] font-medium text-[var(--accent-crimson)] shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
                <span>심층 명리 AI 정밀 보강 완료</span>
              </span>
            ) : aiEnhancing ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-[11px] text-[var(--text-muted)] shrink-0">
                <Sparkles className="w-3.5 h-3.5 animate-pulse text-[var(--accent-crimson)]" />
                <span>원국 정밀 분석 중...</span>
              </span>
            ) : null}
          </div>

          <p className="text-sm sm:text-base leading-[1.85] text-[var(--text-hanji)] font-medium">
            {h(rawReport.summaryLead)}
          </p>

          {/* Rectangular Structural Basis Tags (Zero-Pill Rule) */}
          <div className="flex flex-wrap gap-2 pt-1">
            {rawReport.basisTags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)]/80 text-xs text-[var(--text-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Term Guides (3-Step Explanation Structure: 명리 용어 -> 쉬운 말 -> 현실 발현) */}
        <div className="space-y-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)]">
              이 분야를 이해하는 핵심 명리 용어 3단 길잡이
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {rawReport.termGuides.map((guide) => (
              <div
                key={guide.term}
                className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 p-4 sm:p-5 space-y-3"
              >
                <h4 className="font-display text-sm sm:text-base font-bold text-[var(--accent-crimson)] pb-2 border-b border-[var(--border-subtle)]">
                  {guide.term}
                </h4>
                <div className="space-y-2.5 text-xs leading-[1.75] text-[var(--text-muted)]">
                  <p>
                    <strong className="text-[var(--text-hanji)]">① 명리 용어 뜻:</strong>{' '}
                    {h(guide.myeongriDef)}
                  </p>
                  <p>
                    <strong className="text-[var(--text-hanji)]">② 쉬운 일상 해석:</strong>{' '}
                    {h(guide.plainMeaning)}
                  </p>
                  <p>
                    <strong className="text-[var(--text-hanji)]">③ 내 삶에서의 발현:</strong>{' '}
                    {h(guide.lifeManifestation)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 1: 타고난 구조와 명리적 근거 */}
        <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center gap-2 text-[var(--accent-crimson)]">
            <Layers className="w-4 h-4 shrink-0" />
            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)]">
              {h(rawReport.structureSection.title)}
            </h3>
          </div>
          <div className="space-y-3">
            {rawReport.structureSection.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-sm md:text-[15px] leading-[1.9] text-[var(--text-hanji)]"
              >
                {h(p)}
              </p>
            ))}
          </div>
        </div>

        {/* Section 2: 세부 항목별 심층 풀이 */}
        <div className="space-y-4">
          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)]">
            세부 항목별 심층 풀이 · 細部解說
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rawReport.detailedSubsections.map((sub) => (
              <div
                key={sub.title}
                className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/45 p-5 sm:p-6 flex flex-col gap-2.5"
              >
                <div className="pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[11px] font-medium text-[var(--accent-crimson)]">
                    {h(sub.subtitle)}
                  </span>
                  <h4 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)] mt-0.5">
                    {h(sub.title)}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm leading-[1.88] text-[var(--text-hanji)]/90 whitespace-pre-line">
                  {h(sub.body)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3 & 4: 주의 패턴 + 핵심 실행 전략 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[var(--ohaeng-fire-text)] pb-2.5 border-b border-[var(--border-subtle)]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)]">
                {h(rawReport.cautionPatterns.title)}
              </h3>
            </div>
            <div className="space-y-4">
              {rawReport.cautionPatterns.items.map((item) => (
                <div key={item.heading} className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--text-hanji)]">
                    · {h(item.heading)}
                  </h4>
                  <p className="text-xs sm:text-sm leading-[1.8] text-[var(--text-muted)]">
                    {h(item.detail)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[var(--accent-crimson)]/45 bg-[var(--surface-ink)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[var(--accent-crimson)] pb-2.5 border-b border-[var(--border-subtle)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-hanji)]">
                {h(rawReport.actionStrategies.title)}
              </h3>
            </div>
            <div className="space-y-4">
              {rawReport.actionStrategies.items.map((item) => (
                <div key={item.heading} className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--text-hanji)]">
                    · {h(item.heading)}
                  </h4>
                  <p className="text-xs sm:text-sm leading-[1.8] text-[var(--text-muted)]">
                    {h(item.detail)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Category Switcher */}
        <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {prevCat ? (
            <button
              type="button"
              onClick={() => handleSelectCategory(prevCat.key)}
              className="inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 text-[var(--accent-crimson)]" />
              <span>이전: {prevCat.shortTitle}</span>
            </button>
          ) : (
            <div />
          )}

          {nextCat && (
            <button
              type="button"
              onClick={() => handleSelectCategory(nextCat.key)}
              className="inline-flex items-center justify-center sm:justify-end gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] cursor-pointer"
            >
              <span>다음: {nextCat.shortTitle}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
