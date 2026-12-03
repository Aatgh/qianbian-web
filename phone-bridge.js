/**
 * 千变电话能力的前端薄层：联系人匹配、确认卡、拨号与短信。
 * 原始联系人/通话/短信只在手机本地使用，绝不调用后端接口。
 */
(function () {
  const CALL_TASK_PATTERNS = [
    /^(?:帮我)?给\s*([^\s，。,.!！?？]{1,20})\s*(?:打个?电话|打电话)[，,]?\s*(?:说|通知|告诉)\s*([\s\S]+)$/,
    /^(?:帮我)?打电话给\s*([^\s，。,.!！?？]{1,20})[，,]?\s*(?:说|通知|告诉)\s*([\s\S]+)$/,
  ];
  const CALL_PATTERNS = [
    /^(?:帮我)?给\s*([^\s，。,.!！?？]{1,20})\s*(?:打个?电话|拨个?电话|打电话|拨号)$/,
    /^(?:帮我)?(?:拨打|呼叫|拨给)\s*([^\s，。,.!！?？]{1,20})$/,
    /^(?:帮我)?打电话给\s*([^\s，。,.!！?？]{1,20})$/,
  ];
  const SMS_PATTERNS = [
    /^(?:帮我)?给\s*([^\s，。,.!！?？]{1,20})\s*发(?:个|条)?(?:短信|短消息)(?:说|，|,|：|:)?\s*([\s\S]*)$/,
    /^(?:帮我)?发短信给\s*([^\s，。,.!！?？]{1,20})(?:说|，|,|：|:)?\s*([\s\S]*)$/,
  ];

  function plugin() {
    return typeof window !== "undefined" && window.Capacitor?.Plugins?.PhoneData
      ? window.Capacitor.Plugins.PhoneData
      : null;
  }

  function available() {
    return Boolean(plugin());
  }

  function isNumber(value) {
    return /^\+?\d{6,20}$/.test(String(value || "").replace(/[\s-]/g, ""));
  }

  function escape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]),
    );
  }

  function confirmDialog({ title, subtitle, lines, confirmText, cancelText }) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:100000;background:rgba(24,20,18,.42);display:flex;align-items:flex-end;justify-content:center;padding:18px;";
      const card = document.createElement("div");
      card.style.cssText =
        "width:min(420px,100%);background:#fffdf9;border-radius:22px;padding:20px 18px 16px;box-shadow:0 18px 60px rgba(0,0,0,.22);font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2a27;";
      const rows = (lines || [])
        .map(
          (line) =>
            `<div style="font-size:14px;line-height:1.7;color:#6f6a63;margin-top:6px;">${escape(line)}</div>`,
        )
        .join("");
      card.innerHTML = `
        <div style="font-size:18px;font-weight:650;">${escape(title)}</div>
        ${subtitle ? `<div style="font-size:13px;color:#9a938a;margin-top:4px;">${escape(subtitle)}</div>` : ""}
        ${rows}
        <div style="display:flex;gap:10px;margin-top:18px;">
          <button data-phone-cancel style="flex:1;border:1px solid #e5ded4;background:#fff;border-radius:999px;padding:11px;font-size:15px;color:#6f6a63;">${escape(cancelText || "取消")}</button>
          <button data-phone-ok style="flex:1;border:0;background:#a62466;color:#fff;border-radius:999px;padding:11px;font-size:15px;font-weight:600;">${escape(confirmText || "确认")}</button>
        </div>
      `;
      function close(value) {
        overlay.remove();
        resolve(value);
      }
      card.querySelector("[data-phone-cancel]").addEventListener("click", () => close(false));
      card.querySelector("[data-phone-ok]").addEventListener("click", () => close(true));
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close(false);
      });
      overlay.appendChild(card);
      document.body.appendChild(overlay);
    });
  }

  function pickContact(matches) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:100000;background:rgba(24,20,18,.42);display:flex;align-items:flex-end;justify-content:center;padding:18px;";
      const card = document.createElement("div");
      card.style.cssText =
        "width:min(420px,100%);max-height:70vh;overflow:auto;background:#fffdf9;border-radius:22px;padding:18px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2a27;";
      const rows = matches
        .map(
          (item, index) =>
            `<button data-pick="${index}" style="display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #f0eae2;background:transparent;padding:13px 6px;font-size:15px;">${escape(
              item.name || "未命名",
            )}<span style="display:block;font-size:12px;color:#9a938a;margin-top:2px;">${escape(
              item.number || "",
            )}</span></button>`,
        )
        .join("");
      card.innerHTML = `<div style="font-size:18px;font-weight:650;margin-bottom:6px;">选择联系人</div>${rows}<button data-pick-cancel style="width:100%;border:1px solid #e5ded4;background:#fff;border-radius:999px;padding:11px;margin-top:14px;font-size:15px;color:#6f6a63;">取消</button>`;
      function close(value) {
        overlay.remove();
        resolve(value);
      }
      card.querySelectorAll("[data-pick]").forEach((button) => {
        button.addEventListener("click", () =>
          close(matches[Number(button.getAttribute("data-pick"))]),
        );
      });
      card.querySelector("[data-pick-cancel]").addEventListener("click", () => close(null));
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close(null);
      });
      overlay.appendChild(card);
      document.body.appendChild(overlay);
    });
  }

  async function status() {
    const api = plugin();
    if (!api) return null;
    try {
      return await api.getStatus();
    } catch {
      return null;
    }
  }

  async function requestPermissions() {
    const api = plugin();
    if (!api) throw new Error("仅 App 内可用");
    return api.requestPermissions();
  }

  async function openSettings() {
    const api = plugin();
    if (!api) return;
    await api.openPermissionSettings();
  }

  async function resolve(query) {
    const api = plugin();
    if (!api) return null;
    return api.resolveContact({ query });
  }

  async function dialNumber(number, name, autoConfirm, task) {
    const api = plugin();
    if (!api) throw new Error("仅 App 内可用");
    if (api.setCallTask) {
      await api.setCallTask({ task: task || "", callee: name || "" }).catch(() => {});
    }
    const pending = await api.prepareDial({ number, name: name || "" });
    if (!autoConfirm) {
      const ok = await confirmDialog({
        title: "拨打电话？",
        subtitle: pending.name ? `${pending.name} · ${pending.number}` : pending.number,
        lines: ["将由系统电话拨出，千变不会在当前版本代替你通话。"],
        confirmText: "拨出",
      });
      if (!ok) {
        await api.cancelConfirmation({ nonce: pending.nonce }).catch(() => {});
        return false;
      }
    }
    await api.confirmDial({ nonce: pending.nonce });
    return true;
  }

  async function call(query, task) {
    const api = plugin();
    if (!api) throw new Error("仅 App 内可用");
    const target = String(query || "").trim();
    if (!target) return false;
    if (isNumber(target)) {
      return dialNumber(target, "", false, task);
    }
    const resolved = await resolve(target);
    if (!resolved || !resolved.count) {
      throw new Error(`通讯录里没找到「${target}」`);
    }
    const items = resolved.items || [];
    const exact = items.filter((item) => item.exact);
    if (resolved.unique && exact.length === 1) {
      return dialNumber(exact[0].number, exact[0].name, true, task);
    }
    const choice = await pickContact(exact.length ? exact : items);
    if (!choice) return false;
    return dialNumber(choice.number, choice.name, false, task);
  }

  async function sendSms(query, text) {
    const api = plugin();
    if (!api) throw new Error("仅 App 内可用");
    const target = String(query || "").trim();
    const body = String(text || "").trim();
    if (!target) return false;
    if (!body) {
      throw new Error("要发什么内容？");
    }
    let number = target;
    let name = "";
    if (!isNumber(target)) {
      const resolved = await resolve(target);
      if (!resolved || !resolved.count) {
        throw new Error(`通讯录里没找到「${target}」`);
      }
      const items = resolved.items || [];
      const exact = items.filter((item) => item.exact);
      const choice = resolved.unique && exact.length === 1
        ? exact[0]
        : await pickContact(exact.length ? exact : items);
      if (!choice) return false;
      number = choice.number;
      name = choice.name;
    }
    const pending = await api.prepareSms({ number, text: body });
    const ok = await confirmDialog({
      title: "发送短信？",
      subtitle: pending.name ? `${pending.name} · ${pending.number}` : pending.number,
      lines: [body],
      confirmText: "发送",
    });
    if (!ok) {
      await api.cancelConfirmation({ nonce: pending.nonce }).catch(() => {});
      return false;
    }
    await api.confirmSms({ nonce: pending.nonce });
    return true;
  }

  function parse(text) {
    const value = String(text || "").trim();
    for (const pattern of SMS_PATTERNS) {
      const match = value.match(pattern);
      if (match) return { action: "sms", target: match[1], text: match[2] || "" };
    }
    for (const pattern of CALL_TASK_PATTERNS) {
      const match = value.match(pattern);
      if (match) return { action: "call", target: match[1], task: match[2] || "" };
    }
    for (const pattern of CALL_PATTERNS) {
      const match = value.match(pattern);
      if (match) return { action: "call", target: match[1], task: "" };
    }
    return null;
  }

  async function handleCommand(text) {
    if (!available()) return false;
    const parsed = parse(text);
    if (!parsed) return false;
    try {
      if (parsed.action === "call") {
        await call(parsed.target, parsed.task);
      } else {
        await sendSms(parsed.target, parsed.text);
      }
    } catch (error) {
      throw error;
    }
    return true;
  }

  window.QianbianPhone = {
    available,
    status,
    requestPermissions,
    openSettings,
    resolve,
    call,
    sendSms,
    handleTextCommand: handleCommand,
    handleVoiceCommand: handleCommand,
    parse,
  };
})();
