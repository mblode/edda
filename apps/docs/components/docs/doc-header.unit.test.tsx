import type { SiteConfig } from "@repo/models";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { DocHeader } from "./doc-header";

// The header's interactive children need a router; only the logo matters here.
vi.mock("@/components/docs/mobile-nav", () => ({ MobileNav: () => null }));
vi.mock("@/components/ui/search", () => ({ Search: () => null }));
vi.mock("@/components/ui/theme-toggle", () => ({ ThemeToggle: () => null }));

const renderLogoAlts = (logo: SiteConfig["logo"]) => {
  const config = { logo, name: "Acme Docs" } as SiteConfig;
  const markup = renderToStaticMarkup(
    <DocHeader basePath="" config={config} />
  );
  return [...markup.matchAll(/<img[^>]*\balt="([^"]*)"[^>]*data-logo/g)].map(
    (match) => match[1]
  );
};

describe("DocHeader logo", () => {
  it("uses logo.alt for both the light and dark logo", () => {
    expect(
      renderLogoAlts({ alt: "Acme wordmark", dark: "/d.svg", light: "/l.svg" })
    ).toEqual(["Acme wordmark", "Acme wordmark"]);
  });

  it("falls back to the site name when logo.alt is missing", () => {
    expect(renderLogoAlts({ dark: "/d.svg", light: "/l.svg" })).toEqual([
      "Acme Docs",
      "Acme Docs",
    ]);
  });

  it("falls back to the site name when logo.alt is blank", () => {
    expect(
      renderLogoAlts({ alt: "  ", dark: "/d.svg", light: "/l.svg" })
    ).toEqual(["Acme Docs", "Acme Docs"]);
  });
});
