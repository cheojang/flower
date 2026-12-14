"use client";

/** 관리자 API 호출. 로그인이 만료(401)되면 안내와 함께 로그인 화면으로 보냅니다. */
export async function adminFetch(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, init);
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/admin/login?expired=1";
  }
  return res;
}
