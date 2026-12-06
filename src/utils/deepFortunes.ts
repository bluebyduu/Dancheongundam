import type {
  DeepFortuneReport,
  FortuneCategoryKey,
  MyeongriStructureSummary,
  OhaengKey,
  PillarInfo,
  SaeunYearInfo,
  SajuResult,
  TenGodName,
} from '@/src/types/saju';
import {
  BRANCH_OHAENG,
  CHEONGAN,
  CHEONGAN_HANJA,
  JIJI,
  JIJI_HANJA,
  OHAENG_META,
  OHAENG_ORDER,
  STEM_OHAENG,
  getTenGod,
} from '@/src/utils/sajuEngine';

export interface FortuneCategoryMeta {
  key: FortuneCategoryKey;
  numberLabel: string;
  title: string;
  shortTitle: string;
  hanjaTitle: string;
  description: string;
}

export const FORTUNE_CATEGORIES: FortuneCategoryMeta[] = [
  {
    key: 'lifetime',
    numberLabel: '01',
    title: '평생 총운 & 원국 구조',
    shortTitle: '평생 총운',
    hanjaTitle: '平生總運 · 元局',
    description: '타고난 기질, 신강·신약, 용신·희신·기신과 10대~60대 이후 흐름',
  },
  {
    key: 'wealth',
    numberLabel: '02',
    title: '금전운 상세 풀이',
    shortTitle: '금전운',
    hanjaTitle: '財物運 · 蓄財',
    description: '돈 버는 방식, 축적력, 손재 위험, 맞는 수입 형태와 축재 전략',
  },
  {
    key: 'career',
    numberLabel: '03',
    title: '직업·성공운 상세 풀이',
    shortTitle: '직업·성공운',
    hanjaTitle: '職業運 · 成就',
    description: '타고난 적성, 조직형·독립형 성향, 이직·창업 타이밍과 커리어 도약기',
  },
  {
    key: 'love',
    numberLabel: '04',
    title: '연애운 상세 풀이',
    shortTitle: '연애운',
    hanjaTitle: '戀愛運 · 緣分',
    description: '사랑의 시작 방식, 끌리는 유형, 반복 패턴과 잘 맞는 성향',
  },
  {
    key: 'marriage',
    numberLabel: '05',
    title: '결혼·배우자운 상세 풀이',
    shortTitle: '결혼·배우자운',
    hanjaTitle: '婚姻運 · 配偶',
    description: '결혼 적령기와 성사 시기, 배우자 성향, 결혼 후 변화와 갈등 포인트',
  },
  {
    key: 'health',
    numberLabel: '06',
    title: '건강·체질운 상세 풀이',
    shortTitle: '건강·체질운',
    hanjaTitle: '健康運 · 養生',
    description: '타고난 체질 경향, 스트레스 반응, 취약 시기와 일상 관리 습관',
  },
  {
    key: 'relationships',
    numberLabel: '07',
    title: '인간관계·가족 & 대운·세운 흐름',
    shortTitle: '인간관계 & 대운·세운',
    hanjaTitle: '人緣 · 大運歲運',
    description: '부모·가족 인연, 귀인운, 10년 대운 키워드와 주요 연도별 세운 전환점',
  },
];

function isSupportingElement(me: OhaengKey, target: OhaengKey): boolean {
  if (me === target) return true; // 비겁 (동일 오행)
  const meIdx = OHAENG_ORDER.indexOf(me);
  const targetIdx = OHAENG_ORDER.indexOf(target);
  return (targetIdx + 1) % 5 === meIdx; // 인성 (타겟이 나를 생함)
}

function getGeneratedBy(el: OhaengKey): OhaengKey {
  const idx = OHAENG_ORDER.indexOf(el);
  return OHAENG_ORDER[(idx + 4) % 5]; // 나를 생해주는 오행 (인성)
}

function getGenerates(el: OhaengKey): OhaengKey {
  const idx = OHAENG_ORDER.indexOf(el);
  return OHAENG_ORDER[(idx + 1) % 5]; // 내가 생하는 오행 (식상)
}

function getControlledByMe(el: OhaengKey): OhaengKey {
  const idx = OHAENG_ORDER.indexOf(el);
  return OHAENG_ORDER[(idx + 2) % 5]; // 내가 극하는 오행 (재성)
}

function getControllerOfMe(el: OhaengKey): OhaengKey {
  const idx = OHAENG_ORDER.indexOf(el);
  return OHAENG_ORDER[(idx + 3) % 5]; // 나를 극하는 오행 (관성)
}

function formatOhaeng(el: OhaengKey): string {
  const meta = OHAENG_META[el];
  return `${meta.ko}(${meta.hanja})`;
}

const BRANCH_CHUNG_PAIRS: Array<[number, number, string]> = [
  [0, 6, '자오충(子午沖)'],
  [1, 7, '축미충(丑未沖)'],
  [2, 8, '인신충(寅申沖)'],
  [3, 9, '묘유충(卯酉沖)'],
  [4, 10, '진술충(辰戌沖)'],
  [5, 11, '사해충(巳亥沖)'],
];

const BRANCH_HAP_PAIRS: Array<[number, number, string]> = [
  [0, 1, '자축합(子丑合)'],
  [2, 11, '인해합(寅亥合)'],
  [3, 10, '묘술합(卯戌合)'],
  [4, 9, '진유합(辰酉合)'],
  [5, 8, '사신합(巳申合)'],
  [6, 7, '오미합(午未合)'],
];

const STEM_HAP_PAIRS: Array<[number, number, string]> = [
  [0, 5, '갑기합(甲己合)'],
  [1, 6, '을경합(乙庚合)'],
  [2, 7, '병신합(丙辛合)'],
  [3, 8, '정임합(丁壬合)'],
  [4, 9, '무계합(戊癸合)'],
];

function buildSaeunKeyword(stemTenGod: TenGodName, branchTenGod: TenGodName): string {
  const godList = [stemTenGod, branchTenGod];
  if (godList.some((g) => g === '정재' || g === '편재')) return '재물 유동 · 현실 결실';
  if (godList.some((g) => g === '정관' || g === '편관')) return '직위 변화 · 책임 확대';
  if (godList.some((g) => g === '식신' || g === '상관')) return '표현 확장 · 새로운 도전';
  if (godList.some((g) => g === '정인' || g === '편인')) return '학업·문서 · 내실 다지기';
  return '주체성 강화 · 관계 재정비';
}

export function analyzeMyeongriStructure(result: SajuResult): MyeongriStructureSummary {
  const dayStemIdx = result.pillars.day.stemIdx;
  const meOhaeng = STEM_OHAENG[dayStemIdx];
  const monthBranchIdx = result.pillars.month.branchIdx;
  const dayBranchIdx = result.pillars.day.branchIdx;

  const deukryeong = isSupportingElement(meOhaeng, BRANCH_OHAENG[monthBranchIdx]);
  const deukji = isSupportingElement(meOhaeng, BRANCH_OHAENG[dayBranchIdx]);

  const activePillars: PillarInfo[] = [
    result.pillars.year,
    result.pillars.month,
    result.pillars.day,
    ...(result.pillars.hour.isUnknown ? [] : [result.pillars.hour]),
  ];

  // Count ten-god groups across visible stems/branches (excluding day stem itself)
  const tenGodGroups = {
    bigeop: 0,
    siksang: 0,
    jaeseong: 0,
    gwanseong: 0,
    inseong: 0,
  };

  const addTenGod = (tg: TenGodName) => {
    if (tg === '비견' || tg === '겁재') tenGodGroups.bigeop += 1;
    else if (tg === '식신' || tg === '상관') tenGodGroups.siksang += 1;
    else if (tg === '편재' || tg === '정재') tenGodGroups.jaeseong += 1;
    else if (tg === '편관' || tg === '정관') tenGodGroups.gwanseong += 1;
    else if (tg === '편인' || tg === '정인') tenGodGroups.inseong += 1;
  };

  activePillars.forEach((p) => {
    if (p.key !== 'day') addTenGod(p.stemTenGod);
    addTenGod(p.branchTenGod);
  });

  const deukseCount = tenGodGroups.bigeop + tenGodGroups.inseong;
  const totalPositions = activePillars.length * 2 - 1;

  // Weighted strength score (0 ~ 100)
  let score = 26;
  if (deukryeong) score += 28;
  if (deukji) score += 16;
  score += Math.round((deukseCount / Math.max(1, totalPositions)) * 30);
  score = Math.min(95, Math.max(12, score));

  let strengthLabel: MyeongriStructureSummary['strengthLabel'] = '중화';
  if (score >= 76) strengthLabel = '극신강';
  else if (score >= 58) strengthLabel = '신강';
  else if (score >= 43) strengthLabel = '중화';
  else if (score >= 28) strengthLabel = '신약';
  else strengthLabel = '극신약';

  // Yongsin / Heesin / Gisin selection combining strength + seasonal climate
  const isStrong = score >= 55;
  const isColdSeason = [11, 0, 1].includes(monthBranchIdx); // 해·자·축 겨울
  const isHotSeason = [5, 6, 7].includes(monthBranchIdx); // 사·오·미 여름

  let yongsin: OhaengKey;
  let heesin: OhaengKey;
  let gisin: OhaengKey;
  let yongsinReason: string;

  if (isStrong) {
    // Strong Day Master needs draining (식상), wealth (재성), or control (관성)
    const candDrain = getGenerates(meOhaeng);
    const candWealth = getControlledByMe(meOhaeng);
    const candCtrl = getControllerOfMe(meOhaeng);

    if (isColdSeason && (candDrain === 'fire' || candWealth === 'fire' || candCtrl === 'fire')) {
      yongsin = 'fire';
    } else if (isHotSeason && (candDrain === 'water' || candWealth === 'water' || candCtrl === 'water')) {
      yongsin = 'water';
    } else {
      yongsin = tenGodGroups.siksang >= tenGodGroups.gwanseong ? candWealth : candDrain;
    }

    heesin = yongsin === candDrain ? candWealth : candDrain;
    gisin = meOhaeng;
    yongsinReason = `일간 ${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja})을 돕는 기운이 ${
      deukryeong ? '월지까지 얻어 ' : ''
    }단단하게 모인 ${strengthLabel} 구조이므로, 고인 힘을 바깥으로 펼치고 결실로 바꾸는 ${formatOhaeng(
      yongsin
    )} 기운을 용신으로 삼아 흐름을 트는 것이 유리합니다.`;
  } else {
    // Weak or balanced-leaning Day Master needs support (인성, 비겁)
    const candResource = getGeneratedBy(meOhaeng);
    const candPeer = meOhaeng;

    if (isColdSeason && (candResource === 'fire' || candPeer === 'fire')) {
      yongsin = 'fire';
      heesin = candResource === 'fire' ? candPeer : candResource;
    } else if (isHotSeason && (candResource === 'water' || candPeer === 'water')) {
      yongsin = 'water';
      heesin = candResource === 'water' ? candPeer : candResource;
    } else {
      yongsin = candResource;
      heesin = candPeer;
    }
    gisin = getControllerOfMe(meOhaeng);
    yongsinReason = `원국 안에서 일간 ${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja})이 바깥 일과 역할을 감당하느라 힘을 분산하기 쉬운 ${strengthLabel} 구조이므로, 내면의 뿌리와 회복력을 채워주는 ${formatOhaeng(
      yongsin
    )} 기운을 용신으로 두고 ${formatOhaeng(heesin)} 기운으로 중심을 보강해야 안정적으로 성취가 쌓입니다.`;
  }

  // Detect Hap & Chung across active pillars
  const relations: string[] = [];
  let hasChung = false;
  let hasHap = false;

  for (let i = 0; i < activePillars.length; i++) {
    for (let j = i + 1; j < activePillars.length; j++) {
      const a = activePillars[i];
      const b = activePillars[j];

      for (const [b1, b2, label] of BRANCH_CHUNG_PAIRS) {
        if ((a.branchIdx === b1 && b.branchIdx === b2) || (a.branchIdx === b2 && b.branchIdx === b1)) {
          hasChung = true;
          relations.push(`${a.labelKo}·${b.labelKo} ${label}`);
        }
      }
      for (const [b1, b2, label] of BRANCH_HAP_PAIRS) {
        if ((a.branchIdx === b1 && b.branchIdx === b2) || (a.branchIdx === b2 && b.branchIdx === b1)) {
          hasHap = true;
          relations.push(`${a.labelKo}·${b.labelKo} ${label}`);
        }
      }
      for (const [s1, s2, label] of STEM_HAP_PAIRS) {
        if ((a.stemIdx === s1 && b.stemIdx === s2) || (a.stemIdx === s2 && b.stemIdx === s1)) {
          hasHap = true;
          relations.push(`${a.labelKo}·${b.labelKo} ${label}`);
        }
      }
    }
  }

  const groupEntries = Object.entries(tenGodGroups) as Array<
    [MyeongriStructureSummary['dominantGroup'], number]
  >;
  groupEntries.sort((a, b) => b[1] - a[1]);
  const dominantGroup = groupEntries[0][0];
  const weakGroup = groupEntries[groupEntries.length - 1][0];

  // Upcoming 6 Saeun years starting from current calendar year
  const baseYear = new Date().getFullYear();
  const upcomingSaeun: SaeunYearInfo[] = Array.from({ length: 6 }, (_, offset) => {
    const yr = baseYear + offset;
    const stemIdx = (((yr - 4) % 10) + 10) % 10;
    const branchIdx = (((yr - 4) % 12) + 12) % 12;
    const stemTenGod = getTenGod(dayStemIdx, stemIdx, 'stem');
    const branchTenGod = getTenGod(dayStemIdx, branchIdx, 'branch');
    const keyword = buildSaeunKeyword(stemTenGod, branchTenGod);
    const stemEl = STEM_OHAENG[stemIdx];
    const branchEl = BRANCH_OHAENG[branchIdx];

    const favorsYongsin = stemEl === yongsin || branchEl === yongsin || stemEl === heesin || branchEl === heesin;
    const touchesGisin = stemEl === gisin || branchEl === gisin;

    const summary = favorsYongsin
      ? `${yr}년 ${CHEONGAN[stemIdx]}${JIJI[branchIdx]}년(${CHEONGAN_HANJA[stemIdx]}${JIJI_HANJA[branchIdx]})은 천간 '${stemTenGod}'과 지지 '${branchTenGod}'가 용·희신 흐름을 깨워주는 해입니다. 미뤄둔 계획을 실행에 옮기거나 실질적인 제안·기회를 잡기에 유리한 변곡점이 됩니다.`
      : touchesGisin
      ? `${yr}년 ${CHEONGAN[stemIdx]}${JIJI[branchIdx]}년(${CHEONGAN_HANJA[stemIdx]}${JIJI_HANJA[branchIdx]})은 '${stemTenGod}'·'${branchTenGod}'의 기운이 강하게 들어와 속도를 조절하며 기존 기반을 점검해야 하는 해입니다. 무리한 확장보다 계약 조건 확인과 컨디션 관리가 우선입니다.`
      : `${yr}년 ${CHEONGAN[stemIdx]}${JIJI[branchIdx]}년(${CHEONGAN_HANJA[stemIdx]}${JIJI_HANJA[branchIdx]})은 '${stemTenGod}'과 '${branchTenGod}'의 기운이 교차하며 일상과 관계의 우선순위를 재정비하는 해입니다. 급격한 변화보다 실력을 다지고 흐름을 살피는 전략이 잘 맞습니다.`;

    return {
      year: yr,
      stemKo: CHEONGAN[stemIdx],
      stemHanja: CHEONGAN_HANJA[stemIdx],
      branchKo: JIJI[branchIdx],
      branchHanja: JIJI_HANJA[branchIdx],
      stemTenGod,
      branchTenGod,
      keyword,
      summary,
    };
  });

  return {
    strengthLabel,
    strengthScore: score,
    deukryeong,
    deukji,
    deukseCount,
    yongsin,
    heesin,
    gisin,
    yongsinReason,
    relations,
    hasChung,
    hasHap,
    tenGodGroups,
    dominantGroup,
    weakGroup,
    upcomingSaeun,
  };
}

const GROUP_LABEL_MAP: Record<MyeongriStructureSummary['dominantGroup'], string> = {
  bigeop: '비겁(比劫 · 자존과 동료)',
  siksang: '식상(食傷 · 표현과 실행)',
  jaeseong: '재성(財星 · 현실과 결과)',
  gwanseong: '관성(官星 · 규칙과 책임)',
  inseong: '인성(印星 · 배움과 수용)',
};

export function buildDeepFortuneReport(
  result: SajuResult,
  category: FortuneCategoryKey
): DeepFortuneReport {
  const s = analyzeMyeongriStructure(result);
  const name = result.input.name.trim() || '의뢰인';
  const ilgan = `${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja})`;
  const monthBranch = `${result.pillars.month.branchKo}(${result.pillars.month.branchHanja})`;
  const dayBranch = `${result.pillars.day.branchKo}(${result.pillars.day.branchHanja})`;
  const domEl = formatOhaeng(result.dominantOhaeng);
  const lackEl = formatOhaeng(result.lackingOhaeng);
  const yongEl = formatOhaeng(s.yongsin);
  const heeEl = formatOhaeng(s.heesin);
  const giEl = formatOhaeng(s.gisin);
  const curDaeun = result.daeunCycles[result.birthContext.currentDaeunIndex];
  const isStrong = s.strengthScore >= 55;
  const age = result.birthContext.age;

  const basisTags = [
    `일간 ${ilgan} · ${result.ilganProfile.symbolTitle}`,
    `월지 ${monthBranch} · ${s.strengthLabel} (${s.strengthScore}점)`,
    `용신 ${yongEl} · 희신 ${heeEl}`,
    `우세 십성: ${GROUP_LABEL_MAP[s.dominantGroup].split(' · ')[0]}`,
    curDaeun ? `현재 대운: ${curDaeun.stemKo}${curDaeun.branchKo}(${curDaeun.startAge}~${curDaeun.endAge}세)` : '',
  ].filter(Boolean);

  const relationText =
    s.relations.length > 0
      ? `원국 내부에는 ${s.relations.join(', ')}의 결속과 부딪힘이 자리하고 있습니다.`
      : `원국 내 지장간과 지지 사이가 크게 충돌하지 않고 각 자리의 역할이 비교적 독립적으로 서 있는 편입니다.`;

  switch (category) {
    case 'lifetime':
      return {
        category: 'lifetime',
        title: '평생 총운 & 원국 구조',
        hanjaTitle: '平生總運 · 元局構造',
        summaryLead: `${name}님의 명식은 ${ilgan} 일간을 중심축으로 월지 ${monthBranch}의 계절 기운을 받아 세워진 '${s.strengthLabel}' 구조이며, 삶의 균형을 세워주는 용신은 ${yongEl}입니다.`,
        basisTags,
        termGuides: [
          {
            term: '신강(身强) · 신약(身弱)',
            myeongriDef: '태어난 날의 글자인 일간(나)을 돕는 기운과 내가 에너지를 써야 하는 기운 사이의 힘의 비율을 뜻합니다.',
            plainMeaning: '쉽게 말해 내가 타고난 체력과 고집·주도권의 밀도가 얼마나 단단한지를 가리킵니다. 신강하다고 무조건 좋고 신약하다고 나쁜 것이 아니라, 기운을 어떻게 써야 편한지를 정하는 기준입니다.',
            lifeManifestation: `${name}님은 '${s.strengthLabel}' 쪽으로 기울어 있어, ${
              isStrong
                ? '스스로 판을 짜고 밀어붙일 때 에너지가 살아나지만 주변 의견을 듣지 않고 혼자 떠안다 과부하가 걸리는 패턴을 경계해야 합니다.'
                : '섬세하게 상황을 읽고 주변 자원과 협력할 때 큰 힘을 발휘하지만, 부담이 한꺼번에 몰리면 결정이 늦어지거나 눈치를 보느라 기회를 놓치기 쉽습니다.'
            }`,
          },
          {
            term: '용신(用神) · 희신(喜神) · 기신(忌神)',
            myeongriDef: '원국의 치우침을 바로잡아 주는 핵심 열쇠 기운을 용신, 이를 돕는 기운을 희신, 반대로 균형을 흔드는 기운을 기신이라 부릅니다.',
            plainMeaning: '사계절에 비유하면 겨울에 필요한 따뜻한 난로나 여름에 필요한 시원한 소나기처럼, 내 삶이 가장 매끄럽게 굴러가도록 맞춰주는 환경과 선택의 방향입니다.',
            lifeManifestation: `${name}님에게는 ${yongEl}(용신)과 ${heeEl}(희신)이 들어오는 환경·직업·사람을 곁에 둘수록 일이 풀리고, ${giEl}(기신) 성향의 무리한 태도를 고집할수록 갈등이나 피로가 누적됩니다.`,
          },
          {
            term: '합(合)과 충(沖)',
            myeongriDef: '사주 여덟 글자 사이에서 서로 끌어당겨 묶이는 관계를 합, 정면으로 부딪혀 움직임을 만드는 관계를 충이라 합니다.',
            plainMeaning: '합은 타협과 연결·기다림을 의미하고, 충은 이동·변화·새로고침을 뜻합니다. 충이 나쁘기만 한 것이 아니라 고여 있던 판을 깨고 도약하는 계기가 되기도 합니다.',
            lifeManifestation: `${relationText} ${
              s.hasChung
                ? '특히 삶의 변곡점마다 거주지 이동이나 직무 전환처럼 환경이 바뀌는 사건을 통해 오히려 숨통이 트이는 경향이 나타납니다.'
                : '관계나 환경이 한 번 잡히면 오래 유지하려는 성향이 강해, 때로는 스스로 작은 변화를 기획해 활력을 넣는 것이 좋습니다.'
            }`,
          },
        ],
        structureSection: {
          title: '1. 타고난 기질과 원국(元局)의 뼈대',
          paragraphs: [
            `${name}님의 중심 글자인 일간 ${ilgan}은 '${result.ilganProfile.symbolTitle}'의 기질을 품고 있습니다. ${result.ilganProfile.coreNature} 여기에 태어난 달의 땅 기운인 월지 ${monthBranch}가 ${
              s.deukryeong ? '일간의 편에서 계절의 힘을 실어주어(득령)' : '일간에게 바깥 세상과 부딪혀 실력을 증명하도록 요구하여(실령)'
            } 전체 원국의 체력은 ${s.strengthScore}점 수준의 '${s.strengthLabel}'으로 판별됩니다.`,
            `오행 분포를 보면 ${domEl} 기운이 가장 왕성하게 작동하고 ${lackEl} 기운이 상대적으로 비어 있으며, 십성 가운데서는 '${GROUP_LABEL_MAP[s.dominantGroup]}' 영역이 두드러집니다. ${s.yongsinReason} ${relationText}`,
          ],
        },
        detailedSubsections: [
          {
            title: '초년 · 10~20대 (근·묘의 뿌리 형성기)',
            subtitle: `년주 ${result.pillars.year.stemKo}${result.pillars.year.branchKo} · 월주 ${result.pillars.month.stemKo}${result.pillars.month.branchKo} 기반`,
            body: `유년기와 학창 시절을 비추는 년·월주에 '${result.pillars.year.stemTenGod}'과 '${result.pillars.month.stemTenGod}'이 자리해, 일찍부터 자기만의 기준과 감각을 다듬는 흐름이 나타납니다. ${
              s.tenGodGroups.inseong >= 2
                ? '배움과 문서 기운인 인성이 받쳐주어 생각을 깊게 정리하고 전공·자격의 토대를 쌓기 좋았으나, 실행으로 옮기기까지 고민이 길어질 수 있었습니다.'
                : '책상 앞의 이론보다 직접 부딪히며 배우는 경험 속에서 성장 속도가 훨씬 빠르게 붙는 체질이었습니다.'
            } 이 시기의 경험은 이후 사회생활의 판단 기준으로 고스란히 이어집니다.`,
          },
          {
            title: '30~40대 (일주 중심의 본격 확장기)',
            subtitle: `일지 ${dayBranch} · 용신 ${yongEl} 활용 시기`,
            body: `나 자신과 배우자·현실 기반을 뜻하는 일주와 중년 운이 맞물리는 시기입니다. ${
              isStrong
                ? '에너지를 밖으로 뻗어 성과를 만들어야 직성이 풀리는 신강 구조이므로, 30대 중반 이후에는 책임이 따르더라도 내가 주도권을 쥐는 역할이나 전문 영역을 맡아야 성취감이 크게 올라옵니다.'
                : '혼자 모든 일을 끌어안기보다 용신인 ' + yongEl + '의 성질을 띤 파트너·시스템·자격 조건을 곁에 두고 역할을 분담할 때 30~40대의 안정성과 수익이 동시에 자리 잡습니다.'
            }`,
          },
          {
            title: '50대 · 60대 이후 (결실과 품격의 성숙기)',
            subtitle: `시주 및 후반 대운의 흐름 (${result.daeunDirection})`,
            body: `인생 후반부로 갈수록 ${result.daeunDirection}(${result.daeunDirectionHanja}) 대운의 물결을 따라 그동안 심어 온 실력이 명예와 평온으로 수렴합니다. ${
              result.pillars.hour.isUnknown
                ? '출생 시간은 미상이나 일주의 중심축이 분명하므로, 중년에 다진 신뢰와 생활 습관이 노년의 든든한 울타리가 됩니다.'
                : `말년을 비추는 시주에 '${result.pillars.hour.stemTenGod}'·'${result.pillars.hour.branchTenGod}'이 놓여 있어 나이가 들수록 전문성과 사람 인연이 깊어지는 결실을 맺습니다.`
            }`,
          },
          {
            title: '현재 대운이 건네는 핵심 과제',
            subtitle: curDaeun
              ? `제${curDaeun.index}대운 ${curDaeun.stemKo}${curDaeun.branchKo} (${curDaeun.startAge}~${curDaeun.endAge}세)`
              : '대운 전환점',
            body: curDaeun
              ? `현재 ${age}세를 지나는 ${name}님은 제${curDaeun.index}대운 '${curDaeun.stemKo}${curDaeun.branchKo}'(${curDaeun.stemTenGod}·${curDaeun.branchTenGod}) 시기를 지나고 있습니다. ${curDaeun.advice} 특히 이 대운에서는 ${giEl}처럼 과도한 욕심이나 조급함으로 흐름을 흔들기보다, ${yongEl}·${heeEl}에 해당하는 차분한 정리와 실행력을 우선순위에 둘 때 다음 10년 대운의 발판이 견고해집니다.`
              : result.daewoonTrend,
          },
        ],
        cautionPatterns: {
          title: '2. 주의해야 할 현실 패턴',
          items: [
            {
              heading: `${domEl} 과다로 인한 한쪽 쏠림 경향`,
              detail: `원국에서 가장 힘센 ${domEl} 기운이 스트레스를 받으면 같은 방향의 습관만 반복하기 쉽습니다. ${
                isStrong
                  ? '내가 옳다는 확신이 강해져 타인의 속도를 기다려주지 못하거나, 한 번에 크게 승부를 보려다 피로가 몰리는 패턴을 조심해야 합니다.'
                  : '생각이 깊어질수록 망설임이 길어져, 정작 행동해야 할 시기를 남에게 내어주거나 뒤늦게 자책하는 습관을 경계해야 합니다.'
              }`,
            },
            {
              heading: `${giEl}(기신) 구간에서의 무리한 선택`,
              detail: `기운이 불균형해지는 시기에는 조급한 이직·충동적 계약·감정적 단절이 일어나기 쉽습니다. 결정이 급하게 느껴질수록 최소 사흘의 숙고 기간을 두고 믿을 수 있는 제3자의 시선을 거치는 안전장치가 필요합니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 삶을 열어주는 핵심 실행 전략',
          items: [
            {
              heading: `용신 ${yongEl} · 희신 ${heeEl} 생활 루틴 심기`,
              detail: `부족한 ${lackEl}과 용신 ${yongEl}의 성향을 일상 공간·취미·업무 방식에 의식적으로 배치하세요. 작은 루틴을 꾸준히 이어가는 힘이 원국의 빈틈을 메워주는 가장 현실적인 개운법입니다.`,
            },
            {
              heading: '결정의 속도와 분배 기준 세우기',
              detail: `중요한 선택 앞에서는 '내가 즐거운가'보다 '3년 뒤에도 내가 감당할 수 있는 구조인가'를 먼저 점검하세요. ${
                isStrong ? '권한을 나누고 경청할수록' : '작은 성취를 문서와 기록으로 남길수록'
              } 평생 운의 곡선이 부드럽게 상승합니다.`,
            },
          ],
        },
      };

    case 'wealth':
      return {
        category: 'wealth',
        title: '금전운 상세 풀이',
        hanjaTitle: '財物運 · 蓄財戰略',
        summaryLead: `${name}님의 재물 구조는 원국 내 재성(${s.tenGodGroups.jaeseong}개)과 식상(${s.tenGodGroups.siksang}개), 그리고 이를 담아내는 일간의 체력('${s.strengthLabel}')이 맞물려 결정됩니다.`,
        basisTags,
        termGuides: [
          {
            term: '재성(財星 · 정재/편재)',
            myeongriDef: '일간(나)이 다스리고 통제하여 결과물로 만들어내는 기운을 말하며, 안정적 소득인 정재와 유동적·확장적 자금인 편재로 나뉩니다.',
            plainMeaning: '쉽게 말해 내가 실제로 손에 쥐는 돈의 크기, 자산 관리 감각, 현실 계산 능력을 뜻합니다.',
            lifeManifestation: `원국에 재성이 ${s.tenGodGroups.jaeseong}개 놓인 ${name}님은 ${
              s.tenGodGroups.jaeseong >= 2
                ? '돈의 흐름과 시장 감각을 본능적으로 포착하는 눈이 열려 있지만, 들어오는 만큼 지출·투자 구멍도 커지지 않게 관리 구조를 세워야 합니다.'
                : '눈앞의 요행이나 급전보다 자기 전문성과 꾸준한 흐름을 통해 재물이 천천히 그러나 단단하게 모이는 편입니다.'
            }`,
          },
          {
            term: '식상생재(食傷生財)',
            myeongriDef: '나의 재능과 표현·실행력인 식상(食傷)이 흘러가 재성(재물)을 길러내는 상생 구조를 말합니다.',
            plainMeaning: '타고난 아이디어, 말솜씨, 기술, 성실한 작업물이 자연스럽게 돈과 고객으로 이어지는 가장 건강한 수익 파이프라인입니다.',
            lifeManifestation: `원국에 식상이 ${s.tenGodGroups.siksang}개 자리하고 있어, ${
              s.tenGodGroups.siksang >= 2
                ? '무언가를 직접 기획·제작·설명할 때 수익이 가장 크게 붙으며, 단순 관리보다 부가가치를 만드는 일이 돈이 됩니다.'
                : '재능을 밖으로 꺼내 상품화하는 속도가 다소 신중하므로, 작은 결과물이라도 가격표를 붙여 세상과 교환하는 연습이 부의 문을 엽니다.'
            }`,
          },
          {
            term: '비겁(比劫)과 군겁쟁재(群劫爭財)',
            myeongriDef: '나와 같은 오행인 비겁(동료·경쟁자·형제)이 지나치게 강해져 한정된 재물을 놓고 다투는 형국을 뜻합니다.',
            plainMeaning: '주변 사람과의 비교심리, 동업·보증·지인 부탁 때문에 모은 돈이 밖으로 새어나가는 현상을 가리킵니다.',
            lifeManifestation: `${
              s.tenGodGroups.bigeop >= 2
                ? '지인 모임에서의 과한 체면 지출이나 주변의 투자 권유를 거절하지 못해 자금이 흩어지는 일을 특히 경계해야 합니다.'
                : '동료나 인맥으로 돈이 새는 편은 적으나, 스스로 안전장치를 과신해 한 번에 몰아넣는 투자 방식만 피하면 자산이 잘 지켜집니다.'
            }`,
          },
        ],
        structureSection: {
          title: '1. 돈이 들어오고 머무는 원국 구조',
          paragraphs: [
            `명리학에서 재물운을 볼 때는 원국에 돈(재성)이 몇 글자 있는가보다, 그 돈을 감당할 수 있는 내 몸(일간)의 힘과 돈을 불러오는 식상·지켜주는 관성의 균형을 먼저 살핍니다. ${name}님은 ${ilgan} 일간이 '${s.strengthLabel}'의 힘을 지니고 있으며, 재성 ${s.tenGodGroups.jaeseong}개·식상 ${s.tenGodGroups.siksang}개·비겁 ${s.tenGodGroups.bigeop}개가 얽혀 있습니다.`,
            `${
              isStrong && s.tenGodGroups.jaeseong >= 1
                ? '체력이 뒷받침된 상태에서 재성을 만났으므로 능동적으로 자산을 불려 나갈 추진력이 좋습니다. 다만 비겁이 함께 움직일 때는 공동 명의나 불분명한 동업보다 단독 명의로 자금을 통제하는 것이 수익을 지키는 핵심입니다.'
                : isStrong
                ? '일간 체력은 충분하나 원국에 직접적인 재성 기운이 도드라지지 않아, 본업의 전문성이나 용신 ' +
                  yongEl +
                  ' 영역에서 묵묵히 쌓은 실력이 대운·세운에서 재성을 만날 때 한꺼번에 큰 자산으로 환산되는 구조입니다.'
                : '원국의 할 일과 재물 욕구가 크지만 일간 체력이 다소 섬세한 편이므로, 무리한 레버리지나 단기 고수익을 좇으면 오히려 피로와 손실이 동반될 수 있습니다. 현금 흐름의 안전판을 확보한 뒤 단계적으로 확장할 때 진정한 부가 쌓입니다.'
            }`,
          ],
        },
        detailedSubsections: [
          {
            title: '돈 버는 방식 · 수입 창출 메커니즘',
            subtitle: '식상과 재성의 조화 방식',
            body: `${
              s.tenGodGroups.siksang >= s.tenGodGroups.gwanseong
                ? '고정 급여에만 안주하기보다 자신의 노하우, 콘텐츠, 기술, 영업력처럼 내 손을 거쳐 가치가 커지는 수단에서 추가 수익이 잘 붙습니다. 본업 외에 사이드 프로젝트나 전문 컨설팅·자격 기반 수익을 병행할수록 금전운의 천장이 높아집니다.'
                : '조직의 시스템, 자격 면허, 안정된 계약 구조 안에서 신용을 쌓아 몸값을 올리는 방식이 가장 효율적입니다. 잦은 판 뒤집기보다 한 우물을 깊게 파서 단가와 직급을 올리는 정공법이 장기적으로 훨씬 큰 돈을 줍니다.'
            }`,
          },
          {
            title: '축적력과 소비·지출 성향',
            subtitle: '수입이 자산으로 남는 비율',
            body: `${
              s.tenGodGroups.jaeseong >= 2 && !isStrong
                ? '돈을 벌 줄도 알고 통 크게 쓸 줄도 알지만, 감정적 보상 소비나 주변 사람을 챙기느라 고정 지출이 늘어나는 경향이 있습니다. 월급이나 매출이 들어오는 날 자동이체로 먼저 묶어두는 강제 저축 구조가 필수입니다.'
                : `전반적으로 쓸 곳과 아낄 곳을 구별하려는 합리적 감각이 살아 있습니다. 다만 ${domEl} 기운이 강해지면 스트레스 해소용 지출이나 검증되지 않은 정보에 마음이 흔들릴 수 있으므로, 지출 전 24시간 보류 규칙을 두면 축적력이 두 배로 올라갑니다.`
            }`,
          },
          {
            title: '어울리는 재테크 및 자산 형태',
            subtitle: `용신 ${yongEl} · 희신 ${heeEl} 기반 포트폴리오`,
            body: `현금성 자산만 쥐고 있거나 반대로 변동성 큰 테마 자산에 전부를 싣는 극단보다, ${
              s.tenGodGroups.inseong >= 2 || isStrong === false
                ? '문서·장기 적립·배당·실거주 기반 부동산처럼 눈에 보이고 시간이 편이 되어주는 안정형 자산 비중을 70% 이상 두는 편이 마음도 편하고 수익률도 높습니다.'
                : '기초 안전 자산을 50~60% 확보한 뒤, 자신이 직접 공부하고 이해한 성장 산업·실물 프로젝트에 선별 투자하는 전략이 잘 맞습니다.'
            } 단, ${giEl} 기운이 강해지는 해에는 현금 비중을 늘려 방어력을 높여야 합니다.`,
          },
          {
            title: '손재(損財) 위험과 주의할 금융 상황',
            subtitle: '돈이 빠져나가는 전형적 경로',
            body: `사주상 가장 조심해야 할 손재 유형은 '인간관계에 얽힌 금전 거래'와 '조급함에서 비롯된 계약'입니다. 가까운 지인의 사업 제안, 보증, 검증 전 공동 투자는 비겁의 충돌을 불러 의리도 잃고 돈도 잃기 쉽습니다. 또한 ${
              s.hasChung ? '원국 내 충(沖) 기운이 있어' : '대운·세운에서 충이 들어오는 해에는'
            } 예상치 못한 수리비·계약 변경·세금 이슈가 생길 수 있으니 비상 예비 자금을 항상 따로 두세요.`,
          },
        ],
        cautionPatterns: {
          title: '2. 주의해야 할 재물 패턴',
          items: [
            {
              heading: '남의 속도에 휩쓸리는 조급한 추격 투자',
              detail: `주변에서 누군가 단기간에 돈을 벌었다는 소식을 들으면 내 기준을 잃고 뒤늦게 뛰어들 위험이 있습니다. 내 사주의 돈은 남과 비교할 때가 아니라 내 리듬과 용신 ${yongEl}의 흐름을 탈 때 가장 크게 불어납니다.`,
            },
            {
              heading: '계약서·세무·정산 확인 소홀',
              detail: `인간적인 믿음만으로 구두 약속을 하거나 세부 조건을 넘기면 뒤늦게 정산 갈등이 생기기 쉽습니다. 가족·친구 사이라 하더라도 금전과 관련된 일은 반드시 문서와 숫자로 명확히 남겨야 복을 지킵니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 현실 축재를 위한 핵심 실행 전략',
          items: [
            {
              heading: '수입 통장 · 생활 통장 · 증식 통장 3분할 고정',
              detail: `돈이 한 통장에 섞여 있으면 감각적 지출이 늘어나고 축적 체감이 떨어집니다. 수입의 최소 30% 이상을 손대지 않는 증식 계좌로 먼저 분리해 두세요.`,
            },
            {
              heading: '전문성 단가 높이기 + 세운 방어 타이밍 구분',
              detail: `재테크 수익률을 1~2% 올리는 것보다 본업과 전문 기술의 시간당 단가를 높이는 것이 훨씬 확실한 부의 사다리입니다. 향후 ${s.upcomingSaeun
                .slice(0, 3)
                .map((u) => `${u.year}년(${u.stemTenGod})`)
                .join(', ')} 흐름을 참고해 확장할 해와 지킬 해를 분명히 나누세요.`,
            },
          ],
        },
      };

    case 'career':
      return {
        category: 'career',
        title: '직업·성공운 상세 풀이',
        hanjaTitle: '職業運 · 成就進路',
        summaryLead: `${name}님의 커리어 엔진은 월지 ${monthBranch}의 사회궁과 십성 가운데 '${GROUP_LABEL_MAP[s.dominantGroup]}' 기운이 주도하며, 조직과 독립 중 어느 무대에서 빛나는지 분명한 결을 보여줍니다.`,
        basisTags,
        termGuides: [
          {
            term: '관성(官星 · 정관/편관)',
            myeongriDef: '나를 단련하고 규칙·직책·사회적 평판을 부여하는 기운으로, 안정적 조직·명예인 정관과 돌파·카리스마·위기관리인 편관으로 나뉩니다.',
            plainMeaning: '회사에서의 직급, 시험·승진운, 사회가 나에게 맡기는 책임감과 조직 적응력을 뜻합니다.',
            lifeManifestation: `원국에 관성이 ${s.tenGodGroups.gwanseong}개 자리하고 있어, ${
              s.tenGodGroups.gwanseong >= 2
                ? '책임이 명확한 조직·전문직·공공·관리 영역에서 신뢰를 얻으며 빠르게 중책을 맡는 성향이 뚜렷합니다.'
                : '틀에 박힌 수직적 위계보다 내 재량과 전문성이 인정받는 수평적·자율적 환경에서 일할 때 훨씬 높은 성과를 냅니다.'
            }`,
          },
          {
            term: '인성(印星 · 정인/편인)',
            myeongriDef: '나를 생해주고 지혜·문서·자격·후원자를 제공하는 기운으로, 정통 학문인 정인과 특수 기술·직관·기획력인 편인으로 나뉩니다.',
            plainMeaning: '자격증, 학위, 문서 계약, 기획 연구 능력, 윗사람의 인정을 끌어당기는 힘입니다.',
            lifeManifestation: `인성이 ${s.tenGodGroups.inseong}개 배치되어 있어, ${
              s.tenGodGroups.inseong >= 2
                ? '자료를 정리하고 본질을 꿰뚫는 기획·연구·교육·컨설팅 역량이 뛰어나 전문 자격이나 브랜드 문서를 쥐었을 때 커리어가 크게 열립니다.'
                : '이론을 오래 붙잡기보다 실전 현장에서 직접 부딪히며 체득한 노하우를 무기로 삼을 때 경쟁력이 빠르게 올라갑니다.'
            }`,
          },
          {
            term: '월지(月支) · 사회궁',
            myeongriDef: '태어난 달의 지지 글자로, 사주에서 내가 사회에 나가 활동하는 무대와 시대적 환경을 가장 직접적으로 나타냅니다.',
            plainMeaning: '내가 어떤 분위기의 일터에서 일할 때 물 만난 고기처럼 편안하고 인정받는지를 보여주는 자리입니다.',
            lifeManifestation: `${name}님의 월지 ${monthBranch}(${result.pillars.month.branchTenGod})는 '${result.pillars.month.branchTenGod}'의 성격을 띠므로, 일터에서도 이 십성의 강점을 살리는 직무가 곧 천직에 가깝습니다.`,
          },
        ],
        structureSection: {
          title: '1. 타고난 직업적 적성과 성공 메커니즘',
          paragraphs: [
            `성공운은 단순히 유명해지는 운이 아니라, 내가 가진 에너지(${domEl}·${result.ilganProfile.keyword})가 사회가 필요로 하는 역할과 정확히 맞물리는 지점에서 터져 나옵니다. ${name}님은 ${ilgan} 일간의 추진력과 월지 ${monthBranch}의 '${result.pillars.month.branchTenGod}' 기운을 품고 있어, ${
              s.tenGodGroups.gwanseong >= s.tenGodGroups.siksang
                ? '명분과 신뢰, 체계가 서 있는 분야에서 실력을 검증받으며 단계적으로 올라가는 성장 곡선을 그립니다.'
                : '기존 관성을 깨고 새로운 방식이나 콘텐츠, 기술적 해법을 제시할 때 독보적인 존재감을 드러내는 개척형 인재입니다.'
            }`,
            `특히 용신인 ${yongEl}과 희신 ${heeEl}에 해당하는 업종(예: ${
              s.yongsin === 'wood'
                ? '교육·기획·출판·콘텐츠·바이오·디자인·성장 산업'
                : s.yongsin === 'fire'
                ? '마케팅·방송·IT 플랫폼·예술·홍보·에너지·대인 서비스'
                : s.yongsin === 'earth'
                ? '부동산·건축·컨설팅·중개·유통 관리·인사·자산 기반 산업'
                : s.yongsin === 'metal'
                ? '금융·법무·엔지니어링·정밀 기술·의료·감사·시스템 구축'
                : '연구·무역·물류·데이터·심리·유통·글로벌 네트워크 산업'
            })과 맞닿을수록 적은 노력으로도 평가와 보상이 크게 따라옵니다.`,
          ],
        },
        detailedSubsections: [
          {
            title: '조직형 vs 프리랜서 vs 창업형 판별',
            subtitle: '비겁·식상·관성 비율 기반 근무 형태',
            body: `${
              s.tenGodGroups.gwanseong >= 2 && isStrong
                ? '[조직 내 핵심 리더 / 훗날 독립형] 초반에는 탄탄한 조직이나 큰 무대에서 시스템과 인맥을 흡수하며 관리자·팀장으로 성장하고, 충분한 레퍼런스가 쌓인 30대 후반~40대 이후 자기 이름의 사업이나 독립 조직을 이끄는 2단계 커리어가 가장 이상적입니다.'
                : s.tenGodGroups.siksang >= 2 || s.tenGodGroups.bigeop >= 2
                ? '[전문 프리랜서 / 스페셜리스트·창업형] 남의 지시만 따르는 반복 업무에서는 빠르게 지치고, 내 아이디어와 솜씨를 직접 세상에 내놓을 때 눈빛이 살아납니다. 조직에 있더라도 독립적 재량이 큰 직무(기획·영업·개발·디자인·TF)를 맡거나 1인 전문 브랜드로 독립할수록 수익과 만족도가 높습니다.'
                : '[전문직 / 안정적 시스템 협력형] 혼자 모든 리스크를 떠안는 맨땅 창업보다, 검증된 플랫폼·기관·전문 법인 안에서 내 몫의 전문 영역을 깊게 담당하는 구조가 가장 오래가고 큰 성과를 냅니다.'
            }`,
          },
          {
            title: '이직 및 독립의 현실적 타이밍',
            subtitle: '변화운과 준비 기준',
            body: `이직이나 독립은 단순히 현재 직장이 싫어졌을 때가 아니라, 다음 해의 세운과 대운에서 관성·식상·용신 ${yongEl} 기운이 열릴 때 움직여야 몸값이 올라갑니다. ${
              s.hasChung
                ? '원국에 충(沖)이 있어 환경 변화 자체가 빠른 편이므로, 2~3년 주기로 역할이 고착된다 싶으면 내부 직무 전환이나 더 큰 무대로의 이동을 전략적으로 검토하는 편이 좋습니다.'
                : '한 번 자리를 잡으면 쉽게 움직이지 않는 편이라, 오히려 정체기에도 안주하다 도약 타이밍을 놓칠 수 있습니다. 최소 1년 전부터 포트폴리오와 이직 시장을 탐색해 두세요.'
            }`,
          },
          {
            title: '커리어 도약기 · 승진과 확장의 순간',
            subtitle: '향후 대운·세운 기반 도약 시점',
            body: `향후 6년의 세운을 살피면 ${s.upcomingSaeun
              .filter((u) => u.stemTenGod === '정관' || u.stemTenGod === '편관' || u.stemTenGod === '식신' || u.stemTenGod === '상관')
              .slice(0, 3)
              .map((u) => `${u.year}년(${u.stemKo}${u.branchKo} · ${u.stemTenGod})`)
              .join(', ') || `${s.upcomingSaeun[1].year}년~${s.upcomingSaeun[3].year}년`} 무렵에 직무 권한 확대, 새로운 프로젝트 수주, 대외 평가 상승 같은 커리어 도약의 문이 크게 열립니다. 이 시기 직전에 미리 자격·실적·네트워크를 정비해 두면 순풍에 돛을 달듯 도약할 수 있습니다.`,
          },
          {
            title: '직장 내 평판과 상사·동료 관계',
            subtitle: '성과를 인정받는 처세 방식',
            body: `당신은 묵묵히 일한 것만큼 겉으로 드러내고 보고하는 과정이 동반될 때 평가 손실을 막을 수 있습니다. ${
              isStrong
                ? '능력이 뛰어나 혼자 처리하려는 경향이 강하지만, 중간 공유와 공을 나누는 태도를 보이면 윗사람의 전폭적인 신임을 얻어 훨씬 큰 판을 맡게 됩니다.'
                : '책임감이 강해 남의 일까지 떠안기 쉬우므로, 업무 범위와 기한을 초기에 문서로 명확히 조율하는 태도가 오히려 프로다운 신뢰를 높여줍니다.'
            }`,
          },
        ],
        cautionPatterns: {
          title: '2. 커리어에서 경계해야 할 함정',
          items: [
            {
              heading: '감정적 퇴사 및 검증 없는 방향 전환',
              detail: `관계 스트레스나 번아웃이 왔을 때 대안 없이 판을 엎으면, 다음 자리에서 같은 문제를 다시 만나기 쉽습니다. 떠날 때도 반드시 '무엇을 피하는가'가 아니라 '무엇을 얻으러 가는가'를 문장으로 정리한 뒤 움직이세요.`,
            },
            {
              heading: '완벽주의로 인한 실행 지연',
              detail: `100점이 될 때까지 공개를 미루는 사이, 70점으로 먼저 시작한 경쟁자가 시장을 선점할 수 있습니다. 작은 완성본을 빠르게 내놓고 피드백을 반영하는 리듬이 커리어 속도를 결정합니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 직업·성공운을 끌어올리는 실행 전략',
          items: [
            {
              heading: '나만의 대표 키워드 2가지로 이력서·포트폴리오 압축',
              detail: `남들이 다 할 수 있는 성실함 대신, '${result.ilganProfile.keyword}' 강점과 전문 도메인을 결합한 나만의 뾰족한 직무 정체성을 한 줄로 정의하고 모든 성과를 그 축에 누적하세요.`,
            },
            {
              heading: `용신 ${yongEl}에 맞는 환경·멘토·자격 확보`,
              detail: `슬럼프가 올 때는 의지력만 탓하지 말고, 용신 ${yongEl}의 성향을 지닌 업무 도구나 스터디, 조언자와의 대화로 외부 자극을 수혈하면 돌파구가 빠르게 열립니다.`,
            },
          ],
        },
      };

    case 'love':
      return {
        category: 'love',
        title: '연애운 상세 풀이',
        hanjaTitle: '戀愛運 · 情緣脈絡',
        summaryLead: `${name}님의 연애 감정은 일지 ${dayBranch}(배우자·친밀감의 자리)와 감정 표현을 맡는 식상·매력 기운의 조화 속에서 독특한 설렘과 관계 패턴을 만듭니다.`,
        basisTags,
        termGuides: [
          {
            term: '일지(日支 · 배우자궁)',
            myeongriDef: '태어난 날의 아래 글자로, 나의 내밀한 본심과 가장 가까운 연인·배우자와의 정서적 호흡을 담는 방입니다.',
            plainMeaning: '겉으로 보이는 첫인상과 달리, 실제로 연애를 시작하고 가까워졌을 때 내가 상대에게 기대고 요구하는 진짜 모습입니다.',
            lifeManifestation: `${name}님의 일지 ${dayBranch}에는 '${result.pillars.day.branchTenGod}' 기운이 놓여 있어, 연애가 깊어질수록 이 십성이 원하는 정서적 안정이나 설렘이 채워져야 관계가 오래 이어집니다.`,
          },
          {
            term: '식상(食傷)과 도화(桃花) 감성',
            myeongriDef: '내 마음을 말·눈빛·배려로 표현하는 식상과 사람의 시선을 끄는 매력을 뜻하는 기운입니다.',
            plainMeaning: '내가 상대를 얼마나 자연스럽게 표현하고 다가가며, 어떤 분위기에서 이성적 매력이 피어나는지를 보여줍니다.',
            lifeManifestation: `원국 내 식상이 ${s.tenGodGroups.siksang}개 작동하므로, ${
              s.tenGodGroups.siksang >= 2
                ? '표현력이 풍부하고 상대의 감정을 섬세하게 읽어내는 센스가 있어 호감을 얻는 데 큰 무리가 없지만, 기대치가 높아지면 실망도 빠르게 느낄 수 있습니다.'
                : '마음은 깊고 진중하지만 초반에 쑥스러움이나 신중함 때문에 호감을 겉으로 표현하는 타이밍을 놓치기 쉬워, 작은 다정함을 말로 꺼내는 연습이 큰 무기 됩니다.'
            }`,
          },
          {
            term: '합(合)의 끌림과 충(沖)의 긴장',
            myeongriDef: '글자끼리 서로 끌어당기는 합은 친밀한 끌림과 동화를, 맞부딪히는 충은 짜릿한 자극과 갈등의 교차를 뜻합니다.',
            plainMeaning: '어떤 사람에게 첫눈에 끌리고, 연애 중 어떤 상황에서 마음이 뜨겁게 타오르거나 식는지를 설명해 줍니다.',
            lifeManifestation: `${
              s.hasHap
                ? '원국에 합 기운이 있어 한 번 마음이 열리면 상대의 생활 리듬에 깊이 스며들며 오래 진득한 연애를 이어가는 힘이 강합니다.'
                : '상대에게 무조건 맞춰주기보다 서로의 영역과 자존감이 존중되는 건강한 거리감이 유지될 때 사랑이 더욱 단단해집니다.'
            }`,
          },
        ],
        structureSection: {
          title: '1. 사랑이 시작되는 방식과 내면의 연애 코드',
          paragraphs: [
            `${name}님은 ${ilgan} 일간의 결에 일지 ${dayBranch}('${result.pillars.day.branchTenGod}')의 감수성이 더해져, 가벼운 만남보다 대화의 결이 맞고 서로의 세계를 존중할 수 있는 사람에게 깊이 마음을 줍니다.`,
            `${
              isStrong
                ? '자아가 단단한 편이라 상대의 외적인 조건만큼이나 나와 가치관과 에너지가 대등하게 부딪힐 수 있는 당당한 매력에 끌립니다. 내가 먼저 확신이 들면 과감하게 직진하고, 상대가 모호하게 굴면 빠르게 정을 정리하는 결단력도 보입니다.'
                : '겉으로는 무던해 보여도 속으로는 상대의 말투와 작은 변화에 매우 민감하게 반응합니다. 나를 따뜻하게 감싸주면서도 우유부단할 때 중심을 잡아주는 듬직한 사람에게 깊은 안도감과 사랑을 느낍니다.'
            }`,
          ],
        },
        detailedSubsections: [
          {
            title: '사랑이 시작되는 계기와 호감 신호',
            subtitle: '설렘이 인연으로 발전하는 경로',
            body: `단순한 외적 호감보다 '일상 속 자연스러운 대화', '취미나 일에 몰두하는 모습', '위기나 고민을 나누며 생긴 신뢰'를 통해 마음이 열리는 경우가 많습니다. 특히 일하는 모습이나 자신의 분야를 진지하게 대하는 태도를 볼 때 호감이 급격히 커지며, 반대로 무례하거나 약속을 가볍게 여기는 태도에는 한순간에 마음이 식습니다.`,
          },
          {
            title: '끌리는 상대 유형과 잘 맞는 성향',
            subtitle: `용신 ${yongEl} · 희신 ${heeEl} 보완 궁합`,
            body: `내 사주의 부족한 ${lackEl}과 용신 ${yongEl}의 분위기를 품은 상대와 만날 때 연애가 가장 편안하고 오래갑니다. 구체적으로는 ${
              s.yongsin === 'wood'
                ? '성장 지향적이고 대화가 잘 통하며 맑고 부드러운 추진력을 지닌 사람'
                : s.yongsin === 'fire'
                ? '표정이 밝고 감정 표현이 솔직하며 내 안의 긴장을 따뜻하게 녹여주는 사람'
                : s.yongsin === 'earth'
                ? '말과 행동에 무게감이 있고 약속을 꾸준히 지키며 곁을 묵묵히 지켜주는 사람'
                : s.yongsin === 'metal'
                ? '공사 구분이 분명하고 깔끔한 태도와 신뢰감 있는 결단력을 갖춘 사람'
                : '깊은 사유와 유연한 공감 능력을 지니고 내 감정을 조용히 받아주는 지적인 사람'
            }과 만날 때 서로의 모난 부분이 둥글게 다듬어집니다.`,
          },
          {
            title: '연애에서 반복되기 쉬운 패턴',
            subtitle: '익숙한 갈등의 순환 고리',
            body: `${
              s.tenGodGroups.gwanseong === 0 || s.tenGodGroups.jaeseong === 0
                ? '이상형 기준과 현실의 조건 사이에서 한동안 스스로 마음을 닫거나, 반대로 너무 비슷한 결핍을 가진 사람에게 연민으로 끌려가 에너지를 소모하는 패턴이 반복될 수 있습니다.'
                : '초반에는 상대의 장점을 크게 보며 헌신하다가, 시간이 지날수록 서운한 점을 쌓아두고 속으로만 삭이다 한꺼번에 터뜨리거나 거리를 두는 패턴을 주의해야 합니다.'
            } 문제가 생겼을 때 상대가 알아서 눈치채길 기다리기보다, 감정이 상한 지점을 담백하게 언어로 전달하는 순간 연애의 질이 완전히 달라집니다.`,
          },
          {
            title: '피해야 할 상대 성향과 관계 경계선',
            subtitle: '에너지를 소모시키는 인연',
            body: `감정 기복이 극심해 늘 상대의 비위를 맞춰야 하는 사람, 말만 화려하고 실행이나 책임이 따르지 않는 사람, 혹은 나의 자존감을 은근히 깎아내리며 통제하려는 성향은 ${name}님의 ${
              isStrong ? '자존심과 추진력' : '섬세한 마음'
            }을 빠르게 지치게 만듭니다. 만날수록 내가 작아지거나 불안해지는 연애는 과감히 멈추어야 진짜 인연이 들어옵니다.`,
          },
        ],
        cautionPatterns: {
          title: '2. 연애 시 주의해야 할 패턴',
          items: [
            {
              heading: '서운함 누적 후 일방적 거리두기',
              detail: `갈등이 불편해 그 자리에서 넘어가다 보면 마음속에 보이지 않는 벽이 세워집니다. 작은 불편함은 48시간 안에 부드러운 '나 전달법'으로 표현해야 사랑이 식지 않습니다.`,
            },
            {
              heading: '과거 연애의 상처로 현재 인연 재단하기',
              detail: `지나간 관계에서의 실망 때문에 새로운 사람 앞에서도 방어벽을 먼저 세울 수 있습니다. 상대의 진심은 의심이 아니라 일정 기간 함께 겪는 일상 속 태도로 확인하는 여유가 필요합니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 좋은 연애운을 여는 실행 전략',
          items: [
            {
              heading: '소개·취미 모임·공통 관심사 접점 넓히기',
              detail: `단기 만남 앱처럼 정보만 오가는 자리보다, 배움·운동·문화 활동이나 지인의 검증된 소개처럼 자연스럽게 태도를 확인할 수 있는 자리에서 진국인 인연이 나타납니다.`,
            },
            {
              heading: '호감의 30%는 먼저 표현하고 속도 맞추기',
              detail: `완벽한 확신이 들 때까지 기다리기보다 호감이 가는 사람에게 가벼운 질문과 먼저 건네는 안부로 문을 열어주세요. 다가오는 ${s.upcomingSaeun
                .slice(0, 3)
                .map((u) => `${u.year}년`)
                .join('·')}의 세운 흐름 속에서 뜻밖의 인연이 깊어질 가능성이 높습니다.`,
            },
          ],
        },
      };

    case 'marriage':
      return {
        category: 'marriage',
        title: '결혼·배우자운 상세 풀이',
        hanjaTitle: '婚姻運 · 配偶者運',
        summaryLead: `${name}님의 혼인운은 일지 ${dayBranch}('${result.pillars.day.branchTenGod}')의 배우자궁과 ${
          result.input.gender === 'male' ? '재성(아내·현실 기반)' : '관성(남편·가정 질서)'
        }의 균형, 그리고 10년 대운이 일지를 건드리는 시점에서 성숙하게 무르익습니다.`,
        basisTags,
        termGuides: [
          {
            term: '배우자성 (남명 재성 · 여명 관성)',
            myeongriDef: '전통 명리학에서 남성의 사주에서는 재성(내가 아끼고 책임지는 대상)을, 여성의 사주에서는 관성(나를 지켜주고 질서를 세우는 대상)을 배우자의 별로 봅니다.',
            plainMeaning: '현대적으로는 성별을 떠나 결혼 생활에서 내가 상대를 어떤 시선으로 바라보고, 어떤 역할의 동반자를 만나게 되는지 읽는 열쇠입니다.',
            lifeManifestation: `${
              result.input.gender === 'male'
                ? `재성이 ${s.tenGodGroups.jaeseong}개 자리하여, 배우자를 통해 삶의 현실 감각이 또렷해지고 경제적·생활적 안정감을 함께 구축하는 흐름이 보입니다.`
                : `관성이 ${s.tenGodGroups.gwanseong}개 자리하여, 배우자가 삶의 든든한 울타리가 되거나 서로의 사회적 성취를 응원하는 동반자적 혼인 구조를 지향합니다.`
            }`,
          },
          {
            term: '배우자궁의 합(合)과 충(沖)',
            myeongriDef: '일지 배우자궁이 다른 기둥의 글자나 대운·세운의 글자와 합하거나 충할 때 혼인 성사나 가정 환경 변화가 일어나는 원리입니다.',
            plainMeaning: '평소에는 잠잠하다가도 특정 해가 되면 갑자기 결혼 이야기가 구체화되거나, 부부 사이의 생활 방식에 새로운 조율이 필요해지는 신호입니다.',
            lifeManifestation: `${
              s.hasChung
                ? '원국 내 충의 작용력이 있어 일찍 급하게 결혼하기보다 서로의 생활 방식을 충분히 검증한 뒤 성숙한 시기에 가정을 이룰수록 해로하는 힘이 커집니다.'
                : '일지가 비교적 안정되어 있어 한 번 혼인을 맺으면 가정을 지키고 책임을 다하려는 성실한 부부 인연으로 이어지기 쉽습니다.'
            }`,
          },
          {
            term: '부부 궁합과 기운 보완',
            myeongriDef: '한 사람의 원국에 부족한 오행(용신)을 상대방이 넉넉히 품고 있어 서로의 빈칸을 채워주는 구조를 말합니다.',
            plainMeaning: '단순히 성격이 똑같아서 편한 사람이 아니라, 내가 흔들릴 때 균형을 잡아주고 서로를 성장시키는 짝을 의미합니다.',
            lifeManifestation: `${name}님은 ${yongEl} 기운이 살아 있는 배우자와 함께할 때 가정의 분위기가 밝아지고 재물·건강·자녀운까지 연쇄적으로 안정됩니다.`,
          },
        ],
        structureSection: {
          title: '1. 타고난 혼인 구조와 배우자 인연의 결',
          paragraphs: [
            `결혼은 연애의 설렘 위에 '생활과 책임'이라는 현실 기둥을 세우는 일입니다. ${name}님의 일지 ${dayBranch}('${result.pillars.day.branchTenGod}')는 배우자궁에서 ${
              result.pillars.day.branchTenGod === '정재' ||
              result.pillars.day.branchTenGod === '정관' ||
              result.pillars.day.branchTenGod === '정인'
                ? '안정감, 신뢰, 예의를 중시하는 따뜻한 가정 지향적 성향을 비춥니다. 요란한 이벤트보다 함께 밥을 먹고 일상을 지키는 평온함에서 결혼의 보람을 느낍니다.'
                : '서로의 개성과 사회적 성장을 존중하는 동반자형 혼인을 선호합니다. 결혼 후에도 각자의 일과 취향, 성장의 여백이 보장될 때 부부 금실이 훨씬 깊어집니다.'
            }`,
            `또한 ${
              isStrong
                ? '스스로 가정을 이끌어 가려는 책임감이 강해 듬직한 배우자 역할을 해내지만, 가끔 내 방식대로 결론을 내리려다 배우자의 서운함을 살 수 있어 부드러운 합의가 중요합니다.'
                : '배우자를 깊이 배려하고 맞추어 주는 장점이 크지만, 시댁·처가 등 양가 문제나 가계 부담을 혼자 묵묵히 견디려다 지칠 수 있으므로 처음부터 부부 단위의 기준을 세워야 합니다.'
            }`,
          ],
        },
        detailedSubsections: [
          {
            title: '결혼 적령기와 혼인 성사 타이밍',
            subtitle: '대운·세운에서 혼인 문이 열리는 시기',
            body: `사주상 성숙한 자아와 경제 기반이 잡히는 시기, 즉 ${
              s.hasChung || (result.input.gender === 'male' ? s.tenGodGroups.jaeseong === 0 : s.tenGodGroups.gwanseong === 0)
                ? '20대 중반의 이른 혼인보다 자기 세계와 일의 기반이 어느 정도 자리 잡는 30대 초중반 이후(만혼 포함)에 오히려 훨씬 좋은 배우자를 만나 안정된 결혼으로 이어질 확률이 높습니다.'
                : '20대 후반~30대 초중반 사이에 자연스럽게 인연이 깊어지며, 마음의 준비가 되었을 때 대운과 세운이 맞물려 빠르게 식을 올리게 됩니다.'
            } 향후 세운에서는 ${s.upcomingSaeun
              .filter((u) => ['정재', '편재', '정관', '편관', '정인'].includes(u.stemTenGod) || ['정재', '편재', '정관', '편관'].includes(u.branchTenGod))
              .slice(0, 3)
              .map((u) => `${u.year}년(${u.stemKo}${u.branchKo})`)
              .join(', ') || `${s.upcomingSaeun[1].year}년, ${s.upcomingSaeun[2].year}년`} 무렵에 동거·상견례·혼인 같은 구체적 결실 기운이 강하게 들어옵니다.`,
          },
          {
            title: '만나게 될 배우자의 성향과 분위기',
            subtitle: `일지 ${dayBranch}가 그리는 배우자상`,
            body: `일지 '${result.pillars.day.branchTenGod}'과 용신 ${yongEl}의 결을 종합하면, 배우자는 ${
              result.pillars.day.branchTenGod === '비견' || result.pillars.day.branchTenGod === '겁재'
                ? '친구처럼 대화가 잘 통하고 자기 주관이 뚜렷하며 생활력이 강한 타입'
                : result.pillars.day.branchTenGod === '식신' || result.pillars.day.branchTenGod === '상관'
                ? '다정다감하고 유머 감각과 생활 센스가 있으며 부지런히 일상을 가꾸는 타입'
                : result.pillars.day.branchTenGod === '정재' || result.pillars.day.branchTenGod === '편재'
                ? '현실 감각이 밝고 알뜰하며 가계와 실무적인 부분을 야무지게 챙기는 타입'
                : result.pillars.day.branchTenGod === '정관' || result.pillars.day.branchTenGod === '편관'
                ? '책임감이 강하고 품위와 원칙을 지키며 사회적으로도 반듯한 평판을 얻는 타입'
                : '사려 깊고 정서적으로 따뜻하며 내가 지칠 때 기댈 수 있는 포용력을 지닌 타입'
            }일 가능성이 큽니다.`,
          },
          {
            title: '결혼 후 찾아오는 삶의 긍정적 변화',
            subtitle: '안정감과 사회적·재물적 시너지',
            body: `결혼 이후 ${name}님의 삶에는 '삶의 우선순위 정리'와 '현실적 성취 가속'이라는 변화가 찾아옵니다. 혼자일 때 흩어지던 에너지가 가정이라는 중심축으로 모이면서 일에 대한 집중력과 금전 관리력이 눈에 띄게 단단해지며, 특히 ${yongEl} 기운이 있는 짝과 함께할수록 결혼 후 커리어와 자산 운이 함께 상승하는 길한 흐름을 탑니다.`,
          },
          {
            title: '결혼 생활에서 조율해야 할 갈등 포인트',
            subtitle: '미리 알고 풀어가야 할 부부의 숙제',
            body: `부부 갈등의 씨앗은 성격 차이보다 '금전·양가 소통·말투의 온도'에서 비롯되기 쉽습니다. ${
              s.hasChung
                ? '서로 바쁘거나 예민할 때 날 선 말 한마디가 크게 번질 수 있으니, 다툼 중에는 결론을 바로 내리지 말고 잠시 숨을 고르는 규칙이 중요합니다.'
                : '서운함을 겉으로 표현하지 않고 쌓아두다 어느 날 한꺼번에 냉각되는 흐름만 경계하면 큰 풍파 없이 깊고 든든한 동반자로 늙어갈 수 있습니다.'
            }`,
          },
        ],
        cautionPatterns: {
          title: '2. 혼인 전후 주의해야 할 패턴',
          items: [
            {
              heading: '조건·타인의 시선에 떠밀린 성급한 결정',
              detail: `주변 결혼 소식이나 나이에 쫓겨 가치관과 생활 습관 점검을 건너뛰면 결혼 직후 조율 비용이 커집니다. 최소 사계절을 함께 지나며 돈 쓰는 법, 화 푸는 법, 가족 대하는 법을 꼭 확인하세요.`,
            },
            {
              heading: '결혼 후 양가 개입과 경계 모호함',
              detail: `가정을 꾸린 뒤에는 원가족과 새로운 가정이 건강한 울타리를 구분해야 부부 신뢰가 흔들리지 않습니다. 중요한 결정은 반드시 두 사람이 먼저 합의한 뒤 알리는 원칙을 세우세요.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 평온하고 복된 혼인운을 세우는 전략',
          items: [
            {
              heading: '경제 원칙과 가사·육아 역할의 사전 명문화',
              detail: `결혼을 앞두었거나 이미 부부라면 생활비·저축·비상금 구조와 주말 휴식 시간을 투명하게 정해두세요. 애정이 깊을수록 기준이 명확해야 오래 다정할 수 있습니다.`,
            },
            {
              heading: '주 1회 30분 방해 없는 부부 대화 시간',
              detail: `일상 보고가 아닌 서로의 기분과 감사를 나누는 짧은 차담 시간이, 배우자궁의 기운을 가장 따뜻하게 데워주는 최고의 개운 습관입니다.`,
            },
          ],
        },
      };

    case 'health':
      return {
        category: 'health',
        title: '건강·체질운 상세 풀이',
        hanjaTitle: '健康運 · 五行養生',
        summaryLead: `${name}님의 체질은 원국 내 우세한 ${domEl} 기운과 상대적으로 약한 ${lackEl} 기운의 대비 속에서 나타나며, 의학적 진단이 아닌 전통 오행 양생(養生) 관점의 생활 관리 포인트를 짚어드립니다.`,
        basisTags,
        termGuides: [
          {
            term: '오행(五行)과 신체 계통의 상응',
            myeongriDef: '전통 양생학에서는 목(간·근육), 화(심장·혈관·수면), 토(비위·소화기), 금(폐·호흡기·피부), 수(신장·순환·관절)가 오행의 균형과 연결된다고 봅니다.',
            plainMeaning: '특정 오행이 지나치게 많거나 아예 없을 때, 그 기운이 담당하는 몸의 리듬이 피로 신호를 먼저 보내기 쉽다는 체질 경향입니다.',
            lifeManifestation: `${name}님의 사주에서는 ${lackEl}(${OHAENG_META[result.lackingOhaeng].organFocus}) 영역이 약하게 놓여 있고 ${domEl}(${OHAENG_META[result.dominantOhaeng].organFocus}) 쪽에 열이나 압력이 몰리기 쉬우므로, 두 영역의 일상 밸런스를 챙기는 것이 핵심입니다.`,
          },
          {
            term: '조후(調候 · 한난조습)',
            myeongriDef: '태어난 계절의 춥고 더움(한난), 건조하고 습함(조습)을 살려 몸과 마음의 온도를 맞추는 원리입니다.',
            plainMeaning: '내 몸이 본래 차가워지기 쉬운 체질인지, 열이 잘 오르고 쉽게 마르는 체질인지를 구분해 식습관과 휴식법을 맞추는 기준입니다.',
            lifeManifestation: `월지 ${monthBranch}의 계절 기운과 용신 ${yongEl}의 성질로 볼 때, ${
              s.yongsin === 'fire' || s.heesin === 'fire'
                ? '손발이나 아랫배가 차가워지기 쉬워 따뜻한 음식·햇살·가벼운 유산소 순환이 활력을 살립니다.'
                : s.yongsin === 'water' || s.heesin === 'water'
                ? '긴장하면 상열감이나 수면 얕아짐이 오기 쉬워 충분한 수분 섭취와 쉼 호흡, 저녁 시간 자극 줄이기가 중요합니다.'
                : '규칙적인 식사 시간과 무리 없는 호흡·스트레칭으로 대사 리듬을 일정하게 지킬 때 잔병치레 없이 탄탄해집니다.'
            }`,
          },
          {
            term: '기신(忌神)과 스트레스 반응',
            myeongriDef: '원국의 균형을 깨뜨리는 기신 기운이 대운·세운에서 강해질 때 심신의 피로도가 높아지는 현상을 뜻합니다.',
            plainMeaning: '평소에는 멀쩡하다가도 일이 몰리거나 인간관계 스트레스가 쌓이는 시기에 꼭 약한 부위부터 신호가 오는 패턴입니다.',
            lifeManifestation: `스트레스를 받으면 ${
              isStrong
                ? '잠을 줄여가며 밀어붙이다 한꺼번에 몸살이나 근육 긴장으로 쓰러지는 편이니'
                : '속으로 걱정을 굴리다 소화 불량이나 무기력, 수면 질 저하로 이어지는 편이니'
            } 미리 휴식 일정을 캘린더에 고정해 두어야 합니다.`,
          },
        ],
        structureSection: {
          title: '1. 타고난 체질 균형과 양생(養生) 포인트',
          paragraphs: [
            `※ 본 풀이는 의료적 진단이나 처방이 아니며, 전통 명리학의 오행·계절 균형에 기반한 체질적 경향과 생활 관리 참고 안내입니다. ${name}님의 사주 오행은 ${domEl}이 강하고 ${lackEl}이 부족한 구조를 띠고 있어, 에너지가 한쪽으로 치우칠 때 회복 속도가 더뎌질 수 있습니다.`,
            `${
              isStrong
                ? '기초 체력과 버티는 힘은 좋은 편이지만, 스스로의 한계를 과신해 피로 신호를 무시하고 밤늦게까지 일하거나 과음·과식을 반복하면 중년 이후 수치가 한 번에 올라갈 수 있습니다.'
                : '체력 총량을 무리하게 쓰기보다 적은 에너지로 효율을 내야 하는 체질이므로, 수면 부족이나 불규칙한 식사가 며칠만 이어져도 컨디션이 빠르게 떨어집니다. 꾸준한 저강도 루틴이 가장 큰 보약입니다.'
            }`,
          ],
        },
        detailedSubsections: [
          {
            title: '타고난 체질 경향과 챙겨야 할 부위',
            subtitle: `부족 오행 ${lackEl} · 과다 오행 ${domEl} 중심`,
            body: `오행 흐름상 ${lackEl}에 해당하는 '${OHAENG_META[result.lackingOhaeng].organFocus}' 리듬이 예민하게 반응하기 쉽고, 과다한 ${domEl} 기운 때문에 '${OHAENG_META[result.dominantOhaeng].organFocus}' 쪽에 긴장이 누적될 수 있습니다. 겉으로 통증이 없더라도 정기 검진을 통해 기본 수치를 점검하고, 계절이 바뀌는 환절기에는 체온 유지와 수분 균형에 각별히 신경 쓰세요.`,
          },
          {
            title: '스트레스가 몸으로 나타나는 반응 패턴',
            subtitle: '심신 연결 신호 알아차리기',
            body: `${
              result.dominantOhaeng === 'wood' || result.dominantOhaeng === 'fire'
                ? '신경이 예민해지면 어깨·목 근육이 굳고 눈의 피로나 두통, 수면 중 잦은 깸으로 나타나기 쉽습니다.'
                : result.dominantOhaeng === 'earth'
                ? '고민이 깊어지면 위장이 먼저 더부룩해지거나 식욕이 극단으로 치우쳐 몸이 무거워지는 경향이 있습니다.'
                : '마음이 답답하면 호흡이 얕아지거나 피부 건조함, 순환 저하로 손발이 붓고 피로가 쉽게 가시지 않을 수 있습니다.'
            } 이 신호가 오면 '지금 내 생활 속도가 너무 빠르구나'라는 경고등으로 받아들이고 속도를 20% 줄이셔야 합니다.`,
          },
          {
            title: '컨디션이 취약해지기 쉬운 시기',
            subtitle: '세운·계절 전환점 주의',
            body: `일년 중에서는 ${
              s.yongsin === 'fire'
                ? '찬 바람이 부는 늦가을~한겨울'
                : s.yongsin === 'water'
                ? '더위와 습기가 차오르는 한여름'
                : '계절이 크게 바뀌는 환절기(3·6·9·12월)'
            }에 컨디션 기복이 생기기 쉽습니다. 또한 세운 흐름상 기신(${giEl})이 겹치는 해(${s.upcomingSaeun
              .filter((u) => STEM_OHAENG[CHEONGAN.indexOf(u.stemKo as (typeof CHEONGAN)[number])] === s.gisin)
              .slice(0, 2)
              .map((u) => `${u.year}년`)
              .join(', ') || `${s.upcomingSaeun[2].year}년`})에는 무리한 야근이나 무계획한 스케줄을 줄이고 수면 시간을 우선 사수하셔야 합니다.`,
          },
          {
            title: '나에게 맞는 일상 관리 & 회복 습관',
            subtitle: `용신 ${yongEl} 활력 루틴`,
            body: `${
              s.yongsin === 'wood'
                ? '아침 햇살 아래 가벼운 산책과 10분 스트레칭으로 굳은 근육을 풀어주고 푸른 채소 섭취를 늘리는 습관이 좋습니다.'
                : s.yongsin === 'fire'
                ? '따뜻한 물·차 마시기, 족욕이나 반신욕, 낮 시간 20분 햇볕 쬐기로 몸에 온기를 채워주세요.'
                : s.yongsin === 'earth'
                ? '일정한 식사 시간 지키기, 꼭꼭 씹어 먹기, 걷기나 코어 근력 운동으로 중심 체력을 다지는 것이 효과적입니다.'
                : s.yongsin === 'metal'
                ? '깊은 복식 호흡, 실내 공기 환기, 규칙적인 근력 운동과 정돈된 수면 환경이 회복력을 높입니다.'
                : '충분한 수분 보충, 수영이나 가벼운 요가·명상, 잠들기 1시간 전 디지털 기기 멀리하기가 숙면을 돕습니다.'
            }`,
          },
        ],
        cautionPatterns: {
          title: '2. 건강 관리에서 피해야 할 습관',
          items: [
            {
              heading: '피로를 카페인·자극적인 음식으로 덮는 습관',
              detail: `잠시 정신이 맑아지는 듯해도 몸의 기력 잔고를 미리 당겨 쓰는 셈이라, 며칠 뒤 더 큰 무력감과 수면 장애로 돌아옵니다.`,
            },
            {
              heading: '바쁘다는 이유로 미루는 정기 점검',
              detail: `큰 이상이 없어 보일 때 1년에 한 번 정해진 달에 기본 검진을 받는 루틴만 지켜도 예상치 못한 건강 리스크를 대부분 사전에 다스릴 수 있습니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 몸과 마음의 균형을 지키는 실행 전략',
          items: [
            {
              heading: '하루 7시간 수면선 & 주 3회 30분 순환 운동',
              detail: `거창한 보양식보다 매일 같은 시간에 자고 일어나며 주 3회 땀이 살짝 날 정도로 움직이는 리듬이 오행의 순환을 가장 건강하게 열어줍니다.`,
            },
            {
              heading: '감정 환기구 마련하기',
              detail: `몸의 피로는 상당 부분 풀리지 않은 긴장에서 옵니다. 일과 상관없이 몰입할 수 있는 작은 취미나 산책 시간을 일주일에 두 번은 꼭 확보하세요.`,
            },
          ],
        },
      };

    case 'relationships':
    default:
      return {
        category: 'relationships',
        title: '인간관계·가족 & 대운·세운 흐름',
        hanjaTitle: '人緣 · 大運歲運',
        summaryLead: `${name}님의 인연은 년·월주의 부모·가족궁, 사회 속 귀인 작용, 그리고 ${result.daeunStartAge}세부터 10년마다 바뀌는 대운과 매년 찾아오는 세운의 교차점에서 구체적인 사건으로 펼쳐집니다.`,
        basisTags,
        termGuides: [
          {
            term: '대운(大運)과 세운(歲運)',
            myeongriDef: '사주 원국이 타고난 자동차라면, 대운은 10년 단위로 바뀌는 도로와 계절 환경이고 세운은 매년 지나가는 날씨입니다.',
            plainMeaning: '원국이 아무리 좋아도 비포장 도로(불리한 대운)를 지날 때는 속도를 줄여야 하고, 고속도로(용신 대운)가 열릴 때는 과감히 가속할 줄 알아야 한다는 타이밍의 학문입니다.',
            lifeManifestation: `현재 ${name}님은 ${
              curDaeun
                ? `제${curDaeun.index}대운 '${curDaeun.stemKo}${curDaeun.branchKo}'(${curDaeun.startAge}~${curDaeun.endAge}세)`
                : '전환기'
            }라는 10년의 계절 위를 걷고 있으며, 매년 바뀌는 세운을 통해 새로운 귀인을 만나거나 오래된 관계를 정리하는 사건이 일어납니다.`,
          },
          {
            term: '년·월주(조상·부모·형제 자리)',
            myeongriDef: '년주는 조상과 가문의 뿌리, 월주는 부모·형제 및 초기 사회 인연을 비추는 자리입니다.',
            plainMeaning: '내가 가족 안에서 어떤 역할을 맡기 쉽고, 부모님이나 윗사람과 어떤 정서적 거리를 유지할 때 서로 편안한지를 알려줍니다.',
            lifeManifestation: `년주 '${result.pillars.year.stemTenGod}'·월주 '${result.pillars.month.stemTenGod}' 조합을 보면, 가족 안에서도 ${
              isStrong
                ? '스스로 앞장서서 책임을 챙기려는 장남·장녀 같은 기질이 있어 때로는 적당한 선을 긋고 각자의 몫을 존중해야 부담을 덜 수 있습니다.'
                : '가족의 기분과 상황을 세심히 살피며 다리 역할을 하는 정이 깊지만, 독립 이후에는 마음의 의존과 죄책감을 덜어낼 때 관계가 한결 건강해집니다.'
            }`,
          },
          {
            term: '귀인운(貴人運)',
            myeongriDef: '내가 막혔을 때 용신·희신 기운을 품고 나타나 지혜나 기회, 실제 도움을 건네는 인연의 작용입니다.',
            plainMeaning: '내가 잘난 척할 때 모이는 팬이 아니라, 진짜 중요한 순간에 옳은 방향을 알려주고 문을 열어주는 은인입니다.',
            lifeManifestation: `${name}님에게는 ${yongEl}과 ${heeEl}의 기질을 지닌 ${
              s.tenGodGroups.inseong >= 1
                ? '선배·스승·전문가 계통의 윗사람이나 경험 많은 조력자'
                : '함께 현장을 뛰며 실무와 정보를 나누는 동년배 파트너·실력 있는 동료'
            }가 귀인 역할을 하는 경우가 많습니다.`,
          },
        ],
        structureSection: {
          title: '1. 가족 인연, 대인관계 및 10년·연도별 운의 지도',
          paragraphs: [
            `인간관계는 내 사주의 기운을 주고받는 거울입니다. ${name}님은 '${GROUP_LABEL_MAP[s.dominantGroup]}' 기운이 중심에 있어 사람을 대할 때 ${
              s.dominantGroup === 'bigeop'
                ? '솔직하고 의리를 중시하며 격의 없이 어울리는 장점이 있지만, 가까운 사이일수록 서운한 말이나 경쟁심이 생기지 않게 배려해야 합니다.'
                : s.dominantGroup === 'siksang'
                ? '유연한 말솜씨와 센스로 분위기를 밝게 만들지만, 상대가 내 정성만큼 반응하지 않을 때 속으로 빠르게 마음을 닫는 경향을 다스려야 합니다.'
                : s.dominantGroup === 'jaeseong'
                ? '실속과 약속을 챙기며 상대를 현실적으로 도우려는 면이 따뜻하지만, 지나치게 이해득실로 보이지 않게 가끔은 조건 없는 여유를 보이는 것이 좋습니다.'
                : s.dominantGroup === 'gwanseong'
                ? '예의와 신뢰를 지키고 맡은 바를 깔끔하게 해내어 윗사람의 인정을 받지만, 처음 만나는 사람 앞에서는 다소 딱딱하거나 방어적으로 비칠 수 있습니다.'
                : '경청과 공감을 잘해 고민 상담이 많이 몰리지만, 남의 감정을 다 받아주다 정작 내 마음을 돌보지 못할 수 있어 거리 조절이 필요합니다.'
            }`,
            `아래에서는 평생 10년 대운의 큰 키워드와 앞으로 다가올 6년간의 연도별 세운 전환점을 짚어, 언제 사람을 넓히고 언제 내실을 다져야 하는지 구체적인 나침반을 제시합니다.`,
          ],
        },
        detailedSubsections: [
          {
            title: '부모·가족 인연과 건강한 정서적 거리',
            subtitle: `년주 ${result.pillars.year.stemKo}${result.pillars.year.branchKo} · 월주 ${result.pillars.month.stemKo}${result.pillars.month.branchKo}`,
            body: `부모·형제 자리인 월주에 '${result.pillars.month.stemTenGod}'·'${result.pillars.month.branchTenGod}'이 자리하고 있습니다. 가족에 대한 기본적인 책임감과 정은 깊으나, ${
              s.hasChung
                ? '가까이 지낼수록 사소한 의견 충돌이나 간섭으로 피곤해질 수 있어 물리적 독립과 각자의 생활 리듬을 존중할 때 오히려 효도와 화목이 깊어집니다.'
                : '가족의 기대에 부응하려 애쓰는 마음이 크므로, 성인 이후에는 내 삶의 선택권과 부모님의 인생을 건강하게 분리해 두어야 서로 오래 편안합니다.'
            }`,
          },
          {
            title: '귀인운 · 나를 돕는 인연의 특징',
            subtitle: `용신 ${yongEl} · 희신 ${heeEl}을 품은 사람`,
            body: `인생의 결정적 고비마다 도움을 주는 귀인은 대체로 말이 요란하지 않고 차분하게 해결책을 짚어주는 사람입니다. 특히 나보다 경험이 5~10년 앞선 실무자나 분야가 다른 전문가 그룹에서 귀인을 만날 확률이 높으므로, 익숙한 모임에만 머물지 말고 배움과 일이 연결되는 건강한 커뮤니티에 발을 걸쳐두세요.`,
          },
          {
            title: '10년 대운별 핵심 키워드 흐름',
            subtitle: `${result.daeunDirection}(${result.daeunDirectionHanja}) · ${result.daeunStartAge}세 시작`,
            body: result.daeunCycles
              .slice(0, 6)
              .map(
                (c) =>
                  `• 제${c.index}대운(${c.startAge}~${c.endAge}세, ${c.stemKo}${c.branchKo}): '${c.stemTenGod}·${c.branchTenGod}' 작용 (${OHAENG_META[c.stemOhaeng].ko}/${OHAENG_META[c.branchOhaeng].ko})`
              )
              .join('\n'),
          },
          {
            title: '향후 주요 연도별 세운(歲運) 전환점',
            subtitle: `${s.upcomingSaeun[0].year}~${s.upcomingSaeun[s.upcomingSaeun.length - 1].year}년 흐름`,
            body: s.upcomingSaeun
              .map(
                (u) =>
                  `• ${u.year}년(${u.stemKo}${u.branchKo} · ${u.stemTenGod}/${u.branchTenGod}) [${u.keyword}]: ${u.summary}`
              )
              .join('\n'),
          },
        ],
        cautionPatterns: {
          title: '2. 인간관계와 운의 흐름에서 주의할 패턴',
          items: [
            {
              heading: '모두에게 좋은 사람이 되려는 과잉 배려',
              detail: `원치 않는 부탁을 거절하지 못하고 끌려가면 결국 내가 지쳐 관계를 끊어버리게 됩니다. 처음부터 가능한 선과 불가능한 선을 공손하지만 단호하게 밝히는 태도가 오래가는 인연을 남깁니다.`,
            },
            {
              heading: '흐름이 바뀌는 교운기(대운 교체 전후)의 조급함',
              detail: `10년 대운이 바뀌는 앞뒤 1~2년 사이에는 환경과 인간관계가 자연스럽게 물갈이됩니다. 떠나가는 인연을 억지로 붙잡기보다 새로운 흐름에 맞는 자리를 정갈하게 비워두는 지혜가 필요합니다.`,
            },
          ],
        },
        actionStrategies: {
          title: '3. 좋은 인연과 대운을 내 편으로 만드는 실행 전략',
          items: [
            {
              heading: '소수 정예의 핵심 도반 3~5명 깊게 가꾸기',
              detail: `명함 수만 늘리는 피상적 모임보다, 가치관을 나누고 위기 때 조언을 구할 수 있는 진실한 사람 몇 명과의 신뢰를 꾸준히 이어가는 것이 대운 전체를 든든하게 받쳐줍니다.`,
            },
            {
              heading: '세운 달력에 확장기 · 점검기 미리 표시하기',
              detail: `위 연도별 세운 흐름 중 용·희신(${yongEl}·${heeEl})이 닿는 해에는 새로운 도전과 인맥 확장에 속도를 내고, 기신(${giEl})이 닿는 해에는 기존 계약과 건강·관계를 다지는 수성 전략으로 리듬을 맞추세요.`,
            },
          ],
        },
      };
  }
}

export async function fetchAiDeepFortuneReport(
  result: SajuResult,
  category: FortuneCategoryKey
): Promise<DeepFortuneReport> {
  const baseReport = buildDeepFortuneReport(result, category);
  const structure = analyzeMyeongriStructure(result);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    const pillarsSummary = [
      `년주:${result.pillars.year.stemKo}${result.pillars.year.branchKo}(${result.pillars.year.stemTenGod}/${result.pillars.year.branchTenGod})`,
      `월주:${result.pillars.month.stemKo}${result.pillars.month.branchKo}(${result.pillars.month.stemTenGod}/${result.pillars.month.branchTenGod})`,
      `일주:${result.pillars.day.stemKo}${result.pillars.day.branchKo}(일간/${result.pillars.day.branchTenGod})`,
      result.pillars.hour.isUnknown
        ? '시주:미상'
        : `시주:${result.pillars.hour.stemKo}${result.pillars.hour.branchKo}(${result.pillars.hour.stemTenGod}/${result.pillars.hour.branchTenGod})`,
    ].join(', ');

    const ohaengSummary = result.ohaengStats
      .map((s) => `${s.labelKo}(${s.labelHanja}):${s.count}자(${s.status})`)
      .join(', ');

    const curDaeun = result.daeunCycles[result.birthContext.currentDaeunIndex];
    const daeunListSummary = result.daeunCycles
      .slice(0, 6)
      .map((c) => `제${c.index}대운(${c.startAge}~${c.endAge}세):${c.stemKo}${c.branchKo}(${c.stemTenGod}/${c.branchTenGod})`)
      .join(', ');

    const saeunSummary = structure.upcomingSaeun
      .map((u) => `${u.year}년:${u.stemKo}${u.branchKo}(${u.stemTenGod}/${u.branchTenGod})`)
      .join(', ');

    const response = await fetch('/api/deep-fortune', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        category,
        categoryTitle: baseReport.title,
        name: result.input.name,
        gender: result.input.gender,
        age: result.birthContext.age,
        pillarsSummary,
        ilganSymbol: `${result.ilganProfile.stemKo}(${result.ilganProfile.stemHanja}) - ${result.ilganProfile.symbolTitle}`,
        strengthLabel: `${structure.strengthLabel} (${structure.strengthScore}점)`,
        yongsinSummary: `용신:${OHAENG_META[structure.yongsin].ko}(${OHAENG_META[structure.yongsin].hanja}), 희신:${OHAENG_META[structure.heesin].ko}(${OHAENG_META[structure.heesin].hanja}), 기신:${OHAENG_META[structure.gisin].ko}(${OHAENG_META[structure.gisin].hanja})`,
        relationsSummary: structure.relations.join(', ') || '특이 합·충 없음',
        ohaengSummary,
        currentDaeun: curDaeun
          ? `${curDaeun.startAge}~${curDaeun.endAge}세 ${curDaeun.stemKo}${curDaeun.branchKo}(${curDaeun.stemTenGod}/${curDaeun.branchTenGod})`
          : '',
        daeunListSummary,
        saeunSummary,
        subsectionTitles: baseReport.detailedSubsections.map((sub) => sub.title),
      }),
    });

    clearTimeout(timer);
    if (!response.ok) return baseReport;

    const data = (await response.json()) as {
      fallback?: boolean;
      report?: Partial<DeepFortuneReport>;
    };
    if (data.fallback || !data.report) return baseReport;

    const ai = data.report;
    return {
      ...baseReport,
      isAiEnhanced: true,
      summaryLead: ai.summaryLead || baseReport.summaryLead,
      termGuides:
        Array.isArray(ai.termGuides) && ai.termGuides.length >= 2
          ? ai.termGuides
          : baseReport.termGuides,
      structureSection:
        ai.structureSection?.paragraphs?.length
          ? ai.structureSection
          : baseReport.structureSection,
      detailedSubsections:
        Array.isArray(ai.detailedSubsections) && ai.detailedSubsections.length >= 3
          ? ai.detailedSubsections
          : baseReport.detailedSubsections,
      cautionPatterns:
        ai.cautionPatterns?.items?.length
          ? ai.cautionPatterns
          : baseReport.cautionPatterns,
      actionStrategies:
        ai.actionStrategies?.items?.length
          ? ai.actionStrategies
          : baseReport.actionStrategies,
    };
  } catch {
    return baseReport;
  }
}
