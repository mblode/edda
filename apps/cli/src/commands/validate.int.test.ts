// `edda validate --json` against real folders on disk: a fresh scaffold of
// each template, then the ways a docs.json goes wrong. Each run's stdout must
// be exactly one JSON line, and the exit code must say whether it passed.

import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getScaffoldFiles, SCAFFOLD_TEMPLATES } from "../scaffold.js";
import { registerValidateCommand } from "./validate.js";

vi.mock("@clack/prompts", () => ({
  intro: vi.fn(),
  log: { error: vi.fn(), info: vi.fn(), success: vi.fn(), warn: vi.fn() },
}));

const roots: string[] = [];
let stdout: string[] = [];

beforeEach(() => {
  stdout = [];
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    stdout.push(chunk.toString());
    return true;
  });
  vi.spyOn(process.stderr, "write").mockImplementation(() => true);
  process.exitCode = undefined;
});

afterEach(async () => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
  await Promise.all(
    roots.splice(0).map((root) => fs.rm(root, { force: true, recursive: true }))
  );
});

const writeSite = async (files: Record<string, string>) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "edda-validate-"));
  roots.push(root);
  for (const [relativePath, content] of Object.entries(files)) {
    const absolute = path.join(root, relativePath);
    await fs.mkdir(path.dirname(absolute), { recursive: true });
    await fs.writeFile(absolute, content);
  }
  return root;
};

const validate = async (root: string) => {
  const program = new Command().exitOverride();
  registerValidateCommand(program);
  await program.parseAsync(["node", "edda", "validate", root, "--json"]);
  const lines = stdout.join("").trim().split("\n").filter(Boolean);
  expect(lines).toHaveLength(1);
  return {
    exitCode: process.exitCode ?? 0,
    result: JSON.parse(lines[0] ?? "null") as {
      valid: boolean;
      errors?: string[];
    },
  };
};

const page = "---\ntitle: Home\n---\n\nHello.\n";

describe("edda validate --json", () => {
  it.each(SCAFFOLD_TEMPLATES)(
    "passes a fresh %s scaffold",
    async (template) => {
      const files = getScaffoldFiles(template, {
        displayName: "My Project",
        projectSlug: "my-project",
      });
      const root = await writeSite(
        Object.fromEntries(
          files.map((file) => [
            file.path,
            "content" in file ? file.content : file.fallbackContent,
          ])
        )
      );
      const { exitCode, result } = await validate(root);
      expect(result.valid).toBe(true);
      expect(exitCode).toBe(0);
    }
  );

  it.each([
    ["is not JSON", "{ name: "],
    ["has no name", JSON.stringify({ navigation: { pages: ["index"] } })],
    [
      "has an unknown key",
      JSON.stringify({ name: "Docs", navigation: { pages: ["index"] }, x: 1 }),
    ],
  ])("fails when docs.json %s", async (_case, docsJson) => {
    const root = await writeSite({ "docs.json": docsJson, "index.mdx": page });
    const { exitCode, result } = await validate(root);
    expect(result.valid).toBe(false);
    expect(exitCode).not.toBe(0);
  });

  it("fails when there is no docs.json", async () => {
    const root = await writeSite({ "index.mdx": page });
    const { exitCode, result } = await validate(root);
    expect(result.valid ?? false).toBe(false);
    expect(exitCode).not.toBe(0);
  });
});
