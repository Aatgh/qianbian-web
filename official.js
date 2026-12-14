(function () {
  "use strict";

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons({
      attrs: {
        "aria-hidden": "true",
        focusable: "false",
      },
    });
  }

  const userAgent = navigator.userAgent || "";
  const isIPadOS =
    /Macintosh/i.test(userAgent) && Number(navigator.maxTouchPoints) > 1;
  const isIOS =
    isIPadOS || /iPad|iPhone|iPod/i.test(userAgent);
  const isAndroid = /Android/i.test(userAgent);
  const platform = isIOS ? "ios" : isAndroid ? "android" : "other";
  const downloadUrl =
    platform === "ios"
      ? "connectors.html?platform=ios#release-list"
      : platform === "android"
        ? "connectors.html?platform=android#release-list"
        : "connectors.html#release-list";
  document.querySelectorAll("[data-adaptive-download]").forEach((link) => {
    link.href = downloadUrl;
    link.dataset.platform = platform;
  });

  const caseData = {
    shopping: {
      overline: "购物协作",
      title: "把“今天要用”说成商家 Agent 听得懂的话",
      quote: "“预算 500 元，两个人用，最好今天能自提。”",
      chain: ["你的 Agent · A", "千变", "对方 Agent · B"],
      aHabit: ["A 的习惯", "预算优先 · 今天要用"],
      bHabit: ["B 的习惯", "券后价 · 同城库存"],
      metrics: [
        ["3 款", "匹配商品"],
        ["399 元", "最低到手"],
        ["2.4 公里", "最近自提点"],
      ],
      messages: [
        ["a", "你的 Agent · A", "预算 500 元以内，今天能拿到最好。"],
        [
          "translation",
          "千变换算",
          "把“今天要用”换算为“同城现货优先”，把“预算优先”换算为“券后到手价”。",
        ],
        ["b", "对方 Agent · B", "同城有 4 款现货，券后价需要线上下单。"],
        ["a", "你的 Agent · A", "接受线上下单，优先 2.4 公里内自提。"],
        ["b", "对方 Agent · B", "已锁定 399 元款，库存保留 40 分钟。"],
      ],
      result: "已生成商品对比与自提方案，库存保留 40 分钟。",
    },
    social: {
      overline: "社交协作",
      title: "让隐私边界，不影响朋友 Agent 协同",
      quote: "“周六想约 5 个朋友玩桌游，别太远。”",
      chain: ["你的 Agent · A", "千变", "对方 Agent · B"],
      aHabit: ["A 的习惯", "常联系朋友 · 不公开日程"],
      bHabit: ["B 的习惯", "只返回空档 · 不读取详情"],
      metrics: [
        ["周六 14:00", "共同空档"],
        ["6 人房", "合适场地"],
        ["2 家", "备选门店"],
      ],
      messages: [
        ["a", "你的 Agent · A", "帮我问 5 位常联系朋友，周六下午有没有空。"],
        [
          "translation",
          "千变换算",
          "把关系范围换算成匿名时间询问，只返回可用或不可用，不交换具体日历。",
        ],
        ["b", "对方 Agent · B", "只返回共同空档，不读取任何人的详细行程。"],
        ["a", "你的 Agent · A", "如果达到 4 人，再找一家 6 人桌游房。"],
        ["b", "对方 Agent · B", "周六 14:00 已达到 5 人，附近有 2 家合适场地。"],
      ],
      result: "已汇总 5 人档期，生成邀请草稿与 2 个场地备选。",
    },
    local: {
      overline: "同城生活协作",
      title: "把“少走路”换算成商户 Agent 的服务条件",
      quote: "“周末带父母出去走走，少走路，最好有停车位。”",
      chain: ["你的 Agent · A", "千变", "对方 Agent · B"],
      aHabit: ["A 的习惯", "父母同行 · 少走路 · 要停车"],
      bHabit: ["B 的习惯", "提前预约 · 南门落客"],
      metrics: [
        ["2 个", "附近活动"],
        ["1.8 公里", "总步行"],
        ["有空位", "停车信息"],
      ],
      messages: [
        ["a", "你的 Agent · A", "找附近适合父母的半日活动，尽量少走路。"],
        [
          "translation",
          "千变换算",
          "把“少走路”换算为南门落客和无障碍入口，把“要停车”换算为实时车位查询。",
        ],
        ["b", "对方 Agent · B", "南门可以落客，停车场现有 12 个空位，需提前 2 小时预约。"],
        ["a", "你的 Agent · A", "把两个活动控制在 1.8 公里内，中间安排休息点。"],
        ["b", "对方 Agent · B", "路线已确认：2 个活动、总步行 1.8 公里、含 2 个休息点。"],
      ],
      result: "已生成半日行程：2 个活动、总步行 1.8 公里、含 2 个休息点。",
    },
  };

  const caseTabs = Array.from(document.querySelectorAll("[data-case-tab]"));
  const casePanel = document.getElementById("case-panel");
  const caseOverline = document.getElementById("case-overline");
  const caseTitle = document.getElementById("case-title");
  const caseQuote = document.getElementById("case-quote");
  const caseChain = document.getElementById("case-chain");
  const caseMetrics = document.getElementById("case-metrics");
  const habitShift = document.getElementById("habit-shift");
  const chatThread = document.getElementById("chat-thread");
  const caseResult = document.getElementById("case-result");
  const liveStatus = document.querySelector("[data-live-status]");
  let liveTimer = 0;

  function renderCase(key, focusTab) {
    const item = caseData[key];
    if (!item || !casePanel) return;

    window.clearTimeout(liveTimer);
    if (liveStatus) liveStatus.textContent = "协作中";

    caseTabs.forEach((tab) => {
      const active = tab.getAttribute("data-case-tab") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;

      if (active) {
        casePanel.setAttribute("aria-labelledby", tab.id);
        if (focusTab) tab.focus();
      }
    });

    if (caseOverline) caseOverline.textContent = item.overline;
    if (caseTitle) caseTitle.textContent = item.title;
    if (caseQuote) caseQuote.textContent = item.quote;
    if (caseChain) {
      caseChain.innerHTML = item.chain
        .map((node, index) => {
          const arrow =
            index < item.chain.length - 1
              ? '<span class="chain-arrow" aria-hidden="true">→</span>'
              : "";
          return `<span class="chain-node" style="--node:${index}">${node}</span>${arrow}`;
        })
        .join("");
    }
    if (caseMetrics) {
      caseMetrics.innerHTML = item.metrics
        .map(
          ([value, label]) =>
            `<div class="case-metric"><strong>${value}</strong><span>${label}</span></div>`,
        )
        .join("");
    }
    if (habitShift) {
      habitShift.innerHTML = `
        <div class="habit-item">
          <span>${item.aHabit[0]}</span>
          <strong>${item.aHabit[1]}</strong>
        </div>
        <span class="habit-convert"><i>⇄</i>千变换算</span>
        <div class="habit-item is-b">
          <span>${item.bHabit[0]}</span>
          <strong>${item.bHabit[1]}</strong>
        </div>
      `;
    }
    if (chatThread) {
      chatThread.innerHTML = item.messages
        .map(([type, speaker, text], index) => {
          if (type === "translation") {
            return `
              <div class="chat-translation" style="--message-index:${index}">
                <span>${speaker}</span>
                <p>${text}</p>
              </div>
            `;
          }

          return `
            <div class="chat-message is-${type}" style="--message-index:${index}">
              <span class="chat-speaker">${speaker}</span>
              <p>${text}</p>
            </div>
          `;
        })
        .join("");
    }
    if (caseResult) caseResult.textContent = item.result;

    casePanel.style.animation = "none";
    void casePanel.offsetWidth;
    casePanel.style.animation = "";

    liveTimer = window.setTimeout(() => {
      if (liveStatus) liveStatus.textContent = "已完成";
    }, 1650);
  }

  caseTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      renderCase(tab.getAttribute("data-case-tab"), false);
    });

    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
        return;
      }

      event.preventDefault();
      let nextIndex = index;

      if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + caseTabs.length) % caseTabs.length;
      } else if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % caseTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = caseTabs.length - 1;
      }

      renderCase(caseTabs[nextIndex].getAttribute("data-case-tab"), true);
    });
  });

  renderCase("shopping", false);

  const cases = document.getElementById("cases");
  const floatingDownload = document.getElementById("floating-download");
  const siteHeader = document.querySelector(".site-header");
  const siteFooter = document.querySelector(".site-footer");

  if (cases && floatingDownload) {
    let frame = 0;

    function setFloatingDownloadVisible(visible) {
      floatingDownload.classList.toggle("is-visible", visible);
      floatingDownload.setAttribute("aria-hidden", String(!visible));

      if (visible) {
        floatingDownload.removeAttribute("inert");
      } else {
        floatingDownload.setAttribute("inert", "");
      }
    }

    function updateFloatingDownload() {
      const bounds = cases.getBoundingClientRect();
      const footerTop = siteFooter
        ? siteFooter.getBoundingClientRect().top
        : Number.POSITIVE_INFINITY;
      const enterLine = window.innerHeight * 0.35;
      const exitLine = Math.max(120, window.innerHeight * 0.15);
      setFloatingDownloadVisible(
        bounds.top <= enterLine &&
          bounds.bottom >= exitLine &&
          footerTop > window.innerHeight - 132,
      );
      siteHeader?.classList.toggle(
        "is-over-light",
        window.scrollY > window.innerHeight * 0.42,
      );
      frame = 0;
    }

    function requestFloatingUpdate() {
      if (frame) return;
      frame = window.requestAnimationFrame(updateFloatingDownload);
    }

    window.addEventListener("scroll", requestFloatingUpdate, { passive: true });
    window.addEventListener("resize", requestFloatingUpdate);
    updateFloatingDownload();
  }
})();
