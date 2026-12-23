// 3대 장르별 파스텔·비비드 포인트 테마 + 생생한 썸네일·카피 (랜딩 · 무료체험 · 주문서 공용).
// Tailwind JIT가 스캔할 수 있도록 클래스는 모두 완전한 문자열 리터럴로 둡니다.

import type { GenreId } from "@/lib/catalog";

export interface GenreTheme {
  /** 장르 카드 상단 그라데이션 바 */
  bar: string;
  /** 카드 기본(비선택) 표면 */
  cardIdle: string;
  /** 카드 선택 표면 */
  cardActive: string;
  /** 선택 시 선명한 컬러 링 */
  ring: string;
  /** 컬러 그림자 */
  shadow: string;
  /** 작은 뱃지 (예: 여아·감성) */
  tag: string;
  /** 카드 썸네일 이미지 (16:9 생생한 그림) */
  image: string;
  imageAlt: string;
  /** 썸네일 위 스티커 라벨 */
  sticker: string;
  /** 강조 아이콘 원형 배경 */
  iconBubble: string;
  /** 포인트 텍스트 색 */
  accentText: string;
  /** 하이라이트 칩 */
  chip: string;
  /** 프리셋 선택 표면 */
  presetActive: string;
  /** 프리셋 선택 링 */
  presetRing: string;
  /** 패널 표면 (왼쪽 설명 영역) */
  panel: string;
  /** 체크 원형 배경 */
  check: string;
  /** 감정이 살아있는 한 줄 카피 */
  vivid: string;
}

export const GENRE_THEMES: Record<GenreId, GenreTheme> = {
  story: {
    bar: "bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300",
    cardIdle:
      "border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50/70 to-white",
    cardActive:
      "border-amber-400 bg-gradient-to-br from-[#FFE7B8] via-[#FFEFD8] to-white",
    ring: "ring-amber-400/80",
    shadow: "shadow-story",
    tag: "bg-amber-100 text-amber-900",
    image: "/assets/tale-cape.jpg",
    imageAlt: "포근한 파스텔 샘플 장면 — 별빛 망토를 입은 아이와 단짝 공룡이 반달에게 손짓해요",
    sticker: "✨ 감성 · 인기 BEST",
    iconBubble: "bg-amber-100 text-amber-900",
    accentText: "text-amber-700",
    chip: "border-amber-300 bg-amber-50 text-amber-900",
    presetActive: "border-amber-400 bg-amber-50",
    presetRing: "ring-amber-300/70",
    panel: "bg-gradient-to-br from-amber-50 via-orange-50/50 to-white",
    check: "bg-amber-500",
    vivid: "우리 아이가 진짜 영화 주인공이 된다면?",
  },
  hero: {
    bar: "bg-gradient-to-r from-indigo-400 via-blue-400 to-sky-300",
    cardIdle:
      "border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50/70 to-white",
    cardActive:
      "border-blue-400 bg-gradient-to-br from-[#CFE0FF] via-[#E3EDFF] to-white",
    ring: "ring-blue-400/80",
    shadow: "shadow-hero",
    tag: "bg-blue-100 text-blue-900",
    image: "/samples/genre-hero-superman.jpg",
    imageAlt: "하늘을 나는 파란 망토의 슈퍼 히어로 아이가 아기 새를 구하는 히어로·판타지 영화 샘플 장면",
    sticker: "🦸 히어로 · 판타지",
    iconBubble: "bg-blue-100 text-blue-900",
    accentText: "text-blue-700",
    chip: "border-blue-300 bg-blue-50 text-blue-900",
    presetActive: "border-blue-400 bg-blue-50",
    presetRing: "ring-blue-300/70",
    panel: "bg-gradient-to-br from-blue-50 via-indigo-50/50 to-white",
    check: "bg-blue-500",
    vivid: "우리 집 슈퍼 히어로부터 판타지 공주님까지!",
  },
  edu: {
    bar: "bg-gradient-to-r from-emerald-400 via-green-400 to-lime-300",
    cardIdle:
      "border-emerald-200 bg-gradient-to-br from-emerald-50 via-green-50/70 to-white",
    cardActive:
      "border-emerald-400 bg-gradient-to-br from-[#C6F2DA] via-[#E1FAEC] to-white",
    ring: "ring-emerald-400/80",
    shadow: "shadow-edu",
    tag: "bg-emerald-100 text-emerald-900",
    image: "/samples/genre-edu-dragon.jpg",
    imageAlt: "핑크빛 엄마 용과 아이가 거실에서 함께 웃는 훈육 동화 샘플 장면",
    sticker: "🦖 교육·훈육",
    iconBubble: "bg-emerald-100 text-emerald-900",
    accentText: "text-emerald-700",
    chip: "border-emerald-300 bg-emerald-50 text-emerald-900",
    presetActive: "border-emerald-400 bg-emerald-50",
    presetRing: "ring-emerald-300/70",
    panel: "bg-gradient-to-br from-emerald-50 via-green-50/50 to-white",
    check: "bg-emerald-500",
    vivid: "엄마가 용이 된 날 — 훈육도 동화처럼",
  },
};

export function getGenreTheme(id: string): GenreTheme {
  return GENRE_THEMES[id as GenreId] ?? GENRE_THEMES.story;
}

/** 장르 카드 상단에 붙는 작은 설명 뱃지 */
export const GENRE_KICKER: Record<GenreId, string> = {
  story: "여아·감성",
  hero: "남아·여아 극장판",
  edu: "훈육·습관",
};

export interface PresetVisual {
  image: string;
  imageAlt: string;
  /** 감정이 살아있는 한 줄 카피 */
  copy: string;
}

/** 이야기(프리셋)별 썸네일 + 한 줄 카피 */
export const PRESET_VISUALS: Record<string, PresetVisual> = {
  "attachment-magic": {
    image: "/assets/tale-cape.jpg",
    imageAlt: "별빛 망토를 입은 아이와 단짝 공룡이 반달에게 손짓하는 마법 여행 샘플 장면",
    copy: "내 애착인형이 살아 움직인다면?",
  },
  "starlight-dream": {
    image: "/samples/pongpongi-v2-scene6.jpg",
    imageAlt: "숲속에서 반짝이는 요정들 사이에 선 아이와 하얀 강아지 샘플 장면",
    copy: "잠자리에서 별빛 꿈나라로 출발!",
  },
  "forest-friends": {
    image: "/samples/pongpongi-v2-scene5.jpg",
    imageAlt: "별이 내려앉은 숲길을 엄마와 아이, 작은 강아지가 손을 잡고 걷는 샘플 장면",
    copy: "숲속 친구들과 지키는 소중한 약속",
  },
  "robot-combine": {
    image: "/samples/genre-hero-robot.jpg",
    imageAlt: "빨간 히어로 슈트의 아이가 거대한 변신 로봇과 합체하는 히어로 액션 샘플 장면",
    copy: "친구 로봇과 합체! 거대 악당을 물리쳐요",
  },
  "superman-rescue": {
    image: "/samples/genre-hero-superman.jpg",
    imageAlt: "하늘을 나는 슈퍼 히어로 아이가 아기 새를 구하는 샘플 장면",
    copy: "하늘을 나는 우리 집 슈퍼 히어로!",
  },
  "dino-ranger": {
    image: "/assets/tale-forest.jpg",
    imageAlt: "탐험가 조끼를 입고 숲길을 달리는 아이와 단짝 공룡 샘플 장면",
    copy: "공룡 레인저로 변신해 악당을 물리쳐요",
  },
  "princess-star": {
    image: "/samples/genre-fantasy-princess.jpg",
    imageAlt: "별빛 드레스와 왕관을 한 공주 아이가 마법 지팡이로 반짝이는 왕국을 지키는 판타지 공주 샘플 장면",
    copy: "별빛 드레스 입고 왕국을 지키는 공주님!",
  },
  "magic-kingdom": {
    image: "/samples/genre-fantasy-magic.jpg",
    imageAlt: "무지개 유니콘과 함께 구름 위 마법나라 성으로 날아가는 환상 모험 샘플 장면",
    copy: "유니콘과 함께 구름 위 마법나라로!",
  },
  "fairy-garden": {
    image: "/samples/genre-fantasy-fairy.jpg",
    imageAlt: "반짝이는 요정 날개를 단 아이가 꽃과 무지개 보석이 가득한 비밀 정원을 날아다니는 샘플 장면",
    copy: "반짝이는 요정 날개 달고 무지개 보석을 찾아요!",
  },
  "mom-dragon": {
    image: "/samples/genre-edu-dragon.jpg",
    imageAlt: "핑크빛 엄마 용과 아이가 거실에서 함께 웃는 훈육 동화 샘플 장면",
    copy: "엄마가 용이 된 날 — 훈육도 동화처럼",
  },
  "tooth-germ": {
    image: "/samples/genre-edu-tooth.jpg",
    imageAlt: "노란 잠옷을 입은 아이가 칫솔로 세균 몬스터들을 물리치는 양치 동화 샘플 장면",
    copy: "치카치카! 세균 대작전 출동",
  },
  "brave-night": {
    image: "/assets/tale-pajama.jpg",
    imageAlt: "별무늬 잠옷을 입고 창밖 별을 바라보는 아이 샘플 장면",
    copy: "혼자 자는 밤, 용기가 자라는 시간",
  },
  "share-sibling": {
    image: "/assets/tale-rain.jpg",
    imageAlt: "노란 우비를 입고 큰 나뭇잎 우산을 단짝에게 씌워 주는 아이 샘플 장면",
    copy: "동생에게 양보하는 마음, 동화로 배워요",
  },
};

export function getPresetVisual(id: string): PresetVisual | undefined {
  return PRESET_VISUALS[id];
}
