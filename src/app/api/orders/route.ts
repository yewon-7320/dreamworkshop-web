import { NextResponse } from "next/server";
import { FREE_PREVIEW_PACKAGE_ID, isOrderStatus } from "@/lib/catalog";
import { createOrder, hasFreePreviewByPhone, listAdminOrders, updateOrder } from "@/lib/store";
import type { CastPhotoUpload, ChildPhotoUpload, ChildVoiceUpload } from "@/lib/store";
import type { OrderStatus } from "@/lib/catalog";
import { validateOrderPayload } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PHOTO_BYTES = 12 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

// 아이 실제 목소리 녹음(선택): 최대 15MB, M4A·MP3·WAV·AAC·OGG 등
const MAX_VOICE_BYTES = 15 * 1024 * 1024;
const VOICE_MIME_BY_EXT: Record<string, string> = {
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  aac: "audio/aac",
  ogg: "audio/ogg",
  webm: "audio/webm",
  flac: "audio/flac",
};
const VOICE_EXT_BY_TYPE: Record<string, string> = {
  "audio/mp4": "m4a",
  "audio/m4a": "m4a",
  "audio/x-m4a": "m4a",
  "audio/mp3": "mp3",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/aac": "aac",
  "audio/aacp": "aac",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "audio/flac": "flac",
  "audio/x-flac": "flac",
};

/** 업로드된 목소리 파일의 확장자를 판별합니다. (파일명 우선, 없으면 MIME 타입) */
function resolveVoiceExt(file: File): string | null {
  const lowerName = (file.name || "").toLowerCase();
  const dot = lowerName.lastIndexOf(".");
  if (dot >= 0) {
    const raw = lowerName.slice(dot + 1);
    if (raw === "oga" || raw === "ogg") return "ogg";
    if (raw === "mp4") return "m4a";
    if (raw in VOICE_MIME_BY_EXT) return raw;
  }
  const type = (file.type || "").toLowerCase().split(";")[0].trim();
  if (type in VOICE_EXT_BY_TYPE) return VOICE_EXT_BY_TYPE[type];
  if (type.startsWith("audio/")) {
    // 브라우저가 알려 준 audio/* 타입이 위 목록에 없으면 확장자 없이 기본 mp3 로 처리합니다.
    return "mp3";
  }
  return null;
}

function isAuthorized(request: Request): boolean {
  const provided = request.headers.get("x-admin-pin") ?? "";
  const expected = process.env.ADMIN_PIN || "7320";
  return provided.length > 0 && provided === expected;
}

function detectPhotoExt(photo: File, type: string): string {
  const lowerName = (photo.name || "").toLowerCase();
  if (type === "image/png" || lowerName.endsWith(".png")) return "png";
  if (type === "image/webp" || lowerName.endsWith(".webp")) return "webp";
  if (
    type.includes("hei") ||
    lowerName.endsWith(".heic") ||
    lowerName.endsWith(".heif")
  )
    return "heic";
  return "jpg";
}

function jsonError(error: string, status: number, errors?: string[]) {
  return NextResponse.json(
    { ok: false, error, ...(errors && errors.length > 0 ? { errors } : {}) },
    { status }
  );
}

// 관리자: 주문 목록 조회 (PIN 필요)
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return jsonError("관리자 PIN이 올바르지 않아요.", 401);
  }
  try {
    const result = await listAdminOrders();
    return NextResponse.json({
      ok: true,
      orders: result.orders,
      storage: result.storage,
    });
  } catch (error) {
    console.error("[POST /api/orders GET]", error);
    return jsonError(
      error instanceof Error
        ? error.message
        : "주문 목록을 불러오지 못했어요.",
      500
    );
  }
}

// 주문 접수: multipart/form-data (payload JSON + photo 파일)
export async function POST(request: Request) {
  try {
    const form = await request.formData();

    const payloadRaw = form.get("payload");
    if (typeof payloadRaw !== "string") {
      return jsonError("주문 데이터가 누락되었어요. 다시 시도해 주세요.", 400);
    }

    let payload: unknown;
    try {
      payload = JSON.parse(payloadRaw);
    } catch {
      return jsonError("주문 데이터 형식이 올바르지 않아요.", 400);
    }

    const consent =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>).consent
        : undefined;
    const validated = validateOrderPayload(payload, consent);
    if (!validated.ok) {
      return jsonError(validated.errors[0] ?? "입력값을 확인해 주세요.", 400, validated.errors);
    }

    const photoEntry = form.get("photo");
    // 사진 없이 먼저 선물하는 제작권(선물 쿠폰)은 사진 없이도 접수합니다.
    const giftMode = validated.value.survey.giftMode === true;
    let photoBuffer: Buffer | null = null;
    let photoType = "image/jpeg";
    let photoExt = "jpg";

    if (!photoEntry || typeof photoEntry === "string") {
      if (!giftMode) {
        return jsonError("아이 얼굴 사진을 1장 올려 주세요.", 400);
      }
    } else {
      const photo = photoEntry as File;
      if (photo.size === 0) {
        if (!giftMode) {
          return jsonError("아이 얼굴 사진을 1장 올려 주세요.", 400);
        }
      } else {
        if (photo.size > MAX_PHOTO_BYTES) {
          return jsonError("사진 용량이 너무 커요. 12MB 이하 사진으로 올려 주세요.", 400);
        }

        photoType = photo.type || "image/jpeg";
        if (photo.type && !ALLOWED_PHOTO_TYPES.includes(photo.type)) {
          return jsonError("JPG, PNG, WEBP, HEIC 이미지 파일만 올릴 수 있어요.", 400);
        }

        const lowerName = (photo.name || "").toLowerCase();
        if (photoType === "image/png" || lowerName.endsWith(".png")) photoExt = "png";
        else if (photoType === "image/webp" || lowerName.endsWith(".webp")) photoExt = "webp";
        else if (
          photoType.includes("hei") ||
          lowerName.endsWith(".heic") ||
          lowerName.endsWith(".heif")
        )
          photoExt = "heic";

        photoBuffer = Buffer.from(await photo.arrayBuffer());
      }
    }

    // 아이 추가 사진(2번째, 최대 1장): childPhoto_1 (선택) — 대표 사진 포함 총 최대 2장
    const childPhotos: ChildPhotoUpload[] = [];
    for (let index = 0; index < 3; index += 1) {
      const childEntry = form.get(`childPhoto_${index + 1}`);
      if (!childEntry || typeof childEntry === "string") continue;
      const childFile = childEntry as File;
      if (childFile.size === 0) continue;
      if (index >= 1) {
        // 대표 사진 1장 + 추가 1장 = 총 최대 2장. 세 번째 사진부터는 접수하지 않습니다.
        return jsonError(
          "아이 사진은 최대 2장까지 올릴 수 있어요. (대표 1장 + 추가 1장)",
          400
        );
      }
      if (childFile.size > MAX_PHOTO_BYTES) {
        return jsonError(
          "아이 추가 사진 용량이 너무 커요. 12MB 이하 사진으로 올려 주세요.",
          400
        );
      }
      if (childFile.type && !ALLOWED_PHOTO_TYPES.includes(childFile.type)) {
        return jsonError(
          "아이 사진은 JPG, PNG, WEBP, HEIC 이미지 파일만 올릴 수 있어요.",
          400
        );
      }
      const childType = childFile.type || "image/jpeg";
      childPhotos.push({
        index,
        buffer: Buffer.from(await childFile.arrayBuffer()),
        contentType: childType,
        ext: detectPhotoExt(childFile, childType),
      });
    }

    // 조연(최대 3명) 실제 얼굴 사진은 선택 항목입니다. (supportCastPhoto_0..2)
    const castPhotos: CastPhotoUpload[] = [];
    const castCount = validated.value.survey.supportCast.length;
    for (let index = 0; index < castCount; index += 1) {
      const castEntry = form.get(`supportCastPhoto_${index}`);
      if (!castEntry || typeof castEntry === "string") continue;
      const castFile = castEntry as File;
      if (castFile.size === 0) continue;
      if (castFile.size > MAX_PHOTO_BYTES) {
        return jsonError(
          "조연 얼굴 사진 용량이 너무 커요. 12MB 이하 사진으로 올려 주세요.",
          400
        );
      }
      if (castFile.type && !ALLOWED_PHOTO_TYPES.includes(castFile.type)) {
        return jsonError(
          "조연 얼굴 사진은 JPG, PNG, WEBP, HEIC 이미지 파일만 올릴 수 있어요.",
          400
        );
      }
      const castType = castFile.type || "image/jpeg";
      castPhotos.push({
        index,
        buffer: Buffer.from(await castFile.arrayBuffer()),
        contentType: castType,
        ext: detectPhotoExt(castFile, castType),
      });
    }

    // 아이 실제 목소리 녹음(선택): childVoice (10~30초, 최대 15MB)
    let childVoice: ChildVoiceUpload | null = null;
    const voiceEntry = form.get("childVoice");
    if (voiceEntry && typeof voiceEntry !== "string") {
      const voiceFile = voiceEntry as File;
      if (voiceFile.size > 0) {
        if (voiceFile.size > MAX_VOICE_BYTES) {
          return jsonError(
            "아이 목소리 녹음 용량이 너무 커요. 15MB 이하 파일로 올려 주세요.",
            400
          );
        }
        const voiceExt = resolveVoiceExt(voiceFile);
        if (!voiceExt) {
          return jsonError(
            "목소리 녹음은 M4A, MP3, WAV, AAC, OGG 파일만 올릴 수 있어요.",
            400
          );
        }
        const givenType = (voiceFile.type || "").toLowerCase().split(";")[0].trim();
        const voiceType = givenType.startsWith("audio/")
          ? givenType
          : VOICE_MIME_BY_EXT[voiceExt] ?? "audio/mpeg";
        childVoice = {
          buffer: Buffer.from(await voiceFile.arrayBuffer()),
          contentType: voiceType,
          ext: voiceExt,
        };
      }
    }

    // 무료 캐릭터 체험(free_preview)은 연락처당 1회만 접수합니다.
    if (validated.value.pkg.packageId === FREE_PREVIEW_PACKAGE_ID) {
      try {
        const already = await hasFreePreviewByPhone(validated.value.customer.phone);
        if (already) {
          return jsonError(
            "이 연락처로는 이미 무료 캐릭터 체험을 신청하셨어요. 무료 체험은 1인 1회만 신청할 수 있어요.",
            409
          );
        }
      } catch (checkError) {
        // 이력 확인에 실패하더라도 체험 접수 자체를 막지는 않습니다.
        console.warn("[POST /api/orders free_preview check]", checkError);
      }
    }

    const { record, childVoiceWarning } = await createOrder(
      validated.value,
      photoBuffer,
      photoType,
      photoExt,
      castPhotos,
      childPhotos,
      childVoice
    );

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        orderNo: record.orderNo,
        amount: record.pkg.amount,
        status: record.status,
        ...(childVoiceWarning ? { voiceWarning: childVoiceWarning } : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/orders POST]", error);
    return jsonError(
      error instanceof Error
        ? error.message
        : "주문 접수 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
      500
    );
  }
}

// 관리자: 제작 상태 / 메모 수정 (PIN 필요)
export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return jsonError("관리자 PIN이 올바르지 않아요.", 401);
  }
  try {
    const body = (await request.json()) as {
      id?: unknown;
      status?: unknown;
      adminNote?: unknown;
    };

    const id = typeof body.id === "string" ? body.id : "";
    if (!id) {
      return jsonError("주문 id가 필요해요.", 400);
    }

    const patch: { status?: OrderStatus; adminNote?: string } = {};

    if (body.status !== undefined) {
      if (!isOrderStatus(body.status)) {
        return jsonError("알 수 없는 제작 상태예요.", 400);
      }
      patch.status = body.status;
    }

    if (typeof body.adminNote === "string") {
      patch.adminNote = body.adminNote.trim().slice(0, 500);
    }

    if (!patch.status && patch.adminNote === undefined) {
      return jsonError("수정할 내용이 없어요.", 400);
    }

    const updated = await updateOrder(id, patch);
    if (!updated) {
      return jsonError("해당 주문을 찾을 수 없어요.", 404);
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch (error) {
    console.error("[POST /api/orders PATCH]", error);
    return jsonError(
      error instanceof Error
        ? error.message
        : "주문을 수정하지 못했어요. 잠시 후 다시 시도해 주세요.",
      500
    );
  }
}
