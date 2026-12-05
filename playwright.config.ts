import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  // 로컬 E2E는 개발 서버(next dev)라 페이지별 첫 컴파일이 수십 초 걸린다 — 30초 기본값으로는
  // 첫 진입·클라이언트 이동이 시간 초과로 실패했다(2026-12-06). 운영 빌드 서버로 바꾸면 빌드 시
  // Sentry 업로드·prisma generate까지 돌아 로컬 1회 실행 비용이 커서 시간 제한 조정으로 대응한다.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    trace: "on-first-retry",
    navigationTimeout: 60_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
