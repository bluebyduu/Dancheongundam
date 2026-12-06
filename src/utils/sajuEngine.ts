import type {
  AiMergedReport,
  DaeunCycle,
  Gender,
  GeunmyoStage,
  IlganProfile,
  OhaengKey,
  OhaengStat,
  PillarInfo,
  SajuInput,
  SajuResult,
  TenGodName,
  TodayFortune,
} from '@/src/types/saju';

export const CHEONGAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const;
export const CHEONGAN_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;

export const JIJI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const;
export const JIJI_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

export const STEM_OHAENG: OhaengKey[] = [
  'wood',
  'wood',
  'fire',
  'fire',
  'earth',
  'earth',
  'metal',
  'metal',
  'water',
  'water',
];

export const BRANCH_OHAENG: OhaengKey[] = [
  'water',
  'earth',
  'wood',
  'wood',
  'earth',
  'fire',
  'fire',
  'earth',
  'metal',
  'metal',
  'earth',
  'water',
];

export const OHAENG_ORDER: OhaengKey[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export const OHAENG_META: Record<
  OhaengKey,
  {
    ko: string;
    hanja: string;
    colorVar: string;
    textHex: string;
    bgTint: string;
    trait: string;
    organFocus: string;
  }
> = {
  wood: {
    ko: '목',
    hanja: '木',
    colorVar: 'var(--ohaeng-wood-bar)',
    textHex: 'var(--ohaeng-wood-text)',
    bgTint: 'var(--ohaeng-wood-bg)',
    trait: '생명력 · 성장 · 인자함(仁)',
    organFocus: '간·담·눈·근육 및 신경계',
  },
  fire: {
    ko: '화',
    hanja: '火',
    colorVar: 'var(--ohaeng-fire-bar)',
    textHex: 'var(--ohaeng-fire-text)',
    bgTint: 'var(--ohaeng-fire-bg)',
    trait: '열정 · 표현 · 예의(禮)',
    organFocus: '심장·혈관·소장·수면 리듬',
  },
  earth: {
    ko: '토',
    hanja: '土',
    colorVar: 'var(--ohaeng-earth-bar)',
    textHex: 'var(--ohaeng-earth-text)',
    bgTint: 'var(--ohaeng-earth-bg)',
    trait: '포용 · 중용 · 신의(信)',
    organFocus: '비장·위장·소화기 및 대사 균형',
  },
  metal: {
    ko: '금',
    hanja: '金',
    colorVar: 'var(--ohaeng-metal-bar)',
    textHex: 'var(--ohaeng-metal-text)',
    bgTint: 'var(--ohaeng-metal-bg)',
    trait: '결단 · 의리 · 분별(義)',
    organFocus: '폐·대장·호흡기 및 피부 면역',
  },
  water: {
    ko: '수',
    hanja: '水',
    colorVar: 'var(--ohaeng-water-bar)',
    textHex: 'var(--ohaeng-water-text)',
    bgTint: 'var(--ohaeng-water-bg)',
    trait: '지혜 · 유연 · 사유(智)',
    organFocus: '신장·방광·혈액 순환 및 관절',
  },
};

// Branch polarity array: 0 = 양(Yang), 1 = 음(Yin)
// 인(2), 진(4), 사(5), 신(8), 술(10), 해(11) -> 0(양)
// 자(0), 축(1), 묘(3), 오(6), 미(7), 유(9) -> 1(음)
const ZHI_POLARITIES = [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0] as const;

const TEN_GOD_HANJA: Record<TenGodName, string> = {
  비견: '比肩',
  겁재: '劫財',
  식신: '食神',
  상관: '傷官',
  편재: '偏財',
  정재: '正財',
  편관: '偏官',
  정관: '正官',
  편인: '偏印',
  정인: '正印',
  일간: '나 (Master)',
};

export const TWELVE_BRANCH_TIME_OPTIONS = [
  { branchIdx: 0, label: '자시 (子時 · 23:30~01:29)', shortLabel: '자시 00:00', timeValue: '00:00', representativeHour: 0 },
  { branchIdx: 1, label: '축시 (丑時 · 01:30~03:29)', shortLabel: '축시 02:00', timeValue: '02:00', representativeHour: 2 },
  { branchIdx: 2, label: '인시 (寅時 · 03:30~05:29)', shortLabel: '인시 04:00', timeValue: '04:00', representativeHour: 4 },
  { branchIdx: 3, label: '묘시 (卯時 · 05:30~07:29)', shortLabel: '묘시 06:00', timeValue: '06:00', representativeHour: 6 },
  { branchIdx: 4, label: '진시 (辰時 · 07:30~09:29)', shortLabel: '진시 08:00', timeValue: '08:00', representativeHour: 8 },
  { branchIdx: 5, label: '사시 (巳時 · 09:30~11:29)', shortLabel: '사시 10:00', timeValue: '10:00', representativeHour: 10 },
  { branchIdx: 6, label: '오시 (午時 · 11:30~13:29)', shortLabel: '오시 12:00', timeValue: '12:00', representativeHour: 12 },
  { branchIdx: 7, label: '미시 (未時 · 13:30~15:29)', shortLabel: '미시 14:00', timeValue: '14:00', representativeHour: 14 },
  { branchIdx: 8, label: '신시 (申時 · 15:30~17:29)', shortLabel: '신시 16:00', timeValue: '16:00', representativeHour: 16 },
  { branchIdx: 9, label: '유시 (酉時 · 17:30~19:29)', shortLabel: '유시 18:00', timeValue: '18:00', representativeHour: 18 },
  { branchIdx: 10, label: '술시 (戌時 · 19:30~21:29)', shortLabel: '술시 20:00', timeValue: '20:00', representativeHour: 20 },
  { branchIdx: 11, label: '해시 (亥時 · 21:30~23:29)', shortLabel: '해시 22:00', timeValue: '22:00', representativeHour: 22 },
];

export const ILGAN_PROFILES: Record<number, IlganProfile> = {
  0: {
    stemKo: '갑',
    stemHanja: '甲',
    ohaeng: 'wood',
    symbolTitle: '곧게 뻗은 소나무',
    keyword: '독립심 · 성장 · 개척정신',
    coreNature:
      '하늘을 향해 굽힘 없이 자라는 거목처럼 자존심이 강하고 주관이 뚜렷합니다. 새로운 일을 시작하는 추진력과 리더십이 뛰어나며, 옳다고 믿는 길에는 흔들리지 않고 나아가는 기개를 지녔습니다.',
    strengths:
      '어려움 속에서도 꺾이지 않는 회복 탄력성과 진취적인 결단력이 돋보입니다. 사람을 이끄는 포용력과 선구자적 시야를 갖추고 있습니다.',
    caution:
      '때로는 고집이 지나쳐 주변의 유연한 조언을 놓칠 수 있습니다. 바람에 가지가 부러지지 않도록 한 번쯤 몸을 낮추는 지혜가 큰 복을 부릅니다.',
  },
  1: {
    stemKo: '을',
    stemHanja: '乙',
    ohaeng: 'wood',
    symbolTitle: '강인한 생명력의 꽃',
    keyword: '유연성 · 끈기 · 조화로움',
    coreNature:
      '거친 바위 틈에서도 뿌리를 내리고 피어나는 덩굴과 들꽃처럼 환경 적응력이 매우 뛰어납니다. 외유내강의 전형으로, 겉으로는 부드럽고 섬세하지만 내면에는 누구보다 질긴 목표 의식을 품고 있습니다.',
    strengths:
      '사람 사이의 분위기를 빠르게 읽고 관계를 유연하게 조율하는 친화력이 강합니다. 위기 상황에서도 실리를 챙기며 끝내 꽃을 피워냅니다.',
    caution:
      '주변 환경이나 타인의 시선에 지나치게 마음을 쓰다 스스로 지칠 수 있습니다. 자신만의 확실한 중심축을 세워두는 것이 중요합니다.',
  },
  2: {
    stemKo: '병',
    stemHanja: '丙',
    ohaeng: 'fire',
    symbolTitle: '세상을 비추는 태양',
    keyword: '열정 · 명랑함 · 공명정대',
    coreNature:
      '만물을 고루 비추는 한낮의 태양처럼 밝고 쾌활하며 숨김이 없는 성품입니다. 예의와 명분을 중시하고, 어느 자리에 가나 자연스럽게 중심이 되어 주변 사람들에게 온기와 활력을 전합니다.',
    strengths:
      '시원시원한 표현력과 뛰어난 직관력으로 어두운 국면을 단번에 돌파합니다. 공적인 대의와 명예가 따르는 일에서 크게 빛납니다.',
    caution:
      '감정의 기복이 겉으로 쉽게 드러나고, 한 번 달아오르면 앞뒤를 살피지 못할 수 있습니다. 여유와 쉼표를 두어야 열정이 오래 지속됩니다.',
  },
  3: {
    stemKo: '정',
    stemHanja: '丁',
    ohaeng: 'fire',
    symbolTitle: '은근하게 타오르는 촛불',
    keyword: '통찰력 · 헌신 · 집중력',
    coreNature:
      '어둠 속에서 밤을 지키는 촛불과 화롯불처럼 따뜻하고 섬세한 감수성을 지녔습니다. 겉으로는 차분해 보이지만 내면에는 뜨거운 열정과 깊은 사색의 빛이 자리하며, 한 분야를 끝까지 파고드는 집중력이 탁월합니다.',
    strengths:
      '타인의 아픔을 깊이 헤아리는 공감 능력과 예술적·학문적 통찰이 뛰어납니다. 묵묵한 헌신으로 사람들의 깊은 신뢰를 얻습니다.',
    caution:
      '작은 불씨가 바람에 흔들리듯 예민해지거나 속으로 고민을 삭이는 경향이 있습니다. 믿을 수 있는 도반과 마음을 나누며 긴장을 풀어야 합니다.',
  },
  4: {
    stemKo: '무',
    stemHanja: '戊',
    ohaeng: 'earth',
    symbolTitle: '묵직한 태산',
    keyword: '신뢰 · 포용력 · 중후함',
    coreNature:
      '사계절의 변화를 묵묵히 품어 안는 거대한 산처럼 무게감이 있고 신용을 목숨처럼 여깁니다. 말과 행동이 신중하며, 위기가 닥쳐도 쉽게 동요하지 않아 주변 사람들이 자연스럽게 의지하는 든든한 버팀목입니다.',
    strengths:
      '넓은 도량과 일관된 태도로 큰 조직이나 중책을 맡기에 손색이 없습니다. 시간이 흐를수록 깊은 신뢰와 안정된 기반을 구축합니다.',
    caution:
      '변화를 두려워해 결정을 지나치게 미루거나 고립감을 느낄 수 있습니다. 때로는 새로운 물길을 받아들이는 유연함이 산을 더욱 푸르게 합니다.',
  },
  5: {
    stemKo: '기',
    stemHanja: '己',
    ohaeng: 'earth',
    symbolTitle: '비옥한 텃밭',
    keyword: '실속 · 배려 · 안정감',
    coreNature:
      '씨앗을 품어 생명을 길러내는 기름진 논밭처럼 현실 감각이 뛰어나고 포용력이 남다릅니다. 화려하게 드러내기보다 묵묵히 내실을 다지며, 주변 사람들의 필요를 세심하게 챙겨 알찬 결실을 맺습니다.',
    strengths:
      '뛰어난 실무 능력과 꼼꼼함으로 어떤 환경에서도 안정적인 기반을 다집니다. 다재다능하며 인간관계에서 중재자 역할을 훌륭히 해냅니다.',
    caution:
      '스스로에 대한 의심이 깊어지거나 남의 부탁을 거절하지 못해 부담을 떠안을 수 있습니다. 맺고 끊음을 분명히 할 때 복록이 더욱 커집니다.',
  },
  6: {
    stemKo: '경',
    stemHanja: '庚',
    ohaeng: 'metal',
    symbolTitle: '단단한 원석',
    keyword: '의리 · 결단력 · 개혁',
    coreNature:
      '불에 달구어져 명검으로 거듭나는 무쇠와 원석처럼 강직하고 의리가 깊습니다. 옳고 그름이 명확하며, 한 번 결심하면 망설임 없이 실행에 옮기는 과단성과 개척자의 기질을 타고났습니다.',
    strengths:
      '복잡한 문제를 단칼에 정리하는 판단력과 불의를 참지 않는 정의감이 빛납니다. 시련을 겪을수록 더욱 단단하게 연마되는 대기만성형입니다.',
    caution:
      '원칙을 지나치게 앞세우면 주변이 차갑게 느낄 수 있습니다. 단단함 속에 따뜻한 온정을 한 스푼 더하면 천하의 인심을 얻습니다.',
  },
  7: {
    stemKo: '신',
    stemHanja: '辛',
    ohaeng: 'metal',
    symbolTitle: '반짝이는 보석',
    keyword: '섬세함 · 예리함 · 자존심',
    coreNature:
      '세공을 거쳐 찬란한 빛을 발하는 보석과 정교한 조각칼처럼 감각이 예민하고 미적 안목이 뛰어납니다. 깔끔하고 정확한 일 처리를 선호하며, 내면의 품격과 자존심을 지키는 데 각별한 정성을 기울입니다.',
    strengths:
      '남들이 보지 못하는 미세한 차이까지 짚어내는 분석력과 세련된 표현력을 지녔습니다. 전문 기술, 예술, 기획 분야에서 독보적인 빛을 냅니다.',
    caution:
      '완벽을 추구하다 날카로워지거나 작은 상처에도 오래 마음을 닫을 수 있습니다. 스스로를 너그럽게 대할 때 보석의 빛이 한층 온화해집니다.',
  },
  8: {
    stemKo: '임',
    stemHanja: '壬',
    ohaeng: 'water',
    symbolTitle: '드넓은 바다',
    keyword: '지혜 · 포용 · 유동성',
    coreNature:
      '모든 강물을 가리지 않고 받아들이는 깊은 바다처럼 스케일이 크고 지혜가 충만합니다. 임기응변과 통찰력이 뛰어나며, 어떠한 틀에도 얽매이지 않고 거대한 흐름을 읽어내는 유연한 사고의 소유자입니다.',
    strengths:
      '깊은 사유와 넓은 인맥, 거시적인 안목이 결합되어 큰 무대에서 역량을 발휘합니다. 변화무쌍한 시대일수록 물 만난 고기처럼 활약합니다.',
    caution:
      '생각이 너무 많아 실행이 흩어지거나 속마음을 쉽게 드러내지 않아 오해를 살 수 있습니다. 목표라는 제방을 튼튼히 세우면 거대한 바다가 됩니다.',
  },
  9: {
    stemKo: '계',
    stemHanja: '癸',
    ohaeng: 'water',
    symbolTitle: '촉촉한 단비',
    keyword: '지성 · 감수성 · 스며듦',
    coreNature:
      '메마른 대지를 조용히 적시는 봄비와 맑은 시냇물처럼 영민하고 순수한 직관을 지녔습니다. 겉으로는 조용해 보이지만 상황에 맞게 형태를 바꾸며 스며드는 힘이 강해, 결국 원하는 바를 이루는 지략가입니다.',
    strengths:
      '학문적 탐구심과 심리적 통찰력이 매우 뛰어나며, 섬세한 배려로 사람의 마음을 얻습니다. 기획, 연구, 교육, 치유 영역에서 탁월합니다.',
    caution:
      '미래에 대한 걱정이 앞서거나 기분에 따라 추진력이 흔들릴 수 있습니다. 맑은 물이 고이지 않고 흐르도록 규칙적인 활동력을 유지해야 합니다.',
  },
};

const TEN_GOD_ADVICE: Record<TenGodName, string> = {
  비견: '주체성과 독립심이 강하게 발현되는 시기입니다. 스스로의 힘으로 새로운 길을 개척하고 동료와 어깨를 나란히 하며 경쟁 속에서 성장하게 됩니다. 다만 고집이 세져 협력이 어긋날 수 있으니, 이익을 나누고 경청하는 태도를 갖춘다면 큰 성취와 든든한 동반자를 얻을 수 있습니다.',
  겁재: '강렬한 승부욕과 변화의 기운이 밀려드는 대운입니다. 남들이 주저하는 도전 과제를 과감히 돌파해 큰 판을 뒤집을 수 있는 역동적인 시기입니다. 다만 재물의 유출이나 성급한 투자, 인간관계의 마찰을 경계해야 하므로, 명분을 앞세우고 원칙 있는 자산 관리를 병행하시길 권합니다.',
  식신: '창의력과 표현력, 그리고 의식주의 풍요가 자연스럽게 피어나는 복된 시기입니다. 자신이 좋아하는 일에 깊이 몰두해 전문성을 닦으면 자연스레 재물과 건강이 따라옵니다. 안일함에 빠지지 않고 꾸준히 연구와 활동을 이어간다면 오랜 세월 마르지 않는 든든한 결실을 거두게 됩니다.',
  상관: '기존의 틀을 깨는 혁신적인 아이디어와 뛰어난 언변이 빛을 발하는 시기입니다. 예술, 기획, 자유 전문직 등에서 남다른 재능을 펼쳐 주목을 받게 됩니다. 다만 날카로운 직언이 권위나 주변과의 불화를 부를 수 있으니, 재능을 겸손과 배려의 그릇에 담아 표현할 때 큰 귀인의 도움을 받습니다.',
  편재: '넓은 무대로 활동 반경이 확장되고 유동적인 큰 재물의 흐름이 열리는 시기입니다. 사업적 감각과 대인관계의 수완이 활발해지며, 여러 기회를 동시에 포착하게 됩니다. 다만 욕심이 앞서 무리한 확장을 시도하면 변동폭이 커지므로, 실속을 점검하고 현금 흐름을 단단히 다지는 지혜가 필요합니다.',
  정재: '성실한 노력과 치밀한 계획이 정직한 보상으로 돌아오는 안정의 시기입니다. 고정 수입과 부동산 등 실질적인 기반을 탄탄히 다지기에 최적이며, 가정과 직장의 질서가 평온하게 자리 잡습니다. 지나친 계산으로 인심을 잃지 않도록 주변에 작은 베품을 실천하면 복이 배가 됩니다.',
  편관: '무거운 책임감과 시련을 딛고 강력한 권위와 리더십을 세우는 시기입니다. 어려움이 찾아와도 이를 정면으로 돌파하면 누구도 넘볼 수 없는 카리스마와 사회적 지위를 얻게 됩니다. 건강 관리와 스트레스 해소에 각별히 유의하고, 명예로운 원칙을 지킨다면 위기가 곧 도약의 발판이 됩니다.',
  정관: '사회적 명예와 신용이 크게 높아지고 반듯한 질서 속에서 승진·합격·안정의 기쁨을 누리는 시기입니다. 공직이나 탄탄한 조직에서 중책을 맡기 좋으며, 주변의 존경과 신뢰가 두터워집니다. 체면과 형식에 얽매여 유연함을 잃지 않도록 주의한다면 명예와 실리를 모두 거머쥐게 됩니다.',
  편인: '남다른 직관과 철학적 사유, 특수 분야의 전문성이 깊어지는 시기입니다. 학문·예술·기획·상담 등 정신적 가치를 다루는 영역에서 독창적인 성취를 이룰 수 있습니다. 다만 생각이 지나치게 깊어져 현실과 동떨어지거나 고독감을 느낄 수 있으니, 배운 바를 실생활에 접목하는 실천력이 중요합니다.',
  정인: '따뜻한 귀인의 도움과 학업·문서운의 길함이 찾아오는 은혜로운 시기입니다. 지혜가 밝아지고 정서적인 안정을 되찾으며, 자격 취득이나 계약, 부동산 문서 등에서 유리한 흐름을 만납니다. 주위의 호의에 안주하여 실행을 미루지 말고, 감사한 마음을 행동으로 옮기면 만사가 순조롭게 풀립니다.',
  일간: '나 자신의 고유한 기운이 중심을 잡는 시기입니다. 삶의 방향성과 주체성을 다시 점검하고 내면의 힘을 기르기에 좋습니다.',
};

export function getTenGod(
  meStemIdx: number,
  targetIdx: number,
  targetType: 'stem' | 'branch'
): TenGodName {
  const meOhaeng = STEM_OHAENG[meStemIdx];
  const targetOhaeng = targetType === 'stem' ? STEM_OHAENG[targetIdx] : BRANCH_OHAENG[targetIdx];

  const meOhaengIdx = OHAENG_ORDER.indexOf(meOhaeng);
  const targetOhaengIdx = OHAENG_ORDER.indexOf(targetOhaeng);

  const diff = (targetOhaengIdx - meOhaengIdx + 5) % 5;
  const mePol = meStemIdx % 2 === 0 ? 0 : 1;
  const targetPol =
    targetType === 'stem' ? (targetIdx % 2 === 0 ? 0 : 1) : ZHI_POLARITIES[targetIdx];

  const samePol = mePol === targetPol;

  switch (diff) {
    case 0:
      return samePol ? '비견' : '겁재';
    case 1:
      return samePol ? '식신' : '상관';
    case 2:
      return samePol ? '편재' : '정재';
    case 3:
      return samePol ? '편관' : '정관';
    case 4:
    default:
      return samePol ? '편인' : '정인';
  }
}

export function convertLunarToSolar(
  lunarYear: number,
  lunarMonth: number,
  lunarDay: number,
  isLeapMonth: boolean
): { year: number; month: number; day: number } {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-chinese', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });

    const approxSolar = new Date(Date.UTC(lunarYear, lunarMonth - 1, lunarDay));
    for (let offset = -15; offset <= 80; offset++) {
      const candidate = new Date(approxSolar.getTime() + offset * 86400000);
      const parts = formatter.formatToParts(candidate) as Array<{ type: string; value: string }>;
      const relatedYear = Number(
        parts.find((p) => p.type === 'relatedYear' || p.type === 'year')?.value || 0
      );
      const monthPart = parts.find((p) => p.type === 'month')?.value || '';
      const dayPart = Number(parts.find((p) => p.type === 'day')?.value || 0);

      const isCandidateLeap = monthPart.includes('bis') || monthPart.endsWith('b');
      const monthNum = parseInt(monthPart, 10);

      if (
        relatedYear === lunarYear &&
        monthNum === lunarMonth &&
        dayPart === lunarDay &&
        (!isLeapMonth || isCandidateLeap)
      ) {
        return {
          year: candidate.getUTCFullYear(),
          month: candidate.getUTCMonth() + 1,
          day: candidate.getUTCDate(),
        };
      }
    }
  } catch {
    // Fallback below
  }

  const fallback = new Date(Date.UTC(lunarYear, lunarMonth - 1, lunarDay + 29));
  return {
    year: fallback.getUTCFullYear(),
    month: fallback.getUTCMonth() + 1,
    day: fallback.getUTCDate(),
  };
}

function buildPillar(
  key: 'year' | 'month' | 'day' | 'hour',
  labelKo: string,
  labelHanja: string,
  stemIdx: number,
  branchIdx: number,
  dayStemIdx: number,
  isUnknown = false
): PillarInfo {
  const stemTenGod: TenGodName =
    key === 'day' ? '일간' : getTenGod(dayStemIdx, stemIdx, 'stem');
  const branchTenGod: TenGodName = getTenGod(dayStemIdx, branchIdx, 'branch');

  return {
    key,
    labelKo,
    labelHanja,
    stemIdx,
    branchIdx,
    stemKo: CHEONGAN[stemIdx],
    stemHanja: CHEONGAN_HANJA[stemIdx],
    branchKo: JIJI[branchIdx],
    branchHanja: JIJI_HANJA[branchIdx],
    stemOhaeng: STEM_OHAENG[stemIdx],
    branchOhaeng: BRANCH_OHAENG[branchIdx],
    stemTenGod,
    stemTenGodHanja: TEN_GOD_HANJA[stemTenGod],
    branchTenGod,
    branchTenGodHanja: TEN_GOD_HANJA[branchTenGod],
    isUnknown,
  };
}

export function calculateSaju(input: SajuInput): SajuResult {
  let solarYear = input.year;
  let solarMonth = input.month;
  let solarDay = input.day;
  let wasConvertedFromLunar = false;

  if (input.calendarType === 'lunar') {
    const converted = convertLunarToSolar(
      input.year,
      input.month,
      input.day,
      input.isLeapMonth
    );
    solarYear = converted.year;
    solarMonth = converted.month;
    solarDay = converted.day;
    wasConvertedFromLunar = true;
  }

  // 1. Year Pillar (Ipchun Feb 4 rule)
  const isBeforeIpchun = solarMonth < 2 || (solarMonth === 2 && solarDay < 4);
  const calcYear = isBeforeIpchun ? solarYear - 1 : solarYear;
  const yearIdx = (((calcYear - 4) % 60) + 60) % 60;
  const yearStemIdx = yearIdx % 10;
  const yearBranchIdx = yearIdx % 12;

  // 2. Month Pillar
  const monthStartStems = [2, 4, 6, 8, 0];
  const startStem = monthStartStems[yearStemIdx % 5];
  const targetMonth = solarDay < 5 ? (solarMonth > 1 ? solarMonth - 1 : 12) : solarMonth;
  const monthBranchIdx = targetMonth % 12;
  const monthIdxFromFeb = (targetMonth - 2 + 12) % 12;
  const monthStemIdx = (startStem + monthIdxFromFeb) % 10;

  // 3. Day Pillar (2000-01-01 = 戊午 54)
  const targetUtc = Date.UTC(solarYear, solarMonth - 1, solarDay);
  const baseUtc = Date.UTC(2000, 0, 1);
  const deltaDays = Math.round((targetUtc - baseUtc) / 86400000);
  const dayCycleIdx = (((54 + deltaDays) % 60) + 60) % 60;
  const dayStemIdx = dayCycleIdx % 10;
  const dayBranchIdx = dayCycleIdx % 12;

  // 4. Hour Pillar
  const hourBranchIdx = Math.floor((input.hour + 1) / 2) % 12;
  const hourStartStems = [0, 2, 4, 6, 8];
  const hourStartStem = hourStartStems[dayStemIdx % 5];
  const hourStemIdx = (hourStartStem + hourBranchIdx) % 10;

  const yearPillar = buildPillar('year', '년주', '年柱', yearStemIdx, yearBranchIdx, dayStemIdx);
  const monthPillar = buildPillar('month', '월주', '月柱', monthStemIdx, monthBranchIdx, dayStemIdx);
  const dayPillar = buildPillar('day', '일주', '日柱', dayStemIdx, dayBranchIdx, dayStemIdx);
  const hourPillar = buildPillar(
    'hour',
    '시주',
    '時柱',
    hourStemIdx,
    hourBranchIdx,
    dayStemIdx,
    input.unknownTime
  );

  // 5. Ohaeng Distribution & TenGod Counts
  const counts: Record<OhaengKey, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  const activePillars = input.unknownTime
    ? [yearPillar, monthPillar, dayPillar]
    : [yearPillar, monthPillar, dayPillar, hourPillar];

  const tenGodCounts: Record<string, number> = {};
  activePillars.forEach((p) => {
    counts[p.stemOhaeng] += 1;
    counts[p.branchOhaeng] += 1;
    if (p.key !== 'day') {
      tenGodCounts[p.stemTenGod] = (tenGodCounts[p.stemTenGod] || 0) + 1;
    }
    tenGodCounts[p.branchTenGod] = (tenGodCounts[p.branchTenGod] || 0) + 1;
  });

  const totalChars = activePillars.length * 2;
  const ohaengStats: OhaengStat[] = OHAENG_ORDER.map((key) => {
    const count = counts[key];
    const percentage = Math.round((count / totalChars) * 100);
    const status = count === 0 ? '부족' : count >= 3 ? '발달' : '적정';
    return {
      key,
      labelKo: OHAENG_META[key].ko,
      labelHanja: OHAENG_META[key].hanja,
      count,
      percentage,
      status,
      elementTrait: OHAENG_META[key].trait,
      organFocus: OHAENG_META[key].organFocus,
    };
  });

  const sortedByCount = [...ohaengStats].sort((a, b) => b.count - a.count);
  const dominantOhaeng = sortedByCount[0].key;
  const lackingOhaeng = sortedByCount[sortedByCount.length - 1].key;
  const { balanceText, ohaengAdvice } = buildOhaengAnalysis(dominantOhaeng, lackingOhaeng, counts);

  // 6. Birth Context (Age & Life Stage)
  const currentYear = new Date().getFullYear();
  const age = Math.max(1, currentYear - solarYear + 1);
  const lifeStageLabel =
    age < 20 ? '초년기(근·根)' : age < 40 ? '청년기(묘·苗)' : age < 60 ? '중년기(화·花)' : '말년기(실·實)';

  // 7. Daeun (8 Cycles, 80 Years)
  const isYangYear = yearStemIdx % 2 === 0;
  const isForward =
    (isYangYear && input.gender === 'male') || (!isYangYear && input.gender === 'female');
  const step = isForward ? 1 : -1;
  const daeunStartAge = solarDay % 10 !== 0 ? solarDay % 10 : 10;

  const daeunCycles: DaeunCycle[] = Array.from({ length: 8 }, (_, idx) => {
    const i = idx + 1;
    const dStemIdx = (((monthStemIdx + step * i) % 10) + 10) % 10;
    const dBranchIdx = (((monthBranchIdx + step * i) % 12) + 12) % 12;
    const stemTenGod = getTenGod(dayStemIdx, dStemIdx, 'stem');
    const branchTenGod = getTenGod(dayStemIdx, dBranchIdx, 'branch');
    const startAge = daeunStartAge + idx * 10;
    const endAge = startAge + 9;

    const advice = `${startAge}세부터 ${endAge}세까지 이어지는 ${CHEONGAN[dStemIdx]}${JIJI[dBranchIdx]}(${CHEONGAN_HANJA[dStemIdx]}${JIJI_HANJA[dBranchIdx]}) 대운은 천간에 '${stemTenGod}', 지지에 '${branchTenGod}'의 기운을 품고 있습니다. ${TEN_GOD_ADVICE[stemTenGod]}`;

    return {
      index: i,
      startAge,
      endAge,
      stemIdx: dStemIdx,
      branchIdx: dBranchIdx,
      stemKo: CHEONGAN[dStemIdx],
      stemHanja: CHEONGAN_HANJA[dStemIdx],
      branchKo: JIJI[dBranchIdx],
      branchHanja: JIJI_HANJA[dBranchIdx],
      stemOhaeng: STEM_OHAENG[dStemIdx],
      branchOhaeng: BRANCH_OHAENG[dBranchIdx],
      stemTenGod,
      stemTenGodHanja: TEN_GOD_HANJA[stemTenGod],
      branchTenGod,
      branchTenGodHanja: TEN_GOD_HANJA[branchTenGod],
      advice,
    };
  });

  const currentDaeunIdxFound = daeunCycles.findIndex((c) => age >= c.startAge && age <= c.endAge);
  const currentDaeunIndex = currentDaeunIdxFound >= 0 ? currentDaeunIdxFound : 0;
  const currentDaeun = daeunCycles[currentDaeunIndex];

  const daewoonTrend = `${input.name.trim() || '의뢰인'}님은 ${
    isYangYear ? '양(陽)의 해' : '음(陰)의 해'
  }에 태어난 ${input.gender === 'male' ? '남성' : '여성'}으로, 대운이 계절의 흐름을 따라 ${
    isForward ? '앞으로 나아가는 순행(順行)' : '거슬러 깊어지는 역행(逆行)'
  }의 물길을 탑니다. ${daeunStartAge}세를 기점으로 10년마다 인생의 계절이 바뀌며, 현재(${age}세)는 제${
    currentDaeun.index
  }대운인 ${currentDaeun.stemKo}${currentDaeun.branchKo}(${currentDaeun.stemHanja}${
    currentDaeun.branchHanja
  }) 시기(${currentDaeun.startAge}~${currentDaeun.endAge}세)를 건너고 계십니다. 이 시기의 주된 기운인 '${
    currentDaeun.stemTenGod
  }'과 '${currentDaeun.branchTenGod}'의 바람을 이해하고 준비하신다면 삶의 큰 변곡점을 가장 지혜롭게 통과하실 수 있습니다.`;

  // 8. Geunmyohwasil (근묘화실)
  const geunmyohwasil: GeunmyoStage[] = [
    {
      periodKey: 'year',
      stageName: '초년기 · 근(根)',
      stageHanja: '根 · 0~19세',
      ageRange: '0~19세',
      pillarText: `${yearPillar.stemKo}${yearPillar.branchKo} (${yearPillar.stemHanja}${yearPillar.branchHanja})`,
      tenGodSummary: `${yearPillar.stemTenGod} · ${yearPillar.branchTenGod}`,
      interpretation: `조상과 부모의 음덕, 유년 시절의 정서적 뿌리[根]를 비추는 자리입니다. 년주에 놓인 '${yearPillar.stemTenGod}'과 '${yearPillar.branchTenGod}'의 기운을 살피면, 어린 시절부터 ${getStagePhrase(yearPillar.stemTenGod)} 기질을 일찍 드러내며 자신만의 세계관을 싹틔웠습니다. 가풍과 성장 환경 속에서 자연스레 익힌 감각이 평생 삶의 든든한 뿌리가 되어 줍니다.`,
    },
    {
      periodKey: 'month',
      stageName: '청년기 · 묘(苗)',
      stageHanja: '苗 · 20~39세',
      ageRange: '20~39세',
      pillarText: `${monthPillar.stemKo}${monthPillar.branchKo} (${monthPillar.stemHanja}${monthPillar.branchHanja})`,
      tenGodSummary: `${monthPillar.stemTenGod} · ${monthPillar.branchTenGod}`,
      interpretation: `세상에 첫발을 내딛고 직업과 포부를 키워가는 줄기[苗]의 자리입니다. 월주에 담긴 '${monthPillar.stemTenGod}'·'${monthPillar.branchTenGod}' 조합은 사회생활과 학업·직장 무대에서 ${getStagePhrase(monthPillar.stemTenGod)} 역량으로 빛을 발하게 합니다. 크고 작은 시행착오조차 자양분으로 삼아 자기만의 전문성과 사회적 자리를 굳건히 세우는 시기입니다.`,
    },
    {
      periodKey: 'day',
      stageName: '중년기 · 화(花)',
      stageHanja: '花 · 40~59세',
      ageRange: '40~59세',
      pillarText: `${dayPillar.stemKo}${dayPillar.branchKo} (${dayPillar.stemHanja}${dayPillar.branchHanja})`,
      tenGodSummary: `나 (Master) · ${dayPillar.branchTenGod}`,
      interpretation: `자아의 중심과 배우자, 인생의 꽃[花]을 만개하는 전성기입니다. 일지 배우자궁에 '${dayPillar.branchTenGod}'이 자리하여 중년에 접어들수록 ${getStagePhrase(dayPillar.branchTenGod)} 내공이 깊어집니다. 청년기에 닦아온 실력이 비로소 사회적 결실과 가정의 온기로 피어나며, 삶의 진정한 주인으로 우뚝 서는 황금기입니다.`,
    },
    {
      periodKey: 'hour',
      stageName: '말년기 · 실(實)',
      stageHanja: '實 · 60세 이후',
      ageRange: '60세 이후',
      pillarText: input.unknownTime
        ? '시주 미상 (時柱未詳)'
        : `${hourPillar.stemKo}${hourPillar.branchKo} (${hourPillar.stemHanja}${hourPillar.branchHanja})`,
      tenGodSummary: input.unknownTime
        ? '출생 시간 미입력'
        : `${hourPillar.stemTenGod} · ${hourPillar.branchTenGod}`,
      interpretation: input.unknownTime
        ? '태어난 시(時)를 알 수 없어 말년과 자녀운의 세밀한 글자는 비워두었으나, 일주의 단단한 기운이 말년까지 고요히 이어집니다. 중년에 심은 성실과 배려의 씨앗이 노년의 평온하고 존경받는 열매[實]로 돌아와 품격 있는 만년을 누리게 됩니다.'
        : `자녀운과 평생의 결실이 영그는 열매[實]의 자리입니다. 시주의 '${hourPillar.stemTenGod}'·'${hourPillar.branchTenGod}' 기운은 노년에 이르러 ${getStagePhrase(hourPillar.stemTenGod)} 지혜와 품격으로 이어집니다. 땀 흘려 일군 자산을 지키고 후학이나 사랑하는 이들에게 따뜻한 온기를 나누며 평안한 만년을 맞이합니다.`,
    },
  ];

  // 9. Rich Literary Deep Report
  const ilganProfile = ILGAN_PROFILES[dayStemIdx];
  const displayName = input.name.trim() || '의뢰인';
  const { wealthFortune, socialAnalysis, loveFortune, healthAnalysis } = buildThematicFortunes(
    dayStemIdx,
    activePillars,
    dominantOhaeng,
    lackingOhaeng,
    input.gender
  );

  const totalSummary = `${displayName}님은 한 폭의 조선 산수화 속 '${ilganProfile.symbolTitle}'(${ilganProfile.stemKo}·${ilganProfile.stemHanja})의 기운을 품고 세상에 나셨습니다. 원국 여덟 글자 안에서는 ${OHAENG_META[dominantOhaeng].ko}(${OHAENG_META[dominantOhaeng].hanja})의 기운이 가장 힘차게 살아 숨 쉬며 삶의 추진력을 불어넣고 있으며, 현재 ${age}세의 ${lifeStageLabel}를 지나면서 제${currentDaeun.index}대운 '${currentDaeun.stemKo}${currentDaeun.branchKo}'(${currentDaeun.stemTenGod}·${currentDaeun.branchTenGod})의 바람을 맞이하고 계십니다. 그동안 묵묵히 스스로를 다듬어 온 시간들이 결코 헛되지 않았음을 믿으셔도 좋습니다. 타고난 ${ilganProfile.keyword}의 빛깔을 잃지 않으면서 부족한 ${OHAENG_META[lackingOhaeng].ko}(${OHAENG_META[lackingOhaeng].hanja})의 숨결을 일상 속에서 부드럽게 채워가신다면, 다가올 세월은 한층 더 깊고 단단한 풍요로 응답할 것입니다.`;

  const personalityDeep = `${ilganProfile.coreNature} ${ilganProfile.strengths} 다만 ${ilganProfile.caution} 스스로를 다그치기보다, 내 안의 계절이 피고 지는 속도를 존중해 줄 때 ${displayName}님 본연의 매력이 가장 은은하고 오래가는 향기로 주변에 번져 나갑니다.`;

  const todayFortune = buildTodayFortune(dayStemIdx);

  return {
    input,
    birthContext: {
      age,
      lifeStageLabel,
      currentDaeunIndex,
    },
    resolvedSolar: {
      year: solarYear,
      month: solarMonth,
      day: solarDay,
      wasConvertedFromLunar,
    },
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    ohaengStats,
    tenGodCounts,
    dominantOhaeng,
    lackingOhaeng,
    balanceText,
    ohaengAdvice,
    daeunDirection: isForward ? '순행' : '역행',
    daeunDirectionHanja: isForward ? '順行' : '逆行',
    daeunStartAge,
    daewoonTrend,
    daeunCycles,
    geunmyohwasil,
    ilganProfile,
    totalSummary,
    personalityDeep,
    wealthFortune,
    socialAnalysis,
    loveFortune,
    healthAnalysis,
    todayFortune,
    isAiEnhanced: false,
  };
}

function getStagePhrase(tenGod: TenGodName): string {
  switch (tenGod) {
    case '비견':
    case '겁재':
      return '독립적이고 진취적인 자립심과 경쟁을 두려워하지 않는';
    case '식신':
    case '상관':
      return '풍부한 표현력과 독창적인 재능, 창의적인 감각이 돋보이는';
    case '편재':
    case '정재':
      return '현실적인 감각과 꼼꼼한 관리 능력, 실속 있는 성취를 일구는';
    case '편관':
    case '정관':
      return '책임감과 조직적 질서, 명예와 신뢰를 중시하는';
    case '편인':
    case '정인':
      return '깊은 학문적 탐구심과 직관, 귀인의 보살핌을 받는';
    default:
      return '자기만의 중심을 단단히 세워나가는';
  }
}

function buildOhaengAnalysis(
  dominant: OhaengKey,
  lacking: OhaengKey,
  counts: Record<OhaengKey, number>
): { balanceText: string; ohaengAdvice: string } {
  const domMeta = OHAENG_META[dominant];
  const lackMeta = OHAENG_META[lacking];

  const zeroElements = OHAENG_ORDER.filter((k) => counts[k] === 0).map(
    (k) => `${OHAENG_META[k].ko}(${OHAENG_META[k].hanja})`
  );

  const balanceText =
    zeroElements.length > 0
      ? `여덟 글자 중 ${domMeta.ko}(${domMeta.hanja}) 기운이 ${counts[dominant]}글자로 가장 왕성하게 자리해 에너지의 중심축을 이루고 있으며, ${zeroElements.join(', ')} 기운은 원국 표면에 직접 드러나지 않아 삶의 환경과 습관으로 채워갈 여지가 큽니다.`
      : `목·화·토·금·수 다섯 가지 오행이 원국 안에 두루 깃들어 있으며, 그중에서도 ${domMeta.ko}(${domMeta.hanja})의 기운이 ${counts[dominant]}글자로 돋보이고 ${lackMeta.ko}(${lackMeta.hanja})의 기운이 상대적으로 고요합니다.`;

  const supplementTips: Record<OhaengKey, string> = {
    wood: '푸른 숲길 산책과 목재·식물 소품, 이른 아침의 독서와 새로운 배움이 목(木)의 맑은 생기를 북돋아 줍니다.',
    fire: '따스한 햇살 아래 가벼운 유산소 운동, 밝은 웃음과 진솔한 대화, 은은한 분홍·주홍빛 포인트가 화(火)의 온기를 채워줍니다.',
    earth: '규칙적인 식사와 따뜻한 차 한 잔, 도자기·황토빛 차분한 생활 공간이 토(土)의 단단한 중심을 잡아줍니다.',
    metal: '명확한 일정 정리와 깊은 복식 호흡, 단정하고 깔끔한 흰색·은빛 소품이 금(金)의 결단력과 맑은 기운을 세워줍니다.',
    water: '충분한 수분 섭취와 잔잔한 묵상, 물가 산책과 깊은 사유, 유연한 경청이 수(水)의 지혜를 한층 깊게 길러줍니다.',
  };

  const ohaengAdvice = `${domMeta.ko}(${domMeta.hanja})의 넘치는 장점을 실천의 무기로 삼되, 상대적으로 약한 ${lackMeta.ko}(${lackMeta.hanja}) 기운을 일상에서 의식적으로 돌보아 주면 오행의 순환이 한결 부드러워집니다. ${supplementTips[lacking]}`;

  return { balanceText, ohaengAdvice };
}

function buildThematicFortunes(
  dayStemIdx: number,
  pillars: PillarInfo[],
  dominant: OhaengKey,
  lacking: OhaengKey,
  gender: Gender
): {
  wealthFortune: string;
  socialAnalysis: string;
  loveFortune: string;
  healthAnalysis: string;
} {
  const allTenGods = pillars.flatMap((p) =>
    p.key === 'day' ? [p.branchTenGod] : [p.stemTenGod, p.branchTenGod]
  );

  const hasWealth = allTenGods.some((t) => t === '편재' || t === '정재');
  const hasFood = allTenGods.some((t) => t === '식신' || t === '상관');
  const hasOfficer = allTenGods.some((t) => t === '정관' || t === '편관');
  const hasSeal = allTenGods.some((t) => t === '정인' || t === '편인');

  const wealthFortune = hasWealth
    ? `원국 안에 재성(정재·편재)의 기운이 분명히 자리하여 돈의 흐름과 가치를 읽어내는 감각이 뛰어납니다. 요행을 쫓는 단기 투자보다는 본인의 전문성과 신용을 바탕으로 차곡차곡 쌓아가는 자산이 큰 부로 자라며, ${
        hasFood
          ? '식상 생재(食傷生財)의 순환까지 받쳐주어 창의적인 아이디어를 곧장 수익으로 연결하는 재능이 탁월합니다.'
          : '수입과 지출의 원칙을 세우고 장기적인 안목으로 분산 관리할수록 중년 이후 묵직한 재물 복을 누립니다.'
      }`
    : `당장의 현금 흐름보다 '${OHAENG_META[dominant].ko}(${OHAENG_META[dominant].hanja})'의 기운과 개인의 실력이 우선 빛나는 명식입니다. 돈을 쫓으면 달아나고, 자신의 이름값과 전문성·신뢰를 쌓으면 재물이 저절로 따라오는 구조입니다. 믿음직한 동료와의 협업과 꾸준한 적립식 자산 운용이 가장 든든한 재테크 전략이 됩니다.`;

  const careerMap: Record<OhaengKey, string> = {
    wood: '교육, 출판, 기획, 건축·디자인, 친환경·바이오 산업 등 생명을 키우고 새로운 가치를 설계하는 영역',
    fire: '방송·미디어, 예술·공연, 마케팅, IT 서비스, 조명·문화 콘텐츠 등 사람을 매료시키고 빛을 발하는 영역',
    earth: '부동산·토목, 자산관리, 인사·행정, 중재·컨설팅, 요식·공간 기획 등 사람과 재화를 안정적으로 품는 영역',
    metal: '금융·법조, 정밀공학, 의료·치유, 감사·품질관리, 공예·보석 등 명확한 기준과 예리한 판단이 필요한 영역',
    water: '연구·학술, 철학·상담, 무역·물류, 소프트웨어·데이터, 여행·유통 등 지혜와 유연한 소통이 빛나는 영역',
  };

  const socialAnalysis = `가장 왕성한 ${OHAENG_META[dominant].ko}(${OHAENG_META[dominant].hanja})의 역량에 ${
    hasOfficer
      ? '관성의 책임감이 더해져 조직 안에서 핵심 리더나 공신력 있는 중책을 맡을수록 크게 신뢰받습니다.'
      : hasSeal
      ? '인성의 깊은 탐구력이 더해져 학문·자격·기획을 기반으로 한 전문직과 스승의 길에서 독보적인 빛을 발합니다.'
      : '자유로운 추진력과 표현력이 살아 있어 자기 주도적인 프로젝트나 창업, 크리에이티브 영역에서 두각을 나타냅니다.'
  } 특히 ${careerMap[dominant]}에서 천부적 기량이 발휘됩니다.`;

  const spouseBranch = pillars.find((p) => p.key === 'day')?.branchTenGod || '비견';
  const loveFortune = `${
    gender === 'male' ? '따뜻하고 사려 깊은' : '품격 있고 든든한'
  } 인연과 깊은 정을 나누는 기질입니다. 일지 배우자궁에 '${spouseBranch}'이 자리하여 연인·배우자와는 ${
    spouseBranch === '정재' || spouseBranch === '정관' || spouseBranch === '정인'
      ? '서로의 속도를 존중하며 일상 속 잔잔한 신뢰를 쌓아가는 안정적인 동반자 관계를 맺기 좋습니다.'
      : '함께 성장하고 지적인 대화를 나누며 서로에게 좋은 자극이 되어주는 생동감 있는 인연이 깊게 이어집니다.'
  } 일간 '${CHEONGAN[dayStemIdx]}(${CHEONGAN_HANJA[dayStemIdx]})' 고유의 자존심을 한 걸음 내려놓고 다정한 말 한마디를 먼저 건넬수록 사랑의 꽃이 오래 피어납니다.`;

  const healthAnalysis = `오행 체질상 ${OHAENG_META[dominant].ko}(${OHAENG_META[dominant].hanja})의 기운이 강하게 작동하고 ${OHAENG_META[lacking].ko}(${OHAENG_META[lacking].hanja})의 기운이 상대적으로 섬세한 편입니다. 평소에 ${OHAENG_META[lacking].organFocus} 영역의 컨디션을 세심하게 살피시고, 과로가 쌓일 때는 ${OHAENG_META[dominant].organFocus}에 무리가 가지 않도록 호흡과 수면의 리듬을 고르게 유지하는 것이 좋습니다. 계절이 바뀔 때마다 따뜻한 차와 가벼운 산책으로 몸의 순환을 돕는 습관이 큰 보약이 됩니다.`;

  return { wealthFortune, socialAnalysis, loveFortune, healthAnalysis };
}

function buildTodayFortune(dayStemIdx: number): TodayFortune {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();

  const todayUtc = Date.UTC(y, m - 1, d);
  const baseUtc = Date.UTC(2000, 0, 1);
  const deltaDays = Math.round((todayUtc - baseUtc) / 86400000);
  const cycleIdx = (((54 + deltaDays) % 60) + 60) % 60;
  const tStemIdx = cycleIdx % 10;
  const tBranchIdx = cycleIdx % 12;

  const tStemTenGod = getTenGod(dayStemIdx, tStemIdx, 'stem');
  const tBranchTenGod = getTenGod(dayStemIdx, tBranchIdx, 'branch');

  const scoreMap: Record<TenGodName, number> = {
    식신: 92,
    정재: 90,
    정관: 88,
    정인: 91,
    편재: 85,
    비견: 82,
    편인: 79,
    상관: 78,
    편관: 75,
    겁재: 74,
    일간: 84,
  };

  const summaryMap: Record<TenGodName, { title: string; text: string; tip: string }> = {
    비견: {
      title: '스스로의 중심이 단단히 서는 날',
      text: '오늘의 일진이 일간과 같은 기운을 이루어 주체성과 추진력이 살아납니다. 미루어두었던 개인 과제를 직접 매듭짓기에 좋고, 마음이 맞는 동료와 의기투합할 수 있습니다.',
      tip: '오전 중에 가장 중요한 일정 하나를 먼저 완수해 보세요.',
    },
    겁재: {
      title: '활발한 교류 속 신중함이 필요한 날',
      text: '주변의 움직임이 분주해지고 경쟁심이나 새로운 자극이 찾아오는 하루입니다. 뜻밖의 지출이나 감정적 대응만 줄인다면 역동적인 에너지를 성취로 바꿀 수 있습니다.',
      tip: '큰 금액의 결제나 약속은 하루만 여유를 두고 결정하세요.',
    },
    식신: {
      title: '마음이 넉넉하고 영감이 샘솟는 날',
      text: '표현력과 창의성이 자연스럽게 흐르며 맛있는 음식이나 기분 좋은 대화를 나누기 좋은 날입니다. 성실히 해온 일에서 소소한 칭찬과 보람이 돌아옵니다.',
      tip: '가까운 지인에게 따뜻한 차 한 잔이나 안부를 건네보세요.',
    },
    상관: {
      title: '재치와 참신한 발상이 빛나는 날',
      text: '남들이 미처 생각하지 못한 기발한 해법이 떠오르는 날입니다. 다만 예리한 표현이 상대에게 서운함을 남길 수 있으니 말끝을 부드럽게 다듬어 전하시길 바랍니다.',
      tip: '아이디어가 떠오르면 바로 메모장에 기록해 두세요.',
    },
    편재: {
      title: '기회와 재물의 흐름이 넓어지는 날',
      text: '활동 범위가 넓어지고 뜻밖의 정보나 유익한 제안을 접하기 좋은 하루입니다. 빠른 판단력이 도움이 되나 과욕은 피하고 실리를 꼼꼼히 챙기세요.',
      tip: '오후 시간대 가벼운 외출이나 새로운 모임이 행운을 부릅니다.',
    },
    정재: {
      title: '차분한 성실함이 결실을 맺는 날',
      text: '계약, 정산, 정리정돈 등 현실적이고 실속 있는 일들이 막힘없이 풀리는 길한 하루입니다. 안정된 리듬을 유지할수록 금전과 신뢰가 차곡차곡 쌓입니다.',
      tip: '책상 주변과 지갑, 일정을 깔끔히 정돈하며 하루를 마무리하세요.',
    },
    편관: {
      title: '책임감과 집중력으로 난관을 넘는 날',
      text: '다소 묵직한 과제나 신경 써야 할 일정이 주어질 수 있으나, 정공법으로 차분히 대처하면 오히려 존재감이 크게 빛납니다. 무리한 야근보다는 호흡을 고르세요.',
      tip: '어깨와 목의 긴장을 풀어주는 가벼운 스트레칭을 권합니다.',
    },
    정관: {
      title: '반듯한 명예와 신뢰가 따르는 날',
      text: '윗사람이나 동료로부터 인정을 받고 약속이 순조롭게 성사되는 기운입니다. 원칙과 예의를 지키는 태도가 오늘 하루를 가장 품격 있게 지켜줍니다.',
      tip: '단정한 옷차림과 시간 엄수가 뜻밖의 귀인을 불러옵니다.',
    },
    편인: {
      title: '깊은 사색과 통찰이 찾아오는 날',
      text: '복잡한 문제의 이면을 꿰뚫어 보는 직관력이 예리해지는 하루입니다. 북적이는 자리보다는 조용히 책을 읽거나 계획을 다듬는 시간이 큰 힘을 줍니다.',
      tip: '잠시 스마트폰을 내려놓고 15분간 고요한 사색을 즐겨보세요.',
    },
    정인: {
      title: '귀인의 온기와 배움의 복이 깃드는 날',
      text: '마음이 평온하고 주변의 따뜻한 도움이나 유익한 문서를 접하기 좋은 날입니다. 고민하던 일에 자연스러운 해답이 보이고 정서적 안정을 되찾게 됩니다.',
      tip: '평소 감사했던 분께 짧은 안부 인사를 전하면 복이 돌아옵니다.',
    },
    일간: {
      title: '맑은 기운으로 나를 돌아보는 날',
      text: '오늘 하루는 내면의 목소리에 귀 기울이며 평정심을 지키기에 좋습니다.',
      tip: '규칙적인 호흡과 함께 차분한 하루를 보내세요.',
    },
  };

  const info = summaryMap[tStemTenGod];
  const dateLabel = `${y}년 ${m}월 ${d}일`;
  const todayPillarText = `${CHEONGAN[tStemIdx]}${JIJI[tBranchIdx]}일 (${CHEONGAN_HANJA[tStemIdx]}${JIJI_HANJA[tBranchIdx]}日)`;

  return {
    dateLabel,
    todayPillarText,
    todayStemTenGod: tStemTenGod,
    todayBranchTenGod: tBranchTenGod,
    harmonyScore: scoreMap[tStemTenGod],
    summaryTitle: info.title,
    summaryText: info.text,
    actionTip: info.tip,
  };
}

/**
 * Attempts server-side Gemini deep Saju report generation and merges with rule-based fallback.
 */
export async function fetchAndMergeAiReport(baseResult: SajuResult): Promise<SajuResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const pillarsSummary = [
      `년주 ${baseResult.pillars.year.stemKo}${baseResult.pillars.year.branchKo}(${baseResult.pillars.year.stemHanja}${baseResult.pillars.year.branchHanja})`,
      `월주 ${baseResult.pillars.month.stemKo}${baseResult.pillars.month.branchKo}(${baseResult.pillars.month.stemHanja}${baseResult.pillars.month.branchHanja})`,
      `일주 ${baseResult.pillars.day.stemKo}${baseResult.pillars.day.branchKo}(${baseResult.pillars.day.stemHanja}${baseResult.pillars.day.branchHanja})`,
      baseResult.pillars.hour.isUnknown
        ? '시주 미상'
        : `시주 ${baseResult.pillars.hour.stemKo}${baseResult.pillars.hour.branchKo}(${baseResult.pillars.hour.stemHanja}${baseResult.pillars.hour.branchHanja})`,
    ].join(', ');

    const ohaengSummary = baseResult.ohaengStats
      .map((s) => `${s.labelKo}(${s.labelHanja}) ${s.count}자 ${s.percentage}%`)
      .join(', ');

    const tenGodsSummary = Object.entries(baseResult.tenGodCounts)
      .map(([k, v]) => `${k} ${v}개`)
      .join(', ');

    const curDaeun = baseResult.daeunCycles[baseResult.birthContext.currentDaeunIndex];
    const currentDaeun = curDaeun
      ? `${curDaeun.startAge}~${curDaeun.endAge}세 ${curDaeun.stemKo}${curDaeun.branchKo}(${curDaeun.stemTenGod}/${curDaeun.branchTenGod})`
      : '';

    const response = await fetch('/api/saju-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        name: baseResult.input.name,
        gender: baseResult.input.gender,
        age: baseResult.birthContext.age,
        pillarsSummary,
        ilganSymbol: `${baseResult.ilganProfile.stemKo}(${baseResult.ilganProfile.stemHanja}) - ${baseResult.ilganProfile.symbolTitle}`,
        ohaengSummary,
        tenGodsSummary,
        currentDaeun,
        todayIljin: `${baseResult.todayFortune.dateLabel} ${baseResult.todayFortune.todayPillarText}`,
      }),
    });

    clearTimeout(timer);
    if (!response.ok) return baseResult;

    const data = (await response.json()) as { fallback?: boolean; report?: AiMergedReport };
    if (data.fallback || !data.report) return baseResult;

    const r = data.report;
    return {
      ...baseResult,
      isAiEnhanced: true,
      totalSummary: r.total_summary || baseResult.totalSummary,
      personalityDeep: r.personality_deep || baseResult.personalityDeep,
      wealthFortune: r.wealth_strategy || baseResult.wealthFortune,
      socialAnalysis: r.social_analysis || baseResult.socialAnalysis,
      loveFortune: r.love_romance || baseResult.loveFortune,
      healthAnalysis: r.health_analysis || baseResult.healthAnalysis,
      balanceText: r.balance_text || baseResult.balanceText,
      ohaengAdvice: r.ohaeng_advice || baseResult.ohaengAdvice,
      daewoonTrend: r.daewoon_trend || baseResult.daewoonTrend,
      todayFortune: {
        ...baseResult.todayFortune,
        summaryTitle: r.today_luck_title || baseResult.todayFortune.summaryTitle,
        summaryText: r.today_luck_detail || baseResult.todayFortune.summaryText,
      },
      geunmyohwasil: baseResult.geunmyohwasil.map((stage) => ({
        ...stage,
        interpretation: r.gmhs?.[stage.periodKey] || stage.interpretation,
      })),
    };
  } catch {
    clearTimeout(timer);
    return baseResult;
  }
}
