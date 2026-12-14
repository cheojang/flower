/** 외부 주소(관리자가 붙여넣은 URL)는 이미지 최적화 서버를 거치지 않고 그대로 표시합니다. */
export function imageOpts(src: string): { unoptimized: boolean } {
  return { unoptimized: !src.startsWith("/") };
}
