import type {
  ContactBenefitSelection,
  ContactConsent,
  MemberAccount,
  SavedReadingRecord,
  SignUpPayload,
} from '@/src/types/saju';
import {
  generatePasswordSalt,
  hashPasswordWithSalt,
  verifyPasswordWithSalt,
} from '@/src/utils/authCrypto';

const LOCAL_ADMIN_CRED_KEY = 'dancheong_admin_cred_v1';
const LOCAL_ADMIN_TOKEN_PREFIX = 'local-admin:';

interface LocalAdminCredential {
  salt: string;
  hash: string;
}

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

function loadLocalAdminCredential(): LocalAdminCredential | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(LOCAL_ADMIN_CRED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string' && parsed.salt && parsed.hash) {
      return { salt: parsed.salt, hash: parsed.hash };
    }
    return null;
  } catch {
    return null;
  }
}

function saveLocalAdminCredential(cred: LocalAdminCredential): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LOCAL_ADMIN_CRED_KEY, JSON.stringify(cred));
  } catch {
    // Ignore storage quota errors
  }
}

function createLocalAdminToken(): string {
  return `${LOCAL_ADMIN_TOKEN_PREFIX}${generatePasswordSalt()}`;
}

export interface ServerAuthResponse {
  member: MemberAccount;
  readings: SavedReadingRecord[];
  token: string;
}

export async function apiCheckUsernameAvailable(username: string): Promise<boolean | null> {
  try {
    const res = await fetch(
      `/api/auth/check-username?username=${encodeURIComponent(username.trim().toLowerCase())}`
    );
    if (!res.ok || !isJsonResponse(res)) return null;
    const data = (await res.json()) as { available?: boolean };
    return typeof data.available === 'boolean' ? data.available : null;
  } catch {
    return null;
  }
}

export async function apiSignUp(
  payload: SignUpPayload,
  birthSummary: string,
  ilganSummary: string
): Promise<{ ok: true; data: ServerAuthResponse } | { ok: false; error?: string; status?: number }> {
  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: payload.username,
        password: payload.password,
        realName: payload.realName,
        sajuInput: payload.sajuInput,
        birthSummary,
        ilganSummary,
      }),
    });
    if (!isJsonResponse(res)) {
      return { ok: false };
    }
    const body = (await res.json().catch(() => ({}))) as Partial<ServerAuthResponse> & {
      error?: string;
    };
    if (!res.ok || !body.member || !body.token) {
      return { ok: false, error: body.error, status: res.status };
    }
    return {
      ok: true,
      data: {
        member: body.member,
        readings: Array.isArray(body.readings) ? body.readings : [],
        token: body.token,
      },
    };
  } catch {
    return { ok: false };
  }
}

export async function apiLogin(
  username: string,
  password: string
): Promise<
  | { ok: true; data: ServerAuthResponse }
  | { ok: false; reason: 'invalid' | 'not-found' | 'network' }
> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (res.status === 404 || !isJsonResponse(res)) {
      return { ok: false, reason: 'not-found' };
    }
    if (!res.ok) {
      return { ok: false, reason: 'invalid' };
    }
    const body = (await res.json()) as ServerAuthResponse;
    if (!body?.member || !body?.token) {
      return { ok: false, reason: 'invalid' };
    }
    return { ok: true, data: body };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function apiFindUsernames(
  realName: string,
  phoneNumber: string
): Promise<string[] | null> {
  try {
    const res = await fetch('/api/auth/find-id', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ realName, phoneNumber }),
    });
    if (!res.ok || !isJsonResponse(res)) return null;
    const data = (await res.json()) as { usernames?: string[] };
    return Array.isArray(data.usernames) ? data.usernames : [];
  } catch {
    return null;
  }
}

export async function apiVerifyPasswordReset(
  username: string,
  realName: string,
  phoneNumber: string
): Promise<boolean | null> {
  try {
    const res = await fetch('/api/auth/verify-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, realName, phoneNumber }),
    });
    if (!res.ok || !isJsonResponse(res)) return null;
    const data = (await res.json()) as { verified?: boolean };
    return typeof data.verified === 'boolean' ? data.verified : null;
  } catch {
    return null;
  }
}

export async function apiResetPassword(params: {
  username: string;
  realName: string;
  phoneNumber: string;
  newPassword: string;
}): Promise<boolean | null> {
  try {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!isJsonResponse(res)) return null;
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return null;
  }
}

export async function apiSaveReading(
  token: string,
  reading: SavedReadingRecord,
  autoDefaultIdsToDelete: string[]
): Promise<void> {
  if (!token || token.startsWith('local-')) return;
  try {
    await fetch('/api/readings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reading, autoDefaultIdsToDelete }),
    });
  } catch {
    // Ignore transient network errors; local cache updated
  }
}

export async function apiUpdateNickname(token: string, nickname: string): Promise<void> {
  if (!token || token.startsWith('local-')) return;
  try {
    await fetch('/api/member/nickname', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ nickname }),
    });
  } catch {
    // Ignore transient network errors
  }
}

export async function apiChangePassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; reason?: 'wrong-current' | 'invalid-new' | 'not-found' } | null> {
  if (!token || token.startsWith('local-')) return null;
  try {
    const res = await fetch('/api/member/password', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    if (res.status === 401 || !isJsonResponse(res)) return null;
    const data = (await res.json()) as {
      success?: boolean;
      reason?: 'wrong-current' | 'invalid-new' | 'not-found';
    };
    return { success: Boolean(data.success), reason: data.reason };
  } catch {
    return null;
  }
}

export async function apiUpdatePreferences(
  token: string,
  contactBenefits: ContactBenefitSelection,
  contactConsent: ContactConsent
): Promise<void> {
  if (!token || token.startsWith('local-')) return;
  try {
    await fetch('/api/member/preferences', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ contactBenefits, contactConsent }),
    });
  } catch {
    // Ignore transient network errors
  }
}

export async function apiGetAdminStatus(): Promise<{
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
  mode: 'server' | 'local';
}> {
  try {
    const res = await fetch('/api/admin/status');
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as Partial<{
        configured: boolean;
        source: 'env' | 'claimed' | 'unclaimed';
      }>;
      if (typeof data.configured === 'boolean' && data.source) {
        return {
          configured: data.configured,
          source: data.source,
          mode: 'server',
        };
      }
    }
  } catch {
    // Static hosting (e.g. Netlify) without /api backend
  }

  const localCred = loadLocalAdminCredential();
  if (localCred) {
    return { configured: true, source: 'claimed', mode: 'local' };
  }
  return { configured: false, source: 'unclaimed', mode: 'local' };
}

export async function apiAdminBootstrap(passcode: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
}> {
  const clean = passcode.trim();
  if (clean.length < 4 || clean.length > 64) {
    return { ok: false, error: '관리자 비밀번호는 4자 이상으로 설정해 주세요.' };
  }

  try {
    const res = await fetch('/api/admin/bootstrap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: clean }),
    });
    if (isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        return { ok: false, error: data.error || '초기 관리자 비밀번호 설정에 실패했습니다.' };
      }
      return { ok: true, token: data.token };
    }
  } catch {
    // Static hosting without /api backend -> fall back to browser-local hash
  }

  if (loadLocalAdminCredential()) {
    return { ok: false, error: '이미 관리자 비밀번호가 설정되어 있습니다.' };
  }
  const salt = generatePasswordSalt();
  const hash = await hashPasswordWithSalt(clean, salt);
  saveLocalAdminCredential({ salt, hash });
  return { ok: true, token: createLocalAdminToken() };
}

export async function apiAdminLogin(passcode: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
}> {
  const clean = passcode.trim();
  if (!clean) {
    return { ok: false, error: '관리자 비밀번호를 입력해 주세요.' };
  }

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: clean }),
    });
    if (isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        return {
          ok: false,
          error: data.error || '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.',
        };
      }
      return { ok: true, token: data.token };
    }
  } catch {
    // Static hosting without /api backend -> fall back to browser-local hash verification
  }

  const localCred = loadLocalAdminCredential();
  if (!localCred) {
    return { ok: false, error: '먼저 관리자 비밀번호를 설정해 주세요.' };
  }
  const verified = await verifyPasswordWithSalt(clean, localCred.salt, localCred.hash);
  if (!verified) {
    return { ok: false, error: '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.' };
  }
  return { ok: true, token: createLocalAdminToken() };
}

export async function apiChangeAdminPassword(
  token: string,
  currentPasscode: string,
  newPasscode: string
): Promise<{ ok: boolean; error?: string }> {
  const cur = currentPasscode.trim();
  const next = newPasscode.trim();
  if (!cur) {
    return { ok: false, error: '현재 관리자 비밀번호를 입력해 주세요.' };
  }
  if (next.length < 4 || next.length > 64) {
    return { ok: false, error: '새 관리자 비밀번호는 4자 이상으로 설정해 주세요.' };
  }

  if (!token.startsWith(LOCAL_ADMIN_TOKEN_PREFIX)) {
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPasscode: cur, newPasscode: next }),
      });
      if (isJsonResponse(res)) {
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || '관리자 비밀번호 변경에 실패했습니다.' };
        }
        return { ok: true };
      }
    } catch {
      return { ok: false, error: '서버와 통신하는 중 오류가 발생했습니다.' };
    }
  }

  const localCred = loadLocalAdminCredential();
  if (!localCred) {
    return { ok: false, error: '저장된 관리자 비밀번호 정보를 찾을 수 없습니다.' };
  }
  const verified = await verifyPasswordWithSalt(cur, localCred.salt, localCred.hash);
  if (!verified) {
    return { ok: false, error: '현재 관리자 비밀번호가 일치하지 않습니다.' };
  }
  const salt = generatePasswordSalt();
  const hash = await hashPasswordWithSalt(next, salt);
  saveLocalAdminCredential({ salt, hash });
  return { ok: true };
}

export async function apiFetchAdminMembers(token: string): Promise<{
  members: MemberAccount[];
  readings: SavedReadingRecord[];
} | null> {
  if (!token || token.startsWith(LOCAL_ADMIN_TOKEN_PREFIX)) {
    return null;
  }
  try {
    const res = await fetch('/api/admin/members', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok || !isJsonResponse(res)) return null;
    const data = (await res.json()) as {
      members?: MemberAccount[];
      readings?: SavedReadingRecord[];
    };
    return {
      members: Array.isArray(data.members) ? data.members : [],
      readings: Array.isArray(data.readings) ? data.readings : [],
    };
  } catch {
    return null;
  }
}

export async function apiDeleteAdminMembers(token: string, memberIds: string[]): Promise<boolean> {
  if (!token || token.startsWith(LOCAL_ADMIN_TOKEN_PREFIX)) {
    return true;
  }
  try {
    const res = await fetch('/api/admin/members', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ memberIds }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiResetAdminMembers(token: string): Promise<boolean> {
  if (!token || token.startsWith(LOCAL_ADMIN_TOKEN_PREFIX)) {
    return true;
  }
  try {
    const res = await fetch('/api/admin/members/reset', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}
