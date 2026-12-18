import { describe, expect, it } from "vitest";

import docsJsonSchema from "./blodemd-docs-schema.json" with { type: "json" };
import { validateDocsConfig, validateDocsConfigForRender } from "./index.js";

const baseConfig = {
  name: "Acme",
  navigation: { pages: ["index"] },
};

describe("config validation", () => {
  describe("authoring", () => {
    it("rejects unknown keys so typos are caught before deploy", () => {
      const result = validateDocsConfig({ ...baseConfig, nvaigation: {} });

      expect(result.success).toBe(false);
      expect(result.success ? [] : result.errors.join(" ")).toContain(
        "nvaigation"
      );
    });

    it("rejects unknown keys nested inside a known object", () => {
      const result = validateDocsConfig({
        ...baseConfig,
        seo: { indexign: "all" },
      });

      expect(result.success).toBe(false);
      expect(result.success ? [] : result.errors.join(" ")).toContain(
        "indexign"
      );
    });

    it("accepts logo.alt as an optional string", () => {
      const withAlt = validateDocsConfig({
        ...baseConfig,
        logo: { alt: "Acme logo", dark: "/dark.svg", light: "/light.svg" },
      });
      expect(withAlt.success).toBe(true);
      expect(withAlt.success ? withAlt.data.logo : null).toMatchObject({
        alt: "Acme logo",
      });

      const notAString = validateDocsConfig({
        ...baseConfig,
        logo: { alt: 42, dark: "/dark.svg", light: "/light.svg" },
      });
      expect(notAString.success).toBe(false);
    });

    it("documents logo.alt in the published JSON schema", () => {
      const logoObject = docsJsonSchema.properties.logo.anyOf.find(
        (entry: { type?: string }) => entry.type === "object"
      ) as { properties: Record<string, { type?: string }> };

      expect(logoObject.properties.alt?.type).toBe("string");
    });

    it("accepts seo.siteName as a separate lever from name", () => {
      const result = validateDocsConfig({
        ...baseConfig,
        seo: { siteName: "Matthew Blode" },
      });

      expect(result.success).toBe(true);
      // `name` still drives the title suffix; only the card credit moves.
      expect(result.success && result.data.name).toBe("Acme");
      expect(result.success && result.data.seo?.siteName).toBe("Matthew Blode");
    });

    it("accepts metadata.titleTemplate when it carries the %s placeholder", () => {
      const result = validateDocsConfig({
        ...baseConfig,
        metadata: { titleTemplate: "%s · Acme Docs" },
      });

      expect(result.success).toBe(true);
      expect(result.success && result.data.metadata?.titleTemplate).toBe(
        "%s · Acme Docs"
      );
    });

    it("rejects a titleTemplate that would drop the page title", () => {
      const result = validateDocsConfig({
        ...baseConfig,
        metadata: { titleTemplate: "Acme Docs" },
      });

      expect(result.success).toBe(false);
      expect(result.success ? [] : result.errors.join(" ")).toContain("%s");
    });

    it("rejects an empty seo.siteName rather than emitting a blank credit", () => {
      const result = validateDocsConfig({
        ...baseConfig,
        seo: { siteName: "   " },
      });

      expect(result.success).toBe(false);
    });
  });

  describe("rendering", () => {
    // A published site went down because its config carried two keys the
    // deployed platform did not know about. Content that was valid when it
    // shipped must keep rendering.
    it("ignores unknown keys instead of failing the whole site", () => {
      const result = validateDocsConfigForRender({
        ...baseConfig,
        colors: { primary: "#000" },
        theme: "mint",
      });

      expect(result.success).toBe(true);
      expect(result.ignoredKeys).toEqual(
        expect.arrayContaining(["theme", "colors"])
      );
    });

    it("ignores unknown keys nested inside a known object", () => {
      const result = validateDocsConfigForRender({
        ...baseConfig,
        seo: { indexing: "all", futureField: true },
      });

      expect(result.success).toBe(true);
      expect(result.ignoredKeys).toContain("seo.futureField");
      // The keys we do understand survive untouched.
      expect(result.success && result.data.seo?.indexing).toBe("all");
    });

    it("still fails on a value of the wrong type", () => {
      const result = validateDocsConfigForRender({
        ...baseConfig,
        navigation: { pages: "not-an-array" },
      });

      expect(result.success).toBe(false);
    });

    it("still fails when a required field is missing", () => {
      const result = validateDocsConfigForRender({ unknown: true });

      expect(result.success).toBe(false);
    });

    it("reports nothing ignored for a clean config", () => {
      const result = validateDocsConfigForRender(baseConfig);

      expect(result.success).toBe(true);
      expect(result.ignoredKeys).toEqual([]);
    });
  });
});
