// Publishes the repository's own docs sites through the real pipeline: upload
// every file, then finalize, which builds the prebuilt indexes and compiles
// each page. Vercel Blob is replaced by an in-memory store and `fetch` reads
// from it, so nothing leaves the process.

import fs from "node:fs/promises";
import path from "node:path";

import {
  createBlobSource,
  loadPrebuiltContentIndex,
  loadPrebuiltTocIndex,
  PREBUILT_INDEX_PATH,
  PREBUILT_OPENAPI_INDEX_PATH,
  PREBUILT_SEARCH_INDEX_PATH,
  PREBUILT_TOC_INDEX_PATH,
  PREBUILT_UTILITY_INDEX_PATH,
} from "@repo/previewing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const BLOB_ORIGIN = "https://blob.test/";
const store = new Map<string, string>();
// Blob paths whose upload fails, to simulate a storage error mid-publish.
const failingPuts = new Set<string>();

vi.mock("@vercel/blob", () => ({
  del: (urls: string[]) => {
    for (const url of urls) {
      store.delete(url.slice(BLOB_ORIGIN.length));
    }
    return Promise.resolve();
  },
  list: ({ prefix }: { prefix: string }) =>
    Promise.resolve({
      blobs: [...store.keys()]
        .filter((pathname) => pathname.startsWith(prefix))
        .map((pathname) => ({ pathname, url: `${BLOB_ORIGIN}${pathname}` })),
      cursor: undefined,
      hasMore: false,
    }),
  put: (pathname: string, content: Buffer | string) => {
    if ([...failingPuts].some((suffix) => pathname.endsWith(suffix))) {
      return Promise.reject(new Error(`storage refused ${pathname}`));
    }
    store.set(pathname, content.toString());
    return Promise.resolve({ pathname, url: `${BLOB_ORIGIN}${pathname}` });
  },
}));

const {
  finalizeDeploymentManifest,
  isPublishValidationError,
  uploadDeploymentFiles,
} = await import("./publish");

const REPO_ROOT = path.resolve(import.meta.dirname, "../../../..");

const readTree = async (root: string) => {
  const entries = await fs.readdir(root, {
    recursive: true,
    withFileTypes: true,
  });
  const files = entries.filter((entry) => entry.isFile());
  return Promise.all(
    files.map(async (entry) => {
      const absolute = path.join(entry.parentPath, entry.name);
      return {
        content: await fs.readFile(absolute),
        relativePath: path.relative(root, absolute).split(path.sep).join("/"),
      };
    })
  );
};

const publishFiles = async (
  files: { content: Buffer | string; relativePath: string }[],
  projectSlug: string
) => {
  const deploymentId = "deploy-1";
  await uploadDeploymentFiles(
    projectSlug,
    deploymentId,
    files.map((file) => ({ ...file, content: Buffer.from(file.content) }))
  );
  const { manifestUrl, warnings } = await finalizeDeploymentManifest({
    deploymentId,
    projectSlug,
  });
  const manifest = JSON.parse(
    store.get(manifestUrl.slice(BLOB_ORIGIN.length)) ?? "{}"
  ) as { files: { path: string; url: string }[] };
  return { manifest, source: createBlobSource(manifestUrl), warnings };
};

const publish = async (siteRoot: string, projectSlug: string) =>
  publishFiles(await readTree(path.join(REPO_ROOT, siteRoot)), projectSlug);

beforeEach(() => {
  store.clear();
  failingPuts.clear();
  vi.stubGlobal("fetch", (input: string | URL) => {
    const url = input.toString();
    const body = store.get(url.slice(BLOB_ORIGIN.length));
    return Promise.resolve(
      body === undefined
        ? new Response("not found", { status: 404 })
        : new Response(body, { status: 200 })
    );
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each([
  // `docs` is a strict project: any page that fails to compile fails publish.
  ["apps/docs/content/docs", "docs"],
  ["examples", "examples"],
])("publishing %s", (siteRoot, projectSlug) => {
  it("ships a content index, a TOC index and every page compiled", async () => {
    const { manifest, source, warnings } = await publish(siteRoot, projectSlug);
    expect(warnings).toEqual([]);
    const paths = new Set(manifest.files.map((file) => file.path));
    expect(paths).toContain("docs.json");
    expect(paths).toContain(PREBUILT_INDEX_PATH);
    expect(paths).toContain(PREBUILT_TOC_INDEX_PATH);

    const index = await loadPrebuiltContentIndex(source);
    expect(index?.errors).toEqual([]);
    const pages = [...(index?.bySlug.values() ?? [])].filter(
      (entry) => entry.kind === "entry"
    );
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      expect(paths).toContain(`_compiled/${page.relativePath}.json`);
    }
  });

  it("gives every TOC link an id the compiled page renders", async () => {
    const { manifest, source } = await publish(siteRoot, projectSlug);
    const tocIndex = await loadPrebuiltTocIndex(source);
    const index = await loadPrebuiltContentIndex(source);
    let checked = 0;
    for (const [slug, items] of tocIndex ?? []) {
      const entry = index?.bySlug.get(slug);
      const compiledPath = `_compiled/${entry?.relativePath}.json`;
      const compiledFile = manifest.files.find(
        (file) => file.path === compiledPath
      );
      const compiled = JSON.parse(
        store.get(compiledFile?.url.slice(BLOB_ORIGIN.length) ?? "") ?? "{}"
      ) as { compiledSource?: string };
      for (const item of items) {
        expect(compiled.compiledSource, `${slug}#${item.id}`).toContain(
          `id: ${JSON.stringify(item.id)}`
        );
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

const SITE_WITH_BROKEN_PAGE = [
  {
    content: JSON.stringify({
      api: { openapi: "openapi.json" },
      name: "Fixture",
      navigation: { pages: ["index", "broken"] },
    }),
    relativePath: "docs.json",
  },
  { content: "---\ntitle: Home\n---\n\n# Home\n", relativePath: "index.mdx" },
  {
    content: "---\ntitle: [unclosed\n---\n\n# Broken\n",
    relativePath: "broken.mdx",
  },
  {
    content: JSON.stringify({
      info: { title: "Fixture API", version: "1.0.0" },
      openapi: "3.0.0",
      paths: {
        "/ping": { get: { responses: { 200: { description: "pong" } } } },
      },
    }),
    relativePath: "openapi.json",
  },
];

const withFile = (relativePath: string, content: string) => [
  ...SITE_WITH_BROKEN_PAGE.filter((file) => file.relativePath !== relativePath),
  { content, relativePath },
];

const PREBUILT_PATHS = [
  PREBUILT_INDEX_PATH,
  PREBUILT_TOC_INDEX_PATH,
  PREBUILT_SEARCH_INDEX_PATH,
  PREBUILT_UTILITY_INDEX_PATH,
  PREBUILT_OPENAPI_INDEX_PATH,
];

describe("per-page content errors", () => {
  it("publish with a warning naming the file for a normal project", async () => {
    const { manifest, warnings } = await publishFiles(
      SITE_WITH_BROKEN_PAGE,
      "fixture"
    );

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^broken\.mdx: /);
    const paths = manifest.files.map((file) => file.path);
    for (const prebuilt of PREBUILT_PATHS) {
      expect(paths).toContain(prebuilt);
    }
  });

  it("block publishing for a strict project, naming the file", async () => {
    await expect(publishFiles(SITE_WITH_BROKEN_PAGE, "docs")).rejects.toThrow(
      /Content errors in docs:\n- broken\.mdx: /
    );
  });
});

describe("prebuilt index failures fail the publish", () => {
  it("names the OpenAPI index and the cause when the spec cannot be parsed", async () => {
    const failure = await publishFiles(
      withFile("openapi.json", "{ not json"),
      "fixture"
    ).catch((error: unknown) => error);

    expect(isPublishValidationError(failure)).toBe(true);
    expect((failure as Error).message).toMatch(
      /^Could not build the OpenAPI index: openapi\.json: /
    );
    expect((failure as { index?: string }).index).toBe("OpenAPI");
  });

  it.each([
    ["content", PREBUILT_INDEX_PATH],
    ["TOC", PREBUILT_TOC_INDEX_PATH],
    ["utility", PREBUILT_UTILITY_INDEX_PATH],
    ["OpenAPI", PREBUILT_OPENAPI_INDEX_PATH],
    ["search", PREBUILT_SEARCH_INDEX_PATH],
  ])("names the %s index when it cannot be stored", async (index, blobPath) => {
    failingPuts.add(blobPath);

    await expect(
      publishFiles(withFile("broken.mdx", "# Fixed\n"), "fixture")
    ).rejects.toThrow(
      `Could not build the ${index} index: storage refused deployments/fixture/deploy-1/files/${blobPath}`
    );
  });
});
