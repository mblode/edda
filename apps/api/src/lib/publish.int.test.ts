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
  PREBUILT_TOC_INDEX_PATH,
} from "@repo/previewing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const BLOB_ORIGIN = "https://blob.test/";
const store = new Map<string, string>();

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
    store.set(pathname, content.toString());
    return Promise.resolve({ pathname, url: `${BLOB_ORIGIN}${pathname}` });
  },
}));

const { finalizeDeploymentManifest, uploadDeploymentFiles } =
  await import("./publish");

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

const publish = async (siteRoot: string, projectSlug: string) => {
  const deploymentId = "deploy-1";
  await uploadDeploymentFiles(
    projectSlug,
    deploymentId,
    await readTree(path.join(REPO_ROOT, siteRoot))
  );
  const { manifestUrl } = await finalizeDeploymentManifest({
    deploymentId,
    projectSlug,
  });
  const manifest = JSON.parse(
    store.get(manifestUrl.slice(BLOB_ORIGIN.length)) ?? "{}"
  ) as { files: { path: string; url: string }[] };
  return { manifest, source: createBlobSource(manifestUrl) };
};

beforeEach(() => {
  store.clear();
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
    const { manifest, source } = await publish(siteRoot, projectSlug);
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
