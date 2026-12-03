const path = require("node:path");
const { test, expect } = require("@playwright/test");

const mobileUrl = `file:///${path
  .resolve(__dirname, "..", "index.html")
  .replaceAll("\\", "/")}#/home`;

test.use({
  viewport: { width: 393, height: 852 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 3,
});

async function holdTouch(page, moves = []) {
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: 196, y: 320, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(650);
  for (const [x, y] of moves) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        { x, y, radiusX: 2, radiusY: 2, force: 1, id: 1 },
      ],
    });
    await page.waitForTimeout(80);
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(300);
}

test("long press with small finger drift does not open side panels", async ({
  page,
}) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  await holdTouch(page, [
    [214, 321],
    [198, 321],
    [214, 322],
  ]);

  await expect(page.locator(".main-nav-screen")).toHaveCount(0);
  await expect(page.locator(".history-screen")).toHaveCount(0);
});

test("long press does not leave the mobile interface text-selected", async ({
  page,
}) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  await holdTouch(page);

  const selection = await page.evaluate(() => ({
    ranges: window.getSelection()?.rangeCount || 0,
    text: window.getSelection()?.toString() || "",
  }));
  expect(selection).toEqual({ ranges: 0, text: "" });
});

test("fast horizontal swipe still opens history", async ({ page }) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: 196, y: 600, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(50);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: 312, y: 602, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(50);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(320);

  await expect(page.locator(".history-screen")).toHaveCount(1);
});

test("horizontal swipe settles fully open without replaying animation", async ({
  page,
}) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: 196, y: 600, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(50);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: 312, y: 602, radiusX: 2, radiusY: 2, force: 1, id: 1 },
    ],
  });
  await page.waitForTimeout(50);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(650);

  const settled = await page.locator(".history-screen").evaluate((element) => ({
    transform: getComputedStyle(element).transform,
    animations: element
      .getAnimations()
      .map((animation) => animation.animationName)
      .filter(Boolean),
  }));
  expect(settled.transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
  expect(settled.animations).not.toContain("history-in");
});

test("swipe back closes skill space and history", async ({ page }) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  const swipe = (targetSelector, fromX, toX) =>
    page.evaluate(
      ({ targetSelector, fromX, toX }) => {
        const target = document.querySelector(targetSelector);
        const make = (type, x, buttons) =>
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 7,
            pointerType: "touch",
            button: 0,
            buttons,
            clientX: x,
            clientY: 420,
          });
        target.dispatchEvent(make("pointerdown", fromX, 1));
        window.dispatchEvent(make("pointermove", toX, 1));
        window.dispatchEvent(make("pointerup", toX, 0));
      },
      { targetSelector, fromX, toX },
    );

  await page.locator('[data-action="open-main-nav"]').first().click();
  await expect(page.locator(".main-nav-screen")).toBeVisible();
  await swipe(".main-nav-screen button", 100, 300);
  await expect(page.locator(".main-nav-screen")).toHaveCount(0);

  await page.waitForTimeout(500);
  await page.locator('[data-action="open-history"]').first().click();
  await expect(page.locator(".history-screen")).toBeVisible();
  await swipe(".history-screen", 300, 100);
  await expect(page.locator(".history-screen")).toHaveCount(0);
});

test("web back handler closes overlays and returns home before exiting", async ({
  page,
}) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);
  await page.locator('[data-action="open-main-nav"]').first().click();
  await expect(page.locator(".main-nav-screen")).toBeVisible();
  expect(await page.evaluate(() => window.QianbianHandleBack())).toBe(true);
  await expect(page.locator(".main-nav-screen")).toHaveCount(0);
  expect(await page.evaluate(() => window.QianbianHandleBack())).toBe(true);
  expect(await page.evaluate(() => window.QianbianHandleBack())).toBe(false);
});

test("touch swipe back works from overlay content", async ({ page }) => {
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);
  const cdp = await page.context().newCDPSession(page);
  const touchSwipe = async (fromX, fromY, toX) => {
    const point = (x) => [{ x, y: fromY, radiusX: 2, radiusY: 2, force: 1, id: 2 }];
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: point(fromX),
    });
    for (let i = 1; i <= 6; i += 1) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: point(fromX + ((toX - fromX) * i) / 6),
      });
      await page.waitForTimeout(20);
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await page.waitForTimeout(350);
  };

  await page.locator('[data-action="open-main-nav"]').first().click();
  await expect(page.locator(".main-nav-screen")).toBeVisible();
  await touchSwipe(120, 600, 330);
  await expect(page.locator(".main-nav-screen")).toHaveCount(0);

  await page.locator('[data-action="open-history"]').first().click();
  await expect(page.locator(".history-screen")).toBeVisible();
  await touchSwipe(330, 600, 120);
  await expect(page.locator(".history-screen")).toHaveCount(0);
});
