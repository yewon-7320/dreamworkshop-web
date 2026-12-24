import Link from "next/link";

export default function Footer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <footer className="border-t border-ink/[0.07] bg-ivory py-4">
        <div className="container-page flex flex-col items-center justify-between gap-1.5 text-center text-[13px] text-ink-muted sm:flex-row sm:text-left">
          <span>© 2026 꿈결공방 · Dream Workshop</span>
          <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
            <Link href="/policy" className="inline-flex min-h-[44px] items-center font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
              이용안내 · 취소·환불 · 문의
            </Link>
            <span className="hidden sm:inline">·</span>
            <span>평일 10:00~18:00 운영 · 원본 사진은 제작 완료 후 자동 삭제</span>
          </span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-ink/[0.07] bg-ivory pb-8 pt-10">
      <div className="container-page">
        <div className="flex flex-col gap-7 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
                <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                    fill="#F5C56B"
                  />
                  <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
                </svg>
              </span>
              <span className="font-serif text-lg font-bold text-ink">꿈결공방</span>
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-ink-muted">
              우리 아이가 주인공인 맞춤형 동화 영화와 동화 굿즈를 만드는 공방이에요. 감성 동화 ·
              히어로·판타지 · 교육·훈육 세 가지 장르, 한국어·영어·한·영 더블, 사진 없이 먼저
              선물하는 제작권까지.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
              아이 사진은 제작 완료 후 자동으로 삭제되며 AI 학습에 사용하지 않아요.
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-16">
            <div>
              <p className="text-[13px] font-semibold text-ink-muted">둘러보기</p>
              <ul className="mt-1 grid grid-cols-2 gap-x-4 text-[13.5px] text-ink-soft sm:mt-2 sm:block">
                <li>
                  <a href="/#sample" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    샘플 영상
                  </a>
                </li>
                <li>
                  <a href="/#stories" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    이야기
                  </a>
                </li>
                <li>
                  <a href="/#process" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    만드는 방법
                  </a>
                </li>
                <li>
                  <a href="/#pricing" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    가격·구성
                  </a>
                </li>
                <li>
                  <a href="/#goods" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    굿즈
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    자주 묻는 질문
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-ink-muted">주문 · 안내</p>
              <ul className="mt-1 grid grid-cols-2 gap-x-4 text-[13.5px] text-ink-soft sm:mt-2 sm:block">
                <li>
                  <Link href="/preview" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 font-semibold text-ink transition hover:text-coral-dark">
                    무료로 미리보기
                  </Link>
                </li>
                <li>
                  <Link href="/order" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    동화 영화 주문하기
                  </Link>
                </li>
                <li>
                  <Link href="/policy" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    이용안내 · 취소·환불
                  </Link>
                </li>
                <li>
                  <Link href="/policy#contact" className="inline-flex min-h-[44px] min-w-[44px] items-center py-1.5 transition hover:text-ink">
                    문의 · 운영시간
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-1.5 border-t border-ink/[0.06] pt-5 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 꿈결공방 · Dream Workshop. All rights reserved.</span>
          <span>평일 10:00~18:00 운영 · 주문·입금 안내는 접수 후 카카오톡/문자로 발송됩니다.</span>
        </div>
      </div>
    </footer>
  );
}
