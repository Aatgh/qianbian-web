const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official page stays focused on Android and iOS downloads", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toHaveText("下载千变");
  await expect(page.locator(".download-button")).toHaveCount(2);
  await expect(page.locator('[data-download-platform="android"]')).toContainText(
    "Android",
  );
  await expect(page.locator('[data-download-platform="ios"]')).toContainText(
    "iOS",
  );
  await expect(page.locator(".download-stage")).toHaveCount(0);
  await expect(page.locator(".desktop-device")).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("mobile interface images load and remain visible", async ({ page }) => {
  await page.goto(officialUrl);

  const images = page.locator(".phone-card img");
  await expect(images).toHaveCount(2);
  expect(
    await images.evaluateAll((items) =>
      items.every((image) => image.naturalWidth > 0),
    ),
  ).toBeTruthy();
});

test("mobile first view includes both download buttons without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(officialUrl);

  const buttons = page.locator(".download-button");
  await expect(buttons).toHaveCount(2);
  await expect(buttons.nth(0)).toBeVisible();
  await expect(buttons.nth(1)).toBeVisible();

  expect(
    await page.evaluate(() => {
      const downloadButtons = Array.from(
        document.querySelectorAll(".download-button"),
      );
      return downloadButtons.every(
        (button) => button.getBoundingClientRect().bottom <= window.innerHeight,
      );
    }),
  ).toBeTruthy();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
