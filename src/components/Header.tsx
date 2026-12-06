import { ChevronDown, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AppView, FortuneCategoryKey, MemberAccount } from '@/src/types/saju';
import { FORTUNE_CATEGORIES } from '@/src/utils/deepFortunes';

interface HeaderProps {
  brandTitle: string;
  activeView: AppView;
  activeFortuneCategory: FortuneCategoryKey;
  hasResult: boolean;
  currentMember: MemberAccount | null;
  myReadingCount: number;
  onNavigateView: (view: AppView, focusInput?: boolean) => void;
  onSelectFortuneCategory: (category: FortuneCategoryKey) => void;
  onOpenEditModal: () => void;
  onOpenMyPage: () => void;
  onLogout: () => void;
  onExitPreviewToSignUp?: () => void;
  onOpenLoginModal: () => void;
}

export function Header({
  brandTitle,
  activeView,
  activeFortuneCategory,
  hasResult,
  currentMember,
  myReadingCount,
  onNavigateView,
  onSelectFortuneCategory,
  onOpenEditModal,
  onOpenMyPage,
  onLogout,
  onExitPreviewToSignUp,
  onOpenLoginModal,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fortuneDropdownOpen, setFortuneDropdownOpen] = useState(false);
  const [mobileFortunesOpen, setMobileFortunesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFortuneDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (view: AppView, focusInput = false) => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onNavigateView(view, focusInput);
  };

  const handleSelectFortune = (category: FortuneCategoryKey) => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onSelectFortuneCategory(category);
  };

  const handleEditClick = () => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onOpenEditModal();
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onLogout();
  };

  const handleExitPreviewSignUpClick = () => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    if (onExitPreviewToSignUp) {
      onExitPreviewToSignUp();
    } else {
      onLogout();
    }
  };

  const handleOpenMyPageClick = () => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onOpenMyPage();
  };

  const handleOpenLoginClick = () => {
    setMobileMenuOpen(false);
    setFortuneDropdownOpen(false);
    onOpenLoginModal();
  };

  const isPreviewMode = Boolean(currentMember?.isDemo);
  const memberDisplayName = currentMember
    ? (currentMember.nickname || '').trim() || currentMember.realName
    : '';
  const homeView: AppView = currentMember ? 'result' : 'auth';
  const showFortuneMenu = Boolean(currentMember || hasResult);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-ink)] bg-[var(--bg-ink)]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav(homeView)}
          className="font-display text-lg md:text-xl font-bold tracking-tight text-[var(--text-hanji)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {brandTitle}
        </button>

        {/* Zone 2: Concise single-line navigation */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[var(--text-muted)]">
          {currentMember ? (
            <>
              {hasResult && (
                <button
                  type="button"
                  onClick={() => handleNav('result')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                    activeView === 'result'
                      ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                      : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
                  }`}
                >
                  내 심층 분석 결과
                </button>
              )}

              {/* '다양한 운세 보기' with 7-Topic Dropdown */}
              {showFortuneMenu && (
                <div ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setFortuneDropdownOpen((v) => !v)}
                    aria-expanded={fortuneDropdownOpen}
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                      activeView === 'fortunes'
                        ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                        : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
                    }`}
                  >
                    <span>다양한 운세 보기</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        fortuneDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {fortuneDropdownOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-2.5 w-80 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] shadow-2xl p-2 space-y-1 z-50"
                    >
                      <div className="px-3 py-2 border-b border-[var(--border-subtle)] flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[var(--accent-crimson)]">
                          7대 분야별 정밀 명리 상담
                        </span>
                        <button
                          type="button"
                          onClick={() => handleNav('fortunes')}
                          className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
                        >
                          전체 보기
                        </button>
                      </div>
                      {FORTUNE_CATEGORIES.map((cat) => {
                        const active =
                          activeView === 'fortunes' && activeFortuneCategory === cat.key;
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectFortune(cat.key)}
                            className={`w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                                : 'hover:bg-[var(--surface-inset)] text-[var(--text-hanji)]'
                            }`}
                          >
                            <div className="text-xs font-bold flex items-center gap-1.5">
                              <span className="opacity-75 font-tabular">{cat.numberLabel}</span>
                              <span>{cat.title}</span>
                            </div>
                            <p
                              className={`text-[11px] mt-0.5 line-clamp-1 ${
                                active ? 'opacity-90' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {cat.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleNav('my-readings')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  activeView === 'my-readings'
                    ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                    : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
                }`}
              >
                내 풀이 기록 ({myReadingCount})
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  activeView === 'auth'
                    ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                    : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
                }`}
              >
                회원가입
              </button>
              {hasResult && (
                <button
                  type="button"
                  onClick={() => handleNav('fortunes')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                    activeView === 'fortunes'
                      ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                      : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
                  }`}
                >
                  다양한 운세 보기
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => handleNav('columns')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              activeView === 'columns'
                ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
            }`}
          >
            명리 서재
          </button>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              activeView === 'admin'
                ? 'text-[var(--accent-crimson)] underline underline-offset-8 decoration-[var(--accent-crimson)]'
                : 'hover:text-[var(--text-hanji)] hover:underline underline-offset-8 decoration-[var(--accent-crimson)]/60'
            }`}
          >
            관리자
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {!currentMember ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenLoginClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] px-3.5 py-2 text-xs md:text-sm font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                <span>로그인</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('auth', true)}
                className="hidden sm:inline-flex items-center justify-center rounded-md bg-[var(--accent-crimson)] px-4 py-2 text-xs md:text-sm font-medium text-[var(--accent-on-primary)] hover:brightness-95 transition-all whitespace-nowrap shrink-0 cursor-pointer border border-[var(--border-ink)]"
              >
                회원가입하기
              </button>
            </div>
          ) : isPreviewMode ? (
            <button
              type="button"
              onClick={handleLogoutClick}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>미리보기 종료</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenMyPageClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#4B89C7]/45 bg-[#6BA4D9]/12 px-3 py-2 text-xs font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                <span>마이페이지 · {memberDisplayName}님</span>
              </button>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>로그아웃</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            className="inline-flex lg:hidden items-center justify-center w-11 h-11 rounded-md border border-[var(--border-ink)] text-[var(--text-hanji)] hover:bg-[var(--surface-ink)] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--border-ink)] bg-[var(--surface-ink)] px-5 py-4 space-y-2 max-h-[78vh] overflow-y-auto">
          {currentMember ? (
            <>
              {hasResult && (
                <button
                  type="button"
                  onClick={() => handleNav('result')}
                  className={`block w-full text-left py-2.5 px-3 rounded text-sm hover:bg-[var(--surface-inset)] ${
                    activeView === 'result'
                      ? 'font-semibold text-[var(--accent-crimson)]'
                      : 'text-[var(--text-hanji)]'
                  }`}
                >
                  {isPreviewMode
                    ? `결과 미리보기 (${currentMember.realName}님 샘플)`
                    : `내 심층 분석 결과 (${memberDisplayName}님)`}
                </button>
              )}

              {/* Mobile '다양한 운세 보기' expandable 7 topics */}
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-inset)]/45">
                <button
                  type="button"
                  onClick={() => setMobileFortunesOpen((v) => !v)}
                  className={`flex w-full items-center justify-between py-2.5 px-3 text-sm ${
                    activeView === 'fortunes'
                      ? 'font-semibold text-[var(--accent-crimson)]'
                      : 'text-[var(--text-hanji)]'
                  }`}
                >
                  <span>다양한 운세 보기</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileFortunesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileFortunesOpen && (
                  <div className="px-2 pb-2 space-y-1 border-t border-[var(--border-subtle)] pt-1.5">
                    {FORTUNE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => handleSelectFortune(cat.key)}
                        className={`block w-full text-left py-2 px-2.5 rounded text-xs ${
                          activeView === 'fortunes' && activeFortuneCategory === cat.key
                            ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)] font-semibold'
                            : 'text-[var(--text-hanji)] hover:bg-[var(--surface-ink)]'
                        }`}
                      >
                        {cat.numberLabel}. {cat.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isPreviewMode ? (
                <button
                  type="button"
                  onClick={handleExitPreviewSignUpClick}
                  className="block w-full text-left py-2.5 px-3 rounded text-sm font-semibold text-[var(--accent-crimson)] hover:bg-[var(--surface-inset)]"
                >
                  회원가입하고 내 사주 보기
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleOpenMyPageClick}
                    className="flex w-full items-center gap-2 py-2.5 px-3 rounded text-sm font-semibold text-[var(--text-hanji)] hover:bg-[var(--surface-inset)] cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                    <span>마이페이지 ({memberDisplayName}님)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEditClick}
                    className="block w-full text-left py-2.5 px-3 rounded text-sm font-semibold text-[var(--accent-crimson)] hover:bg-[var(--surface-inset)]"
                  >
                    내 사주 명식 수정하기
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleNav('my-readings')}
                className={`block w-full text-left py-2.5 px-3 rounded text-sm hover:bg-[var(--surface-inset)] ${
                  activeView === 'my-readings'
                    ? 'font-semibold text-[var(--accent-crimson)]'
                    : 'text-[var(--text-hanji)]'
                }`}
              >
                내 풀이 기록 ({myReadingCount})
              </button>
            </>
          ) : (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleNav('auth', true)}
                className={`block w-full text-left py-2.5 px-3 rounded text-sm hover:bg-[var(--surface-inset)] ${
                  activeView === 'auth'
                    ? 'font-semibold text-[var(--accent-crimson)]'
                    : 'text-[var(--text-hanji)]'
                }`}
              >
                첫 화면 · 회원가입
              </button>
              <button
                type="button"
                onClick={handleOpenLoginClick}
                className="flex w-full items-center gap-2 py-2.5 px-3 rounded text-sm font-semibold text-[var(--accent-crimson)] hover:bg-[var(--surface-inset)] cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>기존 회원 로그인</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => handleNav('columns')}
            className={`block w-full text-left py-2.5 px-3 rounded text-sm hover:bg-[var(--surface-inset)] ${
              activeView === 'columns'
                ? 'font-semibold text-[var(--accent-crimson)]'
                : 'text-[var(--text-hanji)]'
            }`}
          >
            명리 서재
          </button>
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`block w-full text-left py-2.5 px-3 rounded text-sm hover:bg-[var(--surface-inset)] ${
              activeView === 'admin'
                ? 'font-semibold text-[var(--accent-crimson)]'
                : 'text-[var(--text-hanji)]'
            }`}
          >
            관리자 대시보드
          </button>
          {currentMember && (
            <button
              type="button"
              onClick={handleLogoutClick}
              className="flex w-full items-center gap-2 py-2.5 px-3 rounded text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:bg-[var(--surface-inset)] border-t border-[var(--border-subtle)] mt-2 pt-3 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{isPreviewMode ? '미리보기 종료 (첫 화면으로)' : '로그아웃 (첫 화면으로)'}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
