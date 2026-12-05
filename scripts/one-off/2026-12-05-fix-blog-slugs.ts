/**
 * 회사 소식 2편의 자동 생성 slug를 의미 있는 영문 slug로 교체하는 일회성 스크립트.
 * - ID 기준 update, slug 외 필드는 변경하지 않음(updatedAt도 기존 값 유지)
 * - 사전 검증(현재 slug 일치, 새 slug 미사용)이 하나라도 실패하면 아무것도 바꾸지 않고 종료
 *
 * 확인만:  npx tsx scripts/one-off/2026-12-05-fix-blog-slugs.ts
 * 실행:    npx tsx scripts/one-off/2026-12-05-fix-blog-slugs.ts --apply
 */
import { config } from "dotenv";

config({ path: ".env" });

const CHANGES = [
  { id: "cmw7z2qvi000008l98sqfxwmb", from: "post-f661471d71", to: "blog-reopen" },
  { id: "cmw7z3ex6000007l6j5lhfggp", from: "3-ax-ax", to: "ax-check-and-brochure" },
] as const;

async function main() {
  const apply = process.argv.includes("--apply");
  const { prisma } = await import("../../src/lib/prisma");

  const problems: string[] = [];
  const current = new Map<string, Date>();

  for (const c of CHANGES) {
    const post = await prisma.blogPost.findUnique({
      where: { id: c.id },
      select: { id: true, slug: true, title: true, updatedAt: true },
    });
    if (!post) {
      problems.push(`${c.id}: 글 없음`);
      continue;
    }
    console.log(`[before] ${post.id} slug=${post.slug} title=${post.title}`);
    if (post.slug !== c.from) problems.push(`${c.id}: 현재 slug ${post.slug} ≠ 예상 ${c.from}`);
    current.set(c.id, post.updatedAt);

    const taken = await prisma.blogPost.findUnique({
      where: { slug: c.to },
      select: { id: true },
    });
    if (taken) problems.push(`${c.to}: 이미 사용 중(${taken.id})`);
  }

  if (problems.length > 0) {
    console.error("사전 검증 실패 — 변경하지 않음:\n  " + problems.join("\n  "));
    await prisma.$disconnect();
    process.exit(1);
  }

  if (!apply) {
    console.log("사전 검증 통과. 실제 변경은 --apply로 실행하세요.");
    await prisma.$disconnect();
    return;
  }

  await prisma.$transaction(
    CHANGES.map((c) =>
      prisma.blogPost.update({
        where: { id: c.id },
        data: { slug: c.to, updatedAt: current.get(c.id) },
      }),
    ),
  );

  for (const c of CHANGES) {
    const post = await prisma.blogPost.findUnique({
      where: { id: c.id },
      select: { slug: true, updatedAt: true },
    });
    console.log(`[after] ${c.id} slug=${post?.slug} updatedAt=${post?.updatedAt.toISOString()}`);
  }
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
