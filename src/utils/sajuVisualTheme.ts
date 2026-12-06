import colCheonganPineImg from '@/src/assets/images/col_cheongan_pine_1795454162387.jpg';
import colDaeunLanternImg from '@/src/assets/images/col_daeun_lantern_1795454163220.jpg';
import colOhaengCeladonImg from '@/src/assets/images/col_ohaeng_celadon_1795454162753.jpg';
import heroDancheongScrollImg from '@/src/assets/images/hero_dancheong_scroll_1795454162009.jpg';
import minhwaChangsalCloudsImg from '@/src/assets/images/minhwa_changsal_clouds_1795455398764.jpg';
import minhwaHeroScrollImg from '@/src/assets/images/minhwa_hero_scroll_1795455396432.jpg';
import minhwaPineTigerImg from '@/src/assets/images/minhwa_pine_tiger_1795455397266.jpg';
import minhwaPlumCeladonImg from '@/src/assets/images/minhwa_plum_celadon_1795455399118.jpg';
import type { OhaengKey, SajuResult } from '@/src/types/saju';
import { analyzeMyeongriStructure } from '@/src/utils/deepFortunes';
import { OHAENG_META } from '@/src/utils/sajuEngine';

type RgbTuple = [number, number, number];

interface StemVisualProfile {
  stemKo: string;
  stemHanja: string;
  ohaeng: OhaengKey;
  themeTitleKo: string;
  poeticMoodKo: string;
  primaryArtworkUrl: string;
  primaryArtworkAlt: string;
  secondaryArtworkUrl: string;
  stemRgb: RgbTuple;
  generativeAuraEn: string;
}

interface SeasonVisualProfile {
  seasonKey: 'spring' | 'summer' | 'autumn' | 'winter';
  seasonLabelKo: string;
  seasonMoodKo: string;
  seasonLightingEn: string;
}

export interface SajuVisualAtmosphere {
  stemKo: string;
  stemHanja: string;
  themeTitleKo: string;
  poeticMoodKo: string;
  seasonLabelKo: string;
  seasonMoodKo: string;
  artworkUrl: string;
  artworkAlt: string;
  yongsin: OhaengKey;
  heesin: OhaengKey;
  strengthLabel: string;
  atmosphereSummaryKo: string;
  promptMoodLabelKo: string;
  dominantHex: string;
  yongsinHex: string;
  dominantGlowRgba: string;
  yongsinGlowRgba: string;
  blendGlowRgba: string;
  ambientBackgroundGradient: string;
  cardAuraGradient: string;
  portraitBackdropAuraGradient: string;
}

export interface SpouseGenerativePromptLayers {
  dayMasterAuraEn: string;
  seasonalDaylightEn: string;
  elementHarmonyBackdropEn: string;
  balanceToneEn: string;
  moodLabelKo: string;
  lightingSummaryKo: string;
}

const OHAENG_RGB_PALETTE: Record<OhaengKey, RgbTuple> = {
  wood: [68, 132, 109],
  fire: [214, 109, 132],
  earth: [188, 140, 84],
  metal: [128, 140, 162],
  water: [75, 137, 199],
};

const OHAENG_HEX_PALETTE: Record<OhaengKey, string> = {
  wood: '#44846d',
  fire: '#d66d84',
  earth: '#bc8c54',
  metal: '#808ca2',
  water: '#4b89c7',
};

const OHAENG_BACKDROP_CUES_EN: Record<OhaengKey, string> = {
  wood: 'subtle out-of-focus indoor green foliage, warm cedar wood accents, and fresh airy daylight',
  fire: 'gentle warm sunset-amber rim light, soft rosy interior highlights, and welcoming sunlit ambiance',
  earth: 'warm natural oak and cream-linen interior textures with soft ceramic bokeh in the background',
  metal: 'clean pale limestone architectural lines, crisp ivory-silver daylight, and uncluttered serene space',
  water: 'calm celadon-slate window reflections, tranquil rain-softened depth, and balanced cool-blue bokeh',
};

const OHAENG_ARTWORK_FALLBACK: Record<OhaengKey, { url: string; alt: string }> = {
  wood: { url: minhwaPineTigerImg, alt: '푸른 소나무와 산수 민화 배경' },
  fire: { url: heroDancheongScrollImg, alt: '단청 노을빛 두루마리 화폭' },
  earth: { url: minhwaHeroScrollImg, alt: '태산과 일월 산수 민화 배경' },
  metal: { url: minhwaChangsalCloudsImg, alt: '한옥 창살 너머 맑은 구름 민화 배경' },
  water: { url: colOhaengCeladonImg, alt: '청자빛 물결 오행 화폭 배경' },
};

const STEM_VISUAL_PROFILES: Record<string, StemVisualProfile> = {
  갑: {
    stemKo: '갑',
    stemHanja: '甲',
    ohaeng: 'wood',
    themeTitleKo: '청솔 산수(靑松山水) 기운',
    poeticMoodKo: '새벽 솔숲처럼 곧고 맑은 성장의 결이 감도는 화폭',
    primaryArtworkUrl: minhwaPineTigerImg,
    primaryArtworkAlt: '갑목 일간을 상징하는 푸른 소나무 민화 배경',
    secondaryArtworkUrl: colCheonganPineImg,
    stemRgb: [68, 132, 109],
    generativeAuraEn: 'fresh early-morning pine-forest clarity with upright, buoyant vitality',
  },
  을: {
    stemKo: '을',
    stemHanja: '乙',
    ohaeng: 'wood',
    themeTitleKo: '매화 청자(梅花靑磁) 기운',
    poeticMoodKo: '연한 청자빛 위에 부드럽게 피어나는 매화 같은 유연한 생기',
    primaryArtworkUrl: minhwaPlumCeladonImg,
    primaryArtworkAlt: '을목 일간을 상징하는 매화와 청자 민화 배경',
    secondaryArtworkUrl: colOhaengCeladonImg,
    stemRgb: [94, 168, 141],
    generativeAuraEn: 'delicate spring plum-blossom softness and graceful organic warmth',
  },
  병: {
    stemKo: '병',
    stemHanja: '丙',
    ohaeng: 'fire',
    themeTitleKo: '단청 일출(丹靑日出) 기운',
    poeticMoodKo: '만물을 비추는 태양과 노을빛 단청이 어우러진 환한 온기',
    primaryArtworkUrl: heroDancheongScrollImg,
    primaryArtworkAlt: '병화 일간을 상징하는 노을 단청 두루마리 배경',
    secondaryArtworkUrl: minhwaHeroScrollImg,
    stemRgb: [214, 109, 132],
    generativeAuraEn: 'open, luminous midday solar warmth and radiant transparent cheerfulness',
  },
  정: {
    stemKo: '정',
    stemHanja: '丁',
    ohaeng: 'fire',
    themeTitleKo: '야등 온기(夜燈溫氣) 기운',
    poeticMoodKo: '고요한 서재의 등불처럼 은은하고 깊이 스미는 다정한 빛결',
    primaryArtworkUrl: colDaeunLanternImg,
    primaryArtworkAlt: '정화 일간을 상징하는 은은한 등불과 운의 흐름 화폭',
    secondaryArtworkUrl: minhwaPlumCeladonImg,
    stemRgb: [230, 149, 171],
    generativeAuraEn: 'intimate amber lantern glow, thoughtful serenity, and gentle eye depth',
  },
  무: {
    stemKo: '무',
    stemHanja: '戊',
    ohaeng: 'earth',
    themeTitleKo: '태산 원경(泰山遠景) 기운',
    poeticMoodKo: '사계절을 묵묵히 품는 산세와 한지 황토빛의 든든한 중심',
    primaryArtworkUrl: minhwaHeroScrollImg,
    primaryArtworkAlt: '무토 일간을 상징하는 태산과 일월 민화 배경',
    secondaryArtworkUrl: heroDancheongScrollImg,
    stemRgb: [185, 137, 82],
    generativeAuraEn: 'grounded sandstone warmth and calm, unhurried mountain stillness',
  },
  기: {
    stemKo: '기',
    stemHanja: '己',
    ohaeng: 'earth',
    themeTitleKo: '온토 풍요(溫土豐饒) 기운',
    poeticMoodKo: '단아한 도자기와 따스한 볕이 감싸는 편안한 생활의 결',
    primaryArtworkUrl: colOhaengCeladonImg,
    primaryArtworkAlt: '기토 일간을 상징하는 단아한 도자와 오행 화폭',
    secondaryArtworkUrl: minhwaHeroScrollImg,
    stemRgb: [204, 158, 102],
    generativeAuraEn: 'nurturing earth-linen softness, warm tactile indoor serenity, and gentle poise',
  },
  경: {
    stemKo: '경',
    stemHanja: '庚',
    ohaeng: 'metal',
    themeTitleKo: '백운 창살(白雲窗殺) 기운',
    poeticMoodKo: '한옥 창살 너머 맑은 하늘처럼 정갈하고 또렷한 기품',
    primaryArtworkUrl: minhwaChangsalCloudsImg,
    primaryArtworkAlt: '경금 일간을 상징하는 창살과 맑은 구름 민화 배경',
    secondaryArtworkUrl: colCheonganPineImg,
    stemRgb: [123, 132, 148],
    generativeAuraEn: 'crisp silver-slate architectural clarity and clean, upright composure',
  },
  신: {
    stemKo: '신',
    stemHanja: '辛',
    ohaeng: 'metal',
    themeTitleKo: '옥빛 정제(玉빛精製) 기운',
    poeticMoodKo: '정교하게 다듬은 옥과 진주빛 여백이 빛나는 섬세한 품격',
    primaryArtworkUrl: minhwaPlumCeladonImg,
    primaryArtworkAlt: '신금 일간을 상징하는 청자 옥빛과 매화 화폭',
    secondaryArtworkUrl: minhwaChangsalCloudsImg,
    stemRgb: [148, 160, 180],
    generativeAuraEn: 'refined pearl-ivory highlights, clear clean gallery light, and poised precision',
  },
  임: {
    stemKo: '임',
    stemHanja: '壬',
    ohaeng: 'water',
    themeTitleKo: '심해 윤슬(深海潤瑟) 기운',
    poeticMoodKo: '드넓은 바다 위에 흐르는 윤슬처럼 막힘 없이 맑은 지혜',
    primaryArtworkUrl: colOhaengCeladonImg,
    primaryArtworkAlt: '임수 일간을 상징하는 깊은 물결과 청자빛 오행 화폭',
    secondaryArtworkUrl: minhwaChangsalCloudsImg,
    stemRgb: [75, 137, 199],
    generativeAuraEn: 'spacious deep-water celadon serenity and calm, reflective luminous air',
  },
  계: {
    stemKo: '계',
    stemHanja: '癸',
    ohaeng: 'water',
    themeTitleKo: '청우 윤습(淸雨潤濕) 기운',
    poeticMoodKo: '고요히 스미는 단비와 맑은 물안개처럼 섬세한 사색의 결',
    primaryArtworkUrl: colCheonganPineImg,
    primaryArtworkAlt: '계수 일간을 상징하는 맑은 솔숲과 물안개 천간 화폭',
    secondaryArtworkUrl: minhwaChangsalCloudsImg,
    stemRgb: [107, 164, 217],
    generativeAuraEn: 'soft post-rain Seoul daylight, quiet mist depth, and gentle soulful calm',
  },
};

function rgbaString(rgb: RgbTuple, alpha: number): string {
  return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha.toFixed(3)})`;
}

function mixRgb(a: RgbTuple, b: RgbTuple, ratioB: number): RgbTuple {
  const t = Math.max(0, Math.min(1, ratioB));
  return [
    a[0] * (1 - t) + b[0] * t,
    a[1] * (1 - t) + b[1] * t,
    a[2] * (1 - t) + b[2] * t,
  ];
}

function resolveSeasonProfile(monthBranchKo: string): SeasonVisualProfile {
  if (['인', '묘', '진'].includes(monthBranchKo)) {
    return {
      seasonKey: 'spring',
      seasonLabelKo: '봄 기운(春節)',
      seasonMoodKo: '생동하는 봄빛과 싱그러운 바람결',
      seasonLightingEn: 'soft breezy Korean spring natural window daylight',
    };
  }
  if (['사', '오', '미'].includes(monthBranchKo)) {
    return {
      seasonKey: 'summer',
      seasonLabelKo: '여름 기운(夏節)',
      seasonMoodKo: '투명하고 밝은 한낮의 햇살결',
      seasonLightingEn: 'bright sun-warmed Korean summer afternoon daylight softened by indoor shade',
    };
  }
  if (['신', '유', '술'].includes(monthBranchKo)) {
    return {
      seasonKey: 'autumn',
      seasonLabelKo: '가을 기운(秋節)',
      seasonMoodKo: '맑고 단정한 가을 오후의 황금빛 여운',
      seasonLightingEn: 'crisp clear Korean autumn late-afternoon golden daylight',
    };
  }
  return {
    seasonKey: 'winter',
    seasonLabelKo: '겨울 기운(冬節)',
    seasonMoodKo: '겨울 창가 안쪽의 포근하고 맑은 온기',
    seasonLightingEn: 'clean soft Korean winter window daylight paired with cozy warm indoor ambiance',
  };
}

function computeWeightedCompositionRgb(result: SajuResult): RgbTuple {
  let totalWeight = 0;
  let r = 0;
  let g = 0;
  let b = 0;

  for (const stat of result.ohaengStats) {
    const w = Math.max(0.4, stat.count);
    const rgb = OHAENG_RGB_PALETTE[stat.key];
    r += rgb[0] * w;
    g += rgb[1] * w;
    b += rgb[2] * w;
    totalWeight += w;
  }

  if (totalWeight <= 0) {
    return OHAENG_RGB_PALETTE.water;
  }
  return [r / totalWeight, g / totalWeight, b / totalWeight];
}

export function buildSajuVisualAtmosphere(result: SajuResult): SajuVisualAtmosphere {
  const stemKo = result.ilganProfile.stemKo;
  const stemProfile = STEM_VISUAL_PROFILES[stemKo] || STEM_VISUAL_PROFILES['갑'];
  const structure = analyzeMyeongriStructure(result);
  const season = resolveSeasonProfile(result.pillars.month.branchKo);

  const dominantOhaeng = result.dominantOhaeng;
  const yongsinOhaeng = structure.yongsin || result.lackingOhaeng;
  const heesinOhaeng = structure.heesin || yongsinOhaeng;

  const dominantRgb = OHAENG_RGB_PALETTE[dominantOhaeng];
  const yongsinRgb = OHAENG_RGB_PALETTE[yongsinOhaeng];
  const weightedRgb = computeWeightedCompositionRgb(result);

  // Blend the stem's natural aura with the chart's actual dominant & weighted Ohaeng balance
  const primaryGlowRgb = mixRgb(stemProfile.stemRgb, dominantRgb, 0.38);
  const secondaryGlowRgb = mixRgb(yongsinRgb, OHAENG_RGB_PALETTE[heesinOhaeng], 0.25);

  const dominantStat = result.ohaengStats.find((s) => s.key === dominantOhaeng);
  const dominantPct = dominantStat?.percentage ?? 0;

  // When one Ohaeng is strongly concentrated (>= 38%) and differs from stem Ohaeng,
  // shift to secondary artwork or yongsin-balanced artwork so charts with identical stems still look unique.
  let selectedArtworkUrl = stemProfile.primaryArtworkUrl;
  let selectedArtworkAlt = stemProfile.primaryArtworkAlt;

  if (dominantPct >= 38 && dominantOhaeng !== stemProfile.ohaeng) {
    selectedArtworkUrl = OHAENG_ARTWORK_FALLBACK[dominantOhaeng].url;
    selectedArtworkAlt = OHAENG_ARTWORK_FALLBACK[dominantOhaeng].alt;
  } else if (structure.strengthScore <= 38) {
    selectedArtworkUrl = stemProfile.secondaryArtworkUrl;
  }

  const dominantGlowRgba = rgbaString(primaryGlowRgb, 0.145);
  const yongsinGlowRgba = rgbaString(secondaryGlowRgb, 0.155);
  const blendGlowRgba = rgbaString(weightedRgb, 0.095);

  const ambientBackgroundGradient = [
    `radial-gradient(ellipse at 10% 8%, ${rgbaString(primaryGlowRgb, 0.155)} 0%, transparent 50%)`,
    `radial-gradient(ellipse at 90% 14%, ${rgbaString(secondaryGlowRgb, 0.15)} 0%, transparent 48%)`,
    `radial-gradient(ellipse at 52% 96%, ${rgbaString(weightedRgb, 0.10)} 0%, transparent 56%)`,
  ].join(', ');

  const cardAuraGradient = [
    `radial-gradient(ellipse at 0% 0%, ${rgbaString(primaryGlowRgb, 0.11)} 0%, transparent 55%)`,
    `radial-gradient(ellipse at 100% 100%, ${rgbaString(secondaryGlowRgb, 0.10)} 0%, transparent 52%)`,
  ].join(', ');

  const portraitBackdropAuraGradient = [
    `radial-gradient(ellipse at 12% 10%, ${rgbaString(secondaryGlowRgb, 0.13)} 0%, transparent 54%)`,
    `radial-gradient(ellipse at 88% 88%, ${rgbaString(primaryGlowRgb, 0.11)} 0%, transparent 52%)`,
  ].join(', ');

  const domMeta = OHAENG_META[dominantOhaeng];
  const yongMeta = OHAENG_META[yongsinOhaeng];

  const atmosphereSummaryKo = `${stemProfile.stemKo}(${stemProfile.stemHanja}) ${stemProfile.themeTitleKo} · ${domMeta.ko}(${domMeta.hanja}) 중심 · 용신 ${yongMeta.ko}(${yongMeta.hanja}) 조색`;
  const promptMoodLabelKo = `${season.seasonLabelKo} · ${yongMeta.ko}(${yongMeta.hanja}) 보완 빛결`;

  return {
    stemKo: stemProfile.stemKo,
    stemHanja: stemProfile.stemHanja,
    themeTitleKo: stemProfile.themeTitleKo,
    poeticMoodKo: stemProfile.poeticMoodKo,
    seasonLabelKo: season.seasonLabelKo,
    seasonMoodKo: season.seasonMoodKo,
    artworkUrl: selectedArtworkUrl,
    artworkAlt: selectedArtworkAlt,
    yongsin: yongsinOhaeng,
    heesin: heesinOhaeng,
    strengthLabel: structure.strengthLabel,
    atmosphereSummaryKo,
    promptMoodLabelKo,
    dominantHex: OHAENG_HEX_PALETTE[dominantOhaeng],
    yongsinHex: OHAENG_HEX_PALETTE[yongsinOhaeng],
    dominantGlowRgba,
    yongsinGlowRgba,
    blendGlowRgba,
    ambientBackgroundGradient,
    cardAuraGradient,
    portraitBackdropAuraGradient,
  };
}

export function buildSpouseGenerativePromptLayers(
  result: SajuResult,
  harmonizingOhaeng: OhaengKey
): SpouseGenerativePromptLayers {
  const stemProfile =
    STEM_VISUAL_PROFILES[result.ilganProfile.stemKo] || STEM_VISUAL_PROFILES['갑'];
  const season = resolveSeasonProfile(result.pillars.month.branchKo);
  const structure = analyzeMyeongriStructure(result);

  const yongsin = structure.yongsin || result.lackingOhaeng;
  const targetElement: OhaengKey =
    harmonizingOhaeng === yongsin ? yongsin : harmonizingOhaeng;

  const balanceCueEn =
    structure.strengthScore >= 60
      ? 'relaxed breathable framing with soothing color balance that tempers excess chart intensity'
      : structure.strengthScore <= 40
      ? 'reassuring warm fill light and steady supportive presence that nurtures a delicate chart'
      : 'harmoniously balanced mid-tone contrast reflecting steady equilibrium';

  const relationNuanceEn = structure.hasChung
    ? 'calm reassuring composure bringing gentle emotional grounding'
    : structure.hasHap
    ? 'naturally affectionate openness and easy conversational warmth'
    : 'sincere calm approachability';

  const yongMeta = OHAENG_META[yongsin];

  return {
    dayMasterAuraEn: stemProfile.generativeAuraEn,
    seasonalDaylightEn: season.seasonLightingEn,
    elementHarmonyBackdropEn: OHAENG_BACKDROP_CUES_EN[targetElement],
    balanceToneEn: `${balanceCueEn}, with ${relationNuanceEn}`,
    moodLabelKo: `${stemProfile.themeTitleKo} · ${season.seasonLabelKo}`,
    lightingSummaryKo: `${season.seasonMoodKo} 위에 용신 ${yongMeta.ko}(${yongMeta.hanja}) 결을 더한 맞춤 분위기`,
  };
}
