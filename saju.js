/* Wolryeonggwan (月靈館) Authentic Myeongri Saju Engine v4
 * Full 6-Category Engine:
 *  1. 금전·재물운 (wealth)
 *  2. 연애·결혼운 (love) — gender-aware 배우자성(관성/재성), 일지 배우자궁, 도화·합충 인연월
 *  3. 사업·직장운 (business) — 식상·관성·용신 업종, 창업/이직/동업 적성, 승부월
 *  4. 이사·변동운 (moving) — 역마살·충·인성(문서운), 이사 길월, 길방위/피할방위
 *  5. 2027 총운 (overall) — 신강/신약, 용신, 원국×정미년 합충형, 천을귀인
 *  6. 두 사람 궁합 (compatibility) — 천간합, 일지 육합/삼합/충/형/원진, 오행 상호보완도
 */
(function (root) {
  const L = typeof module !== 'undefined' && module.exports ? require('./vendor/lunar.js') : root;
  const { Solar, Lunar } = L;

  const STEMS = '甲乙丙丁戊己庚辛壬癸';
  const STEM_KO = '갑을병정무기경신임계';
  const STEM_EL = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
  const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  const BRANCH_KO = '자축인묘진사오미신유술해';
  const BRANCH_EL = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
  const BRANCH_MAIN_STEM = '癸己甲乙戊丙丁己庚辛戊壬';
  const ZODIAC = ['쥐', '소', '범', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const ZODIAC_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

  const EL_KO = { 木: '목(木)', 火: '화(火)', 土: '토(土)', 金: '금(金)', 水: '수(水)' };
  const EL_SIMPLE = { 木: '목', 火: '화', 土: '토', 金: '금', 水: '수' };
  const GENERATES = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const GENERATED_BY = { 木: '水', 火: '木', 土: '火', 金: '土', 水: '金' };
  const CONTROLS = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  const CONTROLLED_BY = { 木: '金', 火: '水', 土: '木', 金: '火', 水: '土' };

  const EL_META = {
    木: { dir: '동쪽', avoidDir: '서쪽', color: '청록·비취색', nums: '3 · 8', domain: '기획·교육·콘텐츠·디자인·성장 산업' },
    火: { dir: '남쪽', avoidDir: '북쪽', color: '적홍·자주색', nums: '2 · 7', domain: '마케팅·미디어·IT·엔터·브랜딩' },
    土: { dir: '남서·중앙', avoidDir: '동쪽', color: '황토·금빛', nums: '5 · 10', domain: '부동산·중개·플랫폼·컨설팅·자산관리' },
    金: { dir: '서쪽', avoidDir: '남쪽', color: '백금·상아색', nums: '4 · 9', domain: '금융·회계·법률·정밀기술·무역결제' },
    水: { dir: '북쪽', avoidDir: '남서쪽', color: '먹빛·남청색', nums: '1 · 6', domain: '유통·이커머스·무역·정보·AI·전략기획' },
  };

  const NOBLE_BRANCHES = {
    甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
    乙: ['子', '申'], 己: ['子', '申'],
    丙: ['亥', '酉'], 丁: ['亥', '酉'],
    壬: ['卯', '巳'], 癸: ['卯', '巳'],
    辛: ['寅', '午'],
  };

  const SAMHAP = [
    ['용띠', '원숭이띠'], ['뱀띠', '닭띠'], ['말띠', '개띠'], ['돼지띠', '양띠'],
    ['쥐띠', '원숭이띠'], ['소띠', '닭띠'], ['범띠', '개띠'], ['토끼띠', '돼지띠'],
    ['쥐띠', '용띠'], ['소띠', '뱀띠'], ['범띠', '말띠'], ['토끼띠', '양띠'],
  ];

  // 천간합 쌍
  const STEM_COMBINE = {
    甲己: '갑기합토(甲己合土)', 己甲: '갑기합토(甲己合土)',
    乙庚: '을경합금(乙庚合金)', 庚乙: '을경합금(乙庚合金)',
    丙辛: '병신합수(丙辛合水)', 辛丙: '병신합수(丙辛合水)',
    丁壬: '정임합목(丁壬合木)', 壬丁: '정임합목(丁壬合木)',
    戊癸: '무계합화(戊癸合火)', 癸戊: '무계합화(戊癸合火)',
  };

  // 지지 육합 쌍
  const SIX_COMBINE = {
    子丑: '자축합(子丑合)', 丑子: '자축합(子丑合)',
    寅亥: '인해합(寅亥合)', 亥寅: '인해합(寅亥合)',
    卯戌: '묘술합(卯戌合)', 戌卯: '묘술합(卯戌合)',
    辰酉: '진유합(辰酉合)', 酉辰: '진유합(辰酉合)',
    巳申: '사신합(巳申合)', 申巳: '사신합(巳申合)',
    午未: '오미합(午未合)', 未午: '오미합(午未合)',
  };

  // 지지 원진 쌍
  const WONJIN_SET = new Set(['子未', '未子', '丑午', '午丑', '寅酉', '酉寅', '卯申', '申卯', '辰亥', '亥辰', '巳戌', '戌巳']);

  // 삼합 그룹
  const SAMHAP_GROUPS = [
    ['申', '子', '辰'],
    ['寅', '午', '戌'],
    ['巳', '酉', '丑'],
    ['亥', '卯', '未'],
  ];

  const SHINSAL_BY_BRANCH = {
    申: { yeokma: '寅', dohwa: '酉', hwagae: '辰' },
    子: { yeokma: '寅', dohwa: '酉', hwagae: '辰' },
    辰: { yeokma: '寅', dohwa: '酉', hwagae: '辰' },
    寅: { yeokma: '申', dohwa: '卯', hwagae: '戌' },
    午: { yeokma: '申', dohwa: '卯', hwagae: '戌' },
    戌: { yeokma: '申', dohwa: '卯', hwagae: '戌' },
    巳: { yeokma: '亥', dohwa: '午', hwagae: '丑' },
    酉: { yeokma: '亥', dohwa: '午', hwagae: '丑' },
    丑: { yeokma: '亥', dohwa: '午', hwagae: '丑' },
    亥: { yeokma: '巳', dohwa: '子', hwagae: '未' },
    卯: { yeokma: '巳', dohwa: '子', hwagae: '未' },
    未: { yeokma: '巳', dohwa: '子', hwagae: '未' },
  };

  const DAY_MASTER = {
    甲: { epithet: '거목(巨木)의 기상', text: '곧게 뻗어 오르는 큰 나무의 기운입니다. 스스로 판을 짜고 주도권을 쥘 때 재물과 명예가 함께 열립니다.', loveStyle: '솔직하고 직진하는 리더형 연애. 자존심을 세워주고 함께 성장할 수 있는 파트너에게 깊게 끌립니다.' },
    乙: { epithet: '난초(蘭草)의 유연함', text: '바람에도 꺾이지 않는 덩굴과 꽃의 기운입니다. 유연한 협상과 사람·정보를 엮는 네트워킹에서 실속 있는 복이 만들어집니다.', loveStyle: '다정하고 배려 깊은 감성형 연애. 정서적 교감과 세심한 다정함을 나누는 관계에서 오래 빛납니다.' },
    丙: { epithet: '태양(太陽)의 광채', text: '세상을 밝히는 뜨거운 태양의 기운입니다. 자신을 드러내고 영향력과 인지도를 키울수록 자연스럽게 복이 따릅니다.', loveStyle: '화끈하고 밝은 직구형 연애. 숨김없이 감정을 표현하고 활력이 통하는 상대와 최고의 케미를 냅니다.' },
    丁: { epithet: '촛불(燭火)의 집중력', text: '고요한 어둠을 꿰뚫는 등불의 기운입니다. 한 분야를 깊게 파고드는 전문성과 섬세한 기획력이 흔들리지 않는 자산이 됩니다.', loveStyle: '겉은 차분하지만 속은 뜨겁고 헌신적인 타입. 내면의 진심을 알아봐 주는 깊은 대화에 마음이 열립니다.' },
    戊: { epithet: '태산(泰山)의 무게감', text: '흔들리지 않는 큰 산의 기운입니다. 묵직한 신용과 중개·부동산·장기 축적 구조에서 큰돈이 머무는 사주입니다.', loveStyle: '쉽게 흔들리지 않는 듬직한 신뢰형 연애. 한 번 마음을 주면 끝까지 책임지려 하며 안정감을 중시합니다.' },
    己: { epithet: '옥토(沃土)의 실속', text: '씨앗을 품어 열매 맺는 기름진 논밭의 기운입니다. 겉치레보다 알맹이를 챙기는 현실 감각이 탁월합니다.', loveStyle: '상대를 세심하게 챙기고 생활을 보듬는 실속형 연애. 잔잔하지만 오래가는 편안한 인연이 길합니다.' },
    庚: { epithet: '강철(鋼鐵)의 결단', text: '단단한 원석과 무쇠의 기운입니다. 결단하고 승부수를 던질 타이밍을 포착했을 때 단번에 체급이 올라갑니다.', loveStyle: '의리와 선명함을 중시하는 쿨한 연애. 밀당보다 진솔하고 똑 부러지는 파트너에게 강하게 끌립니다.' },
    辛: { epithet: '보옥(寶玉)의 안목', text: '정교하게 세공된 보석의 기운입니다. 남들이 놓치는 디테일과 프리미엄 가치를 포착해 높은 단가를 만들어냅니다.', loveStyle: '취향과 기준이 뚜렷한 세련된 연애. 감각적이고 예의를 지키는 품격 있는 상대와 인연이 깊습니다.' },
    壬: { epithet: '대해(大海)의 스케일', text: '모든 강물을 품어 흐르는 큰 바다의 기운입니다. 시장의 큰 흐름·유통·스케일이 큰 판을 읽을 때 재물이 몰려듭니다.', loveStyle: '포용력이 크고 자유로운 스케일형 연애. 구속하지 않고 서로의 세계를 존중하는 관계에서 사랑이 깊어집니다.' },
    癸: { epithet: '감로(甘露)의 지혜', text: '조용히 스며들어 만물을 적시는 단비의 기운입니다. 정보력·기획력·유연한 전략이 결정적 기회를 열어줍니다.', loveStyle: '눈치가 빠르고 섬세한 공감형 연애. 말하지 않아도 마음을 읽는 정서적 유대감을 가장 소중히 여깁니다.' },
  };

  const TEN_GOD_GROUP = {
    비견: '비겁', 겁재: '비겁',
    식신: '식상', 상관: '식상',
    편재: '재성', 정재: '재성',
    편관: '관성', 정관: '관성',
    편인: '인성', 정인: '인성',
  };

  const YEAR_READING = {
    재성: { stars: 5, baseScore: 90, title: '재물이 직접 문을 두드리는 해', text: '2027 정미년 천간의 정화(丁火)가 사주의 재물 자리에 정면으로 들어옵니다. 새로운 수입원이 열리거나 미뤄 두었던 계약·정산에서 뚜렷한 실속을 거두기 좋습니다.' },
    식상: { stars: 4, baseScore: 84, title: '실력과 아이디어가 돈으로 바뀌는 해', text: '내 안에 쌓아 둔 기술·감각·말솜씨가 수익으로 직결되는 식상운입니다. 부업, 콘텐츠, 영업, 신규 프로젝트처럼 직접 움직인 만큼 정직하게 대가가 붙습니다.' },
    관성: { stars: 4, baseScore: 78, title: '자리와 직함이 먼저 격상되는 해', text: '단기 현금보다 이름값·직위·조직 내 영향력이 먼저 올라가는 관성운입니다. 승진, 스카우트, 큰 거래처와의 공식 계약이 장기 고수익의 발판이 됩니다.' },
    인성: { stars: 3, baseScore: 74, title: '문서와 공부가 큰 자산의 씨앗이 되는 해', text: '조급한 단타보다 자격증, 부동산·계약 문서, 전문 지식처럼 오래 남는 기반을 확보할 때입니다. 올해 쥔 문서와 실력이 다음 재물운에서 몇 배로 돌아옵니다.' },
    비겁: { stars: 3, baseScore: 68, title: '버는 것보다 지키는 기술이 빛나는 해', text: '사람이 모이고 판도 커지지만 그만큼 경쟁과 지출 변수도 커지는 비겁운입니다. 충동적인 동업·보증만 선을 긋고 역할이 명확한 협업 구조를 짜면 오히려 기회가 됩니다.' },
  };

  const MONTH_TIP = {
    재성: '재물 기운이 정면으로 유입되는 달입니다. 계약·단가 협상·신규 수익원을 과감히 추진해 보세요.',
    식상: '아이디어와 실행력이 수익으로 직결됩니다. 미뤄둔 부업·제안·포트폴리오를 세상에 내놓기 좋습니다.',
    관성: '신용과 평판이 올라가는 시기입니다. 윗사람·귀인의 제안이나 공식 문서를 꼼꼼히 챙기세요.',
    인성: '잠시 호흡을 고르며 공부·전략·문서를 정비할 때입니다. 성급한 지출보다 준비와 문서 확보에 집중하세요.',
    비겁: '예상치 못한 지출이나 지인 관련 금전 변수가 생기기 쉽습니다. 보증·충동구매·무리한 확장을 경계하세요.',
  };

  const DAILY_ORACLE = {
    재성: { score: 93, tag: '재물 길일', title: '실속 있는 거래와 수확의 날', advice: '미뤄둔 견적·정산·영업 연락을 오늘 먼저 꺼내면 유리한 흐름을 잡습니다.' },
    식상: { score: 86, tag: '아이디어 길일', title: '움직인 만큼 성과가 보이는 날', advice: '가만히 기다리기보다 직접 제안하고 글·콘텐츠를 발행할수록 복이 따릅니다.' },
    관성: { score: 80, tag: '신용 상승일', title: '약속과 원칙이 나를 지켜주는 날', advice: '작은 약속을 정확히 지키는 태도가 의외의 귀인과 기회로 연결됩니다.' },
    인성: { score: 75, tag: '정비의 날', title: '정보와 휴식 속에서 답이 보이는 날', advice: '무리한 결제나 확장보다 지출 내역을 점검하고 다음 계획을 다듬어 보세요.' },
    비겁: { score: 68, tag: '지출 주의일', title: '내 것을 단단히 지켜야 하는 날', advice: '남의 시선 때문에 쓰는 돈이나 감정적 소비만 줄여도 오늘의 운은 절반 이상 이긴 셈입니다.' },
  };

  const BRANCH_REL_2027 = {
    子: { code: '자미원진(子未怨嗔)·해(害)', tone: 'caution', short: '감정 지출·오해 주의 후 하반기 수(水) 기운 반등', detail: '2027년 미토(未土)와 자수(子水)가 만나 자미원진·해가 작용합니다. 가까운 사람과의 사소한 오해나 감정 소비를 조심하면, 물 기운이 살아나는 양력 10~12월부터 막혔던 흐름이 시원하게 트입니다.' },
    丑: { code: '축미충(丑未沖) · 재물 창고 개고(開庫)', tone: 'dynamic', short: '묶여 있던 자산·일이 열리는 대변동과 개고운', detail: '2027년 미토(未)와 축토(丑)가 정면으로 부딪히는 축미충입니다. 토(土)끼리의 충은 닫혀 있던 창고를 여는 개고(開庫)로 봅니다. 이사·이직·사업 구조 개편처럼 판을 바꿀수록 잠자던 재물이 깨어납니다.' },
    寅: { code: '목생화(木生火) · 식상 발산 흐름', tone: 'good', short: '추진력과 아이디어가 판을 키우는 도약기', detail: '인목(寅木)이 정미년의 정화(丁火)를 강하게 생해 주는 흐름입니다. 품고 있던 기획·부업·사업 아이디어가 밖으로 터져 나오며, 양력 5~7월이 실행의 골든타임입니다.' },
    卯: { code: '해묘미(亥卯未) 목국 삼합(三合)', tone: 'great', short: '귀인 협업과 인맥이 재물로 엮이는 삼합운', detail: '묘목(卯)과 2027년 미토(未)가 해묘미 반합을 이룹니다. 혼자 버티던 일에 뜻밖의 조력자·거래처·인연이 붙으며, 협업과 소개에서 묵직한 성과가 나오는 해입니다.' },
    辰: { code: '진미(辰未) 토 기운 중첩 · 축적과 정리', tone: 'steady', short: '묵직한 결실 회수와 문서·자산 정비', detail: '습토인 진토(辰)와 조토인 미토(未)가 만나 토 기운이 두터워집니다. 화려한 단타보다 작년부터 공들인 일의 대금을 회수하고, 부동산·계약서 같은 장기 자산을 굳히기에 최적입니다.' },
    巳: { code: '사오미(巳午未) 남방 화국 방합', tone: 'good', short: '직관과 존재감이 커지는 브랜딩·확장기', detail: '사화(巳)와 미토(未)가 남방 화국의 기운을 끌어올립니다. 영향력·인지도·매력이 강해져 본업 외 추가 수익 파이프라인을 열기 좋습니다.' },
    午: { code: '오미합(午未合) 육합(六合)', tone: 'great', short: '가장 단단한 귀인 결속과 큰 계약·인연 성사운', detail: '말(午)과 양(未)이 만나는 육합 중 최고의 결속인 오미합입니다. 흩어졌던 노력이 하나로 뭉치며, 든든한 파트너·연인·거래처와의 결속이 단단히 자리 잡습니다.' },
    未: { code: '본명년(未未 중첩) · 화개(華蓋) 성찰', tone: 'dynamic', short: '새 판짜기와 전문성 재정비의 전환점', detail: '2027 정미년의 주인공으로서 미토가 중첩되고 화개살 기운이 강해집니다. 비효율적인 고정비·관계를 정리하고 나만의 전문 브랜드로 수익 구조를 재설계할 때 큰 전환이 일어납니다.' },
    申: { code: '화극금(火克金) 제련 · 실력 단련', tone: 'good', short: '원석이 보석으로 다듬어지는 몸값 상승운', detail: '정미년의 정화(丁火)가 신금(申金)을 정교하게 제련하는 시기입니다. 바쁘고 요구 수준이 높아지지만, 그 과정을 통과할수록 몸값·인센티브·단가가 뚜렷하게 올라갑니다.' },
    酉: { code: '정화 제련(丁火 煉金) · 정교한 보상', tone: 'good', short: '디테일과 전문 기술이 보상받는 해', detail: '보석 같은 유금(酉金)이 정미년의 따뜻한 화토 기운을 만나 가치를 인정받습니다. 완벽주의로 타이밍을 늦추지 않으면 상반기 말과 가을에 협상력이 극대화됩니다.' },
    戌: { code: '술미형(戌未刑) · 계약·금전 정밀 점검', tone: 'caution', short: '신용이 자산이 되되, 문서·지인 거래는 철저히', detail: '술토(戌)와 미토(未)가 만나는 술미형입니다. 성실히 쌓아 온 신뢰로 묵직한 제안이 들어오는 한편, 서류 한 줄이나 지인의 부탁으로 손실이 생기기 쉬우니 반드시 서면·원칙을 지키세요.' },
    亥: { code: '해묘미(亥卯未) 목국 삼합 · 화개(華蓋)', tone: 'great', short: '일·인연·재물이 함께 풀리는 상승 물결', detail: '해수(亥)와 2027년 미토(未)가 해묘미 삼합의 기운을 일으킵니다. 막혀 있던 일과 인연의 매듭이 풀리며, 양력 5~6월과 11월에 큰 기회가 열립니다.' },
  };

  const ZODIAC_2027 = [
    { zodiac: '쥐띠', hanja: '子', relation: BRANCH_REL_2027['子'].code, golden: '양력 10~12월', caution: '양력 6~7월', keyword: '자미원진 넘고 물길 트는 수확', summary: BRANCH_REL_2027['子'].detail, tip: '상반기 감정 지출·충동 구독을 정리하고, 하반기 수(水) 기운이 살아날 때 핵심 수익원에 집중하세요.' },
    { zodiac: '소띠', hanja: '丑', relation: BRANCH_REL_2027['丑'].code, golden: '양력 4월 · 9월', caution: '양력 7월', keyword: '축미충 개고(開庫) · 창고 열림', summary: BRANCH_REL_2027['丑'].detail, tip: '변화를 두려워하지 말고 묵은 자산·일 방식을 과감히 재편하면 잠자던 재물이 움직입니다.' },
    { zodiac: '범띠', hanja: '寅', relation: BRANCH_REL_2027['寅'].code, golden: '양력 5~7월', caution: '양력 8월', keyword: '목생화(木生火) 도약의 해', summary: BRANCH_REL_2027['寅'].detail, tip: '벌려둔 일 중 수익성 높은 두 가지에만 화력을 모으면 상반기 말 성과가 터집니다.' },
    { zodiac: '토끼띠', hanja: '卯', relation: BRANCH_REL_2027['卯'].code, golden: '양력 6월 · 10월', caution: '양력 9월', keyword: '해묘미(亥卯未) 삼합 귀인운', summary: BRANCH_REL_2027['卯'].detail, tip: '혼자 끙끙대지 말고 협업·소개 제안을 적극 받으세요. 거절 못 해 새는 소소한 지출만 선을 그으세요.' },
    { zodiac: '용띠', hanja: '辰', relation: BRANCH_REL_2027['辰'].code, golden: '양력 8~9월', caution: '양력 10월', keyword: '묵직한 결실 회수와 문서운', summary: BRANCH_REL_2027['辰'].detail, tip: '큰돈이 오갈 땐 구두 약속 대신 계약서와 정산 기한을 반드시 문서로 남기세요.' },
    { zodiac: '뱀띠', hanja: '巳', relation: BRANCH_REL_2027['巳'].code, golden: '양력 8~10월', caution: '양력 11월', keyword: '사오미(巳午未) 방합 전성기', summary: BRANCH_REL_2027['巳'].detail, tip: '본업 외 세컨드 수익 파이프라인을 열기 좋습니다. 과열된 단기 투기만 피하세요.' },
    { zodiac: '말띠', hanja: '午', relation: BRANCH_REL_2027['午'].code, golden: '양력 7월 · 11월', caution: '양력 12월', keyword: '오미합(午未合) 귀인 결속', summary: BRANCH_REL_2027['午'].detail, tip: '귀인이 먼저 손을 내미는 해입니다. 외형 확장보다 마진율·장기 계약을 챙기세요.' },
    { zodiac: '양띠', hanja: '未', relation: BRANCH_REL_2027['未'].code, golden: '양력 3월 · 11월', caution: '양력 1월', keyword: '정미년 본명년 · 새 판짜기', summary: BRANCH_REL_2027['未'].detail, tip: '불필요한 고정비를 도려내고 나만의 전문 브랜드·자격에 투자할수록 하반기가 단단해집니다.' },
    { zodiac: '원숭이띠', hanja: '申', relation: BRANCH_REL_2027['申'].code, golden: '양력 4~5월 · 12월', caution: '양력 2월', keyword: '정화 제련 · 몸값 상승기', summary: BRANCH_REL_2027['申'].detail, tip: '단기 성과·인센티브 운이 강합니다. 들어온 수익의 30%는 즉시 안전 계좌로 분리하세요.' },
    { zodiac: '닭띠', hanja: '酉', relation: BRANCH_REL_2027['酉'].code, golden: '양력 3~4월 · 9월', caution: '양력 3월 말', keyword: '정교한 기술의 높은 보상', summary: BRANCH_REL_2027['酉'].detail, tip: '완벽주의로 타이밍을 놓치지 말고 80% 완성 시점에 제안·협상을 걸어야 크게 얻습니다.' },
    { zodiac: '개띠', hanja: '戌', relation: BRANCH_REL_2027['戌'].code, golden: '양력 2~3월 · 6월', caution: '양력 4월', keyword: '술미형(戌未刑) 넘어 신용이 돈 되는 해', summary: BRANCH_REL_2027['戌'].detail, tip: '지인 보증·돈거래만 단호히 차단하면 오래 쌓아 온 신용이 묵직한 계약으로 돌아옵니다.' },
    { zodiac: '돼지띠', hanja: '亥', relation: BRANCH_REL_2027['亥'].code, golden: '양력 5~6월 · 11월', caution: '양력 5월 초', keyword: '해묘미(亥卯未) 재물 물결', summary: BRANCH_REL_2027['亥'].detail, tip: '기회가 눈앞에 왔을 때 망설이지 말고 상반기 안에 실행의 깃발을 꽂으세요.' },
  ];

  function tenGod(dayStem, otherStem) {
    const d = STEMS.indexOf(dayStem), o = STEMS.indexOf(otherStem);
    const de = STEM_EL[d], oe = STEM_EL[o];
    const same = d % 2 === o % 2;
    if (de === oe) return same ? '비견' : '겁재';
    if (GENERATES[de] === oe) return same ? '식신' : '상관';
    if (CONTROLS[de] === oe) return same ? '편재' : '정재';
    if (CONTROLS[oe] === de) return same ? '편관' : '정관';
    return same ? '편인' : '정인';
  }

  function pillar(label, gz, dayStem, known = true) {
    const s = gz[0], b = gz[1];
    const si = STEMS.indexOf(s), bi = BRANCHES.indexOf(b);
    return {
      label, known, hanja: gz, ko: STEM_KO[si] + BRANCH_KO[bi],
      stem: { hanja: s, ko: STEM_KO[si], el: STEM_EL[si], god: label === '일주' ? '일간(나)' : tenGod(dayStem, s) },
      branch: { hanja: b, ko: BRANCH_KO[bi], el: BRANCH_EL[bi], god: tenGod(dayStem, BRANCH_MAIN_STEM[bi]) },
    };
  }

  function toCorrectedSolar(input) {
    let solar = input.calendar === 'lunar'
      ? Lunar.fromYmd(input.y, input.leap ? -input.m : input.m, input.d).getSolar()
      : Solar.fromYmd(input.y, input.m, input.d);
    const timeKnown = input.timeKnown !== false;
    const hour = timeKnown ? input.hour : 12;
    const minute = timeKnown ? (input.minute || 0) : 0;
    const t = new Date(Date.UTC(solar.getYear(), solar.getMonth() - 1, solar.getDay(), hour, minute));
    if (timeKnown && input.kstCorrection) t.setUTCMinutes(t.getUTCMinutes() - 30);
    return {
      solar: Solar.fromYmdHms(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), 0),
      timeKnown,
    };
  }

  function evaluateStrength(pillars, dayEl) {
    const helperEls = new Set([dayEl, GENERATED_BY[dayEl]]);
    let support = 0, total = 0;
    pillars.forEach((p) => {
      if (!p.known) return;
      const isMonth = p.label === '월주', isDay = p.label === '일주';
      if (!isDay) { total += 1.0; if (helperEls.has(p.stem.el)) support += 1.0; }
      const bw = isMonth ? 3.0 : isDay ? 1.8 : 1.2;
      total += bw;
      if (helperEls.has(p.branch.el)) support += bw;
    });
    const ratio = total > 0 ? support / total : 0.5;
    const wealthEl = CONTROLS[dayEl], outputEl = GENERATES[dayEl], resourceEl = GENERATED_BY[dayEl];
    let level, hanja, summary, yongsin, yongsinReason;
    if (ratio >= 0.56) {
      level = '신강(身强)'; hanja = '身强'; yongsin = wealthEl;
      yongsinReason = `내 기운이 단단한 신강 사주이므로 기운을 밖으로 뻗어 결실로 바꾸는 재성(${EL_KO[wealthEl]})·식상(${EL_KO[outputEl]})이 용신입니다.`;
      summary = '자기 중심과 실행 체력이 강한 사주입니다. 큰 기회가 왔을 때 흔들리지 않고 판을 키울 힘이 충분합니다.';
    } else if (ratio <= 0.38) {
      level = '신약(身弱)'; hanja = '身弱'; yongsin = resourceEl;
      yongsinReason = `에너지를 외부로 많이 쓰는 신약 사주이므로 나를 돕는 인성(${EL_KO[resourceEl]})·협업(${EL_KO[dayEl]}) 기운이 용신입니다.`;
      summary = '섬세하고 감각이 예민한 사주입니다. 혼자 다 떠안기보다 문서·자격·든든한 파트너를 곁에 둘 때 복이 배로 커집니다.';
    } else {
      level = '중화(中和)'; hanja = '中和'; yongsin = wealthEl;
      yongsinReason = `치우침이 적은 중화 사주입니다. 재물 오행(${EL_KO[wealthEl]})이 들어오는 시기에 가장 깔끔하게 확장됩니다.`;
      summary = '내 힘과 외부 환경이 균형을 이룬 사주입니다. 극단적 기복이 적고 세운의 흐름을 안정적으로 흡수합니다.';
    }
    return {
      level, hanja, ratio: Math.round(ratio * 100), summary,
      yongsin, yongsinKo: EL_KO[yongsin], yongsinReason, yongsinDomain: EL_META[yongsin].domain,
    };
  }

  function analyze2027Interactions(pillars, dayStem, yearGz) {
    const yStem = yearGz[0], yBranch = yearGz[1];
    const insights = [];

    if ((NOBLE_BRANCHES[dayStem] || []).includes(yBranch)) {
      insights.push({
        badge: '천을귀인(天乙貴人)', tone: 'great',
        title: `2027 정미년은 ${STEM_KO[STEMS.indexOf(dayStem)]}(${dayStem}) 일간의 천을귀인 해`,
        text: `명리학 최고의 길성인 천을귀인이 2027년 지지(${yBranch})에 직접 들어옵니다. 결정적 순간 조력자가 나타나고 위기가 기회로 뒤바뀌는 강한 귀인운입니다.`,
      });
    }
    const knownPillars = pillars.filter((p) => p.known);
    const hasRen = knownPillars.find((p) => p.stem.hanja === '壬');
    const hasGui = knownPillars.find((p) => p.stem.hanja === '癸');
    if (yStem === '丁' && hasRen) {
      insights.push({
        badge: '정임합(丁壬合)', tone: 'great',
        title: `${hasRen.label}의 임수(壬)와 2027 정화(丁)의 천간합`,
        text: '사주 천간의 임수(壬)가 2027년 정화(丁)와 만나 목(木) 기운으로 합쳐집니다. 새로운 계약·인연·협업 제안이 자석처럼 끌려오는 해입니다.',
      });
    } else if (yStem === '丁' && hasGui) {
      insights.push({
        badge: '정계충(丁癸沖)', tone: 'dynamic',
        title: `${hasGui.label}의 계수(癸)와 2027 정화(丁)의 천간충`,
        text: '사주의 계수(癸)와 세운의 정화(丁)가 부딪히며 기존 방식에 변화가 생깁니다. 비효율적 구조나 오래 끈 관계를 정리하고 새 방향으로 전환할 때 복이 들어옵니다.',
      });
    }

    const palaceNote = [
      { p: pillars.find((p) => p.label === '일주'), role: '일지(내면·배우자궁)' },
      { p: pillars.find((p) => p.label === '월주'), role: '월지(직업·사회궁)' },
      { p: pillars.find((p) => p.label === '년주'), role: '년지(띠·외부 흐름)' },
    ];
    const seen = new Set();
    for (const { p, role } of palaceNote) {
      if (!p || !p.known) continue;
      const b = p.branch.hanja;
      if (seen.has(b)) continue;
      const rel = BRANCH_REL_2027[b];
      if (rel && ['午', '亥', '卯', '丑', '戌', '子', '未', '巳'].includes(b)) {
        seen.add(b);
        insights.push({
          badge: rel.code.split(' ')[0], tone: rel.tone,
          title: `${role} ${p.branch.ko}(${b}) × 2027 미토(未) · ${rel.code}`,
          text: rel.detail,
        });
      }
      if (insights.length >= 3) break;
    }

    const yearP = pillars.find((p) => p.label === '년주');
    if (insights.length < 2) {
      const yrRel = BRANCH_REL_2027[yearP.branch.hanja];
      insights.push({ badge: yrRel.code.split(' ')[0], tone: yrRel.tone, title: `2027 정미년과 ${ZODIAC[BRANCHES.indexOf(yearP.branch.hanja)]}띠의 조화`, text: yrRel.detail });
    }
    return insights.slice(0, 3);
  }

  /**
   * Build specialized readings for 연애(love), 사업(business), 이사(moving).
   */
  function buildCategoryReadings(ctx) {
    const { dayStem, dayEl, gender, pillars, groups, strength, months, yearGroup, yearGz } = ctx;
    const dayP = pillars.find((p) => p.label === '일주');
    const yearP = pillars.find((p) => p.label === '년주');
    const dayBranch = dayP.branch.hanja;
    const yearBranch = yearP.branch.hanja;
    const dmInfo = DAY_MASTER[dayStem];
    const shinsal = SHINSAL_BY_BRANCH[dayBranch] || SHINSAL_BY_BRANCH[yearBranch];

    // 1. 연애·결혼운 (Love)
    const spouseGroup = gender === 'male' ? '재성' : gender === 'female' ? '관성' : '재성/관성';
    const isSpouseYear = (gender === 'male' && yearGroup === '재성') || (gender === 'female' && yearGroup === '관성') || (!gender && (yearGroup === '재성' || yearGroup === '관성'));
    const spousePalaceCombine = Boolean(SIX_COMBINE[dayBranch + yearGz[1]]) || SAMHAP_GROUPS.some((g) => g.includes(dayBranch) && g.includes(yearGz[1]));
    const spousePalaceClash = (BRANCHES.indexOf(dayBranch) + 6) % 12 === BRANCHES.indexOf(yearGz[1]);
    const hasRenCombine = dayStem === '壬' && yearGz[0] === '丁';

    let loveScore = 74;
    if (isSpouseYear) loveScore += 12;
    if (spousePalaceCombine) loveScore += 10;
    if (hasRenCombine) loveScore += 8;
    if (spousePalaceClash) loveScore -= 5;
    loveScore = Math.max(62, Math.min(96, loveScore));

    // Peak love months (months hitting 도화, 일지 합, or 배우자성)
    const loveMonths = months
      .map((m) => {
        const mb = m.ganzhi[1];
        let s = 0;
        if (mb === shinsal.dohwa) s += 2.5;
        if (SIX_COMBINE[dayBranch + mb]) s += 2.2;
        if ((gender === 'male' && m.stemGroup === '재성') || (gender === 'female' && m.stemGroup === '관성') || (!gender && (m.stemGroup === '관성' || m.stemGroup === '재성'))) s += 1.8;
        return { month: m.month, ko: m.ko, score: s };
      })
      .sort((a, b) => b.score - a.score || a.month - b.month)
      .slice(0, 3)
      .sort((a, b) => a.month - b.month);

    let loveHeadline, loveSummary;
    if (spousePalaceCombine || hasRenCombine) {
      loveHeadline = '배우자궁에 합(合)이 들어오는 운명적 결속의 해';
      loveSummary = `2027 정미년이 내 배우자궁(${dayP.branch.ko}·${dayBranch})과 조화롭게 합을 이룹니다. 싱글은 소개·일터·취미에서 결이 딱 맞는 진지한 인연이 자연스럽게 연결되고, 커플은 결혼·동거·미래 약속처럼 관계가 한 단계 깊어지는 시기입니다.`;
    } else if (isSpouseYear) {
      loveHeadline = `배우자성(${spouseGroup})이 또렷하게 들어오는 연애 활성기`;
      loveSummary = `2027년 세운에 인연의 기운이 직접 떠 있어 이성에게 매력이 돋보이고 만남의 문이 넓어집니다. 다만 호감이 빨리 타오를 수 있으니 초반 3개월은 생활 리듬과 금전 가치관까지 차분히 확인하세요.`;
    } else if (spousePalaceClash) {
      loveHeadline = '묵은 감정 패턴을 정리하고 새 인연으로 넘어가는 전환기';
      loveSummary = `배우자궁에 축미충(${dayBranch}↔未)의 변동 기운이 듭니다. 애매하게 끌던 관계는 확실히 정리되고, 여행·이직·이사처럼 환경이 바뀔 때 전혀 다른 결의 신선한 인연이 찾아옵니다.`;
    } else {
      loveHeadline = '속도보다 깊은 신뢰로 인연이 단단해지는 해';
      loveSummary = `화려한 스침보다 대화가 통하고 일상을 나눌 수 있는 실속 있는 인연이 길합니다. 먼저 마음을 닫기보다 모임·지인 소개에서 2~3번 이상 천천히 만나볼수록 진가가 드러납니다.`;
    }

    const love = {
      score: loveScore,
      headline: loveHeadline,
      summary: loveSummary,
      style: dmInfo.loveStyle,
      peakMonths: loveMonths.map((x) => `${x.month}월`).join(' · '),
      spousePalace: `${dayP.branch.ko}(${dayBranch}) · ${dayP.branch.god}`,
      dohwa: `${BRANCH_KO[BRANCHES.indexOf(shinsal.dohwa)]}(${shinsal.dohwa}) 도화 기운`,
      caution: spousePalaceClash
        ? '사소한 자존심 싸움으로 말을 세게 던지지 않도록 한 템포 쉬고 대화하세요.'
        : '상대의 단점 하나에 서둘러 선 긋기보다, 내 기준 중 꼭 지켜야 할 2가지만 분명히 두세요.',
    };

    // 2. 사업·직장운 (Business / Career)
    const canBusiness = groups.식상 >= 2 || groups.재성 >= 2 || strength.hanja === '身强';
    const careerTrack = canBusiness
      ? (groups.식상 >= 2 ? '1인 브랜드·사업·부업 확장형' : '주도형 사업·영업·경영형')
      : '전문직·조직 내 핵심 승진·안정형';
    const partnershipAdvice = groups.비겁 >= 2
      ? '사주에 비겁(경쟁·동료) 기운이 있어 지분 5:5 동업은 갈등 소지가 큽니다. 프로젝트 단위 계약이나 역할·수익 배분을 서면으로 명확히 나눈 협업이 유리합니다.'
      : strength.hanja === '身弱'
        ? '혼자 모든 실무를 떠안기보다 보완 역량을 가진 파트너·외주·시스템과 함께할 때 사업 체력이 배로 올라갑니다.'
        : '독자적 의사결정권을 쥐고 작은 팀을 리드할 때 가장 높은 수익성이 나옵니다.';

    let bizScore = 76;
    if (yearGroup === '관성' || yearGroup === '식상' || yearGroup === '재성') bizScore += 11;
    if (strength.hanja === '身强' && (yearGroup === '식상' || yearGroup === '재성')) bizScore += 5;
    if ((NOBLE_BRANCHES[dayStem] || []).includes(yearGz[1])) bizScore += 4;
    bizScore = Math.max(64, Math.min(96, bizScore));

    const bizMonths = months
      .filter((m) => m.stemGroup === '관성' || m.stemGroup === '식상' || m.stemGroup === '재성')
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3)
      .sort((a, b) => a.month - b.month);

    const business = {
      score: bizScore,
      track: careerTrack,
      headline: yearGroup === '관성'
        ? '직함·평판 상승과 큰 거래처 연결의 해'
        : yearGroup === '식상'
          ? '새 아이템·부업·콘텐츠가 돈으로 터지는 해'
          : yearGroup === '재성'
            ? '매출·계약 성사율이 확 오르는 수확의 해'
            : '내실을 다지고 다음 도약의 무기를 만드는 해',
      summary: `용신(${strength.yongsinKo})과 사주 구조를 종합하면 '${EL_META[strength.yongsin].domain}' 분야가 가장 궁합이 좋습니다. 2027 정미년은 ${yearGroup} 기운이 주도하므로 ${yearGroup === '관성' ? '이직·승진·공식 자격 취득' : yearGroup === '식상' ? '신규 상품 출시·개인 브랜드·영업 확장' : yearGroup === '재성' ? '단가 인상·계약 마무리·현금흐름 확대' : '핵심 고객 유지·고정비 절감·사업 모델 고도화'}에 집중할 때 성과가 가장 큽니다.`,
      domain: EL_META[strength.yongsin].domain,
      peakMonths: bizMonths.map((m) => `${m.month}월`).join(' · ') || '양력 5월 · 9월',
      partnership: partnershipAdvice,
    };

    // 3. 이사·변동운 (Moving & Real Estate)
    const hasMoveClash = pillars.some((p) => p.known && (BRANCHES.indexOf(p.branch.hanja) + 6) % 12 === BRANCHES.indexOf(yearGz[1]));
    const hasYeokma = pillars.some((p) => p.known && p.branch.hanja === shinsal.yeokma);
    const hasDocEnergy = groups.인성 >= 1 || yearGroup === '인성';
    let moveScore = 70 + (hasMoveClash ? 14 : 0) + (hasYeokma ? 7 : 0) + (hasDocEnergy ? 7 : 0);
    moveScore = Math.max(60, Math.min(95, moveScore));

    const moveMonths = months
      .map((m) => {
        const mb = m.ganzhi[1];
        let s = m.stemGroup === '인성' ? 2.5 : m.stemGroup === '재성' ? 1.8 : 0.6;
        if (mb === shinsal.yeokma) s += 2.0;
        if (SIX_COMBINE[dayBranch + mb]) s += 1.6;
        return { month: m.month, score: s };
      })
      .sort((a, b) => b.score - a.score || a.month - b.month)
      .slice(0, 3)
      .sort((a, b) => a.month - b.month);

    const moving = {
      score: moveScore,
      intensity: hasMoveClash ? '변동수 강함 (개고·이사 적기)' : hasDocEnergy ? '문서운 상승 (계약·매매 유리)' : '안정적 이동 (신중한 선택 권장)',
      headline: hasMoveClash
        ? '공간을 바꿀수록 막힌 운이 트이는 이동·개고의 해'
        : hasDocEnergy
          ? '부동산·전월세 문서운이 깔끔하게 붙는 해'
          : '무리한 이동보다 실속 조건을 따져 옮길 해',
      summary: hasMoveClash
        ? '2027 정미년이 사주 원국과 충(沖)을 일으켜 강한 이동수·환경 변화가 들어옵니다. 집·사무실을 옮기거나 생활 동선을 바꿀수록 정체돼 있던 금전과 일의 기운이 새로 순환합니다.'
        : hasDocEnergy
          ? '사주에 문서(인성) 기운이 받쳐 주어 계약 조건이 유리하게 풀리고, 장기 거주나 자산 가치가 남는 터전을 고를 안목이 살아납니다.'
          : '큰 변동 압박은 없으나, 채광·환기가 좋고 내 용신 방위와 맞는 공간으로 옮기면 하반기 컨디션과 재물 흐름이 함께 안정됩니다.',
      bestMonths: moveMonths.map((x) => `${x.month}월`).join(' · '),
      goodDir: `${EL_META[strength.yongsin].dir} (용신 ${strength.yongsinKo} 방위)`,
      avoidDir: `${EL_META[strength.yongsin].avoidDir} · 2027 정미년 북쪽(삼살방 신중)`,
      docTip: hasDocEnergy
        ? '등기·특약·잔금 일정이 순조로우니 마음에 드는 매물이 나오면 길월에 과감히 계약을 잡으세요.'
        : '구두 약속을 피하고 임대차·매매 특약, 관리비, 수선 조항을 두 번 확인한 뒤 도장을 찍으세요.',
    };

    return { love, business, moving };
  }

  function read(input, targetYear = 2027) {
    const { solar, timeKnown } = toCorrectedSolar(input);
    const lunar = solar.getLunar();
    const ec = lunar.getEightChar();
    const dayStem = ec.getDayGan();
    const pillars = [
      pillar('시주', ec.getTime(), dayStem, timeKnown),
      pillar('일주', ec.getDay(), dayStem),
      pillar('월주', ec.getMonth(), dayStem),
      pillar('년주', ec.getYear(), dayStem),
    ];

    const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    const groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    for (const p of pillars) {
      if (!p.known) continue;
      counts[p.stem.el]++; counts[p.branch.el]++;
      if (p.label !== '일주') groups[TEN_GOD_GROUP[p.stem.god]]++;
      groups[TEN_GOD_GROUP[p.branch.god]]++;
    }

    const dayEl = STEM_EL[STEMS.indexOf(dayStem)];
    const wealthEl = CONTROLS[dayEl];
    const strength = evaluateStrength(pillars, dayEl);
    const w = groups.재성, out = groups.식상;

    let wealthType;
    if (w === 0) {
      wealthType = {
        badge: '무재(無財) · 대기만성형', title: '실력과 이름으로 돈을 부르는 그릇',
        text: `원국에 재물 기운(${EL_KO[wealthEl]})이 겉으로 드러나 있지 않은 무재 사주입니다. 돈 자체를 쫓으면 멀어지지만, 전문 기술·직위·브랜드를 세우면 큰돈이 따라오는 대기만성형입니다.`,
        habit: '단기 유행보다 검증된 나만의 수익 파이프라인 하나를 깊게 파고드세요.',
      };
    } else if (w >= 3 && strength.hanja === '身弱') {
      wealthType = {
        badge: '재다신약(財多身弱) · 협업 필수형', title: '큰돈은 보이나 체력·조력자가 열쇠인 그릇',
        text: `재물 기운(${EL_KO[wealthEl]})이 풍부해 돈 되는 기회는 잘 잡지만 혼자 감당하다 지치기 쉽습니다. 신뢰할 파트너·시스템으로 체력을 보완할 때 큰 재물이 내 것으로 남습니다.`,
        habit: '수익률 높은 핵심 1~2개만 남기고 나머지는 과감히 위임·자동화하세요.',
      };
    } else if (w >= 3) {
      wealthType = {
        badge: '재다신강(財多身强) · 큰물 회전형', title: '큰 재물을 직접 굴리고 키워내는 그릇',
        text: `재물 기운(${EL_KO[wealthEl]})도 넉넉하고 감당할 내 힘도 단단한 호명입니다. 들어온 수익을 흩어지지 않게 자산 배분만 체계화하면 크게 불어납니다.`,
        habit: '수입이 커질수록 소비를 늘리지 말고 자동 선저축·우량 자산으로 즉시 잠그세요.',
      };
    } else {
      wealthType = {
        badge: '균형 재성 · 정재 축적형', title: '들어온 복을 안정적으로 불리는 그릇',
        text: `재물 기운(${EL_KO[wealthEl]})이 알맞게 자리 잡았습니다. 꾸준한 축적과 복리 구조에서 가장 큰 자산이 만들어지는 단단한 금전 체력을 지녔습니다.`,
        habit: '정기적인 현금흐름 점검과 자동 분산 이체만 유지해도 자산 격차가 벌어집니다.',
      };
    }
    if (out >= 2) wealthType.text += ' 돈을 만드는 식상(食傷) 기운도 넉넉해 콘텐츠·부업·개인 브랜드와 궁합이 뛰어납니다.';

    const yearGz = Solar.fromYmd(targetYear, 6, 1).getLunar().getYearInGanZhiByLiChun();
    const yearGroup = TEN_GOD_GROUP[tenGod(dayStem, yearGz[0])];
    const yearBranchGroup = TEN_GOD_GROUP[tenGod(dayStem, BRANCH_MAIN_STEM[BRANCHES.indexOf(yearGz[1])])];
    const yrBase = YEAR_READING[yearGroup];

    const interactions = analyze2027Interactions(pillars, dayStem, yearGz);
    const hasNoble = (NOBLE_BRANCHES[dayStem] || []).includes(yearGz[1]);
    let scoreAdj = { 재성: 4, 식상: 3, 관성: 1, 인성: 0, 비겁: -3 }[yearBranchGroup];
    if (hasNoble) scoreAdj += 6;
    if (strength.hanja === '身弱' && (yearGroup === '인성' || yearGroup === '비겁')) scoreAdj += 7;
    if (strength.hanja === '身强' && (yearGroup === '재성' || yearGroup === '식상')) scoreAdj += 4;
    const wealthScore = Math.max(60, Math.min(97, yrBase.baseScore + scoreAdj));

    let yearText = yrBase.text;
    if (strength.hanja === '身弱' && (yearGroup === '인성' || yearGroup === '비겁')) {
      yearText += ` 특히 ${strength.level} 사주에게 2027년 ${yearGroup} 기운은 내 체력과 그릇을 키워 주는 조력자 역할을 하므로 체감 운세가 탄탄합니다.`;
    } else if (yearBranchGroup !== yearGroup) {
      yearText += ` 하반기(미토 未土 작용)로 갈수록 '${YEAR_READING[yearBranchGroup].title}'의 흐름도 함께 겹쳐 들어옵니다.`;
    }

    const yearReading = {
      ganzhi: yearGz,
      ko: STEM_KO[STEMS.indexOf(yearGz[0])] + BRANCH_KO[BRANCHES.indexOf(yearGz[1])],
      stars: wealthScore >= 88 ? 5 : wealthScore >= 76 ? 4 : 3,
      score: wealthScore,
      group: yearGroup, branchGroup: yearBranchGroup,
      title: yrBase.title, text: yearText,
    };

    const baseScoreMap = strength.hanja === '身弱'
      ? { 재성: 1.5, 식상: 0.8, 관성: 0.2, 인성: 1.4, 비겁: 0.6 }
      : { 재성: 2.1, 식상: 1.2, 관성: 0.3, 인성: 0.0, 비겁: -1.1 };

    const months = [];
    for (let m = 1; m <= 12; m++) {
      const gz = Solar.fromYmd(targetYear, m, 15).getLunar().getMonthInGanZhiExact();
      const si = STEMS.indexOf(gz[0]), bi = BRANCHES.indexOf(gz[1]);
      const sg = TEN_GOD_GROUP[tenGod(dayStem, gz[0])];
      const bg = TEN_GOD_GROUP[tenGod(dayStem, BRANCH_MAIN_STEM[bi])];
      const raw = baseScoreMap[sg] * 1.4 + baseScoreMap[bg] + ((NOBLE_BRANCHES[dayStem] || []).includes(gz[1]) ? 0.7 : 0);
      const pct = Math.max(38, Math.min(96, Math.round(64 + raw * 6.5)));
      months.push({ month: m, ganzhi: gz, ko: STEM_KO[si] + BRANCH_KO[bi], score: raw, pct, stemGroup: sg, branchGroup: bg, status: 'steady', tip: MONTH_TIP[sg] });
    }
    const ranked = months.slice().sort((a, b) => b.score - a.score || a.month - b.month);
    const golden = ranked.slice(0, 3).filter((x) => x.score > 0.5).sort((a, b) => a.month - b.month);
    const caution = ranked.slice(-2).filter((x) => x.pct < 64).sort((a, b) => a.month - b.month);
    const goldenSet = new Set(golden.map((g) => g.month));
    const cautionSet = new Set(caution.map((c) => c.month));
    months.forEach((m) => { if (goldenSet.has(m.month)) m.status = 'golden'; else if (cautionSet.has(m.month)) m.status = 'caution'; });

    const yearBranchIdx = BRANCHES.indexOf(ec.getYear()[1]);
    const clashIdx = (yearBranchIdx + 6) % 12;
    const dmInfo = DAY_MASTER[dayStem];
    const yongMeta = EL_META[strength.yongsin];
    const missingEls = Object.entries(counts).filter(([, c]) => c === 0).map(([k]) => EL_KO[k]);

    const categories = buildCategoryReadings({
      dayStem, dayEl, gender: input.gender || '', pillars, groups, strength, months, yearGroup, yearGz,
    });

    return {
      solar: solar.toYmdHms(),
      lunar: lunar.toString(),
      gender: input.gender || '',
      zodiac: ZODIAC[yearBranchIdx] + '띠',
      zodiacHanja: ZODIAC_HANJA[yearBranchIdx],
      dayMaster: {
        hanja: dayStem, ko: STEM_KO[STEMS.indexOf(dayStem)],
        el: dayEl, elKo: EL_KO[dayEl], elSimple: EL_SIMPLE[dayEl],
        epithet: dmInfo.epithet, text: dmInfo.text,
      },
      strength, interactions, pillars, counts, groups, missingEls,
      wealthEl, wealthElKo: EL_KO[wealthEl], wealthType,
      year: yearReading, golden, caution, months,
      categories,
      lucky: {
        nobleZodiacs: SAMHAP[yearBranchIdx],
        cautionZodiac: ZODIAC[clashIdx] + '띠',
        direction: yongMeta.dir, color: yongMeta.color, numbers: yongMeta.nums, domain: yongMeta.domain,
      },
      timeKnown,
    };
  }

  /**
   * 2-Person Authentic Myeongri Compatibility Engine (궁합)
   */
  function compatibility(inputA, inputB) {
    const a = read(inputA, 2027);
    const b = read(inputB, 2027);
    const sa = a.dayMaster.hanja, sb = b.dayMaster.hanja;
    const ea = a.dayMaster.el, eb = b.dayMaster.el;
    const ba = a.pillars[1].branch.hanja, bb = b.pillars[1].branch.hanja; // 일지 (배우자궁)
    const ya = a.pillars[3].branch.hanja, yb = b.pillars[3].branch.hanja; // 년지 (띠)

    let score = 70;
    const points = [];

    // 1. 천간합 / 상생 / 비화 / 상극 (정신적·가치관 궁합)
    const stemComb = STEM_COMBINE[sa + sb];
    if (stemComb) {
      score += 14;
      points.push({ badge: stemComb, tone: 'great', title: '천간합(天干合) · 자석처럼 끌리는 천생 케미', text: `${a.dayMaster.ko}(${sa}) 일간과 ${b.dayMaster.ko}(${sb}) 일간이 정통 천간합을 이룹니다. 처음 만나도 묘하게 말이 잘 통하고, 서로를 자연스럽게 챙기며 오래 이끌어 주는 드문 인연입니다.` });
    } else if (GENERATES[ea] === eb || GENERATES[eb] === ea) {
      score += 9;
      const giver = GENERATES[ea] === eb ? (inputA.nickname || '첫 번째 분') : (inputB.nickname || '두 번째 분');
      points.push({ badge: '오행 상생(相生)', tone: 'great', title: '서로의 에너지를 살려 주는 상생 궁합', text: `${EL_KO[ea]}과 ${EL_KO[eb]}이 자연스럽게 생(生)하는 구조입니다. ${giver} 쪽이 먼저 힘을 보태며 관계가 부드럽게 굴러가고, 함께할수록 심리적 안정감이 커집니다.` });
    } else if (ea === eb) {
      score += 4;
      points.push({ badge: '비화(比和) · 친구 같은 결', tone: 'steady', title: '비슷한 리듬과 코드가 통하는 동반자 궁합', text: `두 분 모두 ${EL_KO[ea]} 기운이라 취향과 속도감이 비슷합니다. 편안한 친구처럼 지내되, 자존심이 부딪힐 때 먼저 한 발 물러서는 규칙만 세우면 오래갑니다.` });
    } else {
      score -= 2;
      points.push({ badge: '상극(相克) · 자극과 균형', tone: 'dynamic', title: '다름이 매력이 되는 긴장감 있는 궁합', text: `${EL_KO[ea]}과 ${EL_KO[eb]}은 서로 다른 시선을 가졌습니다. 초반엔 끌림이 강하지만 생활 습관 차이로 부딪히기 쉬우니, 상대 방식을 내 기준으로 고치려 하지 않는 것이 핵심입니다.` });
    }

    // 2. 일지 (속궁합·현실 생활 궁합)
    const bComb = SIX_COMBINE[ba + bb];
    const bSamhap = ba !== bb && SAMHAP_GROUPS.some((g) => g.includes(ba) && g.includes(bb));
    const bClash = (BRANCHES.indexOf(ba) + 6) % 12 === BRANCHES.indexOf(bb);
    const bWonjin = WONJIN_SET.has(ba + bb);

    if (bComb) {
      score += 12;
      points.push({ badge: `일지 ${bComb}`, tone: 'great', title: '생활·속궁합이 빈틈없이 맞는 육합', text: `두 사람의 일지(${ba}·${bb})가 ${bComb}을 이룹니다. 함께 살거나 오랜 시간을 붙어 있어도 피로감이 적고, 현실적인 생활 감각과 속마음이 깊게 통합니다.` });
    } else if (bSamhap) {
      score += 9;
      points.push({ badge: '일지 삼합(三合)', tone: 'great', title: '같은 목표를 향해 시너지가 폭발하는 궁합', text: `일지(${ba}·${bb})가 삼합 반합을 이루어 연애뿐 아니라 결혼 후 재산 형성이나 공동 목표를 이룰 때 호흡이 탁월합니다.` });
    } else if (bClash) {
      score -= 8;
      points.push({ badge: `일지 충(${ba}${bb}沖)`, tone: 'caution', title: '강한 끌림과 생활 리듬 충돌이 공존', text: `일지끼리 부딪히는 구조라 첫인상 끌림은 강렬하지만, 사소한 습관·말투에서 불꽃이 튀기 쉽습니다. 각자의 개인 시간과 공간을 존중해 주면 오히려 오래 유지됩니다.` });
    } else if (bWonjin) {
      score -= 6;
      points.push({ badge: `일지 원진(${ba}${bb})`, tone: 'caution', title: '애증이 교차하기 쉬운 섬세한 궁합', text: `가까울수록 기대치가 커져 서운함이 쌓이기 쉬운 원진 기운입니다. 속으로 삭히지 말고 원하는 바를 담백하게 말로 표현하는 습관이 관계를 지킵니다.` });
    } else {
      score += 3;
      points.push({ badge: '일지 평온', tone: 'steady', title: '큰 갈등 없이 잔잔하게 쌓이는 생활 궁합', text: `두 사람의 배우자궁(${ba}·${bb}) 사이에 날카로운 충돌이 없어, 시간이 지날수록 편안한 일상과 신뢰가 차곡차곡 쌓이는 구조입니다.` });
    }

    // 3. 오행 상호 보완도 (내 부족/용신 오행을 상대가 채워주는지!)
    const bHelpsA = b.counts[a.strength.yongsin] >= 2;
    const aHelpsB = a.counts[b.strength.yongsin] >= 2;
    if (bHelpsA && aHelpsB) {
      score += 8;
      points.push({ badge: '쌍방 용신 보완', tone: 'great', title: '서로의 부족한 복을 채워 주는 귀인 인연', text: `두 분이 서로의 용신 오행(${a.strength.yongsinKo} ↔ ${b.strength.yongsinKo})을 넉넉히 품고 있습니다. 만나고 난 뒤 일과 재물 흐름이 함께 좋아지는 귀한 상호 보완 궁합입니다.` });
    } else if (bHelpsA || aHelpsB) {
      score += 4;
      const helper = bHelpsA ? (inputB.nickname || '상대방') : (inputA.nickname || '나');
      const elNeeded = bHelpsA ? a.strength.yongsinKo : b.strength.yongsinKo;
      points.push({ badge: '용신 보완', tone: 'good', title: `${helper}이(가) 귀인 역할을 하는 보완 궁합`, text: `${helper}의 사주에 필요한 ${elNeeded} 기운이 넉넉히 자리해, 함께할수록 심리적 안정과 현실적 운기가 한층 부드러워집니다.` });
    }

    // 4. 띠(년지) 보너스
    if (SIX_COMBINE[ya + yb] || (ya !== yb && SAMHAP_GROUPS.some((g) => g.includes(ya) && g.includes(yb)))) score += 3;
    score = Math.max(54, Math.min(98, score));

    const grade = score >= 90 ? '천생 귀인 궁합' : score >= 82 ? '단단한 상생 궁합' : score >= 73 ? '서로 맞춰가는 성장 궁합' : '다름을 존중해야 빛나는 궁합';

    return {
      score, grade,
      personA: { name: inputA.nickname || '첫 번째 분', zodiac: a.zodiac, dm: `${a.dayMaster.hanja}(${a.dayMaster.ko}${a.dayMaster.elSimple})`, yongsin: a.strength.yongsinKo, dayPillar: a.pillars[1].ko },
      personB: { name: inputB.nickname || '두 번째 분', zodiac: b.zodiac, dm: `${b.dayMaster.hanja}(${b.dayMaster.ko}${b.dayMaster.elSimple})`, yongsin: b.strength.yongsinKo, dayPillar: b.pillars[1].ko },
      points,
      areas: {
        love: score >= 84 ? '감정 교류와 설렘이 자연스럽게 이어지며 오래갈수록 깊어집니다.' : '표현 방식의 차이를 인정하고 작은 감사 표현을 자주 나누면 애정도가 확 올라갑니다.',
        money: (bHelpsA || aHelpsB) ? '함께 지출 계획을 세우거나 공동 저축을 할수록 재물이 잘 모이는 합입니다.' : '돈 관리 역할(수입·저축·지출)을 명확히 나누어 투명하게 공유하는 것이 길합니다.',
        business: (bSamhap || stemComb) ? '사업·부업 파트너로도 호흡이 훌륭해 시너지가 크게 납니다.' : '일과 사적인 감정을 분리해 역할을 문서로 나누면 좋은 협업이 가능합니다.',
      },
    };
  }

  function readDaily(input, date = new Date()) {
    const { solar } = toCorrectedSolar(input);
    const ec = solar.getLunar().getEightChar();
    const dayStem = ec.getDayGan();
    const todaySolar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const todayGz = todaySolar.getLunar().getDayInGanZhi();
    const sg = TEN_GOD_GROUP[tenGod(dayStem, todayGz[0])];
    const bg = TEN_GOD_GROUP[tenGod(dayStem, BRANCH_MAIN_STEM[BRANCHES.indexOf(todayGz[1])])];
    const base = DAILY_ORACLE[sg];
    const isNobleDay = (NOBLE_BRANCHES[dayStem] || []).includes(todayGz[1]);
    const adj = { 재성: 4, 식상: 2, 관성: 1, 인성: 0, 비겁: -4 }[bg] + (isNobleDay ? 5 : 0);
    const score = Math.max(58, Math.min(98, base.score + adj));
    const si = STEMS.indexOf(todayGz[0]), bi = BRANCHES.indexOf(todayGz[1]);
    const luckyHours = ['오전 9시 ~ 11시', '오전 11시 ~ 오후 1시', '오후 1시 ~ 3시', '오후 3시 ~ 5시', '오후 5시 ~ 7시'];
    const wealthEl = CONTROLS[STEM_EL[STEMS.indexOf(dayStem)]];

    return {
      dateLabel: `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`,
      todayGz, todayKo: STEM_KO[si] + BRANCH_KO[bi],
      dayMaster: `${dayStem}(${STEM_KO[STEMS.indexOf(dayStem)]})`,
      score, tag: isNobleDay ? '천을귀인 길일' : base.tag,
      title: base.title,
      advice: isNobleDay ? `오늘은 천을귀인이 들어오는 귀한 날입니다. ${base.advice}` : base.advice,
      luckyHour: luckyHours[(si + bi) % luckyHours.length],
      luckyColor: EL_META[wealthEl].color,
      luckyDir: EL_META[wealthEl].dir,
    };
  }

  function getZodiacFacts2027(zodiacName) {
    const idx = ZODIAC.findIndex((z) => z + '띠' === zodiacName || z === zodiacName);
    if (idx < 0) throw new Error(`Unknown zodiac: ${zodiacName}`);
    const branch = BRANCHES[idx];
    const rel = BRANCH_REL_2027[branch];
    const zInfo = ZODIAC_2027[idx];
    const shinsal = SHINSAL_BY_BRANCH[branch];

    const cohorts = [];
    for (let y = 1968; y <= 2004; y++) {
      const gz = Solar.fromYmd(y, 6, 1).getLunar().getYearInGanZhiByLiChun();
      if (gz[1] === branch) {
        const stem = gz[0];
        const stemKo = STEM_KO[STEMS.indexOf(stem)] + BRANCH_KO[idx];
        const yearTenGod = tenGod(stem, '丁');
        const hasNoble = (NOBLE_BRANCHES[stem] || []).includes('未');
        cohorts.push({ year: y, ganzhi: `${stemKo}(${gz})생`, vs2027: `${yearTenGod}운${hasNoble ? ' + 천을귀인' : ''}` });
      }
    }

    const monthNames = [];
    for (let m = 1; m <= 12; m++) {
      const mgz = Solar.fromYmd(2027, m, 15).getLunar().getMonthInGanZhiExact();
      monthNames.push(`${m}월:${STEM_KO[STEMS.indexOf(mgz[0])]}${BRANCH_KO[BRANCHES.indexOf(mgz[1])]}(${mgz})`);
    }

    return {
      zodiac: zInfo.zodiac,
      branch: `${BRANCH_KO[idx]}(${branch})`,
      targetYear: '2027 정미년(丁未年 · 붉은 양의 해)',
      relation2027: rel.code,
      relationSummary: rel.detail,
      goldenMonths: zInfo.golden,
      cautionMonths: zInfo.caution,
      nobleZodiacs: SAMHAP[idx],
      cautionZodiac: ZODIAC[(idx + 6) % 12] + '띠',
      shinsal: {
        yeokma: `${BRANCH_KO[BRANCHES.indexOf(shinsal.yeokma)]}(${shinsal.yeokma})`,
        dohwa: `${BRANCH_KO[BRANCHES.indexOf(shinsal.dohwa)]}(${shinsal.dohwa})`,
        hwagae: `${BRANCH_KO[BRANCHES.indexOf(shinsal.hwagae)]}(${shinsal.hwagae})`,
      },
      cohorts: cohorts.slice(-3),
      actionTip: zInfo.tip,
      yearMonthPillars2027: monthNames,
    };
  }

  /**
   * Premium Deep Report Engine (10-Year Roadmap 2026~2035 + Real 2027 Auspicious Dates + Custom Rituals)
   */
  function readPremium(input, targetYear = 2027) {
    const r = read(input, targetYear);
    const dayStem = r.dayMaster.hanja;
    const dayBranch = r.pillars[1].branch.hanja;
    const nobleSet = new Set(NOBLE_BRANCHES[dayStem] || []);

    // 1. 10-Year Roadmap (2026..2035)
    const decade = [];
    for (let y = 2026; y <= 2035; y++) {
      const gz = Solar.fromYmd(y, 6, 1).getLunar().getYearInGanZhiByLiChun();
      const si = STEMS.indexOf(gz[0]), bi = BRANCHES.indexOf(gz[1]);
      const sg = TEN_GOD_GROUP[tenGod(dayStem, gz[0])];
      const bg = TEN_GOD_GROUP[tenGod(dayStem, BRANCH_MAIN_STEM[bi])];
      let sc = YEAR_READING[sg].baseScore + ({ 재성: 4, 식상: 3, 관성: 1, 인성: 0, 비겁: -3 }[bg]);
      if (nobleSet.has(gz[1])) sc += 5;
      if (r.strength.hanja === '身弱' && (sg === '인성' || sg === '비겁')) sc += 6;
      sc = Math.max(60, Math.min(97, sc));
      const phase = sc >= 88 ? '황금기' : sc >= 80 ? '상승기' : sc >= 72 ? '축적기' : '정비기';
      decade.push({
        year: y,
        ko: STEM_KO[si] + BRANCH_KO[bi],
        ganzhi: gz,
        group: sg,
        score: sc,
        phase,
        isNoble: nobleSet.has(gz[1]),
      });
    }
    const peakYear = decade.slice().sort((a, b) => b.score - a.score || a.year - b.year)[0];

    // 2. Real 2027 Auspicious Dates (천을귀인일 + 일지 육합일, 1 per bi-month across 2027)
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const luckyDates = [];
    for (let m = 1; m <= 12; m += 2) {
      let best = null;
      for (let d = 5; d <= 26; d++) {
        const s = Solar.fromYmd(targetYear, m, d);
        const gz = s.getLunar().getDayInGanZhi();
        const sg = TEN_GOD_GROUP[tenGod(dayStem, gz[0])];
        const isNoble = nobleSet.has(gz[1]);
        const isCombine = Boolean(SIX_COMBINE[dayBranch + gz[1]]);
        const pts = (isNoble ? 3 : 0) + (isCombine ? 2.5 : 0) + (sg === '재성' ? 2 : sg === '식상' ? 1.2 : 0);
        if (!best || pts > best.pts) {
          const si = STEMS.indexOf(gz[0]), bi = BRANCHES.indexOf(gz[1]);
          const wd = weekdays[new Date(Date.UTC(targetYear, m - 1, d)).getUTCDay()];
          best = {
            pts,
            date: `${m}월 ${d}일 (${wd})`,
            gz: `${STEM_KO[si]}${BRANCH_KO[bi]}(${gz})일`,
            tag: isNoble ? '천을귀인 길일' : isCombine ? '육합 결속일' : '재성 수확일',
            use: isNoble ? '중요 계약 · 면접 · 귀인 미팅' : isCombine ? '고백 · 합의 · 동업 조율' : '매매 · 정산 · 신규 런칭',
          };
        }
      }
      if (best) luckyDates.push(best);
    }

    // 3. 3 Custom 개운(開運) Prescriptions
    const yong = r.strength.yongsin;
    const rituals = [
      {
        title: `용신 ${EL_KO[yong]} 기운 채우기`,
        text: `매일 쓰는 지갑·휴대폰 배경·업무 공간에 ${EL_META[yong].color} 포인트를 두고, 중요한 결정이나 책상 배치는 '${EL_META[yong].dir}'을 향하면 집중력과 재물 결단력이 살아납니다.`,
      },
      {
        title: `${r.strength.level} 맞춤 현금흐름 루틴`,
        text: r.strength.hanja === '身弱'
          ? '체력이 떨어질 때 충동 지출과 잘못된 계약이 들어옵니다. 수면·운동 루틴을 고정하고, 큰 금전 결정은 반드시 신뢰하는 조력자 1명과 상의한 뒤 실행하세요.'
          : '추진력이 강해 한 번에 크게 베팅하기 쉽습니다. 수입이 들어오는 당일 30%를 별도 안전 계좌로 자동 이체해 두면 2027년 말 잔고가 완전히 달라집니다.',
      },
      {
        title: '2027 정미년 핵심 경계 수칙',
        text: `2027년은 화토(丁未)의 열기가 강한 해입니다. 감정이 달아오른 밤 시간대 결제·투자·연락을 피하고, 중요한 계약은 위 천을귀인 길일에 서면으로 마무리하세요.`,
      },
    ];

    return { decade, peakYear, luckyDates, rituals };
  }

  const api = { read, readPremium, compatibility, readDaily, getZodiacFacts2027, tenGod, EL_KO, ZODIAC_2027 };
  root.Saju = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
