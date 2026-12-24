import Link from "next/link";
import { QUALITY_STANDARD_SUMMARY, formatWon } from "@/lib/catalog";

interface Tier {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  note?: string;
  features: string[];
  cta: string;
  href: string;
  emphasized?: boolean;
}

const TIERS: Tier[] = [
  {
    id: "free_preview",
    name: "무료 캐릭터 체험",
    tagline: "주문 전에 우리 아이 캐릭터부터",
    price: 0,
    features: [
      "워터마크 포함 캐릭터 포스터 1장",
      "받침에 맞춘 스토리 미리보기",
      "연락처당 1회",
    ],
    cta: "무료로 미리보기",
    href: "/preview",
  },
  {
    id: "mini_movie",
    name: "미니 동화 영화",
    tagline: "1분 30초 완결편",
    price: 9900,
    features: [
      "올모션 1분 30초 완결편",
      "캐릭터 시트 포함",
      "내레이션 · 자막 · 배경음악",
    ],
    cta: "주문하기",
    href: "/order?package=mini_movie",
  },
  {
    id: "full_movie",
    name: "풀 장편 영화",
    tagline: "3분 30초 극장판",
    price: 19900,
    note: "가장 많이 담는 기본 극장판",
    features: [
      "올모션 3분 30초 극장판",
      "고화질 캐릭터 시트",
      "대사 무제한 수정",
      "얼굴·표정 10회 수정 보장",
    ],
    cta: "주문하기",
    href: "/order?package=full_movie",
    emphasized: true,
  },
  {
    id: "gift_set",
    name: "잠자리 무드등 선물 세트",
    tagline: "풀 장편 + 무드등 + NFC 키링",
    price: 39000,
    originalPrice: 74900,
    features: [
      "풀 장편 영화 3분 30초",
      "아크릴 LED 무드등",
      "NFC 동화 영화 키링",
      "선물 상자 · 리본 포장",
    ],
    cta: "주문하기",
    href: "/order?package=gift_set",
  },
];

export default function Pricing() {
  return (
    <div>
      <p className="no-scrollbar -mt-1 mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted md:hidden">
        옆으로 넘겨 전체 구성을 비교해 보세요
        <span aria-hidden="true">→</span>
      </p>
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {TIERS.map((tier) => (
          <div
            key={tier.id}
            data-testid={`pricing-${tier.id}`}
            className={`flex w-[248px] shrink-0 snap-start flex-col rounded-2xl border bg-white p-4 sm:w-auto sm:p-5 md:col-span-1 ${
              tier.emphasized ? "border-ink/60" : "border-ink/[0.1]"
            }`}
          >
            <p className="text-[13.5px] font-medium text-ink-muted">
              {tier.note ?? tier.tagline}
            </p>
            <h3 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-ink">
              {tier.name}
            </h3>
            {tier.note && (
              <p className="mt-0.5 text-[13.5px] font-medium text-ink-muted">
                {tier.tagline}
              </p>
            )}

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-serif text-[32px] font-bold leading-none tracking-[-0.02em] text-ink">
                {formatWon(tier.price)}
              </span>
              {tier.originalPrice && (
                <span className="text-[13px] text-ink-muted line-through">
                  {formatWon(tier.originalPrice)}
                </span>
              )}
            </div>

            <ul className="mt-4 flex-1 space-y-1.5 text-[14.5px] leading-relaxed text-ink-soft">
              {tier.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-ink/40"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href={tier.href}
              data-testid={`pricing-cta-${tier.id}`}
              className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-5 py-3 text-[14.5px] font-semibold transition ${
                tier.emphasized
                  ? "bg-ink text-ivory hover:bg-ink-soft"
                  : "border border-ink/20 bg-white text-ink hover:border-ink/50"
              }`}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-1.5 text-center text-[13.5px] leading-relaxed text-ink-muted">
        <p>
          모든 유료 상품은{" "}
          <strong className="font-semibold text-ink-soft">
            {QUALITY_STANDARD_SUMMARY}
          </strong>{" "}
          품질 기준을 똑같이 지켜요.
        </p>
        <p>
          선물 세트 정가는 구성 합계 기준이에요 (풀 장편 19,900원 + 무드등 39,000원 + 키링
          16,000원).
        </p>
        <p>
          결제는 주문 접수 후 카카오톡/문자로 안내되는 무통장 입금으로 진행돼요. 포스터 확인 전·제작
          시작 전에는 100% 취소·환불돼요. 추가 굿즈는 주문서에서 자유롭게 더할 수 있어요.
        </p>
      </div>
    </div>
  );
}
