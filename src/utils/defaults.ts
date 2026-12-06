import type {
  ArticlePost,
  MemberAccount,
  SajuInput,
  SiteConfig,
  ThemePalette,
} from '@/src/types/saju';

export const HERO_ARTWORK_PATH = '/src/assets/images/minhwa_hero_scroll_1795455396432.jpg';

export const GENERATED_GALLERY_IMAGES: Array<{ label: string; path: string }> = [
  {
    label: '민화 산수 · 청자 하늘과 노을빛 꽃 (대표 화폭)',
    path: '/src/assets/images/minhwa_hero_scroll_1795455396432.jpg',
  },
  {
    label: '청간 소나무 · 천간(十天干) 민화',
    path: '/src/assets/images/col_cheongan_pine_1795454162387.jpg',
  },
  {
    label: '오행 청자 · 조화와 균형 화폭',
    path: '/src/assets/images/col_ohaeng_celadon_1795454162753.jpg',
  },
  {
    label: '대운 등불 · 인생의 계절 화폭',
    path: '/src/assets/images/col_daeun_lantern_1795454163220.jpg',
  },
  {
    label: '매화와 청자 · 사군자 민화',
    path: '/src/assets/images/minhwa_plum_celadon_1795455399118.jpg',
  },
  {
    label: '창살과 구름 · 한옥 정경',
    path: '/src/assets/images/minhwa_changsal_clouds_1795455398764.jpg',
  },
  {
    label: '송하호도 · 소나무와 호랑이',
    path: '/src/assets/images/minhwa_pine_tiger_1795455397266.jpg',
  },
  {
    label: '단청 두루마리 · 고전 산수',
    path: '/src/assets/images/hero_dancheong_scroll_1795454162009.jpg',
  },
];

export const DEFAULT_SAJU_INPUT: SajuInput = {
  name: '김도현',
  nickname: '',
  gender: 'male',
  calendarType: 'solar',
  isLeapMonth: false,
  year: 1995,
  month: 5,
  day: 15,
  hour: 12,
  minute: 0,
  unknownTime: false,
};

export const DEMO_MEMBER: MemberAccount = {
  id: 'mem-demo',
  realName: '미리보기',
  nickname: '',
  joinedAt: '오늘',
  readingCount: 0,
  isDemo: true,
};

export const THEME_PRESETS: Array<{
  id: string;
  name: string;
  desc: string;
  palette: ThemePalette;
}> = [
  {
    id: 'celadon-sunset',
    name: '청자블루 · 노을핑크 (기본)',
    desc: '맑은 한지 바탕 위에 청자빛 푸른 기운과 노을빛 연분홍이 어우러진 단청운담 표준 듀오톤',
    palette: {
      presetId: 'celadon-sunset',
      bgInk: '#F6F4EF',
      surfaceInk: '#FCFBF8',
      accentPrimary: '#4B89C7',
      accentSecondary: '#E695AB',
      accentGold: '#4B89C7',
      grainIntensity: 0.08,
      displayFont: 'Gowun Batang',
      bodyFont: 'Noto Sans KR',
    },
  },
  {
    id: 'jade-peach',
    name: '비색 옥빛 · 복숭아꽃',
    desc: '고려청자 비색과 부드러운 도화(桃花) 분홍빛을 강조한 차분한 명리 서재 톤',
    palette: {
      presetId: 'jade-peach',
      bgInk: '#F4F5F1',
      surfaceInk: '#FBFBF9',
      accentPrimary: '#3D7C74',
      accentSecondary: '#DF8B9E',
      accentGold: '#3D7C74',
      grainIntensity: 0.09,
      displayFont: 'Gowun Batang',
      bodyFont: 'Noto Sans KR',
    },
  },
  {
    id: 'indigo-plum',
    name: '쪽빛 남색 · 홍매화',
    desc: '깊은 쪽빛과 선명한 홍매화 포인트를 결합해 만세력 한자 대비를 높인 톤',
    palette: {
      presetId: 'indigo-plum',
      bgInk: '#F5F3EE',
      surfaceInk: '#FDFCF9',
      accentPrimary: '#355E93',
      accentSecondary: '#D46B84',
      accentGold: '#355E93',
      grainIntensity: 0.08,
      displayFont: 'Noto Serif KR',
      bodyFont: 'Noto Sans KR',
    },
  },
  {
    id: 'midnight-hanji',
    name: '심야 먹빛 · 월하 청자',
    desc: '어두운 한옥 서재의 먹빛 바탕 위로 청자블루와 노을핑크가 은은히 빛나는 야간 톤',
    palette: {
      presetId: 'midnight-hanji',
      bgInk: '#171C26',
      surfaceInk: '#1F2633',
      accentPrimary: '#6BA4D9',
      accentSecondary: '#E695AB',
      accentGold: '#6BA4D9',
      grainIntensity: 0.06,
      displayFont: 'Gowun Batang',
      bodyFont: 'Noto Sans KR',
    },
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  texts: {
    brandTitle: '단청운담 · 丹靑運談',
    heroKicker: '정통 명리학 만세력 · 傳統命理',
    heroHeadline: '한지 위에 청자와 먹빛으로 새기는 나의 여덟 글자',
    heroSubcopy:
      '이름과 생년월일시만으로 만세력 원국표, 오행 균형, 십성 구조, 80년 대운과 7대 분야 심층 풀이를 한눈에 살펴보세요.',
    inputSectionTitle: '내 사주 명식 입력하기 · 命式入力',
    columnsSectionTitle: '명리 서재 · 命理書齋',
    columnsSectionDesc:
      '천간과 지지, 오행의 조화, 대운의 계절을 인문학적 시선으로 풀어낸 단청운담의 명리 에세이를 읽어보세요.',
    footerNotice:
      '본 사주 풀이는 전통 명리학 원리를 바탕으로 삶의 흐름을 돌아보는 참고 자료이며, 중요한 결정은 스스로의 판단과 함께 신중히 살피시기 바랍니다.',
  },
  theme: { ...THEME_PRESETS[0].palette },
  seo: {
    title: '단청운담 | 丹靑運談 — 전통 명리학 만세력 및 심층 사주풀이',
    description:
      '조선의 한지와 단청 미학으로 풀어내는 정통 만세력, 사주 원국, 십성·오행 분석, 80년 대운 및 근묘화실 심층 사주풀이 서비스 단청운담(丹靑運談)입니다.',
    keywords: '단청운담, 丹靑運談, 만세력, 사주풀이, 명리학, 오행, 십성, 대운, 근묘화실, 전통운세',
    ogTitle: '단청운담 | 丹靑運談 — 전통 명리학 만세력 및 심층 사주풀이',
    ogDescription:
      '한지 위에 먹과 단청으로 새기는 나의 여덟 글자. 정통 만세력 원국표, 오행 균형, 80년 대운 흐름과 오늘의 일진 운세를 확인하세요.',
    ogImage: HERO_ARTWORK_PATH,
  },
};

export const DEFAULT_ARTICLES: ArticlePost[] = [
  {
    id: 'col-1',
    title: '일주(日柱)로 읽는 나의 본연의 기질, 십천간(十天干)의 자연 비유',
    hanjaSubtitle: '十天干 · 하늘의 열 가지 기운',
    category: '명리학 칼럼',
    author: '청운(靑雲) 도인',
    publishedAt: '2026.11.12',
    readTime: '4분 읽기',
    imageUrl: '/src/assets/images/col_cheongan_pine_1795454162387.jpg',
    summary:
      '갑목의 큰 소나무부터 계수의 맑은 이슬까지, 사주 원국의 중심인 일간(日干)이 품은 자연의 성정과 강점을 살펴봅니다.',
    content: `명리학에서 사주 여덟 글자 가운데 가장 중심이 되는 글자는 태어난 날의 천간인 일간(日干)입니다. 일간은 곧 '나 자신'의 본질적인 성정과 세상을 대하는 태도를 상징합니다.

예를 들어 갑목(甲木)은 땅속 깊은 뿌리를 내리고 하늘을 향해 곧게 자라는 거목과 같아 자존감과 추진력이 뚜렷하며, 을목(乙木)은 바람 앞에서도 부러지지 않고 틈새를 파고드는 덩굴과 꽃처럼 유연한 적응력을 지닙니다.

병화(丙火)는 온 세상을 비추는 태양처럼 솔직하고 환한 에너지를 뿜어내고, 정화(丁火)는 어둠을 밝히는 촛불과 등불처럼 섬세하고 깊은 집중력을 발휘합니다.

무토(戊土)는 묵직하게 자리를 지키는 큰 산, 기토(己土)는 씨앗을 품어 길러내는 비옥한 들판에 비유됩니다. 경금(庚金)은 단단한 원석과 바위처럼 결단력이 분명하고, 신금(辛金)은 정교하게 다듬어진 보석처럼 예리한 감각과 자존심을 품고 있습니다.

마지막으로 임수(壬水)는 거침없이 흐르는 큰 강과 바다처럼 포용력과 지략이 넓으며, 계수(癸水)는 만물을 적시는 봄비와 이슬처럼 맑은 직관과 공감 능력을 갖추고 있습니다. 나의 일간이 어떤 자연을 닮았는지 이해하는 순간, 스스로를 억지로 바꾸기보다 본래의 결을 살려 나아가는 지혜가 열립니다.`,
    featured: true,
  },
  {
    id: 'col-2',
    title: '오행(五行)의 과다와 부족, 넘침을 덜고 비움을 채우는 조후의 지혜',
    hanjaSubtitle: '五行調和 · 다섯 기운의 균형',
    category: '명리학 칼럼',
    author: '해월(海月) 학인',
    publishedAt: '2026.11.08',
    readTime: '5분 읽기',
    imageUrl: '/src/assets/images/col_ohaeng_celadon_1795454162753.jpg',
    summary:
      '목·화·토·금·수 가운데 특정 기운이 많거나 적다고 해서 흉한 사주가 아닙니다. 순환의 흐름을 여는 용신과 보완법을 알아봅니다.',
    content: `사주를 처음 접할 때 가장 많이 걱정하시는 부분이 "내 사주에 특정 오행이 하나도 없는데 괜찮나요?"라는 질문입니다.

명리학에서 오행은 부족하다고 나쁘고 많다고 좋은 것이 아닙니다. 중요한 것은 다섯 기운이 서로 생(生)하고 극(克)하며 막힘없이 순환하는지 여부입니다.

예를 들어 화(火) 기운이 지나치게 강해 조급함이 앞서기 쉬운 사주는 토(土)로 열기를 완충하거나 수(水)로 열기를 식혀줄 때 비로소 큰 성취가 안정적으로 이어집니다. 반대로 수(水)가 많아 생각이 깊고 망설임이 길어질 때는 목(木)으로 생각의 물길을 표현과 실행으로 끌어내거나 화(火)로 온기를 더해주면 균형이 살아납니다.

부족한 오행은 대운과 세운에서 자연스레 채워지기도 하고, 일상 속 습관·주거 환경·함께하는 인연의 기운을 통해 보완할 수 있습니다. 내 원국의 여백을 탓하기보다 그 여백을 채울 때 비로소 삶의 균형이 완성된다는 사실을 기억해 보세요.`,
    featured: false,
  },
  {
    id: 'col-3',
    title: '대운(大運)의 10년 계절, 바람의 방향이 바뀔 때 준비하는 법',
    hanjaSubtitle: '大運流轉 · 인생의 계절을 읽다',
    category: '운세 이야기',
    author: '청운(靑雲) 도인',
    publishedAt: '2026.11.02',
    readTime: '4분 읽기',
    imageUrl: '/src/assets/images/col_daeun_lantern_1795454163220.jpg',
    summary:
      '사주 원국이 타고난 배라면 대운은 10년마다 바뀌는 바다의 계절풍입니다. 대운 교운기를 현명하게 건너는 기준을 소개합니다.',
    content: `사주 명리학에는 "원국보다 대운이 중요하다"는 말이 있을 정도로 10년 단위로 흐르는 대운(大運)의 영향력을 크게 봅니다. 아무리 튼튼한 배라도 맞바람이 부는 계절에는 돛을 낮추고 내실을 다져야 하며, 순풍이 불어오는 계절에는 망설이지 않고 닻을 올려야 하기 때문입니다.

특히 대운이 바뀌는 전후 1~2년은 흔히 '교운기(交運期)'라 하여, 주변 환경이나 가치관, 인간관계의 판도가 서서히 재편되는 시기입니다. 이때 갑작스러운 변화가 찾아오더라도 불안해하기보다는, 지난 10년의 묵은 짐을 내려놓고 새 계절에 맞는 옷으로 갈아입는 과정으로 바라보는 것이 좋습니다.

오늘 내 삶의 자리에서 지금 불어오는 바람이 겨울의 숨 고르기인지, 봄의 발아인지 살필 수 있다면 선택의 흔들림이 훨씬 줄어듭니다.`,
    featured: false,
  },
  {
    id: 'col-4',
    title: '근묘화실(根苗花實) — 사주 네 기둥에 담긴 인생의 네 계절',
    hanjaSubtitle: '根苗花實 · 뿌리에서 열매까지',
    category: '운세 이야기',
    author: '단청운담 편집실',
    publishedAt: '2026.10.26',
    readTime: '3분 읽기',
    imageUrl: '/src/assets/images/minhwa_plum_celadon_1795455399118.jpg',
    summary:
      '년주·월주·일주·시주는 각각 초년·청년·중년·말년을 비추는 거울입니다. 네 기둥이 엮어내는 생애의 서사를 살펴봅니다.',
    content: `사주 네 기둥을 시간의 흐름으로 풀어내는 전통 기법이 바로 근묘화실(根苗花實)입니다.

태어난 해인 년주(年柱)는 뿌리[根]로서 조상의 음덕과 유년기 환경을, 태어난 달인 월주(月柱)는 싹[苗]으로서 사회로 나아가는 청년기와 직업의 토대를 보여줍니다.

태어난 날인 일주(日柱)는 꽃[花]으로서 삶의 전성기인 중년과 배우자·가정의 중심을 뜻하며, 태어난 시간인 시주(時柱)는 열매[實]로서 말년의 결실과 자녀·후대의 인연을 비춥니다.

초년의 뿌리가 다소 거칠었더라도 일주와 시주의 기운이 따뜻하고 탄탄하다면 인생 후반으로 갈수록 빛을 발하는 대기만성형의 흐름이 열립니다. 내 사주 네 기둥이 어느 계절에 꽃을 피우도록 설계되어 있는지 천천히 음미해 보시기 바랍니다.`,
    featured: false,
  },
];
