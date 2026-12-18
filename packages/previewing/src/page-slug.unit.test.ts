import { describe, expect, it } from "vitest";

import { isPageFile, pageSlug } from "./page-slug.js";

describe("pageSlug", () => {
  it.each([
    ["index.mdx", "", "index"],
    ["index", "", "index"],
    ["guides/index.mdx", "", "guides"],
    ["guides/index", "", "guides"],
    ["guides/setup.md", "", "guides/setup"],
    ["/guides/setup/", "", "guides/setup"],
    ["guides\\setup.mdx", "", "guides/setup"],
    ["index.mdx", "docs", "docs"],
    ["index", "/docs/", "docs"],
    ["guides/index.mdx", "docs", "docs/guides"],
    ["setup.mdx", "docs", "docs/setup"],
  ])("serves %s under prefix %j at %s", (path, prefix, slug) => {
    expect(pageSlug(path, prefix)).toBe(slug);
  });
});

describe("isPageFile", () => {
  it("accepts .mdx and .md only", () => {
    expect(
      ["a.mdx", "a.md", "a.json", "a.mdx.bak", "mdx"].map(isPageFile)
    ).toEqual([true, true, false, false, false]);
  });
});
