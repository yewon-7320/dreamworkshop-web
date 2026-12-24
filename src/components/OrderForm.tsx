"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  AGE_OPTIONS,
  ART_STYLES,
  COMPANION_TYPES,
  DREAM_OPTIONS,
  GENDER_OPTIONS,
  GENRES,
  GOODS,
  GROUP_ORDER_NOTE,
  GUARANTEE_PILLS,
  HABIT_OPTIONS,
  INTEREST_OPTIONS,
  LANGUAGES,
  ORDER_STATUSES,
  PACKAGES,
  PERSONALITY_OPTIONS,
  QUALITY_STANDARD,
  QUALITY_STANDARD_SUMMARY,
  STORY_MODES,
  SUPPORT_CAST_MAX,
  SUPPORT_CAST_PRESETS,
  VOICE_OPTIONS,
  defaultPresetId,
  findGenrePreset,
  formatWon,
  getGenre,
  getGenrePresets,
  getLanguage,
  getPackage,
  needsAcrylicChoice,
  priceOrder,
  type SupportCastOption,
} from "@/lib/catalog";
import type { SupportCastMember } from "@/lib/types";
import { compressPhoto, formatBytes } from "@/lib/client-image";
import { GENRE_THEMES, getPresetVisual } from "@/lib/genre-theme";
import { buildStoryPreview } from "@/lib/story-preview";

const MAX_CHILD_PHOTOS = 2;

/** 아이 실제 목소리 녹음(선택) 규칙 */
const MAX_VOICE_BYTES = 15 * 1024 * 1024;
const VOICE_ACCEPT = "audio/*,.m4a,.mp3,.wav,.aac,.ogg";
const VOICE_EXTENSIONS = ["m4a", "mp3", "wav", "aac", "ogg", "oga", "webm", "flac", "mp4"];

function isVoiceFile(file: File): boolean {
  if ((file.type || "").toLowerCase().startsWith("audio/")) return true;
  const lowerName = (file.name || "").toLowerCase();
  return VOICE_EXTENSIONS.some((ext) => lowerName.endsWith(`.${ext}`));
}

interface FormValues {
  childName: string;
  childAge: string;
  childGender: string;
  personality: string[];
  interests: string[];
  interestCustom: string;
  companionType: string;
  companionName: string;
  supportCast: SupportCastMember[];
  habit: string;
  habitCustom: string;
  dream: string;
  parentLetter: string;
  artStyle: string;
  voice: string;
  packageId: string;
  extraGoods: string[];
  acrylicType: string;
  testMode: boolean;
  couponCode: string;
  customerName: string;
  phone: string;
  kakaoId: string;
  email: string;
  postcode: string;
  address: string;
  deliveryMemo: string;
  consent: boolean;
  // 3대 장르 · 프리셋 · 언어 · 선물 제작권
  genre: string;
  storyPreset: string;
  heroPreset: string;
  eduPreset: string;
  storyMode: string;
  language: string;
  giftMode: boolean;
}

const INITIAL_VALUES: FormValues = {
  childName: "",
  childAge: "",
  childGender: GENDER_OPTIONS[2],
  personality: [],
  interests: [],
  interestCustom: "",
  companionType: COMPANION_TYPES[0].id,
  companionName: "",
  supportCast: [],
  habit: "",
  habitCustom: "",
  dream: "",
  parentLetter: "",
  artStyle: ART_STYLES[0].id,
  voice: VOICE_OPTIONS[0],
  packageId: "full_movie",
  extraGoods: [],
  acrylicType: "블럭",
  testMode: false,
  couponCode: "",
  customerName: "",
  phone: "",
  kakaoId: "",
  email: "",
  postcode: "",
  address: "",
  deliveryMemo: "",
  consent: false,
  genre: GENRES[0].id,
  storyPreset: defaultPresetId("story"),
  heroPreset: defaultPresetId("hero"),
  eduPreset: defaultPresetId("edu"),
  storyMode: "day",
  language: "ko",
  giftMode: false,
};

const STEP_LABELS = ["장르·아이 정보", "성격·취향", "패키지 선택", "주문자 정보"];

interface OrderResult {
  id: string;
  orderNo: string;
  amount: number;
  packageName: string;
  childName: string;
  testMode: boolean;
  genreLabel: string;
  presetLabel: string;
  languageLabel: string;
  giftMode: boolean;
  photoCount: number;
  voiceIncluded: boolean;
  voiceWarning?: string | null;
}

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`chip ${active ? "chip-active" : ""}`}
    >
      {children}
    </button>
  );
}

function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor?: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="field-label">
      {children}
      {optional && (
        <span className="ml-1.5 text-[12px] font-medium text-ink-muted">선택</span>
      )}
    </label>
  );
}

function supportCastLabel(item: SupportCastMember): string {  return item.name ? `${item.role} ${item.name}` : item.role;
}

/** 조연 실제 얼굴 사진 초안(업로드 전 클라이언트 상태) */
interface CastPhotoDraft {
  file: File;
  preview: string;
}

/** 조연 역할에 맞는 "OO 나왔다!" 연출 문구 */
function castExclaim(role: string): string {
  if (role.includes("엄마")) return "우리 엄마 나왔다!";
  if (role.includes("아빠")) return "우리 아빠 나왔다!";
  if (role.includes("할머니")) return "우리 할머니 나왔다!";
  if (role.includes("할아버지")) return "우리 할아버지 나왔다!";
  return `${role} 나왔다!`;
}

const ORDER_PACKAGE_STYLE: Record<
  string,
  { idle: string; active: string; accent: string; soft: string }
> = {
  mini_movie: {
    idle: "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white hover:-translate-y-0.5 hover:shadow-story",
    active: "border-amber-400 bg-gradient-to-br from-[#FFE7B8] via-[#FFF0DC] to-white ring-4 ring-amber-300/70 shadow-story",
    accent: "text-amber-700",
    soft: "bg-amber-100",
  },
  full_movie: {
    idle: "border-blue-300 bg-gradient-to-br from-blue-50 via-indigo-50/60 to-white hover:-translate-y-0.5 hover:shadow-hero",
    active: "border-coral bg-gradient-to-br from-ink via-[#1E1B19] to-[#3B2420] text-ivory ring-4 ring-coral/40 shadow-lift",
    accent: "text-blue-700",
    soft: "bg-blue-100",
  },
  gift_set: {
    idle: "border-rose-300 bg-gradient-to-br from-rose-50 via-[#FFF4F8] to-white hover:-translate-y-0.5 hover:shadow-berry",
    active: "border-rose-400 bg-gradient-to-br from-[#FFDCE8] via-[#FFF0F5] to-white ring-4 ring-rose-300/70 shadow-berry",
    accent: "text-rose-700",
    soft: "bg-rose-100",
  },
};

export default function OrderForm() {
  const [step, setStep] = useState(1);
  const [isTestUrl, setIsTestUrl] = useState(false);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [stepError, setStepError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OrderResult | null>(null);
  const [castRole, setCastRole] = useState("");
  const [castName, setCastName] = useState("");
  const [castNotice, setCastNotice] = useState("");
  // values.supportCast 와 같은 인덱스로 맞춘 조연별 실제 얼굴 사진 초안(선택)
  const [castPhotos, setCastPhotos] = useState<(CastPhotoDraft | null)[]>([]);
  const castPhotosRef = useRef<(CastPhotoDraft | null)[]>([]);
  castPhotosRef.current = castPhotos;
  const photoPreviewsRef = useRef<string[]>([]);
  photoPreviewsRef.current = photoPreviews;
  // 아이 실제 목소리 녹음(선택) — 파일 1개 + 브라우저 미리듣기용 object URL
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [voicePreview, setVoicePreview] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState("");
  const voicePreviewRef = useRef<string | null>(null);
  voicePreviewRef.current = voicePreview;

  // URL 쿼리 (?package=...&test=1&genre=...&preset=...&gift=1&language=...) 반영
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get("package");
    const isTest = params.get("test") === "1";
    const genreParam = getGenre(params.get("genre") ?? "");
    const presetParam = params.get("preset") ?? "";
    const languageParam = LANGUAGES.find(
      (lang) => lang.id === params.get("language")
    )?.id;
    const giftParam = params.get("gift") === "1";
    setValues((prev) => {
      const next: FormValues = { ...prev };
      if (pkg && getPackage(pkg)) next.packageId = pkg;
      if (isTest) {
        next.testMode = true;
        setIsTestUrl(true);
      }
      if (giftParam) next.giftMode = true;
      if (languageParam) next.language = languageParam;
      if (genreParam) {
        next.genre = genreParam.id;
        const preset = findGenrePreset(genreParam.id, presetParam);
        if (preset) {
          if (genreParam.id === "story") next.storyPreset = preset.id;
          if (genreParam.id === "hero") next.heroPreset = preset.id;
          if (genreParam.id === "edu") next.eduPreset = preset.id;
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      for (const url of photoPreviewsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  useEffect(() => {
    return () => {
      for (const draft of castPhotosRef.current) {
        if (draft) URL.revokeObjectURL(draft.preview);
      }
    };
  }, []);

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const toggleListValue = (
    key: "personality" | "interests" | "extraGoods",
    value: string,
    max?: number
  ) => {
    setValues((prev) => {
      const list = prev[key];
      let nextList: string[];
      if (list.includes(value)) {
        nextList = list.filter((item) => item !== value);
      } else {
        if (max && list.length >= max) return prev;
        nextList = [...list, value];
      }
      return {
        ...prev,
        personality: key === "personality" ? nextList : prev.personality,
        interests: key === "interests" ? nextList : prev.interests,
        extraGoods: key === "extraGoods" ? nextList : prev.extraGoods,
      };
    });
  };

  const selectedPackage = getPackage(values.packageId);
  const includedGoods = selectedPackage?.includesGoods ?? [];
  const showAcrylicChoice = needsAcrylicChoice(values.packageId, values.extraGoods);
  // 굿즈 실물이 포함될 때만 배송지 주소를 받아요. (디지털 상품·선물 제작권은 주소 입력 없이 접수)
  const needsShipping =
    values.packageId === "gift_set" || values.extraGoods.length > 0;
  const total = useMemo(
    () => priceOrder(values.packageId, values.extraGoods) ?? 0,
    [values.packageId, values.extraGoods]
  );
  const selectedGenre = getGenre(values.genre) ?? GENRES[0];
  const genrePresets = getGenrePresets(selectedGenre.id);
  const activePresetId =
    selectedGenre.id === "story"
      ? values.storyPreset
      : selectedGenre.id === "hero"
      ? values.heroPreset
      : values.eduPreset;
  const activePreset =
    findGenrePreset(selectedGenre.id, activePresetId) ?? genrePresets[0];
  const selectedLanguage = getLanguage(values.language);
  const storyPreview = buildStoryPreview({
    childName: values.childName,
    genre: selectedGenre.id,
    preset: activePresetId,
    storyMode: values.storyMode,
  });

  function selectGenrePreset(presetId: string) {
    if (selectedGenre.id === "story") update("storyPreset", presetId);
    else if (selectedGenre.id === "hero") update("heroPreset", presetId);
    else update("eduPreset", presetId);
  }
  const selectedCompanion =
    COMPANION_TYPES.find((c) => c.id === values.companionType) ?? COMPANION_TYPES[0];
  const castPhotoCount = castPhotos.filter(Boolean).length;
  const supportCastSummary = values.supportCast
    .map(
      (item, index) =>
        `${item.emoji} ${supportCastLabel(item)}${castPhotos[index] ? " 📷" : ""}`
    )
    .join(", ");

  const toggleCastPreset = (preset: SupportCastOption) => {
    const existing = values.supportCast.findIndex(
      (item) => item.role === preset.role && !item.name
    );
    if (existing !== -1) {
      removeCastAt(existing);
      return;
    }
    if (values.supportCast.length >= SUPPORT_CAST_MAX) {
      setCastNotice(
        `조연은 최대 ${SUPPORT_CAST_MAX}명까지 추가할 수 있어요. 하나를 빼고 다시 추가해 주세요.`
      );
      return;
    }
    addCastMember({ role: preset.role, name: "", emoji: preset.emoji });
  };

  const addCustomCast = () => {
    const role = castRole.trim().slice(0, 10);
    const name = castName.trim().slice(0, 12);
    if (!role && !name) {
      setCastNotice("관계나 이름을 한 가지 이상 적어 주세요. 예: 할머니 / 순이");
      return;
    }
    if (values.supportCast.length >= SUPPORT_CAST_MAX) {
      setCastNotice(
        `조연은 최대 ${SUPPORT_CAST_MAX}명까지 추가할 수 있어요. 하나를 빼고 다시 추가해 주세요.`
      );
      return;
    }
    addCastMember({ role: role || "조연", name, emoji: "✨" });
    setCastRole("");
    setCastName("");
  };

  function addCastMember(member: SupportCastMember) {
    update("supportCast", [...values.supportCast, member]);
    setCastPhotos((prev) => {
      const next = prev.slice(0, values.supportCast.length);
      while (next.length < values.supportCast.length) next.push(null);
      next.push(null);
      return next;
    });
    setCastNotice("");
  }

  function removeCastAt(index: number) {
    setCastPhotos((prev) => {
      const next = [...prev];
      const removed = next[index];
      if (removed) URL.revokeObjectURL(removed.preview);
      next.splice(index, 1);
      return next;
    });
    update(
      "supportCast",
      values.supportCast.filter((_, i) => i !== index)
    );
    setCastNotice("");
  }

  function handleCastPhotoAt(index: number, file: File | null | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setCastNotice("이미지 파일(JPG, PNG, WEBP, HEIC)만 올릴 수 있어요.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setCastNotice("사진 용량이 너무 커요. 15MB 이하 사진을 올려 주세요.");
      return;
    }
    setCastNotice("");
    setCastPhotos((prev) => {
      const next = prev.slice(0, values.supportCast.length);
      while (next.length < values.supportCast.length) next.push(null);
      const old = next[index];
      if (old) URL.revokeObjectURL(old.preview);
      next[index] = { file, preview: URL.createObjectURL(file) };
      return next;
    });
  }

  function removeCastPhotoAt(index: number) {
    setCastPhotos((prev) => {
      const next = [...prev];
      const old = next[index];
      if (old) URL.revokeObjectURL(old.preview);
      next[index] = null;
      return next;
    });
  }

  function addPhotoFiles(fileList: File[] | FileList | null | undefined) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    let notice = "";
    const accepted: File[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        notice = "이미지 파일(JPG, PNG, WEBP, HEIC)만 올릴 수 있어요.";
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        notice = "사진 용량이 너무 커요. 15MB 이하 사진을 올려 주세요.";
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) {
      if (notice) setStepError(notice);
      return;
    }
    const remaining = MAX_CHILD_PHOTOS - photoFiles.length;
    if (remaining <= 0) {
      setStepError("아이 사진은 최대 2장까지 올릴 수 있어요.");
      return;
    }
    const toAdd = accepted.slice(0, remaining);
    if (accepted.length > remaining) {
      notice = "아이 사진은 최대 2장까지 올릴 수 있어요. (앞의 사진만 추가됐어요)";
    }
    setStepError(notice);
    setPhotoFiles((prev) => [...prev, ...toAdd]);
    setPhotoPreviews((prev) => [
      ...prev,
      ...toAdd.map((file) => URL.createObjectURL(file)),
    ]);
  }

  function removePhotoAt(index: number) {
    setPhotoPreviews((prev) => {
      const url = prev[index];
      if (url) URL.revokeObjectURL(url);
      return prev.filter((_, i) => i !== index);
    });
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleVoiceFile(file: File | null | undefined) {
    if (!file) return;
    if (!isVoiceFile(file)) {
      setVoiceNotice(
        "목소리 녹음은 M4A, MP3, WAV, AAC, OGG 오디오 파일만 올릴 수 있어요."
      );
      return;
    }
    if (file.size > MAX_VOICE_BYTES) {
      setVoiceNotice(
        "목소리 녹음 용량이 너무 커요. 15MB 이하 파일을 올려 주세요."
      );
      return;
    }
    if (voicePreviewRef.current) URL.revokeObjectURL(voicePreviewRef.current);
    setVoiceFile(file);
    setVoicePreview(URL.createObjectURL(file));
    setVoiceNotice("");
  }

  function removeVoiceFile() {
    if (voicePreviewRef.current) URL.revokeObjectURL(voicePreviewRef.current);
    setVoiceFile(null);
    setVoicePreview(null);
    setVoiceNotice("");
  }

  function validateStep(target: number): string {
    if (target === 1) {
      if (!values.childName.trim()) return "아이 이름(애칭)을 입력해 주세요.";
      if (!values.childAge) return "아이 나이를 선택해 주세요.";
      if (!values.giftMode && photoFiles.length === 0)
        return "아이 얼굴 사진을 1장 이상 올려 주세요. (최대 2장)";
      if (photoFiles.length > 0 && !photoConsent)
        return "사진 수집·이용 안내에 동의해 주세요.";
      return "";
    }
    if (target === 2) {
      if (values.personality.length === 0)
        return "아이 성격을 1개 이상 골라 주세요.";
      if (values.interests.length === 0 && !values.interestCustom.trim())
        return "좋아하는 동물·소재를 하나 이상 골라 주세요.";
      if (!values.companionType) return "단짝 캐릭터 유형을 골라 주세요.";
      return "";
    }
    if (target === 3) {
      if (!getPackage(values.packageId)) return "패키지를 선택해 주세요.";
      if (showAcrylicChoice && !values.acrylicType)
        return "아크릴 블럭 또는 패브릭 포스터를 골라 주세요.";
      return "";
    }
    if (target === 4) {
      if (!values.customerName.trim()) return "주문자 성함을 입력해 주세요.";
      const digits = values.phone.replace(/[^0-9]/g, "");
      if (!/^01[016789]\d{7,8}$/.test(digits))
        return "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)";
      if (needsShipping && !values.address.trim())
        return "굿즈 배송을 위해 배송지 주소를 입력해 주세요.";
      if (
        values.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
      )
        return "이메일 형식을 확인해 주세요.";
      if (!values.consent) return "개인정보 수집 및 이용에 동의해 주세요.";
      return "";
    }
    return "";
  }

  function goNext() {
    const error = validateStep(step);
    if (error) {
      setStepError(error);
      return;
    }
    setStepError("");
    setStep((prev) => Math.min(4, prev + 1));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goPrev() {
    setStepError("");
    setStep((prev) => Math.max(1, prev - 1));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    const error = validateStep(4);
    if (error) {
      setStepError(error);
      return;
    }
    if (photoFiles.length === 0 && !values.giftMode) {
      setStep(1);
      setStepError("아이 얼굴 사진을 1장 이상 올려 주세요. (최대 2장)");
      return;
    }

    setSubmitting(true);
    setStepError("");
    setSubmitError("");

    try {
      const compressedList: File[] = [];
      for (const file of photoFiles) {
        compressedList.push(await compressPhoto(file));
      }

      // 조연 실제 얼굴 사진(선택)도 압축해서 supportCastPhoto_{index} 로 첨부
      const castPayload = values.supportCast.map((item) => ({
        role: item.role,
        name: item.name,
        emoji: item.emoji,
      }));
      const castPhotoEntries: { index: number; file: File }[] = [];
      for (let index = 0; index < castPayload.length; index += 1) {
        const draft = castPhotos[index];
        if (!draft) continue;
        const compressedCast = await compressPhoto(draft.file);
        castPhotoEntries.push({ index, file: compressedCast });
      }

      const payload = {
        child: {
          name: values.childName.trim(),
          age: values.childAge,
          gender: values.childGender,
        },
        survey: {
          personality: values.personality,
          interests: values.interests,
          interestCustom: values.interestCustom.trim(),
          companionType: values.companionType,
          companionName: values.companionName.trim(),
          supportCast: castPayload,
          habit: values.habit,
          habitCustom: values.habitCustom.trim(),
          dream: values.dream.trim(),
          parentLetter: values.parentLetter.trim(),
          artStyle: values.artStyle,
          voice: values.voice,
          genre: values.genre,
          storyPreset: values.storyPreset,
          heroPreset: values.heroPreset,
          eduPreset: values.eduPreset,
          storyMode: values.genre === "story" ? values.storyMode : "",
          language: values.language,
          giftMode: values.giftMode,
        },
        pkg: {
          packageId: values.packageId,
          extraGoods: values.extraGoods,
          acrylicType: values.acrylicType,
          testMode: values.testMode,
          couponCode: values.couponCode.trim(),
        },
        customer: {
          name: values.customerName.trim(),
          phone: values.phone.trim(),
          kakaoId: values.kakaoId.trim(),
          email: values.email.trim(),
          postcode: needsShipping ? values.postcode.trim() : "",
          address: needsShipping ? values.address.trim() : "",
          deliveryMemo: needsShipping ? values.deliveryMemo.trim() : "",
        },
        consent: values.consent,
      };

      const formData = new FormData();
      if (compressedList.length > 0) {
        formData.append(
          "photo",
          compressedList[0],
          compressedList[0].name || "child-photo.jpg"
        );
        for (let index = 1; index < compressedList.length; index += 1) {
          formData.append(
            `childPhoto_${index}`,
            compressedList[index],
            compressedList[index].name || `child-photo-${index + 1}.jpg`
          );
        }
      }
      for (const entry of castPhotoEntries) {
        formData.append(
          `supportCastPhoto_${entry.index}`,
          entry.file,
          entry.file.name || `cast-${entry.index}.jpg`
        );
      }
      if (voiceFile) {
        formData.append(
          "childVoice",
          voiceFile,
          voiceFile.name || "child-voice.m4a"
        );
      }
      formData.append("payload", JSON.stringify(payload));

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      let data: {
        ok?: boolean;
        error?: string;
        orderNo?: string;
        amount?: number;
        id?: string;
        voiceWarning?: string;
      } = {};
      try {
        data = (await response.json()) as typeof data;
      } catch {
        data = {};
      }

      if (!response.ok || !data.ok || !data.orderNo) {
        throw new Error(
          data.error || "주문을 접수하지 못했어요. 잠시 후 다시 시도해 주세요."
        );
      }

      setResult({
        id: data.id ?? "",
        orderNo: data.orderNo,
        amount: data.amount ?? total,
        packageName: selectedPackage?.name ?? "",
        childName: values.childName.trim(),
        testMode: values.testMode,
        genreLabel: selectedGenre.label,
        presetLabel: activePreset?.label ?? selectedGenre.label,
        languageLabel: selectedLanguage.label,
        giftMode: values.giftMode,
        photoCount: compressedList.length,
        voiceIncluded: Boolean(voiceFile),
        voiceWarning: data.voiceWarning ?? null,
      });
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "주문 접수 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetForNewOrder() {
    setResult(null);
    setValues(INITIAL_VALUES);
    for (const url of photoPreviewsRef.current) URL.revokeObjectURL(url);
    setPhotoFiles([]);
    setPhotoPreviews([]);
    setPhotoConsent(false);
    setStep(1);
    setStepError("");
    setSubmitError("");
    setCastRole("");
    setCastName("");
    setCastNotice("");
    for (const draft of castPhotosRef.current) {
      if (draft) URL.revokeObjectURL(draft.preview);
    }
    setCastPhotos([]);
    if (voicePreviewRef.current) URL.revokeObjectURL(voicePreviewRef.current);
    setVoiceFile(null);
    setVoicePreview(null);
    setVoiceNotice("");
  }

  // ======================= 완료 화면 =======================
  if (result) {
    const activeIndex = 0;
    return (
      <div className="min-h-screen bg-ivory">
        <OrderTopBar />
        <main className="container-page py-12 sm:py-20">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl bg-white p-6 text-center shadow-card ring-1 ring-black/5 sm:p-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-coral/10 text-coral-dark">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
              </span>
              <h1 className="mt-4 font-serif text-[25px] font-bold leading-[1.25] tracking-[-0.03em] text-ink sm:text-[30px]">
                주문이 접수되었어요!
              </h1>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
                {result.childName}의 맞춤형 동화 영화 주문서가 꿈결공방에 도착했어요.
                담당자가 카카오톡/문자로 입금 계좌와 제작 안내를 보내드려요.
              </p>

              {result.giftMode && (
                <div className="mt-4 rounded-2xl border border-coral/25 bg-coral/[0.06] px-4 py-3 text-left text-[14px] leading-relaxed text-ink-soft">
                  <strong className="font-bold text-ink">🎁 선물 제작권</strong>으로 접수되었어요.
                  담당자가 카카오톡으로 선물 쿠폰과 입금 계좌를 보내 드리고,
                  받는 분이 아이 사진을 보내면 그때 제작을 시작해요.
                </div>
              )}

              <div className="mt-6 rounded-2xl border border-dashed border-coral/40 bg-coral/[0.04] px-4 py-5">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                  주문번호
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                  {result.orderNo}
                </p>
                <p className="mt-2 text-[13px] text-ink-muted">
                  주문번호를 캡처해 두시면 문의할 때 빠르게 확인돼요.
                </p>
              </div>

              {/* 무통장 입금 안내 */}
              <div
                data-testid="deposit-guide"
                className="mt-4 rounded-2xl border border-coral/25 bg-coral/[0.05] px-4 py-4 text-left text-[14px] leading-relaxed text-ink-soft"
              >
                <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                  무통장 입금 안내
                </p>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <span className="font-semibold text-ink">결제 예정 금액</span>
                  <span className="text-[26px] font-extrabold leading-none tracking-tight text-ink">
                    {formatWon(result.amount)}
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-[13.5px]">
                  <li>· 입금 계좌는 담당자가 카카오톡/문자로 보내 드려요.</li>
                  <li>
                    · 입금자명은{" "}
                    <strong className="font-bold text-ink">
                      주문번호 뒤 4자리({result.orderNo.slice(-4)})
                    </strong>
                    또는 주문자 성함으로 적어 주세요.
                  </li>
                  <li>
                    · <strong className="font-bold text-ink">입금 안내를 확인하고 입금이 완료된 뒤</strong>{" "}
                    제작을 시작해요. 포스터 확인 전·제작 시작 전에는 언제든 100% 취소·환불돼요.
                  </li>
                </ul>
              </div>

              {result.testMode && (
                <div className="mt-4 rounded-2xl bg-amber-soft/20 px-4 py-3 text-left text-[14px] leading-relaxed text-ink-soft">
                  <strong className="font-bold text-ink">지인 테스트 체험 신청</strong>으로 접수되었어요.
                  담당자가 카카오톡으로 체험가와 무통장 입금 계좌를 안내드릴게요.
                </div>
              )}

              <dl className="mt-6 divide-y divide-ink/[0.06] rounded-2xl bg-stone/60 px-4 text-left text-[14.5px]">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">장르 · 프리셋</dt>
                  <dd className="text-right font-semibold text-ink">
                    {result.genreLabel} · {result.presetLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">영화 언어</dt>
                  <dd className="font-semibold text-ink">{result.languageLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">주문 패키지</dt>
                  <dd className="font-semibold text-ink">{result.packageName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">아이 사진</dt>
                  <dd className="font-semibold text-ink">
                    {result.giftMode && result.photoCount === 0
                      ? "사진 없음 · 선물 제작권 (나중에 제출)"
                      : `${result.photoCount}장`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">아이 목소리</dt>
                  <dd className="font-semibold text-ink">
                    {result.voiceIncluded ? "🎤 실제 목소리 녹음 포함" : "미포함 (선택)"}
                  </dd>
                </div>
                {result.voiceWarning && (
                  <div className="py-3">
                    <p className="rounded-xl bg-amber-soft/20 px-3 py-2 text-[12.5px] leading-relaxed text-ink-soft">
                      {result.voiceWarning}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">결제 예정 금액</dt>
                  <dd className="text-[19px] font-extrabold tracking-tight text-ink">{formatWon(result.amount)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">결제 방법</dt>
                  <dd className="font-medium text-ink-soft">무통장 입금 (카카오톡/문자 안내)</dd>
                </div>
              </dl>

              {/* status timeline */}
              <div className="mt-7 text-left">
                <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  제작 진행 상태
                </p>
                <ol className="flex flex-wrap items-center gap-1.5">
                  {ORDER_STATUSES.map((status, index) => (
                    <li key={status} className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${
                          index === activeIndex
                            ? "bg-ink text-ivory"
                            : "bg-stone text-ink-muted"
                        }`}
                      >
                        {status}
                      </span>
                      {index < ORDER_STATUSES.length - 1 && (
                        <span className="text-ink-muted/50" aria-hidden="true">
                          →
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link href="/" className="btn-dark">
                  랜딩으로 돌아가기
                </Link>
                <button type="button" onClick={resetForNewOrder} className="btn-ghost">
                  새 주문 작성하기
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ======================= 주문서 화면 =======================
  return (
    <div className="min-h-screen bg-ivory">
      <OrderTopBar />

      <main className="container-page pb-28 pt-6 sm:pt-10 md:pb-14">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 sm:mb-6">
            <span className="eyebrow">Order &amp; Survey</span>
            <h1 className="mt-2 font-serif text-[28px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[38px]">
              우리 아이 맞춤형 동화 영화 주문서
            </h1>
            <p className="mt-2 text-[14.5px] font-semibold leading-snug text-ink-soft sm:text-[16px]">
              <strong className="font-extrabold text-ink">4단계 · 약 1분이면 끝나요.</strong> 장르·프리셋을 고르고 사진을 올리면 우리 아이만의 동화 영화가 완성돼요.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {GUARANTEE_PILLS.map((pill) => (
                <span
                  key={pill.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-[12.5px] font-extrabold text-ivory"
                >
                  <span aria-hidden="true">{pill.id === "face" ? "🎨" : "✏️"}</span>
                  {pill.label}
                </span>
              ))}
              <span className="hidden items-center gap-1.5 rounded-full bg-stone px-3 py-1 text-[12.5px] font-bold text-ink-soft sm:inline-flex">
                <span aria-hidden="true">🏫</span>
                {GROUP_ORDER_NOTE}
              </span>
            </div>
            <Link
              href="/preview"
              className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl border-2 border-coral/30 bg-gradient-to-r from-[#FFE7D2] to-white px-3.5 py-2 text-[13.5px] font-bold text-ink shadow-soft transition duration-150 hover:-translate-y-0.5 hover:border-coral/60 active:scale-[0.99]"
            >
              <span className="flex items-start gap-2.5">
                <span aria-hidden="true" className="text-lg leading-none">🎁</span>
                <span>
                  처음이신가요? <strong className="font-extrabold text-coral-dark">0원 무료 캐릭터 체험</strong>으로 우리 아이 캐릭터 포스터를 먼저 받아 보세요.
                  <span className="mt-0.5 hidden text-[13px] font-medium text-ink-soft sm:block">
                    캐릭터 포스터 OK 후에만 영상 제작 · 안 닮으면 재제작 · 포스터 확인 전 100% 취소·환불
                  </span>
                </span>
              </span>
              <span className="shrink-0 text-[13.5px] font-extrabold text-coral-dark">무료 체험 →</span>
            </Link>
          </div>

          {/* 진행률 + step indicator */}
          <div className="mb-4 sm:mb-6">
            <p
              data-testid="order-progress"
              className="mb-2 flex items-center justify-between gap-2 text-[13px] font-bold text-ink-soft"
            >
              <span>
                <span className="text-coral-dark">{step}/4</span> 단계 · 약 1분 소요
              </span>
              <span className="font-medium text-ink-muted">{STEP_LABELS[step - 1]}</span>
            </p>
            <ol className="grid grid-cols-4 gap-2">
              {STEP_LABELS.map((label, index) => {
                const stepNumber = index + 1;
                const active = step === stepNumber;
                const done = step > stepNumber;
                return (
                  <li key={label} className="flex flex-col gap-1.5">
                    <span
                      className={`h-1.5 w-full rounded-full ${
                        active || done ? "bg-coral" : "bg-ink/10"
                      }`}
                    />
                    <span
                      className={`flex items-start gap-1.5 text-[12.5px] font-bold leading-tight sm:text-[13px] ${
                        active
                          ? "text-ink"
                          : done
                          ? "text-coral-dark"
                          : "text-ink-muted"
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11.5px] ${
                          active
                            ? "bg-ink text-ivory"
                            : done
                            ? "bg-coral-dark text-white"
                            : "bg-stone text-ink-muted"
                        }`}
                      >
                        {done ? "✓" : stepNumber}
                      </span>
                      <span>{label}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {isTestUrl && values.testMode && (
            <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-soft/60 bg-amber-soft/20 px-4 py-3 text-[13.5px] leading-relaxed text-ink-soft">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-dark text-[12px] font-bold text-white">
                ✓
              </span>
              <p>
                <strong className="font-bold text-ink">지인 테스트 체험</strong>으로 신청 중이에요.
                담당자가 카카오톡으로 체험가와 무통장 입금 계좌를 안내드리고, 실제 제작·발주·배송까지 진행해요.
              </p>
            </div>
          )}

          <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5 sm:p-8">
            {/* ================= STEP 1 ================= */}
            {step === 1 && (
              <div className="space-y-5">
                {/* 3대 장르 선택 */}
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                    Step 1 · 3대 장르 선택
                  </p>
                  <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                    어떤 이야기로 만들어 볼까요?
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
                    장르와 이야기를 고르면 받침 조사(이/가 · 은/는 · 아/야)까지 아이 이름에 맞게 자동으로 붙어요.
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="3대 장르 선택">
                    {GENRES.map((genre) => {
                      const active = values.genre === genre.id;
                      const theme = GENRE_THEMES[genre.id];
                      return (
                        <button
                          key={genre.id}
                          type="button"
                          aria-pressed={active}
                          data-testid={`order-genre-${genre.id}`}
                          onClick={() => update("genre", genre.id)}
                          className={`group relative overflow-hidden rounded-2xl border-2 p-1.5 text-left transition duration-200 active:scale-[0.97] ${
                            active
                              ? `${theme.cardActive} ${theme.ring} ring-2 ${theme.shadow}`
                              : `${theme.cardIdle} hover:-translate-y-0.5 hover:shadow-soft`
                          }`}
                        >
                          <span className="relative block overflow-hidden rounded-xl ring-1 ring-black/5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={theme.image}
                              alt={theme.imageAlt}
                              loading="lazy"
                              className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <span className="absolute left-1.5 top-1.5 hidden rounded-full bg-white/95 px-2 py-0.5 text-[12px] font-extrabold text-ink shadow-soft sm:block">
                              {theme.sticker}
                            </span>
                            {active && (
                              <span
                                aria-hidden="true"
                                className={`absolute right-1.5 top-1.5 flex h-6 w-6 animate-pop items-center justify-center rounded-full ${theme.check} text-[12px] font-black text-white ring-2 ring-white shadow-lift`}
                              >
                                ✓
                              </span>
                            )}
                          </span>
                          <span className="mt-1.5 flex items-center gap-1 px-0.5 text-[13px] font-extrabold leading-tight text-ink sm:text-[14.5px]">
                            <span aria-hidden="true">{genre.emoji}</span>
                            <span className="truncate">
                              <span className="sm:hidden">{genre.shortLabel}</span>
                              <span className="hidden sm:inline">{genre.label}</span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3">
                    <p className="mb-1.5 text-[13.5px] font-extrabold text-ink">
                      이야기 선택{" "}
                      <span className="font-semibold text-ink-muted">— {selectedGenre.shortLabel}</span>
                    </p>
                    <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="장르 프리셋 선택">
                      {genrePresets.map((preset) => {
                        const active = activePreset?.id === preset.id;
                        const theme = GENRE_THEMES[selectedGenre.id];
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            data-testid={`order-preset-${preset.id}`}
                            onClick={() => selectGenrePreset(preset.id)}
                            className={`flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left transition duration-150 active:scale-[0.98] ${
                              active
                                ? `${theme.presetActive} ${theme.ring} ring-2 shadow-soft`
                                : "border-ink/[0.1] bg-white hover:border-coral/40 hover:shadow-soft"
                            }`}
                          >
                            <span className="min-w-0 flex-1 text-[13.5px] font-extrabold leading-snug text-ink">
                              <span aria-hidden="true">{preset.emoji}</span>{" "}
                              <span className="truncate">{preset.label}</span>
                            </span>
                            {active && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-dark text-[11px] font-black text-white shadow-soft">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedGenre.id === "story" && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-ink">재생 모드</span>
                      {STORY_MODES.map((mode) => {
                        const active = values.storyMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => update("storyMode", mode.id)}
                            className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 text-[13px] font-bold transition ${
                              active
                                ? "bg-ink text-ivory"
                                : "border border-ink/15 bg-white text-ink-soft hover:border-ink/40"
                            }`}
                          >
                            {mode.emoji} {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <details
                    className="group mt-3 rounded-2xl bg-night text-ivory"
                    data-testid="order-story-preview"
                  >
                    <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4">
                      <span className="min-w-0 text-[13.5px] font-bold text-white sm:text-[14.5px]">
                        📖 스토리 미리보기 · {storyPreview.presetEmoji} {storyPreview.title}
                      </span>
                      <span className="shrink-0 text-[12.5px] font-semibold text-amber-soft">
                        펼쳐 보기
                      </span>
                    </summary>
                    <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                      <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-amber-soft">
                        Story Preview · {storyPreview.genreLabel}
                        {storyPreview.modeLabel ? ` · ${storyPreview.modeEmoji} ${storyPreview.modeLabel}` : ""}
                        {storyPreview.usingSampleName
                          ? " · 이름을 입력하면 바로 반영"
                          : ` · ${storyPreview.name} 이름 적용`}
                      </p>
                      <div className="mt-2 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.05] p-3 text-[13.5px] leading-relaxed text-white/90">
                        {storyPreview.narration.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                        <p className="font-bold text-amber-soft">{storyPreview.dialogue}</p>
                      </div>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-white/80">
                        받침에 맞춰{" "}
                        <strong className="font-semibold text-white">이/가 · 은/는 · 아/야</strong>{" "}
                        조사가 자동으로 붙어요.
                      </p>
                    </div>
                  </details>
                </div>

                {/* 영화 언어 (한/영 선택) — 컴팩트 칩 */}
                <div>
                  <FieldLabel>영화 언어 · 한/영 선택</FieldLabel>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="영화 언어 선택">
                    {LANGUAGES.map((lang) => {
                      const active = values.language === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          aria-pressed={active}
                          data-testid={`order-language-${lang.id}`}
                          onClick={() => update("language", lang.id)}
                          className={`chip ${active ? "chip-active" : ""} !text-[13.5px]`}
                        >
                          {lang.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="field-hint">{selectedLanguage.description}</p>
                </div>

                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                    Step 1 · 아이 기본정보
                  </p>
                  <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                    누구의 동화 영화를 만들어 볼까요?
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="childName">아이 이름 또는 애칭</FieldLabel>
                    <input
                      id="childName"
                      type="text"
                      maxLength={12}
                      value={values.childName}
                      onChange={(event) => update("childName", event.target.value)}
                      placeholder="예: 서아, 콩이"
                      className="input-field"
                    />
                    <p className="field-hint">최대 12자 · 영상 속 주인공의 이름이 돼요.</p>
                  </div>

                  <div>
                    <FieldLabel htmlFor="childAge">나이</FieldLabel>
                    <select
                      id="childAge"
                      value={values.childAge}
                      onChange={(event) => update("childAge", event.target.value)}
                      className="input-field appearance-none"
                    >
                      <option value="">나이를 선택해 주세요</option>
                      {AGE_OPTIONS.map((age) => (
                        <option key={age} value={age}>
                          {age}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel>성별</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {GENDER_OPTIONS.map((gender) => (
                        <Chip
                          key={gender}
                          active={values.childGender === gender}
                          onClick={() => update("childGender", gender)}
                        >
                          {gender}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </div>

                {/* photo upload (최대 2장) + 선물 제작권 */}
                <div>
                  <div className="mb-3 rounded-2xl border border-coral/25 bg-coral/[0.05] p-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-[14px] font-bold text-ink">
                          🎁 사진 없이 먼저 선물하기
                          <span className="rounded-full bg-ink px-2 py-0.5 text-[12px] font-bold text-amber-soft">
                            선물 제작권
                          </span>
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                          사진이 아직 없어도 먼저 접수하고 선물 쿠폰을 받아요. 받는 분이 나중에 아이 사진을 보내면 제작을 시작해요.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={values.giftMode}
                        aria-label="사진 없이 선물 제작권으로 주문"
                        data-testid="order-gift-toggle"
                        onClick={() => update("giftMode", !values.giftMode)}
                        className={`relative mt-0.5 inline-flex h-11 w-14 shrink-0 items-center rounded-full transition-colors ${
                          values.giftMode ? "bg-coral-dark" : "bg-ink/15"
                        }`}
                      >
                        <span
                          className={`ml-1 inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                            values.giftMode ? "translate-x-6" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                    {values.giftMode && (
                      <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-[13px] font-semibold text-coral-dark">
                        ✓ 선물 제작권으로 접수돼요 · 사진 없이 주문 가능하며, 담당자가 카카오톡으로 선물 쿠폰을 보내 드려요.
                      </p>
                    )}
                  </div>

                  <FieldLabel htmlFor="photoInput">
                    아이 얼굴 사진 <span className="text-coral-dark">최대 2장 · 정면·웃는 사진 2장 권장</span>
                    {values.giftMode && (
                      <span className="ml-1.5 text-[12px] font-medium text-ink-muted">
                        선물 제작권은 나중에 제출해도 OK
                      </span>
                    )}
                  </FieldLabel>

                  {/* 사진 업로드 가이드 */}
                  <div
                    role="note"
                    aria-label="닮게 나오는 사진 팁"
                    data-testid="order-photo-guide"
                    className="rounded-2xl border border-coral/20 border-l-4 border-l-coral bg-coral/[0.05] px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-ink-soft"
                  >
                    <strong className="font-extrabold text-ink">닮게 나오는 사진 팁</strong> · 모자·선글라스·간식이나 손으로 얼굴을 가리지 않은{" "}
                    <strong className="font-extrabold text-ink">정면·웃는 사진</strong> 2장을 올려 주세요.
                  </div>

                  {photoPreviews.length > 0 && (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2" aria-label="업로드한 아이 사진 목록">
                      {photoPreviews.map((preview, index) => (
                        <div
                          key={`${preview}-${index}`}
                          className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-stone/50 p-3"
                        >
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={preview}
                              alt={`업로드한 아이 사진 ${index + 1} 미리보기`}
                              className="h-full w-full object-cover"
                            />
                            {index === 0 && (
                              <span className="absolute left-1 top-1 rounded-full bg-ink/85 px-1.5 py-0.5 text-[10.5px] font-bold text-ivory">
                                대표
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-semibold text-ink">
                              {photoFiles[index]?.name || `아이 사진 ${index + 1}`}
                            </p>
                            <p className="mt-0.5 text-[12px] text-ink-muted">
                              {photoFiles[index] ? formatBytes(photoFiles[index].size) : ""}{" "}
                              {index === 0 ? "· 대표 사진" : "· 추가 사진"}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => removePhotoAt(index)}
                                className="inline-flex items-center rounded-full border border-coral/30 bg-white px-3 py-1 text-[12.5px] font-semibold text-coral-dark hover:bg-coral/5"
                              >
                                사진 빼기
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {photoPreviews.length < MAX_CHILD_PHOTOS && (
                    <label
                      htmlFor="photoInput"
                      onDragOver={(event: DragEvent<HTMLLabelElement>) => {
                        event.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(event: DragEvent<HTMLLabelElement>) => {
                        event.preventDefault();
                        setDragActive(false);
                        addPhotoFiles(event.dataTransfer.files);
                      }}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition ${
                        photoPreviews.length > 0 ? "mt-2.5 py-3.5" : "mt-2.5 py-5"
                      } ${
                        dragActive
                          ? "border-coral bg-coral/[0.06]"
                          : "border-ink/15 bg-stone/40 hover:border-coral/60 hover:bg-coral/[0.03]"
                      }`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-coral-dark shadow-soft">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 16V5" />
                          <path d="M7.5 9.5L12 5l4.5 4.5" />
                          <path d="M5 19h14" />
                        </svg>
                      </span>
                      <span className="mt-2 text-[14px] font-bold text-ink">
                        {photoPreviews.length === 0
                          ? "사진을 여기로 끌어다 놓거나 눌러서 올리기"
                          : `사진 더 추가하기 (${photoPreviews.length}/${MAX_CHILD_PHOTOS})`}
                      </span>
                      <span className="mt-1 text-[13px] text-ink-muted">
                        JPG · PNG · WEBP · HEIC · 15MB 이하 · 최대 2장 (한 번에 2장까지 선택 OK)
                      </span>
                    </label>
                  )}

                  <input
                    id="photoInput"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      addPhotoFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />

                  <ul className="mt-2 grid gap-1 text-[13px] leading-relaxed text-ink-muted sm:grid-cols-2">
                    <li>· 선명한 정면·웃는 사진 2장을 올리면 실물과 훨씬 더 닮아요. (혼자 나온 사진 권장)</li>
                    <li>· 원본 사진은 제작 완료 후 자동 삭제 · AI 학습 미사용</li>
                  </ul>

                  {photoPreviews.length > 0 && (
                    <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-2xl bg-stone/60 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-soft">
                      <input
                        type="checkbox"
                        checked={photoConsent}
                        onChange={(event) => setPhotoConsent(event.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#BE4130]"
                      />
                      <span>
                        아이 사진은 주인공 캐릭터 제작 목적으로만 사용하며, 제작 완료 후 원본이 자동 삭제되는 것에 동의해요.
                      </span>
                    </label>
                  )}

                  {/* 아이 실제 목소리 녹음 (선택) — 기본 접힘 */}
                  <details
                    className="mt-4 rounded-2xl border border-coral/20 bg-white/80"
                    data-testid="order-voice-details"
                  >
                    <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-2 px-4 py-3 sm:px-5">
                      <span className="text-[15px] font-bold tracking-[-0.02em] text-ink">
                        🎤 우리 아이 실제 목소리 넣기{" "}
                        <span className="text-[13px] font-semibold text-ink-muted">선택</span>
                      </span>
                      <span className="shrink-0 text-[12.5px] font-extrabold text-coral-dark">
                        펼쳐 보기
                      </span>
                    </summary>
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                    <p className="rounded-xl bg-coral/[0.05] px-3.5 py-3 text-[13.5px] leading-relaxed text-ink-soft">
                      {"아이폰 음성메모(.m4a)나 짧은 녹음(10~30초)을 올리시면 결정적인 대사에 실제 우리 아이 목소리가 나와요! 추천 대사: '엄마 아빠 사랑해요! 내가 해냈어!'"}
                    </p>

                    {voicePreview && voiceFile ? (
                      <div className="mt-3 rounded-2xl border border-coral/25 bg-coral/[0.05] p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-bold text-ink">
                              🎤 {voiceFile.name}
                            </p>
                            <p className="mt-0.5 text-[12px] text-ink-muted">
                              {formatBytes(voiceFile.size)} · 아래 미리듣기로 확인해 보세요
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={removeVoiceFile}
                            className="inline-flex shrink-0 items-center rounded-full border border-coral/30 bg-white px-3 py-1 text-[12.5px] font-semibold text-coral-dark hover:bg-coral/5"
                          >
                            녹음 삭제
                          </button>
                        </div>
                        <audio
                          controls
                          src={voicePreview}
                          aria-label="우리 아이 목소리 녹음 미리듣기"
                          data-testid="order-voice-preview"
                          className="mt-2.5 w-full"
                        />
                      </div>
                    ) : (
                      <label
                        htmlFor="childVoiceInput"
                        className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/15 bg-stone/40 px-5 py-6 text-center transition hover:border-coral/60 hover:bg-coral/[0.03]"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-coral-dark shadow-soft">
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="9" y="3" width="6" height="11" rx="3" />
                            <path d="M5 11a7 7 0 0 0 14 0" />
                            <path d="M12 18v3" />
                            <path d="M9 21h6" />
                          </svg>
                        </span>
                        <span className="mt-2.5 text-sm font-bold text-ink">
                          아이 목소리 녹음을 눌러서 올리기
                        </span>
                        <span className="mt-1 text-[12.5px] text-ink-muted">
                          M4A · MP3 · WAV · AAC · OGG · 15MB 이하 · 10~30초 권장
                        </span>
                      </label>
                    )}

                    <input
                      id="childVoiceInput"
                      type="file"
                      accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg"
                      className="sr-only"
                      data-testid="order-voice-input"
                      onChange={(event: ChangeEvent<HTMLInputElement>) => {
                        handleVoiceFile(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />

                    {voiceNotice && (
                      <p
                        role="alert"
                        className="mt-2 rounded-xl bg-coral/[0.08] px-3 py-2 text-[12.5px] font-medium text-coral-dark"
                      >
                        {voiceNotice}
                      </p>
                    )}

                    <p className="mt-2.5 text-[13px] leading-relaxed text-ink-muted">
                      · 선택 항목이에요. 올리지 않아도 주문과 제작에는 아무 영향이 없어요.
                      조용한 곳에서 아이가 또박또박 말한 10~30초 녹음을 권해요.
                    </p>
                    </div>
                  </details>
                </div>
              </div>
            )}

            {/* ================= STEP 2 ================= */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                    Step 2 · 성격 · 취향 · 단짝 캐릭터
                  </p>
                  <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                    아이는 어떤 아이인가요?
                  </h2>
                </div>

                {/* personality */}
                <div>
                  <FieldLabel>
                    아이의 성격 <span className="text-coral-dark">최대 3개</span>
                  </FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {PERSONALITY_OPTIONS.map((option) => (
                      <Chip
                        key={option}
                        active={values.personality.includes(option)}
                        onClick={() => toggleListValue("personality", option, 3)}
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                  <p className="field-hint">
                    {values.personality.length}/3 선택 · 고른 성격에 따라 주인공의 표정과 이야기의 문장이 달라져요.
                  </p>
                </div>

                {/* interests */}
                <div>
                  <FieldLabel>
                    좋아하는 동물 · 소재 <span className="text-coral-dark">1개 이상</span>
                  </FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((option) => (
                      <Chip
                        key={option}
                        active={values.interests.includes(option)}
                        onClick={() => toggleListValue("interests", option, 3)}
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                  <input
                    type="text"
                    maxLength={40}
                    value={values.interestCustom}
                    onChange={(event) => update("interestCustom", event.target.value)}
                    placeholder="찾는 것이 없나요? 직접 적어 주세요 (예: 기차, 뽀로로)"
                    className="input-field mt-3"
                  />
                  <p className="field-hint">
                    직접 적으면 그 소재가 동화 영화의 무대가 돼요.
                  </p>
                </div>

                {/* companion */}
                <div>
                  <FieldLabel>
                    함께하는 단짝 캐릭터 <span className="text-coral-dark">필수</span>
                  </FieldLabel>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {COMPANION_TYPES.map((type) => {
                      const active = values.companionType === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => update("companionType", type.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            active
                              ? "border-ink bg-ink text-ivory shadow-soft"
                              : "border-ink/[0.12] bg-white text-ink hover:border-ink/35"
                          }`}
                        >
                          <p className="text-[14px] font-bold">{type.label}</p>
                          <p className={`mt-0.5 text-[12.5px] leading-snug ${active ? "text-white/70" : "text-ink-muted"}`}>
                            {type.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3">
                    <FieldLabel htmlFor="companionName" optional>
                      단짝 이름 직접 짓기 (최대 16자)
                    </FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {selectedCompanion.examples.map((name) => (
                        <Chip
                          key={name}
                          active={values.companionName === name}
                          onClick={() => update("companionName", name)}
                        >
                          {name}
                        </Chip>
                      ))}
                    </div>
                    <input
                      id="companionName"
                      type="text"
                      maxLength={16}
                      value={values.companionName}
                      onChange={(event) => update("companionName", event.target.value)}
                      placeholder={`예: ${selectedCompanion.examples[0]}`}
                      className="input-field mt-2.5"
                    />
                  </div>
                </div>

                {/* supporting cast (최대 3명) — 기본 접힘 */}
                <details
                  className="rounded-2xl border border-ink/10 bg-stone/40"
                  data-testid="order-cast-details"
                >
                  <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[14.5px] font-extrabold text-ink">
                      함께 등장할 조연 추가{" "}
                      <span className="text-[13px] font-semibold text-ink-muted">
                        선택 · 최대 {SUPPORT_CAST_MAX}명
                      </span>
                    </span>
                    <span className="shrink-0 text-[12.5px] font-extrabold text-coral-dark" aria-live="polite">
                      {values.supportCast.length > 0
                        ? `${values.supportCast.length}명 · 펼쳐 보기`
                        : "펼쳐 보기"}
                    </span>
                  </summary>
                  <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                  <p className="mb-3 text-[13px] leading-relaxed text-ink-muted">
                    가족·형제·반려동물·친구도 동화 영화에 함께 등장해요. 빠른 선택을 누르거나 관계와 이름을 직접 적어 주세요.
                  </p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="조연 빠른 선택">
                    {SUPPORT_CAST_PRESETS.map((preset) => {
                      const active = values.supportCast.some(
                        (item) => item.role === preset.role && !item.name
                      );
                      return (
                        <Chip
                          key={preset.id}
                          active={active}
                          onClick={() => toggleCastPreset(preset)}
                        >
                          <span aria-hidden="true" className="mr-1">
                            {preset.emoji}
                          </span>
                          {preset.role}
                        </Chip>
                      );
                    })}
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <input
                      id="castRoleCustom"
                      type="text"
                      maxLength={10}
                      value={castRole}
                      onChange={(event) => setCastRole(event.target.value)}
                      placeholder="관계 (예: 할머니)"
                      aria-label="조연 관계"
                      className="input-field"
                    />
                    <input
                      id="castNameCustom"
                      type="text"
                      maxLength={12}
                      value={castName}
                      onChange={(event) => setCastName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addCustomCast();
                        }
                      }}
                      placeholder="이름 (예: 순이)"
                      aria-label="조연 이름"
                      className="input-field"
                    />
                    <button
                      type="button"
                      onClick={addCustomCast}
                      className="btn-ghost justify-center !py-3"
                    >
                      조연 추가
                    </button>
                  </div>

                  {values.supportCast.length > 0 && (
                    <ul
                      className="mt-3 grid gap-3 sm:grid-cols-2"
                      aria-label="선택한 조연과 실제 얼굴 사진"
                    >
                      {values.supportCast.map((item, index) => {
                        const draft = castPhotos[index] ?? null;
                        const inputId = `castPhotoInput-${index}`;
                        return (
                          <li
                            key={`${item.role}-${item.name}-${index}`}
                            className="rounded-2xl border border-ink/10 bg-stone/40 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-ink py-1 pl-3 pr-2.5 text-[13.5px] font-semibold text-ivory">
                                <span className="truncate">
                                  {item.emoji} {supportCastLabel(item)}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCastAt(index)}
                                aria-label={`${supportCastLabel(item)} 조연 빼기`}
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-ink-muted ring-1 ring-ink/10 transition hover:text-coral-dark"
                              >
                                ✕
                              </button>
                            </div>

                            {draft ? (
                              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-coral/25 bg-white p-2.5">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={draft.preview}
                                  alt={`${supportCastLabel(item)} 얼굴 사진 미리보기`}
                                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-black/10"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-semibold text-ink">
                                    {draft.file.name || "조연 얼굴 사진"}
                                  </p>
                                  <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                                    {formatBytes(draft.file.size)} · &lsquo;{castExclaim(item.role)}&rsquo; 연출에 사용돼요.
                                  </p>
                                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    <label
                                      htmlFor={inputId}
                                      className="inline-flex cursor-pointer items-center rounded-full border border-ink/15 bg-white px-2.5 py-1 text-[12px] font-semibold text-ink hover:border-ink/40"
                                    >
                                      바꾸기
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => removeCastPhotoAt(index)}
                                      className="inline-flex items-center rounded-full border border-coral/30 bg-white px-2.5 py-1 text-[12px] font-semibold text-coral-dark hover:bg-coral/5"
                                    >
                                      사진 빼기
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <label
                                htmlFor={inputId}
                                className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-ink/20 bg-white/70 px-3 py-2.5 transition hover:border-coral/60 hover:bg-coral/[0.03]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral/10 text-coral-dark"
                                >
                                  📷
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-bold leading-snug text-ink">
                                    실제 얼굴 사진 넣기 (선택 · &lsquo;{castExclaim(item.role)}&rsquo; 연출)
                                  </span>
                                  <span className="mt-0.5 block text-[12px] leading-snug text-ink-muted">
                                    JPG · PNG · WEBP · HEIC · 15MB 이하 · 사진 없이도 주문돼요
                                  </span>
                                </span>
                              </label>
                            )}
                            <input
                              id={inputId}
                              data-testid={`cast-photo-input-${index}`}
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              aria-label={`${supportCastLabel(item)} 실제 얼굴 사진 업로드`}
                              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                                handleCastPhotoAt(index, event.target.files?.[0]);
                                event.target.value = "";
                              }}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {castNotice && (
                    <p
                      role="status"
                      className="mt-2 text-[13px] font-semibold text-coral-dark"
                    >
                      {castNotice}
                    </p>
                  )}
                  <p className="field-hint">
                    {values.supportCast.length > 0
                      ? `${supportCastSummary} — ${
                          values.childName.trim() || "아이"
                        }의 동화 영화에 함께 등장해요.${
                          castPhotoCount > 0
                            ? ` 실제 얼굴 사진 ${castPhotoCount}장이 함께 반영돼요.`
                            : " 실제 얼굴 사진을 넣으면 아이가 '우리 엄마 나왔다!' 하며 더 좋아해요."
                        }`
                      : "조연을 추가하면 미리보기 출연진과 주문 요약에 함께 표시돼요. 실제 얼굴 사진은 선택이에요."}
                  </p>
                  </div>
                </details>

                {/* 선택 항목: 습관·꿈·부모 편지 — 기본 접힘 */}
                <details
                  className="rounded-2xl border border-ink/10 bg-stone/40"
                  data-testid="order-optional-details"
                >
                  <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[14.5px] font-extrabold text-ink">
                      습관 · 꿈 · 부모의 한마디 편지{" "}
                      <span className="text-[13px] font-semibold text-ink-muted">선택</span>
                    </span>
                    <span className="shrink-0 text-[12.5px] font-extrabold text-coral-dark">
                      더 채우기
                    </span>
                  </summary>
                  <div className="space-y-5 px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                <div>
                  <FieldLabel optional>
                    요즘 가장 응원하고 싶은 습관
                  </FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {HABIT_OPTIONS.map((option) => (
                      <Chip
                        key={option}
                        active={values.habit === option}
                        onClick={() =>
                          update("habit", values.habit === option ? "" : option)
                        }
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={values.habitCustom}
                    onChange={(event) => update("habitCustom", event.target.value)}
                    placeholder="직접 적어 주세요 (선택)"
                    className="input-field mt-3"
                  />
                  <p className="field-hint">
                    작은 습관도 동화 속에서는 모험의 목표가 돼요. 고르지 않아도 괜찮아요.
                  </p>
                </div>

                {/* dream & letter */}
                <div className="grid gap-5">
                  <div>
                    <FieldLabel htmlFor="dream" optional>
                      아이의 꿈
                    </FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {DREAM_OPTIONS.map((option) => (
                        <Chip
                          key={option}
                          active={values.dream === option}
                          onClick={() =>
                            update("dream", values.dream === option ? "" : option)
                          }
                        >
                          {option}
                        </Chip>
                      ))}
                    </div>
                    <input
                      id="dream"
                      type="text"
                      maxLength={20}
                      value={values.dream}
                      onChange={(event) => update("dream", event.target.value)}
                      placeholder="직접 적어도 좋아요 (예: 발레리나)"
                      className="input-field mt-2.5"
                    />
                    <p className="field-hint">꿈은 마지막 장면의 반짝이는 씨앗이 돼요.</p>
                  </div>

                  <div>
                    <FieldLabel htmlFor="parentLetter" optional>
                      부모의 한마디 편지
                    </FieldLabel>
                    <textarea
                      id="parentLetter"
                      rows={4}
                      maxLength={180}
                      value={values.parentLetter}
                      onChange={(event) => update("parentLetter", event.target.value)}
                      placeholder="예: 서아야, 언제나 호기심 가득한 우리 딸. 세상 어디든 용기 있게 날아가렴."
                      className="input-field resize-none leading-relaxed"
                    />
                    <p className="field-hint">
                      {values.parentLetter.length}/180 · 편지는 동화 영화 마지막 장면의 내레이션과 자막으로 담겨요. 비워 두어도 따뜻하게 채워 드려요.
                    </p>
                  </div>
                </div>
                  </div>
                </details>

                {/* style & voice */}
                <div className="grid gap-4">
                  <div>
                    <FieldLabel>화풍</FieldLabel>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ART_STYLES.map((style) => {
                        const active = values.artStyle === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => update("artStyle", style.id)}
                            className={`overflow-hidden rounded-xl border-2 text-left transition ${
                              active
                                ? "border-coral-dark bg-coral/[0.06] ring-2 ring-coral/25"
                                : "border-ink/[0.12] bg-white hover:border-ink/35"
                            }`}
                          >
                            {style.sampleImage && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={style.sampleImage}
                                alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                                loading="lazy"
                                className="aspect-[16/10] w-full object-cover"
                              />
                            )}
                            <span className="block p-2.5">
                              <span className="block text-[14px] font-bold text-ink">{style.label}</span>
                              <span className="mt-0.5 block line-clamp-2 text-[12.5px] leading-snug text-ink-muted">{style.desc}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="voice">내레이션 목소리</FieldLabel>
                    <select
                      id="voice"
                      value={values.voice}
                      onChange={(event) => update("voice", event.target.value)}
                      className="input-field appearance-none"
                    >
                      {VOICE_OPTIONS.map((voice) => (
                        <option key={voice} value={voice}>
                          {voice}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ================= STEP 3 ================= */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                    Step 3 · 패키지 &amp; 굿즈
                  </p>
                  <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                    마음에 드는 구성으로 골라 주세요
                  </h2>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                    모든 구성 공통 · {QUALITY_STANDARD_SUMMARY}
                  </p>
                </div>

                <div className="grid gap-2.5">
                  {PACKAGES.map((pkg) => {
                    const active = values.packageId === pkg.id;
                    const style = ORDER_PACKAGE_STYLE[pkg.id] ?? ORDER_PACKAGE_STYLE.mini_movie;
                    const dark = active && pkg.id === "full_movie";
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update("packageId", pkg.id)}
                        className={`rounded-2xl border-2 p-3.5 text-left transition duration-200 active:scale-[0.99] sm:p-4 ${
                          active ? style.active : `${style.idle} text-ink shadow-soft`
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[18px] font-extrabold tracking-[-0.02em] ${dark ? "text-white" : "text-ink"}`}>
                                {pkg.name}
                              </span>
                              {pkg.recommended && pkg.badgeLabel && (
                                <span className={`rounded-full px-2.5 py-1 text-[12px] font-extrabold shadow-soft ${
                                  dark ? "bg-amber-soft text-ink" : "bg-coral-dark text-white"
                                }`}>
                                  {pkg.badgeLabel}
                                </span>
                              )}
                            </div>
                            <p className={`mt-0.5 text-[13.5px] font-semibold ${dark ? "text-white/80" : style.accent}`}>
                              {pkg.tagline}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 text-right">
                            <div>
                              {pkg.originalPrice && (
                                <p className={`text-[13px] line-through ${dark ? "text-white/60" : "text-ink-muted"}`}>
                                  {formatWon(pkg.originalPrice)}
                                </p>
                              )}
                              <p className={`text-[26px] font-black leading-none tracking-[-0.04em] ${dark ? "text-white" : "text-ink"}`}>
                                {formatWon(pkg.price)}
                              </p>
                              {pkg.discountLabel && (
                                <p className={`mt-1 text-[12.5px] font-bold ${dark ? "text-amber-soft" : "text-coral-dark"}`}>
                                  {pkg.discountLabel}
                                </p>
                              )}
                            </div>
                            <span
                              aria-hidden="true"
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[15px] font-black shadow-soft ${
                                active
                                  ? "bg-coral-dark text-white"
                                  : "border-2 border-ink/15 bg-white text-transparent"
                              }`}
                            >
                              ✓
                            </span>
                          </div>
                        </div>
                        <ul className={`mt-2 space-y-0.5 text-[13.5px] leading-relaxed ${dark ? "text-white/85" : "text-ink-soft"}`}>
                          {pkg.includes
                            .filter(
                              (item) =>
                                !(QUALITY_STANDARD as readonly string[]).includes(item)
                            )
                            .map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>

                {/* acrylic choice */}
                {showAcrylicChoice && (
                  <div className="rounded-2xl border border-ink/10 bg-stone/50 p-4 sm:p-5">
                    <FieldLabel>8T 아크릴 소장품 유형</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {(["블럭", "포스터"] as const).map((type) => (
                        <Chip
                          key={type}
                          active={values.acrylicType === type}
                          onClick={() => update("acrylicType", type)}
                        >
                          {type === "블럭" ? "8T 입체 아크릴 블럭" : "패브릭 포스터"}
                        </Chip>
                      ))}
                    </div>
                    <p className="field-hint">
                      {values.acrylicType === "블럭"
                        ? "8T 두께의 입체 아크릴 블럭으로 책상·선반에 세워 두기 좋아요."
                        : "패브릭 포스터로 아이 방 벽면에 걸어 두기 좋아요."}
                    </p>
                  </div>
                )}

                {/* extra goods — 컴팩트 2열 · 기본 접힘 */}
                <details
                  className="rounded-2xl border border-ink/10 bg-stone/40"
                  data-testid="order-goods-details"
                >
                  <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[14.5px] font-extrabold text-ink">
                      추가 굿즈 더하기{" "}
                      <span className="text-[13px] font-semibold text-ink-muted">선택</span>
                    </span>
                    <span className="shrink-0 text-[12.5px] font-extrabold text-coral-dark">
                      {values.extraGoods.length > 0
                        ? `${values.extraGoods.length}개 선택 · 펼쳐 보기`
                        : "펼쳐 보기"}
                    </span>
                  </summary>
                  <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {GOODS.map((goods) => {
                      const active = values.extraGoods.includes(goods.id);
                      const included = includedGoods.includes(goods.id);
                      return (
                        <button
                          key={goods.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleListValue("extraGoods", goods.id)}
                          className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border-2 px-2.5 py-2 text-left transition duration-150 active:scale-[0.99] ${
                            active
                              ? "border-coral-dark bg-coral/[0.07] ring-2 ring-coral/25"
                              : "border-ink/[0.1] bg-white hover:border-coral/40"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={goods.image}
                              alt={goods.alt}
                              loading="lazy"
                              className="h-11 w-11 shrink-0 rounded-lg object-cover ring-1 ring-black/10"
                            />
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-black ${
                                active
                                  ? "border-coral-dark bg-coral-dark text-white"
                                  : "border-ink/20 bg-white text-transparent"
                              }`}
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13.5px] font-extrabold leading-snug text-ink">
                                {goods.name}
                                {included && (
                                  <span className="ml-1.5 rounded-full bg-stone px-2 py-0.5 text-[11.5px] font-bold text-ink-soft">
                                    기본 포함
                                  </span>
                                )}
                              </span>
                              <span className="block text-[12.5px] text-ink-soft">
                                {included ? "1개 더 추가" : "선택 옵션"}
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 text-right text-[13.5px] font-extrabold text-ink">
                            +{formatWon(goods.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  </div>
                </details>

                {/* test mode + coupon — ?test=1 URL 파라미터가 있을 때만 노출 */}
                {isTestUrl && (
                  <div className="rounded-2xl border border-coral/25 bg-coral/[0.05] p-3.5 sm:p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[14px] font-bold text-ink">지인 테스트 체험으로 신청</p>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                          담당자가 카카오톡으로 체험가와 무통장 입금 계좌를 안내드려요.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={values.testMode}
                        aria-label="지인 테스트 체험으로 신청"
                        onClick={() => update("testMode", !values.testMode)}
                        className={`relative mt-0.5 inline-flex h-11 w-14 shrink-0 items-center rounded-full transition-colors ${
                          values.testMode ? "bg-coral-dark" : "bg-ink/15"
                        }`}
                      >
                        <span
                          className={`ml-1 inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                            values.testMode ? "translate-x-6" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {values.testMode && (
                      <div className="mt-3">
                        <FieldLabel htmlFor="couponCode" optional>
                          지인 테스트 코드 / 쿠폰
                        </FieldLabel>
                        <input
                          id="couponCode"
                          type="text"
                          maxLength={30}
                          value={values.couponCode}
                          onChange={(event) => update("couponCode", event.target.value)}
                          placeholder="전달받은 코드가 있으면 적어 주세요 (예: FRIEND01)"
                          className="input-field uppercase placeholder:normal-case"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* summary */}
                <div className="rounded-2xl bg-stone/70 p-3.5 sm:p-4">
                  <p className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    주문 요약
                  </p>
                  <dl className="mt-2.5 space-y-1.5 text-[14px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">장르 · 프리셋</dt>
                      <dd className="text-right font-semibold text-ink">
                        {selectedGenre.emoji} {selectedGenre.label}
                        {activePreset ? ` · ${activePreset.label}` : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">영화 언어</dt>
                      <dd className="font-semibold text-ink">{selectedLanguage.label}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">아이 사진</dt>
                      <dd className="text-right font-semibold text-ink">
                        {values.giftMode && photoFiles.length === 0
                          ? "선물 제작권 · 사진은 나중에"
                          : `${photoFiles.length}장`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">{selectedPackage?.name ?? "패키지"} </dt>
                      <dd className="font-semibold text-ink">{formatWon(selectedPackage?.price ?? 0)}</dd>
                    </div>
                    {values.extraGoods.length > 0 &&
                      values.extraGoods.map((id) => {
                        const goods = GOODS.find((g) => g.id === id);
                        if (!goods) return null;
                        return (
                          <div key={id} className="flex justify-between gap-3">
                            <dt className="text-ink-soft">+ {goods.name} 추가</dt>
                            <dd className="font-semibold text-ink">{formatWon(goods.price)}</dd>
                          </div>
                        );
                      })}
                    {values.supportCast.length > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-ink-soft">함께 등장하는 조연</dt>
                        <dd className="text-right font-semibold text-ink">
                          {supportCastSummary}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-end justify-between gap-3 border-t border-ink/10 pt-2.5">
                      <dt className="text-sm font-bold text-ink">합계</dt>
                      <dd className="text-[24px] font-black tracking-[-0.03em] text-ink">{formatWon(total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                    실제 결제는 주문 접수 후 카카오톡/문자로 안내되는 무통장 입금으로 진행돼요. 주소
                    입력은 굿즈 실물이 포함될 때만 필요해요.
                    {isTestUrl && values.testMode && " 지인 테스트 체험가는 담당자 안내 시 적용돼요."}
                  </p>
                </div>
              </div>
            )}

            {/* ================= STEP 4 ================= */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                    Step 4 · 주문자 정보{needsShipping ? " & 배송지" : ""}
                  </p>
                  <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                    {needsShipping ? "어디로 보내 드릴까요?" : "연락받으실 정보를 알려 주세요"}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <FieldLabel htmlFor="customerName">주문자 성함</FieldLabel>
                    <input
                      id="customerName"
                      type="text"
                      maxLength={30}
                      value={values.customerName}
                      onChange={(event) => update("customerName", event.target.value)}
                      placeholder="예: 조예원"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <FieldLabel htmlFor="phone">연락처</FieldLabel>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      maxLength={20}
                      value={values.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="010-1234-5678"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <FieldLabel htmlFor="kakaoId" optional>
                      카카오톡 ID
                    </FieldLabel>
                    <input
                      id="kakaoId"
                      type="text"
                      maxLength={40}
                      value={values.kakaoId}
                      onChange={(event) => update("kakaoId", event.target.value)}
                      placeholder="입금·제작 안내 받을 카카오톡 ID"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <FieldLabel htmlFor="email" optional>
                      이메일
                    </FieldLabel>
                    <input
                      id="email"
                      type="email"
                      maxLength={80}
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder="example@email.com"
                      className="input-field"
                    />
                  </div>

                  {needsShipping ? (
                    <>
                      <div className="col-span-2">
                        <FieldLabel htmlFor="postcode" optional>
                          우편번호
                        </FieldLabel>
                        <input
                          id="postcode"
                          type="text"
                          inputMode="numeric"
                          maxLength={10}
                          value={values.postcode}
                          onChange={(event) => update("postcode", event.target.value)}
                          placeholder="예: 06236"
                          className="input-field sm:max-w-[200px]"
                        />
                      </div>

                      <div className="col-span-2">
                        <FieldLabel htmlFor="address">배송지 주소</FieldLabel>
                        <input
                          id="address"
                          type="text"
                          maxLength={200}
                          value={values.address}
                          onChange={(event) => update("address", event.target.value)}
                          placeholder="도로명 주소와 상세 주소를 함께 적어 주세요"
                          className="input-field"
                        />
                        <p className="field-hint">
                          함께 담은 굿즈를 받아 보실 주소예요. 굿즈가 없는 영상 상품은 주소 입력이
                          필요 없어요.
                        </p>
                      </div>

                      <div className="col-span-2">
                        <FieldLabel htmlFor="deliveryMemo" optional>
                          배송 메모
                        </FieldLabel>
                        <input
                          id="deliveryMemo"
                          type="text"
                          maxLength={200}
                          value={values.deliveryMemo}
                          onChange={(event) => update("deliveryMemo", event.target.value)}
                          placeholder="예: 부재 시 문 앞에 놓아 주세요"
                          className="input-field"
                        />
                      </div>
                    </>
                  ) : (
                    <div
                      data-testid="order-no-shipping-note"
                      className="col-span-2 rounded-2xl border border-ink/10 bg-stone/50 px-3.5 py-3 text-[13.5px] leading-relaxed text-ink-soft"
                    >
                      🎬 디지털 상품(동화 영상)만 담았어요 · 배송지 주소 입력 없이 접수돼요.
                      {values.giftMode && " 선물 제작권도 카카오톡으로 쿠폰을 보내 드려 주소가 필요 없어요."}
                      {" "}굿즈 실물을 추가하시면 배송지 주소를 받아요.
                    </div>
                  )}
                </div>

                {/* recap */}
                <div className="rounded-2xl bg-stone/70 p-3.5 text-[13.5px] sm:p-4">
                  <p className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    최종 확인
                  </p>
                  <dl className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">아이</dt>
                      <dd className="font-semibold text-ink">
                        {values.childName || "-"} · {values.childAge || "-"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">장르 · 프리셋</dt>
                      <dd className="font-semibold text-ink">
                        {selectedGenre.emoji} {selectedGenre.label}
                        {activePreset ? ` · ${activePreset.label}` : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">영화 언어</dt>
                      <dd className="font-semibold text-ink">{selectedLanguage.label}</dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">아이 사진</dt>
                      <dd className="font-semibold text-ink">
                        {values.giftMode && photoFiles.length === 0
                          ? "선물 제작권 · 사진은 나중에 제출"
                          : `${photoFiles.length}장`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">단짝 캐릭터</dt>
                      <dd className="font-semibold text-ink">
                        {selectedCompanion.label}
                        {values.companionName ? ` · ${values.companionName}` : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">함께 등장하는 조연</dt>
                      <dd className="font-semibold text-ink">
                        {values.supportCast.length > 0 ? supportCastSummary : "없음"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">패키지</dt>
                      <dd className="font-semibold text-ink">{selectedPackage?.name ?? "-"}</dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:block">
                      <dt className="text-ink-muted">결제 예정 금액</dt>
                      <dd className="text-[19px] font-extrabold tracking-tight text-ink">{formatWon(total)}</dd>
                    </div>
                  </dl>
                  {isTestUrl && values.testMode && (
                    <p className="mt-2.5 rounded-xl bg-amber-soft/25 px-3 py-2 text-[13px] font-semibold text-ink-soft">
                      ✓ 지인 테스트 체험으로 신청돼요. 체험가·입금 안내는 카카오톡으로 발송돼요.
                    </p>
                  )}
                  {values.giftMode && (
                    <p className="mt-2 rounded-xl bg-coral/[0.08] px-3 py-2 text-[13px] font-semibold text-coral-dark">
                      🎁 선물 제작권으로 신청돼요. 사진 없이 접수되고, 담당자가 카카오톡으로 선물 쿠폰을 보내 드려요.
                    </p>
                  )}
                </div>

                {/* consent */}
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-ink/10 bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-ink-soft">
                    <input
                      type="checkbox"
                      checked={values.consent}
                      onChange={(event) => update("consent", event.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#BE4130]"
                    />
                    <span>
                      <strong className="font-semibold text-ink">[필수]</strong> 주문 접수·영상 제작·굿즈 발주·배송을 위해
                      아이 정보, 아이·조연 사진, 주문자 연락처{needsShipping ? "·배송지" : ""}를 수집·이용하는 것에 동의해요. 원본 사진은 제작 완료 후 자동 삭제돼요.
                    </span>
                  </label>
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    주문 접수 직후 화면에 <strong className="font-semibold text-ink-soft">결제 예정 금액과 주문번호</strong>가
                    표시되고, 담당자가 카카오톡/문자로 입금 계좌를 안내드려요. 입금이 확인된 뒤 제작을
                    시작해요.
                  </p>
                </div>
              </div>
            )}

            {/* errors */}
            {(stepError || submitError) && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-2xl bg-coral/[0.08] px-4 py-3 text-[14px] font-medium leading-relaxed text-coral-dark"
              >
                <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7.5v5.4M12 16.3v.2" />
                </svg>
                <span>{stepError || submitError}</span>
              </div>
            )}

            {/* nav buttons (데스크톱) */}
            <div className="mt-6 hidden items-center justify-between gap-3 md:flex">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={goPrev}
                  className="btn-ghost min-h-[48px] shrink-0 whitespace-nowrap"
                  disabled={submitting}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.5 5.5L8 12l6.5 6.5" />
                  </svg>
                  이전
                </button>
              ) : (
                <Link href="/" className="btn-ghost min-h-[48px] shrink-0 whitespace-nowrap">
                  랜딩으로
                </Link>
              )}

              {step < 4 ? (
                <button type="button" onClick={goNext} className="btn-coral !px-8 !py-4 !text-[16px]">
                  다음 단계
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  data-testid="order-submit"
                  className="btn-coral min-h-[48px] whitespace-nowrap !px-8 !py-4 !text-[16px]"
                >
                  {submitting ? "주문 접수 중..." : "주문 신청하기 →"}
                </button>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-[13px] leading-relaxed text-ink-muted">
            주문 내용은 안전하게 서버에 저장돼요 · 문의는 주문 접수 후 카카오톡/문자로 안내드려요 ·
            포스터 확인 전·제작 시작 전 100% 취소·환불
          </p>
        </div>
      </main>

      {/* 모바일 하단 고정 CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-ivory/95 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2.5 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={goPrev}
              disabled={submitting}
              className="btn-ghost min-h-[48px] shrink-0 whitespace-nowrap !px-4"
            >
              이전
            </button>
          ) : (
            <Link href="/" className="btn-ghost min-h-[48px] shrink-0 whitespace-nowrap !px-4">
              랜딩으로
            </Link>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              className="btn-coral min-h-[48px] flex-1 whitespace-nowrap !px-4 !text-[15px]"
            >
              다음 단계 · {step}/4
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              data-testid="order-submit-mobile"
              className="btn-coral min-h-[48px] flex-1 whitespace-nowrap !px-4 !text-[15px]"
            >
              {submitting ? "주문 접수 중..." : "주문 신청하기 →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderTopBar() {
  return (
    <header className="border-b border-ink/[0.06] bg-ivory/90 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-ink">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <path
                d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                fill="#F5C56B"
              />
              <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
            </svg>
          </span>
          <span className="font-serif text-[19px] font-bold tracking-[-0.02em] text-ink">꿈결공방</span>
        </Link>
        <span className="hidden text-[13px] font-medium text-ink-muted sm:block">
          0원 무료 캐릭터 체험 · 원본 사진 제작 후 자동 삭제
        </span>
      </div>
    </header>
  );
}
