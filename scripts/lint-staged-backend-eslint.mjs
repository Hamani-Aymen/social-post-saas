import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "backend",
);
const stagedFiles = process.argv.slice(2);

if (stagedFiles.length === 0) {
  process.exit(0);
}

const relativeFiles = stagedFiles.map((file) =>
  path.relative(backendRoot, path.resolve(file)).replace(/\\/g, "/"),
);

const eslintJs = path.join(
  backendRoot,
  "node_modules",
  "eslint",
  "bin",
  "eslint.js",
);

const result = spawnSync(
  process.execPath,
  [eslintJs, "--fix", ...relativeFiles],
  {
    cwd: backendRoot,
    stdio: "inherit",
  },
);

process.exit(result.status ?? 1);
