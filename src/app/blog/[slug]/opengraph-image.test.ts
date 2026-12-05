import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const findFirst = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { blogPost: { findFirst } } }));

const { default: OpenGraphImage } = await import("./opengraph-image");

describe("블로그 OG 이미지 라우트", () => {
  const fetchSpy = vi.fn();

  beforeEach(() => {
    findFirst.mockReset();
    fetchSpy.mockReset();
    fetchSpy.mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchSpy);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    "https://abcxyz.supabase.co/storage/v1/object/public/blog-images/x/cover.png",
    "https://abcxyz.supabase.co/storage/v1/object/public/blog-images/x/cover.webp",
  ])("래스터 커버(%s)가 있어도 200 + image/png, 커버를 fetch하지 않는다", async (coverImageUrl) => {
    findFirst.mockResolvedValue({ title: "제목", excerpt: "요약", coverImageUrl });

    const res = await OpenGraphImage({ params: Promise.resolve({ slug: "blog-reopen" }) });
    await res.arrayBuffer();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    // next/og는 한글 글꼴을 fetch할 수 있으므로, 커버(Supabase) 주소 요청이 없는지만 확인한다
    const fetchedUrls = fetchSpy.mock.calls.map(([input]) => String(input instanceof Request ? input.url : input));
    expect(fetchedUrls.some((u) => u.includes("supabase.co"))).toBe(false);
    expect(findFirst.mock.calls[0][0].select).not.toHaveProperty("coverImageUrl");
  });
});
