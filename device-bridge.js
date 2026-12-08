/* 千变 Android 壳：只读设备信号同步（步数/定位/通知权限）。网页端无 Capacitor 时自动跳过。 */
(function () {
  const SYNC_MS = 15 * 60 * 1000;
  const PERMISSION_KEY = "qianbian-device-permissions-asked";
  let started = false;
  let syncing = false;
  let registered = false;
  let notificationsReady = false;
  let notificationsSyncing = false;

  function plugin() {
    return window.Capacitor && window.Capacitor.Plugins
      ? window.Capacitor.Plugins.DeviceBridge
      : null;
  }

  function setupKeyboard() {
    if (!window.Capacitor) return;
    document.documentElement.classList.add("is-native-app");
    const keyboard = window.Capacitor.Plugins ? window.Capacitor.Plugins.Keyboard : null;
    if (!keyboard) return;
    const apply = (height) => {
      const value = Math.max(0, Math.round(Number(height) || 0));
      document.documentElement.style.setProperty("--keyboard-height", `${value}px`);
    };
    try {
      keyboard.addListener("keyboardWillShow", (info) => apply(info && info.keyboardHeight));
      keyboard.addListener("keyboardDidShow", (info) => apply(info && info.keyboardHeight));
      keyboard.addListener("keyboardWillHide", () => apply(0));
      keyboard.addListener("keyboardDidHide", () => apply(0));
    } catch {
      // 不支持时退回系统默认行为
    }
  }

  setupKeyboard();

  function request(path, options) {
    return fetch(path, { credentials: "same-origin", ...(options || {}) });
  }

  async function waitForPlugin(timeoutMs) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
      const bridge = plugin();
      if (bridge) return bridge;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    return null;
  }

  async function isLoggedIn() {
    try {
      const response = await request("/api/auth/me");
      return response.ok;
    } catch {
      return false;
    }
  }

  async function ensurePermissions(bridge) {
    if (localStorage.getItem(PERMISSION_KEY) === "1") return;
    try {
      await bridge.requestPermissions();
    } catch {
      // 用户拒绝或系统不支持时静默，下次启动再提示
    }
    localStorage.setItem(PERMISSION_KEY, "1");
  }

  async function ensureDeviceRegistration(bridge) {
    if (registered) return;
    try {
      const state = await bridge.hasDeviceToken();
      if (state && state.hasToken) {
        registered = true;
        return;
      }
      const device = await bridge.getDeviceId();
      if (!device || !device.deviceId) return;
      const response = await request("/api/device/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: device.deviceId,
          platform: "android",
          model: device.model || "",
        }),
      });
      if (!response.ok) return;
      const payload = await response.json();
      const data = payload && payload.data ? payload.data : payload;
      if (!data || !data.token) return;
      await bridge.setDeviceToken({ token: data.token });
      registered = true;
    } catch {
      // 注册失败下次同步再试
    }
  }

  async function syncLocalNotifications() {
    const notifications = window.Capacitor?.Plugins?.LocalNotifications;
    if (!notifications || notificationsSyncing) return;
    if (!(await isLoggedIn())) return;
    notificationsSyncing = true;
    try {
      if (!notificationsReady) {
        try {
          const permission = await notifications.checkPermissions();
          if (permission.display !== "granted") {
            await notifications.requestPermissions();
          }
        } catch {}
        notificationsReady = true;
      }
      const response = await request("/api/upcoming");
      if (!response.ok) return;
      const payload = await response.json();
      const data = payload && payload.data ? payload.data : payload;
      const items = [...(data.reminders || []), ...(data.tasks || [])];
      try {
        const pending = await notifications.getPending();
        const old = (pending.notifications || [])
          .filter((item) => Number(item.id) >= 9000)
          .map((item) => ({ id: item.id }));
        if (old.length) await notifications.cancel({ notifications: old });
      } catch {}
      const scheduled = [];
      items.forEach((item, index) => {
        const at = new Date(String(item.runAt || "").replace(" ", "T"));
        if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now() + 1000) return;
        const schedule = { at, allowWhileIdle: true };
        if (item.scheduleType === "daily") {
          schedule.repeats = true;
          schedule.every = "day";
        }
        scheduled.push({
          id: 9000 + index,
          title: item.type === "task" ? "千变简报" : "千变提醒",
          body: String(item.content || "").slice(0, 160),
          schedule,
        });
      });
      if (scheduled.length) {
        await notifications.schedule({ notifications: scheduled });
      }
    } catch {
      // 通知权限/调度失败不影响设备同步
    } finally {
      notificationsSyncing = false;
    }
  }
  window.qianbianSyncLocalNotifications = syncLocalNotifications;

  async function resolvePlace() {
    try {
      const response = await request("/api/location");
      if (!response.ok) return null;
      const payload = await response.json();
      return payload && payload.data ? payload.data : payload;
    } catch {
      return null;
    }
  }

  function finite(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
  }

  async function syncOnce(bridge) {
    if (syncing) return;
    if (!(await isLoggedIn())) {
      try {
        await bridge.clearDeviceToken();
      } catch {
        // 忽略
      }
      registered = false;
      return;
    }
    syncing = true;
    try {
      await ensurePermissions(bridge);
      await ensureDeviceRegistration(bridge);
      syncLocalNotifications();
      const [snapshot, place] = await Promise.all([
        bridge.getSnapshot().catch(() => null),
        resolvePlace(),
      ]);
      if (!place || !place.city) return;
      await bridge
        .setDeviceContext({ city: place.city, region: place.region || place.city })
        .catch(() => {});
      const location = (snapshot && snapshot.location) || {};
      const steps = (snapshot && snapshot.steps) || {};
      const body = {
        city: place.city,
        region: place.region || place.city,
        latitude: finite(location.latitude) ?? finite(place.latitude),
        longitude: finite(location.longitude) ?? finite(place.longitude),
        stepsTotal: Math.max(0, Math.round(finite(steps.today) || 0)),
        stepsDelta2h: Math.max(0, Math.round(finite(steps.delta2h) || 0)),
      };
      const response = await request("/api/care/signals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      // 服务端会用 GPS 坐标反查城市（运营商的 IP 城市经常是错的），
      // 把纠正后的城市回写到原生上下文，供语音通话和后台任务使用。
      let signal = null;
      try {
        signal = await response.json();
      } catch {}
      signal = signal && signal.data ? signal.data : signal;
      if (signal && signal.city && signal.city !== body.city) {
        await bridge
          .setDeviceContext({
            city: signal.city,
            region: signal.region || signal.city,
          })
          .catch(() => {});
      }
    } catch {
      // 设备信号失败不影响主流程
    } finally {
      syncing = false;
    }
  }

  async function start() {
    if (started) return;
    const bridge = await waitForPlugin(10000);
    if (!bridge) return;
    started = true;
    await syncOnce(bridge);
    setInterval(() => syncOnce(bridge), SYNC_MS);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) syncOnce(bridge);
    });
    window.addEventListener("online", () => syncOnce(bridge));
    // 登录成功后立即注册设备并同步一次，不必等 15 分钟间隔。
    window.addEventListener("qianbian:mobile-auth-success", () => syncOnce(bridge));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
