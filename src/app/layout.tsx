import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://dreamworkshop-web.vercel.app";

const TITLE = "꿈결공방 | 우리 아이가 주인공인 맞춤형 동화 영화";
const DESCRIPTION =
  "사진 한 장과 아이 이름이면 충분해요. 감성 동화 · 히어로·판타지 · 교육·훈육 세 가지 장르, 열세 편의 이야기로 우리 아이가 진짜 주인공이 되는 맞춤형 동화 영화를 만들어 드려요. 무료 캐릭터 체험 후 9,900원 미니 동화(1분 30초)부터 19,900원 풀 장편(3분 30초), 39,000원 무드등 선물 세트까지. 한국어·영어·한·영 더블, 사진 없이 먼저 선물하는 제작권.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | 꿈결공방",
  },
  description: DESCRIPTION,
  applicationName: "꿈결공방",
  keywords: [
    "꿈결공방",
    "맞춤형 동화 영화",
    "아이 동화 영상",
    "무료 캐릭터 체험",
    "히어로 판타지 동화",
    "판타지 공주 영화",
    "꽃요정 동화",
    "교육 훈육 동화",
    "미니 동화 영화",
    "돌사진 선물",
    "아이 생일 선물",
    "선물 제작권",
    "영어 동화",
    "NFC 키링",
    "LED 무드등",
    "하드커버 동화책",
    "아크릴 블럭",
  ],
  authors: [{ name: "꿈결공방" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "꿈결공방",
    url: SITE_URL,
    title: TITLE,
    description:
      "우리 아이가 진짜 주인공인 맞춤형 동화 영화. 무료 캐릭터 체험 후 9,900원 미니 동화부터 시작하고, 하드커버 동화책·NFC 키링·LED 무드등으로 매일 꺼내 보세요.",
    images: [
      {
        url: "/assets/og-cover.jpg",
        width: 1344,
        height: 756,
        alt: "별빛 망토를 입은 아이와 단짝 공룡이 반달에게 손짓하는 꿈결공방 대표 이미지",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "사진 최대 2장으로 시작하는 맞춤형 동화 영화와 동화 굿즈. 감성 동화 · 히어로·판타지 · 교육·훈육 세 가지 장르, 열세 편의 이야기와 무료 캐릭터 체험. 꿈결공방.",
    images: ["/assets/og-cover.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-ivory text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
