import { expect, test } from "@playwright/test";

// Served by the local dev server (`edda dev`) from e2e/fixtures/toc-site,
// whose headings once produced table-of-contents links to missing ids.
const DEV_SERVER_URL = "http://localhost:3030/";

test.use({ viewport: { height: 900, width: 1440 } });

test("every table-of-contents link jumps to a heading on the page", async ({
  page,
}) => {
  await page.goto(DEV_SERVER_URL);
  const toc = page.getByRole("navigation", { name: "Table of contents" });
  const links = toc.locator('a[href^="#"]');
  await expect(links).toHaveCount(9);

  const hrefs = await links.evaluateAll((anchors) =>
    anchors.map((anchor) =>
      decodeURIComponent(anchor.getAttribute("href") ?? "")
    )
  );
  for (const href of hrefs) {
    const id = href.slice(1);
    const heading = page.locator(`[id="${id.replaceAll('"', '\\"')}"]`);
    await expect(heading, `no heading with id "${id}"`).toHaveCount(1);
  }

  // Following a link scrolls its heading into view.
  await toc.getByRole("link", { name: "日本語の見出し" }).click();
  await expect(page.locator('[id="日本語の見出し"]')).toBeInViewport();
});
