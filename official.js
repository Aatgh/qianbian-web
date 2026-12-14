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
      peer: "购物 Agent",
      messages: [
        [
          "other",
          "购物 Agent",
          "你好，我是购物 Agent。请告诉我使用场景、预算范围和履约偏好。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "用户需要一台两人用的空气炸锅，预算 500 元以内，希望今天可以自提。",
        ],
        [
          "other",
          "购物 Agent",
          "已按偏好筛选：同城 4 款有现货，399 元款支持线上下单和门店自提。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "请优先保留 2.4 公里内门店库存，并生成三款候选供用户确认。",
        ],
        [
          "other",
          "购物 Agent",
          "已生成个性化推荐清单，399 元款库存保留 40 分钟，等待用户授权支付。",
        ],
      ],
    },
    social: {
      peer: "社交 Agent",
      messages: [
        [
          "other",
          "社交 Agent",
          "你好，我可以协助协调已授权联系人的可用时间。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "用户想约 5 位常用联系人周六下午玩桌游，不公开任何人的具体日程。",
        ],
        [
          "other",
          "社交 Agent",
          "已按隐私边界完成匿名时间协商，周六 14:00 有 5 人可用。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "请补充 6 人桌游场地，优先 3 公里内且支持临时预订的门店。",
        ],
        [
          "other",
          "社交 Agent",
          "已个性化推荐 2 家合适场地，并生成邀请草稿，等待用户确认发送。",
        ],
      ],
    },
    local: {
      peer: "同城 Agent",
      messages: [
        [
          "other",
          "同城 Agent",
          "你好，我可以根据位置、体力和停车偏好推荐半日行程。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "用户带父母出行，希望减少步行、有停车位，行程控制在半天以内。",
        ],
        [
          "other",
          "同城 Agent",
          "已筛选 2 个适老活动，南门可落客，停车场现有 12 个空位。",
        ],
        [
          "self",
          "千变 · 用户端 Agent",
          "请将总步行距离控制在 2 公里内，并加入合适的休息点。",
        ],
        [
          "other",
          "同城 Agent",
          "已生成个性化路线：总步行 1.8 公里，包含 2 个休息点，确认后可加入日历。",
        ],
      ],
    },
  };

  const caseTabs = Array.from(document.querySelectorAll("[data-case-tab]"));
  const casePanel = document.getElementById("case-panel");
  const chatPeer = document.getElementById("chat-peer");
  const chatThread = document.getElementById("chat-thread");
  const liveStatus = document.querySelector("[data-live-status]");
  let liveTimer = 0;

  function renderCase(key, focusTab) {
    const item = caseData[key];
    if (!item || !casePanel) return;

    window.clearTimeout(liveTimer);
    if (liveStatus) liveStatus.textContent = "对话中";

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

    if (chatPeer) chatPeer.textContent = `正在与${item.peer} 对话`;
    if (chatThread) {
      chatThread.innerHTML = item.messages
        .map(([type, speaker, text], index) => {
          const side = type === "self" ? "b" : "a";

          return `
            <div class="chat-message is-${side}" style="--message-index:${index}">
              <span class="chat-speaker">${speaker}</span>
              <p>${text}</p>
            </div>
          `;
        })
        .join("");
    }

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
          footerTop > window.innerHeight - 80,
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
