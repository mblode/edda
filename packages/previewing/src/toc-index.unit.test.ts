// Every table-of-contents link must point at a heading id that exists on the
// rendered page. The page ids come from the real `compileContent`, so this
// compares extractToc against what readers actually get.

import { run } from "@mdx-js/mdx";
import { compileContent } from "@repo/mdx-compiler";
import type { SiteConfig } from "@repo/models";
import * as fc from "fast-check";
import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsxRuntime from "react/jsx-runtime";
import { describe, expect, it } from "vitest";

import { buildContentIndex } from "./content-index.js";
import type { ContentSource } from "./content-source.js";
import { buildTocIndex, extractToc } from "./toc-index.js";

const TOC_HEADING_ID_REGEX = /<h([2-4])[^>]*\sid="([^"]*)"/g;
const ENTITY_REGEX = /&(amp|lt|gt|quot|#x27|#39);/g;
const ENTITIES: Record<string, string> = {
  "#39": "'",
  "#x27": "'",
  amp: "&",
  gt: ">",
  lt: "<",
  quot: '"',
};

const renderedTocIds = async (source: string): Promise<string[]> => {
  const { compiledSource } = await compileContent(source);
  const mdxModule = await run(compiledSource, {
    ...jsxRuntime,
    baseUrl: import.meta.url,
  });
  const Content = mdxModule.default as ComponentType;
  const html = renderToStaticMarkup(createElement(Content));
  return [...html.matchAll(TOC_HEADING_ID_REGEX)]
    .map((match) =>
      (match[2] ?? "").replaceAll(
        ENTITY_REGEX,
        (_, name: string) => ENTITIES[name] ?? ""
      )
    )
    .filter(Boolean);
};

const expectTocMatchesPage = async (source: string) => {
  expect(extractToc(source).map((item) => item.id)).toEqual(
    await renderedTocIds(source)
  );
};

// One line of heading text from the whole of Unicode, with the punctuation
// that slugs differ on. `{}<>` start MDX expressions and JSX, so they are left
// out; line breaks would end the heading.
const headingText = fc
  .array(
    fc.oneof(
      fc.string({ maxLength: 4, minLength: 1, unit: "grapheme" }),
      fc.constantFrom(
        "'",
        "_",
        ".",
        "&",
        "-",
        "--",
        "  ",
        "%",
        "+",
        "Café",
        "日本語",
        "`code`",
        "**bold**",
        "v2.0"
      )
    ),
    { maxLength: 5, minLength: 1 }
  )
  .map((parts) => parts.join(" ").replaceAll(/[{}<>\r\n\\]/g, ""))
  .filter((text) => text.trim().length > 0);

const page = fc
  .tuple(
    fc.array(
      fc.record({ level: fc.integer({ max: 6, min: 1 }), text: headingText }),
      { maxLength: 8, minLength: 1 }
    ),
    fc.boolean()
  )
  .map(([headings, withFrontmatter]) => {
    // Repeat the first heading so duplicate suffixes are always exercised.
    const lines = [...headings, headings[0]].map(
      ({ level, text }) => `${"#".repeat(level)} ${text}\n\nBody text.\n`
    );
    const frontmatter = withFrontmatter ? "---\ntitle: Page\n---\n" : "";
    return `${frontmatter}${lines.join("\n")}\n\`\`\`md\n## Not a heading\n\`\`\`\n`;
  });

describe("extractToc ids match the rendered heading ids", () => {
  it("for the headings that used to break", async () => {
    await expectTocMatchesPage(
      [
        "## What's new",
        "## snake_case_name",
        "## v2.0 release",
        "## Q&A",
        "## Café ☕",
        "## 日本語の見出し",
        "## Spaces  around",
        "## A -- B",
        "## Uses `inline code`",
        "## Setup",
        "## Setup",
      ].join("\n\n")
    );
  });

  it("for random pages", async () => {
    await fc.assert(
      fc.asyncProperty(page, async (source) => {
        await expectTocMatchesPage(source);
      }),
      { numRuns: 100 }
    );
  }, 60_000);
});

describe("extractToc titles and levels", () => {
  it("keeps h2 to h4 with their level and source text", () => {
    expect(
      extractToc(
        "---\ntitle: T\n---\n\n# Title\n\n## Uses `code` and *stress*\n\n### Three\n\n#### Four\n\n##### Five\n"
      )
    ).toEqual([
      {
        id: "uses-code-and-stress",
        level: 2,
        title: "Uses `code` and *stress*",
      },
      { id: "three", level: 3, title: "Three" },
      { id: "four", level: 4, title: "Four" },
    ]);
  });

  it("answers no headings for MDX that does not parse", () => {
    expect(extractToc("## Fine\n\n<Broken\n")).toEqual([]);
  });
});

describe("buildTocIndex", () => {
  it("indexes every page by slug and skips collection index pages", async () => {
    const files: Record<string, string> = {
      "guides/index.mdx": "---\ntitle: G\n---\n\n## Start\n",
      "post.mdx": "---\ntitle: P\ndate: 2026-01-01\n---\n\n## Body\n",
    };
    const source: ContentSource = {
      exists: (path) => Promise.resolve(path in files),
      listFiles: () => Promise.resolve(Object.keys(files)),
      readFile: (path) => Promise.resolve(files[path] ?? ""),
    };
    const index = await buildContentIndex(source, {
      collections: [{ id: "blog", root: "", slugPrefix: "blog", type: "blog" }],
      name: "Test",
    } as unknown as SiteConfig);
    const toc = await buildTocIndex(index, source);
    expect([...toc.keys()].toSorted()).toEqual(["blog/guides", "blog/post"]);
    expect(toc.get("blog/post")).toEqual([
      { id: "body", level: 2, title: "Body" },
    ]);
  });
});
