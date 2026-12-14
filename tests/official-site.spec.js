const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official page uses one adaptive download button", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText("生活小事");
  await expect(page.locator(".download-button")).toHaveCount(1);
  await expect(page.locator("[data-adaptive-download]")).toHaveCount(2);
  await expect(page.locator(".download-button")).toContainText("下载千变");
  await expect(page.locator(".hero-copy")).toHaveCount(0);
  await expect(page.locator(".site-header")).toHaveCSS("position", "fixed");
  await expect(page.locator(".login-link")).toHaveCSS("border-radius", "999px");
  await expect(page.locator(".small-download")).toHaveCount(0);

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
  await expect(dock).toHaveAttribute("data-adaptive-download", "");
  await expect(dock).toContainText("下载千变");
});

test("download target adapts to Android and iOS", async ({ browser }) => {
  const cases = [
    {
      platform: "android",
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
      label: "下载 Android 版",
    },
    {
      platform: "ios",
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      label: "下载 iOS 版",
    },
  ];

  for (const item of cases) {
    const context = await browser.newContext({
      userAgent: item.userAgent,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto(officialUrl);

    const download = page.locator(".download-button");
    await expect(download).toHaveAttribute("data-platform", item.platform);
    await expect(download).toHaveAttribute(
      "href",
      `connectors.html?platform=${item.platform}#release-list`,
    );
    await expect(download).toContainText(item.label);
    await context.close();
  }
});

test("mobile first view includes the adaptive download button without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(officialUrl);

  const button = page.locator(".download-button");
  await expect(button).toHaveCount(1);
  await expect(button).toBeVisible();

  expect(
    await button.evaluate(
      (element) => element.getBoundingClientRect().bottom <= window.innerHeight,
    ),
  ).toBeTruthy();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
