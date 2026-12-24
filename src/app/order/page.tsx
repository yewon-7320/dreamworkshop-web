import type { Metadata } from "next";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "동화 영화 주문 · 3대 장르 선택 · 설문 작성",
  description:
    "감성 동화·히어로·판타지 영화·재밌는 교육·훈육 3대 장르와 열세 편의 이야기, 한/영 언어(한국어·영어 동화·한·영 더블), 사진 없이 먼저 선물하는 제작권까지. 아이 사진 최대 2장과 4단계 설문으로 우리 아이만의 맞춤형 AI 동화 영화를 주문하세요. 미니 9,900원 · 풀 장편 19,900원 · 선물 세트 39,000원.",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <>
      <OrderForm />
      <Footer compact />
    </>
  );
}
