const path = require("node:path");
const { test, expect } = require("@playwright/test");

const mobileUrl = `file:///${path
  .resolve(__dirname, "..", "index.html")
  .replaceAll("\\", "/")}?mobile=1#/home`;

test.use({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true });

test("hold-to-talk bubble expands and exposes cancel / transcribe zones", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.Capacitor = {
      Plugins: {
        VoiceNote: {
          start: async () => ({}),
          stop: async () => ({
            base64: "",
            mimeType: "audio/mp4",
            durationMs: 1500,
          }),
          cancel: async () => ({}),
        },
        VoiceChat: {},
      },
    };
  });
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);

  const hint = page.locator("[data-composer-hold]");
  await expect(hint).toBeVisible();
  const box = await hint.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await expect(page.locator(".voice-note-card")).toBeVisible();
  const compact = await page.locator(".voice-note-card").boundingBox();

  await page.mouse.move(x, y - 110, { steps: 8 });
  await expect(page.locator(".voice-note-choices")).toHaveCSS("opacity", "1");
  const expanded = await page.locator(".voice-note-card").boundingBox();
  expect(expanded.width).toBeGreaterThan(compact.width + 40);

  await expect(page.locator('[data-choice="cancel"]')).toBeVisible();
  await expect(page.locator('[data-choice="transcribe"]')).toBeVisible();

  await page.mouse.move(x + 90, y - 120, { steps: 6 });
  await expect(page.locator('[data-choice="transcribe"]')).toHaveClass(
    /is-active/,
  );
  await page.mouse.up();
});

test("touch drag keeps the voice gesture alive and selects transcribe", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.Capacitor = {
      Plugins: {
        VoiceNote: {
          start: async () => ({}),
          stop: async () => ({
            base64: "",
            mimeType: "audio/mp4",
            durationMs: 1500,
          }),
          cancel: async () => ({}),
        },
        VoiceChat: {},
      },
    };
  });
  await page.goto(mobileUrl);
  await page.waitForFunction(() => window.__qianbianMobileBackend?.ready);
  const box = await page.locator("[data-composer-hold]").boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, tx, ty) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        type === "touchEnd"
          ? []
          : [{ x: tx, y: ty, radiusX: 2, radiusY: 2, force: 1, id: 1 }],
    });

  await touch("touchStart", x, y);
  await expect(page.locator(".voice-note-card")).toBeVisible();
  await touch("touchMove", x, y - 100);
  await expect(page.locator(".voice-note-choices")).toHaveCSS("opacity", "1");
  await touch("touchMove", x + 80, y - 110);
  await expect(page.locator('[data-choice="transcribe"]')).toHaveClass(
    /is-active/,
  );
  await touch("touchEnd", x + 80, y - 110);
});
