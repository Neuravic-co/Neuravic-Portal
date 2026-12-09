// Keeps the Codex skills identical to the Claude skills: node scripts/sync-skills.mjs [--check]
// .claude/skills is the source; .codex/skills is a copy. With --check, exits 1 if they differ (used in CI).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const source = ".claude/skills";
const target = ".codex/skills";

/** Every file under `dir`, as a path relative to `dir`, with LF line endings compared. */
function snapshot(dir) {
  const files = new Map();
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      const path = join(current, name);
      if (statSync(path).isDirectory()) walk(path);
      else files.set(path.slice(dir.length + 1), readFileSync(path, "utf8").replace(/\r\n/g, "\n"));
    }
  };
  if (existsSync(dir)) walk(dir);
  return files;
}

const from = snapshot(source);
const to = snapshot(target);
const differences = [...new Set([...from.keys(), ...to.keys()])].filter((file) => from.get(file) !== to.get(file));

if (process.argv.includes("--check")) {
  if (differences.length > 0) {
    console.error(`${target} is out of date with ${source}: ${differences.join(", ")}\nRun: npm run skills:sync`);
    process.exit(1);
  }
  console.log("skills are in sync");
} else {
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
  console.log(`copied ${from.size} file(s) from ${source} to ${target}`);
}
