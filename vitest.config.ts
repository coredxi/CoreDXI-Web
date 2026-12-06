import { defineConfig } from "vitest/config";

// Windows에서 작업 폴더가 소문자 드라이브(c:\…, VS Code 터미널 등)로 잡히면 Vitest가
// 같은 파일을 C:/…와 c:/… 두 모듈로 취급해 vi.mock()이 적용되지 않는다(실제 prisma·next-auth가
// 로드돼 DATABASE_URL·next/server 에러로 파일 28개 로드 실패). root의 드라이브 문자를 대문자로 고정한다.
const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());

export default defineConfig({
  root,
  // og-image.tsx 등 JSX 모듈을 테스트에서 import할 수 있도록 (tsconfig는 Next용 jsx: preserve)
  oxc: { jsx: { runtime: "automatic" } },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
