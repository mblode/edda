import { normalizePath } from "@repo/common";

// The one rule for which URL serves a page file. The content index, the
// proxy's slug index, the sidebar and publish's compile report all need it,
// and four copies of it drifted once already (the sidebar linked
// `guides/index`, which nothing served). Kept free of heavy imports: the
// docs proxy loads it through `@repo/previewing/page-slug`.

const PAGE_FILE_REGEX = /\.(mdx|md)$/;
const INDEX_SUFFIX = "/index";

/** Whether a file in a docs folder is a page (`.mdx` or `.md`). */
export const isPageFile = (path: string) => PAGE_FILE_REGEX.test(path);

/**
 * The slug a page is served at. `path` is relative to its collection's root,
 * with or without the extension (docs.json names pages without it), and
 * `slugPrefix` is the collection's prefix. A folder's `index` page is served
 * at the folder, and a prefixed collection's root `index` at the prefix:
 * `guides/index.mdx` is `guides`, and `index.mdx` is `index`, or `docs` under
 * the prefix `docs`.
 */
export const pageSlug = (path: string, slugPrefix = "") => {
  let slug = normalizePath(path).replace(PAGE_FILE_REGEX, "");
  if (slug.endsWith(INDEX_SUFFIX)) {
    slug = slug.slice(0, -INDEX_SUFFIX.length);
  }
  if (!slug) {
    slug = "index";
  }
  const prefix = normalizePath(slugPrefix);
  if (!prefix) {
    return slug;
  }
  return slug === "index" ? prefix : normalizePath(`${prefix}/${slug}`);
};
