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
  SurveyInfo,
} from "./types";
import type { NormalizedOrderInput } from "./validate";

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
    artStyle: "pastel",
    artStyleLabel: "포근한 파스텔",
    voice: "다정한 엄마 목소리",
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
          // 기존 주문에는 없던 조연 필드도 안전하게 기본값으로 채웁니다.
          supportCast: Array.isArray(row.survey.supportCast)
            ? row.survey.supportCast
            : [],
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
  photoBuffer: Buffer,
  photoType: string,
  photoExt: string
): Promise<OrderRecord> {
  const id = randomUUID();
  const orderNo = generateOrderNo();
  const createdAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const photoPath = `${orderNo}/${id}.${photoExt}`;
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

    const row = {
      id,
      order_no: orderNo,
      created_at: createdAt,
      status: "주문접수",
      child: input.child,
      survey: input.survey,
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
    return rowToRecord(data as OrderRow);
  }

  // 로컬(임시) 저장소 fallback
  const paths = await ensureLocalDirs();
  const filename = `${id}.${photoExt}`;
  await fs.writeFile(path.join(paths.photosDir, filename), photoBuffer);

  const record: OrderRecord = {
    id,
    orderNo,
    createdAt,
    status: "주문접수",
    child: input.child,
    survey: input.survey,
    pkg: input.pkg,
    customer: input.customer,
    photoPath: `local:${filename}`,
    adminNote: "",
  };

  const orders = await readLocalOrders();
  orders.unshift(record);
  await writeLocalOrders(orders);
  return record;
}

function mimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  if (lower.endsWith(".heif")) return "image/heif";
  return "image/jpeg";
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
    const orders: AdminOrder[] = [];
    for (const row of rows) {
      const record = rowToRecord(row);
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
      orders.push({ ...record, photoUrl, photoError });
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
    orders.push({ ...record, photoUrl, photoError });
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
