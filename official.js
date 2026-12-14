(function () {
  "use strict";

  const iconOptions = {
    attrs: {
      "aria-hidden": "true",
      focusable: "false",
    },
  };

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons(iconOptions);
    }
  }

  renderIcons();

  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("reading-progress-bar");

  function updatePageChrome() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(scrollTop / scrollable, 1) : 0;

    header?.classList.toggle("is-scrolled", scrollTop > 18);

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }
  }

  updatePageChrome();
  window.addEventListener("scroll", updatePageChrome, { passive: true });
  window.addEventListener("resize", updatePageChrome);

  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const navBackdrop = document.getElementById("mobile-nav-backdrop");

  function setMenuOpen(open) {
    if (!menuToggle || !siteNav || !navBackdrop) return;

    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    siteNav.classList.toggle("is-open", open);
    navBackdrop.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  }

  menuToggle?.addEventListener("click", function () {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navBackdrop?.addEventListener("click", function () {
    setMenuOpen(false);
  });

  siteNav?.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenuOpen(false);
    });
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 1020) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    document.documentElement.classList.add("reveal-ready");
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      },
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  const heroPromptData = {
    research: {
      title: "竞品体验研究",
      message:
        "帮我梳理这三家 AI 产品的最新体验，整理成一份能直接汇报的洞察。",
      state: "正在核对来源与关键差异",
      trace: [
        ["check", "读取 14 个页面", false],
        ["check", "提炼 6 个差异", false],
        ["", "生成汇报文档", true],
      ],
      resultTitle: "AI 产品体验洞察",
      resultMeta: "8 页 · 刚刚更新",
      resultSections: ["01 产品定位", "02 关键体验", "03 机会判断"],
    },
    build: {
      title: "发布会官网设计",
      message:
        "把这组产品信息做成官网首页，保持品牌感，也把移动端一起完成。",
      state: "正在生成页面结构并同步样式",
      trace: [
        ["check", "读取品牌规范", false],
        ["check", "生成 3 个版式", false],
        ["", "同步响应式页面", true],
      ],
      resultTitle: "发布会官网 v3",
      resultMeta: "桌面 + 移动端 · 实时预览",
      resultSections: ["首页首屏", "产品能力", "发布信息"],
    },
    file: {
      title: "整理项目文件",
      message:
        "把这周下载的项目资料归类，合并重复文档，再给我一份文件索引。",
      state: "正在扫描文件并在移动前等待确认",
      trace: [
        ["check", "扫描 42 个文件", false],
        ["check", "识别 8 份重复", false],
        ["", "等待移动文件确认", true],
      ],
      resultTitle: "项目资料索引.xlsx",
      resultMeta: "36 个文件 · 等待确认",
      resultSections: ["文档归类", "重复文件", "操作记录"],
    },
  };

  const heroTitle = document.getElementById("hero-task-title");
  const heroMessage = document.getElementById("hero-user-message");
  const heroState = document.getElementById("hero-agent-state");
  const heroTrace = document.getElementById("hero-tool-trace");
  const heroResult = document.getElementById("hero-result-preview");
  const heroPrompts = document.querySelectorAll("[data-hero-prompt]");

  function updateHeroPrompt(key) {
    const data = heroPromptData[key];
    if (!data) return;

    heroPrompts.forEach(function (button) {
      button.classList.toggle(
        "is-active",
        button.getAttribute("data-hero-prompt") === key,
      );
    });

    if (heroTitle) heroTitle.textContent = data.title;
    if (heroMessage) heroMessage.textContent = data.message;
    if (heroState) heroState.textContent = data.state;

    if (heroTrace) {
      heroTrace.innerHTML = data.trace
        .map(function (item) {
          const runningClass = item[2] ? " class=\"is-running\"" : "";
          const icon = item[0]
            ? `<i data-lucide="${item[0]}" aria-hidden="true"></i>`
            : "<i></i>";
          return `<span${runningClass}>${icon}${item[1]}</span>`;
        })
        .join("");
    }

    if (heroResult) {
      const title = heroResult.querySelector("strong");
      const meta = heroResult.querySelector("small");
      const sections = heroResult.querySelectorAll("footer span");

      if (title) title.textContent = data.resultTitle;
      if (meta) meta.textContent = data.resultMeta;
      sections.forEach(function (section, index) {
        if (data.resultSections[index]) {
          section.textContent = data.resultSections[index];
        }
      });
    }

    renderIcons();
  }

  heroPrompts.forEach(function (button) {
    button.addEventListener("click", function () {
      updateHeroPrompt(button.getAttribute("data-hero-prompt"));
    });
  });

  const scenarioData = {
    research: {
      kicker: "RESEARCH MODE",
      title: "把散落的信息，变成有判断的报告。",
      description:
        "千变会拆解研究问题、并行检索、核对来源，再按照你需要的结构输出摘要、证据与下一步建议。",
      points: [
        "自动整理来源与证据链",
        "按决策场景组织洞察",
        "同时输出文档与数据表",
      ],
      stage: `
        <div class="stage-window">
          <div class="stage-topbar">
            <span><img src="assets/brand/qianbian-tile.png" alt="" />千变 / 研究工作区</span>
            <span><i></i>4 个来源已核对</span>
          </div>
          <div class="stage-content">
            <div class="research-prompt">
              梳理三款 AI 产品的最新体验，找出关键差异，给我一份适合管理层阅读的报告。
            </div>
            <div class="research-agent">
              <img src="assets/brand/qianbian-tile.png" alt="" />
              <span>千变正在交叉核对来源与产品版本</span>
              <i></i>
            </div>
            <div class="research-sources">
              <span><i></i>官方发布页</span>
              <span><i></i>产品文档</span>
              <span><i></i>体验评测</span>
              <span><i></i>行业数据</span>
            </div>
            <div class="research-report">
              <div class="report-cover">
                <span>QIANBIAN INSIGHT / 12</span>
                <strong>AI 产品体验<br />关键差异洞察</strong>
                <small>2026 · DECEMBER</small>
              </div>
              <div class="report-detail">
                <div>
                  <span>EXECUTIVE SUMMARY</span>
                  <strong>从工具能力竞争，转向连续工作体验竞争。</strong>
                </div>
                <div class="insight-bars">
                  <span>上下文连续性</span>
                  <span>执行可信度</span>
                  <span>多端协同</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    create: {
      kicker: "CREATE MODE",
      title: "从一个方向，长出完整的页面。",
      description:
        "品牌、文案与版式不必分别交给不同工具。千变能在同一段上下文中完成设计与实现，并保持每个端的一致体验。",
      points: [
        "从品牌资产推导视觉方向",
        "直接生成可运行的响应式页面",
        "修改时保留原有设计逻辑",
      ],
      stage: `
        <div class="stage-window">
          <div class="stage-topbar">
            <span><img src="assets/brand/qianbian-tile.png" alt="" />千变 / 创作画布</span>
            <span><i></i>已同步到代码</span>
          </div>
          <div class="create-browser">
            <aside class="create-sidebar">
              <img src="assets/brand/qianbian-tile.png" alt="" />
              <span></span><span></span><span></span>
            </aside>
            <div class="create-canvas">
              <div class="create-toolbar">
                <span>HOMEPAGE / DESKTOP</span>
                <strong><i></i>实时预览</strong>
              </div>
              <div class="site-preview">
                <div class="preview-nav">
                  <strong>QIANBIAN</strong>
                  <span><i></i><i></i><i></i></span>
                </div>
                <h4>Make the next<br />change happen.</h4>
                <p>一个会理解、会行动，也懂得停下来的智能工作空间。</p>
                <span class="preview-cta">开始一次改变 →</span>
                <div class="create-chat">
                  <span>QIANBIAN AGENT</span>
                  <strong>首屏结构已生成</strong>
                  <p>移动端使用同一套节奏，正在补充交互状态。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    operate: {
      kicker: "COMPUTER MODE",
      title: "让电脑开始替你动手。",
      description:
        "千变连接你的本机环境，可以整理文件、运行命令、修改代码。关键操作会暂停等待确认，过程与结果都可以追溯。",
      points: [
        "直接处理本机文件与终端任务",
        "敏感操作逐次审批",
        "每一步都有清晰执行记录",
      ],
      stage: `
        <div class="stage-window">
          <div class="stage-topbar">
            <span><img src="assets/brand/qianbian-tile.png" alt="" />千变 / 本机连接</span>
            <span><i></i>这台电脑在线</span>
          </div>
          <div class="operate-window">
            <div class="file-browser">
              <header>
                <span><i data-lucide="folder-open" aria-hidden="true"></i>Downloads / 项目资料</span>
                <span>42 items</span>
              </header>
              <div class="file-list">
                <div class="file-row"><i data-lucide="folder" aria-hidden="true"></i><span>Brand assets</span><span>12 items</span></div>
                <div class="file-row"><i data-lucide="folder" aria-hidden="true"></i><span>Research</span><span>8 items</span></div>
                <div class="file-row is-selected"><i data-lucide="file-text" aria-hidden="true"></i><span>Q4 项目说明.pdf</span><span>2.4 MB</span></div>
                <div class="file-row is-selected"><i data-lucide="file-spreadsheet" aria-hidden="true"></i><span>项目排期.xlsx</span><span>840 KB</span></div>
                <div class="file-row"><i data-lucide="file-image" aria-hidden="true"></i><span>cover-final.png</span><span>4.1 MB</span></div>
                <div class="file-row"><i data-lucide="file-text" aria-hidden="true"></i><span>notes-weekly.md</span><span>18 KB</span></div>
                <div class="file-row"><i data-lucide="file" aria-hidden="true"></i><span>archive-old.zip</span><span>18 MB</span></div>
              </div>
            </div>
            <div class="operate-approval">
              <span>APPROVAL REQUIRED</span>
              <h4>准备移动 12 个重复文件。</h4>
              <p>目标目录：~/Desktop/待清理<br />该操作不会删除内容，可以随时撤销。</p>
              <div class="operate-code">
                $ organize --dedupe ./project-files<br />
                <span>✓</span> 目标目录已确认<br />
                <span>→</span> 等待你的授权
              </div>
              <div class="operate-buttons">
                <button type="button">暂不执行</button>
                <button type="button">确认并继续</button>
              </div>
            </div>
          </div>
        </div>
      `,
    },
  };

  const scenarioTabs = Array.from(
    document.querySelectorAll("[data-scenario]"),
  );
  const scenarioPanel = document.getElementById("scenario-panel");
  const scenarioKicker = document.getElementById("scenario-kicker");
  const scenarioTitle = document.getElementById("scenario-title");
  const scenarioDescription = document.getElementById(
    "scenario-description",
  );
  const scenarioPoints = document.getElementById("scenario-points");
  const scenarioStage = document.getElementById("scenario-stage");

  function activateScenario(key, moveFocus) {
    const data = scenarioData[key];
    if (!data) return;

    scenarioTabs.forEach(function (tab) {
      const active = tab.getAttribute("data-scenario") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        scenarioPanel?.setAttribute("aria-labelledby", tab.id);
        if (moveFocus) tab.focus();
      }
    });

    if (scenarioKicker) scenarioKicker.textContent = data.kicker;
    if (scenarioTitle) scenarioTitle.textContent = data.title;
    if (scenarioDescription) {
      scenarioDescription.textContent = data.description;
    }
    if (scenarioPoints) {
      scenarioPoints.innerHTML = data.points
        .map(function (point) {
          return `<li><i data-lucide="check" aria-hidden="true"></i>${point}</li>`;
        })
        .join("");
    }
    if (scenarioStage) {
      scenarioStage.innerHTML = data.stage;
    }

    renderIcons();
  }

  scenarioTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateScenario(tab.getAttribute("data-scenario"), false);
    });

    tab.addEventListener("keydown", function (event) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
        return;
      }

      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + scenarioTabs.length) % scenarioTabs.length;
      } else if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % scenarioTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = scenarioTabs.length - 1;
      }

      const nextTab = scenarioTabs[nextIndex];
      activateScenario(nextTab.getAttribute("data-scenario"), true);
    });
  });

  if (scenarioStage) {
    activateScenario("research", false);
  }
})();
