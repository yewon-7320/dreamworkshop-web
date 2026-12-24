import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "이용안내 · 취소·환불 · 문의",
  description:
    "꿈결공방 이용안내, 취소·환불 규정, 아이 사진 처리 방침, 운영시간과 문의 방법을 안내드려요.",
};

const ORDER_STEPS = [
  {
    title: "0원 캐릭터 포스터 먼저 확인",
    body: "사진 최대 2장과 아이 이름을 남기면 워터마크가 있는 캐릭터 포스터 1장과 스토리 미리보기를 보내 드려요. 평일 10~18시 접수 건은 보통 20~30분 이내, 야간·주말 접수 건은 다음 날 오전에 순차 발송해요.",
  },
  {
    title: "주문서 작성 · 주문번호 확인",
    body: "마음에 드는 이야기와 구성(미니 동화 9,900원 · 풀 장편 19,900원 · 잠자리 무드등 선물 세트 39,000원)을 고르면 주문번호와 결제 예정 금액이 바로 표시돼요.",
  },
  {
    title: "무통장 입금 안내 · 입금 확인",
    body: "담당자가 카카오톡/문자로 입금 계좌와 금액을 안내드려요. 입금자명은 주문번호 뒤 4자리로 적어 주세요. 입금이 확인되면 제작을 시작해요.",
  },
  {
    title: "캐릭터 포스터(캐릭터 시트) 승인",
    body: "영상 제작 전에 캐릭터 포스터를 먼저 보내 드려요. OK 하신 뒤에만 영상을 제작하며, 얼굴·표정은 10회까지 수정해 드려요. 그래도 닮지 않으면 재제작해 드려요.",
  },
  {
    title: "영상 전달 · 굿즈 배송",
    body: "완성된 영상은 가족 공유 링크로 먼저 전달해요. 굿즈를 함께 주문하시면 제작 후 선물 상자에 담아 보내 드려요.",
  },
];

const REFUND_ROWS = [
  {
    stage: "캐릭터 포스터 확인 전 · 제작 시작 전",
    policy: "100% 취소·환불",
  },
  {
    stage: "제작 착수 후 (캐릭터 시트·영상 일부 제작)",
    policy:
      "이미 완료된 작업(캐릭터 시트·영상 컷) 기준으로 비용을 공제한 나머지를 환불해 드려요. 최종 영상이 전달된 뒤에는 디지털 상품 특성상 환불이 어려워요.",
  },
  {
    stage: "선물 제작권",
    policy: "사용 전에는 100% 취소·환불돼요.",
  },
  {
    stage: "굿즈 인쇄·배송 하자",
    policy:
      "수령 후 7일 이내로 연락해 주시면 무상으로 재제작하거나 교환해 드려요.",
  },
];

export default function PolicyPage() {
  return (
    <>
      <Header />
      <main className="bg-ivory">
        <section className="border-b border-ink/[0.06] bg-white">
          <div className="container-page py-10 sm:py-14">
            <p className="eyebrow">Guide · Refund · Contact</p>
            <h1 className="mt-2 font-serif text-[30px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[40px]">
              이용안내 · 취소·환불 · 문의
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft sm:text-[16.5px]">
              주문 전에 궁금한 점을 한곳에 모았어요. 포스터 단계에서 OK 하신 뒤에만 영상을
              제작하고, 제작 시작 전에는 언제든 100% 취소·환불돼요.
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="container-page mx-auto max-w-3xl space-y-10">
            {/* 이용안내 */}
            <div id="guide" className="scroll-mt-24">
              <h2 className="font-serif text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">
                1. 이용안내
              </h2>
              <ol className="mt-4 space-y-3">
                {ORDER_STEPS.map((step, index) => (
                  <li
                    key={step.title}
                    className="rounded-2xl border border-ink/[0.08] bg-white px-4 py-4 sm:px-5"
                  >
                    <p className="text-[15.5px] font-bold text-ink">
                      <span className="mr-2 font-serif text-coral-dark">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {step.title}
                    </p>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-4 rounded-2xl bg-stone/70 px-4 py-4 text-[14px] leading-relaxed text-ink-soft sm:px-5">
                <p className="font-bold text-ink">제작 기간</p>
                <ul className="mt-1.5 space-y-1">
                  <li>· 캐릭터 시트(포스터) 1~2일</li>
                  <li>· 미니 동화 영화(1분 30초) 2~3일</li>
                  <li>· 풀 장편 영화(3분 30초) 3~5일</li>
                  <li>· 굿즈 발주·배송 5~7일</li>
                </ul>
                <p className="mt-2 text-[13.5px] text-ink-muted">
                  주말·공휴일을 제외한 평일 기준이며, 작업량에 따라 하루 이틀 달라질 수 있어요.
                </p>
              </div>
            </div>

            {/* 취소·환불 */}
            <div id="refund" className="scroll-mt-24">
              <h2 className="font-serif text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">
                2. 취소·환불 규정
              </h2>
              <div className="mt-4 overflow-hidden rounded-2xl border border-ink/[0.08] bg-white">
                {REFUND_ROWS.map((row, index) => (
                  <div
                    key={row.stage}
                    className={`grid gap-1 px-4 py-4 sm:grid-cols-[220px_1fr] sm:gap-5 sm:px-5 ${
                      index > 0 ? "border-t border-ink/[0.07]" : ""
                    }`}
                  >
                    <p className="text-[14.5px] font-bold text-ink">{row.stage}</p>
                    <p className="text-[14.5px] leading-relaxed text-ink-soft">
                      {row.policy}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-3 space-y-1.5 text-[14px] leading-relaxed text-ink-muted">
                <li>
                  · 환불 요청은 주문 시 남겨 주신 연락처(카카오톡/문자)로 회신해 주시면 접수돼요.
                </li>
                <li>
                  · 포스터 확인 전·제작 시작 전에는 결제한 금액 전액을 환불해 드려요.
                </li>
                <li>
                  · &ldquo;안 닮았다&rdquo;고 느껴지시면 포스터 단계에서 얼굴·표정 10회까지
                  수정해 드리고, 그래도 다르면 재제작해 드려요.
                </li>
              </ul>
            </div>

            {/* 사진·개인정보 */}
            <div id="privacy" className="scroll-mt-24">
              <h2 className="font-serif text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">
                3. 아이 사진 · 개인정보 처리
              </h2>
              <ul className="mt-4 space-y-2 rounded-2xl border border-ink/[0.08] bg-white px-4 py-4 text-[14.5px] leading-relaxed text-ink-soft sm:px-5">
                <li>
                  · 수집 항목: 아이 이름·나이·사진, 조연 사진(선택), 아이 목소리 녹음(선택), 주문자
                  연락처·배송지(굿즈 주문 시).
                </li>
                <li>
                  · 이용 목적: 캐릭터 포스터·동화 영상 제작, 주문·입금·배송 안내에만 사용해요.
                </li>
                <li>
                  · 보관·파기: 원본 사진은 제작이 끝나면 자동으로 삭제돼요. 배송·문의 응대에 필요한
                  주문 정보는 관련 법령에 따른 기간 동안만 보관해요.
                </li>
                <li>· AI 학습에는 사용하지 않아요.</li>
                <li>
                  · 동의 철회: 제작 시작 전에는 언제든 요청하실 수 있고, 이 경우 수집한 정보를
                  삭제하고 환불해 드려요.
                </li>
              </ul>
            </div>

            {/* 문의 */}
            <div id="contact" className="scroll-mt-24">
              <h2 className="font-serif text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">
                4. 문의 · 운영시간
              </h2>
              <div className="mt-4 rounded-2xl border border-coral/25 bg-coral/[0.05] px-4 py-5 text-[14.5px] leading-relaxed text-ink-soft sm:px-6">
                <p className="text-[15px] font-bold text-ink">
                  꿈결공방 · Dream Workshop
                </p>
                <ul className="mt-2 space-y-1.5">
                  <li>· 운영시간: 평일 10:00~18:00 (주말·공휴일 휴무)</li>
                  <li>
                    · 문의 방법: 0원 체험 또는 주문을 접수하시면 안내되는 카카오톡/문자로
                    메시지를 남겨 주세요. 접수 순서대로 답변드려요.
                  </li>
                  <li>
                    · 답변 안내: 평일 10~18시 접수 건은 보통 20~30분 이내, 야간·주말 접수 건은
                    다음 날 오전에 순차 안내드려요.
                  </li>
                </ul>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link href="/preview" className="btn-coral !px-5 !py-3 !text-[14.5px]">
                    0원 캐릭터 체험 신청
                  </Link>
                  <Link href="/order" className="btn-ghost !px-5 !py-3 !text-[14.5px]">
                    주문서로 이동
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
