import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'dancheong-store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredMember {
  id: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  phoneNumber: string;
  realName: string;
  nickname: string;
  joinedAt: string;
  readingCount: number;
  lastLoginAt?: string;
  lastReadingAt?: string;
  isDemo: false;
  contactBenefits?: {
    dailyFortuneReminder: boolean;
    loveAndColumnAlert: boolean;
  };
  contactConsent?: {
    privacyRequiredAgreed: boolean;
    marketingOptionalAgreed: boolean;
  };
}

interface StoredReading {
  id: string;
  memberId: string;
  realName: string;
  nickname: string;
  displayName: string;
  input: Record<string, unknown>;
  birthSummary: string;
  ilganSummary: string;
  createdAt: string;
  isAutoDefault?: boolean;
}

interface PersistedStore {
  members: StoredMember[];
  readings: StoredReading[];
  adminCredential?: {
    hash: string;
    salt: string;
  } | null;
}

function loadStore(): PersistedStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { members: [], readings: [], adminCredential: null };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      members: Array.isArray(parsed.members) ? parsed.members : [],
      readings: Array.isArray(parsed.readings) ? parsed.readings : [],
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    return { members: [], readings: [], adminCredential: null };
  }
}

function saveStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeStringCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  sub: string;
  role: 'member' | 'admin';
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyBearerToken(authHeader: unknown): TokenPayload | null {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeStringCompare(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Date.now()) return null;
    if (parsed.role !== 'member' && parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

function toPublicMember(m: StoredMember) {
  return {
    id: m.id,
    username: m.username,
    phoneNumber: m.phoneNumber,
    realName: m.realName,
    nickname: m.nickname,
    joinedAt: m.joinedAt,
    readingCount: m.readingCount,
    lastLoginAt: m.lastLoginAt,
    lastReadingAt: m.lastReadingAt,
    isDemo: false as const,
    contactBenefits: m.contactBenefits,
    contactConsent: m.contactConsent,
  };
}

function formatKoreanDateTimeNow(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${d} ${hh}:${mm}`;
}

function formatKoreanDateNow(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  let store = loadStore();

  // Optional AI Deep Saju Report endpoint (uses server-side GEMINI_API_KEY when available)
  app.post('/api/saju-report', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        fallback: true,
        message: 'Server AI key not configured; using built-in Myeongri engine.',
      });
      return;
    }

    const {
      name,
      gender,
      age,
      pillarsSummary,
      ilganSymbol,
      ohaengSummary,
      tenGodsSummary,
      currentDaeun,
      todayIljin,
    } = req.body || {};

    if (!pillarsSummary || !ilganSymbol) {
      res.status(400).json({ error: 'Missing required Saju summary fields.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `당신은 한국 전통 명리학과 인문학적 통찰을 겸비한 따뜻한 사주 상담가입니다. 아래 만세력 데이터를 바탕으로, 한 편의 품격 있는 자기계발서나 다정한 위로의 편지처럼 깊이 있고 구체적인 한국어 심층 사주 리포트를 JSON으로 작성해 주세요.

[의뢰인 정보]
- 이름: ${name || '의뢰인'} (성별: ${gender === 'female' ? '여성' : '남성'}, 만/세는 나이 약 ${age}세)
- 사주 원국: ${pillarsSummary}
- 일간 상징: ${ilganSymbol}
- 오행 분포: ${ohaengSummary}
- 십성 분포: ${tenGodsSummary}
- 현재 대운: ${currentDaeun}
- 오늘의 일진: ${todayIljin}

[작성 규칙]
- 각 항목은 상투적인 훈계 대신 내담자의 나이와 원국·오행·십성·대운 맥락을 자연스럽게 녹여 250~400자 내외로 서정적이고 실용적으로 작성하세요.
- gmhs 객체의 year(초년기), month(청년기), day(중년기), hour(말년기)는 각각 180자 이상으로 작성하세요.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            '당신은 단청운담(丹靑運談)의 수석 명리학자입니다. 지정된 JSON 스키마에 맞춰 정갈하고 따뜻한 한국어 문장으로만 응답하세요.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              total_summary: { type: Type.STRING },
              today_luck_title: { type: Type.STRING },
              today_luck_detail: { type: Type.STRING },
              personality_deep: { type: Type.STRING },
              wealth_strategy: { type: Type.STRING },
              social_analysis: { type: Type.STRING },
              love_romance: { type: Type.STRING },
              health_analysis: { type: Type.STRING },
              balance_text: { type: Type.STRING },
              ohaeng_advice: { type: Type.STRING },
              daewoon_trend: { type: Type.STRING },
              gmhs: {
                type: Type.OBJECT,
                properties: {
                  year: { type: Type.STRING },
                  month: { type: Type.STRING },
                  day: { type: Type.STRING },
                  hour: { type: Type.STRING },
                },
                required: ['year', 'month', 'day', 'hour'],
              },
            },
            required: [
              'total_summary',
              'today_luck_title',
              'today_luck_detail',
              'personality_deep',
              'wealth_strategy',
              'social_analysis',
              'love_romance',
              'health_analysis',
              'balance_text',
              'ohaeng_advice',
              'daewoon_trend',
              'gmhs',
            ],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({ fallback: true, message: 'Empty AI response' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ fallback: false, report: parsed });
    } catch (err) {
      console.error('AI Saju report fallback triggered:', err);
      res.status(500).json({ fallback: true, message: 'AI generation failed; fallback active' });
    }
  });

  // Optional AI 7-Topic Deep Fortune endpoint (uses server-side GEMINI_API_KEY when available)
  app.post('/api/deep-fortune', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        fallback: true,
        message: 'Server AI key not configured; using built-in Myeongri engine.',
      });
      return;
    }

    const {
      categoryTitle,
      name,
      gender,
      age,
      pillarsSummary,
      ilganSymbol,
      strengthLabel,
      yongsinSummary,
      relationsSummary,
      ohaengSummary,
      currentDaeun,
      daeunListSummary,
      saeunSummary,
      subsectionTitles,
    } = req.body || {};

    if (!pillarsSummary || !categoryTitle) {
      res.status(400).json({ error: 'Missing required Saju data for deep fortune.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const titlesList = Array.isArray(subsectionTitles)
        ? subsectionTitles.join(' / ')
        : '세부 분석 항목';

      const prompt = `당신은 한국 전통 명리학의 권위 있는 상담가입니다. 아래 사주 원국·신강약·용신·대운·세운 데이터를 근거로 '${categoryTitle}' 분야를 전문 역술가 상담 보고서처럼 매우 상세하고 깊이 있게 작성해 주세요.

[의뢰인 사주 원국 데이터]
- 이름: ${name || '의뢰인'} (성별: ${gender === 'female' ? '여성' : '남성'}, 나이 약 ${age}세)
- 사주 원국: ${pillarsSummary}
- 일간 상징: ${ilganSymbol}
- 신강/신약 판별: ${strengthLabel}
- 용신·희신·기신: ${yongsinSummary}
- 원국 내 합·충: ${relationsSummary}
- 오행 분포: ${ohaengSummary}
- 현재 대운: ${currentDaeun}
- 10년 대운 흐름: ${daeunListSummary}
- 향후 연도별 세운: ${saeunSummary}

[필수 서술 원칙]
1. 3단 설명 구조 준수: termGuides 배열(3개 이상)과 본문에서 명리 용어(예: 관성, 재성, 식상, 인성, 비겁, 신강/신약, 용신, 합·충 등)가 처음 나올 때 반드시 "① 명리학 용어 설명 → ② 일상적인 쉬운 말 해석 → ③ 실제 삶에서 행동·사건·심리·관계로 나타나는 발현 방식" 순서로 풀어쓰세요.
2. 근거 중심 & 현실적 톤: 두루뭉술한 희망고문을 피하고, 위 일간·월지·오행·십성·대운 데이터를 인용하며 왜 그렇게 보는지 근거와 장단점·현실 전략을 균형 있게 서술하세요. (건강운은 의학적 진단이 아닌 체질 경향과 생활 관리 포인트 중심으로 작성)
3. detailedSubsections는 다음 소주제들을 순서대로 각각 280~420자 분량으로 깊이 있게 작성하세요: ${titlesList}
4. structureSection.paragraphs는 각각 250자 이상 2개 문단으로 작성하고, cautionPatterns.items와 actionStrategies.items는 각각 2개 이상 구체적으로 작성하세요.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            '당신은 단청운담(丹靑運談)의 수석 명리 상담가입니다. 지정된 JSON 스키마로만 깊이 있고 이해하기 쉬운 한국어 상담 보고서를 작성하세요.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryLead: { type: Type.STRING },
              termGuides: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    myeongriDef: { type: Type.STRING },
                    plainMeaning: { type: Type.STRING },
                    lifeManifestation: { type: Type.STRING },
                  },
                  required: ['term', 'myeongriDef', 'plainMeaning', 'lifeManifestation'],
                },
              },
              structureSection: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  paragraphs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['title', 'paragraphs'],
              },
              detailedSubsections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ['title', 'subtitle', 'body'],
                },
              },
              cautionPatterns: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING },
                        detail: { type: Type.STRING },
                      },
                      required: ['heading', 'detail'],
                    },
                  },
                },
                required: ['title', 'items'],
              },
              actionStrategies: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING },
                        detail: { type: Type.STRING },
                      },
                      required: ['heading', 'detail'],
                    },
                  },
                },
                required: ['title', 'items'],
              },
            },
            required: [
              'summaryLead',
              'termGuides',
              'structureSection',
              'detailedSubsections',
              'cautionPatterns',
              'actionStrategies',
            ],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({ fallback: true, message: 'Empty AI deep fortune response' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ fallback: false, report: parsed });
    } catch (err) {
      console.error('AI deep fortune fallback triggered:', err);
      res.status(500).json({ fallback: true, message: 'AI deep fortune failed; fallback active' });
    }
  });

  // Dynamic AI Future Spouse Portrait endpoint (uses server-side GEMINI_API_KEY when available)
  app.post('/api/spouse-portrait', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const aspectRatioRaw = typeof req.body?.aspectRatio === 'string' ? req.body.aspectRatio.trim() : '3:4';
    const aspectRatio = ['1:1', '3:4', '4:3', '9:16', '16:9'].includes(aspectRatioRaw)
      ? aspectRatioRaw
      : '3:4';
    const rawSeed = Number(req.body?.seed);
    const seed =
      Number.isFinite(rawSeed) && rawSeed >= 0
        ? Math.floor(rawSeed) % 2147483647
        : Math.floor(Math.random() * 2147483646) + 1;

    if (!prompt || prompt.length > 3500) {
      res.status(400).json({
        fallback: true,
        fallbackReason: 'invalid_prompt',
        message: 'Invalid portrait prompt',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        fallback: true,
        fallbackReason: 'no_api_key',
        message: 'Server AI key not configured; using curated Saju portrait.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [{ text: prompt }],
          },
          config: {
            seed,
            imageConfig: {
              aspectRatio,
            },
          },
        });
      } catch (seedErr) {
        const msg = seedErr instanceof Error ? seedErr.message : String(seedErr);
        if (msg.toLowerCase().includes('seed')) {
          response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite-image',
            contents: {
              parts: [{ text: prompt }],
            },
            config: {
              imageConfig: {
                aspectRatio,
              },
            },
          });
        } else {
          throw seedErr;
        }
      }

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          res.json({
            fallback: false,
            imageUrl: `data:${mimeType};base64,${part.inlineData.data}`,
            seedUsed: seed,
          });
          return;
        }
      }

      res.json({
        fallback: true,
        fallbackReason: 'no_inline_image',
        message: 'No inline image returned; using curated Saju portrait.',
      });
    } catch (err) {
      console.warn('Spouse portrait API fallback triggered:', err);
      res.json({
        fallback: true,
        fallbackReason: 'api_error',
        message: err instanceof Error ? err.message : 'Using curated Saju-matched portrait.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // Site-Native Member Auth, Permanent Store & Admin Endpoints
  // ---------------------------------------------------------------------------
  app.get('/api/auth/check-username', (req, res) => {
    const username =
      typeof req.query.username === 'string' ? req.query.username.trim().toLowerCase() : '';
    if (!/^[a-z0-9_]{4,16}$/.test(username)) {
      res.json({ available: false });
      return;
    }
    const taken = store.members.some((m) => m.username.toLowerCase() === username);
    res.json({ available: !taken });
  });

  app.post('/api/auth/signup', (req, res) => {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const realName = typeof body.realName === 'string' ? body.realName.trim().slice(0, 5) : '';
    const rawSajuInput =
      body.sajuInput && typeof body.sajuInput === 'object' ? body.sajuInput : null;

    if (!/^[a-z0-9_]{4,16}$/.test(username)) {
      res.status(400).json({ error: '아이디는 영문 소문자·숫자·밑줄(_) 4~16자여야 합니다.' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: '비밀번호는 4자 이상이어야 합니다.' });
      return;
    }
    if (!realName) {
      res.status(400).json({ error: '이름(실명)을 입력해 주세요.' });
      return;
    }
    if (!rawSajuInput) {
      res.status(400).json({ error: '사주 명식 입력 정보가 누락되었습니다.' });
      return;
    }

    if (store.members.some((m) => m.username.toLowerCase() === username)) {
      res.status(409).json({ error: '이미 사용 중인 아이디입니다.' });
      return;
    }

    const phoneNumber =
      typeof rawSajuInput.phoneNumber === 'string'
        ? rawSajuInput.phoneNumber.trim().slice(0, 24)
        : '';
    if (normalizePhoneDigits(phoneNumber).length < 9) {
      res.status(400).json({ error: '올바른 전화번호를 입력해 주세요.' });
      return;
    }

    const nickname =
      typeof rawSajuInput.nickname === 'string' ? rawSajuInput.nickname.trim().slice(0, 12) : '';
    const { hash, salt } = hashPassword(password);
    const nowTime = formatKoreanDateTimeNow();
    const memberId = `mem-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    const contactBenefits =
      rawSajuInput.contactBenefits && typeof rawSajuInput.contactBenefits === 'object'
        ? {
            dailyFortuneReminder: Boolean(rawSajuInput.contactBenefits.dailyFortuneReminder),
            loveAndColumnAlert: Boolean(rawSajuInput.contactBenefits.loveAndColumnAlert),
          }
        : undefined;
    const contactConsent =
      rawSajuInput.contactConsent && typeof rawSajuInput.contactConsent === 'object'
        ? {
            privacyRequiredAgreed: Boolean(rawSajuInput.contactConsent.privacyRequiredAgreed),
            marketingOptionalAgreed: Boolean(rawSajuInput.contactConsent.marketingOptionalAgreed),
          }
        : { privacyRequiredAgreed: true, marketingOptionalAgreed: false };

    const newMember: StoredMember = {
      id: memberId,
      username,
      passwordHash: hash,
      passwordSalt: salt,
      phoneNumber,
      realName,
      nickname,
      joinedAt: formatKoreanDateNow(),
      readingCount: 1,
      lastLoginAt: nowTime,
      lastReadingAt: nowTime,
      isDemo: false,
      contactBenefits,
      contactConsent,
    };

    const sanitizedInput: Record<string, unknown> = {
      name: realName,
      nickname,
      gender: rawSajuInput.gender === 'female' ? 'female' : 'male',
      calendarType: rawSajuInput.calendarType === 'lunar' ? 'lunar' : 'solar',
      isLeapMonth: Boolean(rawSajuInput.isLeapMonth),
      year: Math.min(2100, Math.max(1900, Math.floor(Number(rawSajuInput.year) || 1995))),
      month: Math.min(12, Math.max(1, Math.floor(Number(rawSajuInput.month) || 1))),
      day: Math.min(31, Math.max(1, Math.floor(Number(rawSajuInput.day) || 1))),
      hour: Math.min(23, Math.max(0, Math.floor(Number(rawSajuInput.hour) || 0))),
      minute: Math.min(59, Math.max(0, Math.floor(Number(rawSajuInput.minute) || 0))),
      unknownTime: Boolean(rawSajuInput.unknownTime),
      phoneNumber,
      contactBenefits,
      contactConsent,
    };

    const newReading: StoredReading = {
      id: `rec-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      memberId,
      realName,
      nickname,
      displayName: nickname || realName,
      input: sanitizedInput,
      birthSummary:
        typeof body.birthSummary === 'string' ? body.birthSummary.slice(0, 120) : '',
      ilganSummary:
        typeof body.ilganSummary === 'string' ? body.ilganSummary.slice(0, 160) : '',
      createdAt: nowTime,
      isAutoDefault: false,
    };

    store.members.unshift(newMember);
    store.readings.unshift(newReading);
    saveStore(store);

    const token = signToken({
      sub: memberId,
      role: 'member',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      member: toPublicMember(newMember),
      readings: [newReading],
      token,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password) {
      res.status(400).json({ error: '아이디와 비밀번호를 입력해 주세요.' });
      return;
    }

    const idx = store.members.findIndex((m) => m.username.toLowerCase() === username);
    if (idx < 0) {
      res.status(404).json({ error: '등록된 회원을 찾을 수 없습니다.' });
      return;
    }

    const member = store.members[idx];
    if (!verifyPassword(password, member.passwordSalt, member.passwordHash)) {
      res.status(401).json({ error: '아이디 또는 비밀번호가 일치하지 않습니다.' });
      return;
    }

    const nowTime = formatKoreanDateTimeNow();
    store.members[idx] = { ...member, lastLoginAt: nowTime };
    saveStore(store);

    const memberReadings = store.readings.filter((r) => r.memberId === member.id);
    const token = signToken({
      sub: member.id,
      role: 'member',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      member: toPublicMember(store.members[idx]),
      readings: memberReadings,
      token,
    });
  });

  app.post('/api/auth/find-id', (req, res) => {
    const body = req.body || {};
    const cleanName = typeof body.realName === 'string' ? body.realName.trim() : '';
    const digits =
      typeof body.phoneNumber === 'string' ? normalizePhoneDigits(body.phoneNumber) : '';
    if (!cleanName || digits.length < 9) {
      res.json({ usernames: [] });
      return;
    }
    const usernames = store.members
      .filter(
        (m) =>
          m.realName.trim() === cleanName &&
          normalizePhoneDigits(m.phoneNumber || '') === digits
      )
      .map((m) => m.username);
    res.json({ usernames });
  });

  app.post('/api/auth/verify-reset', (req, res) => {
    const body = req.body || {};
    const cleanUser = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const cleanName = typeof body.realName === 'string' ? body.realName.trim() : '';
    const digits =
      typeof body.phoneNumber === 'string' ? normalizePhoneDigits(body.phoneNumber) : '';
    const matched = store.members.some(
      (m) =>
        m.username.toLowerCase() === cleanUser &&
        m.realName.trim() === cleanName &&
        normalizePhoneDigits(m.phoneNumber || '') === digits
    );
    res.json({ verified: matched });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const body = req.body || {};
    const cleanUser = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const cleanName = typeof body.realName === 'string' ? body.realName.trim() : '';
    const digits =
      typeof body.phoneNumber === 'string' ? normalizePhoneDigits(body.phoneNumber) : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ ok: false });
      return;
    }

    const idx = store.members.findIndex(
      (m) =>
        m.username.toLowerCase() === cleanUser &&
        m.realName.trim() === cleanName &&
        normalizePhoneDigits(m.phoneNumber || '') === digits
    );
    if (idx < 0) {
      res.status(404).json({ ok: false });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    store.members[idx] = {
      ...store.members[idx],
      passwordHash: hash,
      passwordSalt: salt,
    };
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/readings', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'member') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const memberIdx = store.members.findIndex((m) => m.id === tokenPayload.sub);
    if (memberIdx < 0) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }

    const body = req.body || {};
    const reading = body.reading && typeof body.reading === 'object' ? body.reading : null;
    if (!reading || typeof reading.id !== 'string') {
      res.status(400).json({ error: 'Invalid reading payload' });
      return;
    }

    const autoIds = Array.isArray(body.autoDefaultIdsToDelete)
      ? new Set(body.autoDefaultIdsToDelete.filter((x: unknown): x is string => typeof x === 'string'))
      : new Set<string>();

    const member = store.members[memberIdx];
    const cleanNick =
      typeof reading.nickname === 'string' ? reading.nickname.trim().slice(0, 12) : member.nickname;
    const sanitizedReading: StoredReading = {
      id: reading.id.slice(0, 128),
      memberId: member.id,
      realName: member.realName,
      nickname: cleanNick,
      displayName: (cleanNick || member.realName).slice(0, 12),
      input:
        reading.input && typeof reading.input === 'object'
          ? { ...(reading.input as Record<string, unknown>), name: member.realName, nickname: cleanNick }
          : { name: member.realName, nickname: cleanNick },
      birthSummary:
        typeof reading.birthSummary === 'string' ? reading.birthSummary.slice(0, 120) : '',
      ilganSummary:
        typeof reading.ilganSummary === 'string' ? reading.ilganSummary.slice(0, 160) : '',
      createdAt:
        typeof reading.createdAt === 'string'
          ? reading.createdAt.slice(0, 32)
          : formatKoreanDateTimeNow(),
      isAutoDefault: false,
    };

    store.readings = store.readings.filter(
      (r) => !(r.memberId === member.id && (r.isAutoDefault || autoIds.has(r.id)))
    );
    store.readings.unshift(sanitizedReading);
    store.members[memberIdx] = {
      ...member,
      nickname: cleanNick,
      readingCount: member.readingCount + 1,
      lastReadingAt: sanitizedReading.createdAt,
    };
    saveStore(store);
    res.status(201).json({ ok: true });
  });

  app.patch('/api/member/nickname', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'member') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const memberIdx = store.members.findIndex((m) => m.id === tokenPayload.sub);
    if (memberIdx < 0) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }

    const cleanNickname =
      typeof req.body?.nickname === 'string' ? req.body.nickname.trim().slice(0, 12) : '';
    const member = store.members[memberIdx];
    store.members[memberIdx] = { ...member, nickname: cleanNickname };
    store.readings = store.readings.map((r) =>
      r.memberId === member.id
        ? {
            ...r,
            nickname: cleanNickname,
            displayName: cleanNickname || member.realName,
            input: {
              ...r.input,
              name: member.realName,
              nickname: cleanNickname,
            },
          }
        : r
    );
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/member/password', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'member') {
      res.status(401).json({ success: false, reason: 'not-found' });
      return;
    }
    const memberIdx = store.members.findIndex((m) => m.id === tokenPayload.sub);
    if (memberIdx < 0) {
      res.status(404).json({ success: false, reason: 'not-found' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!newPassword || newPassword.length < 4 || newPassword.length > 128) {
      res.json({ success: false, reason: 'invalid-new' });
      return;
    }

    const member = store.members[memberIdx];
    if (!verifyPassword(currentPassword, member.passwordSalt, member.passwordHash)) {
      res.json({ success: false, reason: 'wrong-current' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    store.members[memberIdx] = { ...member, passwordHash: hash, passwordSalt: salt };
    saveStore(store);
    res.json({ success: true });
  });

  app.patch('/api/member/preferences', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'member') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const memberIdx = store.members.findIndex((m) => m.id === tokenPayload.sub);
    if (memberIdx < 0) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }

    const rawBenefits =
      req.body?.contactBenefits && typeof req.body.contactBenefits === 'object'
        ? req.body.contactBenefits
        : {};
    const rawConsent =
      req.body?.contactConsent && typeof req.body.contactConsent === 'object'
        ? req.body.contactConsent
        : {};

    const contactBenefits = {
      dailyFortuneReminder: Boolean(rawBenefits.dailyFortuneReminder),
      loveAndColumnAlert: Boolean(rawBenefits.loveAndColumnAlert),
    };
    const contactConsent = {
      privacyRequiredAgreed: true,
      marketingOptionalAgreed: Boolean(rawConsent.marketingOptionalAgreed),
    };

    const member = store.members[memberIdx];
    store.members[memberIdx] = { ...member, contactBenefits, contactConsent };
    store.readings = store.readings.map((r) =>
      r.memberId === member.id
        ? {
            ...r,
            input: {
              ...r.input,
              contactBenefits,
              contactConsent,
            },
          }
        : r
    );
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin Passcode Status / First-Run Setup / Verification / Member Management
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    if (store.adminCredential?.hash && store.adminCredential?.salt) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'unclaimed' });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode || (store.adminCredential?.hash && store.adminCredential?.salt)) {
      res.status(409).json({ error: '이미 관리자 비밀번호가 설정되어 있습니다.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: '관리자 비밀번호는 4자 이상으로 설정해 주세요.' });
      return;
    }
    const { hash, salt } = hashPassword(passcode);
    store.adminCredential = { hash, salt };
    saveStore(store);
    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: '관리자 비밀번호를 입력해 주세요.' });
      return;
    }
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    let verified = false;
    if (envPasscode) {
      verified = safeStringCompare(passcode, envPasscode);
    } else if (store.adminCredential?.hash && store.adminCredential?.salt) {
      verified = verifyPassword(passcode, store.adminCredential.salt, store.adminCredential.hash);
    } else {
      res.status(409).json({ error: '먼저 관리자 비밀번호를 설정해 주세요.' });
      return;
    }
    if (!verified) {
      res.status(401).json({ error: '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.' });
      return;
    }
    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  app.patch('/api/admin/password', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'admin') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(409).json({
        error: '환경 변수(ADMIN_PASSCODE)로 관리자 비밀번호가 관리되고 있습니다. Secrets 설정에서 변경해 주세요.',
      });
      return;
    }

    const currentPasscode =
      typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode.trim() : '';
    const newPasscode =
      typeof req.body?.newPasscode === 'string' ? req.body.newPasscode.trim() : '';

    if (!currentPasscode) {
      res.status(400).json({ error: '현재 관리자 비밀번호를 입력해 주세요.' });
      return;
    }
    if (newPasscode.length < 4 || newPasscode.length > 64) {
      res.status(400).json({ error: '새 관리자 비밀번호는 4자 이상으로 설정해 주세요.' });
      return;
    }
    if (!store.adminCredential?.hash || !store.adminCredential?.salt) {
      res.status(409).json({ error: '먼저 관리자 비밀번호를 설정해 주세요.' });
      return;
    }
    if (!verifyPassword(currentPasscode, store.adminCredential.salt, store.adminCredential.hash)) {
      res.status(401).json({ error: '현재 관리자 비밀번호가 일치하지 않습니다.' });
      return;
    }

    const { hash, salt } = hashPassword(newPasscode);
    store.adminCredential = { hash, salt };
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/members', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'admin') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({
      members: store.members.map(toPublicMember),
      readings: store.readings,
    });
  });

  app.delete('/api/admin/members', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'admin') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const ids = Array.isArray(req.body?.memberIds)
      ? new Set(req.body.memberIds.filter((x: unknown): x is string => typeof x === 'string'))
      : new Set<string>();
    if (ids.size === 0) {
      res.json({ ok: true });
      return;
    }
    store.members = store.members.filter((m) => !ids.has(m.id));
    store.readings = store.readings.filter((r) => !ids.has(r.memberId));
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/members/reset', (req, res) => {
    const tokenPayload = verifyBearerToken(req.headers.authorization);
    if (!tokenPayload || tokenPayload.role !== 'admin') {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    store.members = [];
    store.readings = [];
    saveStore(store);
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.use((_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`단청운담 서버가 http://0.0.0.0:${port} 에서 실행 중입니다.`);
  });
}

startServer();
