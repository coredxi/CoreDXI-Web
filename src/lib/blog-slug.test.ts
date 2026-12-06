import { describe, expect, it } from "vitest";
import { blogRefCode } from "@/lib/ax-check/ref";
import {
  getSlugInputError,
  isValidSlug,
  normalizeSlugInput,
  RESERVED_BLOG_SLUGS,
  SLUG_MAX_LENGTH,
  slugifyTitle,
  slugifyTitleBase,
  slugNeedsManualInput,
  uniqueSlug,
} from "./blog-slug";

describe("normalizeSlugInput", () => {
  it("대문자는 소문자로, 공백·밑줄은 하이픈으로", () => {
    expect(normalizeSlugInput("Case AX_Strategy")).toBe("case-ax-strategy");
    expect(normalizeSlugInput("a  _ b")).toBe("a-b");
  });
  it("입력 중 끝 공백은 하이픈으로 남긴다(다음 단어 구분용)", () => {
    expect(normalizeSlugInput("case ")).toBe("case-");
  });
  it("한글은 그대로 둔다(검증에서 거부)", () => {
    expect(normalizeSlugInput("사례")).toBe("사례");
  });
});

describe("getSlugInputError / isValidSlug", () => {
  it("허용", () => {
    for (const s of ["ab", "case-ax-strategy", "w2-2026", "a".repeat(SLUG_MAX_LENGTH)]) {
      expect(getSlugInputError(s)).toBeNull();
      expect(isValidSlug(s)).toBe(true);
    }
  });
  it("길이 거부(1자, 73자)", () => {
    expect(isValidSlug("a")).toBe(false);
    expect(isValidSlug("a".repeat(SLUG_MAX_LENGTH + 1))).toBe(false);
  });
  it("형식 거부(대문자·한글·앞뒤/연속 하이픈·특수문자)", () => {
    for (const s of ["Case", "사례-ax", "-case", "case-", "case--ax", "case.ax", "case ax"]) {
      expect(isValidSlug(s)).toBe(false);
    }
  });
  it("예약어 거부", () => {
    expect(RESERVED_BLOG_SLUGS).toEqual(["category", "new", "edit", "page"]);
    for (const s of RESERVED_BLOG_SLUGS) {
      expect(getSlugInputError(s)).toContain("예약");
    }
  });
  it("최대 길이 slug도 블로그 ref 코드로 쓸 수 있다", () => {
    expect(blogRefCode("a".repeat(SLUG_MAX_LENGTH))).toBe(`blog-${"a".repeat(SLUG_MAX_LENGTH)}`);
  });
});

describe("slugifyTitle / slugifyTitleBase", () => {
  it("영문 제목은 그대로 주소가 된다", () => {
    expect(slugifyTitleBase("AI Tools Review")).toBe("ai-tools-review");
    expect(slugifyTitle("AI Tools Review")).toBe("ai-tools-review");
  });
  it("한글만 있으면 base는 빈 값, slugifyTitle은 post-무작위", () => {
    expect(slugifyTitleBase("블로그 재오픈")).toBe("");
    expect(slugifyTitle("블로그 재오픈")).toMatch(/^post-[0-9a-f]{10}$/);
  });
  it("uniqueSlug는 중복 시 번호를 붙인다(기존 동작)", async () => {
    const taken = new Set(["ai-tools", "ai-tools-1"]);
    expect(await uniqueSlug("AI Tools", async (s) => taken.has(s))).toBe("ai-tools-2");
  });
});

describe("slugNeedsManualInput", () => {
  it("제목이 비면 안내하지 않는다", () => {
    expect(slugNeedsManualInput("  ")).toBe(false);
  });
  it("한글만 있는 제목", () => {
    expect(slugNeedsManualInput("블로그 재오픈 안내")).toBe(true);
  });
  it("W2처럼 영문 일부만 남는 한글 제목", () => {
    expect(
      slugNeedsManualInput("도구보다 먼저 정해야 했던 것 — 보안 솔루션·SI 기업의 AX 전략 수립 9주")
    ).toBe(true);
  });
  it("한글 + 2단어 이하로 남는 제목", () => {
    expect(slugNeedsManualInput("Claude 활용기")).toBe(true);
  });
  it("영문 제목은 안내하지 않는다", () => {
    expect(slugNeedsManualInput("AI Tools Review")).toBe(false);
  });
  it("영문 비중이 높은 혼합 제목은 안내하지 않는다", () => {
    expect(slugNeedsManualInput("Claude Code Prompt Caching 실전")).toBe(false);
  });
});
