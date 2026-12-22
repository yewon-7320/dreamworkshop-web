import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-ink/[0.07] bg-ivory pb-10 pt-14">
      <div className="container-page">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-ink">
                <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
                  <path
                    d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                    fill="#F5C56B"
                  />
                  <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
                </svg>
              </span>
              <span className="font-serif text-lg font-bold text-ink">꿈결공방</span>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
              우리 아이가 진짜 주인공인 맞춤형 AI 동화 영화와 매일 손 닿는 동화 굿즈를 만드는 공방이에요.
              3대 장르(감성 동화 · 히어로·판타지 · 교육·훈육), 한/영 언어 선택, 사진 없이 선물하는 제작권까지.
              아이 사진은 제작 완료 후 자동 삭제되며 AI 학습에 사용되지 않아요.
            </p>
          </div>

          <div className="flex gap-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted">바로가기</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                <li><Link href="/preview" className="font-semibold text-coral-dark hover:text-coral">무료 캐릭터 체험 (0원)</Link></li>
                <li><a href="/#genres" className="hover:text-ink">3대 장르</a></li>
                <li><a href="/#all-in-one" className="hover:text-ink">꿈결공방 4가지 특별함</a></li>
                <li><a href="/#gift-voucher" className="hover:text-ink">선물 제작권</a></li>
                <li><a href="/#sample" className="hover:text-ink">샘플 영화</a></li>
                <li><a href="/#goods" className="hover:text-ink">동화 굿즈</a></li>
                <li><a href="/#pricing" className="hover:text-ink">패키지</a></li>
                <li><a href="/#faq" className="hover:text-ink">자주 묻는 질문</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted">주문</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                <li><Link href="/order" className="hover:text-ink">동화 영화 주문하기</Link></li>
                <li><Link href="/order?test=1" className="hover:text-ink">지인 테스트 체험 신청</Link></li>
                <li><Link href="/admin" className="hover:text-ink">주문 관리(관리자)</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-ink/[0.06] pt-6 text-[12px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 꿈결공방 · Dream Workshop. All rights reserved.</span>
          <span>주문·입금 안내는 접수 후 카카오톡으로 발송됩니다.</span>
        </div>
      </div>
    </footer>
  );
}
