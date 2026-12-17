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
  await expect(page.locator("[data-profile-card]")).toHaveCount(2);
  const initialCardMessages = page.locator(".wechat-card-message");
  await expect(initialCardMessages).toHaveCount(2);
  await expect(page.locator(".assistant-logo")).toHaveCount(5);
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
  ).toEqual([1, 1]);
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(0);
  await expect(page.locator('[data-profile-card="chen"]')).toHaveCount(0);
  await expect(page.locator('[data-profile-card="lin"]')).toHaveCount(1);
  await expect(page.locator(".user-bubble")).toHaveCount(2);
  await expect(page.locator(".user-bubble").last()).toContainText(
    "有没有适合认识的女生",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "吴师傅",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "42 岁 · 男",
  );
  await expect(page.locator("[data-profile-card]").first()).toContainText(
    "水电 · 维修",
  );
  await expect(page.locator("[data-profile-card]").last()).toContainText(
    "林知夏",
  );
  await expect(page.locator("[data-profile-card]").last()).toContainText(
    "28 岁 · 女",
  );
  await expect(page.locator("[data-profile-card]").last()).toContainText(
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
  expect(metaFits.every(Boolean)).toBe(true);
  const cardBox = await page.locator("[data-profile-card]").first().boundingBox();
  expect(cardBox.width).toBeGreaterThanOrEqual(188);
  expect(cardBox.width).toBeLessThanOrEqual(210);
  await expect(page.locator(".card-avatar").first()).toHaveCSS(
    "border-radius",
    "50%",
  );
  await expect(page.locator(".card-avatar img").first()).toHaveAttribute(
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
    "18px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-top-right-radius",
    "18px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-bottom-left-radius",
    "18px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "border-bottom-right-radius",
    "18px",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "background-image",
    "none",
  );
  await expect(page.locator("[data-profile-card]").first()).toHaveCSS(
    "box-shadow",
    "none",
  );
  await expect(page.locator(".recommendation-block")).toHaveCount(0);
  await expect(page.locator(".single-recommendation")).toHaveCount(0);
  await expect(
    page.locator("[data-next-recommendation]:visible"),
  ).toHaveCount(1);

  await page.locator('[data-profile-card="wu"]').click();

  await expect(page).toHaveURL(/#profile\/wu$/);
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator("#chat-view")).not.toBeVisible();
  await expect(page.locator("#profile-share")).toHaveCount(0);
  await expect(page.locator(".profile-nav-title")).toContainText("吴师傅");
  await expect(page.locator(".profile-photo-card")).toHaveCount(3);
  await expect(page.locator(".profile-photo-card figcaption")).toHaveCount(0);
  await expect(page.locator(".photo-placeholder-portrait")).toHaveCount(3);
  await expect(page.locator(".photo-placeholder-portrait").first()).toHaveAttribute(
    "src",
    /avatar-blank\.svg$/,
  );
  const photoStyles = await page.locator(".profile-photo-card").evaluateAll((cards) =>
    cards.map((card) => ({
      background: getComputedStyle(card).backgroundImage,
      portraitWidth: Math.round(
        card.querySelector(".photo-placeholder-portrait").getBoundingClientRect()
          .width,
      ),
    })),
  );
  expect(new Set(photoStyles.map((item) => item.background)).size).toBe(1);
  expect(new Set(photoStyles.map((item) => item.portraitWidth)).size).toBe(1);
  await expect(page.locator(".profile-gallery-dots i")).toHaveCount(3);
  await expect(page.locator(".detail-card")).toHaveCount(5);
  await expect(page.locator(".identity-card")).toContainText("吴师傅");
  await expect(page.locator(".identity-card")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator(".identity-card")).toHaveCSS(
    "background-image",
    "none",
  );
  await expect(page.locator(".profile-gender")).toHaveText("男");
  await expect(page.locator(".identity-age")).toHaveText("42");
  await expect(page.locator(".identity-card")).toContainText("杭州 · 拱墅区");
  await expect(page.locator(".social-vitals")).toHaveCount(0);
  await expect(page.locator(".capability-card")).toContainText("能做什么");
  await expect(page.locator(".capability-card")).toContainText(
    "8 年住宅水电维修经验",
  );
  await expect(page.locator(".capability-card")).toContainText("水电维修");
  await expect(page.locator(".capability-card")).toContainText("漏水排查");
  await expect(page.locator(".capability-card")).toContainText("从业 8 年");
  await expect(page.locator(".capability-card")).toContainText("杭州主城可上门");
  await expect(page.locator(".capability-card")).not.toContainText(
    "杭州拱墅区",
  );
  await expect(page.locator(".need-match-pill")).toContainText(
    "匹配你的需求 · 水电工",
  );
  await expect(page.locator(".capability-chip.is-matched")).toHaveCount(5);
  await expect(page.locator(".intro-card")).toContainText("关于我");
  await expect(page.locator(".intro-card")).toContainText(
    "做水电维修 8 年",
  );
  await expect(page.locator(".about-chip")).toHaveCount(4);
  await expect(page.locator(".intro-card")).toContainText("176 cm");
  await expect(page.locator(".intro-card")).toContainText("72 kg");
  await expect(page.locator(".intro-card")).toContainText(
    "水电维修师 · 个人上门服务",
  );
  await expect(page.locator(".intro-card")).toContainText(
    "先了解需求，合适再约上门",
  );
  await expect(page.locator(".intro-card")).not.toContainText("学历");
  await expect(page.locator(".intro-card")).not.toContainText("家乡");
  await expect(page.locator(".tags-card")).toContainText("个人标签");
  await expect(page.locator(".tags-card")).toContainText("守时");
  await expect(page.locator(".tags-card")).toContainText("报价透明");
  await expect(page.locator(".plans-card")).toContainText("服务方式");
  await expect(page.locator(".plans-card")).toContainText("先沟通问题");
  await expect(page.locator(".profile-bio")).toHaveCSS("font-size", "16px");
  await expect(page.locator(".about-chip strong").first()).toHaveCSS(
    "font-size",
    "13.5px",
  );
  await expect(page.locator(".profile-tag-list span").first()).toHaveCSS(
    "font-size",
    "13px",
  );
  await expect(page.locator(".plan-item strong").first()).toHaveCSS(
    "font-size",
    "13.5px",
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
  await expect(page.locator(".hero-identity h1")).toContainText("吴师傅");
  await expect(page.locator(".hero-metrics")).toHaveCount(0);
  await expect(page.locator(".hero-actions")).toHaveCount(0);
  await expect(page.locator(".side-cta")).toHaveCount(0);
  await expect(page.locator(".completion-head")).toHaveCount(0);
  await expect(page.locator(".interest-cta")).toHaveCount(0);
  await expect(page.locator("#floating-interest")).toHaveCount(0);
  await expect(page.locator("[data-profile-section]")).toHaveCount(0);
  await expect(page.locator(".profile-toc")).toHaveCount(0);
  await expect(page.locator(".profile-main")).toHaveCount(0);
  await expect(page.locator(".profile-extra")).toHaveCount(0);
  await expect(page.locator("#profile-experience")).toHaveCount(0);
  await expect(page.locator("#profile-moments")).toHaveCount(0);
  await expect(page.locator(".timeline")).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();

  await page.locator("#back-to-chat").click();
  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-view")).toBeVisible();
});

test("conversation prompts update recommendations and open profile cards", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await page.locator("#chat-input").fill("周末能一起逛独立书店");
  await page.locator(".send-button").click();
  const cardMessages = page.locator(".wechat-card-message");
  await expect(cardMessages).toHaveCount(3);
  expect(
    await cardMessages.evaluateAll((messages) =>
      messages.map((message) => message.querySelectorAll("[data-profile-card]").length),
    ),
  ).toEqual([1, 1, 1]);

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
  await expect(page.locator(".social-vitals")).toContainText("162 cm");
  await expect(page.locator(".social-vitals")).toContainText("46 kg");
  await expect(page.locator(".relationship-card")).toContainText("恋爱期待");
  await expect(page.locator(".relationship-card")).toContainText(
    "喜欢从一起逛展、淘旧物开始",
  );
  await expect(page.locator(".relationship-card")).toContainText(
    "重视仪式感",
  );
  await expect(page.locator(".relationship-card")).toContainText("认真恋爱");
  await expect(page.locator(".capability-card")).toHaveCount(0);
  await expect(page.locator(".intro-card")).toContainText("关于我");
  await expect(page.locator(".intro-card")).not.toContainText("162 cm");
  await expect(page.locator(".intro-card .about-chip")).toHaveCount(2);
  await expect(page.locator(".tags-card")).toContainText("黑胶唱片");
  await expect(page.locator(".plans-card")).toContainText("逛黑胶唱片店");
  await expect(page.locator(".interest-cta")).toHaveCount(0);
  await page.locator("#back-to-chat").click();
  await expect(page).toHaveURL(/#chat$/);
  await expect(page.locator("#chat-view")).toBeVisible();
});

test("girlfriend recommendation opens dating-oriented profile details", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  const girlfriendCard = page
    .locator(".wechat-card-message")
    .filter({ has: page.locator('[data-profile-card="lin"]') })
    .last();
  await expect(girlfriendCard).toContainText("林知夏");
  await girlfriendCard.locator('[data-profile-card="lin"]').click();

  await expect(page.locator(".identity-card")).toContainText("林知夏");
  await expect(page.locator(".social-vitals")).toContainText("165 cm");
  await expect(page.locator(".social-vitals")).toContainText("48 kg");
  await expect(page.locator(".relationship-card")).toContainText("恋爱期待");
  await expect(page.locator(".relationship-card")).toContainText(
    "想从共同兴趣开始，慢慢认识一个认真、稳定的人",
  );
  await expect(page.locator(".relationship-card")).toContainText("慢热但真诚");
  await expect(page.locator(".relationship-card")).toContainText("期待稳定关系");
  await expect(page.locator(".capability-card")).toHaveCount(0);
  await expect(page.locator(".intro-card")).toContainText("关于我");
  await expect(page.locator(".intro-card")).not.toContainText("165 cm");
  await expect(page.locator(".intro-card .about-chip")).toHaveCount(2);
  await expect(page.locator(".tags-card")).toContainText("个人标签");
  await expect(page.locator(".plans-card")).toContainText("见面灵感");
  await expect(page.locator(".detail-card")).toHaveCount(5);
});

test("service need pushes a plumber and highlights matching capabilities", async ({
  page,
}) => {
  await page.goto(pluginUrl);

  await page.locator("#chat-input").fill("我想找一位水电工，家里水管漏水");
  await page.locator(".send-button").click();

  const cardMessages = page.locator(".wechat-card-message");
  await expect(cardMessages).toHaveCount(3);
  const wuCard = cardMessages.last();
  await expect(wuCard).toContainText("吴师傅");
  await expect(wuCard).toContainText("42 岁 · 男");
  await expect(wuCard).toContainText("水电 · 维修");
  await wuCard.locator('[data-profile-card="wu"]').click();

  await expect(page.locator(".identity-card")).toContainText("吴师傅");
  await expect(page.locator(".identity-age")).toHaveText("42");
  await expect(page.locator(".identity-location")).toContainText(
    "杭州 · 拱墅区",
  );
  await expect(page.locator(".need-match-pill")).toContainText(
    "匹配你的需求 · 水电工",
  );
  await expect(page.locator(".capability-card")).toContainText(
    "8 年住宅水电维修经验",
  );
  await expect(page.locator(".capability-card")).toContainText("水电维修");
  await expect(page.locator(".capability-chip.is-matched")).toHaveCount(5);
  await expect(page.locator(".professional-stats")).toContainText("从业 8 年");
  await expect(page.locator(".professional-stats")).toContainText(
    "杭州主城可上门",
  );
  await expect(page.locator(".intro-card")).toContainText("176 cm");
  await expect(page.locator(".intro-card")).toContainText(
    "先了解需求，合适再约上门",
  );
  await expect(page.locator(".tags-card")).toContainText("守时");
  await expect(page.locator(".tags-card")).toContainText("报价透明");
  await expect(page.locator(".plans-card")).toContainText("服务方式");
  await expect(page.locator(".plans-card")).toContainText("先沟通问题");
  await expect(page.locator(".detail-card")).toHaveCount(5);
});

test("rejecting one card pushes only the next single card", async ({ page }) => {
  await page.goto(pluginUrl);

  await expect(page.locator(".wechat-card-message")).toHaveCount(2);
  await expect(page.locator(".wechat-card-message").first()).toContainText(
    "吴师傅",
  );
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(0);

  await page.locator("[data-next-recommendation]:visible").click();
  await expect(page.locator(".wechat-card-message")).toHaveCount(3);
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
  await expect(page.locator(".wechat-card-message")).toHaveCount(4);
  await expect(page.locator(".wechat-card-message").last()).toContainText(
    "陈澄",
  );
  await expect(
    page.locator(".wechat-card-message").last().locator("[data-profile-card]"),
  ).toHaveCount(1);
  await expect(page.locator('[data-profile-card="wu"]')).toHaveCount(1);
  await expect(page.locator('[data-profile-card="zhou"]')).toHaveCount(1);
  await expect(page.locator('[data-profile-card="chen"]')).toHaveCount(1);
  await expect(page.locator('[data-profile-card="lin"]')).toHaveCount(1);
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

  await page.locator('[data-profile-card="wu"]').click();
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
  await expect(page.locator("#bottom-sheet")).toContainText("吴师傅");
  await expect(page.locator("[data-open-saved]")).toContainText("96%");

  await page.locator('[data-open-saved="wu"]').click();
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator(".hero-identity h1")).toContainText("吴师傅");

  await page.locator("#back-to-chat").click();
  await page.locator("#open-signals").click();
  await expect(page.locator("#bottom-sheet")).toContainText("匹配依据");
  await expect(page.locator("#bottom-sheet")).toContainText("水电维修");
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
  expect(metrics.cards).toBe(2);

  await page.locator('[data-profile-card="wu"]').click();

  const profileMetrics = await page.evaluate(() => ({
    pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    profileOverflow:
      document.querySelector("#profile-scroll").scrollWidth -
      document.querySelector("#profile-scroll").clientWidth,
    cardOverflows: [...document.querySelectorAll(".detail-card")].map(
      (card) => card.scrollWidth - card.clientWidth,
    ),
  }));

  expect(profileMetrics.pageOverflow).toBe(0);
  expect(profileMetrics.profileOverflow).toBe(0);
  expect(profileMetrics.cardOverflows.every((value) => value === 0)).toBe(true);
  await expect(page.locator(".hero-identity h1")).toContainText("吴师傅");
});
