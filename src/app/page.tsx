import Link from "next/link";
import BeforeAfter from "@/components/BeforeAfter";
import Footer from "@/components/Footer";
import GenreShowcase from "@/components/GenreShowcase";
import Header from "@/components/Header";
import HeroShowcase from "@/components/HeroShowcase";
import MobileFloatingCta from "@/components/MobileFloatingCta";
import Pricing from "@/components/Pricing";
import VideoPlayer, { type SubtitleCue } from "@/components/VideoPlayer";
import {
  ART_STYLES,
  COMPANION_TYPES,
  GENRES,
  GIFT_VOUCHER_BADGE,
  GIFT_VOUCHER_STEPS,
  GIFT_VOUCHER_SUMMARY,
  GIFT_VOUCHER_TITLE,
  GOODS,
  GROUP_ORDER_NOTE,
  GUARANTEE_PILLS,
  LANGUAGES,
  QUALITY_STANDARD,
  SUPPORT_CAST_PRESETS,
} from "@/lib/catalog";

const SAMPLE_SUBTITLES: SubtitleCue[] = [
  {
    start: 0.5,
    end: 5.9,
    text: "별빛이 반짝이는 밤, 서아의 방 창문에 작은 알 하나가 톡.",
  },
  {
    start: 6.1,
    end: 10.9,
    text: "용감한 공룡 친구와 함께, 꿈같은 모험이 시작돼요.",
  },
  {
    start: 11.1,
    end: 14.5,
    text: "꿈결공방. 우리 아이가 진짜 주인공인, 맞춤형 동화 영화.",
  },
];

const SCENES = [
  {
    id: "pajama",
    image: "/assets/tale-pajama.jpg",
    label: "장면 1",
    title: "별빛이 반짝이는 밤",
    expression: "수줍은 표정",
    outfit: "포근한 별무늬 잠옷",
    action: "창밖 별을 두리번",
  },
  {
    id: "forest",
    image: "/assets/tale-forest.jpg",
    label: "장면 2",
    title: "숲속을 달리는 탐험가",
    expression: "환한 웃음",
    outfit: "탐험가 조끼와 모자",
    action: "숲길을 신나게 달리기",
  },
  {
    id: "rain",
    image: "/assets/tale-rain.jpg",
    label: "장면 3",
    title: "큰 나뭇잎 우산",
    expression: "다정한 미소",
    outfit: "노란 우비와 장화",
    action: "단짝에게 우산 씌워 주기",
  },
  {
    id: "cape",
    image: "/assets/tale-cape.jpg",
    label: "장면 4",
    title: "달에게 손짓하는 밤",
    expression: "설레는 표정",
    outfit: "별빛 망토",
    action: "반달을 향해 손 흔들기",
  },
];

const PROCESS_POINTS = [
  {
    number: "01",
    title: "얼굴만 추출해 한 화풍으로",
    description:
      "사진을 그대로 붙여 넣지 않아요. 얼굴 특징만 분석해 몸·옷차림·배경을 하나의 손그림 화풍으로 새로 그려요.",
  },
  {
    number: "02",
    title: "단짝 캐릭터와 표정·옷차림 변화",
    description:
      "동물, 공주·왕자 친구, 애착 사물 의인화 중 단짝을 정하고 영화 내내 곁을 지키게 해요. 장면마다 표정과 옷차림, 행동이 달라져요.",
  },
  {
    number: "03",
    title: "1분 30초 미니부터 3분 30초 장편, 그리고 굿즈까지",
    description:
      "정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝. 9,900원 미니 동화로 가볍게 시작하거나, 19,900원 풀 장편·잠자리 무드등 선물 세트로 이어 가요.",
  },
];

const PREVIEW_STEPS = [
  {
    number: "01",
    title: "아이 사진 1~4장",
    description:
      "정면·웃는 얼굴·다른 각도를 2~3장 올리면 실물과 훨씬 더 닮아요. 1장도 충분해요.",
  },
  {
    number: "02",
    title: "3대 장르 · 이름 · 화풍",
    description:
      "감성 동화·히어로 액션·교육·훈육 중 고르고, 받침에 맞는 조사가 붙은 스토리 미리보기를 확인하세요.",
  },
  {
    number: "03",
    title: "캐릭터 포스터 미리보기",
    description: "워터마크가 포함된 캐릭터 포스터 1장을 먼저 보내드려요. 0원 · 연락처당 1회.",
  },
];

const FAQ_ITEMS = [
  {
    q: "3대 장르는 무엇이고, 어떤 걸 골라야 하나요?",
    a: "✨ 감성 동화(아이 꿈·애착인형과 떠나는 마법 이야기), 🦸 히어로 액션 영화(로봇 변신 합체·슈퍼맨 하늘 구조대·공룡 레인저), 🦖 재밌는 교육·훈육(엄마가 용이 됐어요·치카치카 세균 대작전·혼자 자는 밤의 용기·동생과 나누는 마음) 세 가지예요. 무료 체험과 주문서에서 장르와 원클릭 프리셋을 고르면 우리 아이 이름에 맞춰 스토리를 미리 보여 드려요.",
  },
  {
    q: "영어 동화나 한·영 더블 버전도 만들 수 있나요?",
    a: "네! 주문서에서 한국어 동화, 영어 동화, 한·영 더블(두 가지 버전 함께) 중 고를 수 있어요. 영어 버전은 영어 내레이션과 영어 자막으로 제작돼요.",
  },
  {
    q: "아이 사진이 없는데 먼저 선물할 수 있나요?",
    a: "네, 사진 없이 먼저 선물하는 제작권(선물 제작권)으로 주문할 수 있어요. 주문서에서 선물 제작권을 켜면 사진 없이 접수되고, 담당자가 카카오톡으로 선물 쿠폰과 입금 계좌를 보내 드려요. 받는 분이 나중에 아이 사진을 보내면 그때 제작을 시작해요.",
  },
  {
    q: "무료 캐릭터 체험은 어떻게 받나요?",
    a: "아이 사진 1~4장(정면·웃는 얼굴·다른 각도로 2~3장을 권장해요)과 이름, 장르, 화풍, 꿈/좋아하는 소재, 연락처를 남기면 워터마크가 포함된 캐릭터 포스터 1장을 미리보기로 보내드려요. 0원이며 연락처 1개당 1회만 신청할 수 있어요.",
  },
  {
    q: "미니 동화와 풀 장편 영화는 무엇이 다른가요?",
    a: "품질 기준(정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝)은 똑같아요. 미니 동화는 1분 30초 완결편 + 캐릭터 시트, 풀 장편 영화는 3분 30초 극장판 + 고화질 캐릭터 시트 + 대사 무제한 수정 + 얼굴 10회 수정 보장이에요.",
  },
  {
    q: "제작 기간은 얼마나 걸리나요?",
    a: "주문 확인 후 캐릭터 시트 1~2일, 미니 동화 영화 2~3일, 풀 장편 영화 3~5일, 굿즈 발주·배송 5~7일 정도 걸려요.",
  },
  {
    q: "아이 사진은 어떻게 보관되나요?",
    a: "원본 사진은 얼굴 특징을 분석하는 데에만 사용하고, 제작 완료 후 자동으로 삭제해요. AI 학습에는 사용하지 않아요.",
  },
  {
    q: "장면마다 아이 얼굴이 달라 보이지 않을까요?",
    a: "사진 2~3장(정면·웃는 얼굴·다른 각도)을 함께 올리면 실물과 훨씬 더 닮아요. 사진에서 얼굴 특징만 추출해 하나의 화풍으로 새로 그리고, 옷과 배경이 바뀌어도 같은 아이로 알아볼 수 있게 얼굴 특징을 일관되게 유지해요.",
  },
  {
    q: "단짝 캐릭터는 어떻게 고르나요?",
    a: "좋아하는 동물, 공주·왕자 친구, 애착 사물 의인화 중에서 골라요. 이름을 직접 지어 주면 영화 내내 아이 곁에 함께해요. 가족·형제·반려동물·친구 같은 조연도 최대 3명까지 함께 등장해요. 조연의 실제 얼굴 사진(엄마·아빠 등)까지 함께 넣으면 아이가 '우리 엄마 나왔다!' 하며 더 좋아해요.",
  },
  {
    q: "중간에 수정할 수 있나요?",
    a: "먼저 무료 캐릭터 체험(워터마크 포함 포스터 1장)으로 우리 아이 캐릭터를 확인하시고, 마음에 드실 때 패키지를 확정해요. 주인공 얼굴·표정은 10회까지 수정 보장, 대사·자막은 횟수 제한 없이 수정해 드려요.",
  },
  {
    q: "결제 방법은 무엇인가요?",
    a: "주문 접수 후 담당자가 카카오톡으로 입금 금액과 계좌를 안내드려요. 무통장 입금으로 진행해요.",
  },
  {
    q: "배송은 어떻게 되나요?",
    a: "제작이 끝나면 순차 배송돼요. 영상은 가족 공유 링크로 먼저 전달해 드리고, 굿즈는 선물 상자에 담아 보내드려요.",
  },
];

const TICKER_ITEMS = [
  "3대 장르: 감성 동화 · 히어로 액션 · 교육·훈육",
  "정지화면 0 · 올모션",
  "전진 트래킹 카메라",
  "아이 얼굴 100% 반영",
  "매번 새로운 오프닝",
  "얼굴·표정 10회 수정 보장",
  "대사·자막 무제한 수정",
  "한/영 언어 선택 · 한·영 더블",
  "사진 없이 선물하는 제작권",
  "☀️ 낮 놀이 / 🌙 밤 자장가 모드",
  "어린이집·유치원 단체 제작",
  "0원 무료 캐릭터 체험",
];

// 경쟁사 장점 총집합 (라라비 · 만개동화 · 테일코코 + 퐁퐁이 독점)
const ALL_IN_ONE = [
  {
    id: "lalabe",
    emoji: "🎁",
    source: "라라비 벤치마킹",
    title: "0원 무료 체험 · 조사 자동 스토리 미리보기",
    points: [
      "3대 장르 중 골라 스토리 미리보기 확인",
      "‘서아가 · 민준이가’ 받침에 맞춰 이/가·은/는·아/야 자동",
      "엄마·아빠 실제 사진 조연 출연 강조",
      "육아 공감 훈육 프리셋",
    ],
  },
  {
    id: "blooming",
    emoji: "🌏",
    source: "만개동화 벤치마킹",
    title: "한/영 언어 선택 · 선물 제작권",
    points: [
      "한국어 동화 / 영어 동화 / 한·영 더블",
      "사진 없이 먼저 선물하는 제작권",
      "선물 쿠폰 신청·선물하기 안내",
      "받는 분이 사진을 보내면 제작 시작",
    ],
  },
  {
    id: "talecoco",
    emoji: "🛡️",
    source: "테일코코 벤치마킹",
    title: "수정 보장 · 모드 · 조연 · 단체 제작",
    points: [
      "얼굴·표정 10회 수정 + 대사·자막 무제한 수정",
      "☀️ 낮 놀이 / 🌙 밤 자장가 모드",
      "조연 최대 3명 (실제 얼굴 사진 포함)",
      "어린이집·유치원 20편 이상 단체 제작",
    ],
  },
  {
    id: "pongpongi",
    emoji: "🎬",
    source: "퐁퐁이 독점 강점",
    title: "정지화면 0초 100% 올모션 · 가성비 라인업",
    points: [
      "정지화면 0초 · 100% 올모션 영화",
      "9,900원 1분 30초 미니 동화",
      "19,900원 3분 30초 풀 장편",
      "39,000원 무드등 + NFC 키링 선물 세트",
    ],
  },
] as const;

type StyleWithSample = (typeof ART_STYLES)[number] & { sampleImage: string };
const STYLE_SAMPLES = ART_STYLES.filter(
  (style): style is StyleWithSample => Boolean(style.sampleImage)
);

const CINEMA_CUTS = [
  {
    id: "window",
    label: "장면 01",
    title: "창문으로 날아온 빛",
    subtitle: "별빛이 반짝이는 밤, 창가에 작은 빛 한 조각이 톡.",
    image: "/samples/pongpongi-v2-scene1.jpg",
    alt: "실사 판타지 샘플 장면 — 밤 창가에서 빛나는 종이 한 조각을 바라보는 아이와 하얀 강아지",
  },
  {
    id: "bridge",
    label: "장면 02",
    title: "요정들의 반짝이는 다리",
    subtitle: "용감한 단짝과 함께라면, 반짝이는 다리도 무섭지 않아.",
    image: "/samples/pongpongi-v2-scene3.jpg",
    alt: "실사 판타지 샘플 장면 — 요정들이 만든 반짝이는 다리 앞에 선 아이와 하얀 강아지",
  },
  {
    id: "fairies",
    label: "장면 03",
    title: "숲속 요정과 별빛 마법봉",
    subtitle: "작은 요정들이 모여들고, 별빛 마법봉이 반짝였어요.",
    image: "/samples/pongpongi-v2-scene6.png",
    alt: "실사 판타지 샘플 장면 — 숲속에서 빛나는 요정들 사이에 선 아이와 하얀 강아지",
  },
  {
    id: "goodnight",
    label: "장면 04",
    title: "굿나잇, 반짝이는 밤",
    subtitle: "꿈결공방. 우리 아이가 진짜 주인공인, 맞춤형 동화 영화.",
    image: "/samples/pongpongi-v2-scene8.jpg",
    alt: "실사 판타지 샘플 장면 — 별이 빛나는 창가 침대에서 엄마와 아이, 잠든 하얀 강아지",
  },
];

const GOODS_LAYOUT = [
  "sm:col-span-1 lg:col-span-7",
  "sm:col-span-1 lg:col-span-5",
  "sm:col-span-1 lg:col-span-5",
  "sm:col-span-1 lg:col-span-7",
];

const GOODS_ASPECT = [
  "aspect-[4/3] lg:aspect-[16/9]",
  "aspect-[4/3]",
  "aspect-[4/3]",
  "aspect-[4/3] lg:aspect-[16/9]",
];

function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="overflow-x-clip">
        {/* ================= HERO ================= */}
        <section className="hero-mesh relative overflow-hidden">
          <div className="container-page relative grid items-center gap-5 pb-10 pt-5 sm:gap-10 sm:pb-14 sm:pt-10 lg:grid-cols-[1.04fr_1fr] lg:gap-12 lg:pb-20 lg:pt-14">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-[11px] font-bold tracking-tight text-ink-soft shadow-soft backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                0원 무료 캐릭터 체험 · 3대 장르 · 미니 동화 9,900원~
              </span>

              <h1 className="mt-3 text-[34px] font-extrabold leading-[1.13] tracking-[-0.05em] text-ink sm:mt-5 sm:text-[54px] lg:text-[64px]">
                우리 아이가
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10 text-coral">진짜 주인공</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 z-0 h-2.5 -rotate-1 rounded-full bg-amber-soft/65 sm:bottom-2 sm:h-4"
                  />
                </span>
                인
                <br />
                동화 영화
              </h1>

              <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-ink-soft sm:mt-5 sm:text-[16px]">
                사진 2~3장을 올리면 실물과 훨씬 더 닮아요. 아이 얼굴 그대로,{" "}
                <strong className="font-bold text-ink">정지화면 0 · 올모션</strong>으로 흐르는{" "}
                <strong className="font-bold text-ink">3대 장르</strong> 동화 영화를{" "}
                <strong className="font-bold text-ink">9,900원부터</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {GENRES.map((genre) => (
                  <a
                    key={genre.id}
                    href="#genres"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3 py-1.5 text-[12px] font-bold text-ink-soft shadow-soft transition hover:border-coral/50 hover:text-coral-dark"
                  >
                    <span aria-hidden="true">{genre.emoji}</span>
                    {genre.label}
                  </a>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 sm:mt-7">
                <Link
                  href="/preview"
                  className="btn-coral !px-6 !py-3.5 !text-[14px] shadow-lift sm:!px-7 sm:!py-4 sm:!text-[15px]"
                >
                  0원 무료 캐릭터 체험
                  <ArrowRight />
                </Link>
                <Link
                  href="/order"
                  className="inline-flex items-center gap-1 text-[13px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 transition hover:text-coral-dark"
                >
                  9,900원부터 주문
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <ul className="mt-5 hidden flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] font-medium text-ink-muted sm:flex">
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 사진 1~4장으로 더 닮게
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 원본 사진 제작 후 자동 삭제
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 얼굴·표정 10회 수정 보장
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 대사·자막 무제한 수정
                </li>
              </ul>
            </div>

            <div className="animate-fade-up">
              <HeroShowcase />
            </div>
          </div>
        </section>

        {/* ================= TICKER ================= */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-ink/10 bg-ink py-3 text-ivory"
        >
          <div className="flex w-max animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {TICKER_ITEMS.map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="flex items-center gap-5 px-5 text-[11.5px] font-bold uppercase tracking-[0.1em] text-ivory/90"
                  >
                    {item}
                    <span className="text-amber-soft">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ================= 3대 장르 ================= */}
        <section
          id="genres"
          className="scroll-mt-24 border-b border-ink/[0.06] bg-ivory py-14 sm:py-24"
        >
          <div className="container-page">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">3 Genres · All-in-One</span>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.16] tracking-[-0.04em] sm:text-[42px]">
                  동화 · 히어로 액션 · 교육·훈육,
                  <br />
                  <span className="text-coral">3대 장르 완전체</span>
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                  우리 아이에게 맞는 장르를 고르고 원클릭 프리셋만 누르면 스토리가 완성돼요.
                  무료 체험에서 <strong className="font-bold text-ink">받침에 맞는 조사(이/가 · 은/는 · 아/야)</strong>까지 자동으로 붙은 스토리 미리보기를 먼저 확인해 보세요.
                </p>
              </div>
              <span className="badge-soft w-fit">장르를 눌러 프리셋 · 미리보기 확인</span>
            </div>
            <GenreShowcase />
          </div>
        </section>

        {/* ================= ALL-IN-ONE · 경쟁사 장점 총집합 ================= */}
        <section
          id="all-in-one"
          className="scroll-mt-24 border-b border-ink/[0.06] bg-[#fffdf9] py-14 sm:py-24"
        >
          <div className="container-page">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <span className="eyebrow justify-center">All-in-One</span>
              <h2 className="mt-3 text-[30px] font-extrabold leading-[1.16] tracking-[-0.04em] sm:text-[42px]">
                경쟁사 장점은 다 모으고,
                <br />
                <span className="text-coral">퐁퐁이만의 독점 강점</span>까지
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                라라비의 육아 공감 · 만개동화의 언어 선택과 선물 제작권 · 테일코코의 수정 보장과 모드까지.
                모든 강점을 한곳에 담았어요.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {ALL_IN_ONE.map((card, index) => (
                <article
                  key={card.id}
                  className={`flex flex-col rounded-[26px] border p-5 shadow-soft ${
                    index === 3
                      ? "border-ink bg-ink text-ivory"
                      : "border-ink/[0.06] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[24px] leading-none" aria-hidden="true">
                      {card.emoji}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                        index === 3
                          ? "bg-white/10 text-amber-soft"
                          : "bg-stone text-ink-muted"
                      }`}
                    >
                      {card.source}
                    </span>
                  </div>
                  <h3
                    className={`mt-3 text-[16.5px] font-extrabold leading-snug tracking-[-0.02em] ${
                      index === 3 ? "text-white" : "text-ink"
                    }`}
                  >
                    {card.title}
                  </h3>
                  <ul className="mt-3 flex-1 space-y-2">
                    {card.points.map((point) => (
                      <li
                        key={point}
                        className={`flex items-start gap-2 text-[12.5px] leading-relaxed ${
                          index === 3 ? "text-white/75" : "text-ink-soft"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={index === 3 ? "text-amber-soft" : "text-coral"}
                        >
                          ✓
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* 만개동화 벤치마크: 사진 없이 먼저 선물하는 제작권 */}
            <div
              id="gift-voucher"
              className="mt-6 scroll-mt-24 overflow-hidden rounded-[28px] border border-coral/25 bg-gradient-to-br from-coral/[0.08] via-amber-soft/20 to-white p-5 sm:p-8"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 text-[11px] font-bold text-amber-soft">
                    🎁 {GIFT_VOUCHER_BADGE}
                  </span>
                  <h3 className="mt-3 text-[24px] font-extrabold tracking-[-0.03em] text-ink sm:text-[32px]">
                    {GIFT_VOUCHER_TITLE}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft sm:text-[14.5px]">
                    {GIFT_VOUCHER_SUMMARY}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="badge-soft">🎬 3대 장르 선물</span>
                    <span className="badge-soft">🌏 한국어 · 영어 동화 · 한·영 더블</span>
                    <span className="badge-soft">📷 사진은 나중에 받아요</span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <Link
                    href="/order?gift=1"
                    className="btn-coral justify-center !px-5 !py-3.5 !text-[13.5px]"
                  >
                    🎁 선물 제작권으로 주문
                    <ArrowRight />
                  </Link>
                  <Link
                    href="/preview?gift=1"
                    className="btn-ghost justify-center !px-5 !py-3.5 !text-[13.5px]"
                  >
                    0원 체험 먼저
                  </Link>
                </div>
              </div>
              <ol className="mt-6 grid gap-2.5 sm:grid-cols-3">
                {GIFT_VOUCHER_STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="flex items-start gap-3 rounded-2xl border border-ink/[0.06] bg-white px-4 py-3.5 shadow-soft"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-black text-amber-soft">
                      {step.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-ink-muted">가능한 영화 언어</span>
                {LANGUAGES.map((lang) => (
                  <span
                    key={lang.id}
                    className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft"
                  >
                    {lang.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= BENTO STATS ================= */}
        <section aria-label="꿈결공방 숫자로 보기" className="py-10 sm:py-16">
          <div className="container-page">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
              {/* 대형 비주얼 카드 */}
              <article className="relative col-span-2 min-h-[300px] overflow-hidden rounded-[26px] bg-night text-white shadow-card lg:col-span-7 lg:row-span-2 lg:min-h-[430px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/samples/pongpongi-v2-scene5.jpg"
                  alt="실사 판타지 샘플 장면 — 별이 내려앉은 숲길을 엄마와 아이, 작은 강아지가 손을 잡고 걸어요"
                  width={1344}
                  height={756}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/20"
                />
                <div className="relative flex h-full min-h-[300px] flex-col justify-between p-5 sm:p-7 lg:min-h-[430px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="chip-glass">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-soft" />
                      실제 제작 장면 · 실사 판타지
                    </span>
                    <span className="hidden rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 sm:inline-flex">
                      Dream Workshop
                    </span>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-amber-soft">
                      Full Motion Tale
                    </p>
                    <h2 className="mt-2 max-w-md text-[25px] font-extrabold leading-[1.16] tracking-[-0.035em] sm:text-[36px]">
                      한 컷도 멈추지 않는,
                      <br />
                      영화처럼 흐르는 동화
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {QUALITY_STANDARD.map((item) => (
                        <span key={item} className="chip-glass">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>

              {/* 0 정지화면 */}
              <article className="col-span-1 flex flex-col justify-between rounded-[24px] border border-ink/[0.06] bg-white p-4 shadow-soft sm:p-5 lg:col-span-5">
                <p className="text-[11.5px] font-bold text-ink-muted">정지화면</p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-[48px] font-black leading-none tracking-[-0.05em] text-ink sm:text-[60px]">
                    0
                  </span>
                  <span className="mb-1.5 rounded-full bg-ink px-2.5 py-1 text-[10.5px] font-bold text-amber-soft">
                    올모션
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-snug text-ink-muted sm:text-[12.5px]">
                  모든 컷이 움직이고, 카메라가 앞으로 나아가요.
                </p>
              </article>

              {/* 9,900원~ */}
              <article className="col-span-1 flex flex-col justify-between rounded-[24px] border border-coral/20 bg-coral/[0.07] p-4 sm:p-5 lg:col-span-5">
                <p className="text-[11.5px] font-bold text-coral-dark">가벼운 시작</p>
                <div>
                  <p className="mt-1 text-[26px] font-black leading-none tracking-[-0.045em] text-ink sm:text-[40px]">
                    9,900<span className="text-[16px] font-extrabold sm:text-[22px]">원~</span>
                  </p>
                  <p className="mt-1.5 text-[12.5px] font-bold text-ink-soft">1분 30초 미니 동화</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold text-ink-soft ring-1 ring-ink/[0.06]">
                    풀 장편 19,900원
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold text-ink-soft ring-1 ring-ink/[0.06]">
                    선물 세트 39,000원
                  </span>
                </div>
              </article>

              {/* 3:30 */}
              <article className="col-span-1 rounded-[24px] border border-ink/[0.06] bg-white p-4 shadow-soft sm:p-5 lg:col-span-4">
                <p className="text-[11.5px] font-bold text-ink-muted">극장판 풀 장편</p>
                <p className="mt-1 text-[30px] font-black leading-none tracking-[-0.045em] text-ink sm:text-[38px]">
                  3<span className="text-[18px]">:</span>30
                </p>
                <p className="mt-2 text-[12px] leading-snug text-ink-muted">
                  성우 내레이션 · 자막 · BGM
                </p>
              </article>

              {/* 10회 */}
              <article className="col-span-1 rounded-[24px] border border-ink/[0.06] bg-white p-4 shadow-soft sm:p-5 lg:col-span-4">
                <p className="text-[11.5px] font-bold text-ink-muted">수정 보장</p>
                <p className="mt-1 text-[30px] font-black leading-none tracking-[-0.045em] text-ink sm:text-[38px]">
                  10<span className="text-[16px] sm:text-[18px]">회</span>
                </p>
                <p className="mt-2 text-[12px] leading-snug text-ink-muted">
                  얼굴·표정 수정 보장 · 대사·자막 무제한
                </p>
              </article>

              {/* 0원 체험 CTA */}
              <article className="col-span-2 flex flex-col justify-between gap-3 rounded-[24px] bg-ink p-5 text-ivory sm:flex-row sm:items-center lg:col-span-4">
                <div>
                  <p className="text-[11.5px] font-bold text-amber-soft">먼저, 0원으로</p>
                  <p className="mt-1 text-[18px] font-extrabold tracking-tight">무료 캐릭터 체험</p>
                  <p className="mt-1 text-[11.5px] text-white/60">
                    우리 아이 캐릭터 포스터 1장 미리보기
                  </p>
                </div>
                <Link
                  href="/preview"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-coral px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-coral-dark"
                >
                  0원 체험
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* ================= FREE PREVIEW + STYLE SAMPLES ================= */}
        <section
          id="preview"
          className="scroll-mt-24 border-y border-ink/[0.06] bg-[#fffdf9] py-12 sm:py-24"
        >
          <div className="container-page">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Free Character Preview · 0원</span>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.16] tracking-[-0.04em] sm:text-[42px]">
                  주문 전에, 우리 아이
                  <br />
                  <span className="text-coral">캐릭터부터 0원으로</span>
                </h2>
                <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">
                  아이 사진 1~4장(정면·웃는 얼굴·다른 각도로 2~3장 권장), 이름, 3대 장르, 화풍만 남기면{" "}
                  <strong className="font-bold text-ink">워터마크 포함 캐릭터 포스터 1장</strong>과
                  받침 조사까지 자동 적용된 스토리 미리보기를 보내드려요. 마음에 들면 9,900원 미니 동화로 바로 이어 가세요.
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                <Link href="/preview" className="btn-coral !px-6 !py-3.5 !text-[14px]">
                  0원 무료 캐릭터 체험 시작하기
                  <ArrowRight />
                </Link>
                <span className="text-[11.5px] text-ink-muted">
                  연락처당 1회 · 워터마크 포함 미리보기
                </span>
              </div>
            </div>

            <ol className="mt-7 grid gap-2.5 sm:grid-cols-3">
              {PREVIEW_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex items-start gap-3 rounded-2xl border border-ink/[0.06] bg-white px-4 py-3.5 shadow-soft"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-black text-amber-soft">
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-ink">{step.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-9">
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[14px] font-extrabold tracking-tight text-ink">화풍 샘플</p>
                  <p className="text-[11.5px] text-ink-muted">
                    실제 제작 이미지로 네 가지 화풍을 비교해 보세요.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-ink-muted sm:hidden">
                  옆으로 넘기기 →
                </span>
              </div>

              <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                {STYLE_SAMPLES.map((style) => (
                  <figure
                    key={style.id}
                    className="group w-[78vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[26px] border border-ink/[0.05] bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card sm:w-auto sm:max-w-none"
                  >
                    <div className="relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={style.sampleImage}
                        alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                        width={1152}
                        height={864}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur">
                        {style.label}
                      </span>
                    </div>
                    <figcaption className="p-4">
                      <p className="text-[13.5px] font-extrabold tracking-tight text-ink">
                        {style.sampleAlt ?? `${style.label} 화풍 예시`}
                      </p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                        {style.desc}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= SAMPLE FILM · DARK CINEMA ================= */}
        <section
          id="sample"
          className="cinema-glow relative scroll-mt-24 overflow-hidden bg-night py-14 text-ivory sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-soft/60 to-transparent"
          />
          <div className="container-page relative">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <span className="eyebrow-dark justify-center">Now Showing · 꿈결극장</span>
              <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.04em] text-white sm:text-[44px]">
                먼저, 샘플 영화를 <span className="text-amber-soft">극장에서처럼</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-white/65">
                실제 성우 내레이션과 배경음악이 들어간 14초 샘플이에요.{" "}
                <strong className="font-bold text-white/90">CC 버튼</strong>으로 자막을 켜고 끌 수
                있고, 진행 바를 눌러 원하는 장면부터 볼 수 있어요. 오른쪽 위에서{" "}
                <strong className="font-bold text-white/90">☀️ 낮 놀이 모드</strong>와{" "}
                <strong className="font-bold text-white/90">🌙 자장가 모드</strong>를 바로 바꿔 볼
                수 있어요.
              </p>
            </div>

            <div className="mx-auto max-w-4xl">
              <div className="relative rounded-[26px] bg-gradient-to-b from-white/20 via-white/[0.06] to-white/[0.03] p-[1.5px] shadow-[0_0_90px_-24px_rgba(245,197,107,0.45)]">
                <VideoPlayer
                  src="/assets/sample-tale.mp4"
                  poster="/assets/hero-poster.jpg"
                  subtitles={SAMPLE_SUBTITLES}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {[
                  "성우 내레이션 · 자막 · BGM",
                  "☀️ 낮 놀이 / 🌙 자장가 모드",
                  "풀 장편 영화의 14초 샘플",
                  "표정 · 옷차림 · 행동 변화",
                  "원본 사진은 제작 후 자동 삭제",
                ].map((chip) => (
                  <span key={chip} className="chip-glass">
                    {chip}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-center text-[12px] text-white/45">
                샘플 영상 속 주인공은 가상의 아이 &lsquo;서아&rsquo;와 단짝 공룡 &lsquo;별이&rsquo;예요.
                실제 주문에서는 우리 아이 사진과 설문 내용으로 새로 제작돼요.
              </p>
            </div>

            {/* 장면 컷 + 자막 미리보기 */}
            <div className="mt-14">
              <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-soft">
                    Scene Cuts &amp; Subtitles
                  </p>
                  <h3 className="mt-1.5 text-[22px] font-extrabold tracking-[-0.035em] text-white sm:text-[28px]">
                    장면 컷 &amp; 자막 연출 미리보기
                  </h3>
                </div>
                <p className="text-[12px] text-white/45 sm:text-right">
                  실제 제작 장면 · 자막 위치와 표정을 그대로 확인해 보세요
                </p>
              </div>

              <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {CINEMA_CUTS.map((cut) => (
                  <figure
                    key={cut.id}
                    className="group relative w-[82vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[22px] border border-white/10 bg-midnight sm:w-auto sm:max-w-none"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cut.image}
                        alt={cut.alt}
                        width={1344}
                        height={756}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
                        {cut.label}
                      </span>
                      <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <p className="text-[11px] font-semibold text-amber-soft">{cut.title}</p>
                        <p className="mt-1.5 text-[14px] font-bold leading-snug tracking-tight text-white sm:text-[15.5px]">
                          <span className="text-white/40">&ldquo;</span>
                          {cut.subtitle}
                          <span className="text-white/40">&rdquo;</span>
                        </p>
                      </figcaption>
                    </div>
                  </figure>
                ))}
              </div>
              <p className="mt-3 text-center text-[11.5px] text-white/35 sm:hidden">
                옆으로 넘겨 실제 장면 컷을 더 보세요
              </p>
            </div>
          </div>
        </section>

        {/* ================= TRANSFORMATION (BEFORE / AFTER) ================= */}
        <section id="transformation" className="scroll-mt-24 bg-ivory py-14 sm:py-24">
          <div className="container-page">
            <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
              <div>
                <span className="eyebrow">Before &amp; After</span>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.16] tracking-[-0.04em] sm:text-[42px]">
                  평범한 사진 한 장이,
                  <br />
                  <span className="text-coral">그림책 속 주인공</span>으로
                </h2>
                <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">
                  사진을 그대로 붙여 넣지 않아요. 얼굴 특징만 분석해 몸·옷차림·배경을 하나의
                  화풍으로 새로 그려요. 슬라이더를 움직여 원본 사진과 동화 주인공을 비교해 보세요.
                </p>

                <div className="mt-7 space-y-3">
                  {PROCESS_POINTS.map((point) => (
                    <div
                      key={point.number}
                      className="flex gap-4 rounded-2xl border border-ink/[0.06] bg-white/80 px-4 py-3.5 shadow-soft sm:px-5"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral/10 text-[12px] font-black text-coral-dark">
                        {point.number}
                      </span>
                      <div>
                        <h3 className="text-[14.5px] font-extrabold tracking-tight text-ink">
                          {point.title}
                        </h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <BeforeAfter
                  beforeSrc="/assets/before-sample.jpg"
                  afterSrc="/assets/after-character.jpg"
                />
                <p className="mt-3 text-center text-[12px] text-ink-muted">
                  샘플 예시 이미지(가상 인물)로 제작한 비교 컷입니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SCENES / CONSISTENCY ================= */}
        <section
          id="scenes"
          className="scroll-mt-24 border-y border-ink/[0.06] bg-[#fffdf9] py-14 sm:py-24"
        >
          <div className="container-page">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Character Consistency</span>
                <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.04em] sm:text-[42px]">
                  하나의 아이, 네 가지 순간
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                  같은 아이, 네 벌의 옷과 네 가지 표정. 얼굴 특징은 일관되게 유지하고
                  몸·옷차림·배경은 장면마다 새로 그려요. 단짝 공룡 &lsquo;별이&rsquo;도 영화 내내
                  곁을 지켜요.
                </p>
              </div>
              <span className="badge-soft w-fit">수채화 화풍 · 샘플 장면</span>
            </div>

            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {SCENES.map((scene) => (
                <article
                  key={scene.id}
                  className="group w-[76vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-ink/[0.05] bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card sm:w-auto sm:max-w-none"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={scene.image}
                      alt={`${scene.label}: ${scene.title} — ${scene.outfit}을 입고 ${scene.action}하는 모습`}
                      width={1152}
                      height={864}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-ivory backdrop-blur">
                      {scene.label}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[16px] font-extrabold tracking-tight text-ink">
                      {scene.title}
                    </h3>
                    <dl className="mt-2.5 space-y-1 text-[12px]">
                      <div className="flex gap-2">
                        <dt className="w-12 shrink-0 text-ink-muted">표정</dt>
                        <dd className="font-medium text-ink-soft">{scene.expression}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-12 shrink-0 text-ink-muted">옷차림</dt>
                        <dd className="font-medium text-ink-soft">{scene.outfit}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-12 shrink-0 text-ink-muted">행동</dt>
                        <dd className="font-medium text-ink-soft">{scene.action}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-2 text-center text-[11.5px] text-ink-muted sm:hidden">
              옆으로 넘겨 네 가지 장면을 모두 보세요
            </p>

            {/* companion + style band */}
            <div className="mt-8 grid gap-6 rounded-[28px] bg-ink p-5 text-ivory sm:p-8 lg:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-soft">
                  Companion
                </p>
                <h3 className="mt-2 text-[22px] font-extrabold tracking-[-0.03em] sm:text-[26px]">
                  영화 내내 곁에 있는 단짝 캐릭터
                </h3>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {COMPANION_TYPES.map((type) => (
                    <li key={type.id} className="rounded-2xl bg-white/[0.06] p-3.5">
                      <p className="text-[13px] font-bold text-white">{type.label}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-white/60">
                        {type.desc}
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[12.5px] leading-relaxed text-white/70">
                  👨‍👩‍👧 가족·형제·반려동물·친구 같은{" "}
                  <strong className="font-bold text-white">조연</strong>도 최대 3명까지 함께
                  등장할 수 있어요. 엄마·아빠 실제 얼굴 사진까지 함께 넣으면 아이가{" "}
                  <strong className="font-bold text-white">&lsquo;우리 엄마 나왔다!&rsquo;</strong>{" "}
                  하며 더 좋아해요.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {SUPPORT_CAST_PRESETS.map((preset) => (
                    <span key={preset.id} className="chip-glass">
                      <span aria-hidden="true">{preset.emoji}</span>
                      {preset.role}
                    </span>
                  ))}
                </div>
                <figure className="mt-4 overflow-hidden rounded-2xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/samples/pongpongi-v2-scene8.jpg"
                    alt="실사 판타지 샘플 장면 — 별이 빛나는 창가 침대에서 엄마 조연과 아이가 함께 있어요"
                    width={1344}
                    height={756}
                    loading="lazy"
                    className="aspect-[16/7] w-full object-cover"
                  />
                  <figcaption className="bg-white/[0.06] px-3.5 py-2.5 text-[11px] font-medium text-white/60">
                    엄마도 조연으로 함께 — 실제 제작 장면 미리보기
                  </figcaption>
                </figure>
              </div>
              <div className="border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-soft">
                  Art Style
                </p>
                <h3 className="mt-2 text-[22px] font-extrabold tracking-[-0.03em] sm:text-[26px]">
                  마음에 끌리는 화풍으로 한 번 더
                </h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {ART_STYLES.map((style) => (
                    <li key={style.id} className="overflow-hidden rounded-2xl bg-white/[0.06]">
                      {style.sampleImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={style.sampleImage}
                          alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-coral/30 via-amber-soft/20 to-white/10 text-2xl"
                        >
                          ✨
                        </div>
                      )}
                      <div className="p-3.5">
                        <p className="text-[13px] font-bold text-white">{style.label}</p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-white/60">
                          {style.desc}
                        </p>
                        {style.sampleAlt && (
                          <p className="mt-1.5 text-[10.5px] font-semibold text-amber-soft">
                            {style.sampleAlt}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11.5px] leading-relaxed text-white/50">
                  * 화풍 예시 이미지는 익명화된 샘플이에요. 실제 주문은 우리 아이 사진으로 새로
                  제작돼요.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= GOODS ================= */}
        <section id="goods" className="scroll-mt-24 bg-ivory py-14 sm:py-24">
          <div className="container-page">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Story Goods</span>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.16] tracking-[-0.04em] sm:text-[42px]">
                  영상 속 주인공을,
                  <br />
                  매일 손 닿는 곳으로
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                  메인은 맞춤형 AI 동화 영화예요. 우리 아이 얼굴과 이름을 그대로 담은 굿즈 4종은
                  원할 때만 더하는 <strong className="font-bold text-ink">선택 옵션</strong>이에요.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-ink-muted sm:hidden">
                옆으로 넘기기 →
              </span>
            </div>

            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-12 lg:gap-5">
              {GOODS.map((goods, index) => (
                <article
                  key={goods.id}
                  className={`group flex w-[82vw] max-w-[320px] shrink-0 snap-center flex-col overflow-hidden rounded-[26px] border border-ink/[0.05] bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card sm:w-auto sm:max-w-none ${
                    GOODS_LAYOUT[index] ?? "lg:col-span-6"
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-stone ${
                      GOODS_ASPECT[index] ?? "aspect-[4/3]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={goods.image}
                      alt={goods.alt}
                      width={1152}
                      height={864}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-ink shadow-soft backdrop-blur">
                      {goods.priceNote}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">
                        {goods.name}
                      </h3>
                      <span className="shrink-0 rounded-full bg-stone px-2.5 py-1 text-[10.5px] font-semibold text-ink-muted">
                        선택 옵션
                      </span>
                    </div>
                    <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-soft">
                      {goods.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {goods.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-ink/10 px-2.5 py-1 text-[11px] font-medium text-ink-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-ink/[0.06] pt-3.5">
                      <span className="text-[17px] font-extrabold tracking-tight text-ink">
                        {goods.priceNote}
                      </span>
                      <Link
                        href="/order"
                        className="inline-flex items-center gap-1 text-[12.5px] font-bold text-coral-dark hover:text-coral"
                      >
                        주문하며 함께 고르기
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section
          id="pricing"
          className="scroll-mt-24 border-y border-ink/[0.06] bg-[#fffdf9] py-14 sm:py-24"
        >
          <div className="container-page">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <span className="eyebrow justify-center">Package</span>
              <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.04em] sm:text-[42px]">
                영상으로 시작하고, 원하면 더해요
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                모든 유료 상품은{" "}
                <strong className="font-semibold text-ink">
                  정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝
                </strong>{" "}
                품질 기준이 똑같아요. 러닝타임과 굿즈 구성만으로 고르세요.{" "}
                <Link
                  href="/preview"
                  className="font-semibold text-coral-dark underline underline-offset-4 hover:text-coral"
                >
                  0원 무료 캐릭터 체험
                </Link>
                도 먼저 받아 볼 수 있어요.
              </p>
            </div>

            <Pricing />
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className="scroll-mt-24 bg-ivory py-14 sm:py-24">
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <span className="eyebrow">FAQ</span>
                <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.04em] sm:text-[42px]">
                  자주 묻는 질문
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                  더 궁금한 점이 있으면 주문서를 남겨 주세요. 담당자가 카카오톡으로 친절하게
                  안내해 드려요.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {GUARANTEE_PILLS.map((pill) => (
                    <span
                      key={pill.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[12px] font-bold text-ivory"
                    >
                      <span aria-hidden="true">{pill.id === "face" ? "🎨" : "✏️"}</span>
                      {pill.label}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-stone px-3.5 py-1.5 text-[12px] font-semibold text-ink-soft">
                    <span aria-hidden="true">🏫</span>
                    {GROUP_ORDER_NOTE}
                  </span>
                </div>
                <Link href="/order" className="btn-dark mt-6">
                  주문·문의 남기기
                </Link>
              </div>

              <div className="divide-y divide-ink/[0.08] rounded-[26px] border border-ink/[0.05] bg-white px-5 shadow-soft sm:px-7">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="faq-item group py-5">
                    <summary className="flex items-start justify-between gap-4">
                      <span className="text-[15px] font-bold leading-relaxed text-ink sm:text-base">
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className="faq-plus mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone text-ink transition-transform"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-3.5 w-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </summary>
                    <p className="mt-3 pr-8 text-[14px] leading-relaxed text-ink-soft">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="bg-ivory pb-16 pt-2 sm:pb-20">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-[2.2rem] bg-ink px-6 py-14 text-center text-ivory sm:px-12 sm:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-amber-soft/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-coral/25 blur-3xl"
              />

              <div className="relative mx-auto max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-soft">
                  Dream Workshop
                </p>
                <h2 className="mt-4 text-[30px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[42px]">
                  우리 아이의 첫 번째 주인공이 될 시간
                </h2>
                <p className="mt-5 text-[14.5px] leading-relaxed text-white/75">
                  이름과 사진 1~4장이면 시작할 수 있어요. 먼저 0원 무료 캐릭터 체험으로 우리 아이
                  캐릭터를 확인하고, 9,900원 미니 동화부터 가볍게 시작해 보세요.
                </p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href="/preview"
                    className="inline-flex items-center justify-center rounded-full bg-coral px-7 py-4 text-[15px] font-bold text-white transition hover:bg-coral-dark"
                  >
                    0원 무료 캐릭터 체험 받기
                  </Link>
                  <Link
                    href="/order"
                    className="inline-flex items-center justify-center rounded-full bg-ivory px-7 py-4 text-[15px] font-bold text-ink transition hover:bg-white"
                  >
                    9,900원부터 주문하기
                  </Link>
                </div>

                <p className="mt-4 text-[12px] text-white/50">
                  <Link
                    href="/order?test=1"
                    className="underline underline-offset-4 hover:text-amber-soft"
                  >
                    지인 테스트 체험 신청
                  </Link>{" "}
                  · 원본 사진은 제작 완료 후 자동 삭제 · AI 학습 미사용
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileFloatingCta />
    </>
  );
}
