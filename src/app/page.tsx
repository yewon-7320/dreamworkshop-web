import Link from "next/link";
import BeforeAfter from "@/components/BeforeAfter";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroShowcase from "@/components/HeroShowcase";
import MobileFloatingCta from "@/components/MobileFloatingCta";
import Pricing from "@/components/Pricing";
import StoryCatalog from "@/components/StoryCatalog";
import VideoPlayer, { type SubtitleCue } from "@/components/VideoPlayer";
import { ART_STYLES, GOODS, formatWon } from "@/lib/catalog";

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

const PROCESS_STEPS = [
  {
    number: "01",
    title: "아이 사진 올리기",
    description:
      "얼굴이 또렷한 정면·웃는 사진 2장을 올려 주세요. (최대 2장)",
  },
  {
    number: "02",
    title: "0원 캐릭터 포스터 확인",
    description:
      "캐릭터 포스터를 0원으로 먼저 보여 드려요. 마음에 드는지 OK 하신 뒤에만 영상을 제작해요.",
  },
  {
    number: "03",
    title: "동화 영화로 받기",
    description:
      "미니 동화 9,900원·풀 장편 19,900원. 캐릭터 시트 1~2일, 영상 2~5일이면 완성돼요.",
  },
];

const FAQ_ITEMS = [
  {
    q: "아이가 사진과 안 닮게 나오면 어떻게 하나요?",
    a: "1단계로 캐릭터 포스터를 먼저 보내 드리고, OK 하신 뒤에만 영상을 제작해요. 얼굴·표정 10회 수정 보장이며, 그래도 다르면 재제작해 드려요. 모자·가림 없는 정면·웃는 사진 2장을 올려 주시면 훨씬 더 닮아요.",
  },
  {
    q: "무료 캐릭터 체험은 얼마나 걸리나요?",
    a: "사진 최대 2장, 이름, 장르·화풍, 좋아하는 것을 남기면 워터마크가 있는 캐릭터 포스터 1장과 스토리 미리보기를 보내 드려요. 포스터 제작 후 카카오톡/문자로 보통 20~30분 이내 안내해요. (평일 10~18시 운영 · 야간·주말 접수 건은 다음 날 오전 순차 발송) 0원이고 연락처당 1회 신청할 수 있어요.",
  },
  {
    q: "어떤 장르의 이야기가 있나요?",
    a: "감성 동화, 히어로·판타지, 교육·훈육 세 가지예요. 감성 동화는 아이 꿈과 애착인형 이야기, 히어로·판타지는 로봇 변신·슈퍼맨·공룡 레인저부터 별빛 공주·마법나라·꽃요정까지, 교육·훈육은 화해·양치·수면독립·양보 같은 생활 습관 이야기예요.",
  },
  {
    q: "미니 동화와 풀 장편 영화는 무엇이 다른가요?",
    a: "품질 기준(정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝)은 같아요. 미니 동화는 1분 30초 완결편과 캐릭터 시트, 풀 장편은 3분 30초 극장판과 고화질 캐릭터 시트, 대사 무제한 수정, 얼굴 10회 수정 보장이에요.",
  },
  {
    q: "제작 기간은 얼마나 걸리나요?",
    a: "주문 확인 후 캐릭터 시트 1~2일, 미니 동화 2~3일, 풀 장편 3~5일, 굿즈 발주·배송 5~7일 정도 걸려요.",
  },
  {
    q: "취소·환불은 어떻게 되나요?",
    a: "캐릭터 포스터(캐릭터 시트) 확인 전·제작 시작 전에는 100% 취소·환불돼요. 제작 착수 후에는 완료된 작업 단계에 따라 잔액을 환불해 드리고, 최종 영상 전달 후에는 환불이 어려워요. 선물 제작권은 사용 전 100% 환불, 굿즈 인쇄·배송 하자는 무상 재제작·교환해 드려요. 자세한 내용은 이용안내 · 취소·환불에서 확인하세요.",
  },
  {
    q: "아이 사진은 어떻게 보관되나요?",
    a: "원본 사진은 얼굴 특징을 분석하는 데에만 사용하고, 제작 완료 후 자동으로 삭제해요. AI 학습에는 사용하지 않아요.",
  },
  {
    q: "장면마다 아이 얼굴이 달라 보이지 않을까요?",
    a: "사진에서 얼굴 특징만 추출해 하나의 화풍으로 새로 그리고, 옷과 배경이 바뀌어도 같은 아이로 알아볼 수 있게 일관되게 유지해요. 정면·웃는 사진 2장을 함께 올리면 더 닮아요.",
  },
  {
    q: "영어 동화나 한·영 더블 버전도 만들 수 있나요?",
    a: "네. 주문서에서 한국어 동화, 영어 동화, 한·영 더블 중 고를 수 있어요. 영어 버전은 영어 내레이션과 영어 자막으로 제작돼요.",
  },
  {
    q: "아이 사진이 없는데 먼저 선물할 수 있나요?",
    a: "네. 선물 제작권을 선택하면 사진 없이 먼저 주문하고, 받는 분이 나중에 아이 사진과 이야기를 보내 주면 그때 제작을 시작해요.",
  },
  {
    q: "중간에 수정할 수 있나요?",
    a: "0원 캐릭터 체험으로 먼저 확인하시고, 주인공 얼굴·표정은 10회까지, 대사·자막은 횟수 제한 없이 수정해 드려요.",
  },
  {
    q: "결제와 배송은 어떻게 되나요?",
    a: "주문을 접수하시면 화면에 결제 예정 금액과 주문번호가 바로 표시되고, 담당자가 카카오톡/문자로 입금 계좌를 안내드려요. 입금자명은 주문번호 뒤 4자리로 적어 주시면 돼요. 입금이 확인된 뒤 제작을 시작하고, 영상은 가족 공유 링크로 먼저 전달한 뒤 굿즈는 선물 상자에 담아 보내드려요.",
  },
];

function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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
        <section className="bg-ivory">
          <div className="container-page grid items-center gap-7 pb-10 pt-6 sm:gap-10 sm:pb-16 sm:pt-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-20 lg:pt-16">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.01em] text-coral-dark sm:text-[14px]">
                사진 최대 2장 · 맞춤형 AI 동화 영화
              </p>
              <h1 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.04em] text-ink sm:mt-3 sm:text-[42px] lg:text-[46px]">
                우리 아이만의 동화가
                <br />
                <span className="text-coral-dark">살아 움직이는 영상이 됩니다</span>
              </h1>
              <p className="mt-4 max-w-[33rem] text-[15.5px] leading-relaxed text-ink-soft sm:mt-5 sm:text-[17.5px]">
                사진 최대 2장과 아이 이름이면 충분해요. 아이의 꿈과 좋아하는 것을 담아 1분 30초
                미니 동화부터 3분 30초 극장판까지, 모든 컷이 살아 움직이는 동화 영상으로 만들어
                드려요. 먼저 0원으로 캐릭터 포스터를 확인하고, 마음에 들 때 주문하세요.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-7 sm:gap-x-6 sm:gap-y-4">
                <Link
                  href="/preview"
                  data-testid="hero-cta-preview"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-[15.5px] font-semibold text-ivory transition hover:bg-ink-soft"
                >
                  무료로 미리보기
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#sample"
                  className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 transition hover:text-coral-dark"
                >
                  샘플 영상 보기
                </a>
              </div>

              <ul className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13.5px] font-medium text-ink-muted sm:mt-6">
                <li>사진 최대 2장</li>
                <li aria-hidden="true" className="text-ink-muted/40">
                  ·
                </li>
                <li>미리보기 0원</li>
                <li aria-hidden="true" className="text-ink-muted/40">
                  ·
                </li>
                <li>9,900원부터</li>
                <li aria-hidden="true" className="text-ink-muted/40">
                  ·
                </li>
                <li>사진은 제작 후 자동 삭제</li>
              </ul>
            </div>

            <HeroShowcase />
          </div>
        </section>

        {/* ================= SAMPLE FILM (2번째 섹션) ================= */}
        <section
          id="sample"
          className="scroll-mt-20 border-t border-ink/[0.06] bg-ivory py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[13px] font-semibold text-coral-dark">샘플 영화</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                사진이 이렇게 움직이는 영상이 됩니다
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-soft sm:text-[16.5px]">
                성우 내레이션과 자막, 배경음악이 들어간 14초 샘플이에요. 낮 놀이 모드와 자장가
                모드로 분위기를 바꿔 볼 수 있어요.
              </p>
            </div>

            <div className="mx-auto mt-6 grid max-w-5xl gap-7 sm:mt-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
              <div>
                <VideoPlayer
                  src="/assets/sample-tale.mp4"
                  poster="/assets/hero-poster.jpg"
                  subtitles={SAMPLE_SUBTITLES}
                  fallbackDuration={14.6}
                />
                <p className="mt-3 text-center text-[13px] leading-relaxed text-ink-muted">
                  샘플 속 주인공은 가상의 아이 &lsquo;서아&rsquo;와 단짝 공룡 &lsquo;별이&rsquo;예요.
                  실제 주문에서는 우리 아이 사진과 이야기로 새로 제작해요.
                </p>
              </div>

              <div>
                <BeforeAfter
                  beforeSrc="/assets/before-sample.jpg"
                  afterSrc="/assets/after-character.jpg"
                />
                <p className="mt-2.5 text-center text-[13px] font-medium text-ink-muted">
                  샘플 예시 이미지(가상 인물) · 실제 사진이 이렇게 동화 주인공으로 바뀌어요.
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] font-medium leading-relaxed text-ink-soft sm:text-[14.5px]">
                  <li>· 정지화면 0 · 모든 컷이 움직여요</li>
                  <li>· 장면마다 표정과 옷차림이 바뀌어요</li>
                  <li>· 매번 새로운 오프닝</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= STORIES ================= */}
        <section
          id="stories"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-white py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">이야기</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                어떤 이야기의 주인공이 될까요?
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px]">
                세 가지 장르, 열세 편의 이야기. 마음에 드는 이야기를 고르면 아이 사진으로 바로
                미리보기를 보여 드려요.
              </p>
            </div>

            <div className="mt-6 sm:mt-8">
              <StoryCatalog />
            </div>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section id="process" className="scroll-mt-20 bg-white py-12 sm:py-20">
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">만드는 방법</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                어떻게 만들어지나요?
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px]">
                결제 전에 먼저 보고 결정하세요. 준비는 사진 최대 2장이면 충분해요.
              </p>
            </div>

            <ol className="mt-8 grid gap-6 sm:grid-cols-3 sm:gap-6">
              {PROCESS_STEPS.map((step) => (
                <li key={step.number}>
                  <span className="font-serif text-[26px] font-bold leading-none text-ink/25">
                    {step.number}
                  </span>
                  <h3 className="mt-2.5 text-[18px] font-bold tracking-[-0.02em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-ink/[0.08] bg-ivory px-4 py-4 sm:grid-cols-2 sm:gap-8 sm:px-8 sm:py-6">
              <div>
                <h3 className="text-[17px] font-bold tracking-[-0.02em] text-ink sm:text-[18px]">
                  마음에 들 때까지 함께 고쳐요
                </h3>
                <ul className="mt-2 space-y-1 text-[13.5px] leading-relaxed text-ink-soft sm:mt-3 sm:space-y-1.5 sm:text-[14.5px]">
                  <li>· 0원 캐릭터 포스터 OK 후에만 영상 제작</li>
                  <li>· 주인공 얼굴·표정 10회 수정 보장 · 안 닮으면 재제작</li>
                  <li>· 대사·자막 무제한 수정</li>
                  <li>· 포스터 확인 전·제작 시작 전 100% 취소·환불</li>
                </ul>
              </div>
              <div className="border-t border-ink/[0.08] pt-4 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <h3 className="text-[17px] font-bold tracking-[-0.02em] text-ink sm:text-[18px]">
                  아이 사진은 이렇게 다뤄요
                </h3>
                <ul className="mt-2 space-y-1 text-[13.5px] leading-relaxed text-ink-soft sm:mt-3 sm:space-y-1.5 sm:text-[14.5px]">
                  <li>· 얼굴 특징을 분석하고 제작하는 데에만 사용해요</li>
                  <li>· 제작이 끝나면 원본 사진을 자동으로 삭제해요</li>
                  <li>· AI 학습에는 사용하지 않아요</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section
          id="pricing"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-ivory py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[13px] font-semibold text-coral-dark">가격·구성</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                영상으로 시작하고, 원하면 더해요
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px]">
                모든 유료 상품의 영상 품질 기준은 같아요. 러닝타임과 굿즈 구성으로만 고르세요.
              </p>
            </div>

            <div className="mt-7 sm:mt-10">
              <Pricing />
            </div>
          </div>
        </section>

        {/* ================= GOODS ================= */}
        <section
          id="goods"
          className="scroll-mt-20 bg-white py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">동화 굿즈</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                영상 속 주인공을,
                <br className="hidden sm:block" />
                매일 손 닿는 곳으로
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px]">
                동화 영화를 주문할 때 원하는 굿즈만 골라 더할 수 있어요. 하드커버 동화책
                24,900원을 포함한 다섯 가지예요.
              </p>
            </div>

            <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
              {GOODS.map((goods) => (
                <article key={goods.id} className="group flex w-[158px] shrink-0 snap-start flex-col sm:w-auto">
                  <div className="overflow-hidden rounded-2xl bg-stone ring-1 ring-ink/[0.05]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={goods.image}
                      alt={goods.alt}
                      width={1152}
                      height={864}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="mt-2.5 text-[15.5px] font-bold leading-snug tracking-[-0.02em] text-ink sm:text-[16px]">
                    {goods.name}
                  </h3>
                  <p className="mt-1 hidden flex-1 text-[13.5px] leading-relaxed text-ink-soft sm:block">
                    {goods.summary ?? goods.description}
                  </p>
                  <p className="mt-1.5 text-[15px] font-semibold text-ink">
                    {formatWon(goods.price)}
                    {goods.priceNote.includes("~") ? "부터" : ""}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/order"
                className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 transition hover:text-coral-dark"
              >
                주문서에서 굿즈 고르기
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ================= OPTIONS ================= */}
        <section
          id="options"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-ivory py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">더 고르는 것</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                화풍과 언어, 재생 모드까지 취향대로
              </h2>
            </div>

            <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {ART_STYLES.map((style) => (
                <figure key={style.id} className="w-[158px] shrink-0 snap-start sm:w-auto">
                  <div className="overflow-hidden rounded-2xl bg-stone ring-1 ring-ink/[0.05]">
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
                        className="flex aspect-[16/10] items-center justify-center bg-stone text-2xl"
                      >
                        ✨
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2">
                    <p className="text-[15px] font-bold tracking-[-0.02em] text-ink sm:text-[16px]">
                      {style.label}
                    </p>
                    <p className="mt-0.5 hidden text-[13px] leading-relaxed text-ink-soft sm:block sm:text-[13.5px]">
                      {style.desc}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>

            <dl className="mt-8 divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
              <div className="grid gap-1 py-3.5 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold text-ink">영화 언어</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink-soft">
                  한국어 동화 · 영어 동화 · 한·영 더블
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold text-ink">재생 모드</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink-soft">
                  ☀️ 낮 놀이 모드 · 🌙 밤 자장가 모드
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold text-ink">함께 담기</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink-soft">
                  조연 최대 3명(실제 얼굴 사진 가능) · 아이 실제 목소리(선택) · 사진 없이 먼저
                  선물하는 제작권 · 어린이집·유치원 20편 이상 단체 제작
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section
          id="faq"
          className="scroll-mt-20 bg-white py-12 sm:py-20"
        >
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <p className="text-[13px] font-semibold text-coral-dark">자주 묻는 질문</p>
              <h2 className="mt-1.5 font-serif text-[27px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
                궁금한 점이 있나요?
              </h2>

              <div className="mt-6 border-t border-ink/10 sm:mt-8">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="faq-item group border-b border-ink/10">
                    <summary className="flex min-h-[48px] items-start justify-between gap-4 py-3.5">
                      <span className="text-[15.5px] font-semibold leading-relaxed text-ink sm:text-[16px]">
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className="faq-plus mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-ink-muted transition-transform"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </summary>
                    <p className="pb-5 pr-8 text-[14.5px] leading-relaxed text-ink-soft sm:text-[15px]">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>

              <p className="mt-7 text-center text-[14px] leading-relaxed text-ink-soft">
                더 궁금한 점은{" "}
                <Link
                  href="/policy"
                  className="inline-flex min-h-[44px] items-center font-semibold text-coral-dark underline decoration-coral/30 decoration-2 underline-offset-4 hover:text-coral-dark/80"
                >
                  이용안내 · 취소·환불 · 문의
                </Link>
                에서 확인하실 수 있어요. 평일 10~18시 운영하며, 주문·체험 접수 후 안내되는
                카카오톡/문자로 답변드려요.
              </p>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="bg-ivory pb-12 pt-10 sm:pb-16 sm:pt-14">
          <div className="container-page">
            <div className="rounded-[28px] bg-ink px-6 py-12 text-center text-ivory sm:px-12 sm:py-14">
              <h2 className="font-serif text-[26px] font-bold leading-[1.25] tracking-[-0.03em] text-white sm:text-[38px]">
                오늘 밤, 우리 아이가 주인공인 이야기
              </h2>
              <p className="mx-auto mt-3.5 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-[16.5px]">
                사진 최대 2장이면 시작할 수 있어요. 0원으로 우리 아이 캐릭터 포스터를 먼저
                확인해 보세요.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/preview"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ivory px-7 py-4 text-[15.5px] font-semibold text-ink transition hover:bg-white"
                >
                  무료로 미리보기
                </Link>
                <Link
                  href="/order"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-white/30 px-7 py-4 text-[15.5px] font-semibold text-white transition hover:bg-white/10"
                >
                  주문하기
                </Link>
              </div>
              <p className="mt-4 text-[13px] text-white/70">
                캐릭터 포스터 OK 후 영상 제작 · 원본 사진은 제작 완료 후 자동 삭제 · AI 학습 미사용
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileFloatingCta />
    </>
  );
}
