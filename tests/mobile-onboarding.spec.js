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

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nH0AAAAASUVORK5CYII=",
  "base64",
);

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

async function sendChatText(page, text) {
  await page.locator("#chat-input").fill(text);
  await page.getByRole("button", { name: "发送", exact: true }).click();
}

async function attachImageFromPlus(page, name) {
  await page.getByRole("button", { name: "添加内容", exact: true }).click();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "相册", exact: true }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name,
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.locator(".composer-attachment.is-image")).toHaveCount(1);
}

test("purpose suggestions loop horizontally and follow-up stays in chat", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-conversation");

  await expect(page.locator(".mobile-onboarding-chat-row")).toHaveCount(2);
  await expect(
    page.locator(".mobile-onboarding-chat-chip:not(.is-clone)"),
  ).toContainText([
    "帮我发布专业资料",
    "帮我找上门服务",
    "帮我认识新朋友",
    "帮我完善个人资料",
    "帮我找份兼职",
    "算一下我的八字",
    "算一下我的姻缘",
    "给我整理每日理财",
  ]);
  await expect(
    page.getByRole("button", { name: "先体验一下", exact: true }),
  ).toHaveCount(0);
  const firstRow = page.locator(".mobile-onboarding-chat-row").first();
  const secondRow = page.locator(".mobile-onboarding-chat-row").last();
  const before = await firstRow.evaluate((node) => node.scrollLeft);
  const beforeReverse = await secondRow.evaluate(
    (node) => node.scrollLeft,
  );
  await page.waitForTimeout(320);
  const autoAfter = await firstRow.evaluate(
    (node) => node.scrollLeft,
  );
  const autoAfterReverse = await secondRow.evaluate(
    (node) => node.scrollLeft,
  );
  expect(autoAfter - before).toBeGreaterThan(2);
  expect(beforeReverse - autoAfterReverse).toBeGreaterThan(2);

  const box = await firstRow.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width * 0.7 - 90,
    box.y + box.height / 2,
    { steps: 6 },
  );
  await page.mouse.up();

  const afterDrag = await firstRow.evaluate(
    (node) => node.scrollLeft,
  );
  expect(Math.abs(afterDrag - autoAfter)).toBeGreaterThan(40);
  await page.waitForTimeout(450);
  const paused = await firstRow.evaluate(
    (node) => node.scrollLeft,
  );
  expect(Math.abs(paused - afterDrag)).toBeLessThan(2);
  await page.waitForTimeout(550);
  const resumed = await firstRow.evaluate(
    (node) => node.scrollLeft,
  );
  expect(Math.abs(resumed - paused)).toBeGreaterThan(3);
  await expect(page.locator(".user-message")).toHaveCount(0);

  const layout = await page.evaluate(() => {
    const rows = Array.from(
      document.querySelectorAll(".mobile-onboarding-chat-row"),
    );
    const composer = document
      .querySelector(".chat-composer-wrap")
      ?.getBoundingClientRect();
    const dock = document
      .querySelector(".mobile-onboarding-chat-dock")
      ?.getBoundingClientRect();
    const chip = document.querySelector(
      ".mobile-onboarding-chat-chip:not(.is-clone)",
    );
    const chipRect = chip?.getBoundingClientRect();
    const chipStyle = chip ? getComputedStyle(chip) : null;
    const groups = Array.from(
      rows[0]?.querySelectorAll(".mobile-onboarding-chat-group") || [],
    );
    const firstGroupButtons = groups[0]
      ? Array.from(groups[0].children)
      : [];
    const secondGroupFirst = groups[1]?.firstElementChild;
    const boundaryGap =
      secondGroupFirst && firstGroupButtons.length
        ? secondGroupFirst.getBoundingClientRect().left -
          firstGroupButtons.at(-1).getBoundingClientRect().right
        : 0;
    return {
      innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      gap:
        (composer?.top ?? 0) -
        (rows.at(-1)?.getBoundingClientRect().bottom ?? 0),
      dockHeight: dock?.height ?? 0,
      chipHeight: chipRect?.height ?? 0,
      chipWidth: chipRect?.width ?? 0,
      chipShadow: chipStyle?.boxShadow ?? "",
      boundaryGap,
    };
  });
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth);
  expect(layout.gap).toBeGreaterThanOrEqual(4);
  expect(layout.gap).toBeLessThanOrEqual(8);
  expect(layout.dockHeight).toBeLessThanOrEqual(90);
  expect(layout.chipHeight).toBeLessThanOrEqual(38);
  expect(layout.chipWidth).toBeLessThanOrEqual(150);
  expect(layout.chipShadow).toBe("none");
  expect(layout.boundaryGap).toBeLessThanOrEqual(8);

  await page
    .getByRole("button", { name: "帮我发布专业资料", exact: true })
    .evaluate((node) => node.click());

  await expect(page.locator(".user-message")).toContainText(
    "帮我发布专业资料",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "哪一类专业服务",
  );
  await expect(page.locator(".home-greeting-line")).toHaveCount(0);
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();

  await sendChatText(page, "电工");
  await expect(page.locator(".user-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "电工证",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();

  await page.reload({ waitUntil: "domcontentloaded" });

  await expect(page.locator(".user-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message")).toHaveCount(2);
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
});

test("general floating features start normal chat without forcing onboarding", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-general-entry");

  await page
    .getByRole("button", { name: "算一下我的八字", exact: true })
    .evaluate((node) => node.click());

  await expect(page.locator(".user-message")).toContainText("算一下我的八字");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "收到，我已经把这条消息记在当前对话里",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
});

test("new chat defers onboarding and keeps normal chatting available", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-new-chat-defer");

  await page
    .getByRole("button", { name: "帮我发布专业资料", exact: true })
    .click({ force: true });
  await expect(page.locator(".assistant-message").last()).toContainText(
    "哪一类专业服务",
  );
  await sendChatText(page, "电工");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );

  await page.getByRole("button", { name: "对话目录" }).click();
  await expect(page.locator(".history-screen")).toBeVisible();
  await page.locator('.history-screen [data-action="new-chat"]').click();

  await expect(page.locator(".history-screen")).toHaveCount(0);
  await expect(page.locator(".desktop-toast")).toHaveCount(0);
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await expect(page.locator(".user-message")).toHaveCount(0);
  await expect(page.locator(".affinity-reminder-card")).toContainText(
    "林知夏想约你喝咖啡",
  );

  await sendChatText(page, "今天先随便聊聊");
  await expect(page.locator(".user-message")).toContainText(
    "今天先随便聊聊",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "收到，我已经把这条消息记在当前对话里",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
  await expect(
    page.locator(".affinity-reminder-card.is-incoming-contact"),
  ).toContainText(
    "林知夏想约你喝咖啡",
  );
});

test("long-press new chat defers onboarding without blocking the workspace", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-long-press-defer");

  await page
    .getByRole("button", { name: "帮我发布专业资料", exact: true })
    .click({ force: true });
  await expect(page.locator(".assistant-message").last()).toContainText(
    "哪一类专业服务",
  );
  await sendChatText(page, "电工");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );

  const reminder = page.locator(".affinity-reminder-card");
  const box = await reminder.boundingBox();
  expect(box).not.toBeNull();

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();

  await expect(page.locator(".desktop-toast")).toHaveCount(0);
  await expect(page.locator(".user-message")).toHaveCount(0);
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await expect(page.locator(".affinity-reminder-card")).toContainText(
    "林知夏想约你喝咖啡",
  );

  await sendChatText(page, "今天天气怎么样");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "收到，我已经把这条消息记在当前对话里",
  );
});

test("AI guides certificate and photo uploads through the composer plus menu", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-plus-upload");

  await page
    .getByRole("button", { name: "帮我发布专业资料", exact: true })
    .click({ force: true });
  await expect(page.locator(".assistant-message").last()).toContainText(
    "哪一类专业服务",
  );
  await sendChatText(page, "电工");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "电工证",
  );

  await attachImageFromPlus(page, "certificate.png");
  await page.getByRole("button", { name: "发送", exact: true }).click();
  await expect(page.locator(".user-message").last()).toContainText(
    "上传了 1 张作业证书",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "证书已经收到",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "最擅长",
  );

  await sendChatText(page, "电路检修");
  await expect(page.locator(".assistant-message").last()).toContainText(
    "点击左下角 +",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "工作照片",
  );

  await attachImageFromPlus(page, "work.png");
  await page.getByRole("button", { name: "发送", exact: true }).click();
  await expect(page.locator(".assistant-message").last()).toContainText(
    "照片已经收到",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "同意",
  );

  await sendChatText(page, "同意");

  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
  await expect(page.locator(".user-message").first()).toContainText(
    "帮我发布专业资料",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "已经准备好了",
  );
  await expect(page.locator(".home-greeting-line")).toHaveCount(0);

  await page.getByRole("button", { name: "对话目录" }).click();
  await page.locator('.history-screen [data-action="new-chat"]').click();
  await expect(page.locator(".user-message")).toHaveCount(0);
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await expect(
    page.locator(".mobile-onboarding-chat-chip:not(.is-clone)"),
  ).toContainText([
    "帮我发布专业资料",
    "帮我找上门服务",
    "帮我认识新朋友",
    "帮我完善个人资料",
    "帮我找份兼职",
    "算一下我的八字",
    "算一下我的姻缘",
    "给我整理每日理财",
  ]);

  await page
    .getByRole("button", { name: "帮我认识新朋友", exact: true })
    .evaluate((node) => node.click());
  await expect(page.locator(".user-message").last()).toContainText(
    "帮我认识新朋友",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "收到，我已经把这条消息记在当前对话里",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
});

test("floating features vaporize into a bubble before AI replies", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "onboarding-vapor");

  await page
    .getByRole("button", { name: "帮我发布专业资料", exact: true })
    .click({ force: true });

  await expect(page.locator(".feature-vapor-layer")).toBeVisible();
  await expect(page.locator(".feature-vapor-ghost")).toContainText(
    "帮我发布专业资料",
  );
  await expect(page.locator(".feature-vapor-mist")).toHaveCount(1);
  await expect(page.locator(".feature-dock-fog")).toHaveCount(0);
  expect(await page.locator(".feature-vapor-particle").count()).toBeGreaterThan(
    5,
  );
  await expect(page.locator(".mobile-onboarding-chat-dock")).toHaveClass(
    /is-vapor-dismissing/,
  );
  const performance = await page.evaluate(() => {
    const ghost = document.querySelector(".feature-vapor-ghost");
    const mist = document.querySelector(".feature-vapor-mist");
    const dock = document.querySelector(".mobile-onboarding-chat-dock");
    const ghostStyle = getComputedStyle(ghost);
    const mistStyle = getComputedStyle(mist);
    const dockStyle = getComputedStyle(dock);
    const animation = ghost.getAnimations()[0];
    const animatedProperties = new Set();
    animation?.effect?.getKeyframes().forEach((frame) => {
      Object.keys(frame).forEach((key) => {
        if (
          !["offset", "computedOffset", "easing", "composite"].includes(
            key,
          )
        ) {
          animatedProperties.add(key);
        }
      });
    });
    const keyframeProperties = (element) => {
      const result = new Set();
      element.getAnimations().forEach((item) => {
        item.effect?.getKeyframes().forEach((frame) => {
          Object.keys(frame).forEach((key) => {
            if (
              !["offset", "computedOffset", "easing", "composite"].includes(
                key,
              )
            ) {
              result.add(key);
            }
          });
        });
      });
      return [...result].sort();
    };
    const visibleChips = Array.from(
      dock.querySelectorAll(
        ".mobile-onboarding-chat-chip:not(.is-vaporizing)",
      ),
    ).filter((chip) => {
      const rect = chip.getBoundingClientRect();
      return rect.right > 0 && rect.left < window.innerWidth;
    });
    const animatedChips = visibleChips.filter(
      (chip) => chip.getAnimations().length,
    );
    const chipProperties = new Set();
    animatedChips.forEach((chip) => {
      chip.getAnimations().forEach((item) => {
        item.effect?.getKeyframes().forEach((frame) => {
          Object.keys(frame).forEach((key) => {
            if (
              !["offset", "computedOffset", "easing", "composite"].includes(
                key,
              )
            ) {
              chipProperties.add(key);
            }
          });
        });
      });
    });
    return {
      ghostBackdrop: ghostStyle.backdropFilter,
      ghostShadow: ghostStyle.boxShadow,
      mistBackdrop: mistStyle.backdropFilter,
      mistShadow: mistStyle.boxShadow,
      ghostDuration: animation?.effect?.getTiming().duration || 0,
      mistDuration:
        mist.getAnimations()[0]?.effect?.getTiming().duration || 0,
      animatedProperties: [...animatedProperties].sort(),
      dockAnimations: dock.getAnimations().length,
      dockFilter: dockStyle.filter,
      animatedChipCount: animatedChips.length,
      chipProperties: [...chipProperties].sort(),
    };
  });
  expect(performance.ghostBackdrop).toBe("none");
  expect(performance.ghostShadow).toBe("none");
  expect(performance.mistBackdrop).toBe("none");
  expect(performance.mistShadow).toBe("none");
  expect(performance.ghostDuration).toBeGreaterThanOrEqual(800);
  expect(performance.mistDuration).toBeGreaterThanOrEqual(820);
  expect(performance.animatedProperties).toEqual([
    "opacity",
    "transform",
  ]);
  expect(performance.dockAnimations).toBe(0);
  expect(performance.dockFilter).toBe("none");
  expect(performance.animatedChipCount).toBeGreaterThanOrEqual(4);
  expect(performance.chipProperties).toEqual(["opacity", "transform"]);
  await page.waitForTimeout(360);
  const dismissal = await page
    .locator(".mobile-onboarding-chat-dock")
    .evaluate((node) => {
      const style = getComputedStyle(node);
      const chips = Array.from(
        node.querySelectorAll(
          ".mobile-onboarding-chat-chip:not(.is-vaporizing)",
        ),
      ).filter((chip) => {
        const rect = chip.getBoundingClientRect();
        return (
          chip.getAnimations().length &&
          rect.right > 0 &&
          rect.left < window.innerWidth
        );
      });
      const fadingChips = chips.filter((chip) => {
        const opacity = Number(getComputedStyle(chip).opacity);
        return opacity > 0.01 && opacity < 0.99;
      });
      const transformedChips = fadingChips.filter(
        (chip) => getComputedStyle(chip).transform !== "none",
      );
      return {
        opacity: Number(style.opacity),
        filter: style.filter,
        transform: style.transform,
        fadingChipCount: fadingChips.length,
        transformedChipCount: transformedChips.length,
      };
    });
  expect(dismissal.opacity).toBe(1);
  expect(dismissal.filter).toBe("none");
  expect(dismissal.transform).toBe("none");
  expect(dismissal.fadingChipCount).toBeGreaterThanOrEqual(2);
  expect(dismissal.transformedChipCount).toBeGreaterThanOrEqual(2);
  await expect(page.locator(".user-message")).toHaveCount(0);

  await expect(
    page.locator(".user-message.is-vapor-condensing"),
  ).toBeVisible({ timeout: 2500 });
  await expect(page.locator(".assistant-message")).toHaveCount(0);
  await expect(page.locator(".assistant-message").last()).toContainText(
    "哪一类专业服务",
    { timeout: 2500 },
  );
});

test("late care sync does not rebuild an empty conversation", async ({
  page,
}) => {
  await page.route("**/api/care/unread", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ unread: false }),
    });
  });
  await page.context().addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("qianbian-mobile-auth", "true");
    localStorage.setItem(
      "qianbian-mobile-profile",
      JSON.stringify({
        accountId: "carestable",
        nickname: "用户",
        loggedIn: true,
        authMode: "demo",
        onboardingCompleted: true,
      }),
    );
    localStorage.setItem(
      "qianbian-mobile-onboarding-v1:carestable:complete",
      "true",
    );
  });

  await page.goto(mobileUrl, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await page.evaluate(() => {
    window.__phoneMutations = 0;
    window.__dockReplacements = 0;
    window.__lastDock =
      document.querySelector(".mobile-onboarding-chat-row");
    new MutationObserver(() => {
      window.__phoneMutations += 1;
    }).observe(document.querySelector("#phone-screen"), {
      childList: true,
    });
    new MutationObserver(() => {
      const nextDock =
        document.querySelector(".mobile-onboarding-chat-row");
      if (nextDock !== window.__lastDock) {
        window.__dockReplacements += 1;
        window.__lastDock = nextDock;
      }
    }).observe(document.querySelector("#mobile-onboarding-root"), {
      childList: true,
      subtree: true,
    });
  });

  await page.waitForTimeout(3400);
  const result = await page.evaluate(() => ({
    phoneMutations: window.__phoneMutations,
    dockReplacements: window.__dockReplacements,
  }));
  expect(result).toEqual({
    phoneMutations: 0,
    dockReplacements: 0,
  });
});

test("late backend hydration does not recreate the floating dock", async ({
  page,
}) => {
  await page.route("**/api/health", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.context().addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("qianbian-mobile-auth", "true");
    localStorage.setItem(
      "qianbian-mobile-profile",
      JSON.stringify({
        accountId: "hydratestable",
        nickname: "用户",
        loggedIn: true,
        authMode: "demo",
        onboardingCompleted: true,
      }),
    );
    localStorage.setItem(
      "qianbian-mobile-onboarding-v1:hydratestable:complete",
      "true",
    );
  });

  await page.goto(mobileUrl, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#mobile-onboarding-root")).toBeVisible();
  await page.evaluate(() => {
    window.__hydrateDockReplacements = 0;
    window.__originalDock = document.querySelector(
      ".mobile-onboarding-chat-row",
    );
    new MutationObserver(() => {
      const current = document.querySelector(
        ".mobile-onboarding-chat-row",
      );
      if (current !== window.__originalDock) {
        window.__hydrateDockReplacements += 1;
        window.__originalDock = current;
      }
    }).observe(document.querySelector("#mobile-onboarding-root"), {
      childList: true,
      subtree: true,
    });
  });

  await page.waitForTimeout(2300);
  const result = await page.evaluate(() => ({
    replacements: window.__hydrateDockReplacements,
    connected: Boolean(window.__originalDock?.isConnected),
  }));
  expect(result).toEqual({
    replacements: 0,
    connected: true,
  });
});

test("history presents interactive cases for floating features", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "history-feature-cases");

  await page.getByRole("button", { name: "对话目录" }).click();
  const history = page.locator(".history-screen");
  await expect(history).toBeVisible();
  await expect(history).toContainText("发布我的专业");
  await expect(history).toContainText("完善我的资料");
  await expect(history).toContainText("我想找一份兼职");
  await expect(history).toContainText("先体验一下千变");
  await expect(history).toContainText("算一下我的八字");
  await expect(history).toContainText("算一下我的姻缘");
  await expect(history).toContainText("给我整理每日理财");

  await page
    .locator(
      '.history-session-row:has-text("发布我的专业") .history-session',
    )
    .click();

  await expect(page.locator(".history-screen")).toHaveCount(0);
  await expect(page.locator(".user-message")).toContainText(
    "我想发布自己的专业服务",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "电工证",
  );
  await expect(page.locator("#mobile-onboarding-root")).toBeHidden();
});

test("incoming contact reminder glows and opens invitation details", async ({
  page,
}) => {
  await openAuthenticatedOnboarding(page, "incoming-contact-alert");

  const alert = page.locator(
    ".affinity-reminder-card.is-incoming-contact",
  );
  await expect(alert).toBeVisible({ timeout: 7000 });
  await expect(alert).toContainText("林知夏想约你喝咖啡");
  await expect(alert).toHaveAttribute(
    "data-action",
    "open-incoming-contact",
  );
  const style = await alert.evaluate((node) => {
    const computed = getComputedStyle(node);
    const text = node.querySelector(".affinity-reminder-text");
    const dot = getComputedStyle(node, "::before");
    return {
      animationName: computed.animationName,
      textAnimationName: getComputedStyle(text).animationName,
      dotContent: dot.content,
      dotColor: dot.backgroundColor,
      dotWidth: dot.width,
      dotHeight: dot.height,
      dotAnimation: dot.animationName,
      borderColor: computed.borderColor,
      backdropFilter: computed.backdropFilter,
      background: computed.backgroundImage,
      boxShadow: computed.boxShadow,
    };
  });
  expect(style.animationName).toBe("none");
  expect(style.textAnimationName).toBe("none");
  expect(style.dotContent).not.toBe("none");
  expect(style.dotColor).toContain("217");
  expect(style.dotWidth).toBe("7px");
  expect(style.dotHeight).toBe("7px");
  expect(style.dotAnimation).toBe("none");
  expect(style.borderColor).toContain("159");
  expect(style.backdropFilter).toContain("blur");
  expect(style.background).toBe("none");
  expect(style.boxShadow).not.toBe("none");

  await page.waitForTimeout(5000);
  await expect(alert).toBeVisible();
  await expect(alert).toContainText("林知夏想约你喝咖啡");

  await alert.evaluate((node) => node.click());

  await expect(page.locator(".assistant-message").last()).toContainText(
    "林知夏向你发起了邀约",
  );
  await expect(page.locator(".assistant-message").last()).toContainText(
    "周六下午 3:00",
  );
  await expect(
    page.locator(".affinity-reminder-card.is-incoming-contact"),
  ).toHaveCount(0);
});

test("guest can enter directly and logout stays in guest workspace", async ({
  page,
}) => {
  await page.context().addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem(
      "qianbian-mobile-profile",
      JSON.stringify({ loggedIn: false }),
    );
  });
  const loginUrl = new URL(mobileUrl);
  loginUrl.searchParams.set("auth", "1");
  loginUrl.hash = "/login";
  await page.route("**/version.json", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  await page.goto(loginUrl.href, { waitUntil: "domcontentloaded" });

  const gate = page.locator("#mobile-login-gate");
  await expect(gate).toBeVisible();
  await expect(gate.getByRole("heading", { name: "登录" })).toBeVisible();
  await expect(page.locator(".app-shell")).toHaveAttribute("inert", "");
  await expect(gate.getByText("记住我", { exact: true })).toBeVisible();
  await expect(gate).not.toContainText("在这台设备保持登录");
  await expect(page.locator(".mobile-auth-footer, .icp-footer")).toHaveCount(
    0,
  );
  await expect(gate).not.toContainText("湘ICP备2026043985号-3");
  await expect(
    gate.getByLabel("账号 / 手机号 / 邮箱", { exact: true }),
  ).toBeVisible();
  await expect(
    gate.getByLabel("账号 / 手机号 / 邮箱", { exact: true }),
  ).toHaveAttribute("placeholder", "请输入账号、手机号或邮箱");
  await expect(gate.getByLabel("密码", { exact: true })).toBeVisible();
  await gate.getByLabel("密码", { exact: true }).focus();
  const focusedInputStyle = await page.evaluate(() => {
    const input = document.getElementById("mobile-login-password");
    const shell = input.closest(".mobile-auth-input-shell");
    const inputStyle = getComputedStyle(input);
    const shellStyle = getComputedStyle(shell);
    return {
      inputOutlineStyle: inputStyle.outlineStyle,
      inputOutlineWidth: inputStyle.outlineWidth,
      shellBorderColor: shellStyle.borderColor,
      shellBoxShadow: shellStyle.boxShadow,
    };
  });
  expect(focusedInputStyle.inputOutlineStyle).toBe("none");
  expect([
    "rgb(200, 208, 204)",
    "rgb(227, 232, 228)",
  ]).toContain(focusedInputStyle.shellBorderColor);
  expect(focusedInputStyle.shellBoxShadow).toBe("none");
  const passwordVisibility = gate.getByRole("button", {
    name: "显示密码",
  });
  await expect(passwordVisibility).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(passwordVisibility).toHaveCSS("color", "rgb(133, 142, 137)");
  await expect(passwordVisibility).toHaveCSS("border-radius", "0px");
  await expect(
    passwordVisibility.locator('[data-lucide="eye"]'),
  ).toHaveCount(1);
  await passwordVisibility.click();
  const hidePasswordButton = gate.getByRole("button", {
    name: "隐藏密码",
  });
  await expect(hidePasswordButton).toBeVisible();
  await expect(hidePasswordButton).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(hidePasswordButton).toHaveCSS("color", "rgb(74, 85, 79)");
  await expect(
    hidePasswordButton.locator('[data-lucide="eye-off"]'),
  ).toHaveCount(1);
  await expect(gate.getByLabel("密码", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await hidePasswordButton.click();
  await expect(passwordVisibility).toBeVisible();
  await expect(
    passwordVisibility.locator('[data-lucide="eye"]'),
  ).toHaveCount(1);
  await expect(gate.getByLabel("密码", { exact: true })).toHaveAttribute(
    "type",
    "password",
  );
  await expect(gate.getByLabel("验证码", { exact: true })).toBeHidden();
  await expect(page.locator(".mobile-auth-mode-switch")).toHaveCount(0);
  const codeModeButton = gate.getByRole("button", {
    name: "验证码",
    exact: true,
  });
  await expect(codeModeButton).toBeVisible();
  await expect(codeModeButton).toHaveCSS("color", "rgb(95, 107, 101)");
  await expect(codeModeButton).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
  await expect(page.locator("#mobile-login-feedback")).toHaveText("");
  await expect(page.locator(".mobile-auth-feedback-row")).toBeHidden();
  const optionsAlignment = await page.evaluate(() => {
    const remember = document
      .querySelector(".mobile-auth-remember")
      .getBoundingClientRect();
    const toggle = document
      .querySelector("[data-auth-mode-toggle]")
      .getBoundingClientRect();
    const input = document
      .querySelector("#mobile-auth-password-field .mobile-auth-input-shell")
      .getBoundingClientRect();
    return {
      centerDelta: Math.abs(
        remember.top +
          remember.height / 2 -
          (toggle.top + toggle.height / 2),
      ),
      toggleRightDelta: Math.abs(input.right - toggle.right),
      toggleAfterRemember: toggle.left > remember.right,
    };
  });
  expect(optionsAlignment.centerDelta).toBeLessThanOrEqual(2);
  expect(optionsAlignment.toggleRightDelta).toBeLessThanOrEqual(2);
  expect(optionsAlignment.toggleAfterRemember).toBe(true);
  const secondShell = page.locator(
    "#mobile-auth-password-field .mobile-auth-input-shell",
  );
  const frameBefore = await secondShell.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return {
      width: rect.width,
      height: rect.height,
      borderRadius: style.borderRadius,
      borderColor: style.borderColor,
      backgroundColor: style.backgroundColor,
    };
  });
  await codeModeButton.click();
  await expect(
    gate.getByLabel("账号 / 手机号 / 邮箱", { exact: true }),
  ).toBeVisible();
  await expect(gate.getByLabel("验证码", { exact: true })).toBeVisible();
  await expect(gate.getByRole("button", { name: "获取验证码" })).toBeVisible();
  await expect(
    page.locator("#mobile-auth-second-label"),
  ).toHaveText("验证码");
  const frameAfter = await secondShell.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return {
      width: rect.width,
      height: rect.height,
      borderRadius: style.borderRadius,
      borderColor: style.borderColor,
      backgroundColor: style.backgroundColor,
    };
  });
  expect(frameAfter).toEqual(frameBefore);
  await expect(page.locator("#mobile-login-feedback")).toHaveText("");
  await expect(codeModeButton).toHaveText("验证码");
  await codeModeButton.click();
  await expect(
    gate.getByLabel("账号 / 手机号 / 邮箱", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("#mobile-auth-second-label")).toHaveText("密码");
  await gate
    .getByLabel("账号 / 手机号 / 邮箱", { exact: true })
    .fill("demo");
  await gate.getByRole("button", { name: "进入千变" }).click();
  await expect(page.locator("#mobile-login-feedback")).toHaveText(
    "请输入密码",
  );
  await gate.getByLabel("密码", { exact: true }).fill("admin123");
  await expect(page.locator("#mobile-login-feedback")).toHaveText("");
  const submitRadius = await gate
    .getByRole("button", { name: "进入千变" })
    .evaluate((node) => Number.parseFloat(getComputedStyle(node).borderRadius));
  expect(submitRadius).toBeGreaterThanOrEqual(27);
  const controlRadii = await page.evaluate(() => ({
    input: Number.parseFloat(
      getComputedStyle(document.querySelector(".mobile-auth-input-shell"))
        .borderRadius,
    ),
    modeChoice: Number.parseFloat(
      getComputedStyle(
        document.querySelector(".mobile-auth-mode-choice button:not([hidden])"),
      ).borderRadius,
    ),
  }));
  expect(controlRadii.input).toBeGreaterThanOrEqual(27);
  expect(controlRadii.modeChoice).toBe(0);
  await gate.getByRole("button", { name: "暂不登录，直接进入" }).click();

  const loginPrompt = page.locator(
    ".mobile-login-entry",
  );
  await expect(gate).toBeHidden();
  await expect(page.locator(".app-shell")).not.toHaveAttribute("inert", "");
  await expect(loginPrompt).toBeVisible();
  await expect(loginPrompt).toContainText("立即登录，解锁更多功能");
  await expect(page.locator(".icp-footer")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(
    "湘ICP备2026043985号-3",
  );
  await expect(loginPrompt.locator("svg")).toHaveCount(1);
  await expect(
    page.locator(".affinity-reminder-card.is-login-prompt"),
  ).toHaveCount(0);
  const loginEntryStyle = await loginPrompt.evaluate((node) => {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    const ring = node
      .closest(".top-progress-wrap")
      .querySelector(".top-progress-cluster")
      .getBoundingClientRect();
    return {
      topGap: rect.top - ring.bottom,
      borderWidth: style.borderWidth,
      backgroundColor: style.backgroundColor,
      backgroundImage: style.backgroundImage,
      boxShadow: style.boxShadow,
      color: style.color,
    };
  });
  expect(loginEntryStyle.topGap).toBeGreaterThanOrEqual(10);
  expect(loginEntryStyle.borderWidth).toBe("0px");
  expect(loginEntryStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(loginEntryStyle.backgroundImage).toBe("none");
  expect(loginEntryStyle.boxShadow).toBe("none");
  expect(loginEntryStyle.color).toBe("rgb(66, 103, 213)");

  const methodSheet = page.locator(".mobile-login-method-sheet");
  const leaveGuestGate = async () => {
    await gate.getByRole("button", { name: "暂不登录，直接进入" }).click();
    await expect(gate).toBeHidden();
  };
  const closeMethodSheet = async () => {
    await page
      .locator(".mobile-login-method-scrim")
      .click({ position: { x: 20, y: 100 } });
    await expect(methodSheet).toBeHidden();
  };
  const guestDock = page.locator(".mobile-onboarding-chat-dock");
  await expect(guestDock).toBeVisible();
  await expect(guestDock.locator(".mobile-onboarding-chat-row")).toHaveCount(2);
  await expect(
    guestDock.locator(".mobile-onboarding-chat-chip:not(.is-clone)"),
  ).toContainText([
    "帮我发布专业资料",
    "帮我找上门服务",
    "帮我认识新朋友",
    "帮我完善个人资料",
    "帮我找份兼职",
    "算一下我的八字",
    "算一下我的姻缘",
    "给我整理每日理财",
  ]);
  await guestDock
    .getByRole("button", { name: "帮我发布专业资料" })
    .click();
  await expect(methodSheet).toBeVisible();
  await expect(guestDock).toBeHidden();
  await expect(page.locator(".user-message")).toHaveCount(0);
  await expect(page.locator(".mobile-onboarding-card")).toHaveCount(0);
  await closeMethodSheet();
  const chatInput = page.locator("#chat-input");
  await expect(chatInput).not.toHaveAttribute("readonly", "");
  await expect(chatInput).not.toHaveAttribute("aria-disabled", "true");
  await expect(chatInput).toHaveAttribute("placeholder", "发消息给千变");
  await expect(
    page.getByRole("button", { name: "登录后查看对话" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "登录后查看对话" })
    .click();
  await expect(methodSheet).toBeVisible();
  await expect(gate).toBeHidden();
  await expect(page.locator(".history-screen, .main-nav-screen")).toHaveCount(
    0,
  );
  await closeMethodSheet();

  await page
    .getByRole("button", { name: "登录后查看契合度和积分" })
    .click();
  await expect(methodSheet).toBeVisible();
  await expect(gate).toBeHidden();
  await expect(page.locator(".affinity-popover")).toHaveCount(0);
  await closeMethodSheet();

  await chatInput.fill("游客可以先输入");
  await expect(chatInput).toHaveValue("游客可以先输入");
  await expect(
    page.getByRole("button", { name: "登录后发送" }),
  ).toHaveCSS("background-color", "rgb(17, 17, 17)");
  await page.getByRole("button", { name: "登录后发送" }).click();
  await expect(methodSheet).toBeVisible();
  await expect(gate).toBeHidden();
  await expect(page.locator(".user-message")).toHaveCount(0);
  await expect(page.locator("#chat-input")).toHaveValue("游客可以先输入");
  await closeMethodSheet();

  await chatInput.click();
  await expect(gate).toBeHidden();
  await expect(chatInput).toBeFocused();
  await chatInput.press("Enter");
  await expect(methodSheet).toBeVisible();
  await expect(gate).toBeHidden();
  await closeMethodSheet();

  await loginPrompt.click();
  await expect(gate).toBeVisible();
  await expect(methodSheet).toHaveCount(0);
  const activeLoginUrl = new URL(page.url());
  expect(activeLoginUrl.searchParams.get("auth")).toBe("1");
  expect(activeLoginUrl.hash).toBe("#/login");

  await page
    .getByRole("button", { name: "验证码", exact: true })
    .click();
  await page
    .getByLabel("账号 / 手机号 / 邮箱", { exact: true })
    .fill("13800001234");
  await page.getByLabel("验证码", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "进入千变" }).click();
  await expect(gate).toBeHidden({ timeout: 10000 });
  await expect(page.locator("#chat-input")).not.toHaveAttribute(
    "readonly",
    "",
  );
  await expect(page.locator("#chat-input")).toHaveAttribute(
    "placeholder",
    "发消息给千变",
  );
  await expect(
    page.getByRole("button", { name: "对话目录" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /查看 Agent 契合度/ })
    .click();
  await expect(page.locator(".affinity-popover")).toBeVisible();
  await page
    .getByRole("button", { name: "关闭契合度窗口" })
    .click({ position: { x: 4, y: 4 } });
  await expect(page.locator(".affinity-popover")).toHaveCount(0);
  await page.getByRole("button", { name: "对话目录" }).click();
  await expect(page.locator(".history-screen")).toBeVisible();
  const historyScroll = await page.locator(".history-list").evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      scrollbarWidth: style.scrollbarWidth,
      overflowY: style.overflowY,
      scrollHeight: node.scrollHeight,
      clientHeight: node.clientHeight,
    };
  });
  expect(historyScroll.scrollbarWidth).toBe("none");
  expect(historyScroll.overflowY).toBe("auto");
  expect(historyScroll.scrollHeight).toBeGreaterThan(
    historyScroll.clientHeight,
  );
  await page.waitForTimeout(350);
  const historyDockLayout = await page.evaluate(() => {
    const root = document.getElementById("mobile-onboarding-root");
    const dock = document
      .querySelector(".mobile-onboarding-chat-dock")
      .getBoundingClientRect();
    const history = document
      .querySelector(".history-screen")
      .getBoundingClientRect();
    const leftStack = document.elementsFromPoint(200, 800);
    const rightStack = document.elementsFromPoint(400, 800);
    return {
      dockRight: dock.right,
      historyRight: history.right,
      parentId: root.parentElement?.id || "",
      rootZ: Number(getComputedStyle(root).zIndex),
      historyZ: Number(
        getComputedStyle(document.querySelector(".history-screen")).zIndex,
      ),
      historyBeforeDockLeft:
        leftStack.findIndex((node) => node.closest(".history-screen")) >= 0 &&
        leftStack.findIndex((node) =>
          node.closest(".mobile-onboarding-chat-dock"),
        ) >
          leftStack.findIndex((node) => node.closest(".history-screen")),
      dockVisibleOnRight: rightStack.some((node) =>
        node.closest(".mobile-onboarding-chat-dock"),
      ),
    };
  });
  expect(historyDockLayout.parentId).toBe("phone-screen");
  expect(historyDockLayout.rootZ).toBeLessThan(historyDockLayout.historyZ);
  expect(historyDockLayout.historyBeforeDockLeft).toBe(true);
  expect(historyDockLayout.dockVisibleOnRight).toBe(true);
  expect(historyDockLayout.dockRight).toBeGreaterThan(
    historyDockLayout.historyRight,
  );
  const historyDockScroll = async () =>
    page
      .locator(".mobile-onboarding-chat-row")
      .evaluateAll((rows) => rows.map((row) => row.scrollLeft));
  const dockScrollBefore = await historyDockScroll();
  await page.waitForTimeout(500);
  const dockScrollAfter = await historyDockScroll();
  expect(
    dockScrollAfter.every(
      (position, index) =>
        Math.abs(position - dockScrollBefore[index]) > 2,
    ),
  ).toBe(true);
  await page
    .locator(".history-scrim")
    .click({ position: { x: 400, y: 100 } });
  await expect(page.locator(".history-screen")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.getElementById("mobile-onboarding-root")
            .parentElement?.id === "phone-screen",
      ),
    )
    .toBe(true);

  await page.evaluate(() => {
    location.hash = "/settings";
  });
  await expect(page.locator(".settings-page")).toBeVisible();
  const settingsLayout = await page.evaluate(() => {
    const row = document.querySelector(
      ".settings-page .phone-row:has(.phone-segment)",
    );
    const segment = row.querySelector(".phone-segment");
    const rowRect = row.getBoundingClientRect();
    const segmentRect = segment.getBoundingClientRect();
    const buttons = Array.from(segment.querySelectorAll("button")).map(
      (button) => button.getBoundingClientRect().width,
    );
    const description = row
      .querySelector(".phone-row-description")
      .getBoundingClientRect();
    const select = document.querySelector(
      ".settings-page .phone-row-select",
    );
    return {
      segmentInside:
        segmentRect.left >= rowRect.left &&
        segmentRect.right <= rowRect.right,
      buttonWidthDelta: Math.max(...buttons) - Math.min(...buttons),
      descriptionHeight: description.height,
      selectRadius: getComputedStyle(select).borderRadius,
    };
  });
  expect(settingsLayout.segmentInside).toBe(true);
  expect(settingsLayout.buttonWidthDelta).toBeLessThanOrEqual(1);
  expect(settingsLayout.descriptionHeight).toBeLessThanOrEqual(20);
  expect(settingsLayout.selectRadius).toBe("999px");
  await page
    .getByRole("button", { name: "始终语音", exact: true })
    .click();
  await expect(page.locator(".desktop-toast, .phone-toast")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() =>
        localStorage.getItem("qianbian-voice-reply-mode"),
      ),
    )
    .toBe("always");
  await page
    .getByRole("button", { name: /ICP备案信息/ })
    .click();
  const registrationPage = page.locator(".registration-page");
  await expect(registrationPage).toBeVisible();
  await expect(registrationPage).toContainText("湘ICP备2026043985号-3");
  const beianLink = registrationPage.getByRole("link", {
    name: /工信部备案查询/,
  });
  await expect(beianLink).toHaveAttribute(
    "href",
    "https://beian.miit.gov.cn/",
  );

  await page.evaluate(() => {
    location.hash = "/account";
  });
  await page.locator('[data-action="logout"]').click();

  await expect(gate).toBeHidden();
  await expect(page.locator(".app-shell")).not.toHaveAttribute("inert", "");
  await expect(page).not.toHaveURL(/[?&]auth=1(?:&|#)/);
  await expect(loginPrompt).toBeVisible();
  await expect(page.locator("#chat-input")).not.toHaveAttribute(
    "readonly",
    "",
  );
  await page.locator("#chat-input").fill("退出后仍可输入");
  await expect(page.locator("#chat-input")).toHaveValue("退出后仍可输入");
  await expect(
    page.getByRole("button", { name: "登录后查看对话" }),
  ).toBeVisible();
});

test("login route paints before the previous workspace on refresh", async ({
  page,
}) => {
  await page.context().addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  const loginUrl = new URL(mobileUrl);
  loginUrl.searchParams.set("auth", "1");
  loginUrl.hash = "/login";

  await page.route("**/version.json", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  await page.route("**/mobile-login.js*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto(loginUrl.href, { waitUntil: "commit" });
  await page.waitForSelector("#app-shell", { state: "attached" });

  const firstPaint = await page.evaluate(() => {
    const shell = document.getElementById("app-shell");
    const gate = document.getElementById("mobile-login-gate");
    const intro = document.querySelector(".mobile-auth-intro");
    const secureBadge = document.querySelector(".mobile-auth-secure");
    const passwordInput = document.getElementById("mobile-login-password");
    const codeInput = document.getElementById("mobile-login-code");
    const secondLabel = document.getElementById("mobile-auth-second-label");
    return {
      pending: document.documentElement.classList.contains(
        "mobile-login-pending",
      ),
      shellVisibility: getComputedStyle(shell).visibility,
      gateHidden: gate.hidden,
      introDisplay: getComputedStyle(intro).display,
      secureBadgeDisplay: getComputedStyle(secureBadge).display,
      passwordInputHidden: passwordInput.hidden,
      codeInputHidden: codeInput.hidden,
      secondLabel: secondLabel.textContent.trim(),
    };
  });
  expect(firstPaint.pending).toBe(true);
  expect(firstPaint.shellVisibility).toBe("hidden");
  expect(firstPaint.gateHidden).toBe(false);
  expect(firstPaint.introDisplay).toBe("none");
  expect(firstPaint.secureBadgeDisplay).toBe("none");
  expect(firstPaint.passwordInputHidden).toBe(false);
  expect(firstPaint.codeInputHidden).toBe(true);
  expect(firstPaint.secondLabel).toBe("密码");

  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("#mobile-login-gate")).toBeVisible();
  await expect(page.locator(".app-shell")).toHaveAttribute("inert", "");
});

test("official page keeps filing information out of public footer", async ({
  page,
}) => {
  const officialUrl = new URL("official.html", mobileUrl);
  await page.goto(officialUrl.href, { waitUntil: "domcontentloaded" });

  const footer = page.locator(".site-footer");
  await expect(footer).toBeVisible();
  await expect(footer).not.toContainText("湘ICP备2026043985号-3");
  await expect(
    page.locator('a[href*="beian.miit.gov.cn"]'),
  ).toHaveCount(0);
});

test("history drawer follows a held touch drag before release", async ({
  page,
}) => {
  await page.context().addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("qianbian-mobile-auth", "true");
    localStorage.setItem(
      "qianbian-mobile-profile",
      JSON.stringify({
        accountId: "drawer-drag-test",
        nickname: "用户",
        loggedIn: true,
        authMode: "demo",
      }),
    );
  });
  await page.route("**/version.json", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  await page.goto(mobileUrl, { waitUntil: "domcontentloaded" });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.getElementById("mobile-onboarding-root")
            ?.parentElement?.id,
      ),
    )
    .toBe("phone-screen");
  await page.evaluate(() => {
    globalThis.__featureDockNode = document.querySelector(
      ".mobile-onboarding-chat-dock",
    );
  });

  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: 70, y: 480, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(600);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: 170, y: 482, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await expect(page.locator(".history-screen")).toHaveCount(1);
  const duringDrag = await page.locator(".history-screen").evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return {
      left: rect.left,
      width: rect.width,
      transform: getComputedStyle(node).transform,
    };
  });
  expect(duringDrag.left).toBeGreaterThan(-duringDrag.width);
  expect(duringDrag.left).toBeLessThan(-20);
  expect(duringDrag.transform).not.toBe("none");
  const duringDragStability = await page.evaluate(() => ({
    sameDock:
      globalThis.__featureDockNode ===
      document.querySelector(".mobile-onboarding-chat-dock"),
    parentId:
      document.getElementById("mobile-onboarding-root")?.parentElement?.id,
  }));
  expect(duringDragStability.sameDock).toBe(true);
  expect(duringDragStability.parentId).toBe("phone-screen");
  await page.evaluate(() => {
    globalThis.__historyOverlayNode = document.querySelector(
      ".history-screen",
    );
  });

  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: 330, y: 484, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() =>
      page.locator(".history-screen").evaluate((node) => {
        return node.getBoundingClientRect().left;
      }),
    )
    .toBeGreaterThanOrEqual(-1);
  const afterReleaseStability = await page.evaluate(() => ({
    sameOverlay:
      globalThis.__historyOverlayNode ===
      document.querySelector(".history-screen"),
    sameDock:
      globalThis.__featureDockNode ===
      document.querySelector(".mobile-onboarding-chat-dock"),
  }));
  expect(afterReleaseStability.sameOverlay).toBe(true);
  expect(afterReleaseStability.sameDock).toBe(true);
  await page.locator("#history-search-input").fill("算一下我的八字");
  await expect(page.locator(".history-session-row:visible")).toHaveCount(1);
  const dockPositions = () =>
    page.locator(".mobile-onboarding-chat-row").evaluateAll((rows) =>
      rows.map((row) => ({
        scrollLeft: row.scrollLeft,
        width:
          row
            .querySelector(".mobile-onboarding-chat-group")
            ?.getBoundingClientRect().width || 0,
      })),
    );
  const beforeClose = await dockPositions();
  await page
    .locator(".history-scrim")
    .click({ position: { x: 400, y: 150 } });
  await expect(page.locator(".history-screen")).toHaveCount(0);
  await page.waitForTimeout(100);
  const afterClose = await dockPositions();
  for (let index = 0; index < afterClose.length; index += 1) {
    const rawDelta = Math.abs(
      afterClose[index].scrollLeft - beforeClose[index].scrollLeft,
    );
    const delta = Math.min(
      rawDelta,
      beforeClose[index].width - rawDelta,
    );
    expect(delta).toBeLessThanOrEqual(12);
  }
});
