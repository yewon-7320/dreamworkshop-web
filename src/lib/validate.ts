import {
  ART_STYLES,
  ACRYLIC_TYPES,
  COMPANION_TYPES,
  EXTRA_GOOD_IDS,
  FREE_PREVIEW_PACKAGE_ID,
  GENRES,
  STORY_MODES,
  SUPPORT_CAST_MAX,
  VOICE_OPTIONS,
  findGenrePreset,
  getGenre,
  getGenrePresets,
  getGoods,
  getLanguage,
  getPackage,
  getStoryMode,
  isFreePreviewPackage,
  priceOrder,
} from "./catalog";
import type {
  ChildInfo,
  CustomerInfo,
  PackageChoice,
  SupportCastMember,
  SurveyInfo,
} from "./types";

export interface NormalizedOrderInput {
  child: ChildInfo;
  survey: SurveyInfo;
  pkg: PackageChoice;
  customer: CustomerInfo;
}

export type ValidationResult =
  | { ok: true; value: NormalizedOrderInput }
  | { ok: false; errors: string[] };

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function cleanString(value: unknown, maxLength = 200): string {
  if (typeof value === "number") return String(value).slice(0, maxLength);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function cleanStringArray(
  value: unknown,
  maxItems = 10,
  maxLength = 40
): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const s = item.trim().slice(0, maxLength);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^0-9]/g, "");
}

export function isValidKoreanMobile(phone: string): boolean {
  return /^01[016789]\d{7,8}$/.test(normalizePhoneDigits(phone));
}

/**
 * 클라이언트가 보낸 주문 payload 를 서버에서 다시 검증하고,
 * 금액과 이름은 카탈로그 기준으로 재계산해 신뢰합니다.
 */
export function validateOrderPayload(
  raw: unknown,
  consent: unknown
): ValidationResult {
  const errors: string[] = [];
  const data = asRecord(raw);
  const childRaw = asRecord(data.child);
  const surveyRaw = asRecord(data.survey);
  const pkgRaw = asRecord(data.pkg);
  const customerRaw = asRecord(data.customer);

  // 1) 아이 정보
  const childName = cleanString(childRaw.name, 24);
  const childAge = cleanString(childRaw.age, 10);
  const childGender = cleanString(childRaw.gender, 10) || "선택 안 함";

  // 패키지 id 를 먼저 읽어 무료 캐릭터 체험(free_preview)과 유료 주문의
  // 필수 항목을 구분합니다.
  const packageId = cleanString(pkgRaw.packageId, 30);
  const pkgDef = getPackage(packageId);
  const isFreePreview = isFreePreviewPackage(packageId);
  if (!pkgDef) errors.push("패키지를 선택해 주세요.");

  if (!childName) errors.push("아이 이름(애칭)을 입력해 주세요.");
  if (!isFreePreview && !childAge) errors.push("아이 나이를 선택해 주세요.");

  // 2) 설문
  const personality = cleanStringArray(surveyRaw.personality, 3, 20);
  const interests = cleanStringArray(surveyRaw.interests, 6, 20);
  const interestCustom = cleanString(surveyRaw.interestCustom, 40);
  const companionTypeRaw = cleanString(surveyRaw.companionType, 20);
  const companionName = cleanString(surveyRaw.companionName, 20);
  const supportCast: SupportCastMember[] = [];
  if (Array.isArray(surveyRaw.supportCast)) {
    for (const item of surveyRaw.supportCast) {
      if (supportCast.length >= SUPPORT_CAST_MAX) break;
      const rec = asRecord(item);
      const role = cleanString(rec.role, 20);
      const name = cleanString(rec.name, 20);
      const emoji = cleanString(rec.emoji, 8) || "✨";
      if (!role && !name) continue;
      // 사진 경로(photoPath)는 서버가 업로드 결과로만 채웁니다. (클라이언트 값 무시)
      supportCast.push({ role: role || "조연", name, emoji, photoPath: null });
    }
  }
  const habit = cleanString(surveyRaw.habit, 40);
  const habitCustom = cleanString(surveyRaw.habitCustom, 60);
  const dream = cleanString(surveyRaw.dream, 40);
  const parentLetter = cleanString(surveyRaw.parentLetter, 400);
  const artStyleRaw =
    cleanString(surveyRaw.artStyle, 20) ||
    (isFreePreview ? "" : ART_STYLES[0].id);
  const voice =
    VOICE_OPTIONS.find((v) => v === cleanString(surveyRaw.voice, 40)) ??
    VOICE_OPTIONS[0];

  // 3대 장르 · 이야기 프리셋 · 재생 모드 · 언어 · 선물 제작권
  const genre =
    getGenre(cleanString(surveyRaw.genre, 20)) ?? GENRES[0];
  const genrePresetRaw = {
    story: cleanString(surveyRaw.storyPreset, 40),
    hero: cleanString(surveyRaw.heroPreset, 40),
    edu: cleanString(surveyRaw.eduPreset, 40),
  }[genre.id];
  const genrePreset =
    findGenrePreset(genre.id, genrePresetRaw) ?? getGenrePresets(genre.id)[0];
  const storyPreset = genre.id === "story" ? genrePreset?.label ?? "" : "";
  const heroPreset = genre.id === "hero" ? genrePreset?.label ?? "" : "";
  const eduPreset = genre.id === "edu" ? genrePreset?.label ?? "" : "";
  const storyModeRaw = cleanString(surveyRaw.storyMode, 20);
  const storyMode = (
    STORY_MODES.find((mode) => mode.id === storyModeRaw) ?? getStoryMode("day")
  ).id;
  const language = getLanguage(cleanString(surveyRaw.language, 10));
  const giftMode = isFreePreview ? false : surveyRaw.giftMode === true;

  if (!isFreePreview) {
    if (personality.length === 0) errors.push("아이 성격을 1개 이상 골라 주세요.");
    if (interests.length === 0 && !interestCustom) {
      errors.push("좋아하는 동물·소재를 1개 이상 골라 주세요.");
    }
  }

  const matchedArtStyle = ART_STYLES.find((a) => a.id === artStyleRaw);
  if (isFreePreview) {
    if (!matchedArtStyle) errors.push("화풍을 선택해 주세요.");
    if (!dream && !interestCustom) {
      errors.push("아이의 꿈이나 좋아하는 소재를 적어 주세요.");
    }
  }

  const companionType =
    COMPANION_TYPES.find((c) => c.id === companionTypeRaw) ??
    COMPANION_TYPES[0];
  const artStyle = matchedArtStyle ?? ART_STYLES[0];

  // 3) 패키지 & 추가 굿즈
  const extraGoods: string[] = [];
  if (!isFreePreview) {
    for (const id of cleanStringArray(pkgRaw.extraGoods, EXTRA_GOOD_IDS.length, 30)) {
      if (getGoods(id) && !extraGoods.includes(id)) extraGoods.push(id);
    }
  }
  const acrylicRaw = cleanString(pkgRaw.acrylicType, 10);
  const acrylicType: string = (ACRYLIC_TYPES as readonly string[]).includes(
    acrylicRaw
  )
    ? acrylicRaw
    : "블럭";
  const testMode = isFreePreview ? false : pkgRaw.testMode === true;
  const couponCode = isFreePreview
    ? ""
    : cleanString(pkgRaw.couponCode, 30).toUpperCase();

  // 4) 주문자 정보
  const customerName = cleanString(customerRaw.name, 30);
  const phone = cleanString(customerRaw.phone, 20);
  const kakaoId = cleanString(customerRaw.kakaoId, 40);
  const email = cleanString(customerRaw.email, 80);
  const postcode = cleanString(customerRaw.postcode, 10);
  const address = cleanString(customerRaw.address, 200);
  const deliveryMemo = cleanString(customerRaw.deliveryMemo, 200);

  if (!isFreePreview && !customerName) {
    errors.push("주문자 성함을 입력해 주세요.");
  }
  if (!isValidKoreanMobile(phone)) {
    errors.push("연락처를 정확히 입력해 주세요. (예: 010-1234-5678)");
  }
  // 굿즈 실물이 포함된 주문(gift_set 또는 추가 굿즈)에만 배송지 주소가 필요해요.
  // 디지털 상품(영상)·선물 제작권만 주문하면 주소 없이 접수됩니다.
  const needsShipping =
    !isFreePreview &&
    (pkgDef?.id === "gift_set" || extraGoods.length > 0);
  if (needsShipping && !address) {
    errors.push("배송지 주소를 입력해 주세요.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("이메일 형식을 확인해 주세요.");
  }
  if (consent !== true) {
    errors.push("개인정보 수집 및 이용에 동의해 주세요.");
  }

  if (errors.length > 0 || !pkgDef) {
    return { ok: false, errors };
  }

  const amount = isFreePreview
    ? 0
    : priceOrder(pkgDef.id, extraGoods) ?? pkgDef.price;

  const child: ChildInfo = {
    name: childName,
    age: childAge,
    gender: childGender,
  };

  const survey: SurveyInfo = {
    personality,
    interests,
    interestCustom,
    companionType: companionType.id,
    companionTypeLabel: companionType.label,
    companionName,
    supportCast,
    habit,
    habitCustom,
    dream,
    parentLetter,
    artStyle: artStyle.id,
    artStyleLabel: artStyle.label,
    voice,
    genre: genre.id,
    genreLabel: genre.label,
    storyPreset,
    heroPreset,
    eduPreset,
    storyMode: genre.id === "story" ? storyMode : "",
    language: language.id,
    languageLabel: language.label,
    giftMode,
    // 추가 아이 사진(2번째, 최대 1장) 경로는 서버가 업로드 결과로만 채웁니다. (클라이언트 값 무시)
    childPhotoPaths: [],
    // 아이 목소리 녹음 경로도 서버가 업로드 결과로만 채웁니다. (클라이언트 값 무시)
    childVoicePath: null,
  };

  const pkg: PackageChoice = {
    packageId: pkgDef.id,
    packageName: pkgDef.name,
    extraGoods,
    extraGoodsNames: extraGoods.map((id) => getGoods(id)?.name ?? id),
    acrylicType,
    testMode,
    couponCode,
    amount,
  };

  const customer: CustomerInfo = {
    name: customerName,
    phone,
    kakaoId,
    email,
    postcode,
    address,
    deliveryMemo,
  };

  return { ok: true, value: { child, survey, pkg, customer } };
}
