import type { SajuInput } from '@/src/types/saju';

export function getDisplayName(input: Pick<SajuInput, 'name' | 'nickname'>): string {
  const nick = (input.nickname || '').trim();
  const real = (input.name || '').trim();
  return nick || real || '의뢰인';
}

export function applyDisplayHonorific(
  text: string,
  realName: string,
  displayName: string
): string {
  const cleanReal = realName.trim();
  const cleanDisplay = displayName.trim();
  if (!cleanReal || !cleanDisplay || cleanReal === cleanDisplay) {
    return text;
  }
  return text.split(`${cleanReal}님`).join(`${cleanDisplay}님`);
}
