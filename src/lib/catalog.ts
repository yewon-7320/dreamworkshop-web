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
      "휴대폰만 대면 우리 아이 5분 동화가 바로 재생돼요. 가방에 달고 다니는 작은 영화관, 할머니·할아버지 선물로 한 번에 통하는 인기 굿즈예요.",
    tags: ["휴대폰 태그 즉시 재생", "얼굴·이름 담은 아크릴"],
  },
  {
    id: "led-lamp",
    name: "아치형 LED 동화 무드등",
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
  includes: string[];
  includesGoods: string[];
  includesAcrylicChoice?: boolean;
}

export const PACKAGES: PackageItem[] = [
  {
    id: "movie",
    name: "동화 영화 단품",
    tagline: "가장 가볍게 시작하는 방법",
    price: 19000,
    includes: [
      "5분 맞춤 AI 동화 영상 (고화질 MP4)",
      GUARANTEE_SUMMARY,
      "AI 주인공 캐릭터 시트",
      "장면별 표정·옷차림·행동 변화",
      "내레이션·자막·배경음악",
      "가족 공유 링크 (다시 보기)",
    ],
    includesGoods: [],
  },
  {
    id: "lamp-set",
    name: "잠자리 무드등 선물 세트",
    tagline: "생일·조부모님 선물로 가장 많이 찾는 구성",
    price: 55000,
    originalPrice: 74000,
    discountLabel: "정가 74,000원 · 26% 할인",
    savingLabel: "19,000원 절약",
    recommended: true,
    includes: [
      "5분 맞춤 AI 동화 영상",
      GUARANTEE_SUMMARY,
      "아치형 LED 동화 무드등 1개 (정가 39,000원)",
      "NFC 동화 영화 키링 1개 (정가 16,000원)",
      "선물 상자 + 리본 포장",
    ],
    includesGoods: ["led-lamp", "nfc-keyring"],
  },
  {
    id: "allinone",
    name: "등원 + 소장품 올인원 팩",
    tagline: "새 학기 준비부터 방 꾸밈까지 한 번에",
    price: 59000,
    originalPrice: 78800,
    discountLabel: "정가 78,800원 · 25% 할인",
    savingLabel: "19,800원 절약",
    includes: [
      "5분 맞춤 AI 동화 영상",
      GUARANTEE_SUMMARY,
      "어린이집 등원 실용 세트 (가죽·자수 네임태그 + 방수 압인 스티커 + 각인 스테인리스 컵)",
      "8T 입체 아크릴 블럭 또는 패브릭 포스터 1개",
      "NFC 동화 영화 키링 1개 (보너스)",
      "선물 상자 + 리본 포장",
    ],
    includesGoods: ["daycare-set", "acrylic", "nfc-keyring"],
    includesAcrylicChoice: true,
  },
];

export const EXTRA_GOOD_IDS = GOODS.map((g) => g.id);

export function getPackage(id: string): PackageItem | undefined {
  return PACKAGES.find((p) => p.id === id);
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
}

export const ART_STYLES: StyleOption[] = [
  {
    id: "watercolor",
    label: "따뜻한 수채화",
    desc: "종이에 번지는 부드러운 물감, 오래 간직할 그림책 느낌이에요.",
  },
  {
    id: "pastel",
    label: "포근한 파스텔",
    desc: "몽글몽글한 색과 둥근 선, 잠자리 동화 영상에 잘 어울려요.",
  },
  {
    id: "3d",
    label: "입체 애니메이션풍",
    desc: "반짝이는 빛과 입체감, AI 모션 영상과 특히 잘 어울려요.",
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
