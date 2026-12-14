const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official page uses one adaptive download button", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText(
    "让你的Agent与他的Agent",
  );
  await expect(page.locator("#hero-title")).toContainText("聊成同一件事");
  await expect(page.locator(".download-button")).toHaveCount(1);
  await expect(page.locator("[data-adaptive-download]")).toHaveCount(1);
  await expect(page.locator(".download-button")).toContainText("下载");
  await expect(page.locator(".download-button .download-icon")).toHaveCount(1);
  await expect(page.locator(".download-arrow")).toHaveCount(0);
  await expect(page.locator(".download-copy").first()).toHaveCSS(
    "text-align",
    "center",
  );
  await expect(page.locator(".download-button").first()).toHaveCSS(
    "background-color",
    "rgb(21, 25, 23)",
  );
  await expect(page.locator(".hero-copy")).toHaveCount(0);
  await expect(page.locator(".hero-mode")).toHaveCount(0);
  await expect(page.locator(".hero-bridge")).toHaveCount(0);
  await expect(page.locator(".hero-persona")).toBeVisible();
  await expect(page.locator(".hero-persona > span")).toHaveCSS(
    "animation-name",
    "persona-orbit",
  );
  await expect(page.locator(".hero-logo")).toHaveCSS("border-radius", "50%");
  await expect(page.locator(".hero")).toHaveCSS(
    "background-image",
    /rgb\(166, 36, 102\)/,
  );
  await expect(page.locator(".site-header")).toHaveCSS("position", "fixed");
  await expect(page.locator(".site-header")).toHaveCSS(
    "background-color",
    "rgba(128, 128, 128, 0.12)",
  );
  await expect(page.locator(".login-link")).toHaveCSS("border-radius", "999px");
  await expect(page.locator(".login-link")).toHaveCSS(
    "background-color",
    "rgb(21, 25, 23)",
  );
  await expect(page.locator(".small-download")).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("case lab explains shopping, social and local agent collaboration", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#cases-title")).toContainText("我的生活小事");
  await expect(page.locator(".cases-head > p")).toContainText("由我确认");
  await expect(page.locator("[data-case-tab]")).toHaveCount(3);
  await expect(page.locator("#case-title")).toContainText("今天要用");
  await expect(page.locator(".chain-node")).toHaveCount(3);
  await expect(page.locator(".chain-node").first()).toHaveText("我的千变");
  await expect(page.locator(".chain-node").nth(1)).toHaveText("习惯换算");
  await expect(page.locator(".chat-message")).toHaveCount(4);
  await expect(page.locator(".chat-translation")).toHaveCount(1);
  await expect(page.locator(".habit-shift")).toContainText("我的习惯");
  await expect(page.locator(".habit-shift")).toContainText("商家习惯");
  await expect(page.locator("#case-result")).toContainText("付款前等你确认");
  await expect(page.locator(".chat-message p").first()).toHaveCSS(
    "font-size",
    "14px",
  );
  await expect(page.locator(".chat-message").first()).toHaveCSS(
    "animation-name",
    "message-in",
  );

  await page.locator('[data-case-tab="social"]').click();
  await expect(page.locator("#case-title")).toContainText("隐私边界");
  await expect(page.locator("#case-chain")).toContainText("我的千变");
  await expect(page.locator("#case-chain")).toContainText("隐私换算");
  await expect(page.locator("#case-chain")).toContainText("朋友 Agent");
  await expect(page.locator(".chat-translation")).toContainText("不交换具体日历");
  await expect(page.locator('[data-case-tab="social"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );

  await page.locator('[data-case-tab="social"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#case-title")).toContainText("少走路");
  await expect(page.locator("#case-chain")).toContainText("同城 Agent");
  await expect(page.locator(".habit-shift")).toContainText("南门落客");
  await expect(page.locator(".phone-card")).toHaveCount(0);
  await expect(page.locator('.site-nav a[href="#cases"]')).toHaveText(
    "协作案例",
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
  await expect(dock).toContainText("Android");
  await expect(dock).toContainText("iOS");
  await expect(page.locator(".floating-platform").first()).toHaveCSS(
    "background-color",
    "rgb(21, 25, 23)",
  );
  expect(
    (await page.locator(".floating-platform").first().boundingBox()).height,
  ).toBeGreaterThanOrEqual(44);
  await expect(page.locator(".site-header")).toHaveClass(/is-over-light/);

  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await expect(dock).not.toHaveClass(/is-visible/);
  await expect(dock).toHaveAttribute("aria-hidden", "true");
});

test("download target adapts to Android and iOS", async ({ browser }) => {
  const cases = [
    {
      platform: "android",
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
    },
    {
      platform: "ios",
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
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
    await expect(download).toContainText("下载");
    await context.close();
  }
});

test("mobile first view includes the download button without overflow", async ({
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

  const loginBox = await page.locator(".login-link").boundingBox();
  expect(loginBox.height).toBeGreaterThanOrEqual(44);

  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  expect(
    await page
      .locator(".footer-links a")
      .evaluateAll((items) =>
        items.every((item) => item.getBoundingClientRect().height >= 44),
      ),
  ).toBeTruthy();
});

test("tablet hero keeps the slogan on two clean lines", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(officialUrl);

  const metrics = await page.locator("#hero-title").evaluate((element) => ({
    height: element.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(element).lineHeight),
  }));

  expect(metrics.height).toBeLessThan(metrics.lineHeight * 2.5);
});
