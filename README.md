# 꿈결공방 · dreamworkshop-web

> **0원 무료 캐릭터 체험 + 9,900원부터 고퀄리티 맞춤형 AI 동화 영화 + 고부가가치 동화 굿즈** 주문 웹서비스

지인 테스트용 링크 하나로 **실제 주문 접수 → 아이 사진·설문 저장 → 제작 상태 관리 → 입금·배송 안내**까지 한 바퀴 돌릴 수 있게 만든 상용 웹 애플리케이션입니다.

- **랜딩** `/` — 실제 샘플 영상 플레이어(자막·재생/일시정지·☀️ 낮 놀이 / 🌙 자장가 모드 토글), 원본 사진 ↔ 동화 주인공 Before/After 슬라이더, 장면별 캐릭터 일관성 쇼케이스, **무료 캐릭터 체험(0원) 섹션**, 실제 샘플 화풍 이미지(포근한 파스텔·실사 판타지), 실제 스튜디오 사진 굿즈 4종, 3종 유료 패키지 + 무료 체험 배너 + 지인 테스트 체험 토글, FAQ
- **무료 캐릭터 체험** `/preview` — 아이 사진 1장 + 이름 + 화풍(4종) + 꿈/좋아하는 소재 + 연락처로 **0원 캐릭터 포스터 1장 미리보기** 신청(연락처당 1회). `orders` 테이블에 `pkg.packageId = "free_preview"`, `pkg.packageName = "무료 캐릭터 체험 (0원)"`, `pkg.amount = 0`, `status = "주문접수"`로 저장되고, 완료 화면에서 9,900원 미니 동화·19,900원 풀 장편 영화 주문으로 이어집니다.
- **주문·설문** `/order` — 4단계 상용 주문 퍼널 (아이 정보·얼굴 사진 드래그 업로드 → 성격·취향·단짝 캐릭터·**조연 최대 3명(+ 조연별 실제 얼굴 사진 선택 업로드)**·꿈·부모 편지 → 패키지·추가 굿즈·지인 테스트 → 주문자 연락처·카카오ID·배송지 → 주문번호 발급 완료 화면)
- **수정 보장·모드·조연 (v2)** — 랜딩·패키지·주문서에 **"주인공 얼굴·표정 10회 수정 보장 · 대사/자막 무제한 수정"** 배지와 `🏫 어린이집·유치원 20편 이상 단체 제작 지원` 안내를 노출합니다. 샘플 플레이어는 **☀️ 낮 놀이 모드**(기본 1×, 밝고 경쾌)와 **🌙 자장가 모드**(0.88×·음량 65%, 자장가 톤 + 은은하게 어두워진 영화관 화면)를 전환할 수 있습니다. 조연은 엄마·아빠·동생/형·누나·반려동물·단짝 친구 빠른 선택 또는 직접 입력(관계·이름)으로 최대 3명까지 추가하며, 주문 요약·설문 `survey.supportCast`·관리자 화면에 함께 저장·표시됩니다.
- **경쟁사 장점 총집합 + 3대 장르 완전체 (v5)** — ✨ 감성 동화 · 🦸 히어로 액션 영화 · 🦖 재밌는 교육·훈육 3대 장르를 랜딩 `/`, 무료체험 `/preview`, 주문 `/order`, 관리자 `/admin`에서 지원합니다. 히어로 프리셋(`로봇 변신 합체`, `슈퍼맨 하늘 구조대`, `공룡 레인저 악당 물리치기`)과 육아 공감 훈육 프리셋(`엄마가 용이 됐어요(화해·감정조절)`, `치카치카 세균 대작전(양치)`, `혼자 자는 밤의 용기(수면독립)`, `동생과 나누는 마음(양보·우애)`)을 원클릭으로 선택하고, 아이 이름 받침에 맞춰 이/가 · 은/는 · 아/야 조사가 자동 적용된 스토리 미리보기를 확인할 수 있습니다. 만개동화 벤치마크 **한/영 언어 선택**(한국어 · 영어 동화 · 한·영 더블)과 **사진 없이 먼저 선물하는 제작권**(선물 쿠폰), 라라비식 **0원 무료 체험** · **엄마·아빠 실제 사진 조연** 강조, 테일코코식 **얼굴 10회·대사 무제한 수정 보장 · 낮 놀이/밤 자장가 모드 · 조연 최대 3명 · 단체 제작**을 모두 반영했습니다.
- **아이 사진 다중 업로드 (v5)** — `/preview`와 `/order`에서 주인공 아이 사진을 **최대 2장**(가장 선명한 정면·웃는 사진 2장 권장)까지 올릴 수 있습니다. 첫 사진은 기존 `photoPath`/`photoUrl`(대표 사진)로 그대로 호환되고, 추가 사진은 `survey.childPhotoPaths`에 저장되며 `/api/orders` 관리자 조회에서 `childPhotoUrls` 서명 URL 배열로 반환되어 `/admin`에서 여러 장을 함께 볼 수 있습니다.
- **가독성·아기자기 생생 비주얼 (v6)** — 랜딩 `/`·무료체험 `/preview`·주문 `/order`의 타이포·컬러·썸네일을 한 단계 끌어올렸습니다. 3대 장르(감성 동화·히어로 액션·교육·훈육)와 원클릭 프리셋·경쟁사 비교 카드마다 **파스텔·비비드 포인트 컬러 테마 + 실제 샘플 썸네일 그림**을 배치하고(히어로·훈육·로봇 합체·양치 테마 16:9 샘플 4장 `public/samples/genre-*.jpg` 신규 생성, 감성 동화·클래식·잠자리 등은 기존 `samples/`·`assets/` 활용), 감정이 살아있는 카피(`우리 아이가 진짜 영화 주인공이 된다면?`, `악당 물리치는 우리 집 슈퍼 히어로!`, `엄마가 용이 된 날 — 훈육도 동화처럼`)를 적용했습니다. 장르 카드·프리셋 칩에는 호버/탭 바운스, 선택 시 선명한 컬러 링·체크 표시, 카드 하단 `이 장르로 0원 체험 →` / `바로 만들기 →` 칩이 붙습니다. 가격표에는 `인기 BEST`·`가성비 BEST`·`추천 · 인기`·`0원 체험` 하이라이트 태그와 컬러 그림자가 들어갔고, 히어로 첫 화면에 핵심 가치(`우리 아이 사진 → 3분 동화 영화`)·메인 CTA가 바로 보이도록 정리했으며 모바일 하단 플로팅 CTA 바도 코랄 그라데이션으로 산뜻하게 다듬었습니다. 공용 테마는 `src/lib/genre-theme.ts`에 있습니다.
- **히어로·판타지 영화 여아 프리셋 3종 (v9)** — 2번째 장르를 `🦸 히어로 · 판타지 영화`(짧은 이름 `영화 주인공`, 태그 `남아·여아 극장판`)로 넓혀 남아용 3종(`로봇 변신 합체`·`슈퍼맨 하늘 구조대`·`공룡 레인저 악당 물리치기`)에 여아용 3종 **`👑 별빛 왕국의 공주` · `🏰 구름 위 마법나라` · `🧚 꽃요정 비밀 정원`**을 추가했습니다(히어로 프리셋 총 6종). 각 프리셋은 생생한 16:9 영화 썸네일(`public/samples/genre-fantasy-princess.jpg` · `genre-fantasy-magic.jpg` · `genre-fantasy-fairy.jpg`)과 받침 조사가 자동 반영되는 스토리 미리보기(`이/가·은/는·아/야`)를 가집니다. `validate.ts`의 프리셋 조회(`findGenrePreset`)도 6종 모두를 허용합니다.
- **관리자** `/admin` — PIN 잠금 대시보드 (주문 목록·검색·상태 필터, 아이 사진 미리보기/다운로드, 조연 실제 얼굴 사진 썸네일, 설문 전체 답변 확인, 제작 상태 5단계 변경, 관리자 메모)
- **아이 실제 목소리 업로드·클로닝 슬롯 (v10)** — `/order` Step 1 아이 사진 아래 **🎤 우리 아이 실제 목소리 넣기 (선택)** 섹션에서 아이폰 음성메모(.m4a)·짧은 녹음(10~30초, 최대 15MB, `accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg"`)을 올리고 브라우저 `<audio controls>`로 바로 미리듣기·삭제할 수 있습니다. 업로드 파일은 비공개 버킷 `order-photos/{주문번호}/child-voice.{ext}`(로컬 모드는 `local:` 데이터 URL)에 저장되고 `survey.childVoicePath`에 기록되며, `GET /api/orders`가 `childVoiceUrl`(최상위 및 `survey.childVoiceUrl`) 서명 URL을 반환해 `/admin`에 **🎤 아이 실제 목소리 녹음** 플레이어·다운로드 링크·**🎤 목소리 포함** 배지가 표시됩니다. `ELEVENLABS_API_KEY`가 있으면 `src/lib/voice-clone.ts`(Instant Voice Cloning `/v1/voices/add` → `/v1/text-to-speech/{voice_id}`)로 대사를 합성할 수 있고, 키가 없으면 `isVoiceCloningConfigured()`가 `false`로 안전하게 분기돼 기존 주문·빌드·배포에 영향이 없습니다.
- **메인 리메인 (v11)** — 랜딩 `/`을 차분한 에디토리얼 톤으로 전면 재구성했습니다. 공지 바·마키 티커·미니 배지·체크리스트·bento 통계 카드·`원클릭` 표현을 걷어내고, 히어로(세리프 H1 + 대표 작품 16:9 갤러리 4편) → **13편 이야기 카탈로그**(전체 13 / 감성 동화 3 / 히어로·판타지 6 / 교육·훈육 4 탭, 카드당 16:9 비주얼 + 제목 + 한 줄 요약 + 무료 미리보기/바로 만들기) → 이름 미리보기 → 샘플 영상 → 만드는 방법·사진 보호 → 가격 4단(0원 / 9,900원 / 19,900원 / 39,000원) → 굿즈 5종(하드커버 24,900원 포함) → 화풍·언어·모드 옵션 → FAQ 10문항 → 마무리 CTA의 9개 섹션으로 정리했습니다. 히어로 배지는 물론 장르 카드별 색 테마도 제거하고, UI 문구의 "원클릭"은 모두 "이야기 선택" 등으로 바꿨습니다(동작 변경 없음).
- **사진 업로드 가이드** — `/preview`·`/order` 아이 사진 업로드 영역 바로 위에 테라코타 포인트 가이드 카드(`data-testid="preview-photo-guide"` / `"order-photo-guide"`)를 추가했습니다. “닮게 나오는 사진 팁 · 모자·선글라스·간식이나 손으로 얼굴을 가리지 않은 정면·웃는 사진 2장을 올려 주세요.”
- **API** `/api/orders` — `POST` 주문 접수(사진·아이 목소리 업로드 + 주문 저장), `GET` 관리자 주문 목록, `PATCH` 제작 상태/메모 수정
- **전환율·가독성 TOP 5 리뉴얼 (v13, 2026-12-24)** — ① 히어로를 **7.6초 무음 루프 영상**(`public/assets/hero-loop.webm` 663KB · `hero-loop.mp4` 700KB, 960×540, poster, `prefers-reduced-motion` 시 포스터 정지)으로 교체하고 시그니처 H1 "우리 아이만의 동화가 / 살아 움직이는 영상이 됩니다" 적용. `#sample`을 2번째 섹션으로 올리고 Before/After를 그 안에 배치, `VideoPlayer`의 `duration=0`·시크바 max=0·중앙 재생버튼 가로채기 버그 수정(재생 전 `0:00 / 0:14`, 컨트롤 바를 영상 아래로 이동, 터치 44px). ② 주문 Step3 "지인 테스트" 토글은 `?test=1`에서만 노출, 푸터의 지인 테스트·관리자 링크 제거, `/policy`(이용안내·취소·환불·문의) 신설, FAQ 1번 "안 닮으면?"(포스터 OK 후 제작·10회 수정·재제작) 및 취소·환불 규정 추가, 근거 없는 "추천·인기/BEST" 배지 제거, 교육·훈육 "엄마가 용이 됐어요"를 오리지널 "꼬마 용의 화해 편지"로 교체. ③ `/preview`를 3단계로 압축(8,793→약 4,000px), 소요 시간·전달 방식 명시(20~30분 이내·평일 10~18시), 사진 업로드 시 워터마크 포스터 실시간 미리보기. ④ `/order` 스토리 미리보기·조연·선택항목·추가 굿즈 접힘, 공통 품질 기준 중복 제거, 진행률(`1/4 · 약 1분 소요`), 모바일 하단 고정 CTA, Step4 버튼을 "주문 신청하기 →"·`이전` 1줄 고정으로 수정, 디지털 상품·선물 제작권은 배송지 주소 없이 접수(굿즈 포함 시만 필수), 완료 화면에 무통장 입금 안내(금액·입금자명 주문번호 뒤 4자리·입금 확인 후 제작). 전체 4단계 합계 17,300→8,680px(50.2%). ⑤ 홈·서브페이지 서체를 Noto Serif KR 700으로 통일(700만 로드+preload), 작은 글씨 상향, WCAG AA 대비 확보(`.btn-coral` #BE4130), 주요 터치 타깃 44px, 스토리 필터 가로 스크롤·모바일 2열 카드·가격/굿즈/화풍 가로 스와이프로 홈 17.9→11스크린.

---

## 기술 스택

- **Next.js 15.1** (App Router) + **React 19** + **TypeScript 5.7**
- **Tailwind CSS 3.4** (Pretendard + Noto Serif KR 에디토리얼 타이포그래피)
- **Supabase** (`@supabase/supabase-js` v2) — `orders` 테이블 + 비공개 `order-photos` 버킷
- 미디어: `public/assets/` 에 실제 생성된 샘플 영상(mp4, 성우 내레이션·BGM·타이틀 포함)과 상품/일러스트 이미지

---

## 빠른 시작

```bash
cd dreamworkshop-web
npm install
cp .env.example .env.local   # 값 입력 (아래 환경변수 참고)
npm run dev                  # http://localhost:3000
```

> Supabase 환경변수를 비워 두면 **로컬 임시 저장소** 모드로 동작합니다.
> 주문 JSON과 사진이 `os.tmpdir()/dreamworkshop-data` 에 저장되어 개발·시연은 바로 되지만,
> 운영(특히 Vercel)에서는 반드시 Supabase를 연결하세요.

---

## 환경변수

| 변수명 | 필수 | 설명 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 운영 필수 | Supabase 프로젝트 URL (`Project Settings → API → Project URL`) |
| `SUPABASE_SERVICE_ROLE_KEY` | 운영 필수 | Supabase **service_role** 시크릿 키. 서버에서만 사용하며 절대 `NEXT_PUBLIC_` 접두사를 붙이지 마세요. |
| `ADMIN_PIN` | 권장 | `/admin` 관리자 PIN. 미설정 시 테스트 기본값 **`7320`**. 운영 전에 반드시 바꾸세요. |
| `NEXT_PUBLIC_SITE_URL` | 선택 | 카카오톡/OG 링크 미리보기에 쓰는 배포 URL. 예: `https://dreamworkshop-web.vercel.app` |
| `ELEVENLABS_API_KEY` | 선택 | 아이 목소리 클로닝(ElevenLabs Instant Voice Cloning) API 키. 비워 두면 목소리 녹음 업로드·관리자 재생까지만 동작하고 클로닝은 꺼진 채로 안전하게 동작합니다. |
| `ELEVENLABS_MODEL_ID` | 선택 | 클로닝 대사 합성 모델. 기본값 `eleven_multilingual_v2`(한국어 지원). |

`.env.example` 파일을 복사해 값만 채우면 됩니다.

---

## Supabase 10초 세팅

1. [supabase.com](https://supabase.com) 에서 새 프로젝트를 만듭니다.
2. 좌측 **SQL Editor** → 새 쿼리에 [`supabase/schema.sql`](./supabase/schema.sql) 내용을 전체 붙여넣고 **RUN**.
   - `public.orders` 테이블 생성 (RLS 켜짐, 서버 서비스 롤만 접근)
   - 비공개 버킷 `order-photos` 생성 (최대 15MB, 이미지 MIME 제한)
3. **Project Settings → API** 에서
   - `Project URL` → Vercel의 `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` secret → Vercel의 `SUPABASE_SERVICE_ROLE_KEY`
   를 각각 복사해 넣습니다.
4. 끝! 주문 접수 시 사진은 `order-photos/{주문번호}/{uuid}.jpg` 로, 조연 실제 얼굴 사진(선택)은 `order-photos/{주문번호}/cast-{idx}.jpg` 로, 아이 실제 목소리 녹음(선택)은 `order-photos/{주문번호}/child-voice.{ext}` 로 업로드되고, 관리자 화면에서는 1시간짜리 서명 URL로만 열람됩니다.
   - ⚠️ 기존 프로젝트에서 아이 목소리 업로드가 `mime type ... is not supported`로 실패하면, `supabase/schema.sql`의 `order-photos` 버킷 문장을 SQL Editor에서 다시 RUN 해 `allowed_mime_types`에 `audio/*`를 추가하세요. (목소리 업로드가 실패해도 주문은 목소리 없이 정상 접수됩니다.)

### 저장되는 데이터 구조 (`orders` 행)

| 컬럼 | 내용 |
| --- | --- |
| `id` / `order_no` / `created_at` | UUID / 주문번호(`DG-YYYYMMDD-XXXX`) / 접수 시각 |
| `status` | `주문접수` → `캐릭터시트` → `영상제작` → `굿즈발주` → `배송완료` |
| `child` (jsonb) | 이름·나이·성별 |
| `survey` (jsonb) | 성격, 좋아하는 소재, 단짝 캐릭터 유형·이름, **조연(`supportCast`: `[{ role, name, emoji, photoPath? }]`, 최대 3명 · `photoPath`는 선택 업로드한 조연 실제 얼굴 사진 경로)**, 응원 습관, 꿈, 부모 편지, 화풍, 내레이션 목소리, **3대 장르(`genre`, `genreLabel`, `storyPreset`/`heroPreset`/`eduPreset`, `storyMode`) · 언어(`language`, `languageLabel`) · 선물 제작권(`giftMode`) · 추가 아이 사진 경로(`childPhotoPaths`, 신규 최대 1장 · 기존 주문 호환 최대 3장) · 아이 실제 목소리 녹음 경로(`childVoicePath`, 선택)** |

> `supportCast`는 기존 `survey` jsonb 안에 추가되는 선택 필드로, `supabase/schema.sql`의 테이블 구조 변경·재실행 없이 기존 주문과 하위 호환됩니다. (기존 주문은 빈 배열 `[]`로, 조연 사진이 없던 주문은 `photoPath: null`로 안전하게 표시)
| `pkg` (jsonb) | 패키지 id·이름, 추가 굿즈, 아크릴 유형(블럭/포스터), 지인 테스트 여부·코드, **서버 재계산 금액** |
| `customer` (jsonb) | 주문자 성함·연락처·카카오톡 ID·이메일·주소·배송 메모 |
| `photo_path` | 비공개 버킷 내부 경로 |
| `admin_note` | 관리자 메모 |

---

## Vercel 배포

1. [vercel.com](https://vercel.com) → **Add New → Project** → GitHub 저장소 `yewon-7320/dreamworkshop-web` Import.
2. Framework Preset: **Next.js** (자동 감지), Build Command `next build` 그대로.
3. **Environment Variables** 에 위 표의 값들(`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `NEXT_PUBLIC_SITE_URL`)을 추가.
4. **Deploy** → 배포 완료 후 나온 URL을 `NEXT_PUBLIC_SITE_URL` 에 넣고 Redeploy하면 카카오톡 OG 썸네일까지 정확히 연결됩니다.
5. 카카오톡으로 링크를 공유할 때 미리보기가 예전 이미지로 보이면 [Kakao Developers → 도구 → 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 URL을 한 번 조회하면 갱신됩니다.

---

## 관리자 페이지 (`/admin`)

- PIN은 `ADMIN_PIN` 환경변수 (미설정 시 `7320`). 로그인 후 PIN은 해당 브라우저 탭 세션에만 보관됩니다.
- 주문 카드를 누르면 상세 패널에서
  - 아이 사진 미리보기 + 새 창 열기 / 다운로드
  - 설문 전체 답변 (성격·취향·단짝 캐릭터·꿈·부모 편지·화풍·목소리)
  - 패키지·추가 굿즈·지인 테스트 여부·금액
  - 주문자 연락처(전화 걸기 링크)·카카오톡 ID·배송지
  - 제작 상태 5단계 원클릭 변경 및 관리자 메모 저장
  을 할 수 있습니다.

---

## 폴더 구조

```
dreamworkshop-web/
├─ public/assets/            실제 생성 미디어 (아래 목록)
├─ supabase/schema.sql       Supabase 1회 세팅 SQL
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx          메타데이터 · OpenGraph(카카오톡 미리보기) · 폰트
│  │  ├─ globals.css         Tailwind + 공용 컴포넌트 스타일
│  │  ├─ icon.svg            파비콘
│  │  ├─ page.tsx            랜딩 페이지
│  │  ├─ order/page.tsx      주문 · 설문 페이지
│  │  ├─ admin/page.tsx      관리자 페이지
│  │  └─ api/orders/route.ts 주문 API (POST/GET/PATCH)
│  ├─ components/
│  │  ├─ Header.tsx          스티키 헤더 + 모바일 메뉴
│  │  ├─ VideoPlayer.tsx     커스텀 샘플 영상 플레이어 (재생/일시정지·음소거·CC 자막·전체화면·☀️ 낮 놀이 / 🌙 자장가 모드)
│  │  ├─ BeforeAfter.tsx     원본 ↔ 동화 주인공 비교 슬라이더
│  │  ├─ Pricing.tsx         3종 패키지 + 지인 테스트 체험 토글
│  │  ├─ Footer.tsx
│  │  ├─ OrderForm.tsx       4단계 주문 퍼널 (드래그 업로드·이미지 압축 포함)
│  │  └─ AdminDashboard.tsx  PIN 잠금 관리자 대시보드
│  └─ lib/
│     ├─ catalog.ts          패키지·굿즈·가격·설문 선택지 (공용)
│     ├─ types.ts            주문/설문 타입
│     ├─ validate.ts         서버측 검증 + 금액 재계산
│     ├─ supabase.ts         Supabase 관리자 클라이언트
│     └─ store.ts            저장소 (Supabase ↔ 로컬 임시 fallback)
├─ .env.example
└─ package.json
```

---

## 생성된 미디어 자산 (`public/assets/`)

| 파일 | 용도 |
| --- | --- |
| `sample-tale.mp4` | 14.6초 실제 샘플 동화 트레일러 (1280×720, AI 영상 2컷 + 성우 내레이션 + 오리지널 자장가 BGM + 타이틀) |
| `sample-tale.vtt` | 샘플 영상 한국어 자막(WebVTT) |
| `hero-poster.jpg` | 히어로 대표 일러스트 16:9 |
| `og-cover.jpg` | 카카오톡·SNS 링크 미리보기용 OG 커버 16:9 |
| `before-sample.jpg` | Before/After 비교용 원본 사진 (샘플 가상 인물) |
| `after-character.jpg` | 같은 사진을 수채화 동화 주인공으로 변환한 컷 |
| `tale-pajama.jpg` / `tale-forest.jpg` / `tale-rain.jpg` / `tale-cape.jpg` | 장면별 캐릭터 일관성 쇼케이스 4컷 |
| `goods-nfc-keyring.jpg` | NFC 동화 영화 키링 제품 사진 |
| `goods-led-lamp.jpg` | 아크릴 LED 동화 무드등 제품 사진 |
| `samples/pongpongi-character-sheet.png` | 포근한 파스텔 화풍 예시 (익명화 샘플) |
| `samples/pongpongi-live-character.png` | 실사 판타지 화풍 예시 (익명화 샘플) |
| `goods-daycare-set.jpg` | 어린이집 등원 실용 세트 제품 사진 |
| `goods-acrylic-block.jpg` | 8T 입체 아크릴 블럭 제품 사진 |

---

## 가격표 (카탈로그 기준 · `src/lib/catalog.ts`)

모든 유료 상품은 **정지화면 0 · 전진 트래킹 · 아이 얼굴 100% 반영 · 매번 새로운 오프닝** 품질 기준을 동일하게 지키고, 러닝타임과 굿즈 구성으로만 가격을 나눕니다.

| 패키지 | 가격 | 구성 |
| --- | --- | --- |
| 무료 캐릭터 체험 (`free_preview`) | **0원** (연락처당 1회) | 워터마크 포함 캐릭터 포스터 1장 미리보기 (`/preview` 전용) |
| 미니 동화 영화 (`mini_movie`) | **9,900원** | 올모션 1분 30초 완결편 + 캐릭터 시트 + 공통 품질 기준 + 내레이션·자막·BGM |
| 풀 장편 영화 (`full_movie`) **(추천·인기)** | **19,900원** | 올모션 3분 30초 극장판 장편 + 고화질 캐릭터 시트 + 대사 무제한 수정 + 얼굴 10회 수정 보장 |
| 잠자리 무드등 선물 세트 (`gift_set`) | **39,000원** (정가 74,900원, 48% 할인 · 35,900원 절약) | 풀 장편 영화(3분 30초) + 아크릴 LED 무드등(39,000원) + NFC 동화 영화 키링(16,000원) + 선물 상자·리본 포장 |

선택 추가 굿즈: NFC 키링 +16,000 · LED 무드등 +39,000 · 등원 세트 +26,900 · 아크릴 블럭/포스터 +16,900.
금액은 서버(`src/lib/validate.ts`)에서 카탈로그 기준으로 다시 계산해 저장합니다.
기존 `lamp-set`·`allinone`·`movie` 등 레거시 주문은 저장된 `pkg` JSON을 그대로 읽어 `/admin`에서 호환 표시됩니다.

---

## 지인 테스트 체험 운영 팁

1. 랜딩 패키지 영역의 **지인 테스트 체험 신청** 토글을 켜고 패키지 버튼을 누르거나, 주문서 3단계에서 토글을 켜면 주문에 `지인 테스트` 표시가 붙습니다.
2. 주문서에 지인 코드/쿠폰을 적으면 관리자 상세 화면에서 함께 보여요.
3. 관리자 화면에서 주문 확인 → 카카오톡(또는 연락처)으로 **체험가·무통장 입금 계좌·제작 일정** 안내 → 입금 확인 후 상태를 `캐릭터시트 → 영상제작 → 굿즈발주 → 배송완료` 순서로 바꿔 주세요.
4. 영상 완성 후 가족 공유 링크(예: Google Drive·Vimeo 비공개 링크)를 먼저 전달하고, 굿즈 배송 후 `배송완료`로 마무리합니다.

---

## 보안·개인정보 체크리스트

- `SUPABASE_SERVICE_ROLE_KEY` 는 서버 라우트에서만 읽습니다. 클라이언트 번들에 노출되지 않게 `NEXT_PUBLIC_` 접두사를 붙이지 마세요.
- `orders` 테이블은 RLS가 켜져 있고 anon 정책이 없습니다. `order-photos` 버킷은 비공개이며 서명 URL(1시간)로만 열람합니다.
- 원본 사진 업로드는 클라이언트에서 최대 1280px JPEG로 자동 압축 후 전송됩니다.
- 운영 전 `ADMIN_PIN`을 6자리 이상 임의 숫자로 바꾸고, `/admin` 링크는 지인에게 공유하지 마세요.
- 현재 결제는 무통장 입금(수동 확인)입니다. 사업자등록·PG 연동 전까지는 실제 카드결제가 일어나지 않습니다.

---

## 참고 사항

- 이 저장소를 생성한 컨테이너에는 `node`가 설치되어 있지 않아 `npm install` / `next build` 를 여기서 실행하지 못했습니다. 설정·타입·의존성은 Next.js 15 / React 19 기준으로 수동 검토했으며, Vercel의 첫 빌드에서 `next build` 가 실행됩니다.
- 로컬 임시 저장소 모드의 데이터는 Vercel 서버리스 인스턴스가 바뀌면 사라질 수 있으니, 실제 주문을 받기 전 Supabase 환경변수를 꼭 연결하세요.
