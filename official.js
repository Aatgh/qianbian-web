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
      title: "从“想买空气炸锅”到可自提方案",
      quote: "“预算 500 元，两个人用，最好今天能自提。”",
      chain: ["你的 Agent", "购物 Agent", "门店 Agent"],
      metrics: [
        ["3 款", "匹配商品"],
        ["399 元", "最低到手"],
        ["2.4 公里", "最近自提点"],
      ],
      steps: [
        ["需求解析", "识别预算、容量、使用人数与今天自提要求。", "0.3 秒"],
        ["能力发现", "购物 Agent 找到 4 家支持自提且有库存的门店。", "0.8 秒"],
        ["协作协商", "门店 Agent 返回实时库存、优惠和距离。", "1.2 秒"],
        ["方案生成", "按到手价、距离和自提时间生成三款候选。", "完成"],
      ],
      result: "已生成商品对比与自提方案，库存保留 40 分钟。",
    },
    social: {
      overline: "社交协作",
      title: "把一场周末聚会，从想法变成邀请",
      quote: "“周六想约 5 个朋友玩桌游，别太远。”",
      chain: ["你的 Agent", "社交 Agent", "场地 Agent"],
      metrics: [
        ["周六 14:00", "共同空档"],
        ["6 人房", "合适场地"],
        ["2 家", "备选门店"],
      ],
      steps: [
        ["确认边界", "只联系你授权的常联系朋友，不公开具体行程。", "0.2 秒"],
        ["时间协调", "并行询问可用时间，汇总共同空档。", "0.9 秒"],
        ["场地匹配", "场地 Agent 检查 6 人房、价格和临时空位。", "1.1 秒"],
        ["生成邀请", "整理时间、地点与备选方案，等待你确认发送。", "完成"],
      ],
      result: "已汇总 5 人档期，生成邀请草稿与 2 个场地备选。",
    },
    local: {
      overline: "同城生活协作",
      title: "一条路线，照顾父母的体力和停车",
      quote: "“周末带父母出去走走，少走路，最好有停车位。”",
      chain: ["你的 Agent", "同城 Agent", "商户 Agent"],
      metrics: [
        ["2 个", "附近活动"],
        ["1.8 公里", "总步行"],
        ["有空位", "停车信息"],
      ],
      steps: [
        ["偏好建模", "读取父母年龄、步行耐受和出发时间。", "0.3 秒"],
        ["本地发现", "同城 Agent 找到 6 个适合长辈的活动。", "0.7 秒"],
        ["设施核对", "商户 Agent 确认开放时间、车位和无障碍设施。", "1.0 秒"],
        ["行程编排", "按步行距离与休息点组合半日路线。", "完成"],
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
  const processList = document.getElementById("process-list");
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
    if (processList) {
      processList.innerHTML = item.steps
        .map(
          ([title, description, time], index) => `
            <li class="process-step" style="--step:${index}">
              <span class="process-step-index">${String(index + 1).padStart(2, "0")}</span>
              <span class="process-step-copy">
                <strong>${title}</strong>
                <p>${description}</p>
              </span>
              <span class="process-step-time">${time}</span>
            </li>
          `,
        )
        .join("");
    }
    if (caseResult) caseResult.textContent = item.result;

    casePanel.style.animation = "none";
    void casePanel.offsetWidth;
    casePanel.style.animation = "";

    liveTimer = window.setTimeout(() => {
      if (liveStatus) liveStatus.textContent = "已完成";
    }, 1450);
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
      const enterLine = window.innerHeight * 0.35;
      const exitLine = Math.max(120, window.innerHeight * 0.15);
      setFloatingDownloadVisible(
        bounds.top <= enterLine && bounds.bottom >= exitLine,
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
