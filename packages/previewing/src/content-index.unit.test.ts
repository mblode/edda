// Behaviour of the content index one rule at a time: which slug a file gets,
// how each collection type sorts, what a collection's own index page is, and
// which frontmatter reaches page metadata and search.

import type { SiteConfig } from "@repo/models";
import { describe, expect, it } from "vitest";

import {
  buildContentIndex,
  buildPageMetadataMap,
  shouldIncludeSearchEntry,
} from "./content-index.js";
import type { ContentSource } from "./content-source.js";

const source = (files: Record<string, string>): ContentSource => ({
  exists: (relativePath) => Promise.resolve(relativePath in files),
  listFiles: () => Promise.resolve(Object.keys(files)),
  readFile: (relativePath) => {
    const content = files[relativePath];
    return content === undefined
      ? Promise.reject(new Error(`missing ${relativePath}`))
      : Promise.resolve(content);
  },
});

const doc = (frontmatter: Record<string, unknown>) =>
  `---\n${Object.entries(frontmatter)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n")}\n---\n\nBody.\n`;

const site = (
  collection: Partial<SiteConfig["collections"][number]>,
  extra: Partial<SiteConfig> = {}
) =>
  ({
    collections: [{ id: "docs", root: "", type: "docs", ...collection }],
    name: "Test",
    ...extra,
  }) as SiteConfig;

const slugs = async (
  files: Record<string, string>,
  collection: Partial<SiteConfig["collections"][number]> = {}
) => {
  const index = await buildContentIndex(source(files), site(collection));
  expect(index.errors).toEqual([]);
  return (index.byCollection.get(collection.id ?? "docs") ?? []).map(
    (entry) => entry.slug
  );
};

describe("page slugs", () => {
  it("serves a folder's index page at the folder", async () => {
    expect(
      await slugs({
        "guides/index.mdx": doc({ title: "B" }),
        "guides/setup.md": doc({ title: "C" }),
        "index.mdx": doc({ title: "A" }),
      })
    ).toEqual(["index", "guides", "guides/setup"]);
  });

  it("puts every page under the collection's slug prefix", async () => {
    expect(
      await slugs(
        {
          "index.mdx": doc({ title: "A" }),
          "notes.mdx": doc({ title: "B" }),
        },
        { slugPrefix: "/docs/" }
      )
    ).toEqual(["docs", "docs/notes"]);
  });

  it("titles a page without a title from its file name", async () => {
    const index = await buildContentIndex(
      source({
        "getting-started.mdx": "Body.\n",
        "guides/index.mdx": "Body.\n",
      }),
      site({})
    );
    expect(index.bySlug.get("getting-started")?.title).toBe("Getting Started");
    expect(index.bySlug.get("guides")?.title).toBe("Guides");
  });

  it("reports a page whose frontmatter fails the schema", async () => {
    const index = await buildContentIndex(
      source({ "a.mdx": doc({ title: 3 }) }),
      site({})
    );
    expect(index.errors.join("\n")).toContain("a.mdx");
  });
});

describe("collection sort", () => {
  it("sorts by order, numbers first and pages without an order last", async () => {
    expect(
      await slugs(
        {
          "a.mdx": doc({ order: 2, title: "A" }),
          "b.mdx": doc({ title: "B" }),
          "c.mdx": doc({ order: 1, title: "C" }),
          "d.mdx": doc({ order: 10, title: "D" }),
        },
        { sort: { field: "order" } }
      )
    ).toEqual(["c", "a", "d", "b"]);
  });

  it("sorts descending when asked, still with missing values last", async () => {
    expect(
      await slugs(
        {
          "a.mdx": doc({ order: 2, title: "A" }),
          "b.mdx": doc({ title: "B" }),
          "c.mdx": doc({ order: 10, title: "C" }),
        },
        { sort: { direction: "desc", field: "order" } }
      )
    ).toEqual(["c", "a", "b"]);
  });

  it("sorts a blog newest first by default", async () => {
    expect(
      await slugs(
        {
          "new.mdx": doc({ date: "2026-03-01", title: "A" }),
          "old.mdx": doc({ date: "2024-01-01", title: "B" }),
        },
        { id: "blog", type: "blog" }
      )
    ).toEqual(["new", "old"]);
  });

  it("sorts docs by title by default, ignoring case", async () => {
    expect(
      await slugs({
        "a.mdx": doc({ title: "beta" }),
        "b.mdx": doc({ title: "Alpha" }),
        "c.mdx": doc({ title: "Gamma" }),
      })
    ).toEqual(["b", "a", "c"]);
  });
});

describe("collection index page", () => {
  it("gives a blog an index page at its prefix", async () => {
    const index = await buildContentIndex(
      source({ "post.mdx": doc({ date: "2026-01-01", title: "Post" }) }),
      site({ id: "blog", slugPrefix: "news", type: "blog" })
    );
    expect(index.bySlug.get("news")).toMatchObject({
      kind: "index",
      title: "News",
    });
    expect(index.bySlug.get("news/post")?.kind).toBe("entry");
  });

  it("gives docs no index page unless configured", async () => {
    const plain = await buildContentIndex(
      source({ "a.mdx": doc({ title: "A" }) }),
      site({ slugPrefix: "docs" })
    );
    expect(plain.bySlug.get("docs")).toBeUndefined();

    const configured = await buildContentIndex(
      source({ "a.mdx": doc({ title: "A" }) }),
      site({
        index: { slug: "docs", title: "All docs" },
        slugPrefix: "docs",
      } as Partial<SiteConfig["collections"][number]>)
    );
    expect(configured.bySlug.get("docs")).toMatchObject({
      kind: "index",
      title: "All docs",
    });
  });
});

describe("page metadata and search", () => {
  const frontmatter = {
    deprecated: true,
    hidden: true,
    hideApiMarker: true,
    hideFooterPagination: true,
    icon: "book",
    iconType: "solid",
    keywords: ["a", "b"],
    mode: "wide",
    noindex: true,
    sidebarTitle: "Short",
    tag: "New",
    title: "Page",
    url: "https://example.com",
  };

  it("carries every typed frontmatter field into page metadata", async () => {
    const index = await buildContentIndex(
      source({ "a.mdx": doc(frontmatter) }),
      site({})
    );
    expect(buildPageMetadataMap(index).get("a")).toEqual(frontmatter);
  });

  it("drops metadata fields of the wrong type", async () => {
    const index = await buildContentIndex(
      source({
        "a.mdx": doc({ title: "Page" }),
      }),
      site({})
    );
    const [entry] = index.entries;
    if (entry?.kind === "entry") {
      entry.frontmatter = {
        deprecated: "yes",
        hidden: "yes",
        hideApiMarker: 1,
        hideFooterPagination: 1,
        icon: 1,
        iconType: 1,
        keywords: "a",
        mode: "sideways",
        noindex: "yes",
        sidebarTitle: 1,
        tag: 1,
        url: 1,
      };
    }
    expect(buildPageMetadataMap(index).get("a")).toEqual({ title: "Page" });
  });

  it("keeps hidden and noindex pages out of search", async () => {
    const index = await buildContentIndex(
      source({
        "hidden.mdx": doc({ hidden: true, title: "H" }),
        "noindex.mdx": doc({ noindex: true, title: "N" }),
        "shown.mdx": doc({ title: "S" }),
      }),
      site({})
    );
    const meta = buildPageMetadataMap(index);
    const searchable = (config: SiteConfig) =>
      index.entries
        .filter((entry) => shouldIncludeSearchEntry(entry, meta, config))
        .map((entry) => entry.slug)
        .toSorted();
    expect(searchable(site({}))).toEqual(["shown"]);
    // `seo.indexing: all` does not override a page's own hidden or noindex.
    expect(
      searchable(site({}, { seo: { indexing: "all" } } as Partial<SiteConfig>))
    ).toEqual(["shown"]);
  });

  it("marks a hidden page as hidden and a visible one as not", async () => {
    const index = await buildContentIndex(
      source({
        "a.mdx": doc({ hidden: true, title: "A" }),
        "b.mdx": doc({ hidden: false, title: "B" }),
      }),
      site({})
    );
    expect(index.bySlug.get("a")).toMatchObject({ hidden: true });
    expect(index.bySlug.get("b")).not.toHaveProperty("hidden", false);
  });
});
