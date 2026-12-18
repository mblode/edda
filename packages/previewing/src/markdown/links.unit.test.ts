import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { absolutiseInternalLinks } from "./links.js";

const label = fc.stringMatching(/^[a-z][a-z0-9-]{0,10}$/);
const host = fc
  .array(label, { maxLength: 3, minLength: 1 })
  .map((parts) => `${parts.join(".")}.com`);
const path = fc
  .array(label, { maxLength: 3 })
  .map((parts) => parts.map((part) => `/${part}`).join(""));

describe("absolutiseInternalLinks", () => {
  it("prefixes site paths with the origin and base path", () => {
    expect(
      absolutiseInternalLinks(
        "[Setup](/guides/setup) ![Logo](/logo.svg)",
        "https://acme.dev",
        "docs"
      )
    ).toBe(
      "[Setup](https://acme.dev/docs/guides/setup) ![Logo](https://acme.dev/docs/logo.svg)"
    );
  });

  it("leaves protocol-relative links to other hosts as written", async () => {
    await fc.assert(
      fc.property(
        host,
        path,
        fc.constantFrom("", "docs", "acme/docs"),
        (name, rest, basePath) => {
          const markdown = `[Link](//${name}${rest}) ![Image](//${name}${rest})`;
          expect(
            absolutiseInternalLinks(markdown, "https://acme.dev", basePath)
          ).toBe(markdown);
        }
      )
    );
  });
});
