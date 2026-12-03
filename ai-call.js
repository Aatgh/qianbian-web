/**
 * 云端 AI 代打电话（内测）：号码 + 任务 → 二次确认 → 声网频道/线路外呼 → AI 参会。
 * 凭证与线路在服务端配置；未配置时后端返回 mock，前端明确提示「仅模拟」。
 */
(function () {
  let overlay = null;
  let state = null;
  let pollTimer = null;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]),
    );
  }

  async function request(path, body, method = "POST") {
    const response = await fetch(`/api/ai-call/${path}`, {
      method,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || data.message || `请求失败（${response.status}）`);
    }
    return data;
  }

  function close() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
    state = null;
  }

  function render() {
    if (!overlay) return;
    const card = overlay.querySelector("[data-ai-call-card]");
    if (!card) return;
    if (!state) return;
    const statusText = {
      prepared: "待确认",
      mock: "模拟确认（未配置线路）",
      dialing: "正在呼叫",
      calling: "通话中",
      ended: "已结束",
      error: "失败",
    }[state.status] || state.status;
    const canConfirm = state.phase === "prepared";
    const inCall = state.phase === "calling" || state.phase === "mock";
    card.innerHTML = `
      <div style="font-size:20px;font-weight:650;">AI 代打电话 <span style="font-size:12px;font-weight:500;color:#a62466;background:#f7e9f1;border-radius:999px;padding:2px 8px;margin-left:6px;">内测</span></div>
      <div style="font-size:13px;color:#9a938a;margin-top:4px;">未配置线路时只演示确认流程，不会真实外呼</div>
      ${
        state.phase === "form"
          ? `
            <label style="display:block;margin-top:16px;font-size:13px;color:#6f6a63;">对方手机号</label>
            <input data-ai-target inputmode="tel" placeholder="11 位手机号" value="${escapeHtml(state.target || "")}" style="width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #e5ded4;border-radius:12px;padding:12px;font-size:16px;background:#fff;" />
            <label style="display:block;margin-top:12px;font-size:13px;color:#6f6a63;">要说什么</label>
            <textarea data-ai-task rows="3" placeholder="例如：通知对方明天下午三点开会" style="width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #e5ded4;border-radius:12px;padding:12px;font-size:15px;background:#fff;resize:none;">${escapeHtml(state.task || "")}</textarea>
            <div data-ai-error style="color:#c0392b;font-size:13px;margin-top:10px;min-height:18px;">${escapeHtml(state.error || "")}</div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button data-ai-cancel style="flex:1;border:1px solid #e5ded4;background:#fff;border-radius:999px;padding:12px;font-size:15px;color:#6f6a63;">取消</button>
              <button data-ai-prepare style="flex:1;border:0;background:#a62466;color:#fff;border-radius:999px;padding:12px;font-size:15px;font-weight:600;">让千变拨打</button>
            </div>
            <div style="text-align:center;margin-top:12px;font-size:13px;">
              <a href="/rtc-demo.html" style="color:#a62466;text-decoration:none;">先做声网 RTC 内测 Demo（不接电话）</a>
            </div>
          `
          : `
            <div style="margin-top:16px;background:#fbf7f1;border-radius:14px;padding:14px;">
              <div style="font-size:13px;color:#9a938a;">对方</div>
              <div style="font-size:18px;font-weight:650;margin-top:2px;">${escapeHtml(state.callee || state.target || "")}</div>
              <div style="font-size:13px;color:#9a938a;margin-top:10px;">任务</div>
              <div style="font-size:15px;line-height:1.6;margin-top:2px;">${escapeHtml(state.task || "")}</div>
            </div>
            <div style="font-size:13px;color:#6f6a63;margin-top:12px;">状态：${escapeHtml(statusText)}</div>
            ${state.message ? `<div style="font-size:13px;color:#b9770e;margin-top:6px;">${escapeHtml(state.message)}</div>` : ""}
            ${state.error ? `<div style="font-size:13px;color:#c0392b;margin-top:6px;">${escapeHtml(state.error)}</div>` : ""}
            <div style="display:flex;gap:10px;margin-top:14px;">
              <button data-ai-cancel style="flex:1;border:1px solid #e5ded4;background:#fff;border-radius:999px;padding:12px;font-size:15px;color:#6f6a63;">${inCall ? "关闭" : "取消"}</button>
              ${
                canConfirm
                  ? `<button data-ai-confirm style="flex:1;border:0;background:#a62466;color:#fff;border-radius:999px;padding:12px;font-size:15px;font-weight:600;">确认拨打</button>`
                  : inCall
                    ? `<button data-ai-hangup style="flex:1;border:0;background:#c0392b;color:#fff;border-radius:999px;padding:12px;font-size:15px;font-weight:600;">挂断</button>`
                    : ""
              }
            </div>
          `
      }
    `;
    card.querySelector("[data-ai-cancel]")?.addEventListener("click", close);
    card.querySelector("[data-ai-prepare]")?.addEventListener("click", prepare);
    card.querySelector("[data-ai-confirm]")?.addEventListener("click", confirm);
    card.querySelector("[data-ai-hangup]")?.addEventListener("click", hangup);
  }

  async function prepare() {
    const target = overlay?.querySelector("[data-ai-target]")?.value.trim() || "";
    const task = overlay?.querySelector("[data-ai-task]")?.value.trim() || "";
    state = { ...state, target, task, error: "" };
    render();
    try {
      const data = await request("prepare", { target, task });
      state = {
        ...state,
        phase: "prepared",
        status: "prepared",
        callId: data.callId,
        target: data.target,
        callee: data.callee || "",
        message: data.message || "",
        configured: data.configured,
      };
      render();
    } catch (error) {
      state.error = error.message;
      render();
    }
  }

  async function confirm() {
    if (!state?.callId) return;
    state.error = "";
    state.status = "dialing";
    render();
    try {
      const data = await request("confirm", { callId: state.callId });
      state.phase = data.status === "mock" ? "mock" : "calling";
      state.status = data.status;
      state.message = data.message || state.message;
      render();
      if (state.phase === "calling") {
        startPolling();
      }
    } catch (error) {
      state.error = error.message;
      state.status = "error";
      state.phase = "prepared";
      render();
    }
  }

  function startPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      if (!state?.callId) return;
      try {
        const data = await request(`status?callId=${encodeURIComponent(state.callId)}`, null, "GET");
        state.status = data.status;
        if (data.error) state.error = data.error;
        if (data.status === "ended" || data.status === "error") {
          state.phase = "prepared";
          clearInterval(pollTimer);
          pollTimer = null;
        }
        render();
      } catch {}
    }, 3000);
  }

  async function hangup() {
    if (!state?.callId) return;
    try {
      await request("hangup", { callId: state.callId });
      state.status = "ended";
      state.phase = "prepared";
    } catch (error) {
      state.error = error.message;
    }
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
    render();
  }

  function open() {
    if (overlay) return;
    state = { phase: "form", target: "", task: "", error: "" };
    overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:100000;background:rgba(24,20,18,.42);display:flex;align-items:flex-end;justify-content:center;padding:18px;";
    const card = document.createElement("div");
    card.setAttribute("data-ai-call-card", "1");
    card.style.cssText =
      "width:min(440px,100%);background:#fffdf9;border-radius:22px;padding:20px 18px 16px;box-shadow:0 18px 60px rgba(0,0,0,.22);font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2a27;max-height:82vh;overflow:auto;";
    overlay.appendChild(card);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close();
    });
    document.body.appendChild(overlay);
    render();
  }

  window.QianbianAICall = { open, close };
})();
