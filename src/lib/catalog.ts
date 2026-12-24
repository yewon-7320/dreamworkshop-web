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
  /** 랜딩 굿즈 카드에 쓰는 한 줄 요약 */
  summary?: string;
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
    summary: "휴대폰을 대면 동화 영화가 바로 재생돼요",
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
    summary: "낮에는 포토액자, 밤에는 잠자리 무드등",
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
    summary: "네임태그 · 압인 스티커 · 각인 컵 한 세트",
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
    summary: "아크릴 블럭 또는 패브릭 포스터",
    tags: ["8T 입체 아크릴 블럭", "패브릭 포스터 선택"],
  },
  {
    id: "hardcover-book",
    name: "하드커버 실물 동화책",
    price: 24900,
    priceNote: "24,900원",
    image: "/assets/goods-hardcover-book.jpg",
    alt: "따뜻한 원목 테이블 위에 동화 장면이 펼쳐진 정사각 하드커버 양장 동화책",
    description:
      "우리 아이 동화 영화의 핵심 장면과 이야기를 24쪽 튼튼한 양장 하드커버 책으로 엮어 드려요. 잠자리마다 손으로 넘겨 보는 평생 소장본이에요.",
    summary: "24쪽 양장 하드커버 · PDF 전자책 포함",
    tags: ["24쪽 정사각 양장본", "PDF 전자책 포함"],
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
    badgeLabel: "3분 30초 기본 극장판",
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
    id: "realistic",
    label: "실사 판타지",
    desc: "실제 사진처럼 섬세한 빛과 질감, 영화 같은 장면을 만들어요.",
    sampleImage: "/samples/pongpongi-v2-scene6.jpg",
    sampleAlt: "실사 판타지 장면 예시",
  },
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

// ---------- 3대 장르 (감성 동화 · 히어로·판타지 영화 · 재밌는 교육·훈육) ----------

export type GenreId = "story" | "hero" | "edu";

export interface GenreOption {
  id: GenreId;
  emoji: string;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  highlights: string[];
}

export const GENRES: GenreOption[] = [
  {
    id: "story",
    emoji: "✨",
    label: "감성 동화",
    shortLabel: "감성 동화",
    tagline: "아이 꿈·애착인형과 떠나는 마법 이야기",
    description:
      "포근한 그림책처럼 흐르는 마법 이야기. 아이의 꿈과 애착인형이 그대로 주인공이 돼요. ☀️ 낮 놀이 모드와 🌙 밤 자장가 모드로 언제 봐도 좋아요.",
    highlights: ["아이 꿈·애착인형 맞춤", "☀️ 낮 놀이 / 🌙 밤 자장가 모드", "수채화·파스텔 감성"],
  },
  {
    id: "hero",
    emoji: "🦸",
    label: "히어로 · 판타지 영화",
    shortLabel: "히어로",
    tagline: "슈퍼맨·로보트부터 판타지 공주·마법나라·요정까지 극장판 주인공!",
    description:
      "남아·여아 모두 열광하는 극장판 판타지. 우리 아이가 슈퍼 히어로로 변신해 악당을 물리치거나, 별빛 공주·요정이 되어 마법 왕국을 지켜요.",
    highlights: [
      "로봇 변신 합체",
      "슈퍼맨 하늘 구조대",
      "별빛 왕국의 공주",
      "구름 위 마법나라",
      "꽃요정 비밀 정원",
    ],
  },
  {
    id: "edu",
    emoji: "🦖",
    label: "재밌는 교육·훈육",
    shortLabel: "교육·훈육",
    tagline: "육아 공감 훈육·생활습관 스토리!",
    description:
      "화해·양치·수면독립·양보처럼 매일의 육아 고민을 웃음 나는 이야기로 풀어 줘요. 엄마가 공감하는 훈육 스토리예요.",
    highlights: ["꼬마 용의 화해 편지", "치카치카 세균 대작전", "혼자 자는 밤의 용기", "동생과 나누는 마음"],
  },
];

export function getGenre(id: string): GenreOption | undefined {
  return GENRES.find((genre) => genre.id === id);
}

export interface GenrePreset {
  id: string;
  genre: GenreId;
  emoji: string;
  label: string;
  /** 짧은 설명 (예: '화해·감정조절', '양치') */
  subtitle?: string;
}

export const STORY_PRESETS: GenrePreset[] = [
  {
    id: "attachment-magic",
    genre: "story",
    emoji: "🧸",
    label: "애착인형과 마법 여행",
    subtitle: "아이 꿈·애착인형과 떠나는 마법 이야기",
  },
  {
    id: "starlight-dream",
    genre: "story",
    emoji: "🌙",
    label: "별빛 꿈나라 모험",
    subtitle: "잠자리에서 떠나는 별빛 모험",
  },
  {
    id: "forest-friends",
    genre: "story",
    emoji: "🌳",
    label: "숲속 친구들과의 약속",
    subtitle: "다정한 마음이 자라는 숲속 이야기",
  },
];

export const HERO_PRESETS: GenrePreset[] = [
  {
    id: "robot-combine",
    genre: "hero",
    emoji: "🤖",
    label: "로봇 변신 합체",
    subtitle: "친구 로봇과 합체해 거대 악당을 물리쳐요",
  },
  {
    id: "superman-rescue",
    genre: "hero",
    emoji: "🦸",
    label: "슈퍼맨 하늘 구조대",
    subtitle: "하늘을 나는 슈퍼맨이 되어 아기 새를 구해요",
  },
  {
    id: "dino-ranger",
    genre: "hero",
    emoji: "🦖",
    label: "공룡 레인저 악당 물리치기",
    subtitle: "공룡 레인저로 변신해 악당을 물리쳐요",
  },
  {
    id: "princess-star",
    genre: "hero",
    emoji: "👑",
    label: "별빛 왕국의 공주",
    subtitle: "별빛 드레스를 입고 마법 지팡이로 왕국을 지키는 판타지 공주 영화",
  },
  {
    id: "magic-kingdom",
    genre: "hero",
    emoji: "🏰",
    label: "구름 위 마법나라",
    subtitle: "유니콘과 함께 구름 위 마법나라 성으로 떠나는 환상 모험",
  },
  {
    id: "fairy-garden",
    genre: "hero",
    emoji: "🧚",
    label: "꽃요정 비밀 정원",
    subtitle: "반짝이는 요정 날개를 달고 잃어버린 무지개 보석을 찾아요",
  },
];

export const EDU_PRESETS: GenrePreset[] = [
  {
    id: "mom-dragon",
    genre: "edu",
    emoji: "🐉",
    label: "꼬마 용의 화해 편지",
    subtitle: "화해·감정조절",
  },
  {
    id: "tooth-germ",
    genre: "edu",
    emoji: "🪥",
    label: "치카치카 세균 대작전",
    subtitle: "양치",
  },
  {
    id: "brave-night",
    genre: "edu",
    emoji: "🌙",
    label: "혼자 자는 밤의 용기",
    subtitle: "수면독립",
  },
  {
    id: "share-sibling",
    genre: "edu",
    emoji: "🤝",
    label: "동생과 나누는 마음",
    subtitle: "양보·우애",
  },
];

export const GENRE_PRESETS: Record<GenreId, GenrePreset[]> = {
  story: STORY_PRESETS,
  hero: HERO_PRESETS,
  edu: EDU_PRESETS,
};

export function getGenrePresets(genreId: string): GenrePreset[] {
  return GENRE_PRESETS[genreId as GenreId] ?? STORY_PRESETS;
}

export function findGenrePreset(
  genreId: string,
  idOrLabel: string
): GenrePreset | undefined {
  const list = getGenrePresets(genreId);
  const target = (idOrLabel ?? "").trim();
  if (!target) return undefined;
  return list.find((preset) => preset.id === target || preset.label === target);
}

/** 장르별 프리셋 중 기본(첫 번째) 프리셋 id */
export function defaultPresetId(genreId: string): string {
  return getGenrePresets(genreId)[0]?.id ?? "";
}

// ---------- 낮 놀이 / 밤 자장가 모드 (감성 동화) ----------

export interface StoryModeOption {
  id: string;
  emoji: string;
  label: string;
  description: string;
}

export const STORY_MODES: StoryModeOption[] = [
  {
    id: "day",
    emoji: "☀️",
    label: "낮 놀이 모드",
    description: "밝고 신나는 목소리와 화사한 색감으로 낮에 함께 놀며 봐요.",
  },
  {
    id: "lullaby",
    emoji: "🌙",
    label: "밤 자장가 모드",
    description: "잔잔한 내레이션과 따뜻한 조명으로 잠자리에서 틀어 줘요.",
  },
];

export function getStoryMode(id: string): StoryModeOption {
  return STORY_MODES.find((mode) => mode.id === id) ?? STORY_MODES[0];
}

// ---------- 영화 언어 (한국어 / 영어 동화 / 한·영 더블) ----------

export type LanguageId = "ko" | "en" | "both";

export interface LanguageOption {
  id: LanguageId;
  label: string;
  shortLabel: string;
  description: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    id: "ko",
    label: "한국어 동화",
    shortLabel: "한국어",
    description: "다정한 한국어 내레이션과 한글 자막",
  },
  {
    id: "en",
    label: "영어 동화",
    shortLabel: "영어",
    description: "아이 첫 영어 노출 — 영어 내레이션과 영어 자막",
  },
  {
    id: "both",
    label: "한·영 더블",
    shortLabel: "한·영 더블",
    description: "한국어 + 영어 두 가지 버전을 함께 받아요",
  },
];

export function getLanguage(id: string): LanguageOption {
  return LANGUAGES.find((lang) => lang.id === id) ?? LANGUAGES[0];
}

// ---------- 선물 제작권: 사진 없이 먼저 선물하는 제작권 ----------

export const GIFT_VOUCHER_BADGE = "선물 제작권";
export const GIFT_VOUCHER_TITLE = "사진 없이 먼저 선물하는 제작권";
export const GIFT_VOUCHER_SUMMARY =
  "사진이 아직 없어도 먼저 주문하고 선물 쿠폰을 받아요. 받는 분이 나중에 아이 사진을 보내면 그때 제작을 시작해요.";
export const GIFT_VOUCHER_STEPS = [
  {
    number: "01",
    title: "장르·패키지 먼저 고르기",
    description: "선물할 아이에게 어울리는 3대 장르와 패키지를 먼저 골라요.",
  },
  {
    number: "02",
    title: "사진 없이 선물 쿠폰 받기",
    description: "사진 없이 주문을 접수하면 담당자가 카카오톡으로 선물 쿠폰과 입금 안내를 보내 드려요.",
  },
  {
    number: "03",
    title: "사진 도착 후 제작 시작",
    description: "받는 분이 아이 사진과 설문을 보내 주면 캐릭터 시트부터 차근차근 제작해요.",
  },
] as const;
