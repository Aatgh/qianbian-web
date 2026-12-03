const path = require("node:path");
const { test, expect } = require("@playwright/test");

const apiBase = "http://backend.test/api";
const mobileUrl = `file:///${path
  .resolve(__dirname, "..", "index.html")
  .replaceAll("\\", "/")}?mobile=1&api=${encodeURIComponent(apiBase)}#/home`;

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
  "access-control-allow-headers": "content-type",
};

async function mockBackend(page, calls, options = {}) {
  const sessions = options.sessions || [
    {
      sessionId: "23",
      title: "今天的天气",
      updatedAt: "2026-11-23T11:13:55.000+08:00",
    },
  ];
  const resumeItems = options.resumeItems || [
    {
      itemId: "m-1",
      kind: "userMessage",
      text: "今天日照天气怎么样？",
      status: "completed",
      done: true,
    },
    {
      itemId: "m-2",
      kind: "agentMessage",
      text: "日照今天晴，适合出行。",
      status: "completed",
      done: true,
    },
  ];
  await page.route("http://backend.test/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname.replace(/^\/api/, "");
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: corsHeaders });
    }
    calls.push({
      method: request.method(),
      pathname,
      search: url.search,
      body: request.postDataJSON?.() || null,
      rawBody: request.postData(),
    });

    const headers = {
      ...corsHeaders,
      "content-type": "application/json",
    };
    if (pathname === "/health") {
      return route.fulfill({ headers, json: { status: "ok" } });
    }
    if (pathname === "/environments") {
      return route.fulfill({
        headers,
        json: {
          environments: [
            {
              id: "local",
              name: "本机工作区",
              kind: "local",
              status: "ready",
              detail: "在当前电脑执行",
            },
            {
              id: "cloud",
              name: "云电脑",
              kind: "cloud",
              status: "not_configured",
              detail: "需要配置远程云主机",
            },
          ],
        },
      });
    }
    if (pathname === "/affinity") {
      return route.fulfill({
        headers,
        json: {
          score: 80,
          autoScore: 80,
          calibration: 50,
          band: "高度拟人",
          components: { M: 100, E: 100, F: 100, A: 100, T: 14 },
        },
      });
    }
    if (pathname === "/sessions") {
      return route.fulfill({
        headers,
        json: { sessions },
      });
    }
    if (pathname === "/models") {
      return route.fulfill({
        headers,
        json: {
          models: [
            { modelId: "2", label: "DeepSeek Chat", isDefault: true },
          ],
        },
      });
    }
    if (pathname === "/skills" && url.searchParams.get("scope") === "market") {
      return route.fulfill({
        headers,
        json: {
          skills: [
            {
              id: 7,
              name: "weather-helper",
              displayName: "天气助手",
              description: "查询真实天气，并根据出行场景整理建议。",
              category: "生活",
              installed: true,
              enabled: true,
            },
          ],
        },
      });
    }
    if (pathname === "/skills" && url.searchParams.get("scope") === "installed") {
      return route.fulfill({
        headers,
        json: {
          skills: [
            {
              id: 7,
              name: "weather-helper",
              displayName: "天气助手",
              description: "查询真实天气，并根据出行场景整理建议。",
              category: "生活",
              installed: true,
              enabled: true,
            },
          ],
        },
      });
    }
    if (pathname === "/memory" && request.method() === "GET") {
      return route.fulfill({
        headers,
        json: [
          { id: 1, kind: "fact", content: "用户生日是 1996 年 1 月 28 日。", pinned: "1", createTime: "2026-11-20T08:00:00+08:00" },
          { id: 2, kind: "preference", content: "喜欢直接一点的回答。", pinned: "0", createTime: "2026-11-21T08:00:00+08:00" },
        ],
      });
    }
    if (pathname === "/memory" && request.method() === "POST") {
      return route.fulfill({ headers, json: { id: 9, kind: "fact", content: "喜欢晨跑", pinned: "0" } });
    }
    if (/^\/memory\/\d+$/.test(pathname)) {
      return route.fulfill({ headers, json: { ok: true } });
    }
    if (pathname === "/skills/mine") {
      return route.fulfill({ headers, json: { skills: [] } });
    }
    if (pathname === "/session/start") {
      return route.fulfill({
        headers,
        json: {
          session: {
            sessionId: "24",
            title: "新对话",
            updatedAt: "2026-11-23T12:00:00.000+08:00",
          },
          viewCursor: "0",
          modelId: "2",
          history: { mode: "inline", items: [] },
        },
      });
    }
    if (pathname === "/session/resume") {
      return route.fulfill({
        headers,
        json: {
          session: {
            sessionId: "23",
            title: "今天的天气",
            updatedAt: "2026-11-23T11:13:55.000+08:00",
          },
          history: {
            mode: "inline",
            items: resumeItems,
          },
          pendingRequests: [],
        },
      });
    }
    if (/^\/sessions\/\d+$/.test(pathname) && request.method() === "DELETE") {
      return route.fulfill({ headers, json: { ok: true } });
    }
    if (pathname === "/turn") {
      return route.fulfill({
        headers,
        json: {
          commandId: "bridge",
          disposition: "started",
          status: "accepted",
          turnId: "turn-1",
        },
      });
    }
    if (pathname === "/approval/decide" || pathname === "/input/answer") {
      return route.fulfill({ headers, json: { ok: true } });
    }
    if (pathname === "/voice/tts") {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return route.fulfill({
        headers,
        json: {
          audioBase64:
            "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA",
          mimeType: "audio/mpeg",
          durationMs: 1600,
        },
      });
    }
    if (pathname === "/uploads" && request.method() === "POST") {
      return route.fulfill({
        headers,
        json: {
          id: "u1",
          url: `${apiBase}/uploads/u1.png`,
          name: "photo.png",
          mimeType: "image/png",
          size: 68,
          description: "一只橘猫趴在窗台上。",
        },
      });
    }
    if (pathname === "/upcoming") {
      return route.fulfill({
        headers,
        json: options.upcoming || { reminders: [], tasks: [] },
      });
    }
    if (pathname === "/events") {
      return route.fulfill({
        status: 200,
        headers: {
          ...corsHeaders,
          "content-type": "text/event-stream",
        },
        body: 'event: status\ndata: {"connected":true,"mock":false}\n\n',
      });
    }
    return route.fulfill({ headers, json: {} });
  });
}

async function waitForMobileBackend(page) {
  await page.waitForFunction(
    () => window.__qianbianMobileBackend?.ready === true,
    null,
    { timeout: 5000 },
  );
}

test("mobile hydrates backend sessions, skills and streamed replies", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  expect(await page.evaluate(() => Boolean(window.QianbianApi))).toBe(true);
  expect(
    await page.evaluate(() =>
      window.APP_DATA.pages["plugin-market"].marketItems.map(
        (skill) => skill.name,
      ),
    ),
  ).toContain("天气助手");

  await page.locator('[data-action="open-history"]').click();
  await expect(page.locator("#mobile-environment-select")).toHaveValue("local");
  await expect(
    page.locator('#mobile-environment-select option[value="cloud"]'),
  ).toBeDisabled();
  await expect(page.locator(".history-session").first()).toContainText(
    "今天的天气",
  );
  await page
    .locator('[data-action="close-history"]')
    .dispatchEvent("click");
  await expect(page.locator(".history-screen")).toHaveCount(0);

  await page.locator("#chat-input").fill("今天日照天气怎么样？");
  await page.locator('[data-action="send-message"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/start"))
    .toBeTruthy();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/turn"))
    .toBeTruthy();

  const turn = calls.find((call) => call.pathname === "/turn");
  expect(turn.body).toMatchObject({
    sessionId: "24",
    text: "今天日照天气怎么样？",
    modelId: "2",
    executionTarget: "local",
  });
  expect(calls.find((call) => call.pathname === "/session/start").body)
    .toMatchObject({ executionTarget: "local" });

  await page.evaluate(() => {
    const backend = window.__qianbianMobileBackend;
    backend.handleEvent("item/started", {
      item: {
        itemId: "m-2",
        kind: "agentMessage",
        text: "",
        status: "inProgress",
        done: false,
      },
    });
    backend.handleEvent("item/delta", {
      itemId: "m-2",
      field: "text",
      delta: "日照今天晴，",
    });
    backend.handleEvent("item/completed", {
      item: {
        itemId: "m-2",
        kind: "agentMessage",
        text: "日照今天晴，适合出行。",
        status: "completed",
        done: true,
      },
    });
    backend.handleEvent("turn/completed", {
      sessionId: "24",
      turnId: "turn-1",
      terminal: "completed",
    });
  });

  await expect(page.locator(".assistant-message")).toContainText(
    "日照今天晴，适合出行。",
  );
});

test("mobile environment control sits beside history settings", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await expect(page.locator(".history-screen")).toBeVisible();
  await page.waitForTimeout(450);

  const environment = page.locator(".history-footer #mobile-environment-select");
  await expect(environment).toBeVisible();
  await expect(environment).toHaveValue("local");
  await expect(
    page.locator(".unified-conversation-nav #mobile-environment-select"),
  ).toHaveCount(0);
  await expect(page.locator(".phone-composer #mobile-environment-select")).toHaveCount(
    0,
  );

  const geometry = await page.evaluate(() => {
    const environmentSelect = document.querySelector(
      ".history-footer #mobile-environment-select",
    );
    const environment = environmentSelect?.closest(".history-environment");
    const action = document.querySelector(".history-settings-trigger");
    const environmentBox = environment?.getBoundingClientRect();
    const actionBox = action?.getBoundingClientRect();
    return {
      environmentRight: environmentBox?.right ?? NaN,
      environmentCenter: environmentBox
        ? environmentBox.top + environmentBox.height / 2
        : NaN,
      actionLeft: actionBox?.left ?? NaN,
      actionCenter: actionBox
        ? actionBox.top + actionBox.height / 2
        : NaN,
      footerRight: document
        .querySelector(".history-footer")
        ?.getBoundingClientRect().right ?? NaN,
      actionRight: actionBox?.right ?? NaN,
    };
  });
  expect(geometry.environmentRight).toBeLessThan(geometry.actionLeft);
  expect(geometry.actionLeft - geometry.environmentRight).toBeLessThan(12);
  expect(
    Math.abs(geometry.environmentCenter - geometry.actionCenter),
  ).toBeLessThan(1);
  expect(geometry.actionRight).toBeLessThanOrEqual(geometry.footerRight);

  await page.setViewportSize({ width: 360, height: 780 });
  await page.waitForTimeout(250);
  const compactGeometry = await page.evaluate(() => {
    const environment = document
      .querySelector(".history-footer #mobile-environment-select")
      ?.closest(".history-environment")
      ?.getBoundingClientRect();
    const settings = document
      .querySelector(".history-settings-trigger")
      ?.getBoundingClientRect();
    return {
      environmentRight: environment?.right ?? NaN,
      settingsLeft: settings?.left ?? NaN,
    };
  });
  expect(compactGeometry.environmentRight).toBeLessThan(
    compactGeometry.settingsLeft,
  );
});

test("mobile publish action sits in skill space content", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page
    .locator('.unified-conversation-nav [data-action="open-main-nav"]')
    .click();

  const publish = page.locator(".skill-share-fab");
  await expect(publish).toBeVisible();
  await expect(publish).toHaveAttribute("aria-label", "发布技能");
  await expect(publish).toContainText("发布技能");
  await expect(page.locator(".skill-share-pill")).toHaveCount(0);

  const geometry = await page.evaluate(() => {
    const publishButton = document.querySelector(".skill-share-fab");
    const handle = document.querySelector(".main-nav-handle");
    const publishBox = publishButton?.getBoundingClientRect();
    const handleBox = handle?.getBoundingClientRect();
    return {
      position: publishButton
        ? getComputedStyle(publishButton).position
        : "",
      width: publishBox?.width ?? NaN,
      height: publishBox?.height ?? NaN,
      publishBottom: publishBox?.bottom ?? NaN,
      handleTop: handleBox?.top ?? NaN,
    };
  });
  // 发布按钮不再固定悬浮，回到技能空间内容流底部
  expect(geometry.position).toBe("static");
  expect(geometry.width).toBeGreaterThanOrEqual(100);
  expect(geometry.height).toBeGreaterThanOrEqual(44);
  expect(geometry.publishBottom).toBeLessThanOrEqual(geometry.handleTop + 1);

  await publish.click();
  await expect(page.locator(".skill-builder-page")).toBeVisible();
});

test("mobile message copy and quote use real state, and share is removed", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    window.__qianbianMobileBackend.handleEvent("turn/started", {
      turnId: "actions-turn",
    });
    window.__qianbianMobileBackend.handleEvent("item/completed", {
      item: {
        itemId: "actions-answer",
        turnId: "actions-turn",
        kind: "agentMessage",
        text: "可以复制和引用的内容",
        status: "completed",
        done: true,
      },
    });
    window.__copiedText = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () => Promise.reject(new Error("clipboard denied")),
      },
    });
    document.execCommand = (command) => {
      if (command !== "copy") return false;
      window.__copiedText = document.activeElement?.value || "";
      return true;
    };
  });

  const answer = page.locator(".assistant-message").last();
  await expect(answer).toContainText("可以复制和引用的内容");
  await expect(answer.getByRole("button", { name: "分享" })).toHaveCount(0);

  await answer.getByRole("button", { name: "复制" }).click();
  expect(await page.evaluate(() => window.__copiedText)).toBe(
    "可以复制和引用的内容",
  );

  await page.locator("#chat-input").fill("保留输入");
  await answer.getByRole("button", { name: "引用" }).click();
  await expect(page.locator("#chat-input")).toHaveValue("保留输入");
  const quote = page.locator(".mobile-quote-preview");
  await expect(quote).toContainText("可以复制和引用的内容");
  expect(
    await quote.evaluate((element) => {
      const quoteBox = element.getBoundingClientRect();
      const inputBox = document
        .querySelector("#chat-input")
        ?.getBoundingClientRect();
      return inputBox && quoteBox.bottom <= inputBox.top;
    }),
  ).toBe(true);
});

test("mobile ignores backend events from another session", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    const handle = window.__qianbianMobileBackend.handleEvent;
    handle("turn/started", { sessionId: "99", turnId: "foreign-turn" });
    handle("item/completed", {
      sessionId: "99",
      item: {
        itemId: "foreign-answer",
        turnId: "foreign-turn",
        kind: "agentMessage",
        text: "其他会话的内容不应出现",
        status: "completed",
        done: true,
      },
    });
    handle("approval/requested", {
      sessionId: "99",
      approvalId: "foreign-approval",
      toolName: "write_file",
      subject: { summary: "其他会话的审批" },
    });
  });

  await expect(page.getByText("其他会话的内容不应出现")).toHaveCount(0);
  await expect(page.locator(".mobile-backend-approval")).toHaveCount(0);

  await page.evaluate(() => {
    const handle = window.__qianbianMobileBackend.handleEvent;
    handle("turn/started", { sessionId: "23", turnId: "current-turn" });
    handle("item/completed", {
      sessionId: "23",
      item: {
        itemId: "current-answer",
        turnId: "current-turn",
        kind: "agentMessage",
        text: "当前会话的内容正常出现",
        status: "completed",
        done: true,
      },
    });
  });
  await expect(page.getByText("当前会话的内容正常出现")).toBeVisible();
});

test("mobile renders backend approvals and user questions", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();
  await expect(
    page.locator(".mobile-backend-approval"),
  ).toHaveCount(0);

  await page.evaluate(() => {
    window.__qianbianMobileBackend.handleEvent("approval/requested", {
      approvalId: "57",
      sessionId: "23",
      toolName: "write_file",
      subject: {
        summary: "写入天气报告.md",
        path: "D:/workspace/天气报告.md",
      },
      executionTarget: {
        deviceId: "device-7",
        name: "设计笔记本",
        type: "windows",
      },
      riskLevel: "high",
      availableChoices: [
        {
          choiceId: "allow_once",
          label: "允许一次",
          decision: "approved",
          scope: "once",
        },
      ],
      requirementId: { approvalId: "57", sourceIndex: 0 },
    });
  });

  await expect(page.locator(".mobile-backend-approval")).toContainText(
    "写入天气报告.md",
  );
  await expect(page.locator(".mobile-approval-context")).toContainText(
    "设计笔记本",
  );
  await expect(page.locator(".mobile-approval-context")).toContainText(
    "高风险",
  );
  await expect(page.locator(".mobile-approval-context")).toContainText(
    "D:/workspace/天气报告.md",
  );
  await page.locator('[data-mobile-approval-choice="allow_once"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/approval/decide"))
    .toBeTruthy();
  expect(
    calls.find((call) => call.pathname === "/approval/decide").body,
  ).toMatchObject({
    sessionId: "23",
    approvalId: "57",
    choiceId: "allow_once",
    requirementId: { approvalId: "57", sourceIndex: 0 },
  });

  await page.evaluate(() => {
    window.__qianbianMobileBackend.handleEvent("userInput/requested", {
      userInputId: "12",
      sessionId: "23",
      questions: [
        {
          id: "0",
          header: "回答风格",
          question: "请选择回答风格",
          options: [{ label: "简洁" }, { label: "详细" }],
        },
      ],
    });
  });

  await expect(page.locator(".mobile-backend-question")).toContainText(
    "请选择回答风格",
  );
  await page.locator('[data-mobile-input-answer="12"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/input/answer"))
    .toBeTruthy();
  expect(
    calls.find((call) => call.pathname === "/input/answer").body,
  ).toMatchObject({
    sessionId: "23",
    userInputId: "12",
  });
});

test("mobile does not show demo sessions when backend returns none", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls, { sessions: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-action="open-history"]').click();
  await expect(page.locator(".history-session")).toHaveCount(0);
  await expect(page.locator("#history-empty")).toBeVisible();
});

test("mobile page fills the real viewport without simulator chrome", async ({
  page,
}) => {
  const calls = [];
  await page.setViewportSize({ width: 390, height: 844 });
  await mockBackend(page, calls, { sessions: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  const layout = await page.evaluate(() => {
    const screen = document
      .querySelector("#phone-screen")
      .getBoundingClientRect();
    const fit = document.querySelector("#phone-fit").getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      fit: {
        left: fit.left,
        top: fit.top,
        width: fit.width,
        height: fit.height,
      },
      screen: {
        left: screen.left,
        top: screen.top,
        width: screen.width,
        height: screen.height,
      },
      demoChrome: {
        catalog: document.querySelectorAll("#catalog-panel").length,
        inspector: document.querySelectorAll("#inspector-panel").length,
        phoneDevice: document.querySelectorAll(".phone-device").length,
        phoneBezel: document.querySelectorAll(".phone-bezel").length,
      },
      statusBar: getComputedStyle(
        document.querySelector(".phone-statusbar"),
      ).display,
    };
  });

  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport.width);
  expect(layout.fit).toMatchObject({
    left: 0,
    top: 0,
    width: layout.viewport.width,
    height: layout.viewport.height,
  });
  expect(layout.screen).toMatchObject({
    left: 0,
    top: 0,
    width: layout.viewport.width,
    height: layout.viewport.height,
  });
  expect(layout.demoChrome).toEqual({
    catalog: 0,
    inspector: 0,
    phoneDevice: 0,
    phoneBezel: 0,
  });
  expect(layout.statusBar).toBe("none");
});

test("mobile formats backend markdown without allowing unsafe html", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    window.__qianbianMobileBackend.handleEvent("item/completed", {
      item: {
        itemId: "markdown-answer",
        kind: "agentMessage",
        status: "completed",
        done: true,
        text: `\`\`\`markdown
哈尔滨今天天气：

**温度**：-10～-6℃
**天气**：多云

- 穿羽绒服
- 注意路面结冰

[危险链接](javascript:alert(1))
<script>window.__markdownHacked = true</script>
\`\`\``,
      },
    });
  });

  const answer = page.locator(".assistant-message").last();
  await expect(answer.locator(".assistant-text strong").first()).toHaveText(
    "温度",
  );
  await expect(answer.locator("li")).toHaveCount(2);
  await expect(answer.locator("pre")).toHaveCount(0);
  await expect(answer).not.toContainText("**");
  await expect(answer).not.toContainText("```");
  await expect(answer.locator("script")).toHaveCount(0);
  expect(await page.evaluate(() => window.__markdownHacked)).toBeUndefined();
  const unsafeHref = await answer
    .locator("a[href]")
    .evaluateAll((links) =>
      links.some((link) => /^javascript:/i.test(link.getAttribute("href"))),
    );
  expect(unsafeHref).toBe(false);
});

test("mobile groups tool activity by turn above assistant replies", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    const handle = window.__qianbianMobileBackend.handleEvent;
    handle("turn/started", { turnId: "turn-1" });
    handle("item/completed", {
      item: {
        itemId: "user-1",
        turnId: "turn-1",
        kind: "userMessage",
        text: "帮我查怀化天气",
        status: "completed",
      },
    });
    handle("item/completed", {
      item: {
        itemId: "reason-1",
        turnId: "turn-1",
        kind: "reasoning",
        summary: ["确认城市名称"],
        status: "completed",
      },
    });
    handle("item/completed", {
      item: {
        itemId: "tool-1",
        turnId: "turn-1",
        kind: "toolCall",
        tool: "local_weather",
        args: '{"city":"怀化鹤城区"}',
        visibleOutput: "怀化 9°C 小雨",
        status: "completed",
        done: true,
      },
    });
    handle("item/completed", {
      item: {
        itemId: "answer-1",
        turnId: "turn-1",
        kind: "agentMessage",
        text: "怀化明天小雨。",
        status: "completed",
      },
    });
    handle("turn/completed", {
      turnId: "turn-1",
      terminal: "completed",
    });

    handle("turn/started", { turnId: "turn-2" });
    handle("item/completed", {
      item: {
        itemId: "user-2",
        turnId: "turn-2",
        kind: "userMessage",
        text: "再查一次",
        status: "completed",
      },
    });
    handle("item/completed", {
      item: {
        itemId: "tool-2",
        turnId: "turn-2",
        kind: "toolCall",
        tool: "local_weather",
        args: '{"city":"怀化"}',
        visibleOutput: "城市查询失败",
        status: "failed",
        done: true,
      },
    });
    handle("item/completed", {
      item: {
        itemId: "answer-2",
        turnId: "turn-2",
        kind: "agentMessage",
        text: "这次天气工具没有返回结果。",
        status: "completed",
      },
    });
    handle("turn/completed", {
      turnId: "turn-2",
      terminal: "completed",
    });
  });

  const activities = page.locator(".backend-activity");
  await expect(activities).toHaveCount(2);
  await expect(activities.nth(0).locator("summary")).toContainText(
    "调用 1 个工具 · 1 次成功",
  );
  await expect(activities.nth(1).locator("summary")).toContainText(
    "尝试 1 次 · 0 次成功",
  );
  await expect(
    activities.nth(0).locator(".backend-workflow-status strong"),
  ).toBeVisible();
  await expect(
    activities.nth(0).locator(".backend-workflow-status small"),
  ).toContainText("local_weather");
  await expect(activities.nth(0)).not.toHaveAttribute("open");
  await expect(activities.nth(1)).not.toHaveAttribute("open");

  const order = await page.evaluate(() =>
    [...document.querySelectorAll("#chat-messages .backend-activity, #chat-messages .assistant-message")].map(
      (node) => ({
        activity: node.classList.contains("backend-activity"),
        text: node.textContent.replace(/\s+/g, " ").trim(),
      }),
    ),
  );
  expect(order).toHaveLength(4);
  expect(order[0]).toMatchObject({ activity: true });
  expect(order[1]).toMatchObject({ activity: false });
  expect(order[1].text).toContain("怀化明天小雨。");
  expect(order[2]).toMatchObject({ activity: true });
  expect(order[3]).toMatchObject({ activity: false });
  expect(order[3].text).toContain("这次天气工具没有返回结果。");

  await activities.nth(0).locator("summary").click();
  await expect(activities.nth(0)).toContainText("local_weather");
  await expect(activities.nth(0)).toContainText("怀化 9°C 小雨");
  await expect(page.locator(".tool-card")).toHaveCount(0);
});

test("mobile shows a two-line active agent workflow status", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    const handle = window.__qianbianMobileBackend.handleEvent;
    handle("turn/started", { turnId: "live-turn" });
    handle("item/completed", {
      item: {
        itemId: "live-user",
        turnId: "live-turn",
        kind: "userMessage",
        text: "打开页面并检查内容",
        status: "completed",
      },
    });
    handle("item/started", {
      item: {
        itemId: "live-tool",
        turnId: "live-turn",
        kind: "toolCall",
        tool: "browser_navigate",
        args: '{"url":"https://example.com"}',
        status: "inProgress",
        done: false,
      },
    });
  });

  const status = page.locator(".backend-workflow-status").first();
  await expect(status).toHaveAttribute("data-workflow-state", "active");
  await expect(status.locator("strong")).toContainText("正在");
  await expect(status.locator("small")).toContainText("browser_navigate");
  const linePositions = await status.evaluate((element) => {
    const strong = element.querySelector("strong")?.getBoundingClientRect();
    const small = element.querySelector("small")?.getBoundingClientRect();
    return {
      strongTop: strong?.top ?? NaN,
      smallTop: small?.top ?? NaN,
    };
  });
  expect(linePositions.smallTop).toBeGreaterThan(linePositions.strongTop);
});

test("composer input has no colored focus outline", async ({ page }) => {
  await page.goto(mobileUrl);
  await page.waitForSelector("#chat-input");

  const input = page.locator("#chat-input");
  await input.focus();
  const focusStyle = await input.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
    };
  });

  expect(focusStyle).toEqual({
    focusVisible: true,
    outlineStyle: "none",
  });
});

test("mobile streams deltas into the same message node", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await page.evaluate(() => {
    const handle = window.__qianbianMobileBackend.handleEvent;
    handle("turn/started", { turnId: "stream-turn" });
    handle("item/started", {
      item: {
        itemId: "stream-message",
        turnId: "stream-turn",
        kind: "agentMessage",
        text: "",
        status: "inProgress",
        done: false,
      },
    });
  });
  await page.waitForSelector(
    '[data-message-item-id="stream-message"] .assistant-text',
    { state: "attached" },
  );
  await page.evaluate(() => {
    const node = document.querySelector(
      '[data-message-item-id="stream-message"]',
    );
    node.dataset.streamMarker = "stable";
    window.__streamIconCalls = 0;
    window.__streamFrames = [];
    window.__streamOriginalRaf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      window.__streamFrames.push(callback);
      return window.__streamFrames.length;
    };
    const original = window.lucide.createIcons.bind(window.lucide);
    window.lucide.createIcons = (...args) => {
      window.__streamIconCalls += 1;
      return original(...args);
    };
    const handle = window.__qianbianMobileBackend.handleEvent;
    for (const delta of ["你", "好", "，世界"]) {
      handle("item/delta", {
        itemId: "stream-message",
        field: "text",
        delta,
      });
    }
  });
  const beforeFrame = await page.locator(
    '[data-message-item-id="stream-message"] .assistant-text',
  ).textContent();
  expect(beforeFrame.trim()).toBe("");
  await page.evaluate(() => {
    const frames = window.__streamFrames;
    window.__streamFrames = [];
    window.requestAnimationFrame = window.__streamOriginalRaf;
    frames.forEach((callback) => callback(performance.now()));
  });
  await expect(
    page.locator('[data-message-item-id="stream-message"] .assistant-text'),
  ).toContainText("你好，世界");
  expect(
    await page.locator('[data-message-item-id="stream-message"]').getAttribute(
      "data-stream-marker",
    ),
  ).toBe("stable");
  expect(await page.evaluate(() => window.__streamIconCalls)).toBe(0);
});

test("mobile shows ICP footer across app routes", async ({ page }) => {
  await page.goto(mobileUrl);
  const footer = page.locator(".icp-footer");
  await expect(footer).toBeVisible();
  await expect(footer).toHaveText("湘ICP备2026043985号-3");
  await expect(footer).toHaveAttribute(
    "href",
    "https://beian.miit.gov.cn/",
  );
  await expect(footer).toHaveAttribute("target", "_blank");
  await expect(footer).toHaveAttribute("rel", "noopener noreferrer");
});

test("mobile groups messages by real dates and shows createdAt times", async ({
  page,
}) => {
  const calls = [];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(8, 15, 0, 0);
  const today = new Date();
  today.setHours(9, 20, 0, 0);
  await mockBackend(page, calls, {
    resumeItems: [
      {
        itemId: "date-user-1",
        kind: "userMessage",
        text: "昨天的问题",
        createdAt: yesterday.toISOString(),
        status: "completed",
      },
      {
        itemId: "date-agent-1",
        kind: "agentMessage",
        text: "昨天的回答",
        createdAt: new Date(yesterday.getTime() + 60_000).toISOString(),
        status: "completed",
      },
      {
        itemId: "date-user-2",
        kind: "userMessage",
        text: "今天的问题",
        createdAt: today.toISOString(),
        status: "completed",
      },
      {
        itemId: "date-agent-2",
        kind: "agentMessage",
        text: "今天的回答",
        createdAt: new Date(today.getTime() + 60_000).toISOString(),
        status: "completed",
      },
    ],
  });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/session/resume"))
    .toBeTruthy();

  await expect(page.locator(".chat-day")).toHaveText(["昨天", "今天"]);
  await expect(page.locator(".message-time").nth(0)).toHaveText(
    "昨天 08:15",
  );
  await expect(page.locator(".message-time").nth(1)).toHaveText("09:20");
  await expect(page.locator(".assistant-meta").nth(0)).toContainText(
    "昨天 08:16",
  );
  await expect(page.locator(".assistant-meta").nth(1)).toContainText(
    "09:21",
  );
  await expect(page.locator("#chat-messages")).not.toContainText("09:41");
});

test("mobile account page omits fabricated recent activity", async ({ page }) => {
  await page.goto(mobileUrl.replace("#/home", "#/account"));
  await expect(page.locator(".account-login-note")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("最近活动：今天 09:41");
});

test("mobile affinity comes from backend and never exceeds 80", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await expect
    .poll(() => calls.find((call) => call.pathname === "/affinity"))
    .toBeTruthy();

  await expect(
    page.locator('[data-action="open-affinity"] [role="progressbar"]'),
  ).toHaveAttribute("aria-valuenow", "80");
  await expect(
    page.locator('[data-action="open-affinity"] [role="progressbar"]'),
  ).toHaveAttribute("aria-valuemax", "80");
  // 演示检查器已拆除，不再有本地契合度滑杆
  await expect(page.locator("#agent-training")).toHaveCount(0);

  await page.locator("#chat-input").fill("再聊一句");
  await page.locator('[data-action="send-message"]').click();
  await expect(
    page.locator('[data-action="open-affinity"] [role="progressbar"]'),
  ).toHaveAttribute("aria-valuenow", "80");
});

test("mobile drops session-scoped events without a matching sessionId", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls, { resumeItems: [] });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await page.locator('[data-session-id="23"]').click();

  await page.evaluate(() => {
    const raw = window.__qianbianMobileBackend.handleEventRaw;
    raw("turn/started", { turnId: "missing-sid" });
    raw("item/completed", {
      item: {
        itemId: "missing",
        kind: "agentMessage",
        text: "缺会话不应出现",
        status: "completed",
        done: true,
      },
    });
    raw("item/completed", {
      sessionId: "99",
      item: {
        itemId: "foreign",
        kind: "agentMessage",
        text: "其他会话不应出现",
        status: "completed",
        done: true,
      },
    });
  });

  await expect(page.getByText("缺会话不应出现")).toHaveCount(0);
  await expect(page.getByText("其他会话不应出现")).toHaveCount(0);

  await page.evaluate(() => {
    window.__qianbianMobileBackend.handleEventRaw("item/completed", {
      sessionId: "23",
      item: {
        itemId: "current",
        kind: "agentMessage",
        text: "当前会话可以出现",
        status: "completed",
        done: true,
      },
    });
  });
  await expect(page.getByText("当前会话可以出现")).toBeVisible();
});

test("mobile can stop an in-flight turn", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator("#chat-input").fill("帮我查一下明天的安排");
  await page.locator('[data-action="send-message"]').click();
  await expect(page.locator('[data-action="stop-generation"]')).toBeVisible();
  await page.locator('[data-action="stop-generation"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/turn/cancel"))
    .toBeTruthy();
  expect(
    calls.find((call) => call.pathname === "/turn/cancel").body,
  ).toMatchObject({ sessionId: "24" });
  await expect(page.locator('[data-action="send-message"]')).toBeVisible();
});

test("mobile memory hub lists and adds memories", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl.replace("#/home", "#/memory-hub"));
  await waitForMobileBackend(page);
  await expect(page.locator(".memory-card")).toHaveCount(2);
  await page.locator('[data-action="memory-add"]').click();
  await page.locator("[data-memory-input]").fill("喜欢晨跑");
  await page.locator('[data-action="memory-save"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/memory" && call.method === "POST"))
    .toBeTruthy();
  expect(
    calls.find((call) => call.pathname === "/memory" && call.method === "POST").body,
  ).toMatchObject({ kind: "fact", content: "喜欢晨跑" });
});

test("explicit voice request forces an assistant voice bar", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator("#chat-input").fill("你能用语音回复我一下吗？");
  await page.locator('[data-action="send-message"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/turn"))
    .toBeTruthy();

  await page.evaluate(() => {
    const backend = window.__qianbianMobileBackend;
    backend.handleEvent("item/started", {
      item: {
        itemId: "voice-reply",
        kind: "agentMessage",
        text: "",
        status: "inProgress",
        done: false,
      },
    });
    backend.handleEvent("item/completed", {
      item: {
        itemId: "voice-reply",
        kind: "agentMessage",
        text: "当然可以，天冷了记得添件外套。",
        status: "completed",
        done: true,
      },
    });
    backend.handleEvent("turn/completed", {
      sessionId: "24",
      turnId: "turn-1",
      terminal: "completed",
    });
  });

  await expect(page.locator(".voice-preparing")).toBeVisible();
  await expect(page.locator(".assistant-message")).not.toContainText(
    "当然可以，天冷了记得添件外套。",
  );
  await expect(page.locator(".voice-message-bar.is-assistant")).toBeVisible({
    timeout: 5000,
  });
  expect(
    calls.find((call) => call.pathname === "/voice/tts")?.body,
  ).toMatchObject({ text: "当然可以，天冷了记得添件外套。" });
});

test("asking for a text reply does not trigger TTS when user sends voice", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator("#chat-input").fill("我发语音，你发文字就好。");
  await page.locator('[data-action="send-message"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/turn"))
    .toBeTruthy();

  await page.evaluate(() => {
    const backend = window.__qianbianMobileBackend;
    backend.handleEvent("item/completed", {
      item: {
        itemId: "text-reply",
        kind: "agentMessage",
        text: "好，你发语音，我用文字回。",
        status: "completed",
        done: true,
      },
    });
    backend.handleEvent("turn/completed", {
      sessionId: "24",
      turnId: "turn-1",
      terminal: "completed",
    });
  });

  await expect(page.locator(".assistant-text")).toContainText(
    "好，你发语音，我用文字回。",
  );
  await page.waitForTimeout(1000);
  expect(calls.some((call) => call.pathname === "/voice/tts")).toBe(false);
  expect(page.locator(".voice-message-bar.is-assistant")).toHaveCount(0);
});

test("agent can choose a voice reply with the [[voice]] directive", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator("#chat-input").fill("今天有点累");
  await page.locator('[data-action="send-message"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/turn"))
    .toBeTruthy();

  await page.evaluate(() => {
    const backend = window.__qianbianMobileBackend;
    backend.handleEvent("item/started", {
      item: {
        itemId: "agent-voice-choice",
        kind: "agentMessage",
        text: "",
        status: "inProgress",
        done: false,
      },
    });
    backend.handleEvent("item/delta", {
      itemId: "agent-voice-choice",
      field: "text",
      delta: "[[voice]]今晚早点睡，别太累。",
    });
    backend.handleEvent("item/completed", {
      item: {
        itemId: "agent-voice-choice",
        kind: "agentMessage",
        text: "[[voice]]今晚早点睡，别太累。",
        status: "completed",
        done: true,
      },
    });
    backend.handleEvent("turn/completed", {
      sessionId: "24",
      turnId: "turn-1",
      terminal: "completed",
    });
  });

  await expect(page.locator(".assistant-message")).not.toContainText("[[voice]]");
  await expect(page.locator(".voice-message-bar.is-assistant")).toBeVisible({
    timeout: 5000,
  });
  expect(
    calls.find((call) => call.pathname === "/voice/tts")?.body,
  ).toMatchObject({ text: "今晚早点睡，别太累。" });
});

test("mobile history can delete a conversation", async ({ page }) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await expect(page.locator(".history-session")).toHaveCount(1);
  await page.locator(".history-session-delete").click();
  await expect(page.locator(".phone-dialog")).toContainText("删除对话");
  await page.locator('[data-action="confirm-dialog"]').click();
  await expect
    .poll(() => calls.find((call) => call.pathname === "/sessions/23" && call.method === "DELETE"))
    .toBeTruthy();
  await expect(page.locator(".history-session")).toHaveCount(0);
});

test("mobile history list scrolls when conversations overflow", async ({
  page,
}) => {
  const calls = [];
  const sessions = Array.from({ length: 30 }, (_, index) => ({
    sessionId: String(100 + index),
    title: `历史对话 ${index + 1}`,
    updatedAt: "2026-12-02T09:00:00.000+08:00",
  }));
  await mockBackend(page, calls, { sessions });
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);
  await page.locator('[data-action="open-history"]').click();
  await expect(page.locator(".history-session")).toHaveCount(30);
  const metrics = await page.evaluate(() => {
    const list = document.querySelector(".history-list");
    list.scrollTop = 300;
    return {
      clientHeight: list.clientHeight,
      scrollHeight: list.scrollHeight,
      scrollTop: list.scrollTop,
    };
  });
  expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
  expect(metrics.scrollTop).toBeGreaterThan(0);
});

test("care settings lists reminders and cancels by numeric id", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls, {
    upcoming: {
      reminders: [
        {
          id: "reminder-3",
          rawId: 3,
          type: "reminder",
          content: "提醒我喝水",
          runAt: "2026-12-04 09:00:00",
          scheduleType: "once",
          weekdays: null,
          status: "active",
        },
      ],
      tasks: [
        {
          id: "task-5",
          rawId: 5,
          type: "task",
          taskType: "news",
          label: "每日新闻",
          content: "每日新闻",
          runAt: "2026-12-04 08:00:00",
          scheduleType: "daily",
          weekdays: null,
          status: "active",
        },
      ],
    },
  });
  await page.goto(mobileUrl.replace("#/home", "#/care-settings"));
  await waitForMobileBackend(page);

  const reminderButton = page.locator(
    '[data-action="cancel-upcoming"][data-kind="reminder"]',
  );
  await expect(reminderButton).toBeVisible();
  await expect(
    page.locator('[data-action="cancel-upcoming"][data-kind="task"]'),
  ).toBeVisible();

  await reminderButton.click();
  await expect
    .poll(() =>
      calls.find(
        (call) => call.pathname === "/reminders/3" && call.method === "DELETE",
      ),
    )
    .toBeTruthy();
  await expect(
    page.locator('[data-action="cancel-upcoming"][data-kind="reminder"]'),
  ).toHaveCount(0);
});

test("mobile voice reply preference persists from settings", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl.replace("#/home", "#/settings"));
  await waitForMobileBackend(page);

  const always = page.locator(
    '[data-segment="settings::语音回复"][data-segment-index="1"]',
  );
  await expect(always).toBeVisible();
  await always.click();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("qianbian-voice-reply-mode"),
    ),
  ).toBe("always");
  await expect(always).toHaveClass(/is-active/);

  await page.reload();
  await waitForMobileBackend(page);
  await expect(
    page.locator(
      '[data-segment="settings::语音回复"][data-segment-index="1"]',
    ),
  ).toHaveClass(/is-active/);
});

test("composer plus panel uploads an image and sends its reference", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-sheet="plus"]').click();
  await expect(page.locator(".compose-action-tile")).toHaveCount(4);
  await expect(page.locator(".compose-action-label")).toHaveText([
    "相机",
    "相册",
    "文件",
    "打电话",
  ]);

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
    "base64",
  );
  await page.locator('[data-upload-input="gallery"]').setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: png,
  });

  await expect
    .poll(() => calls.find((call) => call.pathname === "/uploads"))
    .toBeTruthy();
  const upload = calls.find((call) => call.pathname === "/uploads");
  expect(upload.body.name).toBe("photo.png");
  expect(upload.body.dataBase64.length).toBeGreaterThan(10);
  await expect(page.locator(".composer-attachment img")).toBeVisible();

  await page.locator("#chat-input").fill("看看这张图");
  await page.locator('[data-action="send-message"]').click();
  await expect.poll(() => calls.find((call) => call.pathname === "/turn")).toBeTruthy();

  const turn = calls.find((call) => call.pathname === "/turn");
  expect(turn.body.text).toContain(
    "[图片: http://backend.test/api/uploads/u1.png]",
  );
  expect(turn.body.text).toContain("【图片内容】一只橘猫趴在窗台上。");
  expect(turn.body.text).not.toContain("未能生成图像描述");
  expect(turn.body.text).toContain("看看这张图");
  await expect(page.locator(".user-bubble-images img")).toBeVisible();
});

test("composer plus panel closes when tapping outside the composer", async ({
  page,
}) => {
  const calls = [];
  await mockBackend(page, calls);
  await page.goto(mobileUrl);
  await waitForMobileBackend(page);

  await page.locator('[data-sheet="plus"]').click();
  await expect(page.locator(".composer-extension-panel")).toBeVisible();

  await page.mouse.click(200, 300);
  await expect(page.locator(".composer-extension-panel")).toHaveCount(0);
  await expect(page.locator('[data-sheet="plus"]')).toBeVisible();
});
