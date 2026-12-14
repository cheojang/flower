"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * 링크를 누르면 즉시 상단 막대를 보여 '눌렸다'는 피드백을 줍니다.
 * (이전의 app/loading.tsx 는 응답을 먼저 내보내서 없는 페이지도 HTTP 200 으로 나가는 문제(soft 404)가 있어 대체)
 */
export default function NavProgress() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  useEffect(() => setBusy(false), [pathname]);

  useEffect(() => {
    let safety: number | undefined;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // 같은 페이지(해시·쿼리만 변경)
      setBusy(true);
      window.clearTimeout(safety);
      safety = window.setTimeout(() => setBusy(false), 8000);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(safety);
    };
  }, []);

  if (!busy) return null;
  return (
    <div role="progressbar" aria-label="불러오는 중" className="fixed inset-x-0 top-0 z-[200] h-1.5 overflow-hidden bg-rose-light">
      <div className="h-full w-1/3 animate-[nav-progress_1s_ease-in-out_infinite] bg-rose-deep" />
    </div>
  );
}
