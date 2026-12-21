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
