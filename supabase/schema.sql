-- ============================================================
-- 꿈결공방 (dreamworkshop-web) — Supabase 1회 세팅 SQL
-- Supabase Dashboard > SQL Editor 에 전체 붙여넣고 RUN 하세요.
-- ============================================================

-- 1) 주문 테이블
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  created_at timestamptz not null default now(),
  status text not null default '주문접수'
    check (status in ('주문접수', '캐릭터시트', '영상제작', '굿즈발주', '배송완료')),
  child jsonb not null default '{}'::jsonb,
  survey jsonb not null default '{}'::jsonb,
  pkg jsonb not null default '{}'::jsonb,
  customer jsonb not null default '{}'::jsonb,
  photo_path text,
  admin_note text not null default ''
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- 2) 행 수준 보안: 서버(서비스 롤 키)만 접근합니다.
--    브라우저(anon 키)에는 어떤 정책도 열어 두지 않습니다.
alter table public.orders enable row level security;

-- 3) 아이 사진·아이 목소리 녹음 저장용 비공개 버킷 (order-photos)
--    사진(image/*) + 아이 실제 목소리 녹음(child-voice.*, audio/*)을 함께 보관합니다.
--    ⚠️ 기존 프로젝트에 이미 버킷이 있어도, 아래 문장을 다시 RUN 하면
--       on conflict do update 로 allowed_mime_types 에 audio/* 가 추가됩니다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'order-photos',
  'order-photos',
  false,
  15728640,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
    'audio/mp4', 'audio/x-m4a', 'audio/mpeg', 'audio/wav', 'audio/x-wav',
    'audio/aac', 'audio/ogg', 'audio/webm', 'audio/flac'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = 15728640,
    allowed_mime_types = array[
      'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
      'audio/mp4', 'audio/x-m4a', 'audio/mpeg', 'audio/wav', 'audio/x-wav',
      'audio/aac', 'audio/ogg', 'audio/webm', 'audio/flac'
    ];

-- order-photos 는 비공개 버킷이며, 관리자 페이지에서 서버가 발급한
-- 1시간짜리 서명 URL(createSignedUrl)로만 사진·목소리 녹음을 열람합니다.
-- 서비스 롤 키는 storage.objects 도 우회하므로 별도 정책이 필요 없습니다.
