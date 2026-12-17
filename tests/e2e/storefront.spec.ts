import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-xs", width: 320, height: 640 },
  { name: "mobile-sm", width: 360, height: 740 },
  { name: "mobile-std", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "wide", width: 1600, height: 960 },
];

test("full shopping journey: browse, filter, variant, cart, and demo checkout", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();

  await page.getByRole("button", { name: "Pantry & Spices" }).click();
  await expect(
    page.locator("#categories").getByText("Single-Origin Kashmiri Chili"),
  ).toBeVisible();

  await page
    .locator("#categories")
    .getByRole("link", { name: "Single-Origin Kashmiri Chili", exact: true })
    .click();

  await expect(page).toHaveURL(/\/products\/kashmiri-chili-masala/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Single-Origin Kashmiri Chili",
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: "1 kg", exact: true }).click();
  await expect(page.getByText("₹1,799")).toBeVisible();

  await page.getByRole("button", { name: "Add to Bag" }).click();
  await expect(page.getByRole("dialog", { name: "Shopping Bag" })).toBeVisible();

  await page.getByRole("link", { name: "Proceed to Checkout" }).click();
  await expect(page).toHaveURL(/\/checkout/);

  await page.getByRole("button", { name: "Complete Demo Checkout" }).click();
  await expect(
    page.getByText("Please enter a valid email address."),
  ).toBeVisible();

  await page.getByLabel("Email").fill("alex@example.com");
  await page.getByLabel("Full Name").fill("Alex Patel");
  await page.getByLabel("Phone").fill("9876543210");
  await page.getByLabel("Street Address").fill("42 MG Road");
  await page.getByLabel("City").fill("Ahmedabad");
  await page.getByLabel("Postal Code").fill("380009");

  await page.getByRole("button", { name: "Complete Demo Checkout" }).click();
  await expect(page.getByText("Demo checkout complete")).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("zero horizontal overflow across 320px to 1600px viewports", async ({
  page,
}) => {
  const routes = ["/", "/products/linen-overshirt", "/checkout"];

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const route of routes) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(
        hasOverflow,
        `Horizontal overflow detected on ${route} at ${vp.width}px`,
      ).toBe(false);
    }
  }
});

test("renders poster fallback instead of video under prefers-reduced-motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const editorialSection = page.locator("#editorial");
  await expect(editorialSection.locator("video")).toHaveCount(0);
  await expect(editorialSection.locator("img")).toBeVisible();
});

test("orbital lookbook interactions and product gallery/accordion transitions", async ({
  page,
}, testInfo) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  await page.goto("/");

  const lookbook = page.locator("#lookbook");
  await lookbook.scrollIntoViewIfNeeded();

  if (testInfo.project.name === "desktop-chrome") {
    await lookbook.getByRole("button", { name: /Look 01/i }).click();
    await expect(lookbook.getByRole("button", { name: "Open" })).toBeVisible();

    await lookbook.getByRole("button", { name: "Open" }).click();
    await expect(lookbook.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(
      lookbook.getByRole("link", { name: /View Full Details/i }),
    ).toBeVisible();

    await lookbook.getByRole("button", { name: "Close" }).click();
    await expect(lookbook.getByRole("button", { name: "Open" })).toBeVisible();
  } else {
    await lookbook.getByRole("button", { name: /Look 02/i }).click();
    await lookbook.getByRole("button", { name: "Open" }).click();
    await expect(lookbook.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(
      lookbook.getByRole("link", { name: /View Full Details/i }),
    ).toBeVisible();
    await lookbook.getByRole("button", { name: "Close" }).click();
  }

  // Verify PDP gallery turn, unavailable variant protection, and accordions
  await page.goto("/products/linen-overshirt");
  await page.getByRole("button", { name: "Turn", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Front", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Colour: Warm Sand" }).click();
  await expect(page.getByRole("button", { name: "XL" })).toBeDisabled();

  await page.getByRole("button", { name: "Batch Provenance & Dispatch" }).click();
  await expect(
    page.getByText(/Small-batch curated release/i),
  ).toBeVisible();

  // Verify 0-option product renders cleanly
  await page.goto("/products/ceramic-pourover-kettle");
  await expect(
    page.getByRole("heading", { level: 1, name: "Stoneware Pour-Over Kettle" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to Bag" })).toBeEnabled();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

