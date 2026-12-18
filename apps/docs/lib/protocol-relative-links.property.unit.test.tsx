// A link that starts with `//` is a protocol-relative URL to another host,
// not a path on this site. Every place that sorts links into internal and
// external must treat it like an `https:` link: opened in a new tab with
// rel="noopener noreferrer", and never prefixed with the site's base path.

import * as fc from "fast-check";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { createMdxComponents } from "@/components/mdx";

import { isExternalHref, resolveHref, toAnchorHref } from "./routes";

const label = fc.stringMatching(/^[a-z][a-z0-9-]{0,10}$/);
const host = fc
  .array(label, { maxLength: 3, minLength: 1 })
  .map((parts) => `${parts.join(".")}.com`);
const path = fc
  .array(label, { maxLength: 3 })
  .map((parts) => parts.map((part) => `/${part}`).join(""));
const protocolRelative = fc
  .tuple(host, path)
  .map(([name, rest]) => `//${name}${rest}`);
const basePath = fc.constantFrom("", "/docs", "/acme/docs");
const currentPath = fc.constantFrom("", "index", "guides/setup");

const anchorFor = (markup: string, href: string) => {
  const escaped = href.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`<a[^>]*href="${escaped}"[^>]*>`).exec(markup)?.[0];
};

const linkTreatment = (markup: string, href: string) => {
  const anchor = anchorFor(markup, href) ?? "";
  return {
    found: anchor !== "",
    rel: /rel="([^"]*)"/.exec(anchor)?.[1],
    target: /target="([^"]*)"/.exec(anchor)?.[1],
  };
};

const renderLinks = (href: string, base: string, current: string) => {
  const {
    a: MdxLink,
    Card,
    Tile,
  } = createMdxComponents(base, current) as {
    a: (props: { children: string; href: string }) => React.ReactNode;
    Card: (props: { href: string; title: string }) => React.ReactNode;
    Tile: (props: { children: string; href: string }) => React.ReactNode;
  };
  return {
    a: renderToStaticMarkup(<MdxLink href={href}>link</MdxLink>),
    Card: renderToStaticMarkup(<Card href={href} title="Card" />),
    Tile: renderToStaticMarkup(<Tile href={href}>tile</Tile>),
  };
};

describe("protocol-relative links", () => {
  it("are external and never prefixed", async () => {
    await fc.assert(
      fc.property(
        protocolRelative,
        basePath,
        currentPath,
        (href, base, current) => {
          expect(isExternalHref(href)).toBe(true);
          expect(resolveHref(href, base, current)).toBe(href);
          expect(toAnchorHref(href, base)).toBe(href);
        }
      )
    );
  });

  it("render like https: links in MDX links, cards and tiles", async () => {
    await fc.assert(
      fc.property(
        protocolRelative,
        basePath,
        currentPath,
        (href, base, current) => {
          const https = `https:${href}`;
          const relative = renderLinks(href, base, current);
          const absolute = renderLinks(https, base, current);

          for (const component of ["a", "Card", "Tile"] as const) {
            const expected = linkTreatment(absolute[component], https);
            expect(expected).toEqual({
              found: true,
              rel: "noopener noreferrer",
              target: "_blank",
            });
            expect(
              linkTreatment(relative[component], href),
              `${component} ${href}`
            ).toEqual(expected);
          }
        }
      ),
      { numRuns: 50 }
    );
  });
});
