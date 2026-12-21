import Link from "next/link";
import BeforeAfter from "@/components/BeforeAfter";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Pricing from "@/components/Pricing";
import VideoPlayer, { type SubtitleCue } from "@/components/VideoPlayer";
import {
  ART_STYLES,
  COMPANION_TYPES,
  GOODS,
  GROUP_ORDER_NOTE,
  GUARANTEE_PILLS,
  PACKAGES,
  formatWon,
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
    text: "꿈결공방. 우리 아이가 진짜 주인공인, 5분 동화.",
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
      "동물, 공주·왕자 친구, 애착 사물 의인화 중 단짝을 정하고 5분 내내 곁을 지키게 해요. 장면마다 표정과 옷차림, 행동이 달라져요.",
  },
  {
    number: "03",
    title: "5분 영화, 그리고 매일 쓰는 굿즈까지",
    description:
      "완성된 영상은 NFC 동화 영화 키링, 아치형 LED 무드등, 등원 실용 세트, 8T 아크릴 블럭으로 이어져 매일 손 닿는 곳에서 다시 꺼내 보는 선물이 돼요.",
  },
];

const FAQ_ITEMS = [
  {
    q: "제작 기간은 얼마나 걸리나요?",
    a: "주문 확인 후 캐릭터 시트 1~2일, 영상 제작 3~5일, 굿즈 발주·배송 5~7일 정도 걸려요. 굿즈가 없는 동화 영화 단품은 약 3~4일이면 완성돼요.",
  },
  {
    q: "아이 사진은 어떻게 보관되나요?",
    a: "원본 사진은 얼굴 특징을 분석하는 데에만 사용하고, 제작 완료 후 자동으로 삭제해요. AI 학습에는 사용하지 않아요.",
  },
  {
    q: "장면마다 아이 얼굴이 달라 보이지 않을까요?",
    a: "사진에서 얼굴 특징만 추출해 하나의 화풍으로 새로 그려요. 옷과 배경이 바뀌어도 같은 아이로 알아볼 수 있게 얼굴 특징을 일관되게 유지해요.",
  },
  {
    q: "단짝 캐릭터는 어떻게 고르나요?",
    a: "좋아하는 동물, 공주·왕자 친구, 애착 사물 의인화 중에서 골라요. 이름을 직접 지어 주면 5분 내내 아이 곁에 함께해요. 가족·형제·반려동물·친구 같은 조연도 최대 3명까지 함께 등장해요.",
  },
  {
    q: "지인 테스트 체험은 어떻게 진행되나요?",
    a: "신청 시 담당자가 카카오톡으로 체험가와 무통장 입금 계좌를 안내드려요. 입금 확인 후 실제 영상 제작과 굿즈 발주를 진행하고, 완성되면 배송까지 끝까지 전달해요.",
  },
  {
    q: "중간에 수정할 수 있나요?",
    a: "설문 후 무료 미리보기(3장면)를 먼저 확인하시고, 마음에 드실 때 패키지를 확정해요. 주인공 얼굴·표정은 10회까지 수정 보장, 대사·자막은 횟수 제한 없이 수정해 드려요.",
  },
  {
    q: "결제 방법은 무엇인가요?",
    a: "지인 테스트 기간에는 무통장 입금으로 진행해요. 주문 접수 후 담당자가 카카오톡으로 입금 금액과 계좌를 안내드려요.",
  },
  {
    q: "배송은 어떻게 되나요?",
    a: "제작이 끝나면 순차 배송돼요. 영상은 가족 공유 링크로 먼저 전달해 드리고, 굿즈는 선물 상자에 담아 보내드려요.",
  },
];

export default function HomePage() {
  const lampSet = PACKAGES.find((p) => p.id === "lamp-set");
  const allInOne = PACKAGES.find((p) => p.id === "allinone");

  return (
    <>
      <Header />

      <main>
        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-amber-soft/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 bottom-0 h-[380px] w-[380px] rounded-full bg-coral/10 blur-3xl"
          />

          <div className="container-page relative grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pb-24 lg:pt-20">
            <div className="animate-fade-up">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">
                  <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                  5분 맞춤형 AI 동화 영화 · 꿈결공방
                </span>
                <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-amber-soft">
                  지인 테스트 체험 주문 오픈
                </span>
              </div>

              <h1 className="mt-6 font-serif text-[38px] font-bold leading-[1.22] tracking-tight text-ink sm:text-[52px] lg:text-[58px]">
                우리 아이가
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10 text-coral">진짜 주인공</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-full bg-amber-soft/50 sm:bottom-2 sm:h-4"
                  />
                </span>
                인
                <br />
                5분 동화 영화
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
                사진 한 장이면 충분해요. AI가 아이의 얼굴로 주인공 캐릭터를 만들고,
                장면마다 <strong className="font-semibold text-ink">표정과 옷차림, 행동이 바뀌는</strong> 5분 동화
                영상을 완성해요. 좋아하는 동물, 공주·왕자, 애착 사물을{" "}
                <strong className="font-semibold text-ink">단짝 캐릭터</strong>로 곁들이고,
                가족·형제·반려동물·친구 <strong className="font-semibold text-ink">조연은 최대 3명</strong>까지 함께해요.
                NFC 키링·무드등·등원 세트·아크릴 블럭으로 매일 꺼내 보게 돼요.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/order" className="btn-dark !px-7 !py-4 !text-[15px]">
                  내 아이 5분 동화 주문하기
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <a href="#sample" className="btn-ghost !px-7 !py-4 !text-[15px]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-coral" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                  </svg>
                  샘플 영화 보기
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-ink-muted">
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 사진 1장으로 시작
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 원본 사진 제작 후 자동 삭제
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 설문 후 무료 3장면 미리보기
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 얼굴·표정 10회 수정 보장
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-coral">✓</span> 대사·자막 무제한 수정
                </li>
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-2">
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
            </div>

            <div className="relative animate-fade-up">
              <div className="absolute -left-5 -top-5 hidden rounded-2xl bg-white px-4 py-3 shadow-card ring-1 ring-black/5 sm:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Sample Film</p>
                <p className="mt-0.5 font-serif text-lg font-bold text-ink">서아의 별빛 공룡 모험</p>
                <p className="text-[11px] text-ink-muted">성우 내레이션 · 자막 · BGM 포함</p>
              </div>

              <div className="overflow-hidden rounded-[2rem] bg-white p-2 shadow-card ring-1 ring-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/hero-poster.jpg"
                  alt="별무늬 잠옷을 입은 아이가 초록 공룡 인형을 안고 별이 보이는 창가에 앉아 있는 수채화 일러스트"
                  width={1344}
                  height={756}
                  className="aspect-[16/10] w-full rounded-[1.6rem] object-cover"
                />
              </div>

              <div className="absolute -bottom-6 right-4 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-ivory shadow-lift sm:right-8">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-coral">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                  </svg>
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] text-white/60">실제 샘플 영상</p>
                  <p className="text-sm font-bold">14초 트레일러 재생</p>
                </div>
              </div>
            </div>
          </div>

          {/* trust strip */}
          <div className="border-y border-ink/[0.07] bg-white/60">
            <div className="container-page grid grid-cols-2 gap-x-6 gap-y-5 py-7 md:grid-cols-4">
              {[
                { k: "5:00", v: "맞춤형 동화 영화", d: "아이 얼굴 그대로 주인공" },
                { k: "1장", v: "사진만 있으면 시작", d: "드래그해서 올리면 끝" },
                { k: "3가지", v: "단짝 캐릭터 유형", d: "동물 · 공주·왕자 · 사물 의인화" },
                { k: "4종", v: "고부가가치 굿즈", d: "NFC 키링 · LED 무드등 · 등원 세트 · 아크릴" },
              ].map((item) => (
                <div key={item.v} className="flex flex-col">
                  <span className="font-serif text-2xl font-bold text-ink">{item.k}</span>
                  <span className="mt-1 text-[13px] font-semibold text-ink-soft">{item.v}</span>
                  <span className="text-[12px] text-ink-muted">{item.d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SAMPLE FILM ================= */}
        <section id="sample" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container-page">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <span className="eyebrow justify-center">Sample Film</span>
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                먼저, 샘플 영화를 직접 재생해 보세요
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                실제 성우 내레이션과 배경음악이 들어간 14초 샘플이에요.{" "}
                <strong className="font-semibold text-ink">CC 버튼</strong>으로 자막을 켜고 끌 수 있고,
                진행 바를 눌러 원하는 장면부터 볼 수 있어요. 플레이어 오른쪽 위에서{" "}
                <strong className="font-semibold text-ink">☀️ 낮 놀이 모드</strong>와{" "}
                <strong className="font-semibold text-ink">🌙 자장가 모드</strong>를 바로 바꿔 볼 수 있어요.
              </p>
            </div>

            <div className="mx-auto max-w-4xl">
              <VideoPlayer
                src="/assets/sample-tale.mp4"
                poster="/assets/hero-poster.jpg"
                subtitles={SAMPLE_SUBTITLES}
              />

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="badge-soft">성우 내레이션 · 자막 · BGM</span>
                <span className="badge-soft">☀️ 낮 놀이 / 🌙 자장가 모드</span>
                <span className="badge-soft">5분 완성 영상의 14초 샘플</span>
                <span className="badge-soft">표정 · 옷차림 · 행동 변화</span>
                <span className="badge-soft">원본 사진은 제작 후 자동 삭제</span>
              </div>
              <p className="mt-4 text-center text-[12px] text-ink-muted">
                샘플 영상 속 주인공은 가상의 아이 &lsquo;서아&rsquo;와 단짝 공룡 &lsquo;별이&rsquo;예요.
                실제 주문에서는 우리 아이 사진과 설문 내용으로 새로 제작돼요.
              </p>
            </div>
          </div>
        </section>

        {/* ================= TRANSFORMATION (BEFORE / AFTER) ================= */}
        <section id="transformation" className="scroll-mt-24 bg-white/60 py-16 sm:py-24">
          <div className="container-page">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <div>
                <span className="eyebrow">Before &amp; After</span>
                <h2 className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  평범한 사진 한 장이,
                  <br />
                  그림책 속 주인공으로
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                  사진을 그대로 붙여 넣지 않아요. 얼굴 특징만 분석해 몸·옷차림·배경을 하나의 화풍으로
                  새로 그려요. 슬라이더를 움직여 원본 사진과 동화 주인공을 비교해 보세요.
                </p>

                <div className="mt-8 space-y-5">
                  {PROCESS_POINTS.map((point) => (
                    <div key={point.number} className="flex gap-4">
                      <span className="font-serif text-2xl font-bold text-coral/80">{point.number}</span>
                      <div>
                        <h3 className="text-[15px] font-bold text-ink">{point.title}</h3>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">{point.description}</p>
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
        <section id="scenes" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container-page">
            <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Character Consistency</span>
                <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                  하나의 아이, 네 가지 순간
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                  같은 아이, 네 벌의 옷과 네 가지 표정. 얼굴 특징은 일관되게 유지하고
                  몸·옷차림·배경은 장면마다 새로 그려요. 단짝 공룡 &lsquo;별이&rsquo;도 5분 내내 곁을 지켜요.
                </p>
              </div>
              <span className="badge-soft w-fit">수채화 화풍 · 샘플 장면</span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SCENES.map((scene) => (
                <article key={scene.id} className="group overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-card">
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
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-bold text-ink">{scene.title}</h3>
                    <dl className="mt-3 space-y-1.5 text-[12.5px]">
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

            {/* companion + style band */}
            <div className="mt-10 grid gap-5 rounded-3xl bg-ink p-6 text-ivory sm:p-8 lg:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-soft">Companion</p>
                <h3 className="mt-2 font-serif text-2xl font-bold">5분 내내 곁에 있는 단짝 캐릭터</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {COMPANION_TYPES.map((type) => (
                    <li key={type.id} className="rounded-2xl bg-white/[0.06] p-3.5">
                      <p className="text-[13px] font-bold text-white">{type.label}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-white/60">{type.desc}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[12.5px] leading-relaxed text-white/70">
                  👨‍👩‍👧 가족·형제·반려동물·친구 같은 <strong className="font-bold text-white">조연</strong>도 최대 3명까지 함께 등장할 수 있어요.
                </p>
              </div>
              <div className="border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-soft">Art Style</p>
                <h3 className="mt-2 font-serif text-2xl font-bold">마음에 끌리는 화풍으로 한 번 더</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {ART_STYLES.map((style) => (
                    <li key={style.id} className="rounded-2xl bg-white/[0.06] p-3.5">
                      <p className="text-[13px] font-bold text-white">{style.label}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-white/60">{style.desc}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= GOODS ================= */}
        <section id="goods" className="scroll-mt-24 bg-white/60 py-16 sm:py-24">
          <div className="container-page">
            <div className="mb-10 max-w-2xl">
              <span className="eyebrow">Story Goods</span>
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                영상 속 주인공을, 매일 손 닿는 곳으로
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                메인은 5분 AI 동화 영상이에요. 우리 아이 얼굴과 이름을 그대로 담은 굿즈 4종은
                원할 때만 더하는 <strong className="font-semibold text-ink">선택 옵션</strong>이에요.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {GOODS.map((goods) => (
                <article key={goods.id} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-card">
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={goods.image}
                      alt={goods.alt}
                      width={1152}
                      height={864}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-ink shadow-soft backdrop-blur">
                      {goods.priceNote}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-xl font-bold text-ink">{goods.name}</h3>
                      <span className="shrink-0 rounded-full bg-stone px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                        선택 옵션
                      </span>
                    </div>
                    <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-soft">{goods.description}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {goods.tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-ink/10 px-2.5 py-1 text-[11.5px] font-medium text-ink-muted">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-ink/[0.06] pt-4">
                      <span className="font-serif text-lg font-bold text-ink">{goods.priceNote}</span>
                      <Link href="/order" className="inline-flex items-center gap-1 text-[13px] font-semibold text-coral-dark hover:text-coral">
                        주문하며 함께 고르기
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section id="pricing" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container-page">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <span className="eyebrow justify-center">Package</span>
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                영상으로 시작하고, 원하면 더해요
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                설문 후 5분 영상 미리보기(3장면)는 무료예요. 마음에 들면 그때 패키지를 골라 주세요.
                {lampSet && allInOne && (
                  <>
                    {" "}
                    추천 구성은 <strong className="font-semibold text-ink">{formatWon(lampSet.price)}</strong>과{" "}
                    <strong className="font-semibold text-ink">{formatWon(allInOne.price)}</strong>이에요.
                  </>
                )}
              </p>
            </div>

            <Pricing />
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className="scroll-mt-24 bg-white/60 py-16 sm:py-24">
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <span className="eyebrow">FAQ</span>
                <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                  자주 묻는 질문
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                  더 궁금한 점이 있으면 주문서를 남겨 주세요. 담당자가 카카오톡으로 친절하게 안내해 드려요.
                </p>
                <Link href="/order" className="btn-dark mt-6">
                  주문·문의 남기기
                </Link>
              </div>

              <div className="divide-y divide-ink/[0.08] rounded-3xl bg-white px-5 shadow-soft ring-1 ring-black/5 sm:px-7">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="faq-item group py-5">
                    <summary className="flex items-start justify-between gap-4">
                      <span className="text-[15px] font-semibold leading-relaxed text-ink sm:text-base">
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className="faq-plus mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone text-ink transition-transform"
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </summary>
                    <p className="mt-3 pr-8 text-[14px] leading-relaxed text-ink-soft">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="py-16 sm:py-20">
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
                <h2 className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-[42px]">
                  우리 아이의 첫 번째 주인공이 될 시간
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-white/75">
                  이름과 사진 한 장이면 시작할 수 있어요. 3분이면 설문이 끝나고,
                  무료 3장면 미리보기로 먼저 확인해요.
                </p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/order" className="inline-flex items-center justify-center rounded-full bg-ivory px-7 py-4 text-[15px] font-bold text-ink transition hover:bg-white">
                    내 아이 5분 동화 주문하기
                  </Link>
                  <Link href="/order?test=1" className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-4 text-[15px] font-semibold text-ivory transition hover:bg-white/10">
                    지인 테스트 체험 신청
                  </Link>
                </div>

                <p className="mt-5 text-[12px] text-white/50">
                  원본 사진은 제작 완료 후 자동 삭제 · AI 학습 미사용
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
