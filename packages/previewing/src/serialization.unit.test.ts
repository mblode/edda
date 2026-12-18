// Every prebuilt index round-trips through its serializer and loader, and a
// loader answers null (so the runtime rebuilds) for a missing file, malformed
// JSON or a file from another format version, rather than serving it.

import { describe, expect, it } from "vitest";

import {
  PREBUILT_INDEX_PATH,
  PREBUILT_OPENAPI_INDEX_PATH,
  PREBUILT_SEARCH_INDEX_PATH,
  PREBUILT_TOC_INDEX_PATH,
  PREBUILT_UTILITY_INDEX_PATH,
} from "./constants.js";
import type { ContentSource } from "./content-source.js";
import {
  loadPrebuiltContentIndex,
  loadPrebuiltOpenApiIndex,
  loadPrebuiltSearchIndex,
  loadPrebuiltTocIndex,
  loadPrebuiltUtilityIndex,
  serializeOpenApiIndex,
  serializeSearchIndex,
  serializeTocIndex,
  serializeUtilityIndex,
} from "./serialization.js";
import type { PrebuiltOpenApiEntry } from "./types.js";

const fileSource = (path: string, content?: string): ContentSource => ({
  exists: (relativePath) =>
    Promise.resolve(relativePath === path && content !== undefined),
  listFiles: () => Promise.resolve(content === undefined ? [] : [path]),
  readFile: (relativePath) =>
    relativePath === path && content !== undefined
      ? Promise.resolve(content)
      : Promise.reject(new Error(`missing ${relativePath}`)),
});

const loaders = [
  ["content", PREBUILT_INDEX_PATH, loadPrebuiltContentIndex, "entries"],
  ["OpenAPI", PREBUILT_OPENAPI_INDEX_PATH, loadPrebuiltOpenApiIndex, "entries"],
  ["search", PREBUILT_SEARCH_INDEX_PATH, loadPrebuiltSearchIndex, "items"],
  ["TOC", PREBUILT_TOC_INDEX_PATH, loadPrebuiltTocIndex, "itemsBySlug"],
  ["utility", PREBUILT_UTILITY_INDEX_PATH, loadPrebuiltUtilityIndex, "pages"],
] as const;

describe.each(loaders)("the %s index loader", (_name, path, load, field) => {
  const valid = { [field]: field === "itemsBySlug" ? {} : [], name: "Docs" };

  it("loads a current file", async () => {
    const raw = JSON.stringify({ ...valid, collections: {}, version: 1 });
    expect(await load(fileSource(path, raw))).not.toBeNull();
  });

  it.each([
    ["is missing", undefined],
    ["is not JSON", "{"],
    ["is another version", JSON.stringify({ ...valid, version: 2 })],
    ["has the wrong shape", JSON.stringify({ [field]: "x", version: 1 })],
  ])("answers null when the file %s", async (_case, raw) => {
    expect(await load(fileSource(path, raw))).toBeNull();
  });
});

describe("round trips", () => {
  it("keeps TOC items by slug", async () => {
    const toc = new Map([
      ["a", [{ id: "x", level: 2, title: "X" }]],
      ["b/c", []],
    ]);
    expect(
      await loadPrebuiltTocIndex(
        fileSource(PREBUILT_TOC_INDEX_PATH, serializeTocIndex(toc))
      )
    ).toEqual(toc);
  });

  it("keeps search items", async () => {
    const items = [{ href: "/a", path: "a", title: "A" }];
    expect(
      await loadPrebuiltSearchIndex(
        fileSource(PREBUILT_SEARCH_INDEX_PATH, serializeSearchIndex(items))
      )
    ).toEqual(items);
  });

  it("keeps OpenAPI entries", async () => {
    const entries = [
      { identifier: "GET /a", slug: "api/a" },
    ] as unknown as PrebuiltOpenApiEntry[];
    expect(
      await loadPrebuiltOpenApiIndex(
        fileSource(PREBUILT_OPENAPI_INDEX_PATH, serializeOpenApiIndex(entries))
      )
    ).toEqual(entries);
  });

  it("keeps the utility index, dropping segments that are not a list", async () => {
    const index = {
      description: "About",
      name: "Docs",
      pages: [],
      segments: [],
      slug: "docs",
    };
    expect(
      await loadPrebuiltUtilityIndex(
        fileSource(PREBUILT_UTILITY_INDEX_PATH, serializeUtilityIndex(index))
      )
    ).toEqual(index);
    const raw = JSON.stringify({ ...index, segments: "x", version: 1 });
    const loaded = await loadPrebuiltUtilityIndex(
      fileSource(PREBUILT_UTILITY_INDEX_PATH, raw)
    );
    expect(loaded?.segments).toBeUndefined();
  });

  it("rejects a utility index with no name", async () => {
    const raw = JSON.stringify({ pages: [], version: 1 });
    expect(
      await loadPrebuiltUtilityIndex(
        fileSource(PREBUILT_UTILITY_INDEX_PATH, raw)
      )
    ).toBeNull();
  });
});
