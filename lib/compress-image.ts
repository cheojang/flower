"use client";

const MAX_EDGE = 1600;
const MAX_BYTES = 3.5 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/** 휴대폰 사진(수 MB)을 업로드 전에 긴 변 1600px JPEG로 줄입니다. 브라우저가 EXIF 회전을 반영해 그립니다. */
export async function compressImage(file: File): Promise<Blob> {
  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    throw new Error("이 사진은 열 수 없어요. 다른 사진을 골라주세요.");
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("사진을 처리할 수 없어요.");
  ctx.fillStyle = "#ffffff"; // 투명 PNG가 JPEG 변환 시 검게 되지 않도록
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  for (const q of [0.85, 0.75, 0.6]) {
    const blob = await toBlob(canvas, q);
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error("사진이 너무 커요. 다른 사진을 골라주세요.");
}
