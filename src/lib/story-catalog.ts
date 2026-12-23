// 랜딩 이야기 카탈로그 — 3대 장르의 모든 프리셋을 "작품 카드"로 보여 주기 위한 파생 데이터.
// 카드에는 큰 16:9 비주얼 · 제목 · 한 줄 요약만 둡니다.

import { GENRES, getGenrePresets, type GenreId } from "@/lib/catalog";
import { getPresetVisual } from "@/lib/genre-theme";

export interface StoryCatalogItem {
  id: string;
  genre: GenreId;
  genreLabel: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
}

const GENRE_ORDER: GenreId[] = ["story", "hero", "edu"];

export const STORY_CATALOG: StoryCatalogItem[] = GENRE_ORDER.flatMap((genreId) => {
  const genre = GENRES.find((g) => g.id === genreId);
  if (!genre) return [];
  return getGenrePresets(genreId).flatMap((preset) => {
    const visual = getPresetVisual(preset.id);
    if (!visual) return [];
    return [
      {
        id: preset.id,
        genre: genreId,
        genreLabel: genre.label,
        title: preset.label,
        summary: visual.copy,
        image: visual.image,
        alt: visual.imageAlt,
      },
    ];
  });
});

export const CATALOG_TABS: { id: "all" | GenreId; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "story", label: "감성 동화" },
  { id: "hero", label: "히어로 · 판타지" },
  { id: "edu", label: "교육 · 훈육" },
];

export function getStoryById(id: string): StoryCatalogItem | undefined {
  return STORY_CATALOG.find((story) => story.id === id);
}

export function storiesByGenre(tab: "all" | GenreId): StoryCatalogItem[] {
  if (tab === "all") return STORY_CATALOG;
  return STORY_CATALOG.filter((story) => story.genre === tab);
}

/**
 * 첫 화면 갤러리에서 크게 보여 줄 대표 이야기 4편 — 꿈결공방 오리지널 시그니처 4종.
 * 0번은 "우리 아이만의 동화가 영상이 되는" 대표컷(실제 아이 얼굴이 들어간 실사 판타지 장면).
 */
export const FEATURED_STORY_IDS = [
  "starlight-dream",
  "princess-star",
  "superman-rescue",
  "forest-friends",
] as const;

export const FEATURED_STORIES: StoryCatalogItem[] = FEATURED_STORY_IDS.flatMap((id) => {
  const story = getStoryById(id);
  return story ? [story] : [];
});
