import female20sCalmKnitImg from '@/src/assets/images/female_20s_calm_knit_1796573818299.jpg';
import female20sChicUrbanImg from '@/src/assets/images/female_20s_chic_urban_1796573816905.jpg';
import female20sFireCamelImg from '@/src/assets/images/female_20s_fire_camel_1796574792488.jpg';
import female20sFreshBrightImg from '@/src/assets/images/female_20s_fresh_bright_1796573819129.jpg';
import female20sGentleArtImg from '@/src/assets/images/female_20s_gentle_art_1796573818944.jpg';
import female20sPoisedSmartImg from '@/src/assets/images/female_20s_poised_smart_1796573818608.jpg';
import female20sWarmSmileImg from '@/src/assets/images/female_20s_warm_smile_1796573816045.jpg';
import female20sWaterSlateImg from '@/src/assets/images/female_20s_water_slate_1796574792892.jpg';
import spouseFemaleKnitBrightImg from '@/src/assets/images/spouse_female_knit_bright_1796097938558.jpg';
import spouseFemaleKnitCalmImg from '@/src/assets/images/spouse_female_knit_calm_1796096004767.jpg';
import spouseFemalePoisedImg from '@/src/assets/images/spouse_female_poised_1795763750553.jpg';
import spouseFemaleWarmImg from '@/src/assets/images/spouse_female_warm_1795763749142.jpg';
import male20sCalmKnitImg from '@/src/assets/images/male_20s_calm_knit_1796099010230.jpg';
import male20sChicUrbanImg from '@/src/assets/images/male_20s_chic_urban_1796099009484.jpg';
import male20sEarthSandImg from '@/src/assets/images/male_20s_earth_sand_1796574791174.jpg';
import male20sEverydayBrightImg from '@/src/assets/images/male_20s_everyday_bright_1796099807772.jpg';
import male20sEverydayWarmImg from '@/src/assets/images/male_20s_everyday_warm_1796099807980.jpg';
import male20sFireCamelImg from '@/src/assets/images/male_20s_fire_camel_1796574790851.jpg';
import male20sGentleArtImg from '@/src/assets/images/male_20s_gentle_art_1796099027056.jpg';
import male20sPoisedSmartImg from '@/src/assets/images/male_20s_poised_smart_1796099028765.jpg';
import male20sWaterNavyImg from '@/src/assets/images/male_20s_water_navy_1796574792210.jpg';
import male20sWoodOliveImg from '@/src/assets/images/male_20s_wood_olive_1796574790270.jpg';
import spouseMalePoisedImg from '@/src/assets/images/spouse_male_poised_1795763753629.jpg';
import spouseMaleWarmImg from '@/src/assets/images/spouse_male_warm_1795763750947.jpg';
import type { OhaengKey, SajuResult } from '@/src/types/saju';
import { analyzeMyeongriStructure } from '@/src/utils/deepFortunes';
import { OHAENG_META } from '@/src/utils/sajuEngine';
import {
  buildSajuVisualAtmosphere,
  buildSpouseGenerativePromptLayers,
} from '@/src/utils/sajuVisualTheme';

export const MAX_SPOUSE_ATTEMPTS = 5;

export type DayPalaceType = 'dohwa' | 'yeokma' | 'hwagae';

export type FallbackReasonCode =
  | 'no_api_key'
  | 'no_inline_image'
  | 'api_error'
  | 'static_host'
  | 'network_or_timeout'
  | 'invalid_prompt';

export interface SpousePortraitProfile {
  personaId: string;
  attemptNumber: number;
  maxAttempts: number;
  remainingAttempts: number;
  slotLabel: string;
  harmonyTitle: string;
  styleTag: string;
  partnerGender: 'male' | 'female';
  partnerGenderLabel: string;
  harmonizingOhaeng: OhaengKey;
  harmonizingLabel: string;
  palaceType: DayPalaceType;
  palaceTypeLabel: string;
  sajuConnectionTag: string;
  hairSummaryKo: string;
  facialSummaryKo: string;
  attireSummaryKo: string;
  lightingSummaryKo: string;
  sajuBasisSummary: string;
  reasonBody: string;
  dayPalaceLabel: string;
  atmosphereMoodLabel: string;
  dominantHex: string;
  yongsinHex: string;
  seed: number;
  prompt: string;
  fallbackImageUrl: string;
}

export interface SpousePortraitResult {
  imageUrl: string;
  isFallback: boolean;
  fallbackReason?: FallbackReasonCode;
  fallbackMessage?: string;
  profile: SpousePortraitProfile;
}

interface DayPalaceRule {
  type: DayPalaceType;
  typeLabelKo: string;
  facialLabelKo: string;
  featuresEn: string;
  nuanceKo: string;
}

interface HairOption {
  ko: string;
  en: string;
}

interface AttireOption {
  ko: string;
  en: string;
}

interface LightingOption {
  ko: string;
  en: string;
}

interface AttemptToneSpec {
  harmonyTitle: string;
  styleTag: string;
  facialNuanceKo: string;
  facialNuanceEn: string;
  poseAngleEn: string;
  personalityFitKo: string;
}

interface FallbackPortraitEntry {
  id: string;
  gender: 'male' | 'female';
  imageUrl: string;
  primaryOhaeng: OhaengKey;
  secondaryOhaeng: OhaengKey;
  palaceType: DayPalaceType;
}

const DAY_PALACE_RULES: Record<DayPalaceType, DayPalaceRule> = {
  dohwa: {
    type: 'dohwa',
    typeLabelKo: '도화·매력형',
    facialLabelKo: '맑고 또렷한 눈매 · 입체적인 콧대와 매력적인 눈꼬리',
    featuresEn:
      'clear expressive eye corners, well-defined straight nasal bridge, clean sculpted jawline, luminous modern allure',
    nuanceKo:
      '도화(桃花) 기운이 서린 일지 배우자궁 특성상 맑고 또렷한 눈매와 세련된 인상이 첫인상부터 자연스러운 호감을 이끌어 줍니다.',
  },
  yeokma: {
    type: 'yeokma',
    typeLabelKo: '역마·생동형',
    facialLabelKo: '시원하고 밝은 눈빛 · 자연스러운 눈썹 결과 생동감 있는 미소',
    featuresEn:
      'refreshing open eyes with bright vitality, natural clean brow contour, lively relaxed smile, balanced energetic face shape',
    nuanceKo:
      '역마(驛馬) 기운이 어린 일지 배우자궁과 맞물려 시원하고 생기 있는 표정이 함께할수록 일상의 호흡을 밝고 활발하게 열어 줍니다.',
  },
  hwagae: {
    type: 'hwagae',
    typeLabelKo: '화개·안정형',
    facialLabelKo: '반듯하고 차분한 얼굴선 · 깊이 있는 눈매와 부드럽고 도톰한 입술선',
    featuresEn:
      'steady gentle eyes with thoughtful depth, balanced soft lips, reassuring clean jawline, calm dignified proportions',
    nuanceKo:
      '화개(華蓋) 기운이 담긴 진중한 배우자궁 특성상 과장 없이 반듯한 얼굴선과 깊은 시선이 시간이 갈수록 두터운 신뢰를 이어 줍니다.',
  },
};

const MALE_HAIR_OPTIONS: HairOption[] = [
  {
    ko: '6:4 소프트 가르마 헤어',
    en: 'natural 6:4 soft side-parted dark hair with gentle forehead volume',
  },
  {
    ko: '내추럴 쉼표머리',
    en: 'airy Korean comma-parted dark brown hair curving softly over one side of the forehead',
  },
  {
    ko: '내추럴 쉐도우 펌',
    en: 'softly textured Korean shadow perm with natural subtle waves and effortless fringe',
  },
  {
    ko: '이마가 살짝 드러나는 단정한 크롭·가르마',
    en: 'clean modern textured crop-part hairstyle subtly revealing part of the forehead',
  },
  {
    ko: '정갈한 7:3 댄디 컷',
    en: 'neatly groomed classic 7:3 dandy side-part hair clipped cleanly around the ears',
  },
  {
    ko: '차분한 5:5 가일·내추럴 컷',
    en: 'relaxed 5:5 guile-parted dark hair with sleek side silhouette and airy crown',
  },
];

const FEMALE_HAIR_OPTIONS: HairOption[] = [
  {
    ko: '부드러운 시스루 뱅 중간 웨이브',
    en: 'shoulder-length soft chestnut waves paired with airy Korean see-through bangs',
  },
  {
    ko: '귀 뒤로 단정히 넘긴 세련된 보브 단발',
    en: 'sleek glossy chin-to-shoulder bob tucked delicately behind one ear',
  },
  {
    ko: '자연스럽게 내린 반묶음 롱 헤어',
    en: 'long dark brown hair gathered softly in a loose half-up style with wispy face-framing strands',
  },
  {
    ko: '볼륨감 있는 6:4 사이드 파트 레이어드',
    en: 'glossy 6:4 side-parted medium layered hair with soft natural C-curl volume',
  },
  {
    ko: '차분한 5:5 정갈한 긴 생머리',
    en: 'neat straight glossy dark hair in a clean 5:5 part resting gracefully past the shoulders',
  },
  {
    ko: '산뜻한 허쉬 레이어드 중단발',
    en: 'airy medium layered dark hair softly contouring the jawline with natural shine',
  },
];

const OHAENG_ATTIRE_OPTIONS: Record<OhaengKey, AttireOption[]> = {
  wood: [
    {
      ko: '올리브 코튼 셔츠 & 아이보리 이너',
      en: 'olive cotton button-down shirt layered effortlessly over an ivory crew-neck tee',
    },
    {
      ko: '크림 아이보리 캐시미어 니트',
      en: 'soft cream-ivory cashmere crew-neck knit sweater with clean minimal stitching',
    },
    {
      ko: '세이지 그린 소프트 린넨 셔츠',
      en: 'relaxed sage-green fine linen collared shirt',
    },
    {
      ko: '오트밀 베이지 가디건 & 화이트 티',
      en: 'soft oatmeal-beige knit cardigan over a crisp white inner tee',
    },
    {
      ko: '파스텔 스카이블루 옥스포드 셔츠',
      en: 'fresh pale sky-blue cotton oxford shirt with neatly rolled cuffs',
    },
  ],
  fire: [
    {
      ko: '따뜻한 캐멀 울 니트',
      en: 'warm camel-beige fine wool crew-neck knit sweater',
    },
    {
      ko: '소프트 브라운 골지 가디건 & 아이보리 이너',
      en: 'cozy warm light-brown ribbed knit cardigan over an ivory top',
    },
    {
      ko: '크림 베이지 캐시미어 풀오버',
      en: 'plush cream-beige cashmere pullover knit catching soft sunlight',
    },
    {
      ko: '웜 테라코타-샌드 코튼 오버셔츠',
      en: 'warm muted terracotta-sand textured overshirt over a white tee',
    },
    {
      ko: '라이트 카키-베이지 소프트 니트',
      en: 'soft warm beige-taupe knitwear with gentle drape',
    },
  ],
  earth: [
    {
      ko: '샌드 베이지 코튼 재킷 & 화이트 티',
      en: 'structured sand-beige cotton jacket over a crisp white crew-neck tee',
    },
    {
      ko: '차콜 울 모크넥 니트',
      en: 'refined charcoal wool mock-neck knit sweater',
    },
    {
      ko: '오트밀 부클 니트 풀오버',
      en: 'warm oatmeal bouclé textured knit pullover',
    },
    {
      ko: '다크 토프·브라운 미니멀 칼라 셔츠',
      en: 'tailored dark taupe-brown matte cotton shirt',
    },
    {
      ko: '웜 그레이 니트 가디건 & 셔츠',
      en: 'calm warm-grey fine knit cardigan layered neatly over a crisp ivory collar shirt',
    },
  ],
  metal: [
    {
      ko: '모던 차콜 울 니트',
      en: 'sleek charcoal-black fine wool crew-neck knit sweater',
    },
    {
      ko: '화이트 옥스포드 셔츠 & 블랙 가디건',
      en: 'crisp tailored white oxford shirt under a clean black fine-knit cardigan',
    },
    {
      ko: '네이비 테일러드 재킷 & 화이트 이너',
      en: 'modern dark navy tailored jacket over a clean white crew-neck shirt',
    },
    {
      ko: '클린 아이보리-실버그레이 미니멀 니트',
      en: 'refined cool ivory-grey minimalist fine knitwear',
    },
    {
      ko: '딥 블랙 목넥 니트 풀오버',
      en: 'sharp minimalist black mock-neck fine knit sweater',
    },
  ],
  water: [
    {
      ko: '네이비 셔츠 & 다크 슬레이트 가디건',
      en: 'dark slate-navy fine cardigan layered over a crisp white-blue collared shirt',
    },
    {
      ko: '딥 인디고 코튼 셔츠',
      en: 'refined deep indigo-navy matte cotton shirt',
    },
    {
      ko: '미드나잇 블루 캐시미어 니트',
      en: 'soft midnight-blue cashmere knit sweater',
    },
    {
      ko: '슬레이트 블루 재킷 & 차콜 이너',
      en: 'tailored slate-blue casual blazer over a charcoal minimalist top',
    },
    {
      ko: '차콜-네이비 투톤 풀오버 니트',
      en: 'calm dark charcoal-navy fine knitwear with subtle texture',
    },
  ],
};

const ATTEMPT_LIGHTING_OPTIONS: LightingOption[] = [
  {
    ko: '따스한 오후 햇살이 스미는 창가 실내 카페 조명',
    en: 'warm late-afternoon natural sunlight streaming gently across a sunlit window-side cafe seat',
  },
  {
    ko: '은은한 스탠드 조명이 켜진 원목 서재의 차분한 분위기',
    en: 'warm amber table-lamp glow balanced with soft window daylight inside a calm wood-toned study room',
  },
  {
    ko: '맑은 오전 자연광이 비치는 단정한 미니멀 거실 창가',
    en: 'bright clean morning natural daylight pouring into a tranquil minimalist Seoul living space',
  },
  {
    ko: '부드러운 커튼 너머 햇빛이 퍼지는 고요한 라운지 공간',
    en: 'softly diffused daylight filtering through sheer linen curtains in a quiet contemporary lounge',
  },
  {
    ko: '초록 식물이 어우러진 밝고 아늑한 낮 시간 테라스 창가',
    en: 'soft golden-hour daylight beside subtle blurred indoor greenery at a cozy sunlit table',
  },
];

const ATTEMPT_TONE_SPECS: AttemptToneSpec[] = [
  {
    harmonyTitle: '온화·다정 결',
    styleTag: '다정한 미소상',
    facialNuanceKo: '부드러운 눈웃음과 자연스럽게 올라간 입꼬리, 편안한 얼굴선',
    facialNuanceEn: 'gentle smiling eyes, warm heartfelt curved smile, relaxed approachable jaw',
    poseAngleEn: 'slightly angled 15-degree body turn with warm direct eye contact',
    personalityFitKo:
      '말과 표정에 따뜻한 온기가 먼저 배어 있어, 사주의 긴장을 편안하게 풀어 주는 다정한 인연형입니다.',
  },
  {
    harmonyTitle: '지성·세련 결',
    styleTag: '도시적 세련상',
    facialNuanceKo: '맑고 집중감 있는 시선, 또렷한 콧대와 정제된 반미소',
    facialNuanceEn: 'crisp intelligent eyes, defined bridge of the nose, subtle composed half-smile',
    poseAngleEn: 'three-quarter editorial head angle looking serenely toward the lens',
    personalityFitKo:
      '맑은 판단력과 단정한 자기 관리가 돋보여, 함께할수록 삶의 품격과 중심을 잡아주는 세련된 인연형입니다.',
  },
  {
    harmonyTitle: '담백·듬직 결',
    styleTag: '단정한 신뢰상',
    facialNuanceKo: '한결같은 편안한 눈빛, 도톰하고 부드러운 입술선, 안정감 있는 턱선',
    facialNuanceEn: 'calm sincere gaze, balanced soft closed-lip smile, grounded sturdy jawline',
    poseAngleEn: 'balanced straight-on candid framing with relaxed upright posture',
    personalityFitKo:
      '과장 없이 담백하고 약속을 소중히 여겨, 오랜 시간 곁을 지킬수록 믿음이 깊어지는 든든한 동반자형입니다.',
  },
  {
    harmonyTitle: '청량·생기 결',
    styleTag: '맑은 생기상',
    facialNuanceKo: '생기 어린 눈빛, 환한 치아 미소와 경쾌하게 열린 이마·눈썹선',
    facialNuanceEn: 'bright lively eyes, cheerful genuine open smile, refreshing clear brow and cheekbone line',
    poseAngleEn: 'candid natural mid-conversation pause turning smoothly toward camera',
    personalityFitKo:
      '긍정적인 생활 활력과 솔직한 애정 표현으로, 일상에 웃음과 맑은 숨결을 불어넣어 주는 인연입니다.',
  },
  {
    harmonyTitle: '여유·품격 결',
    styleTag: '깊이 있는 품격상',
    facialNuanceKo: '깊고 사려 깊은 눈매, 여유로운 시선 처리와 반듯한 얼굴 윤곽',
    facialNuanceEn: 'deep thoughtful eyes, unhurried gracious gaze, dignified harmonious facial proportions',
    poseAngleEn: 'subtle side-lit portrait framing with poised attentive expression',
    personalityFitKo:
      '감정의 결이 깊고 상대를 존중할 줄 알아, 말없이도 마음이 통하는 성숙한 인연형입니다.',
  },
];

const STEM_MICRO_TRAITS_EN: Record<string, string> = {
  갑: 'clear open forehead, upright bright vitality, balanced youthful proportions',
  을: 'soft gentle cheekbones, graceful kind eye line, approachable delicacy',
  병: 'radiant warm skin glow, expressive sunny eyes, open cheerful charm',
  정: 'deep luminous iris catchlight, quiet thoughtful warmth, fine neat features',
  무: 'symmetrical grounded facial bone structure, calm trustworthy presence',
  기: 'warm smiling eye crinkles, soft comforting cheeks, natural kindness',
  경: 'crisp clean-cut jawline, distinct straight nose contour, sharp poise',
  신: 'refined delicate proportions, clear smooth complexion, polished elegance',
  임: 'spacious composed demeanor, deep expressive gaze, calm sophistication',
  계: 'gentle intuitive eyes, soft youthful transparency, quiet poetic depth',
};

const FALLBACK_FEMALE_POOL: FallbackPortraitEntry[] = [
  { id: 'f-wood-bright', gender: 'female', imageUrl: female20sFreshBrightImg, primaryOhaeng: 'wood', secondaryOhaeng: 'fire', palaceType: 'yeokma' },
  { id: 'f-fire-camel', gender: 'female', imageUrl: female20sFireCamelImg, primaryOhaeng: 'fire', secondaryOhaeng: 'earth', palaceType: 'dohwa' },
  { id: 'f-fire-cream', gender: 'female', imageUrl: female20sWarmSmileImg, primaryOhaeng: 'fire', secondaryOhaeng: 'wood', palaceType: 'yeokma' },
  { id: 'f-metal-chic', gender: 'female', imageUrl: female20sChicUrbanImg, primaryOhaeng: 'metal', secondaryOhaeng: 'earth', palaceType: 'dohwa' },
  { id: 'f-water-slate', gender: 'female', imageUrl: female20sWaterSlateImg, primaryOhaeng: 'water', secondaryOhaeng: 'metal', palaceType: 'dohwa' },
  { id: 'f-water-art', gender: 'female', imageUrl: female20sGentleArtImg, primaryOhaeng: 'water', secondaryOhaeng: 'wood', palaceType: 'yeokma' },
  { id: 'f-earth-calm', gender: 'female', imageUrl: female20sCalmKnitImg, primaryOhaeng: 'earth', secondaryOhaeng: 'metal', palaceType: 'hwagae' },
  { id: 'f-metal-poised', gender: 'female', imageUrl: female20sPoisedSmartImg, primaryOhaeng: 'metal', secondaryOhaeng: 'water', palaceType: 'hwagae' },
  { id: 'f-earth-warm', gender: 'female', imageUrl: spouseFemaleWarmImg, primaryOhaeng: 'earth', secondaryOhaeng: 'fire', palaceType: 'hwagae' },
  { id: 'f-water-poised', gender: 'female', imageUrl: spouseFemalePoisedImg, primaryOhaeng: 'water', secondaryOhaeng: 'earth', palaceType: 'hwagae' },
  { id: 'f-wood-knit-bright', gender: 'female', imageUrl: spouseFemaleKnitBrightImg, primaryOhaeng: 'wood', secondaryOhaeng: 'earth', palaceType: 'yeokma' },
  { id: 'f-earth-knit-calm', gender: 'female', imageUrl: spouseFemaleKnitCalmImg, primaryOhaeng: 'earth', secondaryOhaeng: 'water', palaceType: 'hwagae' },
];

const FALLBACK_MALE_POOL: FallbackPortraitEntry[] = [
  { id: 'm-wood-olive', gender: 'male', imageUrl: male20sWoodOliveImg, primaryOhaeng: 'wood', secondaryOhaeng: 'fire', palaceType: 'yeokma' },
  { id: 'm-fire-camel', gender: 'male', imageUrl: male20sFireCamelImg, primaryOhaeng: 'fire', secondaryOhaeng: 'earth', palaceType: 'yeokma' },
  { id: 'm-earth-sand', gender: 'male', imageUrl: male20sEarthSandImg, primaryOhaeng: 'earth', secondaryOhaeng: 'metal', palaceType: 'hwagae' },
  { id: 'm-water-navy', gender: 'male', imageUrl: male20sWaterNavyImg, primaryOhaeng: 'water', secondaryOhaeng: 'metal', palaceType: 'dohwa' },
  { id: 'm-metal-chic', gender: 'male', imageUrl: male20sChicUrbanImg, primaryOhaeng: 'metal', secondaryOhaeng: 'earth', palaceType: 'dohwa' },
  { id: 'm-fire-warm', gender: 'male', imageUrl: male20sEverydayWarmImg, primaryOhaeng: 'fire', secondaryOhaeng: 'wood', palaceType: 'dohwa' },
  { id: 'm-wood-bright', gender: 'male', imageUrl: male20sEverydayBrightImg, primaryOhaeng: 'wood', secondaryOhaeng: 'water', palaceType: 'yeokma' },
  { id: 'm-water-art', gender: 'male', imageUrl: male20sGentleArtImg, primaryOhaeng: 'water', secondaryOhaeng: 'wood', palaceType: 'yeokma' },
  { id: 'm-earth-calm', gender: 'male', imageUrl: male20sCalmKnitImg, primaryOhaeng: 'earth', secondaryOhaeng: 'metal', palaceType: 'hwagae' },
  { id: 'm-metal-poised', gender: 'male', imageUrl: male20sPoisedSmartImg, primaryOhaeng: 'metal', secondaryOhaeng: 'water', palaceType: 'hwagae' },
  { id: 'm-metal-jacket', gender: 'male', imageUrl: spouseMalePoisedImg, primaryOhaeng: 'metal', secondaryOhaeng: 'water', palaceType: 'dohwa' },
  { id: 'm-fire-sunlit', gender: 'male', imageUrl: spouseMaleWarmImg, primaryOhaeng: 'fire', secondaryOhaeng: 'earth', palaceType: 'hwagae' },
];

function resolveDayPalaceType(branchKo: string): DayPalaceType {
  if (['자', '오', '묘', '유'].includes(branchKo)) return 'dohwa';
  if (['인', '신', '사', '해'].includes(branchKo)) return 'yeokma';
  return 'hwagae';
}

export function computeSajuPortraitSeed(result: SajuResult): number {
  const inp = result.input;
  const sig = [
    inp.name.trim(),
    inp.gender,
    inp.calendarType,
    inp.isLeapMonth ? 'leap' : 'std',
    inp.year,
    inp.month,
    inp.day,
    inp.unknownTime ? 'ut' : `${inp.hour}:${inp.minute}`,
    result.pillars.year.stemIdx,
    result.pillars.year.branchIdx,
    result.pillars.month.stemIdx,
    result.pillars.month.branchIdx,
    result.pillars.day.stemIdx,
    result.pillars.day.branchIdx,
    result.pillars.hour.stemIdx,
    result.pillars.hour.branchIdx,
    result.dominantOhaeng,
    result.lackingOhaeng,
  ].join('|');

  let hash = 2166136261;
  for (let i = 0; i < sig.length; i += 1) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getRankedFallbackOrder(
  result: SajuResult,
  partnerGender: 'male' | 'female',
  palaceType: DayPalaceType,
  yongsin: OhaengKey,
  heesin: OhaengKey,
  sajuSeed: number
): FallbackPortraitEntry[] {
  const pool =
    partnerGender === 'female' ? FALLBACK_FEMALE_POOL : FALLBACK_MALE_POOL;

  return pool
    .map((entry, idx) => {
      let score = 0;
      if (entry.primaryOhaeng === yongsin) score += 32;
      else if (entry.secondaryOhaeng === yongsin) score += 18;
      if (entry.primaryOhaeng === result.lackingOhaeng) score += 20;
      if (entry.primaryOhaeng === heesin) score += 14;
      if (entry.palaceType === palaceType) score += 24;

      // Strong per-Saju chart shuffle so each user chart gets a genuinely unique ordered 5-item sequence
      const mix =
        ((sajuSeed >>> ((idx * 5) % 24)) ^ Math.imul(idx + 1, 2654435761)) >>> 0;
      const chartVariance = mix % 44;
      return { entry, weight: score + chartVariance };
    })
    .sort((a, b) => b.weight - a.weight)
    .map((item) => item.entry);
}

export function buildSpousePortraitAttemptProfile(
  result: SajuResult,
  attemptNumber = 1,
  runtimeSalt = 0
): SpousePortraitProfile {
  const safeAttempt = Math.max(1, Math.min(MAX_SPOUSE_ATTEMPTS, Math.floor(attemptNumber)));
  const attemptIdx = safeAttempt - 1;

  const structure = analyzeMyeongriStructure(result);
  const atmosphere = buildSajuVisualAtmosphere(result);
  const partnerGender: 'male' | 'female' =
    result.input.gender === 'female' ? 'male' : 'female';
  const sajuSeed = computeSajuPortraitSeed(result);

  const yongsin = structure.yongsin || result.lackingOhaeng;
  const heesin =
    structure.heesin && structure.heesin !== yongsin
      ? structure.heesin
      : result.lackingOhaeng;

  // Pick harmonizing Ohaeng dynamically per attempt while anchoring on Yongsin / Lacking / Heesin
  const attemptOhaengCycle: OhaengKey[] = [
    yongsin,
    result.lackingOhaeng,
    heesin,
    yongsin,
    result.lackingOhaeng !== yongsin ? result.lackingOhaeng : heesin,
  ];
  const harmonizingOhaeng = attemptOhaengCycle[attemptIdx];
  const ohaengMeta = OHAENG_META[harmonizingOhaeng];

  const palaceType = resolveDayPalaceType(result.pillars.day.branchKo);
  const palaceRule = DAY_PALACE_RULES[palaceType];
  const toneSpec = ATTEMPT_TONE_SPECS[attemptIdx];

  // Dynamic hair, attire, and lighting options shifted uniquely by Saju chart + attemptNumber (1..5)
  const hairPool =
    partnerGender === 'female' ? FEMALE_HAIR_OPTIONS : MALE_HAIR_OPTIONS;
  const hairOption = hairPool[(sajuSeed + attemptIdx) % hairPool.length];

  const attirePool = OHAENG_ATTIRE_OPTIONS[harmonizingOhaeng];
  const attireOption =
    attirePool[((sajuSeed >>> 4) + attemptIdx) % attirePool.length];

  const lightingOption =
    ATTEMPT_LIGHTING_OPTIONS[
      ((sajuSeed >>> 8) + attemptIdx) % ATTEMPT_LIGHTING_OPTIONS.length
    ];

  // Unique deterministic fallback image per attempt (1..5 never repeat for same chart)
  const rankedFallbacks = getRankedFallbackOrder(
    result,
    partnerGender,
    palaceType,
    yongsin,
    heesin,
    sajuSeed
  );
  const fallbackEntry = rankedFallbacks[attemptIdx % rankedFallbacks.length];

  const promptLayers = buildSpouseGenerativePromptLayers(result, harmonizingOhaeng);
  const stemMicroEn =
    STEM_MICRO_TRAITS_EN[result.ilganProfile.stemKo] ||
    'warm balanced proportions, clear friendly gaze';

  const attemptSeed =
    (sajuSeed ^
      Math.imul(safeAttempt, 2654435761) ^
      Math.imul(result.pillars.hour.branchIdx + 7, 1597334677) ^
      runtimeSalt) >>>
    0;

  const subjectCoreEn =
    partnerGender === 'female'
      ? 'refined, lovely ordinary non-celebrity South Korean woman in her mid-to-late 20s (age 24 to 29)'
      : 'classic handsome ordinary non-celebrity South Korean man in his late 20s to early 30s (age 26 to 31), cleanly shaven with zero stubble';

  const prompt = [
    `High-resolution candid real-life camera chest-up portrait photograph of a ${subjectCoreEn}, strictly NOT a celebrity or K-pop idol, zero resemblance to any famous person.`,
    `Saju-matched facial structure (${result.ilganProfile.stemKo} Day Master, Day Palace ${result.pillars.day.branchKo} ${palaceType}): ${palaceRule.featuresEn}, ${toneSpec.facialNuanceEn}, ${stemMicroEn}.`,
    `Specific hairstyle & bangs texture: ${hairOption.en}.`,
    `Specific upper-body attire & fabric matched to ${harmonizingOhaeng} balance: wearing ${attireOption.en}.`,
    `Setting, pose & lighting: ${toneSpec.poseAngleEn}; illuminated by ${lightingOption.en}, enriched by ${promptLayers.seasonalDaylightEn}.`,
    `Camera & framing: 85mm f/1.8 lens, sharp eye focus, true-to-life natural skin texture, warm indoor lighting, strictly chest-up framing only (never full body).`,
    `[Unique chart #${sajuSeed % 100000} · Attempt ${safeAttempt}/${MAX_SPOUSE_ATTEMPTS} · VariantSeed ${attemptSeed % 999983}: generate a genuinely distinct individual face matching these exact hair, clothing, and lighting details.]`,
  ].join(' ');

  const dayStemLabel = `${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja})일간`;
  const dayBranchKo = `${result.pillars.day.branchKo}(${result.pillars.day.branchHanja})`;
  const domMeta = OHAENG_META[result.dominantOhaeng];

  const sajuConnectionTag = `${dayStemLabel} · ${dayBranchKo} 배우자궁 · ${ohaengMeta.ko}(${ohaengMeta.hanja}) 보완 (${safeAttempt}/${MAX_SPOUSE_ATTEMPTS}회차)`;

  const sajuBasisSummary = `${dayStemLabel}(${structure.strengthLabel}) · ${dayBranchKo} 배우자궁(${palaceRule.typeLabelKo})에서 ${domMeta.ko}(${domMeta.hanja}) 치우침을 다독이고 ${ohaengMeta.ko}(${ohaengMeta.hanja}) 기운을 채워 주는 ${toneSpec.harmonyTitle} 인상입니다.`;

  return {
    personaId: `${fallbackEntry.id}-a${safeAttempt}-${attemptSeed % 10000}`,
    attemptNumber: safeAttempt,
    maxAttempts: MAX_SPOUSE_ATTEMPTS,
    remainingAttempts: MAX_SPOUSE_ATTEMPTS - safeAttempt,
    slotLabel: `${safeAttempt}회차 · ${toneSpec.harmonyTitle}`,
    harmonyTitle: toneSpec.harmonyTitle,
    styleTag: toneSpec.styleTag,
    partnerGender,
    partnerGenderLabel:
      partnerGender === 'female'
        ? '사주 맞춤 미래 인연(여성) 인상'
        : '사주 맞춤 미래 인연(남성) 인상',
    harmonizingOhaeng,
    harmonizingLabel: `조화 기운 · ${ohaengMeta.ko}(${ohaengMeta.hanja})`,
    palaceType,
    palaceTypeLabel: palaceRule.typeLabelKo,
    sajuConnectionTag,
    hairSummaryKo: hairOption.ko,
    facialSummaryKo: `${palaceRule.facialLabelKo} (${toneSpec.facialNuanceKo})`,
    attireSummaryKo: attireOption.ko,
    lightingSummaryKo: lightingOption.ko,
    sajuBasisSummary,
    reasonBody: `${toneSpec.personalityFitKo} ${palaceRule.nuanceKo}`,
    dayPalaceLabel: `배우자궁 ${dayBranchKo}`,
    atmosphereMoodLabel: promptLayers.moodLabelKo,
    dominantHex: atmosphere.dominantHex,
    yongsinHex: atmosphere.yongsinHex,
    seed: attemptSeed,
    prompt,
    fallbackImageUrl: fallbackEntry.imageUrl,
  };
}

export async function requestSpousePortraitAttempt(
  result: SajuResult,
  attemptNumber = 1
): Promise<SpousePortraitResult> {
  const runtimeSalt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
  const profile = buildSpousePortraitAttemptProfile(
    result,
    attemptNumber,
    runtimeSalt
  );

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 24000);

    const res = await fetch('/api/spouse-portrait', {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      },
      body: JSON.stringify({
        prompt: profile.prompt,
        aspectRatio: '3:4',
        seed: profile.seed,
        attemptNumber: profile.attemptNumber,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      return {
        imageUrl: profile.fallbackImageUrl,
        isFallback: true,
        fallbackReason: 'static_host',
        fallbackMessage: '이미지 생성 서버 응답 없음(정적 호스팅 또는 미연결)',
        profile,
      };
    }

    const data = await res.json();
    if (!data || data.fallback || typeof data.imageUrl !== 'string' || !data.imageUrl) {
      const reason =
        (data?.fallbackReason as FallbackReasonCode | undefined) || 'api_error';
      return {
        imageUrl: profile.fallbackImageUrl,
        isFallback: true,
        fallbackReason: reason,
        fallbackMessage:
          typeof data?.message === 'string'
            ? data.message
            : '이미지 생성 API 대체 응답',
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
      fallbackReason: 'network_or_timeout',
      fallbackMessage: '네트워크 연결 또는 시간 초과로 대체 이미지를 표시합니다.',
      profile,
    };
  }
}

export async function downloadSpousePortraitImage(
  imageUrl: string,
  displayName: string,
  profile: SpousePortraitProfile
): Promise<void> {
  const safeName = (displayName || '사주회원').replace(/[^\w가-힣]/g, '');
  const fileName = `단청운담_미래배우자_${safeName}_${profile.attemptNumber}회차_${profile.harmonyTitle}.png`;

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
    const footerHeight = 160;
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
    grad.addColorStop(0, profile.dominantHex || '#4B89C7');
    grad.addColorStop(1, profile.yongsinHex || '#E695AB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, photoHeight, width, 6);

    ctx.fillStyle = '#FCFBF8';
    ctx.fillRect(0, photoHeight + 6, width, footerHeight - 6);

    ctx.fillStyle = profile.dominantHex || '#4B89C7';
    ctx.font = '600 22px "Noto Sans KR", sans-serif';
    ctx.fillText(
      `단청운담(丹靑運談) · ${displayName}님 (${profile.sajuConnectionTag})`,
      42,
      photoHeight + 56
    );

    ctx.fillStyle = '#1B2230';
    ctx.font = '700 30px "Gowun Batang", "Noto Serif KR", serif';
    ctx.fillText(`${profile.slotLabel} · ${profile.styleTag}`, 42, photoHeight + 106);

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
