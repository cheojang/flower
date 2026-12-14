import { prisma } from "@/lib/db";

const IMG_PATH = /^\/api\/img\/([A-Za-z0-9_-]+)$/;

/** 업로드 사진(/api/img/<id>)이 더는 어느 상품에서도 쓰이지 않으면 DB에서 지웁니다. (용량 누적 방지) */
export async function deleteUnusedUpload(url: string | null | undefined): Promise<void> {
  const m = url ? IMG_PATH.exec(url) : null;
  if (!m) return;
  const stillUsed = await prisma.product.count({ where: { imageUrl: url! } });
  if (stillUsed === 0) {
    await prisma.uploadedImage.deleteMany({ where: { id: m[1] } });
  }
}
