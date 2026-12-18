// What `edda new` writes must be a site that builds with no errors and no
// dead links: every page the navigation lists exists, and every internal link
// and image in the pages points at a page or a file that was written.

import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import {
  buildContentIndex,
  createFsSource,
  extractToc,
  loadSiteConfig,
} from "@repo/previewing";
import * as fc from "fast-check";
import { afterEach, describe, expect, it } from "vitest";

import {
  getScaffoldFiles,
  SCAFFOLD_TEMPLATES,
  validateProjectSlug,
} from "./scaffold.js";

// Routes every site serves without a page for them.
const GENERATED_ROUTES = new Set([
  "llms.txt",
  "llms-full.txt",
  "robots.txt",
  "sitemap.xml",
]);
const FENCED_CODE_REGEX = /(`{3,}|~{3,})[\s\S]*?\1/g;
const INTERNAL_LINK_REGEX = /\]\((\/[^)\s#?]*)|(?:href|src)="(\/[^"#?]*)"/g;

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => fs.rm(root, { force: true, recursive: true }))
  );
});

const writeScaffold = async (files: ReturnType<typeof getScaffoldFiles>) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "edda-scaffold-"));
  roots.push(root);
  for (const file of files) {
    const target = path.join(root, file.path);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, "content" in file ? file.content : "");
  }
  return root;
};

// Every string listed under a "pages" key anywhere in the navigation.
const navigationPages = (node: unknown): string[] => {
  if (Array.isArray(node)) {
    return node.flatMap(navigationPages);
  }
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) =>
      key === "pages" && Array.isArray(value)
        ? value.flatMap((page) =>
            typeof page === "string" ? [page] : navigationPages(page)
          )
        : navigationPages(value)
    );
  }
  return [];
};

// Builds the site in `root` and checks it: no config or index errors, every
// navigation page exists, every internal link and image resolves, and no page
// has two headings with one id.
const checkSite = async (root: string) => {
  const listed = await fs.readdir(root, { recursive: true });
  const files = listed
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => !file.includes("node_modules"));
  const source = createFsSource(root);

  const config = await loadSiteConfig(source);
  expect(config.ok ? [] : config.errors).toEqual([]);
  if (!config.ok) {
    return;
  }
  const index = await buildContentIndex(source, config.config);
  expect(index.errors).toEqual([]);

  const prefixes = [
    "",
    ...config.config.collections.map((collection) => collection.slugPrefix),
  ].filter((prefix): prefix is string => prefix !== undefined);
  const resolves = (link: string) => {
    const target = link.replaceAll(/^\/+|\/+$/g, "");
    return (
      GENERATED_ROUTES.has(target) ||
      files.includes(target) ||
      prefixes.some((prefix) =>
        index.bySlug.has([prefix, target].filter(Boolean).join("/") || "index")
      )
    );
  };

  const docsJson = JSON.parse(
    await fs.readFile(path.join(root, "docs.json"), "utf8")
  ) as unknown;
  expect(navigationPages(docsJson).filter((page) => !resolves(page))).toEqual(
    []
  );

  const deadLinks: string[] = [];
  for (const file of files.filter((name) => name.endsWith(".mdx"))) {
    const content = await fs.readFile(path.join(root, file), "utf8");
    const prose = content.replaceAll(FENCED_CODE_REGEX, "");
    for (const match of prose.matchAll(INTERNAL_LINK_REGEX)) {
      const link = match[1] ?? match[2] ?? "";
      if (!resolves(link)) {
        deadLinks.push(`${file}: ${link}`);
      }
    }
    const ids = extractToc(content).map((item) => item.id);
    expect(new Set(ids).size, file).toBe(ids.length);
  }
  expect(deadLinks).toEqual([]);
};

const checkScaffold = async (
  template: (typeof SCAFFOLD_TEMPLATES)[number],
  projectSlug?: string
) => {
  await checkSite(
    await writeScaffold(getScaffoldFiles(template, { projectSlug }))
  );
};

describe("scaffolded sites", () => {
  for (const template of SCAFFOLD_TEMPLATES) {
    it(`${template} builds with no errors and no dead links`, async () => {
      await checkScaffold(template);
    });
  }

  it("stay valid for any project slug the CLI accepts", async () => {
    const slug = fc
      .stringMatching(/^[a-z0-9-]{1,32}$/)
      .filter((value) => validateProjectSlug(value) === undefined);
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...SCAFFOLD_TEMPLATES),
        slug,
        async (template, projectSlug) => {
          await checkScaffold(template, projectSlug);
        }
      ),
      { numRuns: 40 }
    );
  });
});

describe("sites in this repository", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  for (const site of ["apps/docs/content/docs", "examples"]) {
    it(`${site} builds with no errors and no dead links`, async () => {
      await checkSite(path.join(repoRoot, site));
    });
  }
});
