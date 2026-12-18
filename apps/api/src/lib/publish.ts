import path from "node:path";

import { ensureArray, normalizePath } from "@repo/common";
import { compileContent } from "@repo/mdx-compiler";
import type { CompiledMdx } from "@repo/mdx-compiler";
import type {
  CollectionConfig,
  DocsOpenApiSource,
  SiteConfig,
} from "@repo/models";
import {
  extractOpenApiOperations,
  openApiIdentifier,
  openApiSlug,
  parseOpenApiSpec,
} from "@repo/prebuild";
import {
  buildUtilityArtifacts,
  buildSearchIndex,
  buildContentIndex,
  buildTocIndex,
  buildUtilityIndex,
  createBlobSource,
  isPageFile,
  loadSiteConfig,
  pageSlug,
  PREBUILT_INDEX_PATH,
  PREBUILT_OPENAPI_INDEX_PATH,
  PREBUILT_SEARCH_INDEX_PATH,
  PREBUILT_TOC_INDEX_PATH,
  PREBUILT_UTILITY_INDEX_PATH,
  serializeOpenApiIndex,
  serializeSearchIndex,
  serializeTocIndex,
  serializeContentIndex,
  serializeUtilityIndex,
} from "@repo/previewing";
import type { ContentSource, PrebuiltOpenApiEntry } from "@repo/previewing";
import { del, list, put } from "@vercel/blob";

const DEPLOYMENT_ROOT = "deployments";
const SITE_CONFIG_FILE = "docs.json";

interface DeploymentManifestFile {
  path: string;
  url: string;
}

interface DeploymentManifest {
  files: DeploymentManifestFile[];
  /**
   * When this deployment was published, ISO 8601. A publish rewrites every
   * file, so this is the last-modified date of every page it serves, and it
   * is what the tenant sitemap reports as `lastmod`. Older manifests omit it;
   * consumers must treat it as optional.
   */
  publishedAt: string;
  version: 1;
}

interface MdxCompileFailure {
  message: string;
  relativePath: string;
  slug: string;
}

interface MdxCompileResult {
  compiledFiles: DeploymentManifestFile[];
  failures: MdxCompileFailure[];
}

export class PublishValidationError extends Error {
  name = "PublishValidationError";
  /** The prebuilt index that failed, when building one is what failed. */
  readonly index?: string;

  constructor(message: string, options?: { cause?: unknown; index?: string }) {
    super(
      message,
      options && "cause" in options ? { cause: options.cause } : {}
    );
    this.index = options?.index;
  }
}

export const isPublishValidationError = (
  error: unknown
): error is PublishValidationError => error instanceof PublishValidationError;

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDocsCollection = (
  config: SiteConfig
): SiteConfig["collections"][number] | undefined =>
  config.collections.find((collection) => collection.type === "docs");

const getDocsNavigation = (config: SiteConfig) =>
  getDocsCollection(config)?.navigation ?? config.navigation;

const getDocsCollectionWithNavigation = (
  config: SiteConfig
): SiteConfig["collections"][number] | undefined => {
  const docsCollection = getDocsCollection(config);
  const docsNavigation = getDocsNavigation(config);

  return docsCollection &&
    docsNavigation &&
    docsCollection.navigation !== docsNavigation
    ? { ...docsCollection, navigation: docsNavigation }
    : docsCollection;
};

const getOpenApiSourceKey = (source: DocsOpenApiSource): string =>
  `${source.source}::${source.directory ?? ""}::${(source.include ?? []).join(
    "|"
  )}`;

const toSourceObject = (
  value: string | DocsOpenApiSource
): DocsOpenApiSource => {
  if (typeof value === "string") {
    return { source: value };
  }
  return value;
};

const collectOpenApiSources = (collection?: CollectionConfig) => {
  const sources: DocsOpenApiSource[] = [];

  for (const item of ensureArray(collection?.openapi)) {
    if (!item) {
      continue;
    }
    sources.push(toSourceObject(item));
  }

  const groups = collection?.navigation?.groups ?? [];
  for (const group of groups) {
    if (!group.openapi) {
      continue;
    }
    sources.push(toSourceObject(group.openapi));
  }

  const seen = new Set<string>();
  return sources.filter((source) => {
    const key = getOpenApiSourceKey(source);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

const buildPrebuiltOpenApiIndex = async (
  collection: CollectionConfig | undefined,
  source: ContentSource
): Promise<PrebuiltOpenApiEntry[]> => {
  if (!collection || collection.type !== "docs") {
    return [];
  }

  const entries: PrebuiltOpenApiEntry[] = [];
  const slugPrefix = normalizePath(collection.slugPrefix ?? "");
  const sources = collectOpenApiSources(collection);
  const resolved = await Promise.all(
    sources.map(async (openApiSource) => {
      try {
        const rawSpec = await source.readFile(openApiSource.source);
        const spec = parseOpenApiSpec(rawSpec, openApiSource.source);
        const directory = openApiSource.directory ?? "api";
        const { operations } = extractOpenApiOperations(spec, directory);
        return { directory, operations, source: openApiSource, spec };
      } catch (error) {
        // Name the spec: a site can list several.
        throw new Error(`${openApiSource.source}: ${getErrorMessage(error)}`, {
          cause: error,
        });
      }
    })
  );

  for (const {
    directory,
    operations,
    source: openApiSource,
    spec,
  } of resolved) {
    const sourceKey = getOpenApiSourceKey(openApiSource);
    const includeIdentifiers = openApiSource.include?.length
      ? new Set(openApiSource.include)
      : null;

    for (const operation of operations) {
      const identifier = openApiIdentifier(operation.method, operation.path);
      if (includeIdentifiers && !includeIdentifiers.has(identifier)) {
        continue;
      }

      const baseSlug = normalizePath(
        openApiSlug(operation.method, operation.path, directory)
      );
      entries.push({
        identifier,
        operation,
        slug: slugPrefix
          ? normalizePath(`${slugPrefix}/${baseSlug}`)
          : baseSlug,
        source: openApiSource,
        sourceKey,
        spec,
      });
    }
  }

  return entries;
};

const normalizeDeploymentFilePath = (value: string) => {
  if (value.startsWith("/") || value.startsWith("\\")) {
    throw new PublishValidationError(
      `Invalid deployment file path "${value}".`
    );
  }

  const normalized = normalizePath(path.posix.normalize(value));
  if (
    !normalized ||
    normalized === "." ||
    normalized.startsWith("../") ||
    normalized.includes("/../")
  ) {
    throw new PublishValidationError(
      `Invalid deployment file path "${value}".`
    );
  }

  return normalized;
};

const getDeploymentRoot = (projectSlug: string, deploymentId: string) =>
  `${DEPLOYMENT_ROOT}/${projectSlug}/${deploymentId}`;

const getFilesPrefix = (projectSlug: string, deploymentId: string) =>
  `${getDeploymentRoot(projectSlug, deploymentId)}/files/`;

const getManifestPath = (projectSlug: string, deploymentId: string) =>
  `${getDeploymentRoot(projectSlug, deploymentId)}/manifest.json`;

const listAllBlobs = async (prefix: string) => {
  const blobs: Awaited<ReturnType<typeof list>>["blobs"] = [];
  let cursor: string | undefined;
  let hasMore = true;

  while (hasMore) {
    const page = await list({ cursor, prefix });
    const { cursor: nextCursor, hasMore: nextHasMore } = page;
    blobs.push(...page.blobs);
    cursor = nextCursor;
    hasMore = nextHasMore;
  }

  return blobs;
};

export const uploadDeploymentFile = async (input: {
  projectSlug: string;
  deploymentId: string;
  relativePath: string;
  content: Buffer;
  contentType?: string;
}) => {
  const relativePath = normalizeDeploymentFilePath(input.relativePath);
  const pathname = `${getFilesPrefix(input.projectSlug, input.deploymentId)}${relativePath}`;
  const blob = await put(pathname, input.content, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: input.contentType,
  });

  return {
    path: relativePath,
    url: blob.url,
  };
};

const BATCH_UPLOAD_CONCURRENCY = 10;

export const uploadDeploymentFiles = async (
  projectSlug: string,
  deploymentId: string,
  files: { relativePath: string; content: Buffer; contentType?: string }[]
) => {
  const results: { path: string; url: string }[] = [];

  for (let i = 0; i < files.length; i += BATCH_UPLOAD_CONCURRENCY) {
    const batch = files.slice(i, i + BATCH_UPLOAD_CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map((file) =>
        uploadDeploymentFile({ ...file, deploymentId, projectSlug })
      )
    );
    results.push(...batchResults);
  }

  return results;
};

const COMPILED_MDX_PREFIX = "_compiled/";
const MDX_COMPILE_REPORT_PATH = `${COMPILED_MDX_PREFIX}mdx-compile-report.json`;
const GENERATED_MDX_PREFIX = "_utility/";
const COMPILE_CONCURRENCY = 10;
const STRICT_MDX_COMPILE_PROJECT_SLUGS = new Set(["docs"]);

const formatMdxCompileFailures = (failures: MdxCompileFailure[]) =>
  failures
    .map(
      (failure) =>
        `- ${failure.relativePath} (${failure.slug}): ${failure.message}`
    )
    .join("\n");

const compileDeploymentMdx = async (
  source: ContentSource,
  files: DeploymentManifestFile[],
  projectSlug: string,
  deploymentId: string
): Promise<MdxCompileResult> => {
  const mdxFiles = files.filter(
    (file) =>
      isPageFile(file.path) && !file.path.startsWith(GENERATED_MDX_PREFIX)
  );
  if (!mdxFiles.length) {
    return {
      compiledFiles: [],
      failures: [],
    };
  }

  const compiledFiles: DeploymentManifestFile[] = [];
  const failures: MdxCompileFailure[] = [];
  const filesPrefix = getFilesPrefix(projectSlug, deploymentId);

  // Process in batches to limit concurrency
  for (let i = 0; i < mdxFiles.length; i += COMPILE_CONCURRENCY) {
    const batch = mdxFiles.slice(i, i + COMPILE_CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map(async (file) => {
        const rawContent = await source.readFile(file.path);
        const compiled: CompiledMdx = await compileContent(rawContent);
        const compiledPath = `${COMPILED_MDX_PREFIX}${file.path}.json`;
        const blob = await put(
          `${filesPrefix}${compiledPath}`,
          JSON.stringify(compiled),
          {
            access: "public",
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: "application/json; charset=utf-8",
          }
        );
        return { path: compiledPath, url: blob.url };
      })
    );

    for (const [index, result] of results.entries()) {
      if (result.status === "fulfilled") {
        compiledFiles.push(result.value);
        continue;
      }

      const failedFile = batch[index];
      if (!failedFile) {
        continue;
      }

      failures.push({
        message: getErrorMessage(result.reason),
        relativePath: failedFile.path,
        slug: pageSlug(failedFile.path),
      });
    }
  }

  if (failures.length) {
    const report = JSON.stringify(
      {
        failures,
        version: 1,
      },
      null,
      2
    );
    const blob = await put(`${filesPrefix}${MDX_COMPILE_REPORT_PATH}`, report, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });
    compiledFiles.push({ path: MDX_COMPILE_REPORT_PATH, url: blob.url });
  }

  return {
    compiledFiles,
    failures,
  };
};

const BLOB_DELETE_BATCH_SIZE = 100;

// Removes every uploaded file for a project, across all of its deployments.
export const deleteProjectFiles = async (projectSlug: string) => {
  const blobs = await listAllBlobs(`${DEPLOYMENT_ROOT}/${projectSlug}/`);
  for (let index = 0; index < blobs.length; index += BLOB_DELETE_BATCH_SIZE) {
    await del(
      blobs.slice(index, index + BLOB_DELETE_BATCH_SIZE).map((blob) => blob.url)
    );
  }
};

/**
 * A prebuilt index could not be built or uploaded. Publishing fails rather
 * than shipping a deployment without it: a failed publish can be retried, a
 * deployment with missing indexes serves broken pages until the next one.
 */
const indexError = (index: string, cause: unknown) =>
  new PublishValidationError(
    `Could not build the ${index} index: ${getErrorMessage(cause)}`,
    { cause, index }
  );

const withIndex = async <T>(
  index: string,
  build: () => Promise<T> | T
): Promise<T> => {
  try {
    return await build();
  } catch (error) {
    if (isPublishValidationError(error)) {
      throw error;
    }
    throw indexError(index, error);
  }
};

const formatList = (lines: string[]) =>
  lines.map((line) => `- ${line}`).join("\n");

/**
 * Builds and uploads every prebuilt index, appending each to `files`.
 * Returns per-page problems as warnings; those block publishing only for
 * strict projects. Any index that fails to build fails the publish.
 */
const buildPrebuiltIndexes = async (input: {
  files: DeploymentManifestFile[];
  manifestUrl: string;
  projectSlug: string;
  deploymentId: string;
  publishedAt: string;
}): Promise<string[]> => {
  const { files } = input;
  const strict = STRICT_MDX_COMPILE_PROJECT_SLUGS.has(input.projectSlug);
  const source = createBlobSource(input.manifestUrl);
  const configResult = await loadSiteConfig(source);
  if (!configResult.ok) {
    throw indexError(
      "content",
      new Error(
        `${SITE_CONFIG_FILE} is invalid: ${configResult.errors.join("; ")}`
      )
    );
  }
  const { config } = configResult;
  const docsCollectionWithNavigation = getDocsCollectionWithNavigation(config);
  const filesPrefix = getFilesPrefix(input.projectSlug, input.deploymentId);
  const putJson = (blobPath: string, content: string) =>
    put(`${filesPrefix}${blobPath}`, content, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });

  // Phase 1: content index (required by all subsequent indices)
  const contentIndex = await withIndex("content", async () => {
    const built = await buildContentIndex(source, config);
    const blob = await putJson(
      PREBUILT_INDEX_PATH,
      serializeContentIndex(built)
    );
    files.push({ path: PREBUILT_INDEX_PATH, url: blob.url });
    return built;
  });

  const warnings = [...contentIndex.errors];
  if (warnings.length && strict) {
    throw new PublishValidationError(
      [`Content errors in ${input.projectSlug}:`, formatList(warnings)].join(
        "\n"
      )
    );
  }

  // Phase 2: toc + utility + OpenAPI indices in parallel.
  const [tocFile, utility, openApiFile] = await Promise.all([
    withIndex("TOC", async () => {
      const tocIndex = await buildTocIndex(contentIndex, source);
      const blob = await putJson(
        PREBUILT_TOC_INDEX_PATH,
        serializeTocIndex(tocIndex)
      );
      return { path: PREBUILT_TOC_INDEX_PATH, url: blob.url };
    }),
    withIndex("utility", async () => {
      const index = await buildUtilityIndex(contentIndex, source, config);
      const blob = await putJson(
        PREBUILT_UTILITY_INDEX_PATH,
        serializeUtilityIndex(index)
      );
      return {
        file: { path: PREBUILT_UTILITY_INDEX_PATH, url: blob.url },
        index,
      };
    }),
    withIndex("OpenAPI", async () => {
      const openApiIndex = await buildPrebuiltOpenApiIndex(
        docsCollectionWithNavigation,
        source
      );
      const blob = await putJson(
        PREBUILT_OPENAPI_INDEX_PATH,
        serializeOpenApiIndex(openApiIndex)
      );
      return { path: PREBUILT_OPENAPI_INDEX_PATH, url: blob.url };
    }),
  ]);
  files.push(tocFile, utility.file, openApiFile);
  const utilityIndex = utility.index;

  // Phase 3: search index + utility artifacts (sync builds, parallel uploads)
  const uploadResults = await Promise.all([
    withIndex("search", async () => {
      const searchIndex = buildSearchIndex(contentIndex, config, utilityIndex);
      const blob = await putJson(
        PREBUILT_SEARCH_INDEX_PATH,
        serializeSearchIndex(searchIndex)
      );
      return [{ path: PREBUILT_SEARCH_INDEX_PATH, url: blob.url }];
    }),
    withIndex("utility", () =>
      Promise.all(
        buildUtilityArtifacts(utilityIndex, {
          publishedAt: input.publishedAt,
        }).map((artifact) =>
          put(`${filesPrefix}${artifact.path}`, artifact.content, {
            access: "public",
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: artifact.contentType,
          }).then((blob) => ({ path: artifact.path, url: blob.url }))
        )
      )
    ),
  ]);
  files.push(...uploadResults.flat());

  // Phase 4: pre-compile MDX (already parallelized internally)
  const { compiledFiles, failures } = await compileDeploymentMdx(
    source,
    files,
    input.projectSlug,
    input.deploymentId
  );
  files.push(...compiledFiles);

  if (failures.length && strict) {
    throw new PublishValidationError(
      [
        `MDX precompile failed for ${input.projectSlug}.`,
        formatMdxCompileFailures(failures),
      ].join("\n")
    );
  }
  warnings.push(
    ...failures.map(
      (failure) =>
        `${failure.relativePath}: MDX compile failed: ${failure.message}`
    )
  );

  return warnings;
};

export const finalizeDeploymentManifest = async (input: {
  projectSlug: string;
  deploymentId: string;
}) => {
  const prefix = getFilesPrefix(input.projectSlug, input.deploymentId);
  const blobs = await listAllBlobs(prefix);
  const files = blobs
    .map((blob) => ({
      path: blob.pathname.slice(prefix.length),
      url: blob.url,
    }))
    .filter((file) => file.path);
  // oxlint-disable-next-line eslint-plugin-unicorn/no-array-sort
  files.sort((left, right) => left.path.localeCompare(right.path));

  if (!files.some((file) => file.path === SITE_CONFIG_FILE)) {
    throw new PublishValidationError(
      `Deployment is missing ${SITE_CONFIG_FILE}.`
    );
  }

  // One timestamp for both writes: the temporary manifest below is overwritten
  // by the final one, and a second `new Date()` would make them disagree.
  const publishedAt = new Date().toISOString();

  // Build and upload pre-built content index for fast runtime loading
  const tempManifest: DeploymentManifest = { files, publishedAt, version: 1 };
  const tempManifestBlob = await put(
    getManifestPath(input.projectSlug, input.deploymentId),
    JSON.stringify(tempManifest, null, 2),
    {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    }
  );

  const warnings = await buildPrebuiltIndexes({
    files,
    manifestUrl: tempManifestBlob.url,
    projectSlug: input.projectSlug,
    deploymentId: input.deploymentId,
    publishedAt,
  });

  const manifest: DeploymentManifest = {
    files,
    publishedAt,
    version: 1,
  };
  const manifestBlob = await put(
    getManifestPath(input.projectSlug, input.deploymentId),
    JSON.stringify(manifest, null, 2),
    {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    }
  );

  return {
    fileCount: files.length,
    manifestUrl: manifestBlob.url,
    warnings,
  };
};
