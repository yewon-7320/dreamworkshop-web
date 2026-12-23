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
      "얼굴이 또렷한 사진 1~4장을 올려 주세요. 정면과 웃는 얼굴을 2~3장 올리면 더 닮아요.",
  },
  {
    number: "02",
    title: "무료 미리보기",
    description:
      "아이 이름과 좋아하는 것을 알려주면 받침에 맞춘 스토리와 캐릭터 포스터 1장을 0원으로 먼저 보여 드려요.",
  },
  {
    number: "03",
    title: "동화 영화로 받기",
    description:
      "마음에 들면 미니 동화 9,900원·풀 장편 19,900원으로 주문해요. 캐릭터 시트 1~2일, 영상 2~5일이면 완성돼요.",
  },
];

const FAQ_ITEMS = [
  {
    q: "어떤 장르의 이야기가 있나요?",
    a: "감성 동화, 히어로·판타지, 교육·훈육 세 가지예요. 감성 동화는 아이 꿈과 애착인형 이야기, 히어로·판타지는 로봇 변신·슈퍼맨·공룡 레인저부터 별빛 공주·마법나라·꽃요정까지, 교육·훈육은 화해·양치·수면독립·양보 같은 생활 습관 이야기예요.",
  },
  {
    q: "무료 캐릭터 체험은 어떻게 받나요?",
    a: "아이 사진 1~4장, 이름, 장르, 화풍, 좋아하는 것을 남기면 워터마크가 있는 캐릭터 포스터 1장과 스토리 미리보기를 보내 드려요. 0원이고 연락처당 1회 신청할 수 있어요.",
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
    q: "아이 사진은 어떻게 보관되나요?",
    a: "원본 사진은 얼굴 특징을 분석하는 데에만 사용하고, 제작 완료 후 자동으로 삭제해요. AI 학습에는 사용하지 않아요.",
  },
  {
    q: "장면마다 아이 얼굴이 달라 보이지 않을까요?",
    a: "사진에서 얼굴 특징만 추출해 하나의 화풍으로 새로 그리고, 옷과 배경이 바뀌어도 같은 아이로 알아볼 수 있게 일관되게 유지해요. 사진 2~3장을 함께 올리면 더 닮아요.",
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
    a: "무료 캐릭터 체험으로 먼저 확인하시고, 주인공 얼굴·표정은 10회까지, 대사·자막은 횟수 제한 없이 수정해 드려요.",
  },
  {
    q: "결제와 배송은 어떻게 되나요?",
    a: "주문 접수 후 담당자가 카카오톡으로 입금 금액과 계좌를 안내드려요. 무통장 입금으로 진행하고, 영상은 가족 공유 링크로 먼저 전달한 뒤 굿즈는 선물 상자에 담아 보내드려요.",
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
          <div className="container-page grid items-center gap-10 pb-14 pt-10 sm:pb-20 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-24 lg:pt-20">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.01em] text-coral-dark sm:text-[14px]">
                우리 아이가 주인공인 맞춤형 동화 영화
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-bold leading-[1.18] tracking-[-0.03em] text-ink sm:mt-4 sm:text-[52px] lg:text-[58px]">
                동화 속 주인공이
                <br />
                <span className="text-coral-dark">우리 아이 얼굴로</span>
              </h1>
              <p className="mt-5 max-w-[33rem] text-[16px] leading-relaxed text-ink-soft sm:text-[18px]">
                사진 한 장과 아이 이름이면 충분해요. 아이의 꿈과 좋아하는 것을 담아 1분 30초
                미니 동화부터 3분 30초 극장판 영화까지 만들어 드려요. 먼저 무료로 캐릭터를
                확인하고, 마음에 들 때 주문하세요.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  href="/preview"
                  data-testid="hero-cta-preview"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-[15.5px] font-semibold text-ivory transition hover:bg-ink-soft"
                >
                  무료로 미리보기
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#stories"
                  className="text-[15px] font-semibold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 transition hover:text-coral-dark"
                >
                  이야기 둘러보기
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-medium text-ink-muted">
                <li>사진 1~4장</li>
                <li aria-hidden="true" className="text-ink-muted/40">
                  ·
                </li>
                <li>미리보기 0원</li>
                <li aria-hidden="true" className="text-ink-muted/40">
                  ·
                </li>
                <li>사진은 제작 후 자동 삭제</li>
              </ul>
            </div>

            <HeroShowcase />
          </div>
        </section>

        {/* ================= STORIES ================= */}
        <section
          id="stories"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-white py-16 sm:py-24"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">이야기</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                어떤 이야기의 주인공이 될까요?
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
                세 가지 장르, 열세 편의 이야기. 마음에 드는 이야기를 고르면 아이 사진으로 바로
                미리보기를 보여 드려요.
              </p>
            </div>

            <div className="mt-8">
              <StoryCatalog />
            </div>
          </div>
        </section>

        {/* ================= SAMPLE FILM ================= */}
        <section id="sample" className="scroll-mt-20 bg-ivory py-16 sm:py-24">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[13px] font-semibold text-coral-dark">샘플 영화</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                실제 영상은 이렇게 흐릅니다
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
                성우 내레이션과 자막, 배경음악이 들어간 14초 샘플이에요. 낮 놀이 모드와 자장가
                모드로 분위기를 바꿔 볼 수 있어요.
              </p>
            </div>

            <div className="mx-auto mt-9 max-w-4xl">
              <VideoPlayer
                src="/assets/sample-tale.mp4"
                poster="/assets/hero-poster.jpg"
                subtitles={SAMPLE_SUBTITLES}
              />
              <p className="mt-4 text-center text-[13px] leading-relaxed text-ink-muted">
                샘플 속 주인공은 가상의 아이 &lsquo;서아&rsquo;와 단짝 공룡 &lsquo;별이&rsquo;예요.
                실제 주문에서는 우리 아이 사진과 이야기로 새로 제작해요.
              </p>
            </div>

            <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13.5px] font-medium text-ink-soft">
              <li>정지화면 0 · 모든 컷이 움직여요</li>
              <li aria-hidden="true" className="hidden text-ink-muted/40 sm:block">
                ·
              </li>
              <li>장면마다 표정과 옷차림이 바뀌어요</li>
              <li aria-hidden="true" className="hidden text-ink-muted/40 sm:block">
                ·
              </li>
              <li>매번 새로운 오프닝</li>
            </ul>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section
          id="process"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-white py-16 sm:py-24"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">만드는 방법</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                어떻게 만들어지나요?
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
                결제 전에 먼저 보고 결정하세요. 준비는 사진 몇 장이면 충분해요.
              </p>
            </div>

            <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
              {PROCESS_STEPS.map((step) => (
                <li key={step.number}>
                  <span className="font-serif text-[28px] font-bold leading-none text-ink/25">
                    {step.number}
                  </span>
                  <h3 className="mt-3 text-[18px] font-bold tracking-[-0.02em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div>
                <BeforeAfter
                  beforeSrc="/assets/before-sample.jpg"
                  afterSrc="/assets/after-character.jpg"
                />
                <p className="mt-3 text-center text-[13px] font-medium text-ink-muted">
                  샘플 예시 이미지(가상 인물)로 제작한 비교 컷이에요.
                </p>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
                    마음에 들 때까지 함께 고쳐요
                  </h3>
                  <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-soft">
                    <li>무료 캐릭터 체험 0원 · 연락처당 1회</li>
                    <li>주인공 얼굴·표정 10회 수정 보장</li>
                    <li>대사·자막 무제한 수정</li>
                  </ul>
                </div>
                <div className="border-t border-ink/[0.08] pt-7">
                  <h3 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
                    아이 사진은 이렇게 다뤄요
                  </h3>
                  <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-soft">
                    <li>얼굴 특징을 분석하고 제작하는 데에만 사용해요</li>
                    <li>제작이 끝나면 원본 사진을 자동으로 삭제해요</li>
                    <li>AI 학습에는 사용하지 않아요</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section id="pricing" className="scroll-mt-20 bg-ivory py-16 sm:py-24">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[13px] font-semibold text-coral-dark">가격·구성</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                영상으로 시작하고, 원하면 더해요
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
                모든 유료 상품의 영상 품질 기준은 같아요. 러닝타임과 굿즈 구성으로만 고르세요.
              </p>
            </div>

            <div className="mt-10">
              <Pricing />
            </div>
          </div>
        </section>

        {/* ================= GOODS ================= */}
        <section
          id="goods"
          className="scroll-mt-20 border-y border-ink/[0.06] bg-white py-16 sm:py-24"
        >
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">동화 굿즈</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                영상 속 주인공을,
                <br className="hidden sm:block" />
                매일 손 닿는 곳으로
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
                동화 영화를 주문할 때 원하는 굿즈만 골라 더할 수 있어요. 하드커버 동화책
                24,900원을 포함한 다섯 가지예요.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {GOODS.map((goods) => (
                <article key={goods.id} className="group flex flex-col">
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
                  <h3 className="mt-3 text-[16px] font-bold leading-snug tracking-[-0.02em] text-ink">
                    {goods.name}
                  </h3>
                  <p className="mt-1 flex-1 text-[13.5px] leading-relaxed text-ink-soft">
                    {goods.summary ?? goods.description}
                  </p>
                  <p className="mt-2 text-[15px] font-semibold text-ink">
                    {formatWon(goods.price)}
                    {goods.priceNote.includes("~") ? "부터" : ""}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/order"
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 transition hover:text-coral-dark"
              >
                주문서에서 굿즈 고르기
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ================= OPTIONS ================= */}
        <section id="options" className="scroll-mt-20 bg-ivory py-16 sm:py-24">
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-coral-dark">더 고르는 것</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                화풍과 언어, 재생 모드까지 취향대로
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {ART_STYLES.map((style) => (
                <figure key={style.id}>
                  <div className="overflow-hidden rounded-2xl bg-stone ring-1 ring-ink/[0.05]">
                    {style.sampleImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={style.sampleImage}
                        alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex aspect-[4/3] items-center justify-center bg-stone text-2xl"
                      >
                        ✨
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5">
                    <p className="text-[16px] font-bold tracking-[-0.02em] text-ink">
                      {style.label}
                    </p>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-soft">
                      {style.desc}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>

            <dl className="mt-12 divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
              <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold text-ink">영화 언어</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink-soft">
                  한국어 동화 · 영어 동화 · 한·영 더블
                </dd>
              </div>
              <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold text-ink">재생 모드</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink-soft">
                  ☀️ 낮 놀이 모드 · 🌙 밤 자장가 모드
                </dd>
              </div>
              <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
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
          className="scroll-mt-20 border-y border-ink/[0.06] bg-white py-16 sm:py-24"
        >
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <p className="text-[13px] font-semibold text-coral-dark">자주 묻는 질문</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[42px]">
                궁금한 점이 있나요?
              </h2>

              <div className="mt-8 border-t border-ink/10">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="faq-item group border-b border-ink/10">
                    <summary className="flex items-start justify-between gap-4 py-5">
                      <span className="text-[16px] font-semibold leading-relaxed text-ink">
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
                    <p className="pb-5 pr-10 text-[15px] leading-relaxed text-ink-soft">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>

              <p className="mt-8 text-center text-[14px] text-ink-soft">
                더 궁금한 점은{" "}
                <Link
                  href="/order"
                  className="font-semibold text-coral-dark underline decoration-coral/30 decoration-2 underline-offset-4 hover:text-coral"
                >
                  주문·문의
                </Link>
                로 남겨 주세요. 담당자가 카카오톡으로 안내해 드려요.
              </p>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="bg-ivory py-16 sm:py-20">
          <div className="container-page">
            <div className="rounded-[28px] bg-ink px-6 py-14 text-center text-ivory sm:px-12 sm:py-16">
              <h2 className="font-serif text-[28px] font-bold leading-[1.25] tracking-[-0.03em] text-white sm:text-[40px]">
                오늘 밤, 우리 아이가 주인공인 이야기
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/80 sm:text-[17px]">
                이름과 사진 1~4장이면 시작할 수 있어요. 무료로 우리 아이 캐릭터를 먼저
                확인해 보세요.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/preview"
                  className="inline-flex items-center justify-center rounded-full bg-ivory px-7 py-4 text-[15.5px] font-semibold text-ink transition hover:bg-white"
                >
                  무료로 미리보기
                </Link>
                <Link
                  href="/order"
                  className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-4 text-[15.5px] font-semibold text-white transition hover:bg-white/10"
                >
                  주문하기
                </Link>
              </div>
              <p className="mt-5 text-[13px] text-white/60">
                원본 사진은 제작 완료 후 자동 삭제 · AI 학습 미사용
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
