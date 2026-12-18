import { expect, test } from "@playwright/test";

test("landing page renders primary CTA", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Docs agents can navigate",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Connect GitHub to publish" }).first()
  ).toHaveAttribute("href", "/oauth/consent");
  await expect(
    page.getByRole("link", { name: "Read the docs" }).first()
  ).toHaveAttribute("href", "/docs");
  await expect(
    page.getByRole("heading", { name: "The merge is the deploy" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Your majority reader is an agent" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Mintlify, 2026 State of Knowledge Report" })
  ).toHaveAttribute("href", "https://www.mintlify.com/state-of-knowledge/2026");
});

test("landing MDX demo renders edits as HTML and agent Markdown", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByLabel("MDX docs/quickstart.mdx");
  await expect(input).toBeEditable();
  // landing.js makes the editor live before React hydrates. Hydrating between
  // fill's select-all and its insert drops the selection, so the text lands at
  // the caret instead of replacing the example. Wait for React to own the node.
  await page.waitForFunction(
    (node) =>
      node !== null &&
      Object.keys(node).some((key) => key.startsWith("__reactFiber")),
    await input.elementHandle()
  );
  await input.fill("# Hello\n\n<Tip>\nShip it.\n</Tip>");
  await expect(
    page.locator("[data-mdx-preview] h3", { hasText: "Hello" })
  ).toBeVisible();
  await expect(page.locator("[data-mdx-output]")).toHaveText(
    "> ## Documentation Index\n> [HTML page](https://acme.blode.md/quickstart)\n> [Documentation index](https://acme.blode.md/llms.txt)\n> Use the index to discover all available pages before exploring further.\n\n# Hello\n\n> [!TIP]\n> Ship it."
  );
});
