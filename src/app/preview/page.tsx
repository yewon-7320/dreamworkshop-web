import type { Metadata } from "next";
import Footer from "@/components/Footer";
import PreviewForm from "@/components/PreviewForm";

export const metadata: Metadata = {
  title: "무료 캐릭터 체험 (0원)",
  description:
    "아이 사진 한 장과 이름, 화풍, 꿈/좋아하는 소재를 남기면 워터마크 포함 캐릭터 포스터 1장을 0원으로 미리 보여 드려요. 연락처당 1회. 마음에 들면 9,900원 미니 동화로 이어서 주문하세요.",
};

export default function PreviewPage() {
  return (
    <>
      <PreviewForm />
      <Footer />
    </>
  );
}
