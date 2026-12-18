import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://dreamworkshop-web.vercel.app";

const TITLE = "꿈결공방 | 우리 아이가 진짜 주인공인 5분 맞춤형 AI 동화";
const DESCRIPTION =
  "사진 한 장이면 충분해요. AI가 아이의 얼굴로 주인공 캐릭터를 만들고, 표정·옷차림·행동이 바뀌는 5분 동화 영화를 완성해요. NFC 동화 영화 키링, 아치형 LED 무드등, 등원 실용 세트, 8T 아크릴 블럭까지.";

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
    "아이 동화 영상",
    "맞춤형 AI 동화",
    "5분 동화",
    "돌사진 선물",
    "아이 생일 선물",
    "NFC 키링",
    "LED 무드등",
    "어린이집 네임태그",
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
      "우리 아이가 진짜 주인공인 5분 동화 영화. 사진 한 장으로 시작하고, NFC 키링·LED 무드등·등원 세트·아크릴 블럭으로 매일 꺼내 보세요.",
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
      "사진 한 장으로 시작하는 5분 맞춤형 AI 동화 영화와 고부가가치 굿즈. 꿈결공방.",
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
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700;900&display=swap"
        />
      </head>
      <body className="min-h-screen bg-ivory text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
