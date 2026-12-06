import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath }));
const gateMock = { requireBlogEditor: vi.fn() };
vi.mock("@/lib/require-blog-editor", () => gateMock);

const prismaMock = {
  blogCategory: { findUnique: vi.fn() },
  blogPost: { findUnique: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
};
vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

const { saveBlogPost, isBlogSlugAvailable } = await import("./actions");

const content = { type: "doc", content: [] };
const base = { title: "블로그 재오픈 안내", categoryId: "cat1", excerpt: "", content, status: "DRAFT" as const };
const existingDraft = {
  id: "p1",
  slug: "old-slug",
  status: "DRAFT",
  publishedAt: null,
  category: { slug: "company-news" },
};

beforeEach(() => {
  vi.clearAllMocks();
  gateMock.requireBlogEditor.mockResolvedValue({ ok: true });
  prismaMock.blogCategory.findUnique.mockResolvedValue({ id: "cat1", slug: "company-news" });
  prismaMock.blogPost.findFirst.mockResolvedValue(null);
  prismaMock.blogPost.findUnique.mockResolvedValue(null);
  prismaMock.blogPost.create.mockImplementation(async ({ data }: { data: { slug: string } }) => ({ id: "new1", slug: data.slug }));
  prismaMock.blogPost.update.mockResolvedValue({});
});

describe("saveBlogPost — 새 글 slug", () => {
  it("비어 있으면 기존처럼 제목에서 자동 생성", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue(null);
    const res = await saveBlogPost({ ...base, title: "AI Tools Review", slug: "  " });
    expect(res.success).toBe(true);
    expect(res.slug).toBe("ai-tools-review");
  });

  it("직접 입력값은 정규화 후 사용", async () => {
    const res = await saveBlogPost({ ...base, slug: " Case AX_Strategy " });
    expect(res.success).toBe(true);
    expect(prismaMock.blogPost.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ slug: "case-ax-strategy" }),
    });
  });

  it("다른 글과 겹치면 저장하지 않음(자동 번호 없음)", async () => {
    prismaMock.blogPost.findFirst.mockResolvedValue({ id: "other" });
    const res = await saveBlogPost({ ...base, slug: "blog-reopen" });
    expect(res).toMatchObject({ success: false, message: "이미 사용 중인 주소입니다." });
    expect(prismaMock.blogPost.create).not.toHaveBeenCalled();
  });

  it("형식·예약어 오류는 저장하지 않음", async () => {
    for (const slug of ["사례", "a", "category", "-x-"]) {
      expect((await saveBlogPost({ ...base, slug })).success).toBe(false);
    }
    expect(prismaMock.blogPost.create).not.toHaveBeenCalled();
  });

  it("유니크 제약 위반(동시 저장)도 중복 메시지", async () => {
    prismaMock.blogPost.create.mockRejectedValue(Object.assign(new Error("dup"), { code: "P2002" }));
    const res = await saveBlogPost({ ...base, slug: "case-ax" });
    expect(res).toMatchObject({ success: false, message: "이미 사용 중인 주소입니다." });
  });
});

describe("saveBlogPost — 기존 글 slug", () => {
  it("임시저장 글은 주소 변경 가능, 옛·새 경로 모두 재검증", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue(existingDraft);
    const res = await saveBlogPost({ ...base, id: "p1", slug: "new-slug" });
    expect(res).toMatchObject({ success: true, slug: "new-slug" });
    expect(prismaMock.blogPost.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: expect.objectContaining({ slug: "new-slug" }),
    });
    expect(revalidatePath).toHaveBeenCalledWith("/blog/old-slug");
    expect(revalidatePath).toHaveBeenCalledWith("/blog/new-slug");
  });

  it("비워 두면 기존 주소 유지", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue(existingDraft);
    const res = await saveBlogPost({ ...base, id: "p1", slug: "" });
    expect(res).toMatchObject({ success: true, slug: "old-slug" });
    expect(prismaMock.blogPost.update.mock.calls[0][0].data).not.toHaveProperty("slug");
  });

  it("발행된 글은 주소 변경 거부", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue({ ...existingDraft, status: "PUBLISHED" });
    const res = await saveBlogPost({ ...base, id: "p1", slug: "new-slug", status: "PUBLISHED" });
    expect(res.success).toBe(false);
    expect(res.message).toContain("발행");
    expect(prismaMock.blogPost.update).not.toHaveBeenCalled();
  });

  it("발행된 글도 같은 주소를 그대로 보내면 정상 저장", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue({ ...existingDraft, status: "PUBLISHED" });
    const res = await saveBlogPost({ ...base, id: "p1", slug: "old-slug", status: "PUBLISHED" });
    expect(res.success).toBe(true);
  });

  it("임시저장 글의 새 주소가 다른 글과 겹치면 거부", async () => {
    prismaMock.blogPost.findUnique.mockResolvedValue(existingDraft);
    prismaMock.blogPost.findFirst.mockResolvedValue({ id: "other" });
    const res = await saveBlogPost({ ...base, id: "p1", slug: "blog-reopen" });
    expect(res).toMatchObject({ success: false, message: "이미 사용 중인 주소입니다." });
  });
});

describe("isBlogSlugAvailable", () => {
  it("자기 글은 제외하고 확인", async () => {
    await isBlogSlugAvailable("case-ax", "p1");
    expect(prismaMock.blogPost.findFirst).toHaveBeenCalledWith({
      where: { slug: "case-ax", id: { not: "p1" } },
      select: { id: true },
    });
  });
  it("형식 오류는 사용 불가", async () => {
    expect(await isBlogSlugAvailable("사례")).toEqual({ available: false });
    expect(prismaMock.blogPost.findFirst).not.toHaveBeenCalled();
  });
  it("권한 없으면 사용 불가", async () => {
    gateMock.requireBlogEditor.mockResolvedValue({ ok: false, message: "권한 없음" });
    expect(await isBlogSlugAvailable("case-ax")).toEqual({ available: false });
  });
});
