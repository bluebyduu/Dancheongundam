import { signInWithPopup, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '@/src/firebase';
import type {
  AnalyticsData,
  ArticlePost,
  ContactBenefitSelection,
  ContactConsent,
  MemberAccount,
  SajuInput,
  SavedReadingRecord,
  SiteConfig,
} from '@/src/types/saju';

export const ADMIN_EMAIL = 'kmj890309@gmail.com';

export function isVerifiedFirebaseUser(user: User | null): user is User {
  return Boolean(user && user.emailVerified);
}

export function isAdminFirebaseUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      (user.email || '').trim().toLowerCase() === ADMIN_EMAIL
  );
}

export async function signInWithGooglePopup(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeMemberPayload(
  member: MemberAccount,
  ownerUid: string,
  includeCreatedAt: boolean
): Record<string, unknown> {
  const username = (member.username || '').trim().toLowerCase().slice(0, 16);
  const realName = member.realName.trim().slice(0, 5) || '회원';
  const nickname = (member.nickname || '').trim().slice(0, 12);
  const phoneNumber = (member.phoneNumber || '010-0000-0000').trim().slice(0, 24);
  const joinedAt = (member.joinedAt || '').trim().slice(0, 32) || '2026.01.01';
  const lastLoginAt = (member.lastLoginAt || '').trim().slice(0, 32);
  const lastReadingAt = (member.lastReadingAt || '').trim().slice(0, 32);
  const readingCount = Math.max(0, Math.min(100000, Math.floor(member.readingCount || 0)));

  const contactBenefits: ContactBenefitSelection = {
    dailyFortuneReminder: Boolean(member.contactBenefits?.dailyFortuneReminder),
    loveAndColumnAlert: Boolean(member.contactBenefits?.loveAndColumnAlert),
  };
  const contactConsent: ContactConsent = {
    privacyRequiredAgreed: member.contactConsent?.privacyRequiredAgreed ?? true,
    marketingOptionalAgreed: Boolean(member.contactConsent?.marketingOptionalAgreed),
  };

  const base: Record<string, unknown> = {
    id: sanitizeId(member.id, 'mem'),
    ownerUid: sanitizeId(ownerUid, 'uid'),
    username,
    passwordHash: (member.passwordHash || '').slice(0, 256),
    passwordSalt: (member.passwordSalt || '').slice(0, 128),
    phoneNumber,
    realName,
    nickname,
    joinedAt,
    readingCount,
    lastLoginAt,
    lastReadingAt,
    isDemo: false,
    contactBenefits,
    contactConsent,
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    base.createdAt = serverTimestamp();
  }

  return base;
}

function sanitizeSajuInputMap(input: SajuInput, realName: string, nickname: string): SajuInput {
  return {
    name: realName.trim().slice(0, 5) || '회원',
    nickname: nickname.trim().slice(0, 12),
    gender: input.gender === 'female' ? 'female' : 'male',
    calendarType: input.calendarType === 'lunar' ? 'lunar' : 'solar',
    isLeapMonth: Boolean(input.isLeapMonth),
    year: Math.min(2100, Math.max(1900, Math.floor(Number(input.year) || 1995))),
    month: Math.min(12, Math.max(1, Math.floor(Number(input.month) || 1))),
    day: Math.min(31, Math.max(1, Math.floor(Number(input.day) || 1))),
    hour: Math.min(23, Math.max(0, Math.floor(Number(input.hour) || 0))),
    minute: Math.min(59, Math.max(0, Math.floor(Number(input.minute) || 0))),
    unknownTime: Boolean(input.unknownTime),
    ...(input.phoneNumber ? { phoneNumber: input.phoneNumber.trim().slice(0, 24) } : {}),
    ...(input.contactBenefits
      ? {
          contactBenefits: {
            dailyFortuneReminder: Boolean(input.contactBenefits.dailyFortuneReminder),
            loveAndColumnAlert: Boolean(input.contactBenefits.loveAndColumnAlert),
          },
        }
      : {}),
    ...(input.contactConsent
      ? {
          contactConsent: {
            privacyRequiredAgreed: Boolean(input.contactConsent.privacyRequiredAgreed),
            marketingOptionalAgreed: Boolean(input.contactConsent.marketingOptionalAgreed),
          },
        }
      : {}),
  };
}

function sanitizeReadingPayload(
  reading: SavedReadingRecord,
  ownerUid: string,
  includeCreatedAt: boolean
): Record<string, unknown> {
  const realName = reading.realName.trim().slice(0, 5) || '회원';
  const nickname = (reading.nickname || '').trim().slice(0, 12);
  const displayName = (reading.displayName || nickname || realName).trim().slice(0, 12);

  const base: Record<string, unknown> = {
    id: sanitizeId(reading.id, 'rec'),
    ownerUid: sanitizeId(ownerUid, 'uid'),
    memberId: sanitizeId(reading.memberId, 'mem'),
    realName,
    nickname,
    displayName,
    input: sanitizeSajuInputMap(reading.input, realName, nickname),
    birthSummary: (reading.birthSummary || '').slice(0, 120),
    ilganSummary: (reading.ilganSummary || '').slice(0, 160),
    createdAtLabel: (reading.createdAt || '').slice(0, 32) || '2026.01.01',
    isAutoDefault: Boolean(reading.isAutoDefault),
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    base.createdAt = serverTimestamp();
  }

  return base;
}

function mapDocToMember(data: Record<string, unknown>, docId: string): MemberAccount {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    username: typeof data.username === 'string' ? data.username : undefined,
    passwordHash: typeof data.passwordHash === 'string' ? data.passwordHash : undefined,
    passwordSalt: typeof data.passwordSalt === 'string' ? data.passwordSalt : undefined,
    phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber : undefined,
    realName: typeof data.realName === 'string' ? data.realName : '회원',
    nickname: typeof data.nickname === 'string' ? data.nickname : '',
    joinedAt: typeof data.joinedAt === 'string' ? data.joinedAt : '',
    readingCount: typeof data.readingCount === 'number' ? data.readingCount : 1,
    lastLoginAt: typeof data.lastLoginAt === 'string' ? data.lastLoginAt : '',
    lastReadingAt: typeof data.lastReadingAt === 'string' ? data.lastReadingAt : '',
    isDemo: false,
    contactBenefits: (data.contactBenefits as ContactBenefitSelection | undefined) || undefined,
    contactConsent: (data.contactConsent as ContactConsent | undefined) || undefined,
  };
}

function mapDocToReading(data: Record<string, unknown>, docId: string): SavedReadingRecord {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    memberId: typeof data.memberId === 'string' ? data.memberId : '',
    realName: typeof data.realName === 'string' ? data.realName : '회원',
    nickname: typeof data.nickname === 'string' ? data.nickname : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : '회원',
    input: data.input as SajuInput,
    birthSummary: typeof data.birthSummary === 'string' ? data.birthSummary : '',
    ilganSummary: typeof data.ilganSummary === 'string' ? data.ilganSummary : '',
    createdAt:
      typeof data.createdAtLabel === 'string'
        ? data.createdAtLabel
        : typeof data.createdAt === 'string'
        ? data.createdAt
        : '',
    isAutoDefault: Boolean(data.isAutoDefault),
  };
}

export async function checkUsernameAvailableCloud(username: string): Promise<boolean> {
  const normalized = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{4,16}$/.test(normalized)) return false;
  const path = `publicUsernames/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'publicUsernames', normalized));
    return !snap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function registerMemberAndReadingInCloud(
  member: MemberAccount,
  reading: SavedReadingRecord,
  ownerUid: string
): Promise<void> {
  const memberId = sanitizeId(member.id, 'mem');
  const username = (member.username || '').trim().toLowerCase();
  const batch = writeBatch(db);

  if (username && /^[a-z0-9_]{4,16}$/.test(username)) {
    batch.set(doc(db, 'publicUsernames', username), {
      username,
      ownerUid: sanitizeId(ownerUid, 'uid'),
      createdAt: serverTimestamp(),
    });
  }

  batch.set(
    doc(db, 'members', memberId),
    sanitizeMemberPayload(member, ownerUid, true)
  );

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `members/${memberId}`);
  }

  const readingId = sanitizeId(reading.id, 'rec');
  try {
    await setDoc(
      doc(db, 'readings', readingId),
      sanitizeReadingPayload(reading, ownerUid, true)
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `readings/${readingId}`);
  }
}

export async function saveReadingInCloud(
  reading: SavedReadingRecord,
  ownerUid: string,
  autoDefaultIdsToDelete: string[] = []
): Promise<void> {
  const readingId = sanitizeId(reading.id, 'rec');
  try {
    await setDoc(
      doc(db, 'readings', readingId),
      sanitizeReadingPayload(reading, ownerUid, true)
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `readings/${readingId}`);
  }

  for (const oldId of autoDefaultIdsToDelete) {
    const cleanOld = sanitizeId(oldId, 'rec');
    try {
      await deleteDoc(doc(db, 'readings', cleanOld));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `readings/${cleanOld}`);
    }
  }
}

export async function updateMemberNicknameInCloud(
  memberId: string,
  nickname: string,
  relatedReadings: SavedReadingRecord[]
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'mem');
  const cleanNickname = nickname.trim().slice(0, 12);
  try {
    await updateDoc(doc(db, 'members', cleanId), {
      nickname: cleanNickname,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `members/${cleanId}`);
  }

  for (const r of relatedReadings) {
    const rid = sanitizeId(r.id, 'rec');
    const nextDisplay = (cleanNickname || r.realName).trim().slice(0, 12);
    try {
      await updateDoc(doc(db, 'readings', rid), {
        nickname: cleanNickname,
        displayName: nextDisplay,
        input: sanitizeSajuInputMap(r.input, r.realName, cleanNickname),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `readings/${rid}`);
    }
  }
}

export async function updateMemberPasswordInCloud(
  memberId: string,
  passwordHash: string,
  passwordSalt: string
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'mem');
  try {
    await updateDoc(doc(db, 'members', cleanId), {
      passwordHash: passwordHash.slice(0, 256),
      passwordSalt: passwordSalt.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `members/${cleanId}`);
  }
}

export async function updateMemberLoginInCloud(
  memberId: string,
  lastLoginAt: string
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'mem');
  try {
    await updateDoc(doc(db, 'members', cleanId), {
      lastLoginAt: lastLoginAt.slice(0, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `members/${cleanId}`);
  }
}

export async function updateMemberPreferencesInCloud(
  memberId: string,
  contactBenefits: ContactBenefitSelection,
  contactConsent: ContactConsent
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'mem');
  try {
    await updateDoc(doc(db, 'members', cleanId), {
      contactBenefits: {
        dailyFortuneReminder: Boolean(contactBenefits.dailyFortuneReminder),
        loveAndColumnAlert: Boolean(contactBenefits.loveAndColumnAlert),
      },
      contactConsent: {
        privacyRequiredAgreed: Boolean(contactConsent.privacyRequiredAgreed),
        marketingOptionalAgreed: Boolean(contactConsent.marketingOptionalAgreed),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `members/${cleanId}`);
  }
}

export async function updateMemberReadingStatsInCloud(
  memberId: string,
  nickname: string,
  readingCount: number,
  lastReadingAt: string
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'mem');
  try {
    await updateDoc(doc(db, 'members', cleanId), {
      nickname: nickname.trim().slice(0, 12),
      readingCount: Math.max(0, Math.min(100000, Math.floor(readingCount))),
      lastReadingAt: lastReadingAt.slice(0, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `members/${cleanId}`);
  }
}

export async function deleteMembersInCloud(
  membersToDelete: MemberAccount[],
  readingsToDelete: SavedReadingRecord[]
): Promise<void> {
  for (const r of readingsToDelete) {
    const rid = sanitizeId(r.id, 'rec');
    try {
      await deleteDoc(doc(db, 'readings', rid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `readings/${rid}`);
    }
  }

  for (const m of membersToDelete) {
    const mid = sanitizeId(m.id, 'mem');
    try {
      await deleteDoc(doc(db, 'members', mid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `members/${mid}`);
    }
    const uname = (m.username || '').trim().toLowerCase();
    if (uname && /^[a-z0-9_]{4,16}$/.test(uname)) {
      try {
        await deleteDoc(doc(db, 'publicUsernames', uname));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `publicUsernames/${uname}`);
      }
    }
  }
}

export function subscribeCloudMembersAndReadings(
  user: User,
  onMembers: (members: MemberAccount[]) => void,
  onReadings: (readings: SavedReadingRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!isVerifiedFirebaseUser(user)) {
    return () => {};
  }

  const admin = isAdminFirebaseUser(user);
  const membersQuery = admin
    ? collection(db, 'members')
    : query(collection(db, 'members'), where('ownerUid', '==', user.uid));

  const readingsQuery = admin
    ? collection(db, 'readings')
    : query(collection(db, 'readings'), where('ownerUid', '==', user.uid));

  const unsubMembers = onSnapshot(
    membersQuery,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapDocToMember(d.data() as Record<string, unknown>, d.id)
      );
      list.sort((a, b) => (b.joinedAt || '').localeCompare(a.joinedAt || ''));
      onMembers(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'members');
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );

  const unsubReadings = onSnapshot(
    readingsQuery,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapDocToReading(d.data() as Record<string, unknown>, d.id)
      );
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onReadings(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'readings');
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );

  return () => {
    unsubMembers();
    unsubReadings();
  };
}

export async function loadSiteConfigFromCloud(): Promise<SiteConfig | null> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SiteConfig>;
    if (!data.texts || !data.theme || !data.seo) return null;
    return {
      texts: data.texts,
      theme: data.theme,
      seo: data.seo,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteConfig/main');
  }
}

export async function saveSiteConfigInCloud(config: SiteConfig): Promise<void> {
  if (!isAdminFirebaseUser(auth.currentUser)) return;
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), {
      texts: config.texts,
      theme: config.theme,
      seo: config.seo,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteConfig/main');
  }
}

export async function saveArticlesInCloud(articles: ArticlePost[]): Promise<void> {
  if (!isAdminFirebaseUser(auth.currentUser)) return;
  for (const a of articles) {
    const aid = sanitizeId(a.id, 'col');
    try {
      await setDoc(doc(db, 'articles', aid), {
        id: aid,
        title: a.title.slice(0, 160),
        hanjaSubtitle: a.hanjaSubtitle.slice(0, 120),
        category: a.category,
        author: a.author.slice(0, 60),
        publishedAt: a.publishedAt.slice(0, 24),
        readTime: a.readTime.slice(0, 24),
        imageUrl: a.imageUrl.slice(0, 512),
        summary: a.summary.slice(0, 500),
        content: a.content.slice(0, 20000),
        featured: Boolean(a.featured),
        published: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `articles/${aid}`);
    }
  }
}

export async function saveAnalyticsInCloud(analytics: AnalyticsData): Promise<void> {
  if (!isAdminFirebaseUser(auth.currentUser)) return;
  try {
    await setDoc(doc(db, 'analytics', 'main'), {
      totalVisits: Math.max(0, Math.floor(analytics.totalVisits)),
      totalCalculations: Math.max(0, Math.floor(analytics.totalCalculations)),
      totalColumnReads: Math.max(0, Math.floor(analytics.totalColumnReads)),
      totalShares: Math.max(0, Math.floor(analytics.totalShares)),
      dailyMetrics: analytics.dailyMetrics.slice(-30),
      ilganCounts: analytics.ilganCounts,
      deviceCounts: analytics.deviceCounts,
      recentReadings: analytics.recentReadings.slice(0, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'analytics/main');
  }
}

export async function loadAnalyticsFromCloud(): Promise<AnalyticsData | null> {
  if (!isAdminFirebaseUser(auth.currentUser)) return null;
  try {
    const snap = await getDoc(doc(db, 'analytics', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<AnalyticsData>;
    if (typeof data.totalVisits !== 'number') return null;
    return {
      totalVisits: data.totalVisits,
      totalCalculations: Number(data.totalCalculations) || 0,
      totalColumnReads: Number(data.totalColumnReads) || 0,
      totalShares: Number(data.totalShares) || 0,
      dailyMetrics: Array.isArray(data.dailyMetrics) ? data.dailyMetrics : [],
      ilganCounts: data.ilganCounts || {},
      deviceCounts: data.deviceCounts || { desktop: 0, tablet: 0, mobile: 0 },
      recentReadings: Array.isArray(data.recentReadings) ? data.recentReadings : [],
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'analytics/main');
  }
}
