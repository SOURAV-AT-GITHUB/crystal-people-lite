// Runs Vitest with an uppercase Windows drive letter in both the working directory and the
// Vitest entry path. A lowercase "c:\..." (common in npm scripts and VS Code terminals) makes
// Vitest load its own modules twice and crash with "Cannot read properties of undefined".
// On macOS/Linux this is a plain pass-through.
import { spawnSync } from "node:child_process";
import path from "node:path";

const upperDrive = (p) => p.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const cwd = upperDrive(process.cwd());
const vitest = path.join(cwd, "node_modules", "vitest", "vitest.mjs");

const result = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd,
  stdio: "inherit",
});
process.exit(result.status ?? 1);
