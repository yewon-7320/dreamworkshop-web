import type { Metadata } from "next";
import Footer from "@/components/Footer";
import PreviewForm from "@/components/PreviewForm";

export const metadata: Metadata = {
  title: "무료 캐릭터 체험 (0원) · 3대 장르 스토리 미리보기",
  description:
    "아이 사진 최대 2장(정면·웃는 사진 2장 권장)과 이름만 남기면 감성 동화·히어로·판타지·교육·훈육 3대 장르 중 고른 받침 조사 자동 스토리 미리보기와 워터마크 포함 캐릭터 포스터 1장을 0원으로 보여 드려요. 연락처당 1회. 마음에 들면 9,900원 미니 동화로 이어서 주문하세요.",
};

type PreviewPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
  const params = (await searchParams) ?? {};
  const initialName = firstParam(params.name).trim().slice(0, 12);
  const fromSsukssuki = firstParam(params.from) === "ssukssuki";
  const initialGenre = firstParam(params.genre).trim().slice(0, 20);
  const initialPreset = firstParam(params.preset).trim().slice(0, 40);
  const giftHint = firstParam(params.gift) === "1";

  return (
    <>
      <PreviewForm
        initialName={initialName}
        fromSsukssuki={fromSsukssuki}
        initialGenre={initialGenre}
        initialPreset={initialPreset}
        giftHint={giftHint}
      />
      <Footer compact />
    </>
  );
}
