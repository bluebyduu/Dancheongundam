import {
  Activity,
  Briefcase,
  Coins,
  Compass,
  Heart,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import { OhaengEmblem } from '@/src/components/DancheongMotifs';
import { SpousePortraitSection } from '@/src/components/SpousePortraitSection';
import type { OhaengStat, SajuResult } from '@/src/types/saju';
import { applyDisplayHonorific, getDisplayName } from '@/src/utils/nameDisplay';
import { OHAENG_META } from '@/src/utils/sajuEngine';

interface SajuAnalysisTabsProps {
  result: SajuResult;
  isPreviewMode?: boolean;
  onRequestSignUp?: () => void;
  onRequestLogin?: () => void;
}

type AnalysisTab = 'basic' | 'ohaeng' | 'geunmyo' | 'daeun';

function OhaengRadarChart({ stats }: { stats: OhaengStat[] }) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 92;
  const maxScale = 5;
  const levels = [1, 2, 3, 4, 5];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
    const clamped = Math.min(maxScale, Math.max(0.25, value));
    const r = (clamped / maxScale) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const getAxisPoint = (index: number, radiusRatio = 1) => {
    const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
    const r = maxRadius * radiusRatio;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPoints = stats.map((s, idx) => getPoint(idx, s.count));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[280px] h-auto select-none"
        role="img"
        aria-label="오행 균형 레이더 차트 (목, 화, 토, 금, 수)"
      >
        {/* Concentric Pentagon Web (0~5 Scale) */}
        {levels.map((lvl) => {
          const pts = Array.from({ length: 5 }, (_, idx) => {
            const p = getAxisPoint(idx, lvl / maxScale);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill={lvl === 5 ? 'var(--surface-ink)' : 'none'}
              fillOpacity={lvl === 5 ? 0.5 : 0}
              stroke="var(--border-ink)"
              strokeWidth={lvl === 5 ? '1.2' : '0.8'}
              strokeDasharray={lvl < 5 ? '3 3' : undefined}
            />
          );
        })}

        {/* Axis Spokes */}
        {Array.from({ length: 5 }, (_, idx) => {
          const p = getAxisPoint(idx, 1);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="var(--border-ink)"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Duotone Data Polygon */}
        <polygon
          points={polygonPoints}
          fill="var(--accent-crimson)"
          fillOpacity="0.24"
          stroke="var(--accent-crimson)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Vertex Dots */}
        {dataPoints.map((p, idx) => (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r="4.5"
            fill="var(--accent-jade)"
            stroke="var(--surface-ink)"
            strokeWidth="1.5"
          />
        ))}

        {/* Axis Labels */}
        {stats.map((s, idx) => {
          const labelPos = getAxisPoint(idx, 1.24);
          return (
            <g key={s.key}>
              <text
                x={labelPos.x}
                y={labelPos.y - 4}
                textAnchor="middle"
                fill="var(--text-hanji)"
                fontSize="12.5"
                fontWeight="700"
                className="font-display"
              >
                {s.labelKo}({s.labelHanja})
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y + 11}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10.5"
                className="font-tabular"
              >
                {s.count}자
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-[11px] text-[var(--text-muted)] mt-1">
        오행 분포 0 ~ 5 척도 (청자블루 · 노을핑크 균형도)
      </p>
    </div>
  );
}

export function SajuAnalysisTabs({
  result,
  isPreviewMode = false,
  onRequestSignUp,
  onRequestLogin,
}: SajuAnalysisTabsProps) {
  const [activeTab, setActiveTab] = useState<AnalysisTab>('basic');

  const ilganMeta = OHAENG_META[result.ilganProfile.ohaeng];
  const realName = result.input.name.trim();
  const displayName = getDisplayName(result.input);
  const shownTotalSummary = applyDisplayHonorific(result.totalSummary, realName, displayName);
  const shownPersonalityDeep = applyDisplayHonorific(result.personalityDeep, realName, displayName);
  const shownDaewoonTrend = applyDisplayHonorific(result.daewoonTrend, realName, displayName);

  const tabs: Array<{ id: AnalysisTab; label: string }> = [
    { id: 'basic', label: '기본 해석' },
    { id: 'ohaeng', label: '오행 & 십성' },
    { id: 'geunmyo', label: '인생의 흐름 (근묘화실)' },
    { id: 'daeun', label: '대운 (10년 주기)' },
  ];

  return (
    <section id="analysis-section" className="mx-auto max-w-[1200px] px-4 sm:px-5 py-4 md:px-8">
      <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-4 sm:p-6 md:p-8">
        {/* Header + 4-Tab Navigation (Mobile-safe 2x2 grid -> Desktop flex) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[var(--text-hanji)]">
              사주 명리 심층 풀이 · 深層解說
            </h2>
            <p className="text-xs md:text-sm text-[var(--text-muted)] mt-1">
              {result.isAiEnhanced
                ? '만세력 원국 데이터와 심층 명리 리포트를 바탕으로 정성껏 갈무리한 풀이입니다.'
                : '정통 명리학 법칙과 오행·십성·대운 맥락을 바탕으로 풀어낸 심층 리포트입니다.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="심층 분석 탭"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2.5 sm:py-2 rounded text-xs font-medium transition-colors whitespace-nowrap text-center cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: 기본 해석 */}
        {activeTab === 'basic' && (
          <div className="mt-7 space-y-6">
            {/* ① 평생사주 총평 */}
            <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/65 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-crimson)] mb-2.5">
                <Sparkles className="w-4 h-4" />
                <span>① 평생사주 총평 · 總評</span>
              </div>
              <p className="text-sm md:text-[15px] leading-[1.9] text-[var(--text-hanji)]">
                {shownTotalSummary}
              </p>
            </div>

            {/* ② 오늘의 운세 */}
            <div className="rounded-md border border-[var(--accent-crimson)]/45 bg-[var(--surface-ink)] p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div className="flex items-start gap-2.5">
                  <Sun className="w-5 h-5 text-[var(--accent-crimson)] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-[var(--accent-crimson)]">
                      ② 오늘의 운세 · {result.todayFortune.dateLabel} · {result.todayFortune.todayPillarText}
                    </span>
                    <h3 className="font-display text-lg md:text-xl font-bold text-[var(--text-hanji)] mt-0.5">
                      {result.todayFortune.summaryTitle}
                    </h3>
                  </div>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="text-xs text-[var(--text-muted)] block">오늘의 조화 지수</span>
                  <span className="font-tabular text-xl font-bold text-[var(--accent-crimson)] tabular-nums">
                    {result.todayFortune.harmonyScore} / 100
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm md:text-[15px] leading-[1.85] text-[var(--text-hanji)]">
                {result.todayFortune.summaryText}
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-2 text-xs font-medium text-[var(--ohaeng-fire-text)]">
                <Compass className="w-4 h-4 shrink-0" />
                <span>오늘의 처세: {result.todayFortune.actionTip}</span>
              </div>
            </div>

            {/* ③ 핵심 성향 및 인품 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/65 p-5 sm:p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-medium text-[var(--accent-crimson)]">
                    ③ 핵심 성향 · 일간(日干) 상징
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold"
                    style={{ color: ilganMeta.textHex }}
                  >
                    <OhaengEmblem ohaeng={result.ilganProfile.ohaeng} className="w-4 h-4" />
                    <span>
                      {ilganMeta.ko}({ilganMeta.hanja})
                    </span>
                  </span>
                </div>

                <div className="py-5 flex items-center gap-4">
                  <div
                    className="w-18 h-18 sm:w-20 sm:h-20 rounded-md border border-[var(--border-ink)] flex flex-col items-center justify-center shrink-0"
                    style={{ backgroundColor: ilganMeta.bgTint }}
                  >
                    <span
                      className="font-display text-3xl sm:text-4xl font-bold leading-none"
                      style={{ color: ilganMeta.textHex }}
                    >
                      {result.ilganProfile.stemHanja}
                    </span>
                    <span className="text-xs text-[var(--text-hanji)] mt-1">
                      {result.ilganProfile.stemKo}일간
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-hanji)]">
                      {result.ilganProfile.symbolTitle}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[var(--accent-crimson)] mt-1">
                      {result.ilganProfile.keyword}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-subtle)] leading-relaxed">
                  {displayName}님의 타고난 기질을 자연의 비유로 풀어낸 본연의 모습입니다.
                </p>
              </div>

              <div className="lg:col-span-7 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/45 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-base font-bold text-[var(--text-hanji)] mb-2.5">
                    성향과 인품 깊이 보기 · 本性
                  </h4>
                  <p className="text-sm md:text-[15px] leading-[1.85] text-[var(--text-hanji)]">
                    {shownPersonalityDeep}
                  </p>
                </div>
              </div>
            </div>

            {/* ④ 3열 카드 그리드: 재물운 전략 / 사회적 적성 / 애정운 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[var(--accent-crimson)] mb-3">
                  <Coins className="w-4 h-4 shrink-0" />
                  <h4 className="font-display text-base font-bold text-[var(--text-hanji)]">
                    재물운 전략 · 財物運
                  </h4>
                </div>
                <p className="text-xs md:text-sm leading-[1.8] text-[var(--text-muted)]">
                  {result.wealthFortune}
                </p>
              </div>

              <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[var(--accent-crimson)] mb-3">
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <h4 className="font-display text-base font-bold text-[var(--text-hanji)]">
                    사회적 적성 · 職業適性
                  </h4>
                </div>
                <p className="text-xs md:text-sm leading-[1.8] text-[var(--text-muted)]">
                  {result.socialAnalysis}
                </p>
              </div>

              <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[var(--ohaeng-fire-text)] mb-3">
                    <Heart className="w-4 h-4 shrink-0" />
                    <h4 className="font-display text-base font-bold text-[var(--text-hanji)]">
                      애정운 · 愛情運
                    </h4>
                  </div>
                  <p className="text-xs md:text-sm leading-[1.8] text-[var(--text-muted)]">
                    {result.loveFortune}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('spouse-portrait-section')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="self-start text-xs font-semibold text-[var(--accent-crimson)] hover:underline cursor-pointer"
                >
                  ↓ 아래에서 내 미래 배우자 얼굴 만들기
                </button>
              </div>
            </div>

            {/* 연애운 영역 바로 아래 '내 미래 배우자 얼굴 만들기' */}
            <SpousePortraitSection
              result={result}
              sectionId="spouse-portrait-section"
              isPreviewMode={isPreviewMode}
              onRequestSignUp={onRequestSignUp}
              onRequestLogin={onRequestLogin}
            />

            {/* ⑤ 건강 & 체질 분석 */}
            <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[var(--ohaeng-wood-text)] mb-2.5">
                <Activity className="w-4 h-4 shrink-0" />
                <h4 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  건강 & 체질 분석 · 五行養生
                </h4>
              </div>
              <p className="text-sm leading-[1.85] text-[var(--text-muted)]">
                {result.healthAnalysis}
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: 오행 & 십성 */}
        {activeTab === 'ohaeng' && (
          <div className="mt-7 space-y-6">
            {/* ① Radar Chart + ② Balance Analysis & Custom Advice */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 p-5 sm:p-6">
                <OhaengRadarChart stats={result.ohaengStats} />
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 p-5 sm:p-6">
                  <h3 className="font-display text-base font-bold text-[var(--text-hanji)] mb-2">
                    오행 밸런스 분석 · 五行均衡
                  </h3>
                  <p className="text-sm leading-[1.8] text-[var(--text-hanji)]">
                    {result.balanceText}
                  </p>
                  <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
                    <p className="text-xs font-semibold text-[var(--accent-crimson)] mb-1.5">
                      맞춤 조화 조언 · 調候
                    </p>
                    <p className="text-xs md:text-sm leading-[1.8] text-[var(--text-muted)]">
                      {result.ohaengAdvice}
                    </p>
                  </div>
                </div>

                {/* Ten Gods Summary Strip */}
                <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/45 p-5">
                  <h4 className="font-display text-sm font-bold text-[var(--text-hanji)] mb-3">
                    원국 내 십성(十星) 분포 요약
                  </h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
                    {Object.entries(result.tenGodCounts).map(([god, cnt]) => (
                      <span key={god} className="tabular-nums">
                        <strong className="text-[var(--text-hanji)]">{god}</strong> {cnt}개
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ③ 목·화·토·금·수 상세 비율(%) 카드 5종 */}
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-hanji)] mb-3">
                오행별 상세 비율 · 五行明細
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {result.ohaengStats.map((stat) => {
                  const meta = OHAENG_META[stat.key];
                  return (
                    <div
                      key={stat.key}
                      className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/55 p-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-display text-base font-bold text-[var(--text-hanji)]">
                            <span style={{ color: meta.textHex }}>
                              <OhaengEmblem ohaeng={stat.key} className="w-4 h-4" />
                            </span>
                            <span>
                              {stat.labelKo}({stat.labelHanja})
                            </span>
                          </div>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: meta.textHex }}
                          >
                            {stat.status}
                          </span>
                        </div>

                        <div className="mt-3 flex items-baseline justify-between">
                          <span
                            className="font-tabular text-2xl font-bold tabular-nums"
                            style={{ color: meta.textHex }}
                          >
                            {stat.percentage}%
                          </span>
                          <span className="font-tabular text-xs text-[var(--text-muted)] tabular-nums">
                            {stat.count}글자
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full rounded-sm bg-[var(--surface-ink)] overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${Math.max(stat.percentage, stat.count > 0 ? 8 : 0)}%`,
                              backgroundColor: meta.colorVar,
                            }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] space-y-1">
                        <p>{stat.elementTrait}</p>
                        <p className="opacity-85">장기: {stat.organFocus}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 인생의 흐름 (근묘화실 세로 타임라인) */}
        {activeTab === 'geunmyo' && (
          <div className="mt-7 relative pl-6 sm:pl-8 space-y-5">
            {/* Vertical Timeline Spine */}
            <div
              className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-px bg-gradient-to-b from-[var(--accent-crimson)] via-[var(--accent-jade)] to-[var(--accent-crimson)]/40"
              aria-hidden="true"
            />

            {result.geunmyohwasil.map((stage, idx) => (
              <div key={stage.periodKey} className="relative">
                {/* Timeline Node Dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.35rem] sm:-left-[1.55rem] top-6 w-3 h-3 rounded-full border-2 border-[var(--surface-ink)] bg-[var(--accent-crimson)]"
                />

                <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2.5">
                      <span className="font-tabular text-xs font-semibold text-[var(--accent-crimson)] tabular-nums">
                        0{idx + 1} · {stage.stageHanja}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">·</span>
                      <span className="text-xs font-medium text-[var(--ohaeng-fire-text)]">
                        {stage.tenGodSummary}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[var(--surface-ink)] border border-[var(--border-ink)] font-display text-xs font-bold text-[var(--text-hanji)]">
                      {stage.pillarText}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[var(--text-hanji)] mt-3.5">
                    {stage.stageName}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.85] text-[var(--text-muted)]">
                    {stage.interpretation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: 대운 (10년 주기 8주기 상세 카드 리스트) */}
        {activeTab === 'daeun' && (
          <div className="mt-7 space-y-6">
            {/* ① 대운의 흐름과 방향성 총평 */}
            <div className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/65 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <h3 className="font-display text-base md:text-lg font-bold text-[var(--text-hanji)]">
                  ① 대운 방향성 및 흐름 총평 · 大運總評
                </h3>
                <span className="text-xs font-semibold text-[var(--accent-crimson)] tabular-nums">
                  {result.daeunDirection} ({result.daeunDirectionHanja}) · 대운수 {result.daeunStartAge}세
                </span>
              </div>
              <p className="mt-3.5 text-sm md:text-[15px] leading-[1.85] text-[var(--text-hanji)]">
                {shownDaewoonTrend}
              </p>
            </div>

            {/* ② 10년 단위 8주기(80년) 대운 상세 카드 리스트 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.daeunCycles.map((cycle, idx) => {
                const isCurrent = idx === result.birthContext.currentDaeunIndex;
                const stemMeta = OHAENG_META[cycle.stemOhaeng];
                const branchMeta = OHAENG_META[cycle.branchOhaeng];

                return (
                  <div
                    key={cycle.index}
                    className={`rounded-md border p-5 transition-colors ${
                      isCurrent
                        ? 'border-[var(--accent-crimson)] bg-[var(--surface-ink)] ring-1 ring-[var(--accent-crimson)]/30'
                        : 'border-[var(--border-ink)] bg-[var(--surface-inset)]/55'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-tabular font-bold text-[var(--accent-crimson)] tabular-nums">
                            제 {cycle.index}대운 ({cycle.startAge}~{cycle.endAge}세)
                          </span>
                          {isCurrent && (
                            <span className="text-[11px] font-semibold text-[var(--ohaeng-fire-text)]">
                              · 현재 대운 ({result.birthContext.age}세)
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-lg font-bold text-[var(--text-hanji)] mt-1">
                          {cycle.stemKo}
                          {cycle.branchKo} 대운 ({cycle.stemHanja}
                          {cycle.branchHanja})
                        </h4>
                      </div>

                      {/* Stem & Branch Mini Badges */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className="w-9 h-9 rounded border border-[var(--border-subtle)] flex items-center justify-center font-display text-lg font-bold"
                          style={{ backgroundColor: stemMeta.bgTint, color: stemMeta.textHex }}
                        >
                          {cycle.stemHanja}
                        </span>
                        <span
                          className="w-9 h-9 rounded border border-[var(--border-subtle)] flex items-center justify-center font-display text-lg font-bold"
                          style={{ backgroundColor: branchMeta.bgTint, color: branchMeta.textHex }}
                        >
                          {cycle.branchHanja}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 text-xs text-[var(--text-muted)]">
                      천간 십성{' '}
                      <strong className="text-[var(--text-hanji)]">
                        {cycle.stemTenGod}({cycle.stemTenGodHanja})
                      </strong>
                      <span className="mx-2">·</span>
                      지지 십성{' '}
                      <strong className="text-[var(--text-hanji)]">
                        {cycle.branchTenGod}({cycle.branchTenGodHanja})
                      </strong>
                    </div>

                    <p className="mt-3 text-xs md:text-sm leading-[1.8] text-[var(--text-muted)]">
                      {cycle.advice}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
