import type { OrderStatus } from "./catalog";

export interface ChildInfo {
  name: string;
  age: string;
  gender: string;
}

export interface SupportCastMember {
  role: string;
  name: string;
  emoji: string;
  /** 업로드된 조연 실제 얼굴 사진의 비공개 버킷 내부 경로(없으면 null) */
  photoPath?: string | null;
  /** 관리자 조회 응답에서 서버가 생성해 주는 서명 URL(저장하지 않음) */
  photoUrl?: string | null;
}

export interface SurveyInfo {
  personality: string[];
  interests: string[];
  interestCustom: string;
  companionType: string;
  companionTypeLabel: string;
  companionName: string;
  supportCast: SupportCastMember[];
  habit: string;
  habitCustom: string;
  dream: string;
  parentLetter: string;
  artStyle: string;
  artStyleLabel: string;
  voice: string;
  /** 3대 장르: story | hero | edu (기존 주문에는 없을 수 있어 빈 값 허용) */
  genre: string;
  genreLabel: string;
  /** 선택한 장르의 이야기 프리셋 (해당 장르일 때만 값이 있어요) */
  storyPreset: string;
  heroPreset: string;
  eduPreset: string;
  /** 감성 동화 재생 모드: day | lullaby */
  storyMode: string;
  /** 영화 언어: ko | en | both */
  language: string;
  languageLabel: string;
  /** 사진 없이 먼저 선물하는 제작권(선물 쿠폰) 주문 여부 */
  giftMode: boolean;
  /** 첫 번째(대표) 사진 외 추가 아이 사진 경로(신규 주문 최대 1장, 기존 주문 호환 최대 3장, 비공개 버킷 내부 경로 또는 local:파일명) */
  childPhotoPaths?: string[];
  /** 관리자 조회 응답에서 서버가 생성해 주는 추가 사진 서명 URL(저장하지 않음) */
  childPhotoUrls?: string[];
  /** 아이 실제 목소리 녹음 파일 경로(선택, 비공개 버킷 내부 경로 또는 local:파일명) */
  childVoicePath?: string | null;
  /** 관리자 조회 응답에서 서버가 생성해 주는 목소리 녹음 서명 URL(저장하지 않음) */
  childVoiceUrl?: string | null;
}

export interface PackageChoice {
  packageId: string;
  packageName: string;
  extraGoods: string[];
  extraGoodsNames: string[];
  acrylicType: string;
  testMode: boolean;
  couponCode: string;
  amount: number;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  kakaoId: string;
  email: string;
  postcode: string;
  address: string;
  deliveryMemo: string;
}

export interface OrderRecord {
  id: string;
  orderNo: string;
  createdAt: string;
  status: OrderStatus;
  child: ChildInfo;
  survey: SurveyInfo;
  pkg: PackageChoice;
  customer: CustomerInfo;
  photoPath: string | null;
  adminNote: string;
}

export interface AdminOrder extends OrderRecord {
  photoUrl: string | null;
  photoError?: string | null;
  /** 추가 아이 사진(2번째 이후) 서명 URL 배열 */
  childPhotoUrls: string[];
  childPhotoErrors?: string[];
  /** 아이 실제 목소리 녹음 서명 URL(선택 업로드 시) */
  childVoiceUrl?: string | null;
  childVoiceError?: string | null;
}

export interface OrdersListResponse {
  ok: true;
  orders: AdminOrder[];
  storage: "supabase" | "local";
}

export interface OrderCreateResponse {
  ok: true;
  id: string;
  orderNo: string;
  amount: number;
  status: OrderStatus;
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
  errors?: string[];
}
