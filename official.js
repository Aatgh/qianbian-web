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
  const downloadLabel =
    platform === "ios"
      ? "下载 iOS 版"
      : platform === "android"
        ? "下载 Android 版"
        : "下载千变";
  const downloadHint =
    platform === "other" ? "用手机打开可自动匹配" : "自动匹配当前手机系统";

  document.querySelectorAll("[data-adaptive-download]").forEach((link) => {
    link.href = downloadUrl;
    link.dataset.platform = platform;
  });

  document.querySelectorAll("[data-download-label]").forEach((label) => {
    label.textContent = downloadLabel;
  });

  document.querySelectorAll("[data-download-hint]").forEach((hint) => {
    hint.textContent = downloadHint;
  });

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
