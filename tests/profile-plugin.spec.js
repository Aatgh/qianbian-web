const path = require("node:path");
const { test, expect } = require("@playwright/test");

const pluginUrl = `file:///${path
  .resolve(__dirname, "..", "plugin.html")
  .replaceAll("\\", "/")}`;

test("desktop opens only the mobile canvas and cards open integrated profile detail", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  const phone = await page.locator(".phone-shell").boundingBox();
  expect(phone.width).toBe(390);
  expect(phone.height).toBe(844);
  expect(Math.abs(phone.x + phone.width / 2 - 720)).toBeLessThan(2);
  await expect(page.locator(".app-rail")).toHaveCount(0);
  await expect(page.locator(".context-panel")).toHaveCount(0);
  await expect(page.locator(".profile-side")).toHaveCount(0);

  await expect(page.locator("#chat-view")).toBeVisible();
  await expect(page.locator("[data-profile-card]")).toHaveCount(1);
  const initialCardMessages = page.locator(".wechat-card-message");
  await expect(initialCardMessages).toHaveCount(1);
  await expect(page.locator(".assistant-logo")).toHaveCount(3);
  await expect(page.locator(".assistant-logo img").first()).toHaveAttribute(
    "src",
    /qianbian-tile\.png$/,
  );
  const initialRecommendation = page
    .locator(".assistant-message")
    .filter({ has: page.locator(".signal-chip") })
    .last();
  await expect(initialRecommendation.locator(".assistant-logo")).toHaveCount(1);
  await expect(
    initialRecommendation.locator(".wechat-card-message"),
  ).toHaveCount(0);
  await expect(initialRecommendation.locator("[data-profile-card]")).toHaveCount(
    0,
  );
  const initialCardMessage = page
    .locator(".assistant-message")
    .filter({ has: page.locator(".wechat-card-message") })
    .last();
  await expect(initialCardMessage.locator(".assistant-logo")).toHaveCount(1);
  await expect(initialCardMessage.locator("[data-profile-card]")).toHaveCount(1);
  expect(
    await initialRecommendation.evaluate(
      (message) =>
        message.nextElementSibling?.querySelector("[data-profile-card]")?.dataset
          .profileCard,
    ),
  ).toBe("lin");
  expect(
    await initialCardMessages.evaluateAll((messages) =>
      messages.map((message) => message.querySelectorAll("[data-profile-card]").length),
    ),
  ).toEqual([1]);
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(0);
  await expect(page.locator('[data-profile-card="chen"]')).toHaveCount(0);
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "林知夏",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "28 岁 · 女",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "独立书店 · 手冲",
  );
  await expect(page.locator("[data-profile-card]").first()).not.toContainText(
    "同频",
  );
  await expect(page.locator("[data-profile-card]").first()).not.toContainText(
    "%",
  );
  const metaFits = await page.locator(".card-meta > span").evaluateAll((elements) =>
    elements.map((element) => element.scrollWidth <= element.clientWidth),
  );
  expect(metaFits).toEqual([true, true]);
  const cardBox = await page.locator("[data-profile-card]").first().boundingBox();
  expect(cardBox.width).toBeGreaterThanOrEqual(188);
  expect(cardBox.width).toBeLessThanOrEqual(210);
  await expect(page.locator(".card-avatar")).toHaveCSS("border-radius", "50%");
  await expect(page.locator(".card-avatar img")).toHaveAttribute(
    "src",
    /avatar-blank\.svg$/,
  );
  await expect(page.locator(".assistant-meta").first()).not.toContainText(
    "同频",
  );
  await expect(page.locator(".assistant-meta time").first()).toHaveCSS(
    "margin-left",
    "0px",
  );
  const metaLayout = await page.locator(".assistant-meta").first().evaluate((meta) => {
    const name = meta.querySelector("strong").getBoundingClientRect();
    const time = meta.querySelector("time").getBoundingClientRect();
    return {
      gap: time.left - name.right,
      timeRightFromStart: time.right - meta.getBoundingClientRect().left,
      metaWidth: meta.getBoundingClientRect().width,
    };
  });
  expect(metaLayout.gap).toBeGreaterThanOrEqual(3);
  expect(metaLayout.gap).toBeLessThan(12);
  expect(metaLayout.timeRightFromStart).toBeLessThan(metaLayout.metaWidth * 0.45);
  await expect(page.locator(".plugin-mark")).toHaveCount(0);
  await expect(page.locator("[data-profile-card]").first()).not.toContainText(
    "为什么推荐给你",
  );
  await expect(page.locator(".card-tags")).toHaveCount(0);
  await expect(page.locator(".card-reason")).toHaveCount(0);
  await expect(page.locator(".card-footer")).toHaveCount(0);
  await expect(page.locator("[data-card-save]")).toHaveCount(0);
  await expect(page.locator(".card-match")).toHaveCount(0);
  await expect(page.locator(".card-chevron")).toHaveCount(0);
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-top-left-radius",
    "16px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-top-right-radius",
    "16px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-bottom-left-radius",
    "16px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-bottom-right-radius",
    "16px",
  );
  await expect(page.locator(".recommendation-block")).toHaveCount(0);
  await expect(page.locator(".single-recommendation")).toHaveCount(0);
  await expect(
    page.locator("[data-next-recommendation]:visible"),
  ).toHaveCount(1);

  await page.locator('[data-profile-card="lin"]').click();

  await expect(page).toHaveURL(/#profile\/lin$/);
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator("#chat-view")).not.toBeVisible();
  await expect(page.locator("#profile-share")).toHaveCount(0);
  await expect(page.locator(".profile-nav-title")).toContainText("林知夏");
  await expect(page.locator(".profile-photo-card")).toHaveCount(3);
  await expect(page.locator(".profile-photo-card figcaption")).toHaveCount(0);
  await expect(page.locator(".profile-gallery-dots i")).toHaveCount(3);
  await expect(page.locator(".detail-card")).toHaveCount(4);
  await expect(page.locator(".identity-card")).toContainText("林知夏");
  await expect(page.locator(".identity-card")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator(".identity-card")).toHaveCSS(
    "background-image",
    "none",
  );
  await expect(page.locator(".profile-gender")).toHaveText("女");
  await expect(page.locator(".identity-card")).toContainText("28 岁");
  await expect(page.locator(".identity-card")).toContainText("杭州 · 西湖区");
  await expect(page.locator(".intro-card")).toContainText("关于我");
  await expect(page.locator(".intro-card")).toContainText(
    "把周末过成一间慢慢营业的小书店",
  );
  await expect(page.locator(".intro-card")).toContainText("身高");
  await expect(page.locator(".intro-card")).toContainText("165 cm");
  await expect(page.locator(".intro-card")).toContainText("体重");
  await expect(page.locator(".intro-card")).toContainText("48 kg");
  await expect(page.locator(".intro-card")).toContainText("做什么");
  await expect(page.locator(".intro-card")).toContainText(
    "独立出版编辑 · 纸间工作室",
  );
  await expect(page.locator(".intro-card")).toContainText("交友期待");
  await expect(page.locator(".intro-card")).not.toContainText("学历");
  await expect(page.locator(".intro-card")).not.toContainText("家乡");
  await expect(page.locator(".tags-card")).toContainText("个人标签");
  await expect(page.locator(".tags-card")).toContainText("慢热");
  await expect(page.locator(".tags-card")).toContainText("安静社交");
  await expect(page.locator(".plans-card")).toContainText("见面灵感");
  await expect(page.locator(".plans-card")).toContainText("逛独立书店");
  await expect(page.locator(".profile-bio")).toHaveCSS("font-size", "13.5px");
  await expect(page.locator(".profile-stat strong").first()).toHaveCSS(
    "font-size",
    "13px",
  );
  await expect(page.locator(".profile-tag-list span").first()).toHaveCSS(
    "font-size",
    "12px",
  );
  await expect(page.locator(".plan-item strong").first()).toHaveCSS(
    "font-size",
    "12.5px",
  );
  await expect(page.locator(".profile-intro")).not.toContainText("@zhixia");
  await expect(page.locator(".hero-bio")).toHaveCount(0);
  await expect(page.locator(".profile-meta-line")).toHaveCount(0);
  await expect(page.locator(".profile-handle-line")).toHaveCount(0);
  await expect(page.locator(".profile-intro")).toHaveCSS(
    "text-align",
    "left",
  );
  await expect(page.locator(".photo-match")).toHaveCount(0);
  await expect(page.locator(".photo-kicker")).toHaveCount(0);
  const photoCard = await page
    .locator(".profile-photo-card")
    .first()
    .boundingBox();
  expect(photoCard.width / photoCard.height).toBeCloseTo(0.75, 2);
  const galleryBox = await page.locator(".profile-gallery").boundingBox();
  const secondPhoto = await page
    .locator(".profile-photo-card")
    .nth(1)
    .boundingBox();
  expect(secondPhoto.x).toBeGreaterThanOrEqual(
    galleryBox.x + galleryBox.width - 1,
  );
  await page.locator(".profile-gallery").evaluate((gallery) => {
    const slide = gallery.querySelector(".profile-photo-slide");
    gallery.scrollLeft = slide.getBoundingClientRect().width;
  });
  await expect(page.locator(".profile-gallery-dots i").nth(1)).toHaveClass(
    /is-active/,
  );
  const photoBox = await page.locator(".profile-gallery-wrap").boundingBox();
  const introBox = await page.locator(".profile-intro").boundingBox();
  expect(photoBox.height).toBeGreaterThanOrEqual(500);
  expect(introBox.y).toBeLessThan(photoBox.y + photoBox.height);
  expect(introBox.y).toBeGreaterThan(photoBox.y + photoBox.height - 40);
  await expect(page.locator(".profile-intro")).toHaveCSS(
    "border-top-left-radius",
    "24px",
  );
  await expect(page.locator(".hero-identity h1")).toContainText("林知夏");
  await expect(page.locator(".hero-metrics")).toHaveCount(0);
  await expect(page.locator(".hero-actions")).toHaveCount(0);
  await expect(page.locator(".side-cta")).toHaveCount(0);
  await expect(page.locator(".completion-head")).toHaveCount(0);
  await expect(page.locator(".interest-cta")).toContainText(
    "感兴趣，让千变去联系",
  );
  await expect(page.locator(".interest-cta")).toContainText(
    "交换联系方式或约地方见面",
  );
  await expect(page.locator(".interest-cta")).toHaveCSS(
    "border-radius",
    "999px",
  );
  await expect(page.locator(".interest-cta")).toHaveCSS(
    "background-image",
    /linear-gradient/,
  );
  await expect(page.locator("#floating-interest")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(page.locator("[data-profile-section]")).toHaveCount(0);
  await expect(page.locator(".profile-toc")).toHaveCount(0);
  await expect(page.locator(".profile-main")).toHaveCount(0);
  await expect(page.locator(".profile-extra")).toHaveCount(0);
  await expect(page.locator("#profile-experience")).toHaveCount(0);
  await expect(page.locator("#profile-moments")).toHaveCount(0);
  await expect(page.locator(".timeline")).toHaveCount(0);

  await page.locator("#profile-scroll").evaluate((element) => {
    element.scrollTo(0, 900);
  });
  await expect(page.locator("#floating-interest")).toHaveClass(/is-visible/);
  await page.waitForTimeout(260);
  await expect(page.locator("#floating-interest")).toHaveAttribute(
    "aria-hidden",
    "false",
  );
  const phoneViewport = await page.locator(".phone-shell").boundingBox();
  const floatingBox = await page.locator("#floating-interest").boundingBox();
  expect(floatingBox.y + floatingBox.height).toBeLessThanOrEqual(
    phoneViewport.y + phoneViewport.height,
  );
  expect(floatingBox.y + floatingBox.height).toBeGreaterThan(
    phoneViewport.y + phoneViewport.height - 50,
  );
  await page.locator("#floating-interest").click();
  await expect(page.locator("#sheet-backdrop")).toBeVisible();
  await expect(page.locator("#bottom-sheet")).toContainText("让千变去问 林知夏");
  await page.keyboard.press("Escape");
  await expect(page.locator("#sheet-backdrop")).toBeHidden();

  await page.locator("#profile-scroll").evaluate((element) => {
    element.scrollTop = 0;
    element.dispatchEvent(new Event("scroll"));
  });
  await expect(page.locator("#floating-interest")).not.toHaveClass(/is-visible/);
  await expect(page.locator("#floating-interest")).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();

  await page.locator("#back-to-chat").click();
  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-view")).toBeVisible();
});

test("conversation prompts update recommendations and interest flow asks the agent to contact", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await page.locator("[data-prompt]").nth(2).click();
  const cardMessages = page.locator(".wechat-card-message");
  await expect(cardMessages).toHaveCount(2);
  expect(
    await cardMessages.evaluateAll((messages) =>
      messages.map((message) => message.querySelectorAll("[data-profile-card]").length),
    ),
  ).toEqual([1, 1]);

  const latestSignalMessage = page
    .locator(".assistant-message")
    .filter({ has: page.locator(".signal-chip") })
    .last();
  await expect(latestSignalMessage.locator(".signal-chip")).toHaveCount(3);
  await expect(latestSignalMessage).toContainText("旧物与黑胶");

  const chenMessage = cardMessages.last();
  await expect(chenMessage.locator('[data-profile-card="chen"]')).toHaveCount(1);
  await expect(chenMessage).toContainText("陈澄");
  await chenMessage.locator('[data-profile-card="chen"]').click();
  await expect(page.locator(".hero-identity h1")).toContainText("陈澄");
  await expect(page.locator(".tags-card")).toContainText("黑胶唱片");
  await expect(page.locator(".interest-cta")).toContainText(
    "感兴趣，让千变去联系",
  );

  await page.locator(".interest-cta").click();
  await expect(page.locator("#sheet-backdrop")).toBeVisible();
  await expect(page.locator("#bottom-sheet")).toContainText("让千变去问 陈澄");
  await expect(page.locator("#bottom-sheet")).toContainText("交换联系方式");
  await expect(page.locator("#bottom-sheet")).toContainText("约地方见面");
  await expect(
    page.locator('[data-interest-choice="contact"]'),
  ).toHaveAttribute("aria-pressed", "true");

  await page.locator('[data-interest-choice="meetup"]').click();
  await expect(
    page.locator('[data-interest-choice="meetup"]'),
  ).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-interest-confirm]").click();
  await expect(page.locator("#bottom-sheet")).toContainText(
    "已向陈澄发出兴趣意向",
  );
  await expect(page.locator("#bottom-sheet")).toContainText(
    "周末在独立书店见面",
  );
  await page.locator('[data-sheet-action="chat"]').click();

  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-view")).toBeVisible();
  await expect(page.locator("#chat-input")).toHaveValue("");
});

test("rejecting one card pushes only the next single card", async ({ page }) => {
  await page.goto(pluginUrl);

  await expect(page.locator(".wechat-card-message")).toHaveCount(1);
  await expect(page.locator(".wechat-card-message")).toContainText("林知夏");
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(0);

  await page.locator("[data-next-recommendation]:visible").click();
  await expect(page.locator(".wechat-card-message")).toHaveCount(2);
  await expect(page.locator(".wechat-card-message").last()).toContainText(
    "周予安",
  );
  await expect(
    page.locator(".wechat-card-message").last().locator("[data-profile-card]"),
  ).toHaveCount(1);
  await expect(page.locator(".user-bubble").last()).toContainText(
    "不太合适，换一个",
  );
  await expect(
    page.locator("[data-next-recommendation]:visible"),
  ).toHaveCount(1);

  await page.locator("[data-next-recommendation]:visible").click();
  await expect(page.locator(".wechat-card-message")).toHaveCount(3);
  await expect(page.locator(".wechat-card-message").last()).toContainText(
    "陈澄",
  );
  await expect(
    page.locator(".wechat-card-message").last().locator("[data-profile-card]"),
  ).toHaveCount(1);
  await expect(page.locator('[data-profile-card="lin"]')).toHaveCount(1);
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(1);
  await expect(page.locator('[data-profile-card="chen"]')).toHaveCount(1);
  expect(
    await page
      .locator(".assistant-message")
      .evaluateAll((messages) =>
        messages.every((message) => Boolean(message.querySelector(".assistant-logo img"))),
      ),
  ).toBe(true);
});

test("mobile menu, saved sheet and matching signal sheet work inside the phone canvas", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await page.locator('[data-profile-card="lin"]').click();
  await page.locator("#profile-save-top").click();
  await expect(page.locator("#profile-save-top")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator("#back-to-chat").click();

  await page.locator("#open-menu").click();
  await expect(page.locator("#sheet-backdrop")).toBeVisible();
  await expect(page.locator("#bottom-sheet")).toContainText("同频");
  await expect(page.locator("#bottom-sheet")).toContainText("我收藏的人");
  await expect(page.locator("[data-saved-count]")).toHaveText("1");

  await page.locator('[data-sheet-action="saved"]').click();
  await expect(page.locator("#bottom-sheet")).toContainText("林知夏");
  await expect(page.locator("[data-open-saved]")).toContainText("87%");

  await page.locator('[data-open-saved="lin"]').click();
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator(".hero-identity h1")).toContainText("林知夏");

  await page.locator("#back-to-chat").click();
  await page.locator("#open-signals").click();
  await expect(page.locator("#bottom-sheet")).toContainText("匹配依据");
  await expect(page.locator("#bottom-sheet")).toContainText("浅烘手冲");
  await expect(page.locator("#bottom-sheet")).toContainText("不会参与匹配");

  await page.keyboard.press("Escape");
  await expect(page.locator("#sheet-backdrop")).toBeHidden();

  await page.locator("#open-menu").click();
  await page.locator('[data-sheet-action="info"]').click();
  await expect(page.locator("#bottom-sheet")).toContainText("同频如何工作");
  await expect(page.locator("#bottom-sheet")).toContainText("点开即可查看综合资料");
});

test("mobile entry fills the viewport without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pluginUrl);

  const metrics = await page.evaluate(() => ({
    pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    phone: document.querySelector(".phone-shell").getBoundingClientRect().toJSON(),
    cards: document.querySelectorAll("[data-profile-card]").length,
  }));

  expect(metrics.pageOverflow).toBe(0);
  expect(metrics.phone.x).toBe(0);
  expect(metrics.phone.y).toBe(0);
  expect(metrics.phone.width).toBe(390);
  expect(metrics.phone.height).toBe(844);
  expect(metrics.cards).toBe(1);

  await page.locator('[data-profile-card="lin"]').click();

  const profileMetrics = await page.evaluate(() => ({
    pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    profileOverflow:
      document.querySelector("#profile-scroll").scrollWidth -
      document.querySelector("#profile-scroll").clientWidth,
    interestOverflow:
      document.querySelector(".interest-cta").scrollWidth -
      document.querySelector(".interest-cta").clientWidth,
  }));

  expect(profileMetrics.pageOverflow).toBe(0);
  expect(profileMetrics.profileOverflow).toBe(0);
  expect(profileMetrics.interestOverflow).toBe(0);
  await expect(page.locator(".hero-identity h1")).toContainText("林知夏");
});
