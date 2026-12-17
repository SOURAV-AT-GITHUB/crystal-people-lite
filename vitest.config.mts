import { defineConfig } from "vitest/config";

// On Windows, a lowercase drive letter in the working directory (e.g. "c:\...") makes Vitest load
// its own modules twice and crash. Normalise the root to an uppercase drive letter.
const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());

export default defineConfig({
  root,
  test: {
    include: ["src/**/*.test.ts"],
  },
});
