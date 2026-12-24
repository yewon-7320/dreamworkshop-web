import type { Metadata } from "next";
import AdPreviewClient from "@/components/AdPreviewClient";

export const metadata: Metadata = {
  title: "인스타그램 광고 시안 미리보기",
  description:
    "꿈결공방 인스타그램 광고 시안(피드 4:5 · 스토리·릴스 9:16)의 CTA 버튼을 누르면 무료 체험 페이지로 이동합니다.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdPreviewPage() {
  return <AdPreviewClient />;
}
