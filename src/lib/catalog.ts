// 꿈결공방 — 공용 카탈로그(패키지·굿즈·설문 선택지).
// 클라이언트와 서버 양쪽에서 안전하게 import 할 수 있는 순수 데이터 모듈입니다.

export const ORDER_STATUSES = [
  "주문접수",
  "캐릭터시트",
  "영상제작",
  "굿즈발주",
  "배송완료",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export interface GoodsItem {
  id: string;
  name: string;
  price: number;
  priceNote: string;
  image: string;
  alt: string;
  description: string;
  tags: string[];
}

// ---------- 수정 보장 · 단체주문 배지 ----------
export const FACE_REDRAW_GUARANTEE = 10;
export const GUARANTEE_SUMMARY =
  "주인공 얼굴·표정 10회 수정 보장 · 대사/자막 무제한 수정";
export const GUARANTEE_PILLS = [
  { id: "face", label: "주인공 얼굴·표정 10회 수정 보장" },
  { id: "script", label: "대사/자막 무제한 수정" },
] as const;
export const GROUP_ORDER_NOTE =
  "어린이집·유치원 20편 이상 단체 제작 지원";

// ---------- 공통 품질 기준 (모든 유료 상품 동일) ----------
export const QUALITY_STANDARD = [
  "정지화면 0 · 올모션",
  "전진 트래킹 카메라",
  "아이 얼굴 100% 반영",
  "매번 새로운 오프닝",
] as const;
export const QUALITY_STANDARD_SUMMARY =
  "정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝";

// ---------- 무료 캐릭터 체험 (0원 · 1인 1회) ----------
export const FREE_PREVIEW_PACKAGE_ID = "free_preview";

// ---------- 조연(최대 3명) ----------
export const SUPPORT_CAST_MAX = 3;
export interface SupportCastOption {
  id: string;
  role: string;
  emoji: string;
}
export const SUPPORT_CAST_PRESETS: SupportCastOption[] = [
  { id: "mom", role: "엄마", emoji: "👩" },
  { id: "dad", role: "아빠", emoji: "👨" },
  { id: "sibling", role: "동생/형·누나", emoji: "🧒" },
  { id: "pet", role: "반려동물", emoji: "🐶" },
  { id: "friend", role: "단짝 친구", emoji: "🧑‍🤝‍🧑" },
];

export const GOODS: GoodsItem[] = [
  {
    id: "nfc-keyring",
    name: "NFC 동화 영화 키링",
    price: 16000,
    priceNote: "16,000원~",
    image: "/assets/goods-nfc-keyring.jpg",
    alt: "아이의 동화 장면이 담긴 NFC 동화 영화 키링",
    description:
      "휴대폰만 대면 우리 아이 동화 영화가 바로 재생돼요. 가방에 달고 다니는 작은 영화관, 할머니·할아버지 선물로 한 번에 통하는 인기 굿즈예요.",
    tags: ["휴대폰 태그 즉시 재생", "얼굴·이름 담은 아크릴"],
  },
  {
    id: "led-lamp",
    name: "아크릴 LED 동화 무드등",
    price: 39000,
    priceNote: "39,000원~",
    image: "/assets/goods-led-lamp.jpg",
    alt: "원목 받침 위에서 따뜻한 불빛이 켜진 아치형 LED 동화 무드등",
    description:
      "우리 아이 동화 장면이 잠자리마다 따뜻하게 켜지는 원목 받침 무드등. 낮에는 포토액자, 밤에는 잠자리 수면 무드등으로 가장 많이 찾아요.",
    tags: ["10×18.5cm 아치 아크릴", "원목 받침 · USB LED"],
  },
  {
    id: "daycare-set",
    name: "어린이집 등원 실용 세트",
    price: 26900,
    priceNote: "26,900원",
    image: "/assets/goods-daycare-set.jpg",
    alt: "가죽 네임태그, 방수 압인 스티커, 각인 스테인리스 컵으로 구성된 등원 세트",
    description:
      "가죽·자수 네임태그, 방수 압인 스티커, 각인 스테인리스 컵까지 한 번에. 새 학기마다 다시 찾는 실용 구성이에요.",
    tags: ["3종 한 세트", "매 학기 재구매"],
  },
  {
    id: "acrylic",
    name: "8T 입체 아크릴 블럭 / 패브릭 포스터",
    price: 16900,
    priceNote: "16,900원~",
    image: "/assets/goods-acrylic-block.jpg",
    alt: "아이와 단짝 캐릭터가 담긴 8T 입체 아크릴 블럭",
    description:
      "아이와 단짝 캐릭터를 방에 오래 세워 두는 소장 인테리어. 8T 입체 아크릴 블럭 또는 패브릭 포스터로 골라요.",
    tags: ["8T 입체 아크릴 블럭", "패브릭 포스터 선택"],
  },
];

export interface PackageItem {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  savingLabel?: string;
  recommended?: boolean;
  badgeLabel?: string;
  includes: string[];
  includesGoods: string[];
  includesAcrylicChoice?: boolean;
}

// 무료 캐릭터 체험은 가격표 카드가 아니라 별도 퍼널(/preview)로 안내합니다.
// 주문 저장·검증에서는 다른 패키지와 같은 규격(PackageItem)으로 다뤄요.
export const FREE_PREVIEW_PACKAGE: PackageItem = {
  id: FREE_PREVIEW_PACKAGE_ID,
  name: "무료 캐릭터 체험 (0원)",
  tagline: "사진 한 장으로 우리 아이 캐릭터 포스터 1장 미리보기",
  price: 0,
  includes: [
    "워터마크 포함 캐릭터 포스터 1장 미리보기",
    "연락처당 1회 무료 체험",
    "아이 이름 · 화풍 · 꿈/좋아하는 소재 반영",
  ],
  includesGoods: [],
};

// 러닝타임과 굿즈 구성으로만 가격을 나눕니다. 품질 기준은 모두 동일해요.
export const PACKAGES: PackageItem[] = [
  {
    id: "mini_movie",
    name: "미니 동화 영화",
    tagline: "가볍게 시작하는 1분 30초 완결편",
    price: 9900,
    includes: [
      "올모션 1분 30초 완결편",
      "캐릭터 시트 포함",
      ...QUALITY_STANDARD,
      "내레이션 · 자막 · 배경음악",
    ],
    includesGoods: [],
  },
  {
    id: "full_movie",
    name: "풀 장편 영화",
    tagline: "3분 30초 극장판 장편",
    price: 19900,
    recommended: true,
    badgeLabel: "추천 · 인기",
    includes: [
      "올모션 3분 30초 극장판 장편",
      "고화질 캐릭터 시트",
      "대사 무제한 수정",
      "얼굴 10회 수정 보장",
      ...QUALITY_STANDARD,
    ],
    includesGoods: [],
  },
  {
    id: "gift_set",
    name: "잠자리 무드등 선물 세트",
    tagline: "풀 장편 영화 + 무드등 + NFC 키링",
    price: 39000,
    originalPrice: 74900,
    discountLabel: "정가 74,900원 · 48% 할인",
    savingLabel: "35,900원 절약",
    includes: [
      "풀 장편 영화 (올모션 3분 30초)",
      "아크릴 LED 무드등 1개 (정가 39,000원)",
      "NFC 동화 영화 키링 1개 (정가 16,000원)",
      "고화질 캐릭터 시트 · 대사 무제한 수정 · 얼굴 10회 수정 보장",
      ...QUALITY_STANDARD,
      "선물 상자 + 리본 포장",
    ],
    includesGoods: ["led-lamp", "nfc-keyring"],
  },
];

export const EXTRA_GOOD_IDS = GOODS.map((g) => g.id);

export function getPackage(id: string): PackageItem | undefined {
  if (id === FREE_PREVIEW_PACKAGE.id) return FREE_PREVIEW_PACKAGE;
  return PACKAGES.find((p) => p.id === id);
}

export function isFreePreviewPackage(id: string): boolean {
  return id === FREE_PREVIEW_PACKAGE_ID;
}

export function getGoods(id: string): GoodsItem | undefined {
  return GOODS.find((g) => g.id === id);
}

export function formatWon(value: number): string {
  return `${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}원`;
}

export function priceOrder(packageId: string, extraGoods: string[]): number | null {
  const pkg = getPackage(packageId);
  if (!pkg) return null;
  let total = pkg.price;
  for (const id of extraGoods) {
    const g = getGoods(id);
    if (!g) return null;
    total += g.price;
  }
  return total;
}

export function needsAcrylicChoice(packageId: string, extraGoods: string[]): boolean {
  const pkg = getPackage(packageId);
  if (pkg?.includesAcrylicChoice) return true;
  return extraGoods.includes("acrylic");
}

// ---------- 설문 선택지 ----------

export const PERSONALITY_OPTIONS = [
  "호기심 많음",
  "수줍음",
  "씩씩함",
  "상상력 풍부",
  "다정함",
  "장난꾸러기",
  "끈기 있는",
  "잘 웃는",
];

export const INTEREST_OPTIONS = [
  "공룡",
  "우주",
  "바다",
  "자동차",
  "마법",
  "강아지",
  "요정",
  "음악",
];

export const HABIT_OPTIONS = [
  "편식 극복",
  "양치질 습관",
  "동생과 사이좋게 지내기",
  "스스로 옷 입기",
  "규칙적인 잠자리",
  "화내지 않고 말하기",
];

export const DREAM_OPTIONS = [
  "우주비행사",
  "공룡학자",
  "요리사",
  "그림 작가",
  "선생님",
  "소방관",
];

export interface CompanionTypeOption {
  id: string;
  label: string;
  desc: string;
  examples: string[];
}

export const COMPANION_TYPES: CompanionTypeOption[] = [
  {
    id: "animal",
    label: "좋아하는 동물",
    desc: "예: 아기 공룡, 아기 토끼, 강아지",
    examples: ["별이", "몽실이", "콩이"],
  },
  {
    id: "royal",
    label: "공주 · 왕자 친구",
    desc: "예: 숲속 작은 공주, 별빛 왕자님",
    examples: ["루나", "아리", "별님"],
  },
  {
    id: "object",
    label: "애착 사물 의인화",
    desc: "예: 말하는 애착이불, 춤추는 노란 장화",
    examples: ["이불이", "장화짱", "베개님"],
  },
];

export interface StyleOption {
  id: string;
  label: string;
  desc: string;
  sampleImage?: string;
  sampleAlt?: string;
}

export const ART_STYLES: StyleOption[] = [
  {
    id: "pastel",
    label: "포근한 파스텔",
    desc: "몽글몽글한 색과 둥근 선, 잠자리 동화에 잘 어울려요.",
    sampleImage: "/samples/pongpongi-character-sheet.png",
    sampleAlt: "포근한 파스텔 화풍 예시",
  },
  {
    id: "3d",
    label: "입체 애니메이션풍",
    desc: "반짝이는 빛과 입체감, AI 모션 영상과 특히 잘 어울려요.",
    sampleImage: "/samples/geumdong-character-sheet.png",
    sampleAlt: "입체 애니메이션풍 예시",
  },
  {
    id: "realistic",
    label: "실사 판타지",
    desc: "실제 사진처럼 섬세한 빛과 질감, 영화 같은 장면을 만들어요.",
    sampleImage: "/samples/pongpongi-v2-scene6.png",
    sampleAlt: "실사 판타지 장면 예시",
  },
  {
    id: "classic",
    label: "클래식 동화",
    desc: "오래된 그림책처럼 고전적이고 차분한 색감이에요.",
    sampleImage: "/samples/classic-storybook.jpg",
    sampleAlt: "클래식 동화 화풍 예시",
  },
];

export const VOICE_OPTIONS = [
  "다정한 엄마 목소리",
  "신나는 이야기꾼",
  "차분한 아빠 목소리",
  "또박또박 아나운서",
];

export const ACRYLIC_TYPES = ["블럭", "포스터"] as const;
export type AcrylicType = (typeof ACRYLIC_TYPES)[number];

export const AGE_OPTIONS = ["1세", "2세", "3세", "4세", "5세", "6세", "7세", "8세", "9세", "10세"];
export const GENDER_OPTIONS = ["여자아이", "남자아이", "선택 안 함"];
