// Properties of the content index: what `edda push` and `edda dev` build from
// a docs folder. fast-check generates the folder; each property says what
// must hold for every folder, not one example.

import type { SiteConfig } from "@repo/models";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { PREBUILT_INDEX_PATH } from "./constants.js";
import { buildContentIndex } from "./content-index.js";
import type { ContentSource } from "./content-source.js";
import {
  loadPrebuiltContentIndex,
  serializeContentIndex,
} from "./serialization.js";

// An in-memory folder, listed in the order given, as a source would list it.
const memorySource = (files: [string, string][]): ContentSource => {
  const byPath = new Map(files);
  return {
    exists: (relativePath) => Promise.resolve(byPath.has(relativePath)),
    listFiles: () => Promise.resolve(files.map(([file]) => file)),
    readFile: (relativePath) => {
      const content = byPath.get(relativePath);
      return content === undefined
        ? Promise.reject(new Error(`missing ${relativePath}`))
        : Promise.resolve(content);
    },
  };
};

const docsConfig = (
  sort?: SiteConfig["collections"][number]["sort"]
): SiteConfig =>
  ({
    collections: [{ id: "docs", root: "", sort, type: "docs" }],
    name: "Test",
  }) as SiteConfig;

const page = (title: string) =>
  `---\ntitle: ${JSON.stringify(title)}\n---\n\nBody.\n`;

// Titles that look like dates to Date.parse ("Step 1", "API 3", "2024")
// mixed with ones that do not.
const title = fc.oneof(
  fc.constantFrom(
    "Introduction",
    "Advanced",
    "Step 1",
    "Step 10",
    "API 3",
    "2024",
    "zeta",
    "Alpha"
  ),
  fc.string({ maxLength: 12, minLength: 1 })
);

const titledFiles = fc
  .uniqueArray(fc.tuple(fc.integer({ max: 999, min: 0 }), title), {
    maxLength: 8,
    minLength: 2,
    selector: ([id]) => id,
  })
  .map((pairs) =>
    pairs.map(([id, text]): [string, string] => [`page-${id}.mdx`, page(text)])
  );

const collectionOrder = async (files: [string, string][]) => {
  const index = await buildContentIndex(memorySource(files), docsConfig());
  return (index.byCollection.get("docs") ?? []).map((entry) => entry.slug);
};

describe("buildContentIndex", () => {
  it("sorts a collection the same whatever order the files are listed in", async () => {
    await fc.assert(
      fc.asyncProperty(
        titledFiles.chain((files) =>
          fc.tuple(
            fc.constant(files),
            fc.shuffledSubarray(files, {
              maxLength: files.length,
              minLength: files.length,
            })
          )
        ),
        async ([files, shuffled]) => {
          expect(await collectionOrder(shuffled)).toEqual(
            await collectionOrder(files)
          );
        }
      ),
      { numRuns: 200 }
    );
  });

  it("sorts titles that look like dates as text", async () => {
    const order = await collectionOrder([
      ["intro.mdx", page("Introduction")],
      ["step.mdx", page("Step 1")],
      ["advanced.mdx", page("Advanced")],
    ]);
    expect(order).toEqual(["advanced", "intro", "step"]);
  });

  it("reports a page with broken frontmatter instead of failing the build", async () => {
    const index = await buildContentIndex(
      memorySource([
        ["good.mdx", page("Good")],
        ["broken.mdx", "---\ntitle: [unclosed\n---\n\nBody.\n"],
      ]),
      docsConfig()
    );
    expect(index.entries.map((entry) => entry.slug)).toEqual(["good"]);
    expect(index.errors.join("\n")).toContain("broken.mdx");
  });

  it("never throws, whatever the frontmatter", async () => {
    await fc.assert(
      fc.asyncProperty(fc.string({ maxLength: 60 }), async (yaml) => {
        const index = await buildContentIndex(
          memorySource([["page.mdx", `---\n${yaml}\n---\n\nBody.\n`]]),
          docsConfig()
        );
        expect(index.entries.length + index.errors.length).toBeGreaterThan(0);
      }),
      { numRuns: 300 }
    );
  });

  it("gives every page one slug, or reports the clash", async () => {
    const segment = fc.constantFrom("guide", "api", "index", "a-b", "Guide");
    const file = fc
      .tuple(
        fc.array(segment, { maxLength: 2 }),
        segment,
        fc.constantFrom(".md", ".mdx")
      )
      .map(([dirs, name, ext]) => [...dirs, `${name}${ext}`].join("/"));
    await fc.assert(
      fc.asyncProperty(
        fc.uniqueArray(file, { maxLength: 8, minLength: 1 }),
        async (paths) => {
          const index = await buildContentIndex(
            memorySource(paths.map((p) => [p, page("Title")])),
            docsConfig()
          );
          const slugs = index.entries.map((entry) => entry.slug);
          expect(new Set(slugs).size).toBe(slugs.length);
          const clashes = index.errors.filter((error) =>
            error.includes("defined more than once")
          );
          expect(slugs.length + clashes.length).toBe(paths.length);
        }
      ),
      { numRuns: 200 }
    );
  });

  it("loads back from its prebuilt form unchanged", async () => {
    await fc.assert(
      fc.asyncProperty(titledFiles, async (files) => {
        const index = await buildContentIndex(
          memorySource(files),
          docsConfig({ direction: "desc", field: "title" })
        );
        const loaded = await loadPrebuiltContentIndex(
          memorySource([[PREBUILT_INDEX_PATH, serializeContentIndex(index)]])
        );
        expect(loaded).not.toBeNull();
        if (!loaded) {
          return;
        }
        // Loading and saving again gives the same file, so nothing is lost.
        expect(serializeContentIndex(loaded)).toBe(
          serializeContentIndex(index)
        );
        expect([...(loaded?.bySlug.keys() ?? [])]).toEqual([
          ...index.bySlug.keys(),
        ]);
      }),
      { numRuns: 100 }
    );
  });
});
