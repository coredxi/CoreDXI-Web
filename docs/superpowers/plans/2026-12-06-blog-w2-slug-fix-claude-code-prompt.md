# Claude Code 작업 지시 v2 — 블로그 W2 주소(slug) 정리 + 관리자 에디터 주소 입력칸 추가

> 작성 2026-12-06 · v1(W2 slug 정리만) → v2(사용자 결정 A안: 주소 입력칸 추가를 같은 지시서에 포함)
> 범위: **Part 1 데이터 수정 1건 + 리다이렉트 1줄 / Part 2 관리자 블로그 에디터에 slug 입력칸**. 스키마 변경 없음(`BlogPost.slug`는 이미 `@unique`).
> Part 1을 먼저 끝내 배포·검증한 뒤 Part 2를 진행하세요. 아래 전체를 Claude Code에 그대로 붙여 넣으면 됩니다.

---

## 배경

관리자 블로그 에디터에는 slug 입력칸이 없고, 게시 시 `src/lib/blog-slug.ts`의 `slugifyTitle()`이 제목에서 영문 소문자·숫자만 남겨 slug를 만듭니다. 한글 제목은 대부분 사라져 뜻 없는 주소가 됩니다.

- 12/05: 회사 소식 2편 `post-f661471d71`, `3-ax-ax` → 수동 정리(커밋 c578780)
- 12/06: 고객 사례 W2 `si-ax-9` → 같은 문제 재발

블로그 CTA의 `ref=blog-{slug}`도 slug를 따르므로 `/admin/leads` 집계 가독성에도 영향이 있습니다. 같은 문제가 두 번 생겨, 이번에 W2를 정리하면서 입력칸을 함께 만듭니다.

---

## Part 1 — W2 slug 정리 (먼저)

| 글 ID | 제목 | 현재 slug | 변경할 slug |
|---|---|---|---|
| `cmxbl7act000008jpyb4pvpdl` | 도구보다 먼저 정해야 했던 것 — 보안 솔루션·SI 기업의 AX 전략 수립 9주 | `si-ax-9` | `case-ax-strategy-security-si` |

1. **사전 확인 (읽기만):** 위 ID의 현재 slug가 `si-ax-9`인지, `case-ax-strategy-security-si`를 쓰는 글이 없는지 조회. 다르면 **수정하지 말고 멈춰서 보고**.
2. **slug 수정:** `scripts/one-off/2026-12-05-fix-blog-slugs.ts`를 참고해 `scripts/one-off/2026-12-06-fix-blog-slug-w2.ts`를 만들고 **ID 기준** `update` 1건 실행. 다른 필드는 건드리지 말 것(가능하면 `updatedAt` 유지). 실행 전후 slug 출력. **`prisma migrate dev` 금지.**
3. **리다이렉트:** `next.config.ts`의 `redirects()`에서 12/05 2줄 아래에 추가:
   `{ source: "/blog/si-ax-9", destination: "/blog/case-ax-strategy-security-si", permanent: true }`
   (주석 예: `// 2026-12-06 고객 사례 W2 slug 정리 — 옛 자동 생성 주소 보존`)
4. **캐시:** `/blog`, 새 상세 주소, `/blog/category/customer-stories`, sitemap 재검증(12/05와 같은 방법).
5. **커밋:** `fix: 고객 사례 W2 블로그 slug 정리 및 옛 주소 리다이렉트` — 이 지시서 파일(`docs/superpowers/plans/2026-12-06-blog-w2-slug-fix-claude-code-prompt.md`)도 포함. 배포 후 Part 1 검증.

### Part 1 검증
- [ ] `https://www.coredxi.com/blog/case-ax-strategy-security-si` 정상 표시(표 포함)
- [ ] `/blog/si-ax-9` → 새 주소로 이동, 12/05 리다이렉트 2줄도 정상
- [ ] CTA 링크 `/ax-check?ref=blog-case-ax-strategy-security-si`
- [ ] `/blog` 목록·`/blog/category/customer-stories`·`/sitemap.xml` 반영, 다른 글 6편 주소 변동 없음

---

## Part 2 — 관리자 에디터 slug 입력칸 (Part 1 배포 후)

### 0. 문서 선행 (프로젝트 규칙)
- `docs/PRD.md`·`docs/TODO.md`에 "관리자 블로그 에디터 slug 입력칸" 요구사항을 **먼저** 반영. TODO에는 12/05에 적은 후속 항목을 이 작업으로 연결하고 "두 번째 사례 발생(12/06 W2)"을 근거로 남길 것.
- 설계 문서 `docs/superpowers/specs/2026-12-06-blog-slug-input-design.md` 작성 후 구현. 설계 문서에 아래 확정 사항을 그대로 옮기고, 열린 질문이 생기면 구현 전에 멈춰서 보고.

### 1. 확정 동작 (사용자 결정 반영)
- **위치:** 블로그 에디터의 제목 아래(요약 위)에 "주소(slug)" 입력칸 1개. shadcn/ui `Input` 사용, 앞에 `coredxi.com/blog/` 접두어를 회색으로 표시.
- **새 글:**
  - 입력칸이 비어 있으면 placeholder로 `slugifyTitle(제목)` 결과를 미리 보여 줌(입력값이 아님).
  - 그 미리보기 결과가 `post-`로 시작하는 무작위 값이거나, 제목 글자 중 영문·숫자 비율이 낮아 뜻이 거의 사라지는 경우(예: 2단어 이하) 입력칸 아래에 안내 문구: "한글 제목은 주소에 반영되지 않습니다. 영문 주소를 직접 입력하세요. 예: case-ax-strategy"
  - 입력이 비어 있는 채로 저장하면 **지금과 똑같이** `uniqueSlug()` 자동 생성(기존 동작 유지).
- **발행된 글:** slug는 **읽기 전용**으로 표시하고 "발행 후 주소를 바꾸면 기존 링크가 끊깁니다. 변경이 필요하면 개발 요청(리다이렉트 함께 추가)" 안내. (리다이렉트를 DB로 관리하려면 스키마 변경이 필요해 이번 범위에서 제외)
- **임시저장(미발행) 글:** 수정 가능.
- **검증 규칙(클라이언트·서버 둘 다):** `^[a-z0-9]+(-[a-z0-9]+)*$`, 2~72자. 대문자는 소문자로, 공백·밑줄은 `-`로 자동 변환해 보여 줌. 예약어 `category`, `new`, `edit`, `page` 금지(라우트 충돌 방지 — 실제 `/blog` 하위 라우트를 확인해 목록 확정).
- **중복:** 직접 입력한 slug가 다른 글과 겹치면 저장을 막고 "이미 사용 중인 주소입니다" 표시(자동 번호 붙이기는 자동 생성일 때만). 서버에서 최종 확인.
- **ref 길이:** `blogRefCode(slug)`(`src/lib/ax-check/ref.ts`)의 검증 `^[a-z0-9-]{1,80}$`를 넘지 않는지 확인(72자 상한이면 `blog-` 포함 77자).

### 2. 구현 메모
- 서버 액션: `src/app/admin/(panel)/blog/actions.ts`의 `saveBlogPost()`에 선택 입력 `slug` 추가. 새 글이고 값이 있으면 검증 후 사용, 없으면 기존 `uniqueSlug()`. 기존 글은 미발행일 때만 slug 변경 허용, 변경 시 옛 slug와 새 slug 경로 모두 `revalidateBlogPaths()`.
- 폼: `blog-editor-form.tsx` / `useBlogEditorForm.ts` / `editor-types.ts`. 검증 함수는 `src/lib/blog-slug.ts`에 `normalizeSlugInput()`·`isValidSlug()`로 추가해 서버·클라이언트가 같이 씀(카테고리용 `src/lib/blog-category-slug.ts`의 `normalizeCategorySlug` 패턴 참고).
- 컴포넌트에 `[홍보팀]` 한국어 주석, `any` 금지, Named Export 유지. 브랜드 토큰만 사용(새 색상 금지), WCAG AA.
- **스키마 변경·마이그레이션 없음.** 기존 글 slug 일괄 변경 없음.

### 3. 테스트
- Vitest: `normalizeSlugInput`·`isValidSlug`(허용·거부·변환·예약어·길이), `saveBlogPost`의 slug 분기(빈 값 → 자동, 직접 입력, 중복 거부, 발행 글 변경 거부).
- Playwright: 운영 쓰기가 필요한 스펙은 기본 skip 규칙(2026-11-08 E2E 운영 보호)을 따름. 화면 확인은 읽기 전용 범위에서. Windows 단일 스펙 실행은 `npx playwright test e2e/<파일>.spec.ts`.
- `npm run lint`, `npx tsc --noEmit`, `npm run test` 통과.

### 4. 문서
- `CONTENT_GUIDE.md`: 12/05에 넣은 "slug는 관리자에서 수정할 수 없음" 문장을 새 사용법으로 교체 — "새 글은 주소칸에 영문 주소를 입력(비우면 자동 생성). 한글 제목이면 반드시 입력. 발행 후에는 변경 불가, 필요 시 개발 요청."
- `docs/TODO.md` 완료 체크.

### 5. 커밋·배포
- 커밋 예: `feat: 관리자 블로그 에디터에 주소(slug) 입력칸 추가` (설계 문서는 `docs:` 커밋으로 분리해도 됨)
- 배포 후 Part 2 검증.

### Part 2 검증
- [ ] 새 글 화면에 주소칸이 보이고, 한글 제목 입력 시 안내 문구 표시
- [ ] 잘못된 값(대문자·공백·한글·예약어·1자·73자 이상)은 변환되거나 저장이 막힘
- [ ] 이미 있는 slug(예: `blog-reopen`) 입력 시 "이미 사용 중인 주소" 표시
- [ ] 발행된 글 편집 화면에서 주소칸이 읽기 전용
- [ ] 기존 블로그 글 7편 주소·CTA ref 변동 없음
- [ ] 실제 새 글 게시 테스트는 하지 말 것(운영 DB) — 필요하면 사용자에게 확인 후 임시저장 글로만 확인하고 삭제

## 하지 말 것
- 스키마 변경, `prisma migrate dev`, 기존 글 slug 일괄 변경
- 리다이렉트를 DB로 관리하는 기능(별도 과제)
- 블로그 외 성공사례·카테고리 slug 동작 변경
