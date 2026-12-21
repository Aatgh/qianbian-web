const { test, expect } = require("@playwright/test");

const mobileUrl = process.env.QIANBIAN_MOBILE_URL;

test.skip(
  !mobileUrl,
  "Set QIANBIAN_MOBILE_URL to the live mobile preview URL",
);

test.use({
  viewport: { width: 430, height: 932 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});

async function openAuthenticatedOnboarding(page, accountId) {
  await page.context().addInitScript(({ owner }) => {
    if (!sessionStorage.getItem("qianbian-onboarding-test-ready")) {
      localStorage.clear();
      sessionStorage.setItem("qianbian-onboarding-test-ready", "1");
    }
    localStorage.setItem("qianbian-mobile-auth", "true");
    localStorage.setItem(
      "qianbian-mobile-profile",
      JSON.stringify({
        accountId: owner,
        nickname: "用户",
        loggedIn: true,
        authMode: "demo",
      }),
    );
  }, { owner: accountId });

  await page.goto(mobileUrl, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
}

test("onboarding keeps the full conversation while suggestions advance", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-conversation");

  await page.getByRole("button", { name: "我想找兼职工作", exact: true }).click();

  await expect(page.locator(".user-message")).toContainText("我想找兼职工作");
  await expect(page.locator(".assistant-message")).toContainText(
    "你主要做什么工作？",
  );
  await expect(page.locator(".home-greeting-line")).toHaveCount(0);
  await expect(
    page.locator(".mobile-onboarding-chat-chip"),
  ).toContainText(["电工", "水电工", "焊工"]);

  await page.getByRole("button", { name: "电工", exact: true }).click();

  await expect(page.locator(".user-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message")).toHaveCount(2);
  await expect(page.locator(".user-message").first()).toContainText(
    "我想找兼职工作",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "你是电工。你有多少年相关经验？",
  );
  await expect(
    page.locator(".mobile-onboarding-chat-chip"),
  ).toContainText(["1 年以内", "1–3 年", "3–5 年"]);

  await page.reload({ waitUntil: "domcontentloaded" });

  await expect(page.locator(".user-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message")).toHaveCount(2);
  await expect(
    page.locator(".mobile-onboarding-chat-chip"),
  ).toContainText(["1 年以内", "1–3 年", "3–5 年"]);
});

test("new chat stays blocked and gives visible feedback during onboarding", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-new-chat-guard");

  await page.getByRole("button", { name: "我想找兼职工作", exact: true }).click();
  await expect(page.locator(".user-message")).toHaveCount(1);

  await page.getByRole("button", { name: "对话目录" }).click();
  await expect(page.locator(".history-screen")).toBeVisible();
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
  await page.locator('.history-screen [data-action="new-chat"]').click();

  await expect(page.locator(".desktop-toast")).toContainText(
    "先完成当前引导，再新建会话",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
  await expect(page.locator(".user-message")).toContainText("我想找兼职工作");
  await expect(page.locator(".assistant-message")).toContainText(
    "你主要做什么工作？",
  );

  await page
    .locator(".history-scrim")
    .click({ position: { x: 410, y: 500 } });
  await expect(page.locator(".history-screen")).toHaveCount(0);
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await expect(
    page.locator(".mobile-onboarding-chat-chip"),
  ).toContainText(["电工", "水电工", "焊工"]);
});

test("long-press new chat cannot clear an active onboarding conversation", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-long-press-guard");

  await page.getByRole("button", { name: "我想找兼职工作", exact: true }).click();
  const reminder = page.locator(".affinity-reminder-card");
  const box = await reminder.boundingBox();
  expect(box).not.toBeNull();

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();

  await expect(page.locator(".desktop-toast")).toContainText(
    "先完成当前引导，再新建会话",
  );
  await expect(page.locator(".user-message")).toContainText("我想找兼职工作");
  await expect(page.locator(".assistant-message")).toContainText(
    "你主要做什么工作？",
  );
  await expect(page.locator(".affinity-reminder-text")).not.toContainText(
    "已新建会话",
  );

  const geometry = await page.evaluate(() => {
    const toast = document
      .querySelector(".desktop-toast")
      ?.getBoundingClientRect();
    const chips = document
      .querySelector(".mobile-onboarding-chat-dock")
      ?.getBoundingClientRect();
    return {
      toastBottom: toast?.bottom ?? 0,
      chipsTop: chips?.top ?? 0,
    };
  });
  expect(geometry.toastBottom).toBeLessThanOrEqual(geometry.chipsTop - 8);
});

test("finishing onboarding leaves the completed chat in the main conversation", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-complete-chat");

  await page.getByRole("button", { name: "先完善资料", exact: true }).click();
  await expect(page.locator(".assistant-message").last()).toContainText(
    "确认后我就带你进去",
  );

  await page.getByRole("button", { name: "同意并进入千变", exact: true }).click();

  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
  await expect(page.locator(".user-message").first()).toContainText(
    "先完善资料",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "已经准备好了",
  );
  await expect(page.locator(".home-greeting-line")).toHaveCount(0);
});
