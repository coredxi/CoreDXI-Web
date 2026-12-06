# 관리자 블로그 에디터 주소(slug) 입력칸 — 설계

> 작성 2026-12-06 · 근거: 지시서 `docs/superpowers/plans/2026-12-06-blog-w2-slug-fix-claude-code-prompt.md` Part 2
> 범위: 관리자 블로그 에디터에 slug 입력칸 1개. **스키마 변경·마이그레이션 없음**(`BlogPost.slug`는 이미 `@unique`). 기존 글 slug 일괄 변경 없음.

## 1. 배경

게시 시 `slugifyTitle()`이 제목에서 영문 소문자·숫자만 남기므로 한글 제목은 뜻 없는 주소가 된다.
12/05 회사 소식 2편(`post-f661471d71`, `3-ax-ax`), 12/06 고객 사례 W2(`si-ax-9`)로 두 번 발생해 매번 수동 데이터 수정 + 리다이렉트가 필요했다.
블로그 CTA `ref=blog-{slug}`도 slug를 따르므로 `/admin/leads` 집계 가독성에도 영향이 있다.

## 2. 확정 동작 (사용자 결정 반영)

| 상황 | 동작 |
|---|---|
| 위치 | 제목 아래·요약 위, "주소(slug)" 입력칸 1개. shadcn/ui `Input`, 앞에 `coredxi.com/blog/` 접두어를 회색(`text-muted-foreground`)으로 표시 |
| 새 글, 입력 비어 있음 | placeholder로 제목 기반 자동 주소 미리보기(입력값 아님). 제목에서 뜻이 사라지면 `post-(무작위)`로 표시 |
| 새 글, 자동 주소가 뜻을 잃음 | 입력칸 아래 안내: "한글 제목은 주소에 반영되지 않습니다. 영문 주소를 직접 입력하세요. 예: case-ax-strategy" |
| 새 글, 비운 채 저장 | 지금과 동일하게 `uniqueSlug()` 자동 생성(중복 시 `-1`, `-2`) |
| 임시저장(미발행) 글 | 수정 가능. 비우면 기존 주소 유지(재생성하지 않음) |
| 발행된 글 | 읽기 전용 + 안내 "발행 후 주소를 바꾸면 기존 링크가 끊깁니다. 변경이 필요하면 개발 요청(리다이렉트 함께 추가)" |
| 직접 입력값 중복 | 저장 차단 + "이미 사용 중인 주소입니다". 입력 중 확인(0.4초 지연) + 서버 최종 확인(유니크 제약 위반 P2002도 같은 메시지) |

### 안내 문구 표시 기준 ("뜻이 사라짐" 판정)

`slugNeedsManualInput(title)` — 제목이 비어 있지 않고 다음 중 하나:
1. 제목 기반 자동 주소가 2자 미만(→ `post-무작위`)
2. 제목에 한글이 있고, 제목의 (공백 제외) 글자 중 영문·숫자 비율이 50% 미만
3. 제목에 한글이 있고, 자동 주소의 단어(하이픈 구분) 수가 2개 이하

예: W2 제목 → `si-ax-9`(영문·숫자 5자/약 35자) → 안내 표시. "AI Tools Review" → 표시 안 함.

## 3. 검증 규칙 (클라이언트·서버 공통, `src/lib/blog-slug.ts`)

- `normalizeSlugInput(raw)`: 소문자화, 공백·밑줄 연속 → `-`. 앞뒤 공백 제거는 저장 시(`trim()` 후 호출) — 입력 중에는 공백을 구분자로 칠 수 있게 남겨 둠.
- `getSlugInputError(slug)`: 오류 메시지 또는 `null`
  - 2자 미만 / 72자 초과 → 길이 오류
  - `^[a-z0-9]+(-[a-z0-9]+)*$` 불일치 → "영문 소문자·숫자·하이픈(-)만, 하이픈은 앞뒤·연속 불가"
  - 예약어 → "예약된 주소입니다"
- `isValidSlug(slug)` = `getSlugInputError(slug) === null`

### 예약어 목록 확정

실제 `/blog` 하위 라우트(`src/app/blog/`): `[slug]`, `category/[slug]` → 실충돌은 `category`.
지시서의 `new`, `edit`, `page`는 향후 라우트(페이지네이션 등) 대비로 함께 금지. 최종: `category`, `new`, `edit`, `page`.
자동 생성 경로(`uniqueSlug`)에는 적용하지 않음(기존 동작 유지, 실충돌 `category`는 제목이 정확히 "Category"일 때뿐).

### ref 길이

`blogRefCode(slug)`의 `^[a-z0-9-]{1,80}$` — 직접 입력 상한 72자 + `blog-` 5자 = 77자로 통과.

## 4. 구현

- `src/lib/blog-slug.ts`: 위 함수 추가 + `slugifyTitleBase()`(무작위 없이 제목 기반 부분만) 분리. `randomBytes`(node `crypto`) → `globalThis.crypto.getRandomValues`로 바꿔 클라이언트에서도 import 가능하게 함(출력 형식 `post-` + 16진 10자 동일).
- `actions.ts` `saveBlogPost()`: 선택 입력 `slug`.
  - 새 글: 값 있으면 검증 → 중복 확인 → 사용, 없으면 `uniqueSlug()`
  - 기존 글: 값이 비었거나 기존과 같으면 유지. 다르면 기존 글이 `PUBLISHED`일 때 거부, 아니면 검증·중복 확인 후 변경, 옛·새 경로 모두 `revalidateBlogPaths()`
  - `isBlogSlugAvailable(slug, excludeId?)` 서버 액션 추가(입력 중 확인용, `requireBlogEditor` 게이트)
- `editor-types.ts`: `BlogEditorInitial.slug` 추가, 편집 페이지에서 전달
- `useBlogEditorForm.ts`: `slugInput`·`slugLocked`(발행 상태)·중복 확인 상태. 발행 성공 시 잠금, 검증 오류·중복이면 저장 전 차단
- `BlogEditorSlugField.tsx`(신규): 입력칸·접두어·안내/오류 표시. `aria-describedby`·`aria-invalid`

## 5. 알려진 한계 (이번 범위 밖)

- 발행 글을 "임시저장"으로 내리면(DRAFT) 주소가 다시 수정 가능해진다. 과거 발행 여부를 기록할 필드가 없어(스키마 변경 필요) 막지 않음. 재발행 전 주소 변경 시 옛 링크가 끊길 수 있으므로 `CONTENT_GUIDE.md`에 주의 문구로 안내.
- 리다이렉트를 DB로 관리하는 기능은 별도 과제.

## 6. 테스트

- Vitest `src/lib/blog-slug.test.ts`: 정규화·허용·거부·예약어·길이·안내 판정·자동 주소 형식
- Vitest `src/app/admin/(panel)/blog/actions.test.ts`: 빈 값 → 자동, 직접 입력, 중복 거부, 발행 글 변경 거부, 임시저장 글 변경 허용
- Playwright: 운영 DB 쓰기 금지(2026-11-08 운영 보호) — 화면 확인은 읽기 전용 범위
