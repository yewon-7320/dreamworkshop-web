// 3대 장르 · 이야기(프리셋)별 스토리 미리보기 문구를 만듭니다.
// 아이 이름의 한글 받침에 따라 이/가 · 은/는 · 아/야 조사가 자동으로 바뀝니다.

import {
  GENRES,
  getGenre,
  getGenrePresets,
  findGenrePreset,
  getStoryMode,
} from "./catalog";
import { JOSA, attachJosa } from "./korean";

export const SAMPLE_PREVIEW_NAME = "서아";

export interface StoryPreview {
  genreId: string;
  genreEmoji: string;
  genreLabel: string;
  presetEmoji: string;
  presetId: string;
  presetLabel: string;
  presetSubtitle: string;
  modeEmoji: string;
  modeLabel: string;
  modeDescription: string;
  title: string;
  narration: string[];
  dialogue: string;
  /** 조사 자동 적용에 사용된 이름 */
  name: string;
  usingSampleName: boolean;
}

export interface StoryPreviewOptions {
  childName?: string;
  genre?: string;
  /** 프리셋 id 또는 라벨 */
  preset?: string;
  /** 감성 동화 재생 모드: day | lullaby */
  storyMode?: string;
}

function composeByPreset(
  presetId: string,
  name: string
): { title: string; narration: string[]; dialogue: string } {
  switch (presetId) {
    // ---------- ✨ 감성 동화 ----------
    case "attachment-magic":
      return {
        title: "애착인형과 마법 여행",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 오늘 밤, 애착인형 '몽실이'와 함께 별빛 너머 마법의 숲으로 떠나요.`,
          `반짝이는 요정들이 길을 밝혀 주고, ${attachJosa(name, JOSA.eunNeun)} 용감하게 한 걸음씩 나아가요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 손잡고 함께 가자!"`,
      };
    case "starlight-dream":
      return {
        title: "별빛 꿈나라 모험",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 잠자리에 누워 반짝이는 별빛 구름 위로 둥실 떠올라요.`,
          `꿈나라 문이 활짝 열리고, 은하수 너머로 신나는 모험이 시작돼요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 꿈나라 문이 열렸어!"`,
      };
    case "forest-friends":
      return {
        title: "숲속 친구들과의 약속",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 숲속 친구들의 초대장을 받고 다정한 마음을 선물하러 떠나요.`,
          `길 잃은 아기 토끼를 도와주고, 친구들과의 약속을 꼭 지켜요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 오늘도 함께해 줘서 고마워!"`,
      };
    // ---------- 🦸 히어로 · 판타지 영화 ----------
    case "robot-combine":
      return {
        title: "로봇 변신 합체",
        narration: [
          `${attachJosa(name, JOSA.iGa)} 반짝이는 로봇으로 변신! ${attachJosa("친구 로봇", JOSA.waGwa)} 합체해 거대 악당을 물리쳐요.`,
          `"로봇 변신, 합체!" 우렁찬 목소리로 도시를 지켜 내요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 출동 준비 완료!"`,
      };
    case "superman-rescue":
      return {
        title: "슈퍼맨 하늘 구조대",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 하늘을 나는 슈퍼맨이 되어, 구름 위에서 길 잃은 아기 새를 구해내요.`,
          `빨간 망토를 휘날리며 악당의 덫을 피하고, 무사히 둥지로 돌려보내요.`,
        ],
        dialogue: `"걱정 마! ${attachJosa(name, JOSA.iGa)} 왔다!"`,
      };
    case "dino-ranger":
      return {
        title: "공룡 레인저 악당 물리치기",
        narration: [
          `${attachJosa(name, JOSA.iGa)} 공룡 레인저로 변신해, 우렁찬 포효로 악당을 물리쳐요.`,
          `초록빛 ${attachJosa("공룡 친구", JOSA.waGwa)} 힘을 합쳐 숲속 마을을 지켜요.`,
        ],
        dialogue: `"포효! ${attachJosa(name, JOSA.aYa)}, 악당은 이제 끝이야!"`,
      };
    case "princess-star":
      return {
        title: "별빛 왕국의 공주",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 별빛 드레스를 입고 마법 지팡이를 든 판타지 공주가 돼요.`,
          `반짝이는 왕관을 쓰고, 어둠에 물든 왕국을 환한 별빛으로 지켜 내요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 별빛 왕국을 지켜 줘!"`,
      };
    case "magic-kingdom":
      return {
        title: "구름 위 마법나라",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 무지개 유니콘을 타고 구름 위 마법나라 성으로 떠나요.`,
          `별사탕 구름을 지나 반짝이는 성문이 열리고, 환상 모험이 시작돼요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 구름 위 마법나라가 저기 보여!"`,
      };
    case "fairy-garden":
      return {
        title: "꽃요정 비밀 정원",
        narration: [
          `${attachJosa(name, JOSA.iGa)} 반짝이는 요정 날개를 달고 꽃향기 가득한 비밀 정원으로 날아가요.`,
          `잃어버린 무지개 보석을 찾아 꽃 친구들과 함께 정원을 환하게 밝혀요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 무지개 보석을 찾았어!"`,
      };
    // ---------- 🦖 재밌는 교육·훈육 ----------
    case "mom-dragon":
      return {
        title: "꼬마 용의 화해 편지",
        narration: [
          `${attachJosa(name, JOSA.waGwa)} 꼬마 용 친구가 장난감을 두고 토라졌어요.`,
          `${attachJosa(name, JOSA.eunNeun)} 마음을 담은 화해 편지를 쓰고, 둘은 다시 환하게 웃어요.`,
        ],
        dialogue: `"꼬마 용아, ${attachJosa(name, JOSA.aYa)} 미안해. 우리 다시 친구 하자!"`,
      };
    case "tooth-germ":
      return {
        title: "치카치카 세균 대작전",
        narration: [
          `${attachJosa(name, JOSA.iGa)} 양치 대장이 되어 치카치카 세균 대작전을 시작해요!`,
          `반짝반짝 거품을 내고 구석구석 닦아 세균들을 모두 물리쳐요.`,
        ],
        dialogue: `"치카치카! ${attachJosa(name, JOSA.aYa)}, 세균을 물리쳐!"`,
      };
    case "brave-night":
      return {
        title: "혼자 자는 밤의 용기",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 오늘 밤 처음으로 혼자 자는 용기를 내요.`,
          `별빛 친구들이 곁을 지켜 주고, 포근한 꿈나라로 데려다줘요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 오늘 밤은 네가 별빛 주인공이야!"`,
      };
    case "share-sibling":
      return {
        title: "동생과 나누는 마음",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 동생에게 제일 아끼는 장난감을 나눠 주며 양보의 기쁨을 배워요.`,
          `둘이 함께 웃으며 노니까, 장난감이 두 배로 반짝여요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 나누면 두 배로 행복해져!"`,
      };
    default:
      return {
        title: "우리 아이 맞춤 동화",
        narration: [
          `${attachJosa(name, JOSA.eunNeun)} 오늘의 주인공이 되어 신나는 모험을 떠나요.`,
        ],
        dialogue: `"${attachJosa(name, JOSA.aYa)}, 함께 가자!"`,
      };
  }
}

export function buildStoryPreview(options: StoryPreviewOptions): StoryPreview {
  const rawName = (options.childName ?? "").trim();
  const usingSampleName = rawName.length === 0;
  const name = (usingSampleName ? SAMPLE_PREVIEW_NAME : rawName).slice(0, 12);

  const genre = getGenre(options.genre ?? "") ?? GENRES[0];
  const presetList = getGenrePresets(genre.id);
  const preset =
    findGenrePreset(genre.id, options.preset ?? "") ?? presetList[0];

  const storyMode = getStoryMode(options.storyMode ?? "day");
  const composed = composeByPreset(preset?.id ?? "", name);

  return {
    genreId: genre.id,
    genreEmoji: genre.emoji,
    genreLabel: genre.label,
    presetEmoji: preset?.emoji ?? genre.emoji,
    presetId: preset?.id ?? "",
    presetLabel: preset?.label ?? genre.label,
    presetSubtitle: preset?.subtitle ?? genre.tagline,
    modeEmoji: genre.id === "story" ? storyMode.emoji : "",
    modeLabel: genre.id === "story" ? storyMode.label : "",
    modeDescription: genre.id === "story" ? storyMode.description : "",
    title: composed.title,
    narration: composed.narration,
    dialogue: composed.dialogue,
    name,
    usingSampleName,
  };
}
