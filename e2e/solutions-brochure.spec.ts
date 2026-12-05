import { expect, test, type Page, type APIRequestContext } from "@playwright/test";

/**
 * [홍보팀] `/solutions` AX 전환 컨설팅 카드의 소개서 다운로드 버튼 골든패스.
 *
 * 버튼 문구·카드 배지 문구가 아니라 버튼 자체(data-cta-location)와 PDF 링크로 확인한다
 * — CMS에서 문구를 바꿔도 깨지지 않게(2026-12-06, 배지 문구 변경으로 버튼이 사라졌던 회귀).
 * (1) 소개서 버튼이 정확히 1개 보이고 href가 .pdf다.
 * (2) 그 href를 직접 요청하면 200 + application/pdf.
 * (3) Safety-RAG 사례 PDF 버튼도 함께 보인다.
 * (4) 모바일 폭에서도 보인다.
 */
async function expectPdfButton(
  page: Page,
  request: APIRequestContext,
  location: string
) {
  const link = page.locator(`a[data-cta-location="${location}"]`);
  await expect(link).toHaveCount(1);
  await expect(link).toBeVisible();

  const href = await link.getAttribute("href");
  expect(href ?? "").toMatch(/\.pdf($|\?)/);

  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"] ?? "").toContain("application/pdf");
}

test("솔루션 페이지 소개서·사례 PDF 버튼 골든패스", async ({ page, request }) => {
  await page.goto("/solutions");
  await expectPdfButton(page, request, "solutions_brochure_download");
  await expectPdfButton(page, request, "solutions_safety_case_download");
});

test("모바일 폭에서도 소개서 버튼이 보인다", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/solutions");
  await expectPdfButton(page, request, "solutions_brochure_download");
});
