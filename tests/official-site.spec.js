const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official site leads with downloads and renders mobile screenshots", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText("千变");
  await expect(page.locator(".hero-download-grid")).toBeVisible();
  await expect(page.locator("[data-download-platform]")).toHaveCount(2);
  await expect(page.locator('[data-download-platform="android"]')).toHaveAttribute(
    "href",
    "connectors.html",
  );
  await expect(page.locator('[data-download-platform="ios"]')).toHaveAttribute(
    "href",
    "connectors.html",
  );
  await expect(page.locator(".dual-phone")).toHaveCount(2);
  await expect(page.locator(".desktop-device")).toHaveCount(0);
  await expect(page.locator(".hero-copy")).not.toContainText("Windows");
  await expect(page.locator(".hero-copy")).not.toContainText("Android");
  await expect(page.locator("#mobile-showcase")).toBeVisible();
  await expect(page.locator(".mobile-screenshot")).toHaveCount(3);
  expect(
    await page
      .locator(".mobile-screenshot img")
      .evaluateAll((images) => images.every((image) => image.naturalWidth > 0)),
  ).toBeTruthy();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("scenario tabs update content and expose the correct tab state", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await page.locator('[data-scenario="create"]').click();
  await expect(page.locator("#scenario-title")).toHaveText(
    "从一个方向，长出完整的页面。",
  );
  await expect(page.locator('[data-scenario="create"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator("#scenario-stage .create-browser")).toBeVisible();

  await page.locator('[data-scenario="research"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-scenario="create"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("mobile navigation opens, closes and keeps the page within viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(officialUrl);

  const mobileDownloads = page.locator(".hero-download-button");
  await expect(mobileDownloads).toHaveCount(2);
  await expect(mobileDownloads.nth(0)).toBeVisible();
  await expect(mobileDownloads.nth(1)).toBeVisible();
  expect(
    await page.evaluate(() => {
      const buttons = Array.from(
        document.querySelectorAll(".hero-download-button"),
      );
      return buttons.every(
        (button) => button.getBoundingClientRect().bottom <= window.innerHeight,
      );
    }),
  ).toBeTruthy();

  const menuToggle = page.locator("#menu-toggle");
  await menuToggle.click();
  await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#site-nav")).toHaveClass(/is-open/);

  await page.locator('#site-nav a[href="#capabilities"]').click();
  await expect(menuToggle).toHaveAttribute("aria-expanded", "false");

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
