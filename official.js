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
