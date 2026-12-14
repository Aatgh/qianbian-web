const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official page stays focused on Android and iOS downloads", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText("让日常办事");
  await expect(page.locator(".download-button")).toHaveCount(2);
  await expect(page.locator('[data-download-platform="android"]')).toContainText(
    "Android",
  );
  await expect(page.locator('[data-download-platform="ios"]')).toContainText(
    "iOS",
  );
  await expect(page.locator(".small-download")).toHaveCount(0);
  await expect(page.locator(".download-stage")).toHaveCount(0);
  await expect(page.locator(".desktop-device")).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("convenience cases replace generic phone screenshots", async ({ page }) => {
  await page.goto(officialUrl);

  await expect(page.locator("#cases-title")).toContainText("生活里的小事");
  await expect(page.locator(".case-card")).toHaveCount(4);
  await expect(page.locator(".case-card")).toContainText([
    "新生儿医保怎么办理",
    "老人能申请哪些社区服务",
    "一周通知整理成时间表",
    "住院报销一次准备清楚",
  ]);
  await expect(page.locator(".phone-card")).toHaveCount(0);
  await expect(page.locator('.site-nav a[href="#cases"]')).toHaveText(
    "便民案例",
  );
});

test("download dock appears only while browsing convenience cases", async ({
  page,
}) => {
  await page.goto(officialUrl);

  const dock = page.locator("#floating-download");
  await expect(dock).not.toHaveClass(/is-visible/);
  await expect(dock).toHaveAttribute("aria-hidden", "true");

  await page.locator("#cases").scrollIntoViewIfNeeded();
  await expect(dock).toHaveClass(/is-visible/);
  await expect(dock).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator("[data-floating-platform]")).toHaveCount(2);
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
