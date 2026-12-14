import { prisma } from "@/lib/db";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

// 업로드된 사진은 수정되지 않으므로(새로 올리면 새 id) CDN에 1년 캐시
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const img = await prisma.uploadedImage.findUnique({
    where: { id: id },
    select: { data: true, mime: true },
  });
  if (!img || !ALLOWED.has(img.mime)) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
