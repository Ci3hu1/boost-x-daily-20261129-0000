// Tests for main.ts — run with: npm test  (node --test tests/test_main.mjs)
// main.ts is TypeScript; Node 24 runs it directly. The tests drive it
// through a scratch bot dir (MAKEFUN_BOT_DIR) so the repo's own
// placeholder POSTS.json is never overwritten.

import test from "node:test";
import assert from "node:assert/strict";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

const repoDir = dirname(dirname(fileURLToPath(import.meta.url)));
const mainTs = join(repoDir, "main.ts");

function runMain(botDir, outDir) {
  return spawnSync(
    process.execPath,
    [mainTs],
    {
      cwd: repoDir,
      env: {
        ...process.env,
        MAKEFUN_BOT_DIR: botDir,
        MAKEFUN_OUTPUT_DIR: outDir,
      },
      encoding: "utf8",
    },
  );
}

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "boost-x-test-"));
  const botDir = join(dir, "bot");
  const outDir = join(dir, "out");
  mkdirSync(botDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  return { dir, botDir, outDir };
}

const VALID = {
  posts: [
    "https://x.com/ci3hu1/status/2126802318142456025",
    "https://x.com/ci3hu1/status/2126777270366880026",
    "https://x.com/ci3hu1/status/2126464138864152907",
  ],
};

test("valid POSTS.json copies byte-identical with mode 0644", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify(VALID, null, 2));
    const res = runMain(botDir, outDir);
    assert.equal(res.status, 0, res.stderr);
    const target = join(outDir, "POSTS.json");
    assert.equal(
      readFileSync(target, "utf8"),
      readFileSync(join(botDir, "POSTS.json"), "utf8"),
    );
    assert.equal(statSync(target).mode & 0o777, 0o644);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("two runs write the same bytes (determinism)", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify(VALID));
    const out1 = join(dir, "out1");
    const out2 = join(dir, "out2");
    assert.equal(runMain(botDir, out1).status, 0);
    assert.equal(runMain(botDir, out2).status, 0);
    assert.equal(
      readFileSync(join(out1, "POSTS.json"), "utf8"),
      readFileSync(join(out2, "POSTS.json"), "utf8"),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("malformed JSON is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), "{not json");
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not valid JSON/);
    assert.equal(existsSync(join(outDir, "POSTS.json")), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("placeholder POSTS.json is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({ posts: ["https://x.com/<handle>/status/<id>"] }),
    );
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not an X post address/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("more than 4 posts is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    const posts = Array.from(
      { length: 5 },
      (_, i) => `https://x.com/ci3hu1/status/21268023181424560${i}`,
    );
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify({ posts }));
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /1 to 4 posts/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("zero posts is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify({ posts: [] }));
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /1 to 4 posts/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("non-X url is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({ posts: ["https://example.com/ci3hu1/status/123"] }),
    );
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not an X post address/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("missing POSTS.json is refused", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /source not found/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("twitter.com address passes", () => {
  const { dir, botDir, outDir } = scratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({
        posts: ["https://twitter.com/ci3hu1/status/2126802318142456025"],
      }),
    );
    const res = runMain(botDir, outDir);
    assert.equal(res.status, 0, res.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("repo's own placeholder POSTS.json is refused by main.ts", () => {
  const res = spawnSync(process.execPath, [mainTs], {
    cwd: repoDir,
    env: { ...process.env, MAKEFUN_BOT_DIR: repoDir, MAKEFUN_OUTPUT_DIR: join(repoDir, "out") },
    encoding: "utf8",
  });
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /not an X post address/);
});
