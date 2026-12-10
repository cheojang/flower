"use client";

import { useRef, useState } from "react";
import { compressImage } from "@/lib/compress-image";

/** 큰 버튼 두 개(사진 찍기 / 앨범에서 고르기)로 사진을 올리고, 완료되면 URL을 돌려줍니다. */
export default function ImageUpload({
  value,
  onUploaded,
}: {
  value: string;
  onUploaded: (url: string) => void;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "working" | "done">("idle");
  const [error, setError] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");

  async function handle(file: File | undefined) {
    if (!file) return;
    setError("");
    setStatus("working");
    try {
      const blob = await compressImage(file);
      const fd = new FormData();
      fd.append("file", blob, "photo.jpg");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "사진을 올리지 못했어요. 다시 해주세요.");
      onUploaded(d.url);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "사진을 올리지 못했어요.");
      setStatus("idle");
    } finally {
      if (cameraRef.current) cameraRef.current.value = "";
      if (albumRef.current) albumRef.current.value = "";
    }
  }

  const working = status === "working";
  const bigBtn =
    "flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-base font-medium transition disabled:opacity-50";

  return (
    <div>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value || "/placeholder.svg"}
          alt="현재 사진"
          className="h-24 w-24 shrink-0 rounded-2xl bg-rose-light/40 object-cover"
        />
        <p className="text-base text-ink">
          {working
            ? "사진 올리는 중이에요…"
            : status === "done"
            ? "✓ 사진이 바뀌었어요"
            : value
            ? "지금 사진이에요"
            : "아직 사진이 없어요"}
        </p>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={working}
          onClick={() => cameraRef.current?.click()}
          className={`${bigBtn} bg-rose-deep text-white`}
        >
          📷 사진 찍기
        </button>
        <button
          type="button"
          disabled={working}
          onClick={() => albumRef.current?.click()}
          className={`${bigBtn} border-2 border-rose-deep/40 bg-white text-ink`}
        >
          🖼 앨범에서 고르기
        </button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
      <input
        ref={albumRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />

      {error && <p className="mt-2 text-base font-medium text-rose-deep">{error}</p>}

      <button
        type="button"
        onClick={() => {
          setUrlDraft(value);
          setShowUrl((v) => !v);
        }}
        className="mt-3 text-sm text-ink-soft underline"
      >
        사진 주소로 넣기 (잘 모르시면 안 쓰셔도 돼요)
      </button>
      {showUrl && (
        <div className="mt-2 flex gap-2">
          <input
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://..."
            className="min-w-0 flex-1 rounded-xl border border-rose-light bg-white px-3 py-2 text-sm text-ink outline-none focus:border-rose-deep"
          />
          <button
            type="button"
            onClick={() => {
              onUploaded(urlDraft.trim());
              setShowUrl(false);
            }}
            className="rounded-xl bg-ink px-3 text-sm text-white"
          >
            적용
          </button>
        </div>
      )}
    </div>
  );
}
