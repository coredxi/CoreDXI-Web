import { defineConfig } from "vitest/config";

export default defineConfig({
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
