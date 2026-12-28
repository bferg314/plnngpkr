import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "plnngpkr-env-"));
  writeFileSync(
    path.join(dir, ".env"),
    "NODE_ENV=production\nDB_NAME=fromfile\nDATABASE_URL=postgresql://u:p@localhost:5432/${DB_NAME}\n"
  );
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

// The module acts on import, so each case runs in its own process, started in dir.
function envAfterLoading(env: Record<string, string>, ...args: string[]) {
  const root = path.resolve(import.meta.dirname, "../..");
  const clean = { ...process.env } as Record<string, string | undefined>;
  delete clean.NODE_ENV;
  delete clean.DATABASE_URL;
  const script = path.join(dir, "print.ts");
  writeFileSync(
    script,
    `import ${JSON.stringify(path.join(root, "server/env.ts"))};
     console.log(JSON.stringify({ url: process.env.DATABASE_URL ?? null, node: process.env.NODE_ENV ?? null }));`
  );
  const run = spawnSync(process.execPath, [path.join(root, "node_modules/tsx/dist/cli.mjs"), script, ...args], {
    cwd: dir,
    env: { ...clean, ...env } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
  });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout.trim().split("\n").pop()!);
}

test("development reads DATABASE_URL from .env and stays in development", () => {
  assert.deepEqual(envAfterLoading({}), { url: "postgresql://u:p@localhost:5432/fromfile", node: null });
});

test("a value already in the environment wins over .env", () => {
  assert.equal(envAfterLoading({ DATABASE_URL: "postgresql://shell/db" }).url, "postgresql://shell/db");
});

test("npm start (--prod) reads .env, and the environment still wins", () => {
  assert.equal(envAfterLoading({}, "--prod").url, "postgresql://u:p@localhost:5432/fromfile");
  assert.equal(envAfterLoading({ NODE_ENV: "production" }, "--prod").url, "postgresql://u:p@localhost:5432/fromfile");
  assert.equal(envAfterLoading({ DATABASE_URL: "postgresql://shell/db" }, "--prod").url, "postgresql://shell/db");
});

test("a missing .env is fine", () => {
  rmSync(path.join(dir, ".env"));
  assert.deepEqual(envAfterLoading({}), { url: null, node: null });
  assert.deepEqual(envAfterLoading({}, "--prod"), { url: null, node: null });
});

test("Docker (NODE_ENV=production without --prod) does not read .env", () => {
  assert.equal(envAfterLoading({ NODE_ENV: "production" }).url, null);
});
