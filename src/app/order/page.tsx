import type { Metadata } from "next";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "5분 동화 주문 · 설문 작성",
  description:
    "아이 사진 한 장과 4단계 설문으로 우리 아이만의 5분 맞춤형 AI 동화 영화와 굿즈를 주문하세요. 지인 테스트 체험 신청도 환영해요.",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <>
      <OrderForm />
      <Footer />
    </>
  );
}
