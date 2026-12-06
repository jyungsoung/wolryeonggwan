/* 월령관(月靈館) 수익화·광고·브랜드 설정 파일
 * 실제 결제 링크(토스페이먼츠/카카오페이/래트피드/스마트스토어)나 광고 ID만 넣으면 즉시 수익화가 활성화됩니다.
 */
window.WOLRYEONG_CONFIG = {
  brandKo: '월령관',
  brandHanja: '月靈館',
  instagramHandle: '@wolryeonggwan',

  // 1. 유료 심층 비책서 (프리미엄 잠금 해제) 설정
  monetize: {
    enabled: true,
    productTitle: '2027 정미년 심층 비책서',
    productSub: '10년 대운 로드맵 · 실제 길일 캘린더 · 용신 개운 처방',
    originalPrice: '12,000원',
    priceDisplay: '4,900원',
    discountBadge: '오픈 59% 특가',

    // 실제 외부 결제 URL (예: 래트피드, 아임웹, 스마트스토어, 스트라이프 결제 링크)
    // 비워 두면 내장 결제 모달 + 테스트 미리보기 모드로 동작합니다.
    checkoutUrl: '',

    // 수동/외부 결제 구매자에게 발급할 잠금 해제 코드 (콤마로 여러 개 가능)
    unlockCodes: ['WOL2027', 'VIP2027'],

    // 배포 전/테스트용 원클릭 미리보기 해제 버튼 노출 여부 (실결제 연동 후 false로 변경)
    allowDemoUnlock: true,
  },

  // 2. 네이티브 광고 / 제휴 배너 슬롯 설정
  ads: {
    enabled: true,
    // 'custom' (자체/제휴 배너) | 'adsense' (구글 애드센스) | 'adfit' (카카오 애드핏)
    provider: 'custom',
    adsenseClient: '', // 예: 'ca-pub-XXXXXXXXXXXXXXXX'
    adsenseSlot: '',   // 예: '1234567890'
    customBanner: {
      eyebrow: 'SPONSORED · 개운 아이템',
      title: '내 용신 오행에 맞는 2027 재물 지갑·향초 보기',
      desc: '쿠팡 파트너스 · 제휴 링크를 config.js에 넣으면 이곳에 자동 연결됩니다.',
      cta: '자세히 보기 →',
      url: '', // 제휴 링크 입력 시 새 창으로 열림
    },
  },
};
