const path = require("node:path");
const { test, expect } = require("@playwright/test");

const pluginUrl = `file:///${path
  .resolve(__dirname, "..", "plugin.html")
  .replaceAll("\\", "/")}`;

test("chat recommendation cards open an integrated profile detail", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await expect(page.locator("#chat-view")).toBeVisible();
  await expect(page.locator("[data-profile-card]")).toHaveCount(3);
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "林知夏",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "87%",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "独立书店",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "为什么推荐给你",
  );
  await expect(page.locator(".inspect-empty")).toHaveCount(0);

  await page.locator('[data-profile-card="lin"]').click();

  await expect(page).toHaveURL(/#profile\/lin$/);
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator("#chat-view")).not.toBeVisible();
  await expect(page.locator(".hero-identity h1")).toContainText("林知夏");
  await expect(page.locator(".hero-metrics")).toContainText("87%");
  await expect(page.locator(".hero-metrics")).toContainText("25 项");
  await expect(page.locator("[data-profile-section]")).toHaveCount(6);
  await expect(page.locator("#profile-match")).toContainText("你们为什么会同频");
  await expect(page.locator("#profile-habits")).toContainText("习惯图谱");
  await expect(page.locator("#profile-habits")).toContainText("阅读与书店");
  await expect(page.locator("#profile-life")).toContainText("浅烘手冲");
  await expect(page.locator("#profile-experience")).toContainText(
    "独立出版编辑",
  );
  await expect(page.locator("#profile-interests")).toContainText("最近在读");
  await expect(page.locator("#profile-moments")).toContainText("晓风书屋");
  await expect(page.locator(".profile-side")).toContainText("相处边界");
  await expect(page.locator(".profile-side")).toContainText(
    "所有信息由本人授权展示",
  );
  await expect(page.locator(".profile-toc [data-toc-section]")).toHaveCount(6);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();

  await page.locator("#back-to-chat").click();
  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-view")).toBeVisible();
});

test("conversation prompts update recommendations and greeting returns a draft", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await page.locator("[data-prompt]").nth(2).click();
  const latestRecommendation = page
    .locator("[data-recommendation-message]")
    .last();

  await expect(latestRecommendation.locator("[data-profile-card]")).toHaveCount(
    2,
  );
  await expect(latestRecommendation).toContainText("陈澄");
  await expect(latestRecommendation).toContainText("林知夏");
  await expect(latestRecommendation).toContainText("3 个习惯线索");

  await latestRecommendation.locator('[data-profile-card="chen"]').click();
  await expect(page.locator(".hero-identity h1")).toContainText("陈澄");
  await expect(page.locator(".hero-identity")).toContainText("黑胶唱片");

  await page.locator('[data-profile-action="greet"]').first().click();
  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-input")).toHaveValue(
    "你好，看到你也喜欢黑胶唱片，想和你聊聊最近常去的地方。",
  );
  await expect(page.locator("#chat-input")).toBeFocused();
});

test("saving a card updates sidebar state and saved view", async ({ page }) => {
  await page.goto(pluginUrl);

  await expect(page.locator("#saved-count")).toBeHidden();
  await page.locator('[data-card-save="lin"]').click();
  await expect(page.locator("#saved-count")).toBeVisible();
  await expect(page.locator("#saved-count")).toHaveText("1");
  await expect(page.locator('[data-card-save="lin"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.locator('[data-rail-action="saved"]').click();
  const savedRecommendation = page
    .locator("[data-recommendation-message]")
    .last();
  await expect(savedRecommendation.locator("[data-profile-card]")).toHaveCount(1);
  await expect(savedRecommendation).toContainText("你收藏的人");
  await expect(savedRecommendation).toContainText("林知夏");

  await page.locator("#context-demo-button").click();
  await expect(page.locator("#demo-dialog")).toBeVisible();
  await expect(page.locator("#demo-dialog")).toContainText("同频插件如何工作");
  await page.keyboard.press("Escape");
  await expect(page.locator("#demo-dialog")).toBeHidden();
});

test("mobile chat and profile views stay within the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pluginUrl);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await expect(page.locator(".app-rail")).toHaveCSS("position", "relative");
  await expect(page.locator("[data-profile-card]")).toHaveCount(3);

  const mobileChat = await page.evaluate(() => ({
    cardWidth: document
      .querySelector("[data-profile-card]")
      .getBoundingClientRect().width,
    composerBottom: document
      .querySelector(".composer")
      .getBoundingClientRect().bottom,
    railTop: document.querySelector(".app-rail").getBoundingClientRect().top,
  }));

  expect(mobileChat.cardWidth).toBeLessThan(360);
  expect(mobileChat.composerBottom).toBeLessThan(mobileChat.railTop);

  await page.locator('[data-profile-card="lin"]').click();
  await expect(page.locator("#profile-view")).toBeVisible();

  const mobileProfile = await page.evaluate(() => ({
    pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    profileOverflow:
      document.querySelector("#profile-scroll").scrollWidth -
      document.querySelector("#profile-scroll").clientWidth,
    weekOverflow:
      document.querySelector(".week-scroller").scrollWidth -
      document.querySelector(".week-scroller").clientWidth,
  }));

  expect(mobileProfile.pageOverflow).toBe(0);
  expect(mobileProfile.profileOverflow).toBe(0);
  expect(mobileProfile.weekOverflow).toBe(0);
  await expect(page.locator(".hero-identity h1")).toContainText("林知夏");
});
