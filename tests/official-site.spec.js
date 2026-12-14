const path = require("node:path");
const { test, expect } = require("@playwright/test");

const officialUrl = `file:///${path
  .resolve(__dirname, "..", "official.html")
  .replaceAll("\\", "/")}`;

test("official site renders a complete desktop hero and switches tasks", async ({
  page,
}) => {
  await page.goto(officialUrl);

  await expect(page.locator("#hero-title")).toContainText("千变");
  await expect(page.locator("#hero-product-window")).toBeVisible();
  await expect(page.getByRole("link", { name: "开始一次改变" })).toBeVisible();

  await page.locator('[data-hero-prompt="build"]').click();
  await expect(page.locator("#hero-task-title")).toHaveText("发布会官网设计");
  await expect(page.locator("#hero-agent-state")).toHaveText(
    "正在生成页面结构并同步样式",
  );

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
