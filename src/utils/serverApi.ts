import type {
  ContactBenefitSelection,
  ContactConsent,
  MemberAccount,
  SavedReadingRecord,
  SignUpPayload,
} from '@/src/types/saju';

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
    if (!res.ok) return null;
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
    if (res.status === 404) {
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
    if (!res.ok) return null;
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
    if (!res.ok) return null;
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
  try {
    const res = await fetch('/api/member/password', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    if (res.status === 401) return null;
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
}> {
  const res = await fetch('/api/admin/status');
  if (!res.ok) {
    return { configured: true, source: 'env' };
  }
  return (await res.json()) as {
    configured: boolean;
    source: 'env' | 'claimed' | 'unclaimed';
  };
}

export async function apiAdminBootstrap(passcode: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
}> {
  const res = await fetch('/api/admin/bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !data.token) {
    return { ok: false, error: data.error || '초기 관리자 비밀번호 설정에 실패했습니다.' };
  }
  return { ok: true, token: data.token };
}

export async function apiAdminLogin(passcode: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !data.token) {
    return { ok: false, error: data.error || '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.' };
  }
  return { ok: true, token: data.token };
}

export async function apiChangeAdminPassword(
  token: string,
  currentPasscode: string,
  newPasscode: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/admin/password', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPasscode, newPasscode }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || '관리자 비밀번호 변경에 실패했습니다.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: '서버와 통신하는 중 오류가 발생했습니다.' };
  }
}

export async function apiFetchAdminMembers(token: string): Promise<{
  members: MemberAccount[];
  readings: SavedReadingRecord[];
} | null> {
  try {
    const res = await fetch('/api/admin/members', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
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
