import { ArrowRight, BookOpen, Calendar, RotateCcw, Sparkles } from 'lucide-react';
import { DancheongSeal } from '@/src/components/DancheongMotifs';
import type { MemberAccount, SavedReadingRecord } from '@/src/types/saju';

interface MyReadingsViewProps {
  currentMember: MemberAccount;
  records: SavedReadingRecord[];
  onOpenRecord: (record: SavedReadingRecord) => void;
  onNewReading: () => void;
}

export function MyReadingsView({
  currentMember,
  records,
  onOpenRecord,
  onNewReading,
}: MyReadingsViewProps) {
  const memberDisplayName = (currentMember.nickname || '').trim() || currentMember.realName;

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-5 pt-6 pb-10 md:px-8">
      <div className="rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card p-5 sm:p-7 md:p-9">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex items-start gap-3.5">
            <DancheongSeal text="記錄" size={44} />
            <div>
              <p className="text-xs font-medium text-[var(--accent-crimson)]">
                내 사주 기록첩 · 命式錄
              </p>
              <h1 className="font-display text-xl md:text-2xl font-bold text-[var(--text-hanji)] mt-1">
                {memberDisplayName}님의 풀이 기록 ({records.length}건)
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                {currentMember.isDemo
                  ? '미리보기 모드에서는 샘플 사주 기록만 열람할 수 있으며, 정보 수정은 회원가입 후 이용 가능합니다.'
                  : `목록에는 설정하신 표시용 닉네임(미입력 시 가입 이름)이 표시되며, 내부 분석 기준은 가입 실명(${currentMember.realName})으로 보존됩니다.`}
              </p>
            </div>
          </div>

          {!currentMember.isDemo && (
            <button
              type="button"
              onClick={onNewReading}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>새 사주 명식 세우기</span>
            </button>
          )}
        </div>

        {records.length === 0 ? (
          <div className="py-14 text-center space-y-4">
            <BookOpen className="w-9 h-9 text-[var(--accent-crimson)]/70 mx-auto" />
            <div>
              <p className="font-display text-lg font-bold text-[var(--text-hanji)]">
                아직 저장된 사주 풀이 기록이 없습니다
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                생년월일시를 입력해 첫 번째 사주 명식을 세워 보세요.
              </p>
            </div>
            {!currentMember.isDemo && (
              <button
                type="button"
                onClick={onNewReading}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-crimson)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>사주 명식 세우러 가기</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {records.map((record) => (
              <div
                key={record.id}
                className="rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)]/60 p-5 flex flex-col justify-between gap-4 hover:border-[var(--accent-crimson)] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[var(--text-hanji)]">
                      {record.displayName}님의 사주 명식
                    </h2>
                    <span className="font-tabular text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                      {record.createdAt}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-[var(--accent-crimson)]">
                    {record.ilganSummary}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Calendar className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span>{record.birthSummary}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {record.nickname
                      ? `표시 닉네임: ${record.nickname}`
                      : `기본 호칭: ${record.realName}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[var(--border-ink)] bg-[var(--surface-ink)] text-xs font-semibold text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>결과 다시 보기</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
