/**
 * 블로그 글 주소(slug) 생성·검증 — 서버(저장)와 관리자 에디터(입력칸)가 함께 쓴다.
 * [홍보팀] 글 주소는 `coredxi.com/blog/주소` 형태이며, 블로그 CTA의 `ref=blog-주소`에도 쓰인다.
 * 설계: docs/superpowers/specs/2026-12-06-blog-slug-input-design.md
 */

export const SLUG_MIN_LENGTH = 2;
export const SLUG_MAX_LENGTH = 72;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** `/blog` 하위 라우트와 겹치거나(category) 향후 쓸 수 있는 주소 — 직접 입력 금지 */
export const RESERVED_BLOG_SLUGS = ["category", "new", "edit", "page"] as const;

function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** 제목에서 영문 소문자·숫자만 남긴 주소. 2자 미만이면 빈 문자열(무작위 없음 — 미리보기용). */
export function slugifyTitleBase(title: string): string {
  const s = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, SLUG_MAX_LENGTH);
  return s.length >= SLUG_MIN_LENGTH ? s : "";
}

/**
 * 제목으로 URL slug 생성. 비ASCII만 있으면 짧은 무작위 slug 사용.
 */
export function slugifyTitle(title: string): string {
  return slugifyTitleBase(title) || `post-${randomHex(5)}`;
}

export async function uniqueSlug(
  title: string,
  isTaken: (slug: string) => Promise<boolean>
): Promise<string> {
  const base = slugifyTitle(title);
  let candidate = base;
  let n = 0;
  while (await isTaken(candidate)) {
    n += 1;
    candidate = `${base}-${n}`;
  }
  return candidate;
}

/** 입력 정규화: 소문자화, 공백·밑줄 → 하이픈. 저장 시에는 `trim()` 후 호출한다. */
export function normalizeSlugInput(raw: string): string {
  return raw.toLowerCase().replace(/[\s_]+/g, "-");
}

/** 직접 입력한 주소의 오류 메시지. 문제 없으면 null. */
export function getSlugInputError(slug: string): string | null {
  if (slug.length < SLUG_MIN_LENGTH || slug.length > SLUG_MAX_LENGTH) {
    return `주소는 ${SLUG_MIN_LENGTH}~${SLUG_MAX_LENGTH}자로 입력해 주세요.`;
  }
  if (!SLUG_PATTERN.test(slug)) {
    return "영문 소문자·숫자·하이픈(-)만 쓸 수 있습니다. 하이픈은 맨 앞·뒤나 연속으로 쓸 수 없습니다.";
  }
  if ((RESERVED_BLOG_SLUGS as readonly string[]).includes(slug)) {
    return "예약된 주소입니다. 다른 주소를 입력해 주세요.";
  }
  return null;
}

export function isValidSlug(slug: string): boolean {
  return getSlugInputError(slug) === null;
}

const HANGUL = /[ㄱ-ㆎ가-힣]/;

/** 제목 기반 자동 주소가 뜻을 거의 잃어 직접 입력을 권해야 하는지 */
export function slugNeedsManualInput(title: string): boolean {
  const trimmed = title.trim();
  if (!trimmed) return false;
  const base = slugifyTitleBase(trimmed);
  if (!base) return true;
  if (!HANGUL.test(trimmed)) return false;

  const chars = trimmed.replace(/\s+/g, "");
  const asciiAlnum = (chars.match(/[a-z0-9]/gi) ?? []).length;
  if (asciiAlnum / chars.length < 0.5) return true;
  return base.split("-").length <= 2;
}
