import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { FREE_PREVIEW_PACKAGE_ID, isOrderStatus } from "./catalog";
import { getSupabaseAdmin, PHOTO_BUCKET } from "./supabase";
import type {
  AdminOrder,
  ChildInfo,
  CustomerInfo,
  OrderRecord,
  PackageChoice,
  SupportCastMember,
  SurveyInfo,
} from "./types";
import type { NormalizedOrderInput } from "./validate";

/** 조연별로 업로드된 실제 얼굴 사진 (선택) */
export interface CastPhotoUpload {
  index: number;
  buffer: Buffer;
  contentType: string;
  ext: string;
}

/** 아이 추가 사진(2번째, 최대 1장 · 대표 사진 포함 총 최대 2장) 업로드 */
export interface ChildPhotoUpload {
  /** 0부터 시작하는 추가 사진 순서 (0 → 2번째 사진) */
  index: number;
  buffer: Buffer;
  contentType: string;
  ext: string;
}

/** 아이 실제 목소리 녹음 파일 (선택, 10~30초) */
export interface ChildVoiceUpload {
  buffer: Buffer;
  contentType: string;
  ext: string;
}

/** createOrder 결과: 주문 기록 + 목소리 파일 저장 실패 시 안내 */
export interface CreateOrderResult {
  record: OrderRecord;
  childVoiceWarning: string | null;
}

/** 기존 주문에 없던 아이 목소리 경로를 안전하게 정리합니다. */
function normalizeChildVoicePath(raw: unknown): string | null {
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

/** 아이 추가 사진 경로 배열을 안전하게 정리합니다. (기존 주문 호환으로 최대 3장까지 보존, 신규 주문은 최대 1장) */
function normalizeChildPhotoPaths(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string" && item.length > 0)
    .slice(0, 3);
}

/**
 * 기존 주문(조연 사진 필드가 없던 주문 포함)을 안전하게 정규화합니다.
 */
function normalizeSupportCastMember(raw: unknown): SupportCastMember | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const role = typeof rec.role === "string" ? rec.role : "";
  const name = typeof rec.name === "string" ? rec.name : "";
  if (!role && !name) return null;
  return {
    role: role || "조연",
    name,
    emoji: typeof rec.emoji === "string" && rec.emoji ? rec.emoji : "✨",
    photoPath:
      typeof rec.photoPath === "string" && rec.photoPath ? rec.photoPath : null,
  };
}

function normalizeSupportCast(raw: unknown): SupportCastMember[] {
  if (!Array.isArray(raw)) return [];
  const out: SupportCastMember[] = [];
  for (const item of raw) {
    const member = normalizeSupportCastMember(item);
    if (member) out.push(member);
  }
  return out;
}

/**
 * 저장소 전략
 * 1) Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)가 있으면
 *    - 사진: 비공개 버킷 'order-photos' 에 업로드
 *    - 주문: public.orders 테이블에 저장
 * 2) 없으면 로컬(임시) 저장소에 JSON + 사진 파일로 저장합니다.
 *    (미리보기·테스트용이며, Vercel 서버리스에서는 인스턴스가 바뀌면 사라질 수 있습니다.)
 */

interface OrderRow {
  id: string;
  order_no: string;
  created_at: string;
  status: string;
  child: ChildInfo | null;
  survey: SurveyInfo | null;
  pkg: PackageChoice | null;
  customer: CustomerInfo | null;
  photo_path: string | null;
  admin_note: string | null;
}

function emptySurvey(): SurveyInfo {
  return {
    personality: [],
    interests: [],
    interestCustom: "",
    companionType: "animal",
    companionTypeLabel: "좋아하는 동물",
    companionName: "",
    supportCast: [],
    habit: "",
    habitCustom: "",
    dream: "",
    parentLetter: "",
    artStyle: "realistic",
    artStyleLabel: "실사 판타지",
    voice: "다정한 엄마 목소리",
    // 3대 장르가 도입되기 전 주문은 빈 값으로 두어 관리자에서 '미지정'으로 보여 줍니다.
    genre: "",
    genreLabel: "",
    storyPreset: "",
    heroPreset: "",
    eduPreset: "",
    storyMode: "",
    language: "ko",
    languageLabel: "한국어 동화",
    giftMode: false,
    childPhotoPaths: [],
    childVoicePath: null,
  };
}

function emptyPkg(): PackageChoice {
  return {
    packageId: "",
    packageName: "패키지 정보 없음",
    extraGoods: [],
    extraGoodsNames: [],
    acrylicType: "블럭",
    testMode: false,
    couponCode: "",
    amount: 0,
  };
}

function emptyCustomer(): CustomerInfo {
  return {
    name: "",
    phone: "",
    kakaoId: "",
    email: "",
    postcode: "",
    address: "",
    deliveryMemo: "",
  };
}

function rowToRecord(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNo: row.order_no,
    createdAt: row.created_at,
    status: isOrderStatus(row.status) ? row.status : "주문접수",
    child: row.child ?? { name: "", age: "", gender: "" },
    survey: row.survey
      ? {
          ...emptySurvey(),
          ...row.survey,
          // 기존 주문에는 없던 조연 필드·조연 사진 필드·아이 추가 사진 필드도 안전하게 기본값으로 채웁니다.
          supportCast: normalizeSupportCast(row.survey.supportCast),
          childPhotoPaths: normalizeChildPhotoPaths(row.survey.childPhotoPaths),
          childVoicePath: normalizeChildVoicePath(row.survey.childVoicePath),
        }
      : emptySurvey(),
    pkg: row.pkg ? { ...emptyPkg(), ...row.pkg } : emptyPkg(),
    customer: row.customer
      ? { ...emptyCustomer(), ...row.customer }
      : emptyCustomer(),
    photoPath: row.photo_path ?? null,
    adminNote: row.admin_note ?? "",
  };
}

function localPaths() {
  const baseDir =
    process.env.DREAMWORKSHOP_DATA_DIR ||
    path.join(os.tmpdir(), "dreamworkshop-data");
  return {
    baseDir,
    photosDir: path.join(baseDir, "photos"),
    ordersFile: path.join(baseDir, "orders.json"),
  };
}

async function ensureLocalDirs() {
  const paths = localPaths();
  await fs.mkdir(paths.photosDir, { recursive: true });
  return paths;
}

async function readLocalOrders(): Promise<OrderRecord[]> {
  const paths = localPaths();
  try {
    const raw = await fs.readFile(paths.ordersFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as OrderRecord[];
  } catch {
    return [];
  }
}

async function writeLocalOrders(orders: OrderRecord[]): Promise<void> {
  const paths = await ensureLocalDirs();
  await fs.writeFile(
    paths.ordersFile,
    JSON.stringify(orders, null, 2),
    "utf8"
  );
}

function generateOrderNo(): string {
  // 주문번호: DG-YYYYMMDD-XXXX (한국 시간 기준 날짜)
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const ymd = kst.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()
    .padEnd(4, "0");
  return `DG-${ymd}-${rand}`;
}

export async function createOrder(
  input: NormalizedOrderInput,
  /** 선물 제작권(giftMode)으로 사진 없이 접수한 주문은 null */
  photoBuffer: Buffer | null,
  photoType: string,
  photoExt: string,
  castPhotos: CastPhotoUpload[] = [],
  childPhotos: ChildPhotoUpload[] = [],
  /** 아이 실제 목소리 녹음 (선택) */
  childVoice: ChildVoiceUpload | null = null
): Promise<CreateOrderResult> {
  const id = randomUUID();
  const orderNo = generateOrderNo();
  const createdAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();

  // 조연 사진 경로(photoPath)를 채우기 위해 survey.supportCast 를 복사해 둡니다.
  // 아이 추가 사진(2번째) 경로는 서버가 업로드 결과로만 채웁니다.
  const survey: SurveyInfo = {
    ...input.survey,
    supportCast: input.survey.supportCast.map((member) => ({
      ...member,
      photoPath: null,
    })),
    childPhotoPaths: [],
    childVoicePath: null,
  };
  let childVoiceWarning: string | null = null;
  const validCastPhotos = castPhotos.filter(
    (photo) => photo.index >= 0 && photo.index < survey.supportCast.length
  );
  const validChildPhotos = childPhotos
    .filter((photo) => photo.index >= 0 && photo.index < 1)
    .sort((a, b) => a.index - b.index)
    .filter(
      (photo, position, list) =>
        list.findIndex((item) => item.index === photo.index) === position
    );

  if (supabase) {
    let photoPath: string | null = null;
    if (photoBuffer) {
      photoPath = `${orderNo}/${id}.${photoExt}`;
      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(photoPath, photoBuffer, {
          contentType: photoType,
          upsert: false,
          cacheControl: "3600",
        });
      if (uploadError) {
        throw new Error(`사진 업로드에 실패했어요: ${uploadError.message}`);
      }
    }

    // 조연 실제 얼굴 사진(선택): {주문번호}/cast-{idx}.{ext} 로 업로드
    for (const castPhoto of validCastPhotos) {
      const castPath = `${orderNo}/cast-${castPhoto.index}.${castPhoto.ext}`;
      const { error: castUploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(castPath, castPhoto.buffer, {
          contentType: castPhoto.contentType,
          upsert: false,
          cacheControl: "3600",
        });
      if (castUploadError) {
        throw new Error(
          `조연 얼굴 사진 업로드에 실패했어요: ${castUploadError.message}`
        );
      }
      survey.supportCast[castPhoto.index] = {
        ...survey.supportCast[castPhoto.index],
        photoPath: castPath,
      };
    }

    // 아이 추가 사진(2번째, 최대 1장): {주문번호}/child-2.{ext} 로 업로드
    for (const childPhoto of validChildPhotos) {
      const childPath = `${orderNo}/child-${childPhoto.index + 2}.${childPhoto.ext}`;
      const { error: childUploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(childPath, childPhoto.buffer, {
          contentType: childPhoto.contentType,
          upsert: false,
          cacheControl: "3600",
        });
      if (childUploadError) {
        throw new Error(
          `아이 추가 사진 업로드에 실패했어요: ${childUploadError.message}`
        );
      }
      survey.childPhotoPaths = [...(survey.childPhotoPaths ?? []), childPath];
    }

    // 아이 실제 목소리 녹음(선택): {주문번호}/child-voice.{ext} 로 업로드.
    // 버킷 allowed_mime_types 에 audio/* 가 아직 없더라도 주문 접수 자체는
    // 막지 않도록, 실패하면 경고만 남기고 목소리 없이 주문을 저장합니다.
    if (childVoice) {
      const voicePath = `${orderNo}/child-voice.${childVoice.ext}`;
      const { error: voiceUploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(voicePath, childVoice.buffer, {
          contentType: childVoice.contentType,
          upsert: false,
          cacheControl: "3600",
        });
      if (voiceUploadError) {
        console.warn(
          "[createOrder] 아이 목소리 업로드 실패 — 주문은 목소리 없이 계속 저장합니다:",
          voiceUploadError.message
        );
        childVoiceWarning =
          "아이 목소리 파일은 보관함 설정으로 저장하지 못했어요. 주문은 정상 접수됐고, 사진·설문은 그대로 보관돼요. 담당자가 카카오톡으로 안내드려요.";
      } else {
        survey.childVoicePath = voicePath;
      }
    }

    const row = {
      id,
      order_no: orderNo,
      created_at: createdAt,
      status: "주문접수",
      child: input.child,
      survey,
      pkg: input.pkg,
      customer: input.customer,
      photo_path: photoPath,
      admin_note: "",
    };

    const { data, error } = await supabase
      .from("orders")
      .insert(row)
      .select("*")
      .single();
    if (error) {
      throw new Error(`주문 저장에 실패했어요: ${error.message}`);
    }
    return { record: rowToRecord(data as OrderRow), childVoiceWarning };
  }

  // 로컬(임시) 저장소 fallback
  const paths = await ensureLocalDirs();
  let localPhotoPath: string | null = null;
  if (photoBuffer) {
    const filename = `${id}.${photoExt}`;
    await fs.writeFile(path.join(paths.photosDir, filename), photoBuffer);
    localPhotoPath = `local:${filename}`;
  }

  for (const castPhoto of validCastPhotos) {
    const castFilename = `${id}-cast-${castPhoto.index}.${castPhoto.ext}`;
    await fs.writeFile(
      path.join(paths.photosDir, castFilename),
      castPhoto.buffer
    );
    survey.supportCast[castPhoto.index] = {
      ...survey.supportCast[castPhoto.index],
      photoPath: `local:${castFilename}`,
    };
  }

  for (const childPhoto of validChildPhotos) {
    const childFilename = `${id}-child-${childPhoto.index + 2}.${childPhoto.ext}`;
    await fs.writeFile(
      path.join(paths.photosDir, childFilename),
      childPhoto.buffer
    );
    survey.childPhotoPaths = [
      ...(survey.childPhotoPaths ?? []),
      `local:${childFilename}`,
    ];
  }

  // 아이 실제 목소리 녹음(선택): 로컬 저장소에는 {id}-child-voice.{ext} 로 저장합니다.
  if (childVoice) {
    try {
      const voiceFilename = `${id}-child-voice.${childVoice.ext}`;
      await fs.writeFile(
        path.join(paths.photosDir, voiceFilename),
        childVoice.buffer
      );
      survey.childVoicePath = `local:${voiceFilename}`;
    } catch (voiceWriteError) {
      console.warn(
        "[createOrder] 아이 목소리 로컬 저장 실패 — 목소리 없이 주문을 저장합니다:",
        voiceWriteError
      );
      childVoiceWarning =
        "아이 목소리 파일을 저장하지 못했어요. 주문은 정상 접수됐어요.";
    }
  }

  const record: OrderRecord = {
    id,
    orderNo,
    createdAt,
    status: "주문접수",
    child: input.child,
    survey,
    pkg: input.pkg,
    customer: input.customer,
    photoPath: localPhotoPath,
    adminNote: "",
  };

  const orders = await readLocalOrders();
  orders.unshift(record);
  await writeLocalOrders(orders);
  return { record, childVoiceWarning };
}

function mimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  if (lower.endsWith(".heif")) return "image/heif";
  return "image/jpeg";
}

/** 로컬 저장소의 목소리 녹음 파일 확장자 → MIME 타입 */
function audioMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".aac")) return "audio/aac";
  if (lower.endsWith(".ogg") || lower.endsWith(".oga")) return "audio/ogg";
  if (lower.endsWith(".webm")) return "audio/webm";
  if (lower.endsWith(".flac")) return "audio/flac";
  return "audio/mpeg";
}

export async function listAdminOrders(): Promise<{
  orders: AdminOrder[];
  storage: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(`주문 목록을 불러오지 못했어요: ${error.message}`);
    }

    const rows = (data ?? []) as OrderRow[];
    const records = rows.map(rowToRecord);

    // 조연 실제 얼굴 사진 경로를 모아 한 번에 서명 URL 을 발급합니다.
    const castPaths = new Set<string>();
    for (const record of records) {
      for (const member of record.survey.supportCast) {
        if (member.photoPath) castPaths.add(member.photoPath);
      }
    }
    const castUrlMap = new Map<string, string>();
    if (castPaths.size > 0) {
      const pathList = [...castPaths];
      const { data: signedList, error: bulkSignError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrls(pathList, 60 * 60);
      if (!bulkSignError && Array.isArray(signedList)) {
        for (const signed of signedList) {
          if (signed.path && signed.signedUrl && !signed.error) {
            castUrlMap.set(signed.path, signed.signedUrl);
          }
        }
      } else {
        for (const castPath of pathList) {
          const { data: signed, error: signError } = await supabase.storage
            .from(PHOTO_BUCKET)
            .createSignedUrl(castPath, 60 * 60);
          if (!signError && signed?.signedUrl) {
            castUrlMap.set(castPath, signed.signedUrl);
          }
        }
      }
    }

    // 아이 추가 사진 경로(기존 주문 포함)도 모아 한 번에 서명 URL 을 발급합니다.
    const childPaths = new Set<string>();
    for (const record of records) {
      for (const path of record.survey.childPhotoPaths ?? []) {
        if (path) childPaths.add(path);
      }
    }
    const childUrlMap = new Map<string, string>();
    if (childPaths.size > 0) {
      const pathList = [...childPaths];
      const { data: signedList, error: bulkSignError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrls(pathList, 60 * 60);
      if (!bulkSignError && Array.isArray(signedList)) {
        for (const signed of signedList) {
          if (signed.path && signed.signedUrl && !signed.error) {
            // createSignedUrls 응답의 path 는 버킷 내부 경로 그대로 들어옵니다.
            childUrlMap.set(signed.path, signed.signedUrl);
          }
        }
      } else {
        for (const childPath of pathList) {
          const { data: signed, error: signError } = await supabase.storage
            .from(PHOTO_BUCKET)
            .createSignedUrl(childPath, 60 * 60);
          if (!signError && signed?.signedUrl) {
            childUrlMap.set(childPath, signed.signedUrl);
          }
        }
      }
    }

    // 아이 실제 목소리 녹음(선택) 경로도 모아 서명 URL 을 발급합니다.
    const voicePaths = new Set<string>();
    for (const record of records) {
      const voicePath = normalizeChildVoicePath(record.survey.childVoicePath);
      if (voicePath) voicePaths.add(voicePath);
    }
    const voiceUrlMap = new Map<string, string>();
    if (voicePaths.size > 0) {
      const pathList = [...voicePaths];
      const { data: signedList, error: bulkSignError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrls(pathList, 60 * 60);
      if (!bulkSignError && Array.isArray(signedList)) {
        for (const signed of signedList) {
          if (signed.path && signed.signedUrl && !signed.error) {
            voiceUrlMap.set(signed.path, signed.signedUrl);
          }
        }
      } else {
        for (const voicePath of pathList) {
          const { data: signed, error: signError } = await supabase.storage
            .from(PHOTO_BUCKET)
            .createSignedUrl(voicePath, 60 * 60);
          if (!signError && signed?.signedUrl) {
            voiceUrlMap.set(voicePath, signed.signedUrl);
          }
        }
      }
    }

    const orders: AdminOrder[] = [];
    for (const record of records) {
      let photoUrl: string | null = null;
      let photoError: string | null = null;
      if (record.photoPath) {
        const { data: signed, error: signError } = await supabase.storage
          .from(PHOTO_BUCKET)
          .createSignedUrl(record.photoPath, 60 * 60);
        if (signError || !signed) {
          photoError = signError?.message ?? "사진 서명 URL 발급 실패";
        } else {
          photoUrl = signed.signedUrl;
        }
      }
      const supportCast = record.survey.supportCast.map((member) => ({
        ...member,
        photoUrl: member.photoPath
          ? castUrlMap.get(member.photoPath) ?? null
          : null,
      }));
      const childPhotoUrls: string[] = [];
      const childPhotoErrors: string[] = [];
      for (const path of record.survey.childPhotoPaths ?? []) {
        const url = childUrlMap.get(path);
        if (url) childPhotoUrls.push(url);
        else childPhotoErrors.push(path);
      }
      // 아이 실제 목소리 녹음(선택) 서명 URL
      const childVoicePath = normalizeChildVoicePath(record.survey.childVoicePath);
      let childVoiceUrl: string | null = null;
      let childVoiceError: string | null = null;
      if (childVoicePath) {
        childVoiceUrl = voiceUrlMap.get(childVoicePath) ?? null;
        if (!childVoiceUrl) {
          childVoiceError = "목소리 녹음 서명 URL 발급 실패";
        }
      }
      orders.push({
        ...record,
        survey: {
          ...record.survey,
          supportCast,
          childPhotoUrls,
          childVoicePath,
          childVoiceUrl,
        },
        photoUrl,
        photoError,
        childPhotoUrls,
        childVoiceUrl,
        ...(childVoiceError ? { childVoiceError } : {}),
        ...(childPhotoErrors.length > 0 ? { childPhotoErrors } : {}),
      });
    }
    return { orders, storage: "supabase" };
  }

  // 로컬 fallback: 사진을 data URL 로 변환해 관리자 화면에서 바로 미리보기/저장
  const paths = await ensureLocalDirs();
  const records = await readLocalOrders();
  const orders: AdminOrder[] = [];

  for (const record of records) {
    let photoUrl: string | null = null;
    let photoError: string | null = null;
    if (record.photoPath && record.photoPath.startsWith("local:")) {
      const filename = record.photoPath.slice("local:".length);
      try {
        const buffer = await fs.readFile(path.join(paths.photosDir, filename));
        photoUrl = `data:${mimeFromFilename(filename)};base64,${buffer.toString(
          "base64"
        )}`;
      } catch {
        photoError = "저장된 사진 파일을 찾을 수 없어요.";
      }
    }

    const supportCast = normalizeSupportCast(record.survey?.supportCast);
    for (const member of supportCast) {
      let memberUrl: string | null = null;
      if (member.photoPath && member.photoPath.startsWith("local:")) {
        const castFilename = member.photoPath.slice("local:".length);
        try {
          const buffer = await fs.readFile(
            path.join(paths.photosDir, castFilename)
          );
          memberUrl = `data:${mimeFromFilename(
            castFilename
          )};base64,${buffer.toString("base64")}`;
        } catch {
          memberUrl = null;
        }
      }
      member.photoUrl = memberUrl;
    }

    // 아이 추가 사진(기존 주문 포함)도 data URL 로 변환합니다.
    const childPhotoPaths = normalizeChildPhotoPaths(
      record.survey?.childPhotoPaths
    );
    const childPhotoUrls: string[] = [];
    const childPhotoErrors: string[] = [];
    for (const childPath of childPhotoPaths) {
      if (!childPath.startsWith("local:")) {
        childPhotoErrors.push(childPath);
        continue;
      }
      const childFilename = childPath.slice("local:".length);
      try {
        const buffer = await fs.readFile(
          path.join(paths.photosDir, childFilename)
        );
        childPhotoUrls.push(
          `data:${mimeFromFilename(childFilename)};base64,${buffer.toString(
            "base64"
          )}`
        );
      } catch {
        childPhotoErrors.push(childPath);
      }
    }

    // 아이 실제 목소리 녹음(선택)도 data URL 로 변환합니다.
    let childVoiceUrl: string | null = null;
    let childVoiceError: string | null = null;
    const childVoicePath = normalizeChildVoicePath(record.survey?.childVoicePath);
    if (childVoicePath) {
      if (!childVoicePath.startsWith("local:")) {
        childVoiceError = "저장된 목소리 파일을 찾을 수 없어요.";
      } else {
        const voiceFilename = childVoicePath.slice("local:".length);
        try {
          const buffer = await fs.readFile(path.join(paths.photosDir, voiceFilename));
          childVoiceUrl = `data:${audioMimeFromFilename(
            voiceFilename
          )};base64,${buffer.toString("base64")}`;
        } catch {
          childVoiceError = "저장된 목소리 파일을 찾을 수 없어요.";
        }
      }
    }

    orders.push({
      ...record,
      survey: {
        ...emptySurvey(),
        ...record.survey,
        supportCast,
        childPhotoPaths,
        childPhotoUrls,
        childVoicePath: normalizeChildVoicePath(record.survey?.childVoicePath),
        childVoiceUrl,
      },
      photoUrl,
      photoError,
      childPhotoUrls,
      childVoiceUrl,
      ...(childVoiceError ? { childVoiceError } : {}),
      ...(childPhotoErrors.length > 0 ? { childPhotoErrors } : {}),
    });
  }

  return { orders, storage: "local" };
}

/**
 * 무료 캐릭터 체험(free_preview)은 연락처 1개당 1회만 신청할 수 있어요.
 * 같은 번호로 이미 접수된 무료 체험이 있는지 확인합니다.
 */
export async function hasFreePreviewByPhone(phone: string): Promise<boolean> {
  const target = phone.replace(/[^0-9]/g, "");
  if (!target) return false;

  const matches = (pkg: PackageChoice | null | undefined, customer: CustomerInfo | null | undefined) =>
    pkg?.packageId === FREE_PREVIEW_PACKAGE_ID &&
    (customer?.phone ?? "").replace(/[^0-9]/g, "") === target;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("pkg,customer");
    if (error) {
      throw new Error(`체험 이력을 확인하지 못했어요: ${error.message}`);
    }
    return (data ?? []).some((row) =>
      matches(
        (row as { pkg?: PackageChoice | null }).pkg,
        (row as { customer?: CustomerInfo | null }).customer
      )
    );
  }

  const orders = await readLocalOrders();
  return orders.some((order) => matches(order.pkg, order.customer));
}

export async function updateOrder(
  id: string,
  patch: { status?: OrderRecord["status"]; adminNote?: string }
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const update: Record<string, unknown> = {};
    if (patch.status) update.status = patch.status;
    if (patch.adminNote !== undefined) update.admin_note = patch.adminNote;

    const { data, error } = await supabase
      .from("orders")
      .update(update)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) {
      throw new Error(`주문 수정에 실패했어요: ${error.message}`);
    }
    if (!data) return null;
    return rowToRecord(data as OrderRow);
  }

  const orders = await readLocalOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) return null;

  const updated: OrderRecord = {
    ...orders[index],
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
  };
  orders[index] = updated;
  await writeLocalOrders(orders);
  return updated;
}
