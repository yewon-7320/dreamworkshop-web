// 한글 받침에 따라 조사(이/가 · 은/는 · 아/야 등)를 자동으로 골라 주는 헬퍼.
// 스토리 미리보기 문구에서 아이 이름 뒤에 자연스러운 조사를 붙이는 데 사용합니다.

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const JONGSEONG_COUNT = 28;
const JONGSEONG_RIEUL = 8; // 받침 'ㄹ'

function lastChar(word: string): string {
  const trimmed = (word ?? "").trim();
  return trimmed ? trimmed[trimmed.length - 1] : "";
}

/** 마지막 글자에 받침이 있으면 true (한글以外·빈 값은 받침 없음으로 처리) */
export function hasBatchim(word: string): boolean {
  const ch = lastChar(word);
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  if (code < HANGUL_START || code > HANGUL_END) return false;
  return (code - HANGUL_START) % JONGSEONG_COUNT !== 0;
}

/** 받침 유무로 고르는 조사 쌍: [받침 있을 때, 받침 없을 때] */
export type JosaPair = readonly [string, string];

export const JOSA = {
  iGa: ["이", "가"],
  eunNeun: ["은", "는"],
  eulReul: ["을", "를"],
  aYa: ["아", "야"],
  waGwa: ["과", "와"],
  euroRo: ["으로", "로"],
  ieyoYeyo: ["이에요", "예요"],
} as const satisfies Record<string, JosaPair>;

/** 조사만 고릅니다. 예: josa("서아", JOSA.iGa) → "가" */
export function josa(word: string, pair: JosaPair): string {
  const ch = lastChar(word);
  const code = ch ? ch.charCodeAt(0) : 0;
  if (pair === JOSA.euroRo && code >= HANGUL_START && code <= HANGUL_END) {
    // 'ㄹ' 받침 뒤에는 '로' (예: 서울로, 사랑으로)
    return (code - HANGUL_START) % JONGSEONG_COUNT === JONGSEONG_RIEUL
      ? pair[1]
      : (code - HANGUL_START) % JONGSEONG_COUNT !== 0
      ? pair[0]
      : pair[1];
  }
  return hasBatchim(word) ? pair[0] : pair[1];
}

/** 낱말 뒤에 알맞은 조사를 붙입니다. 예: attachJosa("민준", JOSA.iGa) → "민준이" */
export function attachJosa(word: string, pair: JosaPair): string {
  return `${word}${josa(word, pair)}`;
}
