import { prisma } from "@/lib/prisma";
import {
  createOgImageResponse,
  OG_CONTENT_TYPE,
  OG_SIZE,
} from "@/lib/og-image";

export const runtime = "nodejs";

type PageProps = { params: Promise<{ slug: string }> };

// [홍보팀] 글 제목을 반영한 동적 alt 텍스트를 만들기 위해 정적 alt export 대신 generateImageMetadata를 사용한다.
export async function generateImageMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true },
  });

  return [
    {
      id: "og",
      alt: post?.title ?? "CoreDXI 블로그",
      size: OG_SIZE,
      contentType: OG_CONTENT_TYPE,
    },
  ];
}

// [홍보팀] 링크 미리보기(카톡·SNS)는 커버 이미지와 관계없이 항상 네이비 기본 템플릿(로고·"블로그"·제목·요약)으로 만든다.
// 커버에 제목이 이미 들어 있으면 글자가 두 겹으로 보이고, WebP 등 형식 문제로 500이 나던 것도 함께 막는다(2026-12-06 A안).
// 커버는 블로그 목록·상세 화면에서만 쓰인다.
export default async function OpenGraphImage({ params }: PageProps) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true },
  });

  return createOgImageResponse({
    badge: "블로그",
    title: post?.title ?? "CoreDXI 블로그",
    subtitle: post?.excerpt ?? "CoreDXI 소식·인사이트·고객 사례",
  });
}
