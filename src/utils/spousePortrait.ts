import male20sCalmKnitImg from '@/src/assets/images/male_20s_calm_knit_1796099010230.jpg';
import male20sChicUrbanImg from '@/src/assets/images/male_20s_chic_urban_1796099009484.jpg';
import male20sEverydayBrightImg from '@/src/assets/images/male_20s_everyday_bright_1796099807772.jpg';
import male20sEverydayWarmImg from '@/src/assets/images/male_20s_everyday_warm_1796099807980.jpg';
import male20sGentleArtImg from '@/src/assets/images/male_20s_gentle_art_1796099027056.jpg';
import male20sPoisedSmartImg from '@/src/assets/images/male_20s_poised_smart_1796099028765.jpg';
import type { OhaengKey, SajuResult } from '@/src/types/saju';
import { analyzeMyeongriStructure } from '@/src/utils/deepFortunes';
import { OHAENG_META } from '@/src/utils/sajuEngine';

export type SpousePortraitVariantKey = 'A' | 'B' | 'C';

export interface SpousePortraitProfile {
  personaId: string;
  orderNumber: number;
  totalCount: number;
  variantKey: SpousePortraitVariantKey;
  slotLabel: string;
  harmonyTitle: string;
  styleTag: string;
  partnerGender: 'male';
  partnerGenderLabel: string;
  harmonizingOhaeng: OhaengKey;
  harmonizingLabel: string;
  headline: string;
  traitSummary: string;
  sajuBasisSummary: string;
  charmPoints: string;
  reasonBody: string;
  dayPalaceLabel: string;
  prompt: string;
  fallbackImageUrl: string;
}

export interface SpousePortraitResult {
  imageUrl: string;
  isFallback: boolean;
  profile: SpousePortraitProfile;
}

const OHAENG_GENERATING_NEXT: Record<OhaengKey, OhaengKey> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};

type OhaengStyleGroup = 'wood_fire' | 'earth_metal' | 'water';

function getOhaengStyleGroup(ohaeng: OhaengKey): OhaengStyleGroup {
  if (ohaeng === 'wood' || ohaeng === 'fire') return 'wood_fire';
  if (ohaeng === 'earth' || ohaeng === 'metal') return 'earth_metal';
  return 'water';
}

interface LockedHandsomePersona {
  id: string;
  imageUrl: string;
  ohaengGroup: OhaengStyleGroup;
  primaryOhaeng: OhaengKey;
  secondaryOhaeng: OhaengKey;
  harmonyTitle: string;
  styleTag: string;
  headlineAppearance: string;
  visualTraits: [string, string, string];
  charmPoints: string;
  personalityFitKo: string;
  promptSubjectEn: string;
  promptLightingEn: string;
}

/**
 * 6 locked 1:1 20s Korean handsome male personas.
 * Every image is permanently bound to its exact visual traits, hairstyle, smile/gaze, and vibe
 * so the same face NEVER receives a contradictory explanation.
 */
const LOCKED_20S_PERSONAS: LockedHandsomePersona[] = [
  {
    id: 'warm-smile',
    imageUrl: male20sEverydayWarmImg,
    ohaengGroup: 'wood_fire',
    primaryOhaeng: 'fire',
    secondaryOhaeng: 'wood',
    harmonyTitle: '온화·다정 결',
    styleTag: '다정한 미소상',
    headlineAppearance: '상대의 마음을 먼저 녹여 주는 따스한 온기와 다정한 미소의 인상',
    visualTraits: ['다정한 치아 미소', '부드러운 웨이브 가르마', '창가 카페 무드'],
    charmPoints: '긴장을 풀어주는 다정한 눈웃음 · 내추럴 웨이브 가르마 · 부드러운 블랙 니트',
    personalityFitKo:
      '말과 표정에 따뜻한 온기가 배어 있어, 곁에 있는 것만으로도 사주의 긴장을 누그러뜨려 주는 다정한 연인형입니다.',
    promptSubjectEn:
      'ordinary non-celebrity handsome young Korean man in his mid 20s (age 25) with smooth youthful clear skin, zero stubble, soft dark Korean comma-parted wavy hair, warm friendly eyes, genuine gentle smile, wearing a neat black crew-neck knit sweater',
    promptLightingEn:
      'warm sunlit neighborhood cafe window lighting gently illuminating his face',
  },
  {
    id: 'chic-urban',
    imageUrl: male20sChicUrbanImg,
    ohaengGroup: 'earth_metal',
    primaryOhaeng: 'metal',
    secondaryOhaeng: 'earth',
    harmonyTitle: '지성·세련 결',
    styleTag: '도시적 세련상',
    headlineAppearance: '흔들림 없는 중심과 맑은 판단력이 느껴지는 또렷한 인상의 사람',
    visualTraits: ['또렷하고 맑은 눈매', '정갈한 7:3 댄디 컷', '블랙 모크넥 니트'],
    charmPoints: '반듯한 콧대와 맑은 눈빛 · 깔끔한 7:3 사이드 파트 · 정제된 도시적 분위기',
    personalityFitKo:
      '흐트러짐 없는 자기 관리와 명석한 판단력을 지녀, 중요한 순간마다 중심을 잡아주는 세련된 파트너형입니다.',
    promptSubjectEn:
      'stylish young Korean man in his mid 20s (age 25) with smooth youthful clear skin, completely clean-shaven, sleek dark hair in a 7:3 dandy side part, crisp clear attentive eyes, refined straight nose, subtle poised half-smile, wearing a black mock-neck fine knit sweater',
    promptLightingEn:
      'bright soft natural daylight in a clean minimalist modern lounge',
  },
  {
    id: 'gentle-art',
    imageUrl: male20sGentleArtImg,
    ohaengGroup: 'water',
    primaryOhaeng: 'water',
    secondaryOhaeng: 'wood',
    harmonyTitle: '감성·사려 결',
    styleTag: '깊은 눈빛 감성상',
    headlineAppearance: '말보다 깊은 눈빛으로 속마음을 헤아려 주는 섬세한 감성의 사람',
    visualTraits: ['깊고 사려 깊은 눈빛', '내추럴 시스루 펌', '따스한 서재 분위기'],
    charmPoints: '상대의 마음을 읽어내는 깊은 눈매 · 자연스러운 시스루 앞머리 · 차분한 감성미',
    personalityFitKo:
      '감정의 결이 섬세하고 대화가 잘 통해, 속마음을 편히 털어놓을 수 있는 깊은 교감형 인연입니다.',
    promptSubjectEn:
      'sensitive young Korean man in his mid 20s (age 24) with clean youthful smooth skin, zero stubble, soft dark wavy hair with airy parted bangs, deep calm empathetic eyes, serene gentle closed-lip expression, wearing a charcoal-black soft knit sweater',
    promptLightingEn:
      'soft late-afternoon warm window light in a quiet wood-toned book cafe',
  },
  {
    id: 'calm-knit',
    imageUrl: male20sCalmKnitImg,
    ohaengGroup: 'earth_metal',
    primaryOhaeng: 'earth',
    secondaryOhaeng: 'metal',
    harmonyTitle: '안정·듬직 결',
    styleTag: '단정한 신뢰상',
    headlineAppearance: '묵묵히 곁을 지키며 편안한 안식처가 되어 주는 듬직한 신뢰의 사람',
    visualTraits: ['한결같은 편안한 눈빛', '화이트 티·블랙 니트 레이어드', '듬직한 안정감'],
    charmPoints: '과장 없이 단정한 입꼬리 · 깔끔한 레이어드 니트 스타일 · 든든한 포용력',
    personalityFitKo:
      '감정 기복이 적고 약속을 소중히 여겨, 오랜 시간 함께할수록 믿음이 깊어지는 든든한 현실 조력자형입니다.',
    promptSubjectEn:
      'trustworthy young Korean man in his mid 20s (age 26) with fresh youthful smooth skin, zero beard shadow, neat dark brown-black hair in a soft middle-side part, calm steady eyes, gentle closed-lip smile, wearing a black crew-neck knit sweater over a clean white inner tee',
    promptLightingEn:
      'warm afternoon indoor daylight through sheer curtains in a calm living room',
  },
  {
    id: 'fresh-bright',
    imageUrl: male20sEverydayBrightImg,
    ohaengGroup: 'wood_fire',
    primaryOhaeng: 'wood',
    secondaryOhaeng: 'fire',
    harmonyTitle: '청량·활력 결',
    styleTag: '맑은 생기상',
    headlineAppearance: '함께 있는 공기까지 환하게 밝히는 순수하고 싱그러운 생기감',
    visualTraits: ['청량하고 밝은 미소', '내추럴 5:5 가르마', '싱그러운 아침 햇살'],
    charmPoints: '주변까지 환하게 만드는 밝은 표정 · 자연스러운 5:5 볼륨 헤어 · 맑은 생기감',
    personalityFitKo:
      '긍정적인 생활 에너지와 솔직한 애정 표현으로, 일상에 활력과 웃음을 불어넣어 주는 청량한 인연입니다.',
    promptSubjectEn:
      'ordinary non-celebrity bright young Korean man in his early-to-mid 20s (age 24) with fresh clean youthful skin, zero wrinkles, completely clean-shaven, natural dark parted hair, cheerful clear eyes, natural relaxed smile, wearing a clean black crew-neck knit pullover',
    promptLightingEn:
      'bright warm morning indoor daylight with blurred green plants and window behind',
  },
  {
    id: 'poised-smart',
    imageUrl: male20sPoisedSmartImg,
    ohaengGroup: 'water',
    primaryOhaeng: 'metal',
    secondaryOhaeng: 'water',
    harmonyTitle: '단정·품격 결',
    styleTag: '정갈한 인상',
    headlineAppearance: '예의와 기품이 자연스럽게 배어 나오는 차분하고 사려 깊은 인상',
    visualTraits: ['정갈한 셔츠·니트 스타일', '깔끔한 6:4 가르마', '차분하고 맑은 분위기'],
    charmPoints: '단정한 셔츠 칼라 레이어드 · 차분하고 지적인 시선 · 맑고 정제된 인상',
    personalityFitKo:
      '예의 바르고 사려 깊은 태도로 관계의 품격을 지키며, 서로를 존중하는 성숙한 인연을 만들어 가는 스타일입니다.',
    promptSubjectEn:
      'refined young Korean man in his mid 20s (age 26) with smooth clear youthful skin, zero lines and zero stubble, sleek black hair in a neat 6:4 comma part, deep intelligent calm eyes, composed gentle expression, wearing a crisp black crew-neck knit over a white collared shirt',
    promptLightingEn:
      'soft warm ambient indoor gallery lighting mixed with gentle window daylight',
  },
];

function getDayPalaceContext(branchKo: string): {
  keywordEn: string;
  nuanceKo: string;
} {
  if (['자', '오', '묘', '유'].includes(branchKo)) {
    return {
      keywordEn: 'clear magnetic eyes and refined youthful charm',
      nuanceKo:
        '도화(桃花) 기운이 서린 일지 배우자궁 특성상 맑은 눈매와 단정한 분위기가 자연스러운 호감을 이끌어 줍니다.',
    };
  }
  if (['인', '신', '사', '해'].includes(branchKo)) {
    return {
      keywordEn: 'fresh lively energy and open approachable poise',
      nuanceKo:
        '역마(驛馬) 기운이 어린 일지 배우자궁과 맞물려 답답하지 않은 생기 있는 표정이 인연의 호흡을 편안하게 합니다.',
    };
  }
  return {
    keywordEn: 'steady sincere gaze and calm dependable warmth',
    nuanceKo:
      '진중하고 한결같은 일지 배우자궁 특성상 과하지 않은 자연스러운 미소와 안정적인 시선이 깊은 신뢰를 이어 줍니다.',
  };
}

function getPersonaRankOrder(result: SajuResult): LockedHandsomePersona[] {
  const structure = analyzeMyeongriStructure(result);
  const firstOhaeng: OhaengKey = structure.yongsin || result.lackingOhaeng;
  const secondOhaeng: OhaengKey =
    structure.heesin && structure.heesin !== firstOhaeng
      ? structure.heesin
      : OHAENG_GENERATING_NEXT[firstOhaeng];
  const thirdOhaeng: OhaengKey = result.lackingOhaeng;

  const firstGroup = getOhaengStyleGroup(firstOhaeng);
  const secondGroup = getOhaengStyleGroup(secondOhaeng);
  const thirdGroup = getOhaengStyleGroup(thirdOhaeng);

  const scorePersona = (p: LockedHandsomePersona, idx: number): number => {
    let score = 0;
    if (p.primaryOhaeng === firstOhaeng) score += 100;
    else if (p.secondaryOhaeng === firstOhaeng) score += 75;
    else if (p.ohaengGroup === firstGroup) score += 60;

    if (p.primaryOhaeng === secondOhaeng) score += 45;
    else if (p.secondaryOhaeng === secondOhaeng) score += 30;
    else if (p.ohaengGroup === secondGroup) score += 20;

    if (p.primaryOhaeng === thirdOhaeng) score += 15;
    else if (p.ohaengGroup === thirdGroup) score += 10;

    // Tie-break deterministically by user birth stem/branch so different charts rank naturally
    const tieOffset = (result.pillars.day.stemIdx + result.pillars.day.branchIdx + idx) % 6;
    return score + tieOffset * 0.1;
  };

  return [...LOCKED_20S_PERSONAS].sort((a, b) => {
    const idxA = LOCKED_20S_PERSONAS.indexOf(a);
    const idxB = LOCKED_20S_PERSONAS.indexOf(b);
    return scorePersona(b, idxB) - scorePersona(a, idxA);
  });
}

export function buildSpousePortraitProfileByStep(
  result: SajuResult,
  stepIndex = 0
): SpousePortraitProfile {
  const structure = analyzeMyeongriStructure(result);
  const ranked = getPersonaRankOrder(result);
  const safeIdx = ((stepIndex % ranked.length) + ranked.length) % ranked.length;
  const persona = ranked[safeIdx];

  const ohaengInfo = OHAENG_META[persona.primaryOhaeng];
  const lackingInfo = OHAENG_META[result.lackingOhaeng];
  const dominantInfo = OHAENG_META[result.dominantOhaeng];
  const dayStemKo = `${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja})`;
  const dayBranchKo = `${result.pillars.day.branchKo}(${result.pillars.day.branchHanja})`;
  const palace = getDayPalaceContext(result.pillars.day.branchKo);

  const rankNum = safeIdx + 1;
  const variantKeys: SpousePortraitVariantKey[] = ['A', 'B', 'C'];
  const variantKey = variantKeys[safeIdx % 3];

  const prompt = [
    `High-resolution candid real-life camera portrait photograph of an ${persona.promptSubjectEn}.`,
    'Strictly ordinary everyday non-celebrity Korean person — NOT a celebrity, NOT an actor, NOT a K-pop idol, zero resemblance to any famous person.',
    'Strictly 20s age appearance (age 23 to 26), clean youthful skin with zero wrinkles, zero crow’s feet, completely clean-shaven with zero stubble or beard shadow.',
    `Matched with user Saju chart (Day Master ${result.ilganProfile.stemKo}, harmonizing ${ohaengInfo.ko}/${persona.primaryOhaeng} energy, Day Palace ${result.pillars.day.branchKo}: ${palace.keywordEn}).`,
    'Strictly chest-up framing only (head, neck, shoulders, and upper chest centered). Never show full body or legs.',
    `Illuminated by ${persona.promptLightingEn}.`,
    'Shot on 85mm f/1.8 lens with sharp eye focus, natural true-to-life skin texture, zero film grain, zero camera flash effect. Real photography only — no illustration, no 3D render.',
  ].join(' ');

  const harmonizingLabel = `조화 기운 · ${ohaengInfo.ko}(${ohaengInfo.hanja})`;
  const slotLabel = `사주 조화 ${rankNum}순위`;
  const headline = `${persona.harmonyTitle} · ${persona.headlineAppearance}`;
  const traitSummary = persona.visualTraits.join(' · ');

  // Consistent Saju reasoning locked 1:1 to this exact persona's Ohaeng & visual traits
  const sajuBasisSummary = `${dayStemKo} 일간(${structure.strengthLabel}) 원국에서 ${ohaengInfo.ko}(${ohaengInfo.hanja}) 기운으로 균형을 맞추고 ${dominantInfo.ko}(${dominantInfo.hanja})의 과함을 다독이며, ${lackingInfo.ko}(${lackingInfo.hanja}) 여백을 부드럽게 채워주는 ${persona.styleTag} 조합입니다.`;

  const reasonBody = `${persona.personalityFitKo} ${palace.nuanceKo}`;

  return {
    personaId: persona.id,
    orderNumber: rankNum,
    totalCount: ranked.length,
    variantKey,
    slotLabel,
    harmonyTitle: persona.harmonyTitle,
    styleTag: persona.styleTag,
    partnerGender: 'male',
    partnerGenderLabel: '사주 조화 미래 배우자 인상',
    harmonizingOhaeng: persona.primaryOhaeng,
    harmonizingLabel,
    headline,
    traitSummary,
    sajuBasisSummary,
    charmPoints: persona.charmPoints,
    reasonBody,
    dayPalaceLabel: `배우자궁 ${dayBranchKo}`,
    prompt,
    fallbackImageUrl: persona.imageUrl,
  };
}

export function buildSpousePortraitTrioProfiles(
  result: SajuResult,
  batchIndex = 0
): SpousePortraitProfile[] {
  const offset = batchIndex * 3;
  return [
    buildSpousePortraitProfileByStep(result, offset),
    buildSpousePortraitProfileByStep(result, offset + 1),
    buildSpousePortraitProfileByStep(result, offset + 2),
  ];
}

async function fetchSinglePortrait(
  profile: SpousePortraitProfile
): Promise<SpousePortraitResult> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 16000);

    const res = await fetch('/api/spouse-portrait', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: profile.prompt,
        aspectRatio: '3:4',
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        imageUrl: profile.fallbackImageUrl,
        isFallback: true,
        profile,
      };
    }

    const data = await res.json();
    if (!data || data.fallback || typeof data.imageUrl !== 'string' || !data.imageUrl) {
      return {
        imageUrl: profile.fallbackImageUrl,
        isFallback: true,
        profile,
      };
    }

    return {
      imageUrl: data.imageUrl,
      isFallback: false,
      profile,
    };
  } catch {
    return {
      imageUrl: profile.fallbackImageUrl,
      isFallback: true,
      profile,
    };
  }
}

export async function requestSingleSpousePortraitByStep(
  result: SajuResult,
  stepIndex = 0
): Promise<SpousePortraitResult> {
  const profile = buildSpousePortraitProfileByStep(result, stepIndex);
  return fetchSinglePortrait(profile);
}

export async function downloadSpousePortraitImage(
  imageUrl: string,
  displayName: string,
  profile: SpousePortraitProfile
): Promise<void> {
  const safeName = (displayName || '사주회원').replace(/[^\w가-힣]/g, '');
  const fileName = `단청운담_미래배우자_${safeName}_${profile.styleTag}.png`;

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = imageUrl;
    });

    const width = 960;
    const photoHeight = 1280;
    const footerHeight = 148;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = photoHeight + footerHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unsupported');

    ctx.fillStyle = '#F6F4EF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.max(width / img.naturalWidth, photoHeight / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const drawX = (width - drawW) / 2;
    const drawY = 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, photoHeight);
    ctx.clip();
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, '#4B89C7');
    grad.addColorStop(1, '#E695AB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, photoHeight, width, 6);

    ctx.fillStyle = '#FCFBF8';
    ctx.fillRect(0, photoHeight + 6, width, footerHeight - 6);

    ctx.fillStyle = '#4B89C7';
    ctx.font = '600 24px "Noto Sans KR", sans-serif';
    ctx.fillText(
      `단청운담(丹靑運談) · ${displayName}님의 미래 배우자 (${profile.slotLabel})`,
      42,
      photoHeight + 56
    );

    ctx.fillStyle = '#1B2230';
    ctx.font = '700 30px "Gowun Batang", "Noto Serif KR", serif';
    ctx.fillText(`${profile.harmonyTitle} · ${profile.styleTag}`, 42, photoHeight + 102);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
