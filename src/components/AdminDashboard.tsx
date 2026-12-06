import {
  AlertTriangle,
  BarChart3,
  Check,
  Edit3,
  FileText,
  Globe,
  KeyRound,
  Lock,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChangsalFrameCorners, DancheongSeal } from '@/src/components/DancheongMotifs';
import { GENERATED_GALLERY_IMAGES, THEME_PRESETS } from '@/src/utils/defaults';
import type {
  AnalyticsData,
  ArticlePost,
  MemberAccount,
  SiteConfig,
  ThemePalette,
} from '@/src/types/saju';
import { maskPhoneNumber } from '@/src/utils/phone';
import { apiChangeAdminPassword } from '@/src/utils/serverApi';

interface AdminDashboardProps {
  siteConfig: SiteConfig;
  articles: ArticlePost[];
  analytics: AnalyticsData;
  members: MemberAccount[];
  adminToken: string | null;
  onUpdateSiteConfig: (next: SiteConfig) => void;
  onResetSiteConfig: () => void;
  onUpdateArticles: (next: ArticlePost[]) => void;
  onResetArticles: () => void;
  onResetAnalytics: () => void;
  onResetMembers: () => void;
  onDeleteMembers: (memberIds: string[]) => void;
}

type AdminSection = 'analytics' | 'members' | 'articles' | 'design' | 'seo';

export function AdminDashboard({
  siteConfig,
  articles,
  analytics,
  members,
  adminToken,
  onUpdateSiteConfig,
  onResetSiteConfig,
  onUpdateArticles,
  onResetArticles,
  onResetAnalytics,
  onResetMembers,
  onDeleteMembers,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('analytics');
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(siteConfig);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<
    | { type: 'single'; member: MemberAccount }
    | { type: 'bulk'; membersToDelete: MemberAccount[] }
    | { type: 'reset-all' }
    | null
  >(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentAdminPw, setCurrentAdminPw] = useState('');
  const [newAdminPw, setNewAdminPw] = useState('');
  const [confirmAdminPw, setConfirmAdminPw] = useState('');
  const [adminPwError, setAdminPwError] = useState<string | null>(null);
  const [isUpdatingAdminPw, setIsUpdatingAdminPw] = useState(false);

  const regularMembers = members.filter((m) => !m.isDemo);

  useEffect(() => {
    setDraftConfig(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    const validIds = new Set(members.filter((m) => !m.isDemo).map((m) => m.id));
    setSelectedMemberIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [members]);

  useEffect(() => {
    if (!pendingDelete && !isPasswordModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingDelete(null);
        setIsPasswordModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pendingDelete, isPasswordModalOpen]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [articleForm, setArticleForm] = useState<Omit<ArticlePost, 'id'>>({
    title: '',
    hanjaSubtitle: '',
    category: '명리학 칼럼',
    author: '청운(靑雲) 도인',
    publishedAt: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    readTime: '5분 읽기',
    imageUrl: GENERATED_GALLERY_IMAGES[1].path,
    summary: '',
    content: '',
    featured: false,
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const applyDraftConfig = (next: SiteConfig, message = '설정이 저장되고 즉시 반영되었습니다.') => {
    setDraftConfig(next);
    onUpdateSiteConfig(next);
    showToast(message);
  };

  const handleThemePreset = (palette: ThemePalette) => {
    const next: SiteConfig = { ...draftConfig, theme: { ...palette } };
    applyDraftConfig(
      next,
      `'${THEME_PRESETS.find((p) => p.id === palette.presetId)?.name || '프리셋'}' 테마가 적용되었습니다.`
    );
  };

  const startCreateArticle = () => {
    setEditingId(null);
    setIsCreating(true);
    setArticleForm({
      title: '',
      hanjaSubtitle: '',
      category: '명리학 칼럼',
      author: '청운(靑雲) 도인',
      publishedAt: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      readTime: '5분 읽기',
      imageUrl: GENERATED_GALLERY_IMAGES[1].path,
      summary: '',
      content: '',
      featured: false,
    });
  };

  const startEditArticle = (post: ArticlePost) => {
    setIsCreating(false);
    setEditingId(post.id);
    setArticleForm({
      title: post.title,
      hanjaSubtitle: post.hanjaSubtitle,
      category: post.category,
      author: post.author,
      publishedAt: post.publishedAt,
      readTime: post.readTime,
      imageUrl: post.imageUrl,
      summary: post.summary,
      content: post.content,
      featured: Boolean(post.featured),
    });
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.content.trim()) return;

    let updated: ArticlePost[];
    if (isCreating) {
      const newPost: ArticlePost = {
        ...articleForm,
        id: `col-${Date.now()}`,
      };
      updated = articleForm.featured
        ? [newPost, ...articles.map((a) => ({ ...a, featured: false }))]
        : [newPost, ...articles];
      showToast('새 글이 명리 서재에 게시되었습니다.');
    } else if (editingId) {
      updated = articles.map((a) => {
        if (a.id === editingId) return { ...articleForm, id: editingId };
        return articleForm.featured ? { ...a, featured: false } : a;
      });
      showToast('게시글이 수정되었습니다.');
    } else {
      return;
    }

    onUpdateArticles(updated);
    setIsCreating(false);
    setEditingId(null);
  };

  const handleDeleteArticle = (id: string) => {
    const updated = articles.filter((a) => a.id !== id);
    onUpdateArticles(updated);
    if (editingId === id) {
      setEditingId(null);
    }
    showToast('게시글이 삭제되었습니다.');
  };

  const handleConfirmDeleteMembers = () => {
    if (!pendingDelete) return;
    if (pendingDelete.type === 'reset-all') {
      onResetMembers();
      setSelectedMemberIds([]);
      setPendingDelete(null);
      showToast('가입 회원 목록과 사주 기록이 모두 비워졌습니다.');
      return;
    }

    if (pendingDelete.type === 'single') {
      const targetId = pendingDelete.member.id;
      const targetLabel = `${pendingDelete.member.realName}${
        pendingDelete.member.username ? ` (${pendingDelete.member.username})` : ''
      }`;
      onDeleteMembers([targetId]);
      setSelectedMemberIds((prev) => prev.filter((id) => id !== targetId));
      setPendingDelete(null);
      showToast(`${targetLabel} 회원 정보가 삭제되었습니다.`);
      return;
    }

    const idsToDelete = pendingDelete.membersToDelete.map((m) => m.id);
    if (idsToDelete.length > 0) {
      onDeleteMembers(idsToDelete);
      const idSet = new Set(idsToDelete);
      setSelectedMemberIds((prev) => prev.filter((id) => !idSet.has(id)));
      showToast(`선택한 정식 가입 회원 ${idsToDelete.length}명이 정리되었습니다.`);
    }
    setPendingDelete(null);
  };

  const allRegularSelected =
    regularMembers.length > 0 &&
    regularMembers.every((m) => selectedMemberIds.includes(m.id));

  const maxDailyMetric = Math.max(
    ...analytics.dailyMetrics.map((d) => Math.max(d.visits, d.calculations)),
    1
  );
  const totalDevices =
    analytics.deviceCounts.desktop + analytics.deviceCounts.tablet + analytics.deviceCounts.mobile || 1;
  const maxIlganCount = Math.max(...Object.values(analytics.ilganCounts), 1);

  const navItems: Array<{ id: AdminSection; label: string; icon: typeof BarChart3 }> = [
    { id: 'analytics', label: '방문 통계', icon: BarChart3 },
    { id: 'members', label: '가입 회원 목록', icon: Users },
    { id: 'articles', label: '서재 글 관리', icon: FileText },
    { id: 'design', label: '디자인 · 문구', icon: Palette },
    { id: 'seo', label: 'SEO · 소셜 설정', icon: Globe },
  ];

  return (
    <div className="admin-dashboard-scope mx-auto max-w-[1200px] px-5 py-8 md:px-8">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-ink)]">
        <div>
          <p className="text-xs font-medium text-[var(--accent-crimson)]">
            단청운담 운영실 · 運營管理
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[var(--text-hanji)] mt-1">
            관리자 대시보드
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {toastMsg && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--accent-crimson)]/40 bg-[var(--surface-ink)] text-xs font-medium text-[var(--text-hanji)]">
              <Check className="w-4 h-4 text-[var(--accent-crimson)]" />
              <span>{toastMsg}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setCurrentAdminPw('');
              setNewAdminPw('');
              setConfirmAdminPw('');
              setAdminPwError(null);
              setIsPasswordModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
            <span>관리자 비밀번호 변경</span>
          </button>
        </div>
      </div>

      {/* Sidebar + Main Workspace */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-inset)] hover:text-[var(--text-hanji)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. ANALYTICS PANEL */}
          {section === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--text-hanji)]">
                  방문자 및 사주 감명 통계
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onResetAnalytics();
                    showToast('방문 및 감명 통계가 0 기준으로 초기화되었습니다.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>통계 초기화</span>
                </button>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">누적 방문자 수</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--text-hanji)] mt-2 tabular-nums">
                    {analytics.totalVisits.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">만세력 감명 횟수</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--accent-crimson)] mt-2 tabular-nums">
                    {analytics.totalCalculations.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">서재 칼럼 열람</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--ohaeng-fire-text)] mt-2 tabular-nums">
                    {analytics.totalColumnReads.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">결과 공유 횟수</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--ohaeng-water-text)] mt-2 tabular-nums">
                    {analytics.totalShares.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* 14-Day Daily Bar Chart */}
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                  <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                    최근 14일 방문 및 감명 추이
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent-crimson)]" />
                      방문 수
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent-jade)]" />
                      사주 감명
                    </span>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto pb-1">
                  <div className="min-w-[460px] grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 sm:gap-2 items-end h-44 pt-4">
                    {analytics.dailyMetrics.map((m) => {
                      const visitPct =
                        m.visits === 0 ? 0 : Math.max(8, Math.round((m.visits / maxDailyMetric) * 100));
                      const calcPct =
                        m.calculations === 0
                          ? 0
                          : Math.max(8, Math.round((m.calculations / maxDailyMetric) * 100));
                      return (
                        <div key={m.date} className="flex flex-col items-center h-full justify-end group">
                          <div className="w-full flex items-end justify-center gap-0.5 flex-1">
                            <div
                              title={`${m.date} 방문 ${m.visits}회`}
                              className="w-2 sm:w-2.5 rounded-t-xs bg-[var(--accent-crimson)]/85 transition-all"
                              style={{ height: `${visitPct}%` }}
                            />
                            <div
                              title={`${m.date} 감명 ${m.calculations}회`}
                              className="w-2 sm:w-2.5 rounded-t-xs bg-[var(--accent-jade)] transition-all"
                              style={{ height: `${calcPct}%` }}
                            />
                          </div>
                          <span className="font-tabular text-[10px] text-[var(--text-muted)] mt-2 tabular-nums whitespace-nowrap">
                            {m.date}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Ilgan Distribution + Device & Recent Readings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6">
                  <h3 className="font-display text-base font-bold text-[var(--text-hanji)] pb-3 border-b border-[var(--border-subtle)]">
                    일간별 감명 분포 (十天干)
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {Object.entries(analytics.ilganCounts).map(([stem, count]) => (
                      <div key={stem} className="flex items-center gap-3 text-xs">
                        <span className="w-8 font-display font-bold text-[var(--text-hanji)]">
                          {stem}
                        </span>
                        <div className="flex-1 h-2 bg-[var(--surface-inset)] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[var(--accent-crimson)]"
                            style={{ width: `${Math.round((count / maxIlganCount) * 100)}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-tabular text-[var(--text-muted)] tabular-nums">
                          {count}건
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6">
                    <h3 className="font-display text-base font-bold text-[var(--text-hanji)] pb-3 border-b border-[var(--border-subtle)]">
                      접속 기기 비율
                    </h3>
                    <div className="mt-4 space-y-3 text-xs">
                      {[
                        { label: '데스크톱 (PC)', count: analytics.deviceCounts.desktop, color: 'var(--accent-crimson)' },
                        { label: '모바일 (스마트폰)', count: analytics.deviceCounts.mobile, color: 'var(--accent-jade)' },
                        { label: '태블릿', count: analytics.deviceCounts.tablet, color: 'var(--ohaeng-water-bar)' },
                      ].map((d) => {
                        const pct = Math.round((d.count / totalDevices) * 100);
                        return (
                          <div key={d.label} className="space-y-1">
                            <div className="flex justify-between">
                              <span className="text-[var(--text-hanji)]">{d.label}</span>
                              <span className="font-tabular text-[var(--text-muted)] tabular-nums">
                                {d.count.toLocaleString()}명 ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 bg-[var(--surface-inset)] rounded-sm overflow-hidden">
                              <div
                                className="h-full"
                                style={{ width: `${pct}%`, backgroundColor: d.color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                      <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                        최근 감명 및 연락처 접수 기록
                      </h3>
                      <span className="font-tabular text-xs font-medium text-[var(--accent-crimson)] tabular-nums">
                        안내 신청 {analytics.recentReadings.filter((r) => Boolean(r.phoneMasked)).length}건
                      </span>
                    </div>
                    <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                      {analytics.recentReadings.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                          아직 접수된 정식 회원의 감명 기록이 없습니다.
                        </p>
                      ) : (
                        analytics.recentReadings.slice(0, 6).map((r) => (
                          <div key={r.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                            <div className="space-y-0.5 min-w-0">
                              <p className="font-medium text-[var(--text-hanji)]">
                                {r.name}
                                {r.realName && r.realName !== r.name ? (
                                  <span className="text-[11px] font-normal text-[var(--text-muted)]">
                                    {' '}
                                    (실명: {r.realName})
                                  </span>
                                ) : null}{' '}
                                · <span className="text-[var(--accent-crimson)]">{r.ilgan}</span>
                              </p>
                              <p className="text-[var(--text-muted)]">{r.birthSummary}</p>
                              {r.phoneMasked ? (
                                <p className="text-[11px] text-[var(--accent-crimson)]">
                                  {r.phoneMasked} · {r.contactStatusLabel || '사주 접수 완료'}
                                  {r.benefitsSummary ? ` (${r.benefitsSummary})` : ''}
                                  {typeof r.marketingAgreed === 'boolean'
                                    ? ` · 광고수신 ${r.marketingAgreed ? '동의' : '미동의'}`
                                    : ''}
                                </p>
                              ) : (
                                <p className="text-[11px] text-[var(--text-muted)]/80">
                                  연락처 미입력 (화면 즉시 조회)
                                </p>
                              )}
                            </div>
                            <span className="font-tabular text-[var(--text-muted)] shrink-0 tabular-nums">
                              {r.timestamp}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 1-B. MEMBERS LIST PANEL (정식 회원가입자 기준) */}
          {section === 'members' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--text-hanji)]">
                    가입 회원 목록 · 會員名簿 ({regularMembers.length}명)
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    정식 회원가입을 완료한 회원만 목록 및 로그인·사주 기록 정리 대상에 포함됩니다.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedMemberIds.length === 0}
                    onClick={() => {
                      const targets = regularMembers.filter((m) =>
                        selectedMemberIds.includes(m.id)
                      );
                      if (targets.length === 0) return;
                      setPendingDelete({ type: 'bulk', membersToDelete: targets });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      selectedMemberIds.length > 0
                        ? 'border-[#E695AB]/70 bg-[#F2B5C4]/18 text-[var(--ohaeng-fire-text)] hover:border-[var(--ohaeng-fire-text)]'
                        : 'border-[var(--border-ink)] bg-[var(--surface-ink)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      선택 항목 일괄 정리
                      {selectedMemberIds.length > 0 ? ` (${selectedMemberIds.length}명)` : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={regularMembers.length === 0}
                    onClick={() => setPendingDelete({ type: 'reset-all' })}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>전체 목록 비우기</span>
                  </button>
                </div>
              </div>

              {/* Member Summary KPIs */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">정식 가입 회원</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--text-hanji)] mt-2 tabular-nums">
                    {regularMembers.length}명
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">선택된 회원</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--accent-crimson)] mt-2 tabular-nums">
                    {selectedMemberIds.length}명
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-4">
                  <p className="text-xs text-[var(--text-muted)]">누적 풀이 건수</p>
                  <p className="font-tabular text-2xl font-bold text-[var(--ohaeng-water-text)] mt-2 tabular-nums">
                    {regularMembers.reduce((sum, m) => sum + m.readingCount, 0)}건
                  </p>
                </div>
              </div>

              {/* Member List Table */}
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-ink)] bg-[var(--surface-inset)]/70 text-[var(--text-muted)]">
                        <th className="py-3 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={allRegularSelected}
                            disabled={regularMembers.length === 0}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedMemberIds(regularMembers.map((m) => m.id));
                              } else {
                                setSelectedMemberIds([]);
                              }
                            }}
                            aria-label="정식 가입 회원 전체 선택"
                            className="accent-[var(--accent-crimson)] w-4 h-4 align-middle cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap">아이디</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap">가입 이름 (실명)</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap">연락처</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap">가입일</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">풀이 건수</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">최근 로그인</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">최근 사주 풀이</th>
                        <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">개별 관리</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {regularMembers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={9}
                            className="py-10 px-4 text-center text-xs sm:text-sm text-[var(--text-muted)]"
                          >
                            현재 등록된 정식 가입 회원이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        regularMembers.map((m) => {
                          const checked = selectedMemberIds.includes(m.id);
                          return (
                            <tr
                              key={m.id}
                              className={`transition-colors ${
                                checked
                                  ? 'bg-[#6BA4D9]/8'
                                  : 'hover:bg-[var(--surface-inset)]/40'
                              }`}
                            >
                              <td className="py-3.5 px-4">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedMemberIds((prev) =>
                                        prev.includes(m.id) ? prev : [...prev, m.id]
                                      );
                                    } else {
                                      setSelectedMemberIds((prev) =>
                                        prev.filter((id) => id !== m.id)
                                      );
                                    }
                                  }}
                                  aria-label={`${m.realName} 회원 선택`}
                                  className="accent-[var(--accent-crimson)] w-4 h-4 align-middle cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4 font-tabular text-[var(--text-muted)] whitespace-nowrap">
                                {m.username || '-'}
                              </td>
                              <td className="py-3.5 px-4 font-display font-bold text-[var(--text-hanji)] whitespace-nowrap">
                                {m.realName}
                              </td>
                              <td className="py-3.5 px-4 font-tabular text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                                {m.phoneNumber ? maskPhoneNumber(m.phoneNumber) : '-'}
                              </td>
                              <td className="py-3.5 px-4 font-tabular text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                                {m.joinedAt}
                              </td>
                              <td className="py-3.5 px-4 font-tabular font-semibold text-[var(--text-hanji)] tabular-nums text-right whitespace-nowrap">
                                {m.readingCount}건
                              </td>
                              <td className="py-3.5 px-4 font-tabular text-[var(--text-muted)] tabular-nums text-right whitespace-nowrap">
                                {m.lastLoginAt || m.joinedAt || '-'}
                              </td>
                              <td className="py-3.5 px-4 font-tabular text-[var(--text-muted)] tabular-nums text-right whitespace-nowrap">
                                {m.lastReadingAt || '기록 없음'}
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({ type: 'single', member: m })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E695AB]/55 bg-[var(--surface-inset)] text-xs font-medium text-[var(--ohaeng-fire-text)] hover:border-[var(--ohaeng-fire-text)] hover:bg-[#F2B5C4]/15 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>삭제</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. ARTICLES CMS PANEL */}
          {section === 'articles' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--text-hanji)]">
                  명리 서재 게시글 관리 ({articles.length}편)
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetArticles();
                      setIsCreating(false);
                      setEditingId(null);
                      showToast('기본 명리학 칼럼 4편으로 복원되었습니다.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>기본 글 복원</span>
                  </button>
                  <button
                    type="button"
                    onClick={startCreateArticle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[var(--accent-crimson)] text-xs font-medium text-[var(--accent-on-primary)] hover:brightness-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>새 글 작성</span>
                  </button>
                </div>
              </div>

              {/* Create / Edit Form */}
              {(isCreating || editingId) && (
                <form
                  onSubmit={handleSaveArticle}
                  className="rounded-lg border border-[var(--accent-crimson)]/50 bg-[var(--surface-ink)] p-6 space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-[var(--text-hanji)]">
                    {isCreating ? '새 명리 서재 글 집필' : '게시글 수정'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1.5">제목</label>
                      <input
                        type="text"
                        required
                        value={articleForm.title}
                        onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                        placeholder="글 제목을 입력하세요"
                        className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                        한자 부제
                      </label>
                      <input
                        type="text"
                        value={articleForm.hanjaSubtitle}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, hanjaSubtitle: e.target.value })
                        }
                        placeholder="예: 五行調和 · 다섯 기운의 이치"
                        className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1.5">분류</label>
                      <select
                        value={articleForm.category}
                        onChange={(e) =>
                          setArticleForm({
                            ...articleForm,
                            category: e.target.value as ArticlePost['category'],
                          })
                        }
                        className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      >
                        <option value="명리학 칼럼">명리학 칼럼</option>
                        <option value="운세 이야기">운세 이야기</option>
                        <option value="공지사항">공지사항</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1.5">필진</label>
                      <input
                        type="text"
                        value={articleForm.author}
                        onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })}
                        className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                        읽기 소요 시간
                      </label>
                      <input
                        type="text"
                        value={articleForm.readTime}
                        onChange={(e) => setArticleForm({ ...articleForm, readTime: e.target.value })}
                        className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      대표 민화·화폭 이미지 선택 (또는 URL 직접 입력)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select
                        value={
                          GENERATED_GALLERY_IMAGES.some((g) => g.path === articleForm.imageUrl)
                            ? articleForm.imageUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setArticleForm({ ...articleForm, imageUrl: e.target.value });
                          }
                        }}
                        className="h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      >
                        <option value="">전통 민화 화폭 선택...</option>
                        {GENERATED_GALLERY_IMAGES.map((img) => (
                          <option key={img.path} value={img.path}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={articleForm.imageUrl}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, imageUrl: e.target.value })
                        }
                        placeholder="/src/assets/images/..."
                        className="h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">요약</label>
                    <textarea
                      rows={2}
                      required
                      value={articleForm.summary}
                      onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                      className="w-full p-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">본문</label>
                    <textarea
                      rows={7}
                      required
                      value={articleForm.content}
                      onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                      className="w-full p-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="inline-flex items-center gap-2 text-xs text-[var(--text-hanji)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(articleForm.featured)}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, featured: e.target.checked })
                        }
                        className="accent-[var(--accent-crimson)] w-4 h-4"
                      />
                      <span>명리 서재 상단 대표 글로 지정</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setEditingId(null);
                        }}
                        className="px-4 py-2 rounded border border-[var(--border-ink)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--accent-crimson)] text-xs font-medium text-[var(--accent-on-primary)] hover:brightness-95 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>게시글 저장</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Article Table List */}
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] divide-y divide-[var(--border-subtle)]">
                {articles.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[var(--accent-crimson)] font-medium">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--text-muted)]">{post.publishedAt}</span>
                        {post.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--ohaeng-fire-text)] font-semibold">
                              대표 글
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold text-[var(--text-hanji)]">
                        {post.title}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        필진: {post.author} · {post.readTime}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditArticle(post)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(post.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs text-[var(--ohaeng-fire-text)] hover:border-[var(--ohaeng-fire-text)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. DESIGN & TEXT CUSTOMIZER PANEL */}
          {section === 'design' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--text-hanji)]">
                  청자·노을 듀오톤 테마 및 문구 실시간 편집
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSiteConfig();
                      showToast('디자인 및 문구 설정이 기본값으로 초기화되었습니다.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>초기 설정 복원</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDraftConfig(draftConfig)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--accent-crimson)] text-xs font-medium text-[var(--accent-on-primary)] hover:brightness-95 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>변경사항 저장</span>
                  </button>
                </div>
              </div>

              {/* Duotone Color Presets */}
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6 space-y-5">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  청자블루 · 노을핑크 한지 듀오톤 프리셋
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = draftConfig.theme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleThemePreset(preset.palette)}
                        className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--accent-crimson)] bg-[var(--surface-inset)]'
                            : 'border-[var(--border-ink)] bg-[var(--surface-inset)]/45 hover:border-[var(--accent-crimson)]/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[var(--text-hanji)]">
                            {preset.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.palette.bgInk }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.palette.accentPrimary }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.palette.accentSecondary }}
                            />
                          </div>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                          {preset.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Hex Color Pickers */}
                <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {[
                    { key: 'bgInk', label: '한지 배경색' },
                    { key: 'surfaceInk', label: '카드 지류색' },
                    { key: 'accentPrimary', label: '주 청자블루' },
                    { key: 'accentSecondary', label: '보조 노을핑크' },
                    { key: 'accentGold', label: '하늘 강조색' },
                  ].map((item) => {
                    const colorVal = draftConfig.theme[item.key as keyof ThemePalette] as string;
                    return (
                      <label key={item.key} className="block space-y-1.5 cursor-pointer">
                        <span className="block text-xs text-[var(--text-muted)]">{item.label}</span>
                        <div className="flex items-center gap-2 p-1.5 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)]">
                          <input
                            type="color"
                            value={colorVal}
                            onChange={(e) => {
                              const next: SiteConfig = {
                                ...draftConfig,
                                theme: {
                                  ...draftConfig.theme,
                                  presetId: 'custom',
                                  [item.key]: e.target.value,
                                },
                              };
                              setDraftConfig(next);
                              onUpdateSiteConfig(next);
                            }}
                            className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                          />
                          <span className="font-tabular text-xs text-[var(--text-hanji)] uppercase">
                            {colorVal}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Typography & Grain Slider */}
                <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      제목 서체 (Display)
                    </label>
                    <select
                      value={draftConfig.theme.displayFont}
                      onChange={(e) => {
                        const next: SiteConfig = {
                          ...draftConfig,
                          theme: {
                            ...draftConfig.theme,
                            displayFont: e.target.value as ThemePalette['displayFont'],
                          },
                        };
                        applyDraftConfig(next);
                      }}
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    >
                      <option value="Gowun Batang">고운 바탕체 (Gowun Batang)</option>
                      <option value="Noto Serif KR">본명조 (Noto Serif KR)</option>
                      <option value="Noto Sans KR">본고딕 (Noto Sans KR)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      본문 서체 (Body)
                    </label>
                    <select
                      value={draftConfig.theme.bodyFont}
                      onChange={(e) => {
                        const next: SiteConfig = {
                          ...draftConfig,
                          theme: {
                            ...draftConfig.theme,
                            bodyFont: e.target.value as ThemePalette['bodyFont'],
                          },
                        };
                        applyDraftConfig(next);
                      }}
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    >
                      <option value="Noto Sans KR">본고딕 (Noto Sans KR)</option>
                      <option value="Gowun Batang">고운 바탕체 (Gowun Batang)</option>
                      <option value="Noto Serif KR">본명조 (Noto Serif KR)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[var(--text-muted)] mb-2">
                      <span>한지 그레인 질감 강도</span>
                      <span className="font-tabular text-[var(--accent-crimson)] font-semibold tabular-nums">
                        {Math.round(draftConfig.theme.grainIntensity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.22}
                      step={0.01}
                      value={draftConfig.theme.grainIntensity}
                      onChange={(e) => {
                        const next: SiteConfig = {
                          ...draftConfig,
                          theme: {
                            ...draftConfig.theme,
                            grainIntensity: Number(e.target.value),
                          },
                        };
                        setDraftConfig(next);
                        onUpdateSiteConfig(next);
                      }}
                      className="w-full accent-[var(--accent-crimson)] cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Editable Site Copy */}
              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  웹사이트 주요 문구 편집
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      브랜드 로고명 (한글·한자)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.texts.brandTitle}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          texts: { ...draftConfig.texts, brandTitle: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      히어로 상단 안내문
                    </label>
                    <input
                      type="text"
                      value={draftConfig.texts.heroKicker}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          texts: { ...draftConfig.texts, heroKicker: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                    메인 히어로 타이틀
                  </label>
                  <input
                    type="text"
                    value={draftConfig.texts.heroHeadline}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        texts: { ...draftConfig.texts, heroHeadline: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                    히어로 소개 문구
                  </label>
                  <textarea
                    rows={2}
                    value={draftConfig.texts.heroSubcopy}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        texts: { ...draftConfig.texts, heroSubcopy: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      명식 입력 섹션 제목
                    </label>
                    <input
                      type="text"
                      value={draftConfig.texts.inputSectionTitle}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          texts: { ...draftConfig.texts, inputSectionTitle: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      명리 서재 섹션 제목
                    </label>
                    <input
                      type="text"
                      value={draftConfig.texts.columnsSectionTitle}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          texts: { ...draftConfig.texts, columnsSectionTitle: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                    푸터 안내 문구
                  </label>
                  <input
                    type="text"
                    value={draftConfig.texts.footerNotice}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        texts: { ...draftConfig.texts, footerNotice: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. SEO & OPENGRAPH PANEL */}
          {section === 'seo' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--text-hanji)]">
                  SEO 메타데이터 및 오픈그래프 설정
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    applyDraftConfig(
                      draftConfig,
                      'SEO 및 OpenGraph 메타 태그가 브라우저 문서에 실시간 적용되었습니다.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--accent-crimson)] text-xs font-medium text-[var(--accent-on-primary)] hover:brightness-95 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>SEO 설정 적용 및 저장</span>
                </button>
              </div>

              <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-6 space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1.5">
                    <span>페이지 타이틀 (&lt;title&gt;)</span>
                    <span className="font-tabular tabular-nums">
                      {draftConfig.seo.title.length}자 (권장 30~60자)
                    </span>
                  </div>
                  <input
                    type="text"
                    value={draftConfig.seo.title}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        seo: { ...draftConfig.seo, title: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1.5">
                    <span>메타 디스크립션 (&lt;meta name=&quot;description&quot;&gt;)</span>
                    <span className="font-tabular tabular-nums">
                      {draftConfig.seo.description.length}자 (권장 120~160자)
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={draftConfig.seo.description}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        seo: { ...draftConfig.seo, description: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                    검색 키워드 (쉼표 구분)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.seo.keywords}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        seo: { ...draftConfig.seo, keywords: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      오픈그래프 제목 (og:title)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.ogTitle}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          seo: { ...draftConfig.seo, ogTitle: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                      대표 공유 이미지 (og:image)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.ogImage}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          seo: { ...draftConfig.seo, ogImage: e.target.value },
                        })
                      }
                      className="w-full h-10 px-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                    오픈그래프 설명 (og:description)
                  </label>
                  <textarea
                    rows={2}
                    value={draftConfig.seo.ogDescription}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        seo: { ...draftConfig.seo, ogDescription: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>
              </div>

              {/* Live Search & OG Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-5">
                  <p className="text-xs font-medium text-[var(--accent-crimson)] mb-3">
                    검색엔진 스니펫 미리보기
                  </p>
                  <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-inset)] p-4 space-y-1.5">
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {typeof window !== 'undefined' ? window.location.origin : 'https://dancheong.kr'}
                    </p>
                    <p className="text-base font-medium text-[var(--accent-crimson)] line-clamp-1">
                      {draftConfig.seo.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                      {draftConfig.seo.description}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-5">
                  <p className="text-xs font-medium text-[var(--accent-crimson)] mb-3">
                    소셜 공유(카카오·X) 카드 미리보기
                  </p>
                  <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-inset)] overflow-hidden">
                    <div className="h-28 w-full overflow-hidden">
                      <img
                        src={draftConfig.seo.ogImage}
                        alt="OG 미리보기"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover duotone-artwork"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-sm font-semibold text-[var(--text-hanji)] line-clamp-1">
                        {draftConfig.seo.ogTitle}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
                        {draftConfig.seo.ogDescription}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Individual / Bulk Member Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="가입 회원 삭제 확인"
          onClick={() => setPendingDelete(null)}
          className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl relative overflow-hidden"
          >
            <ChangsalFrameCorners />

            <div className="relative z-10 p-6 sm:p-7 space-y-5">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-3 min-w-0">
                  <DancheongSeal text="削除" size={40} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[var(--ohaeng-fire-text)]">
                      가입 회원 목록 정리 · 確認
                    </p>
                    <h3 className="font-display text-lg font-bold text-[var(--text-hanji)] mt-0.5">
                      {pendingDelete.type === 'single'
                        ? '개별 회원 삭제 확인'
                        : pendingDelete.type === 'bulk'
                          ? '선택 회원 일괄 정리 확인'
                          : '전체 회원 목록 비우기 확인'}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  aria-label="삭제 확인 창 닫기"
                  className="w-9 h-9 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Target Summary Box */}
              <div className="rounded-md border border-[#4B89C7]/35 bg-[#6BA4D9]/10 p-4 space-y-1.5">
                <p className="text-[11px] font-semibold text-[var(--accent-crimson)]">
                  삭제 대상 안내
                </p>
                {pendingDelete.type === 'single' ? (
                  <p className="text-sm font-bold text-[var(--text-hanji)] leading-relaxed">
                    {pendingDelete.member.realName}{' '}
                    <span className="font-tabular font-medium text-[var(--text-muted)]">
                      ({pendingDelete.member.username || '아이디 미등록'})
                    </span>
                  </p>
                ) : pendingDelete.type === 'bulk' ? (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[var(--text-hanji)]">
                      선택된 정식 가입 회원{' '}
                      <span className="text-[var(--ohaeng-fire-text)]">
                        총 {pendingDelete.membersToDelete.length}명
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {pendingDelete.membersToDelete
                        .slice(0, 4)
                        .map((m) => `${m.realName}(${m.username || '-'})`)
                        .join(', ')}
                      {pendingDelete.membersToDelete.length > 4
                        ? ` 외 ${pendingDelete.membersToDelete.length - 4}명`
                        : ''}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[var(--text-hanji)]">
                      등록된 정식 가입 회원 전체{' '}
                      <span className="text-[var(--ohaeng-fire-text)]">
                        총 {regularMembers.length}명
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {regularMembers
                        .slice(0, 4)
                        .map((m) => `${m.realName}(${m.username || '-'})`)
                        .join(', ')}
                      {regularMembers.length > 4 ? ` 외 ${regularMembers.length - 4}명` : ''}
                    </p>
                  </div>
                )}
              </div>

              {/* Warning Copy */}
              <div className="rounded-md border border-[#E695AB]/55 bg-[#F2B5C4]/14 px-4 py-3 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[var(--ohaeng-fire-text)] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[var(--text-hanji)] leading-relaxed">
                  삭제한 정식 가입 회원 정보와 로그인·사주 기록은 복구되지 않습니다. 정말 삭제하시겠습니까?
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="h-11 px-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteMembers}
                  className="h-11 inline-flex items-center justify-center gap-1.5 px-6 rounded-md border border-[#E695AB]/75 bg-[#E695AB] text-xs sm:text-sm font-semibold text-[#1B2230] hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>삭제 확인</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Password Change Modal */}
      {isPasswordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="관리자 비밀번호 변경"
          onClick={() => setIsPasswordModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl relative overflow-hidden"
          >
            <ChangsalFrameCorners />

            <div className="relative z-10 p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-3 min-w-0">
                  <DancheongSeal text="暗號" size={40} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[var(--accent-crimson)]">
                      관리자 보안 설정 · 密碼變更
                    </p>
                    <h3 className="font-display text-lg font-bold text-[var(--text-hanji)] mt-0.5">
                      관리자 비밀번호 변경
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  aria-label="비밀번호 변경 창 닫기"
                  className="w-9 h-9 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!adminToken) {
                    setAdminPwError('관리자 인증 세션이 만료되었습니다. 다시 로그인해 주세요.');
                    return;
                  }
                  const cur = currentAdminPw.trim();
                  const nextPw = newAdminPw.trim();
                  if (!cur) {
                    setAdminPwError('현재 관리자 비밀번호를 입력해 주세요.');
                    return;
                  }
                  if (nextPw.length < 4) {
                    setAdminPwError('새 비밀번호는 4자 이상으로 입력해 주세요.');
                    return;
                  }
                  if (nextPw !== confirmAdminPw.trim()) {
                    setAdminPwError('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
                    return;
                  }

                  setIsUpdatingAdminPw(true);
                  setAdminPwError(null);
                  try {
                    const res = await apiChangeAdminPassword(adminToken, cur, nextPw);
                    if (!res.ok) {
                      setAdminPwError(res.error || '비밀번호 변경에 실패했습니다.');
                      return;
                    }
                    setIsPasswordModalOpen(false);
                    showToast('관리자 비밀번호가 안전하게 변경되었습니다.');
                  } finally {
                    setIsUpdatingAdminPw(false);
                  }
                }}
                className="space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="admin-current-pw"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    현재 관리자 비밀번호
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-current-pw"
                      type="password"
                      autoComplete="off"
                      value={currentAdminPw}
                      onChange={(e) => {
                        setCurrentAdminPw(e.target.value);
                        if (adminPwError) setAdminPwError(null);
                      }}
                      placeholder="현재 비밀번호 입력"
                      className="w-full h-10 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-new-pw"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    새 관리자 비밀번호 (4자 이상)
                  </label>
                  <input
                    id="admin-new-pw"
                    type="password"
                    autoComplete="off"
                    value={newAdminPw}
                    onChange={(e) => {
                      setNewAdminPw(e.target.value);
                      if (adminPwError) setAdminPwError(null);
                    }}
                    placeholder="새 비밀번호 입력"
                    className="w-full h-10 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-pw"
                    className="block text-xs font-semibold text-[var(--text-hanji)] mb-1.5"
                  >
                    새 관리자 비밀번호 확인
                  </label>
                  <input
                    id="admin-confirm-pw"
                    type="password"
                    autoComplete="off"
                    value={confirmAdminPw}
                    onChange={(e) => {
                      setConfirmAdminPw(e.target.value);
                      if (adminPwError) setAdminPwError(null);
                    }}
                    placeholder="새 비밀번호 다시 입력"
                    className="w-full h-10 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)]"
                  />
                </div>

                {adminPwError && (
                  <p role="alert" className="text-xs font-medium text-[var(--ohaeng-fire-text)]">
                    {adminPwError}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="h-10 px-4 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingAdminPw}
                    className="h-10 inline-flex items-center justify-center gap-1.5 px-5 rounded-md bg-[var(--accent-crimson)] text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUpdatingAdminPw ? '변경 중...' : '비밀번호 변경'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
