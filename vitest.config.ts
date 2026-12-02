import path from "node:path";
import { defineConfig, type Plugin } from "vitest/config";

const root = import.meta.dirname;

/** `server-only` throws outside React Server Components; tests run in plain Node, so stub it. */
const stubServerOnly: Plugin = {
  name: "stub-server-only",
  enforce: "pre",
  resolveId: (id) => (id === "server-only" ? "\0server-only" : null),
  load: (id) => (id === "\0server-only" ? "export {};" : null),
};

export default defineConfig({
  plugins: [stubServerOnly],
  resolve: {
    alias: [{ find: /^@\//, replacement: `${path.resolve(root, "src")}/` }],
  },
  // Next sets tsconfig "jsx": "preserve"; tests need JSX compiled (Vite 8 uses oxc).
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
