import type { Element, Root } from "hast";
import { headingRank } from "hast-util-heading-rank";
import { toString as hastToString } from "hast-util-to-string";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

import type { ContentSource } from "./content-source.js";
import type { ContentIndex, TocItem } from "./types.js";

// Same frontmatter handling as `compileContent` in @repo/mdx-compiler.
const FRONTMATTER_REGEX = /^---\s*\n([\s\S]*?)\n---\s*\n?/;
const MIN_TOC_LEVEL = 2;
const MAX_TOC_LEVEL = 4;

// Heading text as written in the source, without the `#` marks, falling back
// to the plain text when the tree carries no positions.
const headingTitle = (node: Element, body: string): string => {
  const start = node.children.at(0)?.position?.start.offset;
  const end = node.children.at(-1)?.position?.end.offset;
  if (start === undefined || end === undefined) {
    return hastToString(node).trim();
  }
  return body.slice(start, end).trim();
};

const collectHeadings = (tree: Root, body: string, toc: TocItem[]) => {
  const walk = (node: Root | Root["children"][number]) => {
    if (node.type === "element") {
      const level = headingRank(node);
      const { id } = node.properties;
      if (
        level &&
        level >= MIN_TOC_LEVEL &&
        level <= MAX_TOC_LEVEL &&
        typeof id === "string" &&
        id
      ) {
        toc.push({ id, level, title: headingTitle(node, body) });
      }
    }
    if ("children" in node) {
      for (const child of node.children) {
        walk(child as Root["children"][number]);
      }
    }
  };
  walk(tree);
};

/**
 * The page's table of contents (h2 to h4). Runs the same MDX parse, GFM and
 * `rehype-slug` steps as `compileContent`, so every id matches the id of the
 * heading on the rendered page, duplicate suffixes included. Every heading
 * level counts towards the suffixes, as on the page.
 */
export const extractToc = (source: string): TocItem[] => {
  const body = source.replace(FRONTMATTER_REGEX, "");
  const toc: TocItem[] = [];
  // The steps of `compile` in @mdx-js/mdx up to `rehype-slug`, with the
  // plugins `compileContent` uses.
  const processor = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkGfm)
    .use(remarkRehype, {
      allowDangerousHtml: true,
      // MDX nodes, which `@mdx-js/mdx` passes through to hast untouched.
      passThrough: [
        "mdxFlowExpression",
        "mdxJsxFlowElement",
        "mdxJsxTextElement",
        "mdxTextExpression",
        "mdxjsEsm",
      ],
    })
    .use(rehypeSlug)
    .use(() => (tree: Root) => collectHeadings(tree, body, toc));

  try {
    processor.runSync(processor.parse(body));
  } catch {
    // Invalid MDX does not render, so it has no headings to link to.
    return [];
  }

  return toc;
};

export const buildTocIndex = async (
  index: ContentIndex,
  source: ContentSource
): Promise<Map<string, TocItem[]>> => {
  const itemsBySlug = new Map<string, TocItem[]>();

  const results = await Promise.all(
    index.entries.map(async (entry) => {
      if (entry.kind !== "entry") {
        return null;
      }
      const rawContent = await source.readFile(entry.relativePath);
      return { slug: entry.slug, toc: extractToc(rawContent) };
    })
  );

  for (const result of results) {
    if (result) {
      itemsBySlug.set(result.slug, result.toc);
    }
  }

  return itemsBySlug;
};
