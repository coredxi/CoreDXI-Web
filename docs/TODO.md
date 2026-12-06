# CoreDXI-Web TODO

> 최종 업데이트: 2026-11-08
> 코드베이스 분석 기반 — 실제 구현 상태를 반영합니다. (2026-06-30 → 2026-07-07 종합 고도화 세션, 2026-07-19 rate limiting·다크모드 세션, 2026-08-05 CSP Enforcing 전환, 2026-08-06 소셜 메타태그 강화 착수, 2026-08-07 배포·전채널 검증까지 완료, 2026-08-08 뉴스레터 구독 구현, 2026-08-14 블로그 콘텐츠 전량 삭제·재건 전략 수립 + 전환 퍼널 대시보드 2단계·블로그 하단 CTA 구현, 2026-08-22 영업 지원 트랙(Phase 1.5) 설계·액션플랜 수립, 2026-08-30 전환 퍼널 대시보드 실측 완료 및 Phase 1 공식 종료, 2026-09-02 영업채널 자동 팔로업 전환 결정·구현, 2026-09-03 프로덕션 검증·소개서 v3 확정, 2026-09-06 전체 방향 재검토 — 첫 발송 마감 09/11·신규 기능 동결 게이트·Phase 2 재정의)

---

## 범례

| 아이콘 | 의미 |
|--------|------|
| ✅ | 완료 |
| 🚧 | 진행 중 / 부분 구현 |
| ⬜ | 미구현 (플레이스홀더) |
| 🔧 | 개선 필요 |
| 💡 | 향후 계획 / 아이디어 |

---

## 1. 완료된 기능 ✅

### 공개 마케팅 페이지

- ✅ 홈 페이지 (`/`) — 히어로, 성공사례 미리보기, 최신 블로그, Mini About CTA (ISR, revalidate=60)
- ✅ 회사 소개 (`/about`) — 미션·핵심가치·KPI 수치·CTA, SEO 메타데이터, **CMS 연동 완료** (ISR)
- ✅ 솔루션 소개 (`/solutions`) — 솔루션 3종 카드, 4단계 도입 프로세스, **CMS 연동 완료** (ISR)
- ✅ 성공사례 목록 (`/cases`) — Prisma DB 기반 카드 그리드, **업종·솔루션 유형 필터** (ISR + 클라이언트 필터)
- ✅ 성공사례 상세 (`/cases/[id]`) — 동영상 embed, 동적 SEO 메타데이터 (ISR)
- ✅ 블로그 목록 (`/blog`) — 발행 글 목록, **서버사이드 검색**(`/api/blog/search`, 제목·요약·카테고리 ILIKE) (ISR)
- ✅ 블로그 상세 (`/blog/[slug]`) — Tiptap/BlockNote 본문 렌더, JSON-LD, `generateStaticParams()`로 사전 빌드, 하단 CTA(`BlogPostCta` — 문의 유도 + 뉴스레터 앵커 링크, `cta_location: "blog_post_bottom"`, 2026-08-14 추가)
- ✅ 블로그 카테고리 (`/blog/category/[slug]`) — 카테고리별 필터링 + 카테고리 스코프 검색 (ISR)
- ✅ 문의하기 (`/contact`) — 폼 제출, Supabase 저장, Resend 알림 이메일, **IP당 1시간 5회 rate limit**
- ✅ 이용약관 (`/terms`), 개인정보처리방침 (`/privacy`)

### 인증 시스템

- ✅ 일반 회원 로그인 (`/login`) — Google·Kakao·Naver OAuth, 이메일 2단계 (훅/단계별 컴포넌트로 리팩토링)
- ✅ 회원가입 (`/signup`) — 이메일 OTP 인증(6자리, 5분 만료) 3단계 플로우 (훅/단계별 컴포넌트로 리팩토링), **이메일당 5분 5회 rate limit** (`/api/auth/verify-otp`)
- ✅ 관리자 로그인 (`/admin/login`) — Credentials 인증, **이메일당 15분 5회 rate limit**
- ✅ 일반 회원 로그인 (`/login`) — **이메일당 15분 5회 + IP당 15분 20회 rate limit** (로그인 성공 시도는 카운트하지 않음)
- ✅ 최초 관리자 설정 (`/setup`) — DB Admin 없을 때만 접근
- ✅ OAuth 리다이렉트 URI 안내 컴포넌트 (`OAuthRedirectHelp`)
- ✅ 잘못된 쿠키 초기화 API (`/api/auth/reset`)
- ✅ 환경 진단 API (`/api/auth/health`)
- ✅ **비밀번호 재설정(이메일 링크)** — `/forgot-password`(요청) + `/reset-password/[token]`(재설정), Admin·User 공통 1개 플로우, 계정 존재 여부 비노출, 1시간 유효·1회용 토큰, IP·이메일 이중 rate limit. 영업이사 EDITOR 계정 생성 시 재설정 수단이 전혀 없다는 게 드러나 신설(2026-08-26). 설계: `docs/superpowers/specs/2026-08-26-password-reset-design.md`, 브랜치: `feat/password-reset-flow`(AX 체크와 독립)

### 관리자 CMS 패널

- ✅ 대시보드 (`/admin/dashboard`) — 통계 카드, GA4 분석 패널(방문자 요약·인기 페이지·**전환 퍼널**), 퀵액션, **활동 로그 실 DB 연동**(블로그+문의 통합)
- ✅ **메인 화면 관리** (`/admin/main`) — 히어로 문구·버튼·이미지·신뢰지표 편집 (PageContent 테이블)
- ✅ **회사소개 관리** (`/admin/about`) — 히어로·미션·핵심가치·지표·CTA 문구 편집 (PageContent 테이블)
- ✅ **솔루션 관리** (`/admin/solutions`) — 히어로·솔루션 카드 3종·프로세스 4단계·CTA 문구 편집 (PageContent 테이블)
- ✅ 성공사례 관리 (`/admin/portfolio`) — 목록·신규 등록·수정·삭제, **업종·솔루션 유형 필드 추가**
- ✅ 블로그 관리 (`/admin/blog`) — 글 목록·신규 작성·수정·발행 상태 관리 (훅/서브컴포넌트로 리팩토링)
- ✅ 블로그 주제 관리 (`/admin/blog/topics`) — 카테고리 CRUD
- ✅ 문의 관리 (`/admin/contact`) — 문의 목록·상태 변경·알림 이메일 설정 (목록/답장패널/템플릿으로 리팩토링)
- ✅ 관리자 계정 관리 (`/admin/users`) — 목록·Role 변경(SUPER_ADMIN/EDITOR/VIEWER)
- ✅ 관리자 등록 (`/admin/register`)
- ✅ 고객(일반 회원) 관리 (`/admin/customers`) — 목록·상세·수정·삭제
- ✅ 설정 허브 (`/admin/settings`)

### 인프라 & 품질

- ✅ Next.js 미들웨어 기반 관리자 라우트 Role 보호 (`src/middleware.ts`), `/concepts` 프로덕션 접근 차단
- ✅ Sentry 에러 모니터링 연동, **트레이스 샘플링 100%→20% 축소**(에러 캡처는 영향 없음)
- ✅ GA4 Data API 연동 (관리자 대시보드 실시간 지표)
- ✅ Supabase Storage 블로그 이미지 업로드·외부 URL import (SSRF 방지, `src/lib/url-safety.ts`로 분리·테스트)
- ✅ `sitemap.ts`, `robots.ts` 자동 생성
- ✅ OG 이미지 자동 생성 (`opengraph-image.tsx`) — 루트·블로그·성공사례
- ✅ `coredxi.com` → `www.coredxi.com` 301 리다이렉트
- ✅ **Tiptap 단일화** — BlockNote 완전 제거(에디터·리더·`@blocknote/*` 의존성 4개). 실 DB 확인 결과 BlockNote 포맷 글 0건이라 안전하게 제거, 전체 글 Tiptap 포맷
- ✅ 비개발자용 `CONTENT_GUIDE.md` 작성 (홍보팀 가이드)
- ✅ 브랜드 컬러·디자인 시스템 (`globals.css`, `--primary: #1E4E8C`)
- ✅ **Vitest 유닛 테스트 171개** (OTP, SSRF 가드, 문의 액션, SEO, rate-limit, 답장 템플릿, blog/cases 검색, page-content, CMS 액션, 일반 회원 로그인 rate limiting, OTP 인증 rate limiting, OG 배경 URL 검증·합성/배지 분기 판단, 뉴스레터 구독, GA4 이벤트 전송·스크롤 임계값 계산, **전환 퍼널 계산**(`funnel-calc.ts`), 비밀번호 재설정 토큰·서버 액션)
- ✅ **Playwright E2E 골든패스 7개** (문의 제출, 관리자 로그인 성공/실패, 블로그 발행, 블로그 소셜 메타, 비밀번호 재설정 성공/만료 토큰 — 관리자 테스트는 `E2E_ADMIN_EMAIL/PASSWORD` 없으면 자동 skip)
- ✅ CI(`ci.yml`)에 lint + typecheck + test 스텝 추가 (기존엔 build만 실행)
- ✅ `.env.example` 생성, README 전면 현행화 (npm/포트3100/Turbopack/Supabase/Sentry/GA4/테스트 반영)
- ✅ **관리자 로그인·문의 폼·회원가입 OTP 인증 rate limiting** (Prisma `RateLimitHit` 테이블 기반)
- ✅ **보안 헤더** (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS)
- ✅ **프로덕션 TLS 검증 정상화** — `NODE_TLS_REJECT_UNAUTHORIZED="0"` 제거, Supabase 루트 CA 명시 신뢰로 교체
- ✅ **git 히스토리 보안 정리** — 커밋돼 있던 실제 인증 쿠키 파일(ck.txt 등) 완전 제거, `.gitignore` 추가
- ✅ **공개 페이지 다크모드** — `next-themes` `ThemeProvider` 연결(기본값 라이트, 사용자가 직접 전환), Header에 토글 버튼 추가. 홈/소개/솔루션/성공사례/블로그/문의/로그인/회원가입/404 등 공개 페이지 24개 파일 색상 토큰화(`bg-background`/`bg-card`/`text-foreground` 등). WCAG AA 대비 기준 검증 포함. 관리자 패널(`/admin/**`)은 의도적으로 범위 제외(아래 4번 참고)
- ✅ **CSP(Content-Security-Policy) Enforcing 전환 완료** — nonce 기반(`src/lib/csp.ts`), GA4/영상임베드/OAuth 허용 목록 확정, 위반 리포트 Sentry 연동(`/api/csp-report`). Report-Only 3주 모니터링 중 위반 1건(2026-07-19 개발 환경, `/cases/[slug]` JSON-LD nonce 누락) 확인 후 즉시 수정(2026-07-22), 이후 프로덕션 포함 재발 없음 확인. 2026-08-05 `Content-Security-Policy-Report-Only` → `Content-Security-Policy`로 전환, 로컬 골든패스·자동테스트(lint/tsc/vitest 101개/E2E)·프로덕션 콘솔 확인까지 완료(`docs/superpowers/specs/2026-07-19-csp-design.md` 참고)
- ✅ **소셜 메타태그(OG/Twitter Card) 강화 완료** — 2026-08-06 착수, 2026-08-07 배포·전채널 검증 + `twitter:site` 핸들까지 완료. 설계: `docs/superpowers/specs/2026-08-06-social-meta-design.md` / 트레이드오프: `docs/superpowers/specs/2026-08-06-social-meta-tradeoffs.md`
  - 커버 합성형 OG 카드(블로그 커버·사례 썸네일 배경 + 브랜드 오버레이, 실패 시 배지형 폴백) + 파일 기반 `opengraph-image.tsx`/config 이미지 우선순위 충돌 해소 + SSRF 방지 URL 화이트리스트(`feat`, T1·T2·T3·T4·T5·T7·T8)
  - `/privacy`·`/terms` canonical — 기존에 이미 `pageMetadata()` 적용돼 있어 재현되지 않음을 확인, 재발 방지 주석만 추가(`fix`, T6)
  - Vitest 유닛(배경 URL 검증·합성/배지 분기 판단) + Playwright E2E 골든패스(블로그 상세 og:title/twitter:card/og:image 200 응답) 추가(`test`, T10)
  - 프로덕션 배포 후 카카오톡 공유 디버거·Facebook Sharing Debugger·LinkedIn Post Inspector + 실기기 카카오톡 3종(홈/블로그/성공사례) 전부 정상 렌더링 확인 완료(2026-08-07). X는 공개 Card Validator가 폐지되어 실기기 확인으로 대체
  - ✅ **후속 항목도 완료**: 마케팅팀이 회사 공식 X 계정(`@coredxi`) 확인 → `layout.tsx` 전역 `twitter.site`에 핸들 추가(`feat: 전역 twitter:site 메타 핸들 추가`, 커밋 `aacf0b0`, 2026-08-07)
- ✅ **뉴스레터 구독** — 2026-08-08 완료(구현·검증·배포). 설계: `docs/superpowers/specs/2026-08-08-newsletter-design.md`
  - `NewsletterSubscriber` Prisma 모델 신설(수동 `migration.sql`, `prisma migrate dev` 미사용) + `RateLimitHit` 재사용 rate limiting(IP당 1시간 5회, 문의 폼과 동일 기준)
  - Footer에 전 페이지 공통 구독 폼(`NewsletterSubscribeForm`) + 필수 동의 체크박스, 구독 확인 메일(Resend) 발송
  - `RESEND_AUDIENCE_ID` 설정 시 Resend Audiences 자동 동기화, 미설정 시에도 로컬 DB만으로 기능 100% 동작(그레이스풀 디그레이드)
  - 랜덤 토큰 기반 `/unsubscribe/[token]` 구독 해지 페이지, 관리자 전용 `/admin/newsletter`(구독자 수·목록)
  - `/privacy` 뉴스레터 수집 항목·보유기간(해지 시 즉시 파기) 조항 추가, `CONTENT_GUIDE.md`에 확인 방법 안내 추가
  - Vitest 유닛 테스트 추가(`src/actions/newsletter.test.ts`, `contact.test.ts`와 동일 모킹 패턴)
  - ⏸️ **남은 작업(이 세션에서는 불가능 — 로컬 개발자/Claude Code가 수행)**: `pnpm install` 후 lint/typecheck/vitest 실행 확인, `prisma migrate deploy`로 실제 DB 반영, Resend Audience 생성 시 `RESEND_AUDIENCE_ID` 환경변수 설정(선택), git 커밋·배포, Playwright E2E 골든패스 추가 여부 검토
  - **범위 제외 결정(2026-08-08) → 2026-08-22 철회**: 당시 "구독자 모으기"까지만 완료 기준으로 삼고 발송은 별도 트랙으로 뺐으나, 영업이사 합류로 "접촉 리드에게 월 1회 팔로업 발송"이라는 구체적 목적이 생겨 Phase 1.5 3단계(10월)로 다시 편입. 발송 담당자(콘텐츠기획) 지정이 선행 조건이며, 착수 시 별도 설계 문서 작성. 상세는 아래 "Phase 1.5" 절 참고
- ✅ **GA4 전환 이벤트 태깅 (Phase 1 마지막 잔여 항목 — 1단계)** — 2026-08-08 완료. 설계: `docs/superpowers/specs/2026-08-08-ga4-event-tracking-design.md`
  - `cta_click`(전환 CTA 6곳) / `contact_submit` / `newsletter_subscribe` / `scroll_depth`(25/50/75/100%, 전체 공개 페이지) 4종 이벤트 태깅
  - `src/lib/ga4-events.ts`(전송 유틸) + `src/lib/scroll-depth.ts`(임계값 계산 순수 함수) Vitest 단위 테스트 추가
  - ✅ **2단계(퍼널 시각화 UI) 구현 완료 (2026-08-14)** — `src/lib/ga4/get-funnel-metrics.ts`(GA4 Data API 조회) + `src/lib/ga4/funnel-calc.ts`(순수 계산 함수, 단위 테스트) + `Ga4FunnelPanel.tsx`(`Ga4AnalyticsPanel` 통합, 신규 차트 라이브러리 없이 커스텀 CSS 가로 바). 이벤트 카운트 기반 근사 퍼널(방문→스크롤 참여→CTA 클릭→문의 제출) + 뉴스레터 구독 건수 별도 병기, 최근 30일 고정. 스크롤 깊이(`percent`) 구간 세분화는 GA4 커스텀 디멘션 등록 확인 전까지 보류(이벤트 총합만 사용, 설계 3번 결정사항). 설계: `docs/superpowers/specs/2026-08-14-funnel-dashboard-stage2-design.md`, 실행 순서: `docs/superpowers/plans/2026-08-14-phase1-item4-5-action-plan.md` 2번 표
  - ✅ **GA4 커스텀 디멘션 등록 확인·완료 (2026-08-16)** — 미등록 상태였음을 확인, 사용자가 GA4 관리 콘솔에서 `percent`/`cta_location`/`source` 3개를 이벤트 범위로 신규 등록(스크린샷 확인 완료). 등록 시점 이후 이벤트부터만 소급 없이 집계되므로 파라미터 단위 조회는 2026-08-16부터 가능 — 설계 3번 결정사항(스크롤 세분화는 범위 밖, 총합만 사용)은 스코프 확장 금지 원칙에 따라 그대로 유지
  - ✅ **순서 5~7 완료 (2026-08-30)** — 프로덕션(`coredxi.com/admin/dashboard`)에서 전환 퍼널 실 데이터 렌더링 확인(최근 30일: 전체 방문 197건·스크롤 참여 436건·CTA 클릭 1건·문의 제출 0건, 뉴스레터 구독·AX 체크 제출 별도 병기 정상). lint/typecheck/vitest·PR·배포는 8/26~27 이미 완료(PR #4 `feat/funnel-dashboard-stage2` main 병합, Vercel 재배포 확인). 사용자가 실제 블로그 글 하단 `문의하기` 버튼 클릭 → GA4 실시간 보고서에서 `cta_click`(`cta_location=blog_post_bottom`) 이벤트 즉시 수신 확인. → **전환 퍼널 대시보드 2단계 최종 완료, Phase 1 공식 종료**

## 1-B. 종료 — Phase 1.5 영업 지원 트랙 ✅ (2026-08-22 착수 · 2026-11-08 종료)

> **2026-11-08 트랙 종료.** 게이트 미충족(실응답 3/5, HOT 1/1)으로 게이트 연동 항목은 이월, 업종 확장은 보류(현 타깃 유지, 2027년 1분기 재검토). 종료 보고: `docs/superpowers/plans/2026-10-31-phase1_5-stage3-close-report-draft.md`
> - 경과 결정: **10/5 범위 재정의**(E 구현 2차를 자동 팔로업 마일스톤에서 분리해 트랙 직속·동결, D 운영 전환은 3가지로 축소) / **10/8 A안**(T1 '오전 10시대 발송' 수용, 외부 크론·Pro 미채택, 스케줄 유지 — 아래 D ① 참고)
> - 이월(게이트 연동 — 실응답 5건 + HOT 1건 충족 후): 뉴스레터 1호 실제 발송, E 구현 2차(T2 너처·Calendly·LLM 상세본·Broadcasts), 2-1 AX 체크 완료율 점검
> - 이월(게이트 무관 — 홈페이지 2.0 후속): `/solutions` 단일 오퍼 재편·`/about` 축약, 안전서류 사례 섹션, NCP(네이버) 뉴스 검색 키 발급

> 배경: 2026-08-18 영업이사 합류. 주 타깃은 IT·통신·영상음향(AV) 시스템 구축 업체 대표·영업 담당자. 중점 솔루션은 "중소기업 AI 도입·AX 전환 컨설팅" 단일 오퍼.
> **2026-09-06 전체 방향 재검토(사용자 결정 3건)**: ① 1-11 영업이사 첫 링크 발송 마감 **09/11(금)** — 09/10까지 발송이 없으면 사용자가 지인 채널 2~3곳에 직접 발송해 첫 데이터 확보 ② 0-7 뉴스레터·콘텐츠 발송 담당 = **사용자 본인 + AI 비서**(시스템 자동 발송 + 사용자 승인, A-5 결정과 정합 — 액션플랜 0-7 ⬜ 표기는 갱신 누락이었음) ③ Phase 2를 "영업 도구 고도화"로 재정의(4번 참고). **신규 기능 착수 게이트: AX 체크 실응답 5건 + HOT 1건** — 충족 전 E 2차·LLM·Calendly·Broadcasts 코드 착수 금지. 근거·경위: 기획서 3-B·7-C, 노션 액션 DB(1-11·2단계·3단계·E 2차 메모)
> 설계: `docs/superpowers/specs/2026-08-22-sales-funnel-ax-check-design.md` / 실행: `docs/superpowers/plans/2026-08-22-sales-enablement-action-plan.md` / 진행 현황: Notion AI 비서 집무실 계획 마일스톤 "Phase 1.5 영업 지원 트랙"

- 🚧 **0단계 준비 (08/22~08/26, 실제 08/31까지 연장)** — ✅ 영업이사 서면 인터뷰 회신 수령·정리 완료(0-2, 2026-08-31): `docs/superpowers/specs/2026-08-31-sales-director-interview-response.md`(타깃 6개사·첫 멘트·자주 받는 질문·업무 용어 전부 확보). ✅ 질문지 v1 문구 확정(0-3) — `catalog.ts` 코드 반영 완료(2026-09-01, 커밋 `e7d045a`, CATALOG_VERSION v2). tsc 통과, vitest/eslint는 로컬(Windows pnpm) 또는 CI에서 최종 확인 필요. ⬜ 담당자 지정(0-7)은 아직 사람이 정할 일로 남아 있음. ✅ **소개서(0-4)는 2026-08-30 1장 → 4~5p 슬라이드 PDF로 확장 결정, 사용자가 다른 세션 v1_draft(일반형 문구, 인터뷰 미반영)를 최종 채택(2026-09-01) — AI 비서가 인터뷰 반영해 새로 만든 v2_draft는 미채택. 영업이사 2차 검토(S2)+사용자 키포인트 4건 반영해 v3 제작 완료(2026-09-01, `20260901_…_v3.pptx/.pdf` — 페인포인트 2종 추가·4단계 정합 확인·4p 이모지 강화·5p '왜 CoreDXI' 20년 경력 중심 재편). **v3 최종 확정(2026-09-03) → S4 게시 완료**: `/solutions` AX 컨설팅 카드에 소개서 다운로드 버튼 추가(`public/docs/coredxi-ax-consulting-brochure.pdf`, `SolutionsContent.brochureLabel`·`brochureUrl` CMS 필드), 브랜치 `feat/solutions-brochure-download` PR로 게시: `docs/superpowers/plans/2026-08-30-ax-consulting-brochure-action-plan.md`, `docs/superpowers/plans/2026-09-03-solutions-brochure-download-claude-code-prompt.md`** ✅ `AxCheckResponse` 수동 `migration.sql` 작성 완료(0-6, 2026-08-25). ✅ `?ref=`코드·EDITOR 계정·`SALES_NOTIFY_EMAIL` 확정 완료(0-5, 2026-08-26) — ref=`sales-kim`, `scripts/create-sales-editor-account.ts`로 `obaamg1017@coredxi.com` EDITOR 계정 생성, `SALES_NOTIFY_EMAIL=devcoredxi00@coredxi.com`을 `.env.local`·Vercel Production/Preview에 등록
- 🚧 **1단계 영업 가동 (08/27~09/05)** — 코드 구현 완료(2026-08-25): `catalog.ts`+`summarize.ts`(등급 규칙·Q3 매핑·Q5 분기, Vitest 13개) + `src/actions/ax-check.ts`(검증·rate limit·저장·옵트인 구독·메일 2통, Vitest 25개) + `/ax-check`(8문항 전부 선택지, 3분, `?ref=` 보존) + `/ax-check/result/[token]` + `/admin/leads`(HOT/WARM/COLD·상태·메모·CSV·삭제) + GA4 `ax_check_submit`(`source`=ref) 이벤트·퍼널 패널 병기 + `/privacy`·`CONTENT_GUIDE.md` 17번. 질문지 문구는 여전히 v1-draft(0-3 인터뷰 결과 대기, `catalog.ts` 상단 주석 참고). ⬜ 남은 것: 영업이사 실기기 테스트, **첫 링크 발송** — 최초 목표(08/27~09/05)에서 지연 중. 09/02 1차 실기기 테스트에서 수동 발송 워크플로우 문제를 확인해 자동 팔로업 전환을 결정(아래 항목), 전환 반영분(C단계) 위에서 재테스트 후 발송 예정. `prisma migrate deploy`·Playwright E2E는 2026-08-26~27 완료.
  - ✅ **경험 개선 완료 (2026-08-30)** — 인트로 화면(A)·결과 피드백 구체화(B, Q1/Q2/Q4 추가 반영·답변 인용·업종 예시·3단계 로드맵)·이메일 초안 워크플로우(C, 고객 자동 발송 제거 → 영업이사 메일 동봉 + `/admin/leads` 복사 패널) 전부 구현·테스트 완료. 남은 것: 영업이사 서명 블록(`SALES_SIGNATURE`) 실제 정보 입력, 인트로·초안 카피 최종 검수, 실기기 테스트.
  - 🔄 **2026-09-02 방향 재결정 — 자동 팔로업 전환**: 실기기 테스트 결과 영업이사 1인·외근 체제에서 "담당 이사 검토 후 수동 발송"은 지켜지지 않는다고 판단. 결과 화면 문구를 "영업일 기준 2~3일 내"로 1차 수정(커밋 `783b55b`)한 뒤, 8/30의 수동 발송 워크플로우를 철회하고 **시스템이 D+2 영업일에 상세 진단 메일을 자동 발송(발송 전 보류·수정 창 제공) + 영업이사는 HOT 리드 통화만** 담당하는 구조로 전환 결정. 첫 메일 콘텐츠는 별도 검토. 상세: `docs/superpowers/plans/2026-09-02-sales-channel-auto-followup-action-plan.md` (A 결정 09/02~04 → B 설계 ~09/05 → C 구현 09/08~12 → D 운영 전환 ~09/16 → E 2차 ~09/26) — *D·E 일정은 아래 2026-10-05 재정의로 대체됨*
    - 🔄 **2026-10-05 범위 재정의(사용자 결정, 노션 액션 DB 반영 완료)**: 핵심(T0 즉시 + T1 D+2 영업일 자동 발송, 영업이사는 HOT 통화만)은 2026-09-30 미디소프트 첫 HOT 리드 건에서 실전 작동 확인 → 사실상 달성. 마일스톤 목표일 09/26 → **10/16**, D(운영 전환) 완료 시 마일스톤 종료. A·B·C 완료, P(과도기) 해당 없음 — 상태 변경 없음
      - **D 운영 전환(축소, 10/06~10/16)** 남은 3가지: ① T1 발송 시각 확인 — 예정 09:30 KST인데 실제 10:25경 반복 발송(9/18·10/2), Vercel 크론 스케줄·플랜 확인 후 수용/수정 결정 → ✅ **2026-10-08 A안: '오전 10시대 발송' 수용, 외부 크론·Pro 미채택, `vercel.json` 스케줄 `30 0 * * *`(UTC 00:30 = KST 09:30) 유지.** 원인: Vercel Hobby 크론은 지정 분이 아니라 해당 시간대 안 임의 시점에 실행(정밀도 '시간 단위 ±59분' — https://vercel.com/docs/cron-jobs/manage-cron-jobs#cron-jobs-accuracy , https://vercel.com/docs/cron-jobs/usage-and-pricing). 단 문서상 창은 KST 09:00~09:59라 실측 10:25경은 문서만으로 설명되지 않음(추가 지연 원인 미확인). 고객·관리자 표시 문구는 정시 대신 '오전 중'으로 정리(2026-11-08) ② `/admin/leads` 처리 상태·영업 메모 운영 규칙(누가 언제 갱신) 확정 — 발송 카운트 코드(D-3)는 규칙 확정 후 필요할 때만 ③ 2주 회고(KPI 점검 + "SLA 미이행 안전장치" 백로그 종료)
        - 🔧 **2026-11-08 T1 크론 스케줄 `30 0 * * *` → `0 1 * * *`(UTC 01:00 = KST 10:00~10:59 창)로 변경** — 09:30 예약 건이 같은 날 항상 포함되도록(기존 창 09:00~09:59에서는 09:30 이전 실행 시 `followupScheduledAt <= now` 미충족으로 하루 지연 위험). 발송 로직·09:30 예약 계산은 그대로, 10/8 A안(오전 10시대)과 일치
      - ~~D-1 과도기 리드 소급 발송~~ — 범위 제외(P 과도기 종료로 해당 없음) / ~~D-2 영업이사 역할 안내~~ — 범위 제외(09/06 모바일 매뉴얼 v2 발송으로 대체)
      - **E 구현 2차(T2 너처·Calendly·LLM 상세본·Broadcasts)** — 이 마일스톤에서 분리해 **Phase 1.5 트랙(~10/31) 직속으로 이관, 동결 게이트 유지(실응답 3/5, HOT 1/1)**. 일정은 게이트 충족 시 재조정(임시 10/31)
  - 🔧 **2026-09-05 영업 알림 메일 수신 구조 변경(첫 발송 준비)** — 사용자 결정: 새 리드 알림 메일의 수신(to)=영업이사, 참조(cc)=기술이사. `sendResendEmail`에 `cc` 지원 추가(`src/lib/resend.ts`), `src/actions/ax-check.ts`가 `SALES_NOTIFY_CC_EMAIL`(선택, 수신과 같으면 무시)을 cc로 넣도록 수정, Vitest 2건 추가, `.env.example`·`CONTENT_GUIDE.md` 갱신. **후속(사용자)**: Vercel Production/Preview에 `SALES_NOTIFY_EMAIL=obaamg1017@coredxi.com`(변경), `SALES_NOTIFY_CC_EMAIL=devcoredxi00@coredxi.com`(신규) 등록 후 재배포 → 테스트 리드 1건으로 수신·참조 확인. 이 세션(원격)에서는 tsc만 통과 확인, vitest·lint는 로컬/CI에서 확인 필요. 같은 날 영업이사 첫 발송 지원 산출물 제작: `docs/superpowers/assets/sales-followup/20260905_안내문_사내_AX체크영업이사사용매뉴얼_v2.pdf/.docx`(모바일 사용 매뉴얼) + `20260905_템플릿_사내_AX체크첫링크카톡메시지_v1.md`(카톡 메시지 4종). 1-10 실기기 테스트는 사용자가 완료 확인(2026-09-05), 1-11 첫 링크 발송만 남음
  - ✅ **C단계 구현, 계획보다 앞당겨 완료(2026-09-02~09/03)** — `feat/ax-check-auto-followup` 브랜치를 따로 만들지 않고 **main에 직접 커밋 18건**으로 구현·배포됨(계획 5-C 항목 순서와 다름, 계획서 브랜치 지침에서 벗어난 점 기록). `followupStatus` 등 7필드 마이그레이션 프로덕션 반영 완료(`prisma migrate status`로 확인), 영업일 계산(`business-days.ts`)·T0/T1 발송 파이프라인(`followup.ts`)·Vercel Cron(`/api/cron/ax-check-followup`, 매일 09:30 KST)·`/admin/leads` 팔로업 패널(보류·해제·지금 보내기·본문 수정·이력)·결과 화면/`/privacy`/`CONTENT_GUIDE.md` 문구 전부 반영, CI(lint/tsc/vitest) 전 커밋 green. **C-8 프로덕션 검증도 완료** — Notion 액션 DB(fifty-ledger)에 다른 세션에서 이미 사용자 확인을 거쳐 완료 처리된 기록 확인(T0/T1 수신, 관리자 보류/해제/지금 보내기, 크론 인증, Vercel 프로덕션 env 등록 전부 통과). 이번 세션에서 직접 확인한 것: `ref=test-c8` 테스트 리드 제출→영업이사 알림 수신(09/02 22:42, Gmail), 등급×업종 9건 육안 검수 신규 진행(09/03) 중 답변 인용 조사 병기("을(를)") 어색함 발견해 `objectParticle()` 헬퍼로 수정(커밋 `acb9561`). **유일하게 남은 것**: Playwright E2E(`ax-check.spec.ts`) 재실행 — 프로덕션 DB 직결이라 세션에서 임의 실행 보류. 체크리스트 상세는 액션플랜·설계문서에 반영(2026-09-03, Notion과 재동기화)

  **2026-09-06 재실행 완료(사용자 확인 후 진행)**: 1차 실행 실패 — `e2e/ax-check.spec.ts`의 Q3(반복 업무) 체크박스 라벨이 09-01 v2 카탈로그 반영 전 문구("제안서·견적서 작성" 등)로 남아있어 발생한 테스트 코드 노후화(실제 제출 전 실패라 DB·메일 부작용 없음). 라벨을 현재 `catalog.ts` v2 문구("견적·내역서·투찰 서류 작성"·"나라장터 입찰 공고 탐색·적격심사 서류 준비")로 수정(커밋 예정) 후 재실행 → **골든패스 PASS**(제출→결과 화면 문구 정상, 관리자 로그인 확인부는 로컬 `E2E_ADMIN_EMAIL` 미설정으로 정상 skip). 이 실행으로 생성된 프로덕션 테스트 리드는 `/admin/leads`에서 삭제 필요
- 🚧 **2단계 보강 (09/08~09/26) — 2026-09-02 재편**: 자동 팔로업 시퀀스(T0 즉시 요약 메일·T1 D+2 상세 진단 자동 발송·관리자 보류/즉시발송·영업일 계산·Vercel Cron) **구현 완료(위 항목 참고, 계획보다 이르게 09/02~03 마무리)**. 남은 것: 완료율 점검(20% 미만이면 문항 8→6), `/solutions` 단일 오퍼 재편(+`/admin/solutions` 폼·가이드 갱신), `/about` 레퍼런스 중심 축약, 블로그 1편 — 전부 미착수. LLM 상세 진단서는 자동 발송 파이프라인 위의 후속 개선(응답 20건 이상)으로 이동
  - **2026-09-06 진행 방식 확정**: 완료율 점검은 실응답 5건 이후에만(데이터 없으면 09/08 착수 대신 발송 독려 우선). `/solutions` 재편은 CMS 텍스트 범위 우선(`PageContent` 구조 변경 최소화), `/about` 축약은 CMS만으로(코드 없음). 블로그 1편은 08-31 영업이사 인터뷰 "자주 받는 질문" 기반으로 사용자 + AI 비서가 작성(소싱 정책 16번). ✅ Vercel env(`SALES_NOTIFY_EMAIL` 변경·`SALES_NOTIFY_CC_EMAIL` 신규) 등록·재배포·테스트 리드 1건 제출로 확인 완료(2026-09-06 저녁, 사용자 확인 — 영업이사 메일함 To·기술이사 메일함 Cc 양쪽 정상 수신). ✅ Playwright `ax-check.spec.ts` 재실행 완료(2026-09-06, 위 1-B 항목 참고 — 테스트 코드 노후화 수정 후 PASS). **첫 조각 = Safety-RAG 사례 섹션 — 구현 2026-09-15, ✅ 운영 게시(2026-11-08, PR #11 merge `c40e8f9`)** — 사례 PDF 웹 게시본 v1.1 `public/docs/safety-rag-case-study.pdf` 운영 200·application/pdf(74,635B) 확인, `/solutions` 사례 섹션·데모 CTA(`/contact?source=safety_docs` → 문의 유형 자동 설정) 운영 확인. ✅ Vercel env `AX_CHECK_SAFETY_CASE_STUDY_URL` Production·Preview 등록·재배포(2026-11-08, 사용자 대시보드). ✅ `/ax-check` Q9 PDF 버튼 사용자 internal-test 확인(2026-11-08, 운영 PDF = main 파일 해시 일치). ⬜ 해당 internal-test 리드 개별 삭제. 09-10 Q9 항목 반영일은 2026-09-11 노션 기록 완료.
  - 🔧 **2026-09-10 안전서류 분기(Q9) 추가** — Safety-RAG 오너 분기 전달물(9/10, 9/9 전달 분 실행 큐 누락 재전달) 반영: `/ax-check`에 Q9(안전서류 작성 시간) 문항 추가, 월 4시간 이상 응답 시 결과 화면·T1 메일에 Safety-RAG 사례 PDF·10분 데모 CTA(`/contact?source=safety_docs`, 새 폼 없이 기존 문의 폼 재사용) 노출. DB 스키마 변경 없음(기존 `answers`/`summary` Json 컬럼 재사용). `/admin/leads`에 Q9 집계 스트립 추가. **후속(사용자)**: ① Safety-RAG 오너로부터 도입 사례 PDF 최종본 수령 → `public/docs/` 게시 → Vercel `AX_CHECK_SAFETY_CASE_STUDY_URL` 등록 ② 반영일을 Safety-RAG 오너 프로젝트에 통보(응답 집계 시작일로 기록, 스펙 6번 완료 기준).
- ✅ **3단계 닫기 (09/29~10/31, 종료 판정 2026-11-08)** — 팔로업 뉴스레터 발송 설계·1호 발송(옵트인 대상만, 시스템 자동 + 사용자 승인), Calendly 임베드로 결과 화면 CTA → 미팅 예약, 업종 확장(건설 등) 여부 결정, 종료 보고 — **착수 게이트: 실응답 5건 + HOT 1건(2026-09-06)**. 결과: 발송 시스템 구축·운영 배포 완료, 1호 실제 발송·Calendly는 게이트 미충족으로 이월, 업종 확장 보류(A안), 종료 보고 확정
  - ✅ **2026-09-28 팔로업 뉴스레터 발송 시스템 기본설계 확정** — 포스코 뉴스배포관리시스템 벤치마크, 열린 질문 5건(광고 표기·단일 캠페인·IT·경제지 매체 재구성·화 08:00·요약 노출) 사용자 확정. 설계: `docs/superpowers/specs/2026-09-28-newsletter-distribution-design.md`. **다음**: 0단계 준비(네이버 검색 API 앱 등록 → `NAVER_SEARCH_CLIENT_ID/SECRET`, 매체 RSS URL 조사·시드 CSV, 1호 키워드 확정)는 게이트와 무관하게 진행 가능 / 1단계 MVP(모델 6종·수집·규칙 선별·위저드·검토후발송·Cron) 코드 착수는 게이트(실응답 5건 + HOT 1건) 충족 후, 액션플랜 `docs/superpowers/plans/`에 별도 작성
- [x] 뉴스레터 발송 시스템 1단계(MVP) 코드 구현 — 계획 docs/superpowers/plans/2026-10-04-newsletter-distribution-mvp-implementation-plan.md (2026-10-04 코드 구현 완료. 마이그레이션 적용·프로덕션 E2E·1호 발송은 계획 Task 16에서 진행. 저장된 캠페인은 임시저장으로 되돌릴 수 없고, 임시저장 캠페인은 수집·기사 추가·발송 불가, 호 편집은 저장 후에만 미리보기·검토요청·승인·발송 가능)
  - [x] **수신거부 방식 변경 (2026-10-20, 후속 개선 묶음 ③ 중 실발송 선행 항목)** — `/unsubscribe/[token]` GET은 확인 화면만(이메일 가림 표시), 해지는 "구독 해지" 버튼 서버 액션(`confirmUnsubscribe`, POST·rate limit 20회/시간). 메일 헤더는 RFC 8058 원클릭: `List-Unsubscribe: <…/api/newsletter/unsubscribe/{token}>` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click`(내부 수신자 mailto에는 Post 헤더 없음). 원클릭 API는 POST + 본문 `List-Unsubscribe=One-Click`일 때만 해지(60회/10분/IP), GET은 확인 화면으로 303. 사유: GET 링크만으로 해지되면 사내 메일 링크 검사기가 미리 열어 구독이 풀릴 위험. 테스트 +14(전체 571 통과). **2026-10-24 PR #12 Squash 병합(`8cfeaa3`)·운영 배포 완료** — 로컬 `tsc --noEmit` 0 오류 검증, E2E `e2e/newsletter-unsubscribe.spec.ts` 2건 추가, 운영 curl 확인(원클릭 GET 303·One-Click POST 잘못된 토큰 404·본문 없는 POST 400, CSP 헤더 적용). 실메일 확인 화면 점검은 사용자 수동 진행(원클릭 헤더는 실발송 금지로 curl 결과로 갈음). 후속 묶음의 나머지(수집 저장 배치화·네이버 미리보기 버튼·승인 시점 스냅샷 등)는 미착수
  - ✅ 2026-10-05 운영 배포·내부 시험 통과(검토 메일 수신) — 네이버 검색 API 신규 발급 종료로 RSS 12곳만 수집(NAVER API HUB 전환은 별도 액션), Vercel 함수 리전 icn1 고정, 선택 0건 발송 차단, 인사말 규칙 기반 자동 초안(저장 전 호만, AI 미사용 — AI 인사말은 게이트 후 백로그). 실제 구독자 1호 발송(Task 16 Step 7)은 게이트(실응답 5건 + HOT 1건) 후
- Phase 2에서 이동: 예약/미팅 시스템 → 이 트랙 3단계로 흡수. CMS 구조 편집·댓글·관리자 다크모드는 Phase 2에 잔류(11월 이후)

---

## 1-C. 진행 중 — 블로그 콘텐츠 재건 트랙 🚧 (2026-10-26 착수, 8주)

> 상시 콘텐츠 운영(Phase 1 DoD 미포함). 블로그 글의 단일 CTA는 3분 AX 체크, 블로그·영업 링크 유입 → AX 체크 응답 전환을 ref 코드로 측정. 새 기능 동결 게이트(2026-09-06)와 충돌하지 않도록 측정 장치·표시 정리로 범위 한정, DB 스키마 변경 없음. 설계: `docs/superpowers/specs/2026-10-26-blog-attribution-design.md`

- [x] 블로그 본문·하단 CTA의 `/ax-check` 링크에 `ref=blog-{slug}` 자동 부여(작성자 ref 유지) — 하단 CTA를 문의하기 → 3분 AX 체크로 전환
- [x] 첫 방문 ref 유지 — `?ref=`로 처음 들어온 ref를 탭 단위 sessionStorage에 보관, ref 없는 `/ax-check` 도착 시 적용(URL > 세션), 저장소 실패 시에도 정상 동작
- [x] ref 값 검증 `^[a-z0-9-]{1,80}$`(서버 `submitAxCheck`도 동일 적용, 부적합 시 ref 없음으로 저장)
- [x] `/admin/leads` ref 필터(전체·블로그 묶음 blog-*·ref 없음·개별 ref, 건수 표시)
- [x] 공개 글 0개 카테고리 사이드바 숨김(A안) — 직접 URL은 빈 상태 화면 유지, CMS는 전체 표시
- [x] AX 체크 진행 표시 "1 / 10" → "질문 n / 9" + 연락처 단계 "마지막 단계"
- [ ] `/cases` 샘플 의심 사례 — **사용자가 관리자 화면(`/admin/portfolio`)에서 직접 삭제하기로 결정(2026-10-26)**. Portfolio에 공개 여부 필드가 없어 "비공개" 대신 삭제(설계 메모 4번)
  - 백로그: `Portfolio.isPublished` 컬럼(수동 migration) — **실제 사례 첫 등록 시** 함께 도입
- [x] GA4 비콘 CSP 차단 수정 — `connect-src`에 `https://www.google.com`(페이지 이탈 시 `user_engagement` 비콘 `/g/collect`, 실측 차단 확인)·`https://*.analytics.google.com`(GA4 지역 수집 엔드포인트) 추가, `*.google.com` 와일드카드는 열지 않음. Playwright `e2e/csp-violations.spec.ts`로 `/`·`/blog`·`/ax-check` CSP 위반 콘솔 오류 0건 확인(개발 서버 전용 eval 위반 제외)
- [x] 사이트맵에서 공개 글 0개 블로그 카테고리 제외 — 사이드바와 같은 `listPublicBlogCategories()` 재사용
- [x] eslint ignore에 `.claude/worktrees/**` 추가 — `npm run lint` 전체 오류 0건(경고 29건은 기존)
- [x] PR #13 병합(c0c0dc5)·운영 배포 완료(2026-10-26), 운영 CSP·CTA ref·사이트맵 확인
- [ ] 운영 실제출 검증: ref=internal-test → /admin/leads 반영 확인 후 테스트 리드 삭제
- [ ] GA4 실시간 user_engagement 수신 확인
- [x] 회사 소식 2편 slug 정리(2026-12-05) — `post-f661471d71`→`blog-reopen`, `3-ax-ax`→`ax-check-and-brochure`(ID 기준 데이터 수정, `scripts/one-off/2026-12-05-fix-blog-slugs.ts`), 옛 주소는 `next.config.ts` 308 리다이렉트
- [x] 고객 사례 W2 slug 정리(2026-12-06) — `si-ax-9`→`case-ax-strategy-security-si`(ID 기준 데이터 수정, `scripts/one-off/2026-12-06-fix-blog-slug-w2.ts`), 옛 주소는 `next.config.ts` 308 리다이렉트
- [x] 블로그 OG 이미지를 커버와 무관하게 네이비 기본 템플릿으로 통일(2026-12-06, A안) — 커버 위 제목 이중 표시·WebP 커버 500 해소. 성공사례(`/cases`) OG는 기존대로 썸네일 배경 사용
- [x] Playwright 정리(2026-12-06) — 시간 제한 조정(test 90s·expect 15s·navigation 60s·webServer 180s, 개발 서버 유지), `blog-social-meta`는 글 주소 직접 진입 + og:title/og:image 각 1개 검증으로 변경(2개는 개발 모드 클라이언트 이동 시에만 발생, 운영 1개 확인). 기본 실행 결과 실패 9→2·통과 4→10·건너뜀 7→8(`cases-detail`은 등록 사례 0건이라 skip)
- [ ] `/solutions` 소개서 다운로드 버튼이 운영에서 안 보임 — 카드 배지가 "AX 전환 컨설팅"으로 바뀌었는데 `src/app/solutions/page.tsx`가 `badge === "AX 컨설팅"`일 때만 버튼을 그림. `e2e/solutions-brochure.spec.ts` 실패 원인(2026-12-06 확인)
- [x] 관리자 블로그 에디터에 slug 입력란(자동 생성값 미리보기·수정·중복 검사, 2026-12-06 구현) — 4주차 점검 이후 블로그 자동화 논의 때 우선순위 결정 → **2026-12-06 착수 결정**: 두 번째 사례 발생(12/06 고객 사례 W2 `si-ax-9`)으로 앞당김. 새 글·임시저장 글만 입력 가능, 발행 글 읽기 전용, 스키마 변경 없음. 설계 `docs/superpowers/specs/2026-12-06-blog-slug-input-design.md`

---

## 2. 개선이 필요한 항목 🔧

- ✅ **`/solutions` 소개서 버튼 사라짐 복구 (2026-12-06)** — 노출 조건이 배지 문구(`=== "AX 컨설팅"`) 비교라 11/13 CMS 문구 변경("AX 전환 컨설팅") 후 버튼이 사라졌음. 카드 위치(`BROCHURE_CARD_INDEX`) + URL 유무 기준으로 변경, 스키마 변경 없음. 문구 비교로 기능을 켜고 끄는 다른 곳: 코드 조사 결과 없음(2026-12-06 `src/` 전수 검색)
- ✅ **로컬 Vitest 파일 28개 로드 실패 해결 (2026-12-06)** — CI(main 최근 실행 `47543396052`)는 64파일·637테스트 전부 통과, 로컬만 실패. 원인: 작업 폴더가 소문자 드라이브(`c:\…`, VS Code·Git Bash)로 잡히면 Vitest가 같은 파일을 `C:/`·`c:/` 두 모듈로 취급해 `vi.mock()`이 적용되지 않음 → 실제 `src/lib/prisma.ts`(DATABASE_URL 검사)·next-auth(`next/server` 해석 실패)가 로드됨. 보고된 두 에러는 증상이지 원인이 아니었음(PowerShell `C:\`에서는 원래 설정으로도 통과). 조치: `vitest.config.ts`에서 `root` 드라이브 문자를 대문자로 고정 — 로컬 28실패/36통과 → 64/64파일·637/637테스트 통과. 더미 DATABASE_URL·패키지 변경 불필요(`.env.test.example` 미추가). 남은 일: 없음. 참고 — 로컬은 pnpm, CI는 `npm ci`(package-lock)로 설치 방식이 다름(이번 원인과는 무관)
- 💡 **블로그 OG 기본 템플릿 배경에 예전 SVG 커버 느낌(그라데이션·둥근 테두리 패널) 재현** — 선택 과제, 사용자 결정(2026-12-06): 현재 단색 네이비 유지

- ✅ **E2E 운영 쓰기 차단 + 관리자 "테스트 데이터 정리" (2026-11-08 착수·완료, PR #17 squash `1e48044` 운영 배포, 사용자 1안)** — 로컬 E2E가 운영 DB·Resend를 그대로 써서 11/8 전체 실행 시 운영에 테스트 리드·문의가 생긴 사고 대응. ① 쓰기 스펙(ax-check·contact-form·admin-blog-publish·admin-newsletter·password-reset)은 `E2E_ALLOW_WRITES=1` + `E2E_CONFIRM_DB_HOST` 2단 확인 없으면 skip ② `/admin/contact`·`/admin/leads`에 SUPER_ADMIN 전용 "테스트 데이터 정리"(`[E2E TEST]` 표식 AND 조건). E2E 전용 DB(2안)는 미채택. 설계: `docs/superpowers/specs/2026-11-08-e2e-prod-write-guard-design.md`. ✅ 운영 기존 테스트 데이터 정리(2026-11-08, 사용자 실행 — 문의 21건 삭제, 잔여 문의 7·리드 3건 모두 비E2E 확인)
  - 운영 메모 — 기본 `npm run test:e2e`(=`test:e2e:readonly`)는 쓰기 스펙을 건너뛴다(운영 DB 보호)
  - 운영 메모 — 한 스펙만: `npx playwright test e2e/<파일>.spec.ts` (Windows에서 `npm run … -- <필터>` 사용 금지 — 필터 미전달로 전체 실행됨)
  - 운영 메모 — 쓰기 스펙을 꼭 돌려야 하면 `E2E_ALLOW_WRITES=1 E2E_CONFIRM_DB_HOST=<호스트>`를 주고, 끝나면 관리자 화면 "테스트 데이터 정리"로 지운다
  - 범위 밖(필요 시 후속): E2E가 만든 `[E2E TEST]` 블로그 글·뉴스레터 캠페인 정리
- 🔧 **블로그 콘텐츠 전량 소실 및 재건 (2026-08-14)** — coredxi.com 블로그 게시물 다수가 외부 콘텐츠를 복사·붙여넣기한 것으로 확인되어 관리자 페이지에서 전체 삭제. 발단은 사용자의 별도 프로젝트(애드센스 포트폴리오)에서 `fiftyvibe.kr` 애드센스 거절을 계기로 같은 구글 계정에 있던 coredxi.com을 점검하며 발견된 것. coredxi.com은 애드센스 수익화 목적이 아니므로 애드센스 제외 자체는 로드맵에 영향 없음. 재건 전략(브랜드 구조·콘텐츠 소싱·재발 방지책)은 설계 문서로 확정: `docs/superpowers/specs/2026-08-14-content-brand-strategy-design.md`, 실행 순서: `docs/superpowers/plans/2026-08-14-content-rebuild-action-plan.md`, 소싱 정책은 `CONTENT_GUIDE.md` 16번에 반영 완료
  - ✅ **2026-08-14 결정·확인 완료**: 바이라인은 대표 실명 병기 없이 "CoreDXI 팀" 명의로 통일 / 크몽·숨고 리스팅은 AI·AX 컨설팅으로 명확히 포지셔닝되어 있음을 사용자가 확인 / 삭제된 블로그 URL은 `sitemap.ts`(PUBLISHED만 동적 조회) + `blog/[slug]/page.tsx`의 `notFound()` 처리로 이미 정상 404 — 코드 조사로 확인, 추가 조치 불필요
  - **2026-08-14 상세 액션플랜 작성**: 후보 5편 정리, 편당 재가공 체크리스트, 3주 타임라인(항목4 퍼널 대시보드 2단계와 병행) — `docs/superpowers/plans/2026-08-14-phase1-item4-5-action-plan.md` 참고
  - ✅ **①클러스터 재가공·발행 완료 (2026-08-15)** — 후보 5편 중 3편(클로드 코워크 사용법·Notion 업무 자동화·클로드 메모리 기능) + 후보 외 대체 1편(클로드 잘 쓰는 법 5단계) 총 4편을 CoreDXI 톤으로 재가공(1인칭→법인 주어, 바이라인 "CoreDXI 팀", 출처·확인일자 유지)해 신규 카테고리 "AI 실무 활용"으로 발행 완료. `scripts/publish-blog-drafts.ts`(신규)로 마크다운→Tiptap JSON 변환·브랜드 톤 SVG 이미지 생성(커버+섹션별, `src/lib/blog-card-image.ts`)·DRAFT 등록을 자동화, 관리자 검수 후 발행은 사람이 진행
  - ✅ **발행 과정에서 발견한 프로덕션 버그 2건 수정**: (1) 목록 카드 썸네일이 `aspect-[16/10]` 크롭에 걸려 텍스트가 잘리던 문제 — 이미지 생성 시 안전 여백(160px) 확보로 해결. (2) `/blog/[slug]` 상세 페이지가 빌드 이후 새로 발행된 글에서 500 에러(`DYNAMIC_SERVER_USAGE`, CSP nonce용 `headers()`와 `generateStaticParams()`+ISR 충돌) — `dynamic = "force-dynamic"`으로 수정, PR #1로 `main`에 핫픽스 배포·확인 완료
  - ✅ **`/cases/[slug]` 동일 계열 잠재 이슈 후속 조치 완료 (2026-08-15)** — 코드 조사 + 로컬 프로덕션 빌드(`next build`)·신규 사례 등록 후 실제 요청으로 재현 테스트해 확인: 이 라우트는 `generateStaticParams()`가 없어 오늘 시점엔 `/blog/[slug]`와 같은 `DYNAMIC_SERVER_USAGE` 크래시가 재현되지 않는다(빌드 결과 이미 "ƒ Dynamic", 응답은 매번 `Cache-Control: private, no-store`이고 nonce도 요청마다 새로 발급됨을 확인 — `revalidate = 60`은 실질적으로 죽은 설정이었음). 다만 훗날 이 라우트에 `generateStaticParams()`가 추가되면 `/blog/[slug]`와 동일하게 크래시할 잠재 위험이 남아 있어, 재발을 원천 차단하고 죽은 `revalidate` 설정도 함께 정리하는 차원에서 선제적으로 `dynamic = "force-dynamic"`을 명시(동작 변화 없음). 검증: Vitest 135개·`tsc --noEmit`·lint 통과, Playwright E2E는 이 변경과 무관하게 기존에도 실패하던 `admin-login.spec.ts`("잘못된 비밀번호" 케이스, 수정 전 코드로도 동일 실패 확인) 1건을 제외하고 전부 통과 — 해당 실패는 이번 작업 범위 밖이라 별도 트랙으로 남김

---

## 3. 결정 완료 (재검토 불필요)

- **Notion API 연동**: 앱 기능으로 확장하지 않고 현 상태(git post-commit 훅을 통한 개발 워크플로 기록용) 유지하기로 결정 (2026-07-07)
- **블로그 검색**: Postgres full-text search(tsvector)는 한국어(띄어쓰기 기반이 아닌 언어)에 부적합하다고 판단, 서버사이드 ILIKE 부분 문자열 검색으로 구현
- **CMS 편집 범위**: 홈/소개/솔루션 페이지는 텍스트만 편집 가능하도록 구현 — 카드 개수·아이콘·레이아웃 구조는 고정 (구조 편집까지 지원하려면 재설계 필요)
- **블로그 전량 삭제 후 URL 404·sitemap 상태**: 2026-08-14 코드 조사로 정상 동작 확인(`sitemap.ts` 동적 조회 + `blog/[slug]` `notFound()` 처리) — 추가 조치 불필요, 재검토 불필요
- **블로그 콘텐츠 바이라인**: 대표 개인 실명 병기하지 않음, "CoreDXI 팀" 명의로 통일 (2026-08-14 결정)
- **AX 체크 1단계는 LLM 없이 규칙 기반 요약**: 응답 20건 누적 전까지 LLM 분석을 붙이지 않는다 — 즉시성·비용·재현성 우선, LLM은 2단계 "관리자 검토 후 발송"으로 도입 (2026-08-22 결정)
- **AX 체크 타깃 업종**: IT·통신·AV 시스템 구축 업체 우선. 동진기술(종합건설)은 지인 경유 예외 건으로 깔때기를 타지 않으며, 건설업 추가는 3단계에서 응답 분포 보고 결정 (2026-08-22 결정)

---

## 4. 향후 계획 💡

> Phase 1 잔여 3개 항목(뉴스레터 구독/소셜 메타태그 강화/전환 퍼널 대시보드)의 착수 순서·설계 방향은
> `docs/superpowers/plans/2026-08-05-phase1-remaining-action-plan.md` 참고 (2026-08-05 작성)
> — **소셜 메타태그 강화는 2026-08-07 완료**, **뉴스레터 구독은 2026-08-08 완료**, **전환 퍼널 대시보드는 1단계(이벤트 태깅) 2026-08-08 완료, 2단계(시각화 UI) 구현 2026-08-14 완료, 실 데이터 검증·배포 2026-08-30 완료** — **Phase 1 공식 종료.**
> **Phase 2 재정의(2026-09-06 사용자 결정)**: 8/3 원안(CMS 구조 편집·댓글/반응·관리자 다크모드)은 "홍보팀이 쓰는 마케팅 플랫폼"을 전제로 했으나, 실제 리드 채널이 영업이사 아웃바운드로 바뀌고 4인 분산 체제에 별도 홍보팀이 없어 **"영업 도구 고도화"로 재정의**. 착수는 Phase 1.5 종료 후(11월 이후), 우선순위는 Phase 1.5 실응답 데이터로 재확정. 상세: 기획서 3-B·4번 Phase 2·7-C

### 중기 — Phase 2 후보 (영업 도구 고도화, 11월 이후)

- 💡 **리드 알림·처리 편의** — 카카오톡 실시간 알림, `/admin/leads` 필드 확장(담당자·다음 액션·통화 메모) — 2026-08-31 영업이사 인터뷰 범위 밖 요구
- 💡 **응답 데이터 기반 개선** — 완료율·등급 분포에 따른 문항 조정, LLM 상세 진단서(응답 20건 이후), 업종 확장(건설 등)
- 💡 **콘텐츠 파생 파이프라인** — 진단 응답 익명 통계 → 블로그/FAQ 자동 초안(AI 비서), T2 너처 메일 소재화
- 💡 **Notion-세일즈 CRM 연계 재검토** — `/admin/leads`가 실제 파이프라인이 되면 노션 액션 DB 연동 필요성 재평가

### 아이디어 주차장 (당장 스코프에 넣지 않음)

- 💡 **댓글/반응 기능** — 블로그 좋아요·댓글 (2026-09-06 Phase 2에서 이동)
- 💡 **관리자 패널 다크모드** — 공개 페이지는 완료(위 1번 참고), `/admin/**`은 범위 밖 (2026-09-06 Phase 2에서 이동)
- 💡 **CMS 구조 편집 확장** — 홈/소개/솔루션 카드 개수·순서 재설계 (2026-09-06 Phase 2에서 이동)
- 💡 **회원 전용 콘텐츠 영역** — 로그인 회원 전용 심화 자료·리포트
- 💡 **다국어(i18n) 지원** — 국내 세그먼트 첫 계약 전까지 착수하지 않음
- 💡 **예약/미팅 시스템** — → **2026-08-22 Phase 1.5 3단계로 이동**(위 1-B 참고)

---

## 5. 알려진 이슈

| 이슈 | 설명 | 우선순위 |
|------|------|----------|
| **Prisma 마이그레이션 주의** | `DATABASE_URL`이 개발/프로덕션 분리 없이 단일 Supabase 프로젝트를 가리킴. `prisma migrate dev`는 `contacts`/`contact_settings`(Supabase 직접 생성 테이블) 때문에 드리프트 감지→스키마 전체 리셋을 유도함. **반드시 수동 `migration.sql` 작성 + `prisma migrate deploy`만 사용할 것** | 높음 (데이터 손실 위험) |
| next-auth beta | `5.0.0-beta.31` — 2026-07-07 기준 아직 stable 미출시, 조치 불필요 | 낮음 |

---

## 6. 의존성 관리 메모

- `@tiptap/*` 패키지는 `package.json` `overrides`로 `3.13.0`에 고정 (버전 충돌 방지) — 업그레이드 시 주의
- `next-auth`는 `5.0.0-beta.31` 베타 버전 — 2026-07-07 기준 최신도 여전히 beta, stable 출시 시 마이그레이션 검토
- `prisma`는 `7.x` — 주요 버전 업 시 마이그레이션 스크립트 필요. **스키마 변경은 위 "알려진 이슈"의 Prisma 마이그레이션 주의사항을 반드시 따를 것**
