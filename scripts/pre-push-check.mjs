import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, isAbsolute, join } from "node:path";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const npmCli = process.env.npm_execpath;
const npm = npmCli ? process.execPath : "npm";
const npmArgs = npmCli ? [npmCli] : [];
const sourceRoots = ["app", "components", "lib", "services", "types", "data", "hooks"];

function filesUnder(relativePath) {
  const absolutePath = isAbsolute(relativePath) ? relativePath : join(root, relativePath);
  if (!existsSync(absolutePath)) return [];
  if (!statSync(absolutePath).isDirectory()) return [absolutePath];

  return readdirSync(absolutePath, { withFileTypes: true }).flatMap((entry) => {
    const child = join(absolutePath, entry.name);
    return entry.isDirectory() ? filesUnder(child) : [child];
  });
}

function run(command, args, { allowFailure = false } = {}) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  if (!allowFailure && result.status !== 0) process.exit(result.status ?? 1);
  return result.status ?? 1;
}

console.log("Checking for secrets in source...");
const secretPattern = /sk_live_|sk_test_|eyJhbGciOiJ[A-Za-z0-9_-]{10,}|SUPABASE_SERVICE_ROLE_KEY=ey|GOOGLE_CLIENT_SECRET=[^y]/i;
const sourceFiles = sourceRoots.flatMap(filesUnder);
const secretMatches = sourceFiles.filter((file) => secretPattern.test(readFileSync(file, "utf8")));
if (secretMatches.length > 0) {
  console.error("Potential secrets found in source files:");
  secretMatches.forEach((file) => console.error(`  ${file.slice(root.length + 1)}`));
  process.exit(1);
}

console.log("Verifying env files are gitignored...");
for (const file of [".env", ".env.local", ".env.production.local"]) {
  if (existsSync(join(root, file))) {
    const result = spawnSync("git", ["check-ignore", "-q", file], { cwd: root });
    if (result.status !== 0) {
      console.error(`${file} exists but is NOT gitignored`);
      process.exit(1);
    }
  }
}
console.log("Env files gitignore OK");

console.log("Running lint...");
run(npm, [...npmArgs, "run", "lint"]);

console.log("Running production build...");
run(npm, [...npmArgs, "run", "build"]);

console.log("Checking for console.log in app/components/lib...");
const consolePattern = /console\.(log|debug|info)\(/;
const consoleMatches = ["app", "components", "lib"]
  .flatMap(filesUnder)
  .filter((file) => [".ts", ".tsx"].includes(extname(file)))
  .filter((file) => consolePattern.test(readFileSync(file, "utf8")));
if (consoleMatches.length > 0) {
  console.warn("Found console.log calls; review before pushing:");
  consoleMatches.forEach((file) => console.warn(`  ${file.slice(root.length + 1)}`));
} else {
  console.log("No console.log in production paths");
}

console.log("Running npm audit (informational)...");
run(npm, [...npmArgs, "audit"], { allowFailure: true });

console.log("Pre-push checks passed!");
