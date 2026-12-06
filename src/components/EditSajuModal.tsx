import { Clock, Sparkles, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DancheongSeal } from '@/src/components/DancheongMotifs';
import type { CalendarType, Gender, MemberAccount, SajuInput } from '@/src/types/saju';
import { TWELVE_BRANCH_TIME_OPTIONS } from '@/src/utils/sajuEngine';

interface EditSajuModalProps {
  isOpen: boolean;
  currentMember: MemberAccount;
  currentInput: SajuInput;
  onClose: () => void;
  onSubmit: (input: SajuInput) => void;
}

function toDateString(y: number, m: number, d: number): string {
  const yy = String(Math.min(2100, Math.max(1900, y))).padStart(4, '0');
  const mm = String(Math.min(12, Math.max(1, m))).padStart(2, '0');
  const dd = String(Math.min(31, Math.max(1, d))).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function toTimeString(h: number, min: number): string {
  return `${String(Math.min(23, Math.max(0, h))).padStart(2, '0')}:${String(
    Math.min(59, Math.max(0, min))
  ).padStart(2, '0')}`;
}

export function EditSajuModal({
  isOpen,
  currentMember,
  currentInput,
  onClose,
  onSubmit,
}: EditSajuModalProps) {
  const normalizeFormState = (input: SajuInput): SajuInput => ({
    ...input,
    name: currentMember.realName,
    nickname: input.nickname || '',
    phoneNumber: input.phoneNumber || currentMember.phoneNumber || '',
    contactBenefits: input.contactBenefits || currentMember.contactBenefits,
    contactConsent: input.contactConsent || currentMember.contactConsent,
  });

  const [form, setForm] = useState<SajuInput>(() => normalizeFormState(currentInput));

  useEffect(() => {
    if (isOpen) {
      setForm(normalizeFormState(currentInput));
    }
  }, [isOpen, currentInput, currentMember]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedBranchIdx = Math.floor((form.hour + 1) / 2) % 12;
  const dateInputValue = toDateString(form.year, form.month, form.day);
  const timeInputValue = toTimeString(form.hour, form.minute);

  const handleDateChange = (val: string) => {
    if (!val) return;
    const [yStr, mStr, dStr] = val.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    const d = Number(dStr);
    if (y && m && d) {
      setForm((prev) => ({ ...prev, year: y, month: m, day: d }));
    }
  };

  const handleTimeChange = (val: string) => {
    if (!val) return;
    const [hStr, minStr] = val.split(':');
    const h = Number(hStr);
    const min = Number(minStr);
    if (!Number.isNaN(h) && !Number.isNaN(min)) {
      setForm((prev) => ({ ...prev, hour: h, minute: min }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRealName = currentMember.realName.trim();
    const trimmedNickname = (form.nickname || '').trim().slice(0, 12);

    const safeYear = Math.min(2100, Math.max(1900, Number(form.year) || 1995));
    const safeMonth = Math.min(12, Math.max(1, Number(form.month) || 5));
    const safeDay = Math.min(31, Math.max(1, Number(form.day) || 15));
    const safeHour = Math.min(23, Math.max(0, Number(form.hour) || 0));
    const safeMinute = Math.min(59, Math.max(0, Number(form.minute) || 0));

    const normalized: SajuInput = {
      ...form,
      name: trimmedRealName,
      nickname: trimmedNickname,
      year: safeYear,
      month: safeMonth,
      day: safeDay,
      hour: safeHour,
      minute: safeMinute,
    };
    onSubmit(normalized);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="내 사주 명식 수정하기"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card shadow-2xl"
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[var(--border-ink)] bg-[var(--surface-ink)]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <DancheongSeal text="命式" size={38} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-[var(--accent-crimson)]">
                가입 실명 기준: {currentMember.realName}님
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-hanji)]">
                내 사주 명식 수정하기 · 命式修正
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="명식 수정 창 닫기"
            className="w-9 h-9 rounded-md border border-[var(--border-ink)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Form Body (Core Saju Birth Info Only) */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-5" noValidate>
          {/* Display Nickname (Optional) */}
          <div className="md:col-span-4">
            <label htmlFor="edit-saju-nickname" className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              닉네임 <span className="text-[var(--accent-crimson)]">(표시용 · 선택)</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="edit-saju-nickname"
                type="text"
                value={form.nickname || ''}
                onChange={(e) => {
                  const isComposing = (e.nativeEvent as InputEvent).isComposing;
                  const nextVal = isComposing ? e.target.value : e.target.value.slice(0, 12);
                  setForm({ ...form, nickname: nextVal });
                }}
                onCompositionEnd={(e) => {
                  const clipped = e.currentTarget.value.slice(0, 12);
                  if (clipped !== (form.nickname || '')) {
                    setForm((prev) => ({ ...prev, nickname: clipped }));
                  }
                }}
                placeholder={`${currentMember.realName} (미입력 시 실명)`}
                maxLength={12}
                className="w-full h-11 pl-9 pr-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-crimson)] focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] leading-snug">
              ※ 계산·저장은 가입 실명(<strong className="text-[var(--text-hanji)]">{currentMember.realName}</strong>)으로 적용되고 화면에는 닉네임이 표시됩니다.
            </p>
          </div>

          {/* Gender Radio Buttons */}
          <div className="md:col-span-4">
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              성별 · 乾坤
            </span>
            <div
              role="radiogroup"
              aria-label="성별 선택"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11"
            >
              {(['male', 'female'] as Gender[]).map((g) => {
                const checked = form.gender === g;
                return (
                  <label
                    key={g}
                    className={`flex items-center justify-center rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer select-none ${
                      checked
                        ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="edit-gender"
                      value={g}
                      checked={checked}
                      onChange={() => setForm({ ...form, gender: g })}
                      className="sr-only"
                    />
                    <span>{g === 'male' ? '남성 (乾)' : '여성 (坤)'}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Calendar Type (Solar / Lunar) + Optional Leap Month */}
          <div className="md:col-span-4">
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              달력 구분 · 陽陰
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] h-11">
              {(['solar', 'lunar'] as CalendarType[]).map((cal) => (
                <button
                  key={cal}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      calendarType: cal,
                      isLeapMonth: cal === 'solar' ? false : form.isLeapMonth,
                    })
                  }
                  className={`rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    form.calendarType === cal
                      ? 'bg-[var(--accent-jade)] text-[var(--accent-on-secondary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
                  }`}
                >
                  {cal === 'solar' ? '양력 (陽曆)' : '음력 (陰曆)'}
                </button>
              ))}
            </div>
            {form.calendarType === 'lunar' && (
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--text-hanji)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isLeapMonth}
                  onChange={(e) => setForm({ ...form, isLeapMonth: e.target.checked })}
                  className="accent-[var(--accent-crimson)] w-4 h-4"
                />
                <span>윤달(閏月) 출생 여부</span>
              </label>
            )}
          </div>

          {/* Birth Date Input */}
          <div className="md:col-span-5">
            <label htmlFor="edit-saju-date" className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              생년월일 ({form.calendarType === 'lunar' ? '음력 기준 날짜' : '양력 기준 날짜'})
            </label>
            <input
              id="edit-saju-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={dateInputValue}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
            />
          </div>

          {/* Birth Time */}
          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="edit-saju-time" className="text-xs font-medium text-[var(--text-muted)]">
                태어난 시 · 時柱 (시:분 및 12지신 선택)
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.unknownTime}
                  onChange={(e) => setForm({ ...form, unknownTime: e.target.checked })}
                  className="accent-[var(--accent-crimson)] w-3.5 h-3.5"
                />
                <span>태어난 시 모름</span>
              </label>
            </div>

            {form.unknownTime ? (
              <div className="h-11 px-3.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-inset)]/60 flex items-center text-xs text-[var(--text-muted)]">
                <Clock className="w-3.5 h-3.5 mr-2 opacity-75 shrink-0" />
                <span>시주(時柱) 미상으로 삼주(년·월·일주) 중심 풀이 진행</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  id="edit-saju-time"
                  type="time"
                  value={timeInputValue}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-sm text-[var(--text-hanji)] tabular-nums focus:border-[var(--accent-crimson)] focus:outline-none"
                />
                <select
                  aria-label="12지신 시간대 빠른 선택"
                  value={selectedBranchIdx}
                  onChange={(e) => {
                    const opt = TWELVE_BRANCH_TIME_OPTIONS.find(
                      (o) => o.branchIdx === Number(e.target.value)
                    );
                    if (opt) {
                      setForm({ ...form, hour: opt.representativeHour, minute: 0 });
                    }
                  }}
                  className="w-full h-11 px-3 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm text-[var(--text-hanji)] focus:border-[var(--accent-crimson)] focus:outline-none"
                >
                  {TWELVE_BRANCH_TIME_OPTIONS.map((opt) => (
                    <option key={opt.branchIdx} value={opt.branchIdx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Modal Footer Actions */}
          <div className="md:col-span-12 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-md border border-[var(--border-ink)] bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--text-hanji)] hover:border-[var(--accent-crimson)] transition-colors cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              className="h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-crimson)] px-7 text-xs sm:text-sm font-semibold text-[var(--accent-on-primary)] hover:brightness-95 transition-all border border-[var(--border-ink)] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>저장 및 운세 확인하기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
