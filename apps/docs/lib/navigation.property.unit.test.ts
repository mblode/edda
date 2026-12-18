// Every page docs.json lists must link to the page the site serves for it.
// docs.json names a page by its file path without the extension, so
// `guides/index` names `guides/index.mdx`, which the site serves at `/guides`.

import type { SiteConfig } from "@repo/models";
import { buildContentIndex } from "@repo/previewing";
import type { ContentSource } from "@repo/previewing";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { buildNavigation, flattenNav } from "./navigation";
import type { OpenApiRegistry } from "./openapi";

const emptyRegistry: OpenApiRegistry = {
  byIdentifier: new Map(),
  bySlug: new Map(),
  bySource: new Map(),
  entries: [],
};

const memorySource = (files: string[]): ContentSource => ({
  exists: (relativePath) => Promise.resolve(files.includes(relativePath)),
  listFiles: () => Promise.resolve(files),
  readFile: (relativePath) =>
    Promise.resolve(`---\ntitle: ${relativePath}\n---\n\nBody.\n`),
});

const segment = fc.stringMatching(/^[a-z][a-z0-9-]{0,8}$/);

// A docs folder: unique page paths, some of them folder index pages.
const pagePaths = fc.uniqueArray(
  fc
    .tuple(
      fc.array(segment, { maxLength: 2 }),
      fc.oneof(segment, fc.constant("index"))
    )
    .map(([folders, name]) => [...folders, name].join("/")),
  { maxLength: 8, minLength: 1 }
);

const navPaths = async (pages: string[], slugPrefix: string) => {
  const config = {
    collections: [
      {
        id: "docs",
        root: "",
        slugPrefix: slugPrefix || undefined,
        type: "docs",
      },
    ],
    name: "Test",
  } as SiteConfig;
  const index = await buildContentIndex(
    memorySource(pages.map((page) => `${page}.mdx`)),
    config
  );
  const nav = flattenNav(
    buildNavigation(
      { groups: [{ group: "Pages", pages }] },
      emptyRegistry,
      slugPrefix
    )
  );
  return { index, nav };
};

describe("buildNavigation", () => {
  it("links every listed page to the slug the site serves", async () => {
    await fc.assert(
      fc.asyncProperty(
        pagePaths,
        fc.constantFrom("", "docs"),
        async (pages, slugPrefix) => {
          const { index, nav } = await navPaths(pages, slugPrefix);
          // A clash (`a/index` and `a`) is reported by the index, not linked.
          fc.pre(index.errors.length === 0);
          for (const item of nav) {
            expect([...index.bySlug.keys()]).toContain(item.path);
          }
        }
      )
    );
  });

  it("links a folder index page to its folder", async () => {
    const { nav } = await navPaths(["index", "guides/index"], "");
    expect(nav.map((item) => item.path)).toEqual(["index", "guides"]);
    const prefixed = await navPaths(["index", "guides/index"], "docs");
    expect(prefixed.nav.map((item) => item.path)).toEqual([
      "docs",
      "docs/guides",
    ]);
  });
});
