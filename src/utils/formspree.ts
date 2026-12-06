import type { SajuInput, SajuResult } from '@/src/types/saju';
import { summarizeBenefits } from '@/src/utils/phone';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xjywpldy';

export async function submitSajuToFormspree(
  input: SajuInput,
  result: SajuResult
): Promise<void> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  const realName = input.name.trim() || '익명';
  const nickname = (input.nickname || '').trim();
  const birthDate = `${input.year}-${String(input.month).padStart(2, '0')}-${String(
    input.day
  ).padStart(2, '0')}`;
  const resolvedSolarDate = `${result.resolvedSolar.year}-${String(
    result.resolvedSolar.month
  ).padStart(2, '0')}-${String(result.resolvedSolar.day).padStart(2, '0')}`;

  const calendarLabel =
    input.calendarType === 'lunar'
      ? input.isLeapMonth
        ? '음력 (윤달)'
        : '음력 (평달)'
      : '양력';

  const birthTimeLabel = input.unknownTime
    ? '태어난 시 모름'
    : `${String(input.hour).padStart(2, '0')}:${String(input.minute).padStart(2, '0')} (${
        result.pillars.hour.branchKo
      }시)`;

  const pillarsSummary = [
    result.pillars.hour.isUnknown
      ? '시주 미상'
      : `시주 ${result.pillars.hour.stemKo}${result.pillars.hour.branchKo}(${result.pillars.hour.stemHanja}${result.pillars.hour.branchHanja})`,
    `일주 ${result.pillars.day.stemKo}${result.pillars.day.branchKo}(${result.pillars.day.stemHanja}${result.pillars.day.branchHanja})`,
    `월주 ${result.pillars.month.stemKo}${result.pillars.month.branchKo}(${result.pillars.month.stemHanja}${result.pillars.month.branchHanja})`,
    `년주 ${result.pillars.year.stemKo}${result.pillars.year.branchKo}(${result.pillars.year.stemHanja}${result.pillars.year.branchHanja})`,
  ].join(' | ');

  const phoneTrimmed = (input.phoneNumber || '').trim();
  const hasPhone = phoneTrimmed.length > 0;
  const benefitItems = summarizeBenefits(input.contactBenefits);

  try {
    await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      keepalive: true,
      signal: controller.signal,
      body: JSON.stringify({
        _subject: `[단청운담 | 丹靑運談] ${realName}님 사주 명식 세우기`,
        성함_사주기준: realName,
        표시닉네임: nickname || '(미입력 · 실명 사용)',
        성별: input.gender === 'male' ? '남성 (乾)' : '여성 (坤)',
        달력구분: calendarLabel,
        입력생년월일: birthDate,
        양력환산일: resolvedSolarDate,
        태어난시: birthTimeLabel,
        사주원국: pillarsSummary,
        일간: `${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja}) · ${result.ilganProfile.symbolTitle}`,
        대운흐름: `${result.daeunDirection}(${result.daeunDirectionHanja}) · ${result.daeunStartAge}세 시작`,
        연락처: hasPhone ? phoneTrimmed : '미입력 (결과 화면 바로 확인)',
        신청혜택: hasPhone ? benefitItems.join(', ') : '해당 없음',
        개인정보수집이용동의: hasPhone
          ? input.contactConsent?.privacyRequiredAgreed
            ? '동의함 (필수)'
            : '미동의'
          : '미해당 (연락처 미입력)',
        광고성정보수신동의: input.contactConsent?.marketingOptionalAgreed
          ? '동의함 (선택)'
          : '미동의',
        접수시각: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      }),
    });
  } catch {
    // Non-blocking submission: never interrupt the Saju reading flow
  } finally {
    clearTimeout(timeoutId);
  }
}
