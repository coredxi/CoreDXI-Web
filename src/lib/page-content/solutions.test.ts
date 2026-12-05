import { describe, expect, it } from "vitest";
import {
  BROCHURE_CARD_INDEX,
  SOLUTIONS_CONTENT_DEFAULTS,
  shouldShowBrochureButton,
} from "./solutions";

describe("shouldShowBrochureButton — 문구가 아니라 카드 위치로 판별", () => {
  const url = SOLUTIONS_CONTENT_DEFAULTS.brochureUrl;

  it("배지·제목 문구가 바뀌어도 AX 컨설팅 카드 위치면 버튼을 보인다", () => {
    // 2026-11-13 CMS에서 배지가 "AX 컨설팅" → "AX 전환 컨설팅"으로 바뀌어 버튼이 사라졌던 회귀
    expect(shouldShowBrochureButton(BROCHURE_CARD_INDEX, url)).toBe(true);
  });

  it("다른 카드에는 버튼을 보이지 않는다", () => {
    expect(shouldShowBrochureButton(0, url)).toBe(false);
    expect(shouldShowBrochureButton(2, url)).toBe(false);
  });

  it("URL이 비어 있으면 숨긴다", () => {
    expect(shouldShowBrochureButton(BROCHURE_CARD_INDEX, "")).toBe(false);
    expect(shouldShowBrochureButton(BROCHURE_CARD_INDEX, "   ")).toBe(false);
  });

  it("기본값의 해당 위치 카드는 AX 전환 컨설팅이다", () => {
    expect(SOLUTIONS_CONTENT_DEFAULTS.solutions[BROCHURE_CARD_INDEX].title).toBe(
      "AX 전환 컨설팅"
    );
  });
});

const FORBIDDEN_PHRASE = "AI로 위험성평가표를 만들어";
const PERSONAL_TITLES = ["이사", "대표", "부장"];

describe("SOLUTIONS_CONTENT_DEFAULTS.caseStudy* — 금지 표현·화자 회귀 테스트", () => {
  const allCaseStudyText = [
    SOLUTIONS_CONTENT_DEFAULTS.caseStudyEyebrow,
    SOLUTIONS_CONTENT_DEFAULTS.caseStudyTitle,
    ...SOLUTIONS_CONTENT_DEFAULTS.caseStudyParagraphs,
    SOLUTIONS_CONTENT_DEFAULTS.caseStudyPdfLabel,
    SOLUTIONS_CONTENT_DEFAULTS.caseStudyDemoLabel,
  ].join("\n");

  it("정부 KRAS 무료 제공 문구와 겹치는 금지 표현을 포함하지 않는다", () => {
    expect(allCaseStudyText).not.toContain(FORBIDDEN_PHRASE);
  });

  it("화자는 코어디엑스아이이고 개인 직함을 쓰지 않는다", () => {
    expect(allCaseStudyText).toContain("코어디엑스아이");
    for (const title of PERSONAL_TITLES) {
      expect(allCaseStudyText).not.toContain(title);
    }
  });

  it("법령 수치(시행일·과태료)를 인용하지 않는다", () => {
    expect(allCaseStudyText).not.toMatch(/과태료/);
    expect(allCaseStudyText).not.toMatch(/\d+천만\s*원/);
  });
});
