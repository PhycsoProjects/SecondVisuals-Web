/* =========================================================
   link.js — сторінка link.html: вхід у лаунчер через сайт.

   Лаунчер відкриває link.html?port=…&state=… і чекає на 127.0.0.1:port.
   Коли людина натискає «Увійти в лаунчер», сайт створює окремий ключ для
   лаунчера (не сесію сайту!) і переходить на http://127.0.0.1:port/done —
   тобто ключ іде ЛИШЕ на цей самий комп'ютер, у лаунчер. Пароль лаунчер не отримує.
   ========================================================= */

import { onAccount, currentUser, createLauncherToken } from "./sv-supabase.js";

const params = new URLSearchParams(location.search);
const port = Number(params.get("port"));
const state = params.get("state") || "";
const valid = Number.isInteger(port) && port >= 1024 && port <= 65535 && /^[a-f0-9]{32}$/.test(state);

const $ = (s) => document.querySelector(s);
function show(name) {
  document.querySelectorAll("[data-state]").forEach((e) => { e.hidden = e.dataset.state !== name; });
}

let done = false;

if (!valid) {
  show("bad");
} else {
  onAccount((acc) => {
    if (done) return;
    if (!acc) { show("signin"); return; }
    const nick = acc.user.displayName || (acc.user.email || "").split("@")[0];
    $("[data-nick]").textContent = nick;
    $("[data-email]").textContent = acc.user.email || "";
    const av = $("[data-avatar]");
    av.textContent = acc.avatar ? "" : nick.charAt(0).toUpperCase();
    av.style.backgroundImage = acc.avatar ? `url("${acc.avatar}")` : "";
    av.classList.toggle("has-photo", !!acc.avatar);
    show("confirm");
  });

  $("[data-confirm]").addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    if (!(await currentUser())) { show("signin"); return; }
    btn.disabled = true;
    try {
      const token = await createLauncherToken();
      done = true;
      show("done");
      location.href = `http://127.0.0.1:${port}/done?state=${state}&token=${encodeURIComponent(token)}`;
    } catch (e) {
      console.error("[link]", e);
      btn.disabled = false;
      show("signin");
    }
  });
}
