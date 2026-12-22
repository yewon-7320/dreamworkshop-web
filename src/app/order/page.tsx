import type { Metadata } from "next";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "동화 영화 주문 · 설문 작성",
  description:
    "아이 사진 한 장과 4단계 설문으로 우리 아이만의 맞춤형 AI 동화 영화와 굿즈를 주문하세요. 미니 동화 9,900원 · 풀 장편 영화 19,900원 · 잠자리 무드등 선물 세트 39,000원.",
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
