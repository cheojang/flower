"use client";

import { useEffect, useRef, useState } from "react";
import ImageUpload from "./ImageUpload";
import { adminFetch } from "@/lib/admin-fetch";

type Status = "ACTIVE" | "SOLD_OUT" | "HIDDEN";
type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  badge: string | null;
  isFeatured: boolean;
  status: Status;
  order: number;
  categoryId: string;
};
type Category = {
  id: string;
  name: string;
  slug: string;
  order: number;
  products: Product[];
};
type Toast = { text: string; undo?: () => void };
type Pending = { run: () => Promise<void>; timer: number };

const UNDO_MS = 7000;
const STATUS_LABEL: Record<Status, string> = {
  ACTIVE: "판매중",
  SOLD_OUT: "품절",
  HIDDEN: "숨김",
};

export default function SiteEditor({ initial }: { initial: Category[] }) {
  const [cats, setCats] = useState<Category[]>(initial);
  const [toast, setToast] = useState<Toast | null>(null);
  const [banner, setBanner] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [newCat, setNewCat] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const pending = useRef<Map<string, Pending>>(new Map());

  function notify(text = "저장됐어요", undo?: () => void, ms = 2200) {
    setToast({ text, undo });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), undo ? UNDO_MS : ms);
  }

  // 화면을 닫거나 이동해도 '삭제' 요청이 사라지지 않도록 마저 보냅니다.
  useEffect(() => {
    const flush = () => {
      pending.current.forEach((p) => {
        window.clearTimeout(p.timer);
        void p.run();
      });
      pending.current.clear();
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  // ── 상품 ──────────────────────────────
  function mapProduct(catId: string, id: string, fn: (p: Product) => Product) {
    setCats((cs) =>
      cs.map((c) =>
        c.id === catId ? { ...c, products: c.products.map((p) => (p.id === id ? fn(p) : p)) } : c
      )
    );
  }

  /** 저장. 실패하면 값을 원래대로 되돌리고 눈에 띄는 안내를 띄웁니다. */
  async function patchProduct(catId: string, id: string, patch: Partial<Product>): Promise<boolean> {
    const prev = cats.find((c) => c.id === catId)?.products.find((p) => p.id === id);
    if (!prev) return false;
    const rollback = Object.fromEntries(
      (Object.keys(patch) as (keyof Product)[]).map((k) => [k, prev[k]])
    ) as Partial<Product>;

    mapProduct(catId, id, (p) => ({ ...p, ...patch }));
    try {
      const res = await adminFetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setBanner("");
        notify("✓ 저장됐어요");
        return true;
      }
      const d = await res.json().catch(() => ({}));
      mapProduct(catId, id, (p) => ({ ...p, ...rollback }));
      setBanner(`저장되지 않았어요. 값을 원래대로 돌려놨어요. ${d.error ?? "잠시 후 다시 해주세요."}`);
    } catch {
      mapProduct(catId, id, (p) => ({ ...p, ...rollback }));
      setBanner("저장되지 않았어요. 인터넷 연결을 확인하고 다시 해주세요.");
    }
    return false;
  }

  async function addProduct(catId: string) {
    const res = await adminFetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "새 상품", price: 0, imageUrl: "", categoryId: catId }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      return setBanner(d.error ?? "상품을 만들지 못했어요. 다시 눌러주세요.");
    }
    const created: Product = await res.json();
    setCats((cs) =>
      cs.map((c) => (c.id === catId ? { ...c, products: [...c.products, created] } : c))
    );
    notify("새 상품이 만들어졌어요. 사진·이름·가격을 적고 '판매중'으로 바꾸면 손님에게 보여요.", undefined, 6000);
  }

  /** 삭제: 화면에서는 바로 사라지고, 7초 안에 '되돌리기'를 누르지 않으면 실제로 지웁니다. */
  function deleteProduct(catId: string, p: Product) {
    const index = cats.find((c) => c.id === catId)?.products.findIndex((x) => x.id === p.id) ?? 0;
    setCats((cs) =>
      cs.map((c) => (c.id === catId ? { ...c, products: c.products.filter((x) => x.id !== p.id) } : c))
    );
    const key = `p:${p.id}`;
    const restore = () =>
      setCats((cs) =>
        cs.map((c) => {
          if (c.id !== catId) return c;
          const list = [...c.products];
          list.splice(Math.min(index, list.length), 0, p);
          return { ...c, products: list };
        })
      );
    const run = async () => {
      const res = await adminFetch(`/api/admin/products/${p.id}`, { method: "DELETE", keepalive: true }).catch(
        () => null
      );
      if (!res || !res.ok) {
        restore();
        setBanner(`'${p.name}' 상품을 지우지 못해서 다시 보여드려요.`);
      }
    };
    schedule(key, run, () => {
      restore();
      notify("삭제를 취소했어요");
    }, `'${p.name}' 상품을 지웠어요`);
  }

  function schedule(key: string, run: () => Promise<void>, undo: () => void, text: string) {
    const timer = window.setTimeout(() => {
      pending.current.delete(key);
      void run();
    }, UNDO_MS);
    pending.current.set(key, { run, timer });
    notify(
      text,
      () => {
        window.clearTimeout(timer);
        pending.current.delete(key);
        undo();
      },
      UNDO_MS
    );
  }

  // ── 카테고리(메뉴) ────────────────────
  async function renameCategory(id: string, name: string) {
    const prev = cats.find((c) => c.id === id)?.name;
    setCats((cs) => cs.map((c) => (c.id === id ? { ...c, name } : c)));
    const res = await adminFetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }).catch(() => null);
    if (res?.ok) return notify("✓ 저장됐어요");
    setCats((cs) => cs.map((c) => (c.id === id ? { ...c, name: prev ?? c.name } : c)));
    setBanner("메뉴 이름이 저장되지 않아서 원래대로 돌려놨어요.");
  }

  async function addCategory() {
    const name = newCat.trim();
    if (!name) return;
    const res = await adminFetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, order: cats.length + 1 }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      return setBanner(d.error ?? "메뉴를 만들지 못했어요.");
    }
    const created = await res.json();
    setCats((cs) => [...cs, { ...created, products: [] }]);
    setNewCat("");
    setAddingCat(false);
    notify("메뉴가 추가됐어요");
  }

  function deleteCategory(c: Category) {
    const n = c.products.length;
    const ok = confirm(
      n > 0
        ? `'${c.name}' 메뉴를 지우면 안에 있는 상품 ${n}개도 함께 지워져요.\n정말 지울까요? (지운 뒤 7초 안에는 되돌릴 수 있어요)`
        : `'${c.name}' 메뉴를 지울까요?`
    );
    if (!ok) return;
    const index = cats.findIndex((x) => x.id === c.id);
    setCats((cs) => cs.filter((x) => x.id !== c.id));
    const restore = () =>
      setCats((cs) => {
        const list = [...cs];
        list.splice(Math.min(index, list.length), 0, c);
        return list;
      });
    schedule(
      `c:${c.id}`,
      async () => {
        const res = await adminFetch(`/api/admin/categories/${c.id}`, { method: "DELETE", keepalive: true }).catch(
          () => null
        );
        if (!res || !res.ok) {
          restore();
          setBanner(`'${c.name}' 메뉴를 지우지 못해서 다시 보여드려요.`);
        }
      },
      () => {
        restore();
        notify("삭제를 취소했어요");
      },
      `'${c.name}' 메뉴를 지웠어요`
    );
  }

  return (
    <div>
      {banner && (
        <div
          role="alert"
          className="sticky top-2 z-40 mb-5 flex items-start gap-3 rounded-2xl border-2 border-rose-deep bg-white p-4 text-lg font-medium text-rose-deep shadow-soft-lg"
        >
          <span className="flex-1">⚠️ {banner}</span>
          <button
            onClick={() => setBanner("")}
            className="min-h-[44px] shrink-0 rounded-xl px-3 text-base text-ink-soft"
          >
            닫기
          </button>
        </div>
      )}

      {/* 안내 바 */}
      <div className="mb-8 rounded-3xl bg-sage-light/70 p-5 text-center">
        <p className="font-serif text-xl text-ink">🎨 사이트 편집 모드</p>
        <p className="mt-2 text-base leading-relaxed text-ink-soft">
          사진·이름·가격을 눌러서 바꾸면 자동으로 저장돼요.
          <br />
          꽃이 떨어지면 <b className="text-ink">품절</b>을 눌러주세요.
          지우지 않아도 손님 화면에 &lsquo;품절&rsquo;로 보여요.
        </p>
      </div>

      {cats.map((cat) => (
        <section key={cat.id} className="mb-14">
          {/* 카테고리 헤더 */}
          <div className="mb-5 flex items-center gap-3 border-b border-rose-light pb-3">
            <input
              defaultValue={cat.name}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v && v !== cat.name) renameCategory(cat.id, v);
                else e.target.value = cat.name;
              }}
              className="min-w-0 flex-1 bg-transparent font-serif text-2xl text-ink outline-none focus:border-b focus:border-rose-deep"
              aria-label="메뉴 이름"
            />
            <span className="shrink-0 text-base text-ink-soft">상품 {cat.products.length}</span>
            <button
              onClick={() => deleteCategory(cat)}
              aria-label={`${cat.name} 메뉴 지우기`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rose-deep/40 text-rose-deep transition hover:bg-rose-light"
            >
              <MinusIcon />
            </button>
          </div>

          {/* 상품 그리드 */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {cat.products.map((p) => (
              <ProductEditor
                key={p.id}
                product={p}
                onPatch={(patch) => patchProduct(cat.id, p.id, patch)}
                onDelete={() => deleteProduct(cat.id, p)}
                onWarn={setBanner}
              />
            ))}

            {/* 상품 추가 카드 */}
            <button
              onClick={() => addProduct(cat.id)}
              className="flex min-h-[200px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-rose-deep/40 text-rose-deep transition hover:border-rose-deep hover:bg-rose-light/40 sm:aspect-[4/5]"
            >
              <PlusIcon big />
              <span className="mt-2 text-lg font-medium">상품 추가</span>
            </button>
          </div>
        </section>
      ))}

      {/* 메뉴(카테고리) 추가 */}
      <div className="mt-6 border-t border-rose-light pt-8">
        {addingCat ? (
          <div className="flex flex-wrap items-center gap-3">
            <input
              autoFocus
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCategory()}
              placeholder="새 메뉴 이름 (예: 드라이플라워)"
              className="flex-1 rounded-2xl border border-rose-light bg-cream px-4 py-3 text-lg text-ink outline-none focus:border-rose-deep"
            />
            <button onClick={addCategory} className="btn-primary">
              추가
            </button>
            <button onClick={() => setAddingCat(false)} className="btn-ghost">
              취소
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddingCat(true)}
            className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-sage-deep/50 text-sage-deep transition hover:border-sage-deep hover:bg-sage-light/40"
          >
            <PlusIcon />
            <span className="text-lg font-medium">메뉴(카테고리) 추가</span>
          </button>
        )}
      </div>

      {/* 알림 (되돌리기 버튼 포함) */}
      <div
        role="status"
        className={`fixed bottom-24 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-base text-white shadow-soft-lg transition-all ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <span className="flex-1">{toast?.text}</span>
        {toast?.undo && (
          <button
            onClick={() => {
              toast.undo?.();
              setToast(null);
            }}
            className="min-h-[44px] shrink-0 rounded-xl bg-white px-4 text-base font-semibold text-ink"
          >
            되돌리기
          </button>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// 상품 카드 (인라인 편집)
// ──────────────────────────────────────────────
function ProductEditor({
  product,
  onPatch,
  onDelete,
  onWarn,
}: {
  product: Product;
  onPatch: (patch: Partial<Product>) => Promise<boolean>;
  onDelete: () => void;
  onWarn: (msg: string) => void;
}) {
  const [imgPanel, setImgPanel] = useState(false);
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));

  // 저장 실패로 값이 되돌려지면 입력칸도 함께 되돌립니다.
  useEffect(() => setName(product.name), [product.name]);
  useEffect(() => setPrice(String(product.price)), [product.price]);

  const hidden = product.status === "HIDDEN";

  function commitPrice() {
    const digits = price.replace(/[^\d]/g, "");
    const n = Number(digits);
    if (digits === "" || n < 1) {
      setPrice(String(product.price));
      if (!hidden || digits !== "") onWarn("가격은 1원 이상으로 적어주세요. 원래 가격으로 돌려놨어요.");
      return;
    }
    if (n !== product.price) void onPatch({ price: n });
    else setPrice(String(n));
  }

  function changeStatus(status: Status) {
    if (status === product.status) return;
    if (status !== "HIDDEN" && product.price < 1) {
      return onWarn("가격을 먼저 적어주세요. 가격이 0원이면 손님에게 보여줄 수 없어요.");
    }
    void onPatch({ status });
  }

  return (
    <div className={`relative ${hidden ? "opacity-90" : ""}`}>
      {/* 삭제 버튼 */}
      <button
        onClick={onDelete}
        aria-label={`${product.name} 지우기`}
        className="absolute -right-2 -top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-rose-deep shadow-soft ring-1 ring-rose-deep/30 transition hover:bg-rose-deep hover:text-white"
      >
        <MinusIcon />
      </button>

      {/* 이미지 */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-rose-light/40 shadow-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl || "/placeholder.svg"}
          alt={product.name}
          className={`h-full w-full object-cover ${hidden || product.status === "SOLD_OUT" ? "opacity-50" : ""}`}
        />
        <button
          onClick={() => setImgPanel(true)}
          className="absolute bottom-3 right-3 min-h-[44px] rounded-full bg-white/95 px-4 text-base font-medium text-ink shadow-soft"
        >
          📷 사진 바꾸기
        </button>

        {hidden && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1.5 text-sm font-semibold text-white">
            👁 손님에게 안 보여요
          </span>
        )}
        {product.status === "SOLD_OUT" && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-deep px-3 py-1.5 text-sm font-semibold text-white">
            품절
          </span>
        )}
      </div>

      {/* 사진 변경 창 */}
      {imgPanel && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 sm:items-center sm:p-6"
          onClick={() => setImgPanel(false)}
        >
          <div
            className="w-full max-w-md rounded-t-4xl bg-cream p-6 shadow-soft-lg sm:rounded-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 font-serif text-xl text-ink">{product.name} 사진 바꾸기</h3>
            <ImageUpload
              value={product.imageUrl}
              onUploaded={(url) => {
                void onPatch({ imageUrl: url });
                setImgPanel(false);
              }}
            />
            <button
              onClick={() => setImgPanel(false)}
              className="mt-5 min-h-[48px] w-full rounded-2xl border border-rose-deep/30 text-base text-ink"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 px-1">
        <label className="sr-only" htmlFor={`n-${product.id}`}>
          상품 이름
        </label>
        <input
          id={`n-${product.id}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            const v = name.trim();
            if (v && v !== product.name) void onPatch({ name: v });
            else setName(product.name);
          }}
          className="w-full border-b border-rose-light bg-transparent py-1 text-xl font-medium text-ink outline-none focus:border-rose-deep"
        />

        <div className="mt-2 flex items-center gap-2">
          <label className="sr-only" htmlFor={`p-${product.id}`}>
            가격(원)
          </label>
          <input
            id={`p-${product.id}`}
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))}
            onBlur={commitPrice}
            className="w-32 border-b border-rose-light bg-transparent py-1 font-serif text-xl text-ink outline-none focus:border-rose-deep"
          />
          <span className="font-serif text-xl text-ink">원</span>
        </div>

        {/* 판매 상태 (판매중 / 품절 / 숨김) */}
        <div role="group" aria-label="판매 상태" className="mt-3 grid grid-cols-3 gap-2">
          {(["ACTIVE", "SOLD_OUT", "HIDDEN"] as Status[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={product.status === s}
              onClick={() => changeStatus(s)}
              className={`min-h-[48px] rounded-2xl text-base font-medium transition ${
                product.status === s
                  ? s === "ACTIVE"
                    ? "bg-sage-deep text-white"
                    : s === "SOLD_OUT"
                    ? "bg-rose-deep text-white"
                    : "bg-ink text-white"
                  : "border border-rose-deep/30 bg-white text-ink"
              }`}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
        {hidden && (
          <p className="mt-2 text-sm text-ink-soft">
            사진·이름·가격을 다 적은 뒤 <b>판매중</b>을 눌러야 손님에게 보여요.
          </p>
        )}

        {/* 옵션: 뱃지 / 추천 */}
        <div className="mt-3 flex items-center gap-2">
          <label className="sr-only" htmlFor={`b-${product.id}`}>
            표시 딱지
          </label>
          <input
            id={`b-${product.id}`}
            defaultValue={product.badge ?? ""}
            key={product.badge ?? ""}
            onBlur={(e) => {
              const v = e.target.value.trim();
              if (v !== (product.badge ?? "")) void onPatch({ badge: v });
            }}
            placeholder="딱지 (예: 인기)"
            className="min-h-[44px] w-28 rounded-full border border-rose-light bg-white/70 px-3 text-base text-ink outline-none focus:border-rose-deep"
          />
          <button
            onClick={() => onPatch({ isFeatured: !product.isFeatured })}
            aria-pressed={product.isFeatured}
            className={`min-h-[44px] rounded-full px-4 text-base font-medium transition ${
              product.isFeatured
                ? "bg-rose-deep text-white"
                : "border border-rose-deep/40 text-ink hover:bg-rose-light"
            }`}
          >
            ★ 첫 화면에 보이기
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 아이콘 ──
function PlusIcon({ big = false }: { big?: boolean }) {
  const s = big ? 28 : 18;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function MinusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M5 12h14" />
    </svg>
  );
}
