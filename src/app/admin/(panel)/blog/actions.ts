"use server";

/**
 * [홍보팀/개발팀] 블로그 글 저장 — BlockNote/Tiptap JSON(`content`) + 임시저장(DRAFT) / 발행(PUBLISHED).
 */

import { revalidatePath } from "next/cache";
import type { BlogPostStatus, Prisma } from "@/generated/prisma/client";
import { getSlugInputError, normalizeSlugInput, uniqueSlug } from "@/lib/blog-slug";
import { prisma } from "@/lib/prisma";
import { requireBlogEditor } from "@/lib/require-blog-editor";
import type { BlogPostContent } from "@/types/blocknote";

async function revalidateBlogPaths(categorySlug?: string, postSlug?: string) {
  revalidatePath("/blog");
  if (categorySlug) revalidatePath(`/blog/category/${categorySlug}`);
  if (postSlug) revalidatePath(`/blog/${postSlug}`);
  revalidatePath("/admin/blog");
}

export type SaveBlogPostInput = {
  id?: string;
  title: string;
  categoryId: string;
  excerpt: string;
  coverImageUrl?: string | null;
  content: BlogPostContent;
  status: BlogPostStatus;
  /** 직접 입력한 주소(선택). 비우면 새 글은 자동 생성, 기존 글은 유지 */
  slug?: string;
};

const SLUG_TAKEN_MESSAGE = "이미 사용 중인 주소입니다.";
const PUBLISHED_SLUG_LOCKED_MESSAGE =
  "발행된 글의 주소는 바꿀 수 없습니다. 변경이 필요하면 개발 요청(리다이렉트 함께 추가)해 주세요.";

async function isSlugTakenByOther(slug: string, excludeId?: string): Promise<boolean> {
  const row = await prisma.blogPost.findFirst({
    where: excludeId ? { slug, id: { not: excludeId } } : { slug },
    select: { id: true },
  });
  return row !== null;
}

function isUniqueViolation(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: unknown }).code === "P2002";
}

/** 에디터 입력 중 주소 중복 확인용. 형식 오류·권한 없음은 사용 불가로 응답 */
export async function isBlogSlugAvailable(
  slug: string,
  excludeId?: string
): Promise<{ available: boolean }> {
  const gate = await requireBlogEditor();
  if (!gate.ok) return { available: false };
  const normalized = normalizeSlugInput(slug.trim());
  if (getSlugInputError(normalized)) return { available: false };
  return { available: !(await isSlugTakenByOther(normalized, excludeId)) };
}

function normalizeCoverImageUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  if (!trimmed.startsWith("https://")) {
    return null;
  }
  return trimmed;
}

function validateCoverImageUrl(url: string | null): string | null {
  if (!url) return null;
  const isBlogStorage = url.includes("/storage/v1/object/public/blog-images/");
  if (isBlogStorage || url.startsWith("https://")) return url;
  return null;
}

export async function saveBlogPost(
  input: SaveBlogPostInput
): Promise<{ success: boolean; message: string; id?: string; slug?: string }> {
  const gate = await requireBlogEditor();
  if (!gate.ok) return { success: false, message: gate.message };

  const title = input.title.trim();
  if (!title) return { success: false, message: "제목을 입력해 주세요." };

  if (!input.categoryId) {
    return { success: false, message: "주제를 선택해 주세요." };
  }

  const category = await prisma.blogCategory.findUnique({
    where: { id: input.categoryId },
    select: { id: true, slug: true },
  });
  if (!category) return { success: false, message: "선택한 주제를 찾을 수 없습니다." };

  const excerpt = input.excerpt.trim() || null;
  const contentJson = JSON.parse(JSON.stringify(input.content)) as Prisma.InputJsonValue;
  const coverImageUrl = validateCoverImageUrl(
    normalizeCoverImageUrl(input.coverImageUrl)
  );
  if (input.coverImageUrl?.trim() && !coverImageUrl) {
    return { success: false, message: "썸네일 URL 형식이 올바르지 않습니다." };
  }

  const requestedSlug = normalizeSlugInput(input.slug?.trim() ?? "");
  if (requestedSlug) {
    const slugError = getSlugInputError(requestedSlug);
    if (slugError) return { success: false, message: slugError };
  }

  try {
    if (input.id) {
      const existing = await prisma.blogPost.findUnique({
        where: { id: input.id },
        include: { category: { select: { slug: true } } },
      });
      if (!existing) return { success: false, message: "글을 찾을 수 없습니다." };

      const slugChanged = Boolean(requestedSlug) && requestedSlug !== existing.slug;
      if (slugChanged) {
        if (existing.status === "PUBLISHED") {
          return { success: false, message: PUBLISHED_SLUG_LOCKED_MESSAGE };
        }
        if (await isSlugTakenByOther(requestedSlug, existing.id)) {
          return { success: false, message: SLUG_TAKEN_MESSAGE };
        }
      }
      const nextSlug = slugChanged ? requestedSlug : existing.slug;

      const publishedAt =
        input.status === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : null;

      await prisma.blogPost.update({
        where: { id: input.id },
        data: {
          title,
          categoryId: category.id,
          excerpt,
          coverImageUrl,
          content: contentJson,
          status: input.status,
          publishedAt,
          ...(slugChanged ? { slug: nextSlug } : {}),
        },
      });

      await revalidateBlogPaths(category.slug, nextSlug);
      if (slugChanged) await revalidateBlogPaths(undefined, existing.slug);
      if (existing.category.slug !== category.slug) {
        await revalidateBlogPaths(existing.category.slug);
      }

      return {
        success: true,
        message: "저장되었습니다.",
        id: existing.id,
        slug: nextSlug,
      };
    }

    let slug: string;
    if (requestedSlug) {
      if (await isSlugTakenByOther(requestedSlug)) {
        return { success: false, message: SLUG_TAKEN_MESSAGE };
      }
      slug = requestedSlug;
    } else {
      slug = await uniqueSlug(title, async (s) => {
        const row = await prisma.blogPost.findUnique({ where: { slug: s } });
        return row !== null;
      });
    }

    const created = await prisma.blogPost.create({
      data: {
        slug,
        title,
        categoryId: category.id,
        excerpt,
        coverImageUrl,
        content: contentJson,
        status: input.status,
        publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      },
    });

    await revalidateBlogPaths(category.slug, created.slug);
    return {
      success: true,
      message:
        input.status === "PUBLISHED" ? "발행되었습니다." : "임시저장되었습니다.",
      id: created.id,
      slug: created.slug,
    };
  } catch (e) {
    if (requestedSlug && isUniqueViolation(e)) {
      return { success: false, message: SLUG_TAKEN_MESSAGE };
    }
    console.error("[saveBlogPost]", e);
    return { success: false, message: "저장 중 오류가 발생했습니다." };
  }
}

export async function deleteBlogPost(
  id: string
): Promise<{ success: boolean; message: string }> {
  const gate = await requireBlogEditor();
  if (!gate.ok) return { success: false, message: gate.message };

  try {
    const existing = await prisma.blogPost.findUnique({
      where: { id },
      include: { category: { select: { slug: true } } },
    });
    if (!existing) return { success: false, message: "글을 찾을 수 없습니다." };

    await prisma.blogPost.delete({ where: { id } });
    await revalidateBlogPaths(existing.category.slug, existing.slug);
    return { success: true, message: "삭제되었습니다." };
  } catch (e) {
    console.error("[deleteBlogPost]", e);
    return { success: false, message: "삭제 중 오류가 발생했습니다." };
  }
}
