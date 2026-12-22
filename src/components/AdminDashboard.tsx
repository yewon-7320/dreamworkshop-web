"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  FREE_PREVIEW_PACKAGE_ID,
  GENRES,
  GIFT_VOUCHER_BADGE,
  LANGUAGES,
  ORDER_STATUSES,
  formatWon,
  getGenre,
  getStoryMode,
  type OrderStatus,
} from "@/lib/catalog";
import type { AdminOrder } from "@/lib/types";

function orderGenre(genreId: string | undefined) {
  return getGenre(genreId ?? "");
}

function childPhotoCount(order: AdminOrder): number {
  const representative = order.photoUrl ? 1 : 0;
  const extra =
    order.childPhotoUrls?.length ?? order.survey.childPhotoUrls?.length ?? 0;
  return representative + extra;
}

/** 아이 실제 목소리 녹음이 업로드된 주문인지 판별합니다. */
function hasChildVoice(order: AdminOrder): boolean {
  return Boolean(
    order.childVoiceUrl ??
      order.survey?.childVoiceUrl ??
      order.survey?.childVoicePath
  );
}

const PIN_STORAGE_KEY = "dreamworkshop_admin_pin";

type StatusFilterValue = "전체" | OrderStatus | "무료체험";

function isFreePreviewOrder(order: AdminOrder): boolean {
  return order.pkg?.packageId === FREE_PREVIEW_PACKAGE_ID;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  주문접수: "bg-[#FCEBE7] text-[#9E2A1A]",
  캐릭터시트: "bg-[#FDF1DD] text-[#8A5A12]",
  영상제작: "bg-[#E8EEF9] text-[#2B4C7E]",
  굿즈발주: "bg-[#EFE8F8] text-[#5B3E8C]",
  배송완료: "bg-[#E6F4EA] text-[#256B3B]",
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 text-[13px] leading-relaxed">
      <span className="w-24 shrink-0 text-ink-muted">{label}</span>
      <div className="min-w-0 flex-1 font-medium text-ink-soft">{children}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h4 className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-coral-dark">
      {children}
    </h4>
  );
}

interface ListResponse {
  ok?: boolean;
  orders?: AdminOrder[];
  storage?: "supabase" | "local";
  error?: string;
}

export default function AdminDashboard() {
  const [pinInput, setPinInput] = useState("");
  const [pin, setPin] = useState<string | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [storage, setStorage] = useState<"supabase" | "local" | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("전체");
  const [selectedId, setSelectedId] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [savingId, setSavingId] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  async function loadOrders(pinToUse: string): Promise<boolean> {
    setLoading(true);
    setAuthError("");
    try {
      const response = await fetch("/api/orders", {
        headers: { "x-admin-pin": pinToUse },
        cache: "no-store",
      });

      if (response.status === 401) {
        setPin(null);
        setOrders([]);
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(PIN_STORAGE_KEY);
        }
        setAuthError("PIN이 올바르지 않아요. 다시 확인해 주세요.");
        return false;
      }

      const data = (await response.json()) as ListResponse;
      if (!response.ok || !data.ok || !Array.isArray(data.orders)) {
        throw new Error(data.error || "주문 목록을 불러오지 못했어요.");
      }

      setPin(pinToUse);
      setOrders(data.orders);
      setStorage(data.storage ?? "local");
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(PIN_STORAGE_KEY, pinToUse);
      }
      return true;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "주문 목록을 불러오지 못했어요."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(PIN_STORAGE_KEY);
    if (saved) {
      setPinInput(saved);
      void loadOrders(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  const selected = useMemo(
    () => orders.find((order) => order.id === selectedId) ?? null,
    [orders, selectedId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter === "무료체험") {
        if (!isFreePreviewOrder(order)) return false;
      } else if (statusFilter !== "전체" && order.status !== statusFilter) return false;
      if (!q) return true;
      return [
        order.orderNo,
        order.child?.name,
        order.customer?.name,
        order.customer?.phone,
        order.pkg?.packageName,
        order.survey?.genreLabel,
        order.survey?.languageLabel,
        order.survey?.heroPreset,
        order.survey?.eduPreset,
        order.survey?.storyPreset,
      ].some((value) => (value || "").toLowerCase().includes(q));
    });
  }, [orders, query, statusFilter]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      preview: orders.filter(isFreePreviewOrder).length,
      waiting: orders.filter((o) => o.status === "주문접수").length,
      inProgress: orders.filter(
        (o) =>
          o.status === "캐릭터시트" ||
          o.status === "영상제작" ||
          o.status === "굿즈발주"
      ).length,
      done: orders.filter((o) => o.status === "배송완료").length,
      test: orders.filter((o) => o.pkg?.testMode).length,
      gift: orders.filter((o) => o.survey?.giftMode).length,
      genres: GENRES.map((genre) => ({
        ...genre,
        count: orders.filter((o) => o.survey?.genre === genre.id).length,
      })),
    }),
    [orders]
  );

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = pinInput.trim();
    if (!trimmed) {
      setAuthError("PIN을 입력해 주세요.");
      return;
    }
    void loadOrders(trimmed);
  }

  function handleLogout() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(PIN_STORAGE_KEY);
    }
    setPin(null);
    setPinInput("");
    setOrders([]);
    setStorage(null);
    setSelectedId("");
    setActionError("");
    setAuthError("");
  }

  function handleSelect(order: AdminOrder) {
    setSelectedId(order.id);
    setNoteDraft(order.adminNote || "");
    setActionError("");
  }

  async function handleStatusUpdate(orderId: string, status: OrderStatus) {
    if (!pin) return;
    setSavingId(orderId);
    setActionError("");
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": pin,
        },
        body: JSON.stringify({ id: orderId, status }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (response.status === 401) {
        handleLogout();
        setAuthError("PIN이 올바르지 않아요. 다시 로그인해 주세요.");
        return;
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "상태를 변경하지 못했어요.");
      }
      await loadOrders(pin);
      setActionNotice(`제작 상태를 '${status}'(으)로 저장했어요.`);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "상태를 변경하지 못했어요."
      );
    } finally {
      setSavingId("");
    }
  }

  async function handleSaveNote() {
    if (!pin || !selected) return;
    setSavingNote(true);
    setActionError("");
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": pin,
        },
        body: JSON.stringify({ id: selected.id, adminNote: noteDraft }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (response.status === 401) {
        handleLogout();
        setAuthError("PIN이 올바르지 않아요. 다시 로그인해 주세요.");
        return;
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "메모를 저장하지 못했어요.");
      }
      await loadOrders(pin);
      setActionNotice("관리자 메모를 저장했어요.");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "메모를 저장하지 못했어요."
      );
    } finally {
      setSavingNote(false);
    }
  }

  // ================= 로그인 화면 =================
  if (!pin) {
    return (
      <div className="flex min-h-screen flex-col bg-ivory">
        <AdminTopBar onLogout={null} storage={null} onRefresh={null} />
        <main className="container-page flex flex-1 items-center justify-center py-16">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-card ring-1 ring-black/5 sm:p-8"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-ivory">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2.5" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <h1 className="mt-4 font-serif text-2xl font-bold text-ink">
              꿈결공방 주문 관리
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
              관리자 PIN을 입력하면 접수된 주문과 아이 사진, 설문 답변을 확인하고 제작 상태를 바꿀 수 있어요.
            </p>

            <label htmlFor="adminPin" className="field-label mt-6">
              관리자 PIN
            </label>
            <input
              id="adminPin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              maxLength={20}
              value={pinInput}
              onChange={(event) => setPinInput(event.target.value)}
              placeholder="PIN 입력"
              className="input-field text-center text-lg tracking-[0.3em]"
            />

            {authError && (
              <p role="alert" className="mt-3 rounded-xl bg-coral/[0.08] px-3 py-2 text-[12.5px] font-medium text-coral-dark">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-dark mt-5 w-full"
            >
              {loading ? "확인 중..." : "주문 관리 열기"}
            </button>

            <Link href="/" className="mt-4 block text-center text-[12.5px] text-ink-muted hover:text-ink">
              ← 꿈결공방 랜딩으로 돌아가기
            </Link>
          </form>
        </main>
      </div>
    );
  }

  // ================= 대시보드 =================
  return (
    <div className="min-h-screen bg-ivory">
      <AdminTopBar
        storage={storage}
        onLogout={handleLogout}
        onRefresh={() => {
          if (pin) void loadOrders(pin);
        }}
        loading={loading}
      />

      <main className="container-page py-8 sm:py-10">
        {/* stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "전체 주문", value: stats.total, accent: "text-ink" },
            { label: "무료체험", value: stats.preview, accent: "text-coral-dark" },
            { label: "주문접수", value: stats.waiting, accent: "text-coral-dark" },
            { label: "제작 중", value: stats.inProgress, accent: "text-[#2B4C7E]" },
            { label: "배송완료", value: stats.done, accent: "text-[#256B3B]" },
            { label: "지인 테스트", value: stats.test, accent: "text-amber-dark" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-black/5">
              <p className="text-[11.5px] font-semibold text-ink-muted">{stat.label}</p>
              <p className={`mt-1 font-serif text-2xl font-bold ${stat.accent}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* 3대 장르 · 선물 제작권 요약 배지 */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="장르 및 선물 제작권 요약">
          {stats.genres.map((genre) => (
            <span
              key={genre.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-bold text-ink-soft ring-1 ring-black/5"
            >
              <span aria-hidden="true">{genre.emoji}</span>
              {genre.label}
              <span className="rounded-full bg-stone px-1.5 text-[11px] text-ink-muted">{genre.count}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3 py-1.5 text-[11.5px] font-bold text-coral-dark ring-1 ring-coral/20">
            🎁 {GIFT_VOUCHER_BADGE} <span className="rounded-full bg-white px-1.5 text-[11px]">{stats.gift}</span>
          </span>
        </div>

        {storage === "local" && (
          <div className="mt-4 rounded-2xl border border-amber-soft/70 bg-amber-soft/20 px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
            <strong className="font-bold text-ink">로컬 임시 저장소 모드</strong>예요. Supabase 환경변수
            (<code className="rounded bg-white/70 px-1">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="rounded bg-white/70 px-1">SUPABASE_SERVICE_ROLE_KEY</code>)를 연결하면
            주문과 사진이 Supabase에 영구 저장돼요. Vercel 서버리스에서는 임시 저장 내용이 사라질 수 있어요.
          </div>
        )}

        {/* filters */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["전체", "무료체험", ...ORDER_STATUSES] as const).map((status) => {
              const active = statusFilter === status;
              const count =
                status === "전체"
                  ? orders.length
                  : status === "무료체험"
                  ? orders.filter(isFreePreviewOrder).length
                  : orders.filter((o) => o.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                    active
                      ? "bg-ink text-ivory"
                      : "bg-white text-ink-soft ring-1 ring-black/5 hover:bg-stone"
                  }`}
                >
                  {status} <span className={active ? "text-white/60" : "text-ink-muted"}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="주문번호 · 아이 이름 · 연락처 검색"
              aria-label="주문 검색"
              className="input-field !py-2.5 !pl-10 !text-[13px]"
            />
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
          </div>
        </div>

        {(authError || actionError) && (
          <p role="alert" className="mt-4 rounded-xl bg-coral/[0.08] px-4 py-2.5 text-[13px] font-medium text-coral-dark">
            {authError || actionError}
          </p>
        )}
        {actionNotice && (
          <p className="mt-4 rounded-xl bg-[#E6F4EA] px-4 py-2.5 text-[13px] font-medium text-[#256B3B]">
            {actionNotice}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* order list */}
          <section className="lg:col-span-5" aria-label="주문 목록">
            {loading && orders.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center text-[13px] text-ink-muted shadow-soft">
                주문 목록을 불러오는 중...
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center shadow-soft">
                <p className="font-serif text-lg font-bold text-ink">
                  {orders.length === 0 ? "아직 접수된 주문이 없어요" : "조건에 맞는 주문이 없어요"}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                  {orders.length === 0
                    ? "주문 페이지에서 첫 주문을 접수해 보세요. 접수되면 여기에 바로 표시돼요."
                    : "다른 상태 필터를 골라 보거나 검색어를 지워 보세요."}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {filtered.map((order) => {
                  const active = order.id === selectedId;
                  return (
                    <li key={order.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(order)}
                        className={`w-full rounded-2xl border p-4 text-left transition ${
                          active
                            ? "border-ink bg-white shadow-card"
                            : "border-ink/[0.07] bg-white hover:border-ink/25 hover:shadow-soft"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-mono text-[13px] font-bold tracking-wide text-ink">
                              {order.orderNo}
                            </p>
                            <p className="mt-1 text-[12px] text-ink-muted">
                              {formatDateTime(order.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_STYLE[order.status] ?? "bg-stone text-ink"}`}
                            >
                              {order.status}
                            </span>
                            {isFreePreviewOrder(order) && (
                              <span className="rounded-full bg-coral/15 px-2 py-0.5 text-[10.5px] font-bold text-coral-dark">
                                무료체험
                              </span>
                            )}
                            {order.pkg.testMode && (
                              <span className="rounded-full bg-amber-soft/40 px-2 py-0.5 text-[10.5px] font-bold text-amber-dark">
                                지인 테스트
                              </span>
                            )}
                            {order.survey?.giftMode && (
                              <span className="rounded-full bg-coral/15 px-2 py-0.5 text-[10.5px] font-bold text-coral-dark">
                                🎁 {GIFT_VOUCHER_BADGE}
                              </span>
                            )}
                          </div>
                        </div>

                        {(order.survey?.genreLabel ||
                          order.survey?.languageLabel ||
                          hasChildVoice(order)) && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {order.survey?.genreLabel && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-ivory">
                                <span aria-hidden="true">{orderGenre(order.survey.genre)?.emoji ?? "🎬"}</span>
                                {order.survey.genreLabel}
                                {order.survey.heroPreset && ` · ${order.survey.heroPreset}`}
                                {order.survey.eduPreset && ` · ${order.survey.eduPreset}`}
                              </span>
                            )}
                            {order.survey?.languageLabel && order.survey.language !== "ko" && (
                              <span className="rounded-full bg-[#E8EEF9] px-2 py-0.5 text-[10.5px] font-bold text-[#2B4C7E]">
                                🌏 {order.survey.languageLabel}
                              </span>
                            )}
                            {childPhotoCount(order) > 0 && (
                              <span className="rounded-full bg-stone px-2 py-0.5 text-[10.5px] font-bold text-ink-muted">
                                📷 사진 {childPhotoCount(order)}장
                              </span>
                            )}
                            {hasChildVoice(order) && (
                              <span className="rounded-full bg-[#EFE8F8] px-2 py-0.5 text-[10.5px] font-bold text-[#5B3E8C]">
                                🎤 목소리 포함
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-3 flex items-center gap-3">
                          {order.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={order.photoUrl}
                              alt={`${order.child.name} 사진`}
                              className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-black/10"
                            />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone text-[11px] text-ink-muted">
                              사진
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-bold text-ink">
                              {order.child.name}
                              {order.child.age ? ` · ${order.child.age}` : ""}
                            </p>
                            <p className="truncate text-[12px] text-ink-muted">
                              {order.pkg.packageName} · {formatWon(order.pkg.amount)}
                            </p>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* detail panel */}
          <section className="lg:col-span-7" aria-label="주문 상세">
            {!selected ? (
              <div className="rounded-2xl bg-white p-10 text-center shadow-soft ring-1 ring-black/5">
                <p className="font-serif text-lg font-bold text-ink">주문을 선택해 주세요</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                  왼쪽 목록에서 주문을 누르면 아이 사진, 설문 답변, 주문자 정보를 한눈에 보고
                  제작 상태를 바꿀 수 있어요.
                </p>
              </div>
            ) : (
              <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5 sm:p-7">
                {/* header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/[0.07] pb-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                      주문 상세
                    </p>
                    <h2 className="mt-1 font-mono text-xl font-bold tracking-wide text-ink">
                      {selected.orderNo}
                    </h2>
                    <p className="mt-1 text-[12px] text-ink-muted">
                      접수 {formatDateTime(selected.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${STATUS_STYLE[selected.status] ?? "bg-stone text-ink"}`}
                    >
                      {selected.status}
                    </span>
                    {isFreePreviewOrder(selected) && (
                      <span className="rounded-full bg-coral/15 px-2.5 py-1 text-[11px] font-bold text-coral-dark">
                        무료체험 (0원)
                      </span>
                    )}
                    {selected.pkg.testMode && (
                      <span className="rounded-full bg-amber-soft/40 px-2.5 py-1 text-[11px] font-bold text-amber-dark">
                        지인 테스트 체험
                      </span>
                    )}
                    {selected.survey?.genreLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-ivory">
                        <span aria-hidden="true">{orderGenre(selected.survey.genre)?.emoji ?? "🎬"}</span>
                        {selected.survey.genreLabel}
                      </span>
                    )}
                    {selected.survey?.languageLabel && (
                      <span className="rounded-full bg-[#E8EEF9] px-2.5 py-1 text-[11px] font-bold text-[#2B4C7E]">
                        🌏 {selected.survey.languageLabel}
                      </span>
                    )}
                    {selected.survey?.giftMode && (
                      <span className="rounded-full bg-coral/15 px-2.5 py-1 text-[11px] font-bold text-coral-dark">
                        🎁 {GIFT_VOUCHER_BADGE}
                      </span>
                    )}
                    {hasChildVoice(selected) && (
                      <span className="rounded-full bg-[#EFE8F8] px-2.5 py-1 text-[11px] font-bold text-[#5B3E8C]">
                        🎤 목소리 포함
                      </span>
                    )}
                  </div>
                </div>

                {/* photo */}
                <div className="mt-5">
                  <SectionTitle>
                    아이 얼굴 사진
                    {childPhotoCount(selected) > 0 ? ` (${childPhotoCount(selected)}장)` : ""}
                  </SectionTitle>
                  {(() => {
                    const extraUrls =
                      selected.childPhotoUrls ?? selected.survey?.childPhotoUrls ?? [];
                    if (!selected.photoUrl && extraUrls.length === 0) {
                      return (
                        <p className="rounded-2xl bg-stone/70 px-4 py-3 text-[13px] text-ink-muted">
                          {selected.survey?.giftMode
                            ? "🎁 선물 제작권 주문이에요 · 받는 분이 나중에 아이 사진을 보내면 그때 제작을 시작해요."
                            : selected.photoError
                            ? `사진을 불러오지 못했어요: ${selected.photoError}`
                            : "첨부된 사진이 없어요."}
                        </p>
                      );
                    }
                    return (
                      <div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {selected.photoUrl && (
                            <a
                              href={selected.photoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group relative block overflow-hidden rounded-2xl bg-stone ring-1 ring-black/10"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={selected.photoUrl}
                                alt={`${selected.child.name} 대표 얼굴 사진`}
                                className="aspect-square w-full object-cover"
                              />
                              <span className="absolute left-2 top-2 rounded-full bg-ink/85 px-2 py-0.5 text-[10px] font-bold text-ivory">
                                대표 사진
                              </span>
                            </a>
                          )}
                          {extraUrls.map((url, index) => (
                            <a
                              key={`${url.slice(0, 32)}-${index}`}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="group relative block overflow-hidden rounded-2xl bg-stone ring-1 ring-black/10"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`${selected.child.name} 추가 얼굴 사진 ${index + 2}`}
                                className="aspect-square w-full object-cover"
                              />
                              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-ink">
                                사진 {index + 2}
                              </span>
                            </a>
                          ))}
                        </div>
                        <div className="mt-2.5 flex flex-col gap-2 text-[12.5px] text-ink-muted">
                          <p className="leading-relaxed">
                            사진을 누르면 새 창에서 원본 크기로 열려요.
                            {(selected.photoUrl ?? extraUrls[0] ?? "").startsWith("data:")
                              ? " (로컬 모드: 새 창에서 길게 눌러 저장하세요)"
                              : " (서명 URL은 1시간 동안 유효해요)"}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {[selected.photoUrl, ...extraUrls].filter(Boolean).map((url, index) => (
                              <a
                                key={`download-${index}`}
                                href={url as string}
                                download={`${selected.orderNo}-photo-${index + 1}.jpg`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-ghost !px-4 !py-2 !text-[12.5px]"
                              >
                                {index === 0 ? "대표" : index + 1}번째 사진 다운로드
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 아이 실제 목소리 녹음 (선택) */}
                {(() => {
                  const voiceUrl =
                    selected.childVoiceUrl ?? selected.survey?.childVoiceUrl ?? null;
                  const voicePath = selected.survey?.childVoicePath ?? null;
                  if (!voiceUrl && !voicePath) return null;
                  const voiceFilename = (
                    voicePath ? voicePath.split("/").pop() || "child-voice" : "child-voice"
                  ).replace(/^local:/, "");
                  return (
                    <div className="mt-5 rounded-2xl border border-coral/20 bg-coral/[0.04] p-4">
                      <SectionTitle>🎤 아이 실제 목소리 녹음</SectionTitle>
                      {voiceUrl ? (
                        <>
                          <audio
                            controls
                            src={voiceUrl}
                            aria-label={`${selected.child.name} 아이 실제 목소리 녹음`}
                            data-testid="admin-child-voice"
                            className="w-full"
                          />
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[12px] text-ink-muted">
                              녹음 파일: <span className="font-mono">{voiceFilename}</span>
                              {" · "}
                              {voiceUrl.startsWith("data:")
                                ? "로컬 모드 (새 창에서 길게 눌러 저장하세요)"
                                : "서명 URL은 1시간 동안 유효해요"}
                            </p>
                            <a
                              href={voiceUrl}
                              download={`${selected.orderNo}-${voiceFilename}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-ghost !px-4 !py-2 !text-[12.5px]"
                            >
                              🎤 목소리 녹음 다운로드
                            </a>
                          </div>
                        </>
                      ) : (
                        <p className="rounded-xl bg-white/70 px-3 py-2 text-[12.5px] text-ink-muted">
                          {selected.childVoiceError
                            ? `목소리 녹음을 불러오지 못했어요: ${selected.childVoiceError}`
                            : "목소리 녹음 파일이 저장돼 있지만 재생 URL을 만들지 못했어요."}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* production status */}
                <div className="mt-6 rounded-2xl bg-stone/60 p-4">
                  <SectionTitle>제작 상태 변경</SectionTitle>
                  <div className="flex flex-wrap gap-1.5">
                    {ORDER_STATUSES.map((status) => {
                      const active = selected.status === status;
                      const saving = savingId === selected.id;
                      return (
                        <button
                          key={status}
                          type="button"
                          disabled={saving}
                          onClick={() => void handleStatusUpdate(selected.id, status)}
                          className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition disabled:opacity-60 ${
                            active
                              ? "bg-ink text-ivory"
                              : "bg-white text-ink-soft ring-1 ring-black/10 hover:bg-ivory"
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[11.5px] text-ink-muted">
                    상태를 누르면 바로 저장돼요. {savingId === selected.id ? "저장 중..." : ""}
                  </p>
                </div>

                {/* child & survey */}
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <SectionTitle>아이 정보</SectionTitle>
                    <div className="space-y-2">
                      <InfoRow label="이름 / 애칭">{selected.child.name}</InfoRow>
                      <InfoRow label="나이">{selected.child.age || "-"}</InfoRow>
                      <InfoRow label="성별">{selected.child.gender || "-"}</InfoRow>
                    </div>
                  </div>
                  <div>
                    <SectionTitle>단짝 캐릭터</SectionTitle>
                    <div className="space-y-2">
                      <InfoRow label="유형">
                        {selected.survey.companionTypeLabel || selected.survey.companionType}
                      </InfoRow>
                      <InfoRow label="단짝 이름">{selected.survey.companionName || "-"}</InfoRow>
                      <InfoRow label="함께 등장하는 조연">
                        {(selected.survey.supportCast ?? []).length > 0 ? (
                          <ul className="grid gap-2">
                            {(selected.survey.supportCast ?? []).map((item, index) => {
                              const castName = item.name
                                ? `${item.role} ${item.name}`
                                : item.role;
                              return (
                                <li
                                  key={`${item.role}-${item.name}-${index}`}
                                  className="flex items-center gap-2.5 rounded-xl bg-stone/60 p-2 ring-1 ring-black/5"
                                >
                                  {item.photoUrl ? (
                                    <a
                                      href={item.photoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      title="조연 얼굴 사진 크게 보기"
                                      className="shrink-0"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={item.photoUrl}
                                        alt={`${castName} 조연 얼굴 사진`}
                                        className="h-11 w-11 rounded-lg object-cover ring-1 ring-black/10"
                                      />
                                    </a>
                                  ) : (
                                    <span
                                      aria-hidden="true"
                                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-lg ring-1 ring-black/5"
                                    >
                                      {item.emoji}
                                    </span>
                                  )}
                                  <span className="min-w-0">
                                    <span className="block truncate text-[12.5px] font-semibold text-ink">
                                      {item.emoji} {castName}
                                    </span>
                                    <span
                                      className={`block text-[11px] ${
                                        item.photoUrl
                                          ? "font-semibold text-coral-dark"
                                          : "text-ink-muted"
                                      }`}
                                    >
                                      {item.photoUrl
                                        ? "실제 얼굴 사진 첨부 ✓"
                                        : item.photoPath
                                        ? "조연 사진 URL 발급 실패"
                                        : "사진 없음"}
                                    </span>
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          "-"
                        )}
                      </InfoRow>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <SectionTitle>성격 · 취향 · 꿈</SectionTitle>
                    <div className="space-y-2.5">
                      <InfoRow label="성격">
                        {(selected.survey.personality ?? []).length > 0 ? (
                          <span className="flex flex-wrap gap-1.5">
                            {(selected.survey.personality ?? []).map((item) => (
                              <span key={item} className="rounded-full bg-stone px-2.5 py-0.5 text-[12px] font-semibold text-ink-soft">
                                {item}
                              </span>
                            ))}
                          </span>
                        ) : (
                          "-"
                        )}
                      </InfoRow>
                      <InfoRow label="좋아하는 소재">
                        {[...(selected.survey.interests ?? []), ...(selected.survey.interestCustom ? [selected.survey.interestCustom] : [])].join(", ") || "-"}
                      </InfoRow>
                      <InfoRow label="응원 습관">
                        {[selected.survey.habit, selected.survey.habitCustom].filter(Boolean).join(" / ") || "-"}
                      </InfoRow>
                      <InfoRow label="아이의 꿈">{selected.survey.dream || "-"}</InfoRow>
                      <InfoRow label="화풍">{selected.survey.artStyleLabel || selected.survey.artStyle}</InfoRow>
                      <InfoRow label="내레이션">{selected.survey.voice || "-"}</InfoRow>
                    </div>
                  </div>

                  <div>
                    <SectionTitle>3대 장르 · 언어 · 선물 제작권</SectionTitle>
                    <div className="space-y-2">
                      <InfoRow label="장르">
                        {selected.survey.genreLabel ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <span aria-hidden="true">
                              {orderGenre(selected.survey.genre)?.emoji ?? "🎬"}
                            </span>
                            {selected.survey.genreLabel}
                          </span>
                        ) : (
                          "미지정 (장르 도입 전 주문)"
                        )}
                      </InfoRow>
                      <InfoRow label="원클릭 프리셋">
                        {[selected.survey.heroPreset, selected.survey.eduPreset, selected.survey.storyPreset]
                          .filter(Boolean)
                          .join(" / ") || "-"}
                      </InfoRow>
                      {selected.survey.genre === "story" && (
                        <InfoRow label="재생 모드">
                          {selected.survey.storyMode
                            ? `${getStoryMode(selected.survey.storyMode).emoji} ${getStoryMode(selected.survey.storyMode).label}`
                            : "-"}
                        </InfoRow>
                      )}
                      <InfoRow label="영화 언어">
                        {selected.survey.languageLabel ||
                          (selected.survey.language
                            ? LANGUAGES.find((lang) => lang.id === selected.survey.language)?.label ?? selected.survey.language
                            : "-")}
                      </InfoRow>
                      <InfoRow label="선물 제작권">
                        {selected.survey.giftMode
                          ? `🎁 ${GIFT_VOUCHER_BADGE} 신청함 (사진은 나중에 제출)`
                          : "일반 주문"}
                      </InfoRow>
                    </div>
                  </div>

                  <div>
                    <SectionTitle>부모의 한마디 편지</SectionTitle>
                    {selected.survey.parentLetter ? (
                      <blockquote className="rounded-2xl border-l-4 border-coral/50 bg-coral/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-ink-soft">
                        {selected.survey.parentLetter}
                      </blockquote>
                    ) : (
                      <p className="text-[13px] text-ink-muted">작성된 편지가 없어요.</p>
                    )}
                  </div>
                </div>

                {/* package */}
                <div className="mt-6">
                  <SectionTitle>패키지 · 굿즈</SectionTitle>
                  <div className="space-y-2">
                    <InfoRow label="패키지">
                      {selected.pkg.packageName}
                      {selected.pkg.amount > 0 ? ` (${formatWon(selected.pkg.amount)})` : ""}
                    </InfoRow>
                    <InfoRow label="추가 굿즈">
                      {(selected.pkg.extraGoodsNames ?? []).length > 0
                        ? (selected.pkg.extraGoodsNames ?? []).join(", ")
                        : "없음"}
                    </InfoRow>
                    {selected.pkg.acrylicType && (
                      <InfoRow label="아크릴 유형">{selected.pkg.acrylicType}</InfoRow>
                    )}
                    <InfoRow label="지인 테스트">
                      {selected.pkg.testMode ? "신청함" : "일반 주문"}
                    </InfoRow>
                    {selected.pkg.testMode && (
                      <InfoRow label="지인 코드">{selected.pkg.couponCode || "-"}</InfoRow>
                    )}
                    <InfoRow label="결제 예정 금액">
                      <span className="font-serif text-base font-bold text-ink">
                        {selected.pkg.amount > 0 ? formatWon(selected.pkg.amount) : "0원 (무료)"}
                      </span>
                    </InfoRow>
                  </div>
                </div>

                {/* customer */}
                <div className="mt-6">
                  <SectionTitle>주문자 · 배송지</SectionTitle>
                  <div className="space-y-2">
                    <InfoRow label="주문자">{selected.customer.name || "-"}</InfoRow>
                    <InfoRow label="연락처">
                      <a href={`tel:${selected.customer.phone}`} className="text-coral-dark underline underline-offset-2">
                        {selected.customer.phone}
                      </a>
                    </InfoRow>
                    <InfoRow label="카카오톡 ID">{selected.customer.kakaoId || "-"}</InfoRow>
                    <InfoRow label="이메일">{selected.customer.email || "-"}</InfoRow>
                    <InfoRow label="주소">
                      {[selected.customer.postcode && `(${selected.customer.postcode})`, selected.customer.address]
                        .filter(Boolean)
                        .join(" ") || "-"}
                    </InfoRow>
                    <InfoRow label="배송 메모">{selected.customer.deliveryMemo || "-"}</InfoRow>
                  </div>
                </div>

                {/* admin note */}
                <div className="mt-6 border-t border-ink/[0.07] pt-5">
                  <SectionTitle>관리자 메모</SectionTitle>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="예: 12/19 캐릭터 시트 전달 완료 · 무드등 발주 예정"
                    className="input-field resize-none text-[13.5px] leading-relaxed"
                  />
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="text-[11.5px] text-ink-muted">{noteDraft.length}/500</span>
                    <button
                      type="button"
                      onClick={() => void handleSaveNote()}
                      disabled={savingNote}
                      className="btn-dark !px-5 !py-2.5 !text-[12.5px]"
                    >
                      {savingNote ? "저장 중..." : "메모 저장"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function AdminTopBar({
  onLogout,
  onRefresh,
  storage,
  loading = false,
}: {
  onLogout: (() => void) | null;
  onRefresh: (() => void) | null;
  storage: "supabase" | "local" | null;
  loading?: boolean;
}) {
  return (
    <header className="border-b border-ink/[0.06] bg-white/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-ink">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <path
                d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                fill="#F5C56B"
              />
              <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-lg font-bold tracking-tight text-ink">꿈결공방</span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
              Admin
            </span>
          </span>
        </Link>

        {onLogout && (
          <div className="flex items-center gap-2">
            {storage && (
              <span className="hidden rounded-full bg-stone px-3 py-1.5 text-[11px] font-semibold text-ink-soft sm:inline-flex">
                저장소: {storage === "supabase" ? "Supabase" : "로컬 임시"}
              </span>
            )}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition hover:border-ink/40 disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12a8 8 0 1 1 2.3 5.6" />
                  <path d="M4 19v-5h5" />
                </svg>
                새로고침
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-ink/15 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink-soft transition hover:border-coral/40 hover:text-coral-dark"
            >
              잠금
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
