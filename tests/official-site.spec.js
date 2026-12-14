const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official page uses one adaptive download button", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText("都在千变");
  await expect(page.locator("#hero-title")).toContainText("购物");
  await expect(page.locator("#hero-title")).toContainText("社交");
  await expect(page.locator("#hero-title")).toContainText("同城生活");
  await expect(page.locator(".download-button")).toHaveCount(1);
  await expect(page.locator("[data-adaptive-download]")).toHaveCount(2);
  await expect(page.locator(".download-button")).toContainText("下载");
  await expect(page.locator(".download-button")).toHaveCSS(
    "background-color",
    "rgb(21, 25, 23)",
  );
  await expect(page.locator(".hero-copy")).toHaveCount(0);
  await expect(page.locator(".hero-mode")).toHaveText("Agent 与 Agent 协作");
  await expect(page.locator(".hero-logo")).toHaveCSS("border-radius", "50%");
  await expect(page.locator(".hero")).toHaveCSS(
    "background-image",
    /linear-gradient/,
  );
  await expect(page.locator(".site-header")).toHaveCSS("position", "fixed");
  await expect(page.locator(".site-header")).toHaveCSS(
    "background-color",
    "rgba(24, 14, 20, 0.72)",
  );
  await expect(page.locator(".login-link")).toHaveCSS("border-radius", "999px");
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

  await expect(page.locator("#cases-title")).toContainText("三个生活场景");
  await expect(page.locator("[data-case-tab]")).toHaveCount(3);
  await expect(page.locator("#case-title")).toContainText("空气炸锅");
  await expect(page.locator(".chain-node")).toHaveCount(3);
  await expect(page.locator(".process-step")).toHaveCount(4);
  await expect(page.locator(".process-step").first()).toHaveCSS(
    "animation-name",
    "step-in",
  );

  await page.locator('[data-case-tab="social"]').click();
  await expect(page.locator("#case-title")).toContainText("周末聚会");
  await expect(page.locator("#case-chain")).toContainText("社交 Agent");
  await expect(page.locator("#case-chain")).toContainText("场地 Agent");
  await expect(page.locator('[data-case-tab="social"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );

  await page.locator('[data-case-tab="social"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#case-title")).toContainText("照顾父母");
  await expect(page.locator("#case-chain")).toContainText("同城 Agent");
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
  await expect(dock).toHaveAttribute("data-adaptive-download", "");
  await expect(dock).toContainText("下载");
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
