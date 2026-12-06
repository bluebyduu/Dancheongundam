import { ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DancheongSeal } from '@/src/components/DancheongMotifs';
import type { AppView, MemberAccount } from '@/src/types/saju';

interface FooterProps {
  brandTitle: string;
  noticeText: string;
  hasResult: boolean;
  currentMember: MemberAccount | null;
  onNavigateView: (view: AppView, focusInput?: boolean) => void;
  onOpenEditModal: () => void;
  onOpenMyPage: () => void;
  onLogout: () => void;
}

export function Footer({
  brandTitle,
  noticeText,
  hasResult,
  currentMember,
  onNavigateView,
  onOpenEditModal,
  onOpenMyPage,
  onLogout,
}: FooterProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrivacyOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <footer className="mt-14 border-t border-[var(--border-ink)] bg-[var(--surface-ink)]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <DancheongSeal text="丹靑運談" size={40} />
            <div>
              <p className="font-display text-base font-bold text-[var(--text-hanji)]">
                {brandTitle}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1 max-w-lg leading-relaxed">
                {noticeText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[var(--text-muted)]">
            {currentMember ? (
              <>
                {!currentMember.isDemo && (
                  <>
                    <button
                      type="button"
                      onClick={onOpenMyPage}
                      className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
                    >
                      마이페이지
                    </button>
                    <button
                      type="button"
                      onClick={onOpenEditModal}
                      className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
                    >
                      내 사주 명식 수정하기
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onNavigateView('my-readings')}
                  className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
                >
                  내 풀이 기록
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="hover:text-[var(--accent-crimson)] cursor-pointer whitespace-nowrap"
                >
                  {currentMember.isDemo ? '미리보기 종료' : '로그아웃'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateView('auth', true)}
                className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
              >
                가입 · 로그인
              </button>
            )}
            {hasResult && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateView('result')}
                  className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
                >
                  심층 분석 결과
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateView('fortunes')}
                  className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
                >
                  다양한 운세 보기
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onNavigateView('columns')}
              className="hover:text-[var(--text-hanji)] cursor-pointer whitespace-nowrap"
            >
              명리 서재
            </button>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="font-medium text-[var(--text-hanji)] hover:text-[var(--accent-crimson)] cursor-pointer whitespace-nowrap"
            >
              개인정보 처리방침
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('admin')}
              className="hover:text-[var(--accent-crimson)] cursor-pointer whitespace-nowrap"
            >
              관리자 운영실
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>© {new Date().getFullYear()} {brandTitle}. 전통 명리 인문학 기록소.</span>
          <span>한지 · 청자블루 · 노을핑크의 서정을 담은 정통 만세력</span>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {privacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="단청운담 개인정보 처리방침"
          onClick={() => setPrivacyOpen(false)}
          className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--surface-ink)]/95 backdrop-blur-md">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-hanji)]">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-crimson)]" />
                <span>{brandTitle} · 개인정보 처리방침</span>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="개인정보 처리방침 닫기"
                className="w-9 h-9 rounded-md border border-[var(--border-ink)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  1. 수집하는 개인정보 항목 및 선택 입력 원칙
                </h3>
                <p>
                  단청운담(丹靑運談)은 이름·성별·생년월일시를 바탕으로 브라우저 내에서 만세력을 산출하며, 이용자가 원하시는 경우에 한하여{' '}
                  <strong className="text-[var(--text-hanji)]">휴대폰 번호(연락처), 선택 혜택 항목, 동의 여부</strong>를 추가로 수집합니다.
                  연락처를 입력하지 않으셔도 기본 및 심층 사주풀이는 제한 없이 이용하실 수 있습니다.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  2. 개인정보 수집·이용 목적
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>생년월일·출생시간 기반 사주 요약 및 결과 재조회 링크 발송</li>
                  <li>이용자가 선택한 개운법·행운 아이템 카드, 월간 운세 리마인드, 연애·궁합 심층 콘텐츠 안내</li>
                  <li>(별도 광고성 정보 수신 동의 시) 신규 운세·이벤트·프로모션 소식 안내</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  3. 보유·이용 기간 및 수신 중단 권리
                </h3>
                <p>
                  수집된 연락처와 선택 혜택 정보는 안내 목적 달성 시 또는 이용자의 동의 철회·수신 거부 요청 시 지체 없이 파기합니다.
                  입력하신 연락처는 안내 목적 외 제3자에게 임의로 제공되지 않으며, 언제든 수신을 중단하실 수 있습니다.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[var(--text-hanji)]">
                  4. 동의 거부 권리 안내
                </h3>
                <p>
                  이용자는 개인정보 수집 및 이용 동의(연락처 입력 시 필수) 및 영리 목적 광고성 정보 수신 동의(선택)를 거부할 수 있으며,
                  연락처 미입력 시 별도의 동의 절차 없이 모든 사주풀이와 만세력 원국표를 즉시 확인하실 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
