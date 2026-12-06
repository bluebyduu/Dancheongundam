import type { ContactBenefitSelection } from '@/src/types/saju';

export function formatKoreanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (!digits) return '';

  if (digits.startsWith('02')) {
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    if (digits.length <= 9) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
    }
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}`;
  }

  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
}

export function isValidOptionalPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return true;
  if (digits.startsWith('02')) {
    return digits.length >= 9 && digits.length <= 10;
  }
  return /^01[016789]\d{7,8}$/.test(digits);
}

export function maskPhoneNumber(phone: string): string {
  const formatted = formatKoreanPhone(phone);
  if (!formatted) return '';
  const parts = formatted.split('-');
  if (parts.length === 3) {
    return `${parts[0]}-${'*'.repeat(parts[1].length)}-${parts[2]}`;
  }
  return formatted;
}

export function summarizeBenefits(benefits?: ContactBenefitSelection): string[] {
  const list = ['사주 요약 및 재조회 결과 링크 발송'];
  if (benefits?.dailyFortuneReminder) {
    list.push('오늘의 개운법·행운 아이템 카드 또는 월간 운세 리마인드');
  }
  if (benefits?.loveAndColumnAlert) {
    list.push('연애운·궁합 심층 콘텐츠 및 새 칼럼 우선 안내');
  }
  return list;
}
