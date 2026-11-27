/*
 * Tartil iPhone ilovasi uchun qobiq (shim).
 * 1) Telegram Mini App obyektini o'rnini bosadi (panel kodi o'zgarmaydi).
 * 2) /api/* so'rovlarini Railway serveriga yo'naltiradi va kirish kodini (Bearer) qo'shadi.
 * 3) Kod yo'q bo'lsa, bir marta so'raydi va iPhone'da (Preferences) saqlaydi.
 */
(function () {
  "use strict";
  var API = "https://tartil-bot-production.up.railway.app";
  var KEY = "tartil_kod";
  var plugins = function () { return (window.Capacitor && window.Capacitor.Plugins) || {}; };

  function openExternal(u) {
    var b = plugins().Browser;
    if (b) { b.open({ url: u }); } else { window.open(u, "_blank", "noopener"); }
  }

  // 0) iPhone'da holat paneli va kesik (notch) ostida qolmasligi uchun yuqori xavfsiz hudud
  var safeCss = document.createElement("style");
  safeCss.textContent = ".top{padding-top:calc(env(safe-area-inset-top,0px) + 12px)!important}" +
    "#gbar{top:env(safe-area-inset-top,0px)!important}" +
    "html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none}" +
    "input,textarea{-webkit-user-select:text;user-select:text}" +
    "button,a,[onclick],.btn{touch-action:manipulation}" +
    "*{-webkit-overflow-scrolling:touch;-webkit-touch-callout:none}";
  (document.head || document.documentElement).appendChild(safeCss);

  // Orqaga tugmasi (iPhone'da Telegram tugmasi yo'q): ekranning yuqori chap burchagida va chapdan surish bilan
  var backHandler = null;
  var backBtn = null;
  function showBack() {
    if (!backBtn) {
      backBtn = document.createElement("button");
      backBtn.id = "ilova-back";
      backBtn.textContent = "\u2039 Orqaga";
      backBtn.setAttribute("style", "position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:60;border:0;border-radius:999px;padding:7px 13px;background:rgba(60,60,67,.82);color:#fff;font:600 15px -apple-system,sans-serif;display:none");
      backBtn.addEventListener("click", function () { if (backHandler) backHandler(); });
      (document.body || document.documentElement).appendChild(backBtn);
    }
    backBtn.style.display = "block";
  }
  function hideBack() { if (backBtn) backBtn.style.display = "none"; }
  var edgeX = null;
  document.addEventListener("touchstart", function (e) {
    edgeX = (backHandler && e.touches.length === 1 && e.touches[0].clientX < 24) ? e.touches[0].clientX : null;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (edgeX === null || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - edgeX;
    edgeX = null;
    if (dx > 70 && backHandler) backHandler();
  }, { passive: true });

  // Sudrash rejimi (DRAG) barmoq uzilganda qolib ketmasligi uchun: scroll bloklanib qolmasin
  function resetDrag() {
    try { if (typeof DRAG !== "undefined") { DRAG.on = false; } } catch (e) {}
    try { document.body && document.body.classList.remove("dragging"); } catch (e) {}
  }
  window.addEventListener("touchend", function () { setTimeout(resetDrag, 400); });
  window.addEventListener("touchcancel", function () { setTimeout(resetDrag, 100); });

  // 1) Telegram obyektini simulyatsiya qilish (tg.* chaqiruvlari xato bermasligi uchun)
  window.Telegram = window.Telegram || {};
  window.Telegram.WebApp = {
    initData: "ilova-app",   // bo'sh bo'lmasligi kerak: panel «faqat Telegram» xabarini ko'rsatmasligi uchun
    colorScheme: window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    ready: function () {}, expand: function () {}, close: function () {},
    isVersionAtLeast: function () { return false; },
    setHeaderColor: function () {}, setBackgroundColor: function () {},
    enableClosingConfirmation: function () {}, disableClosingConfirmation: function () {},
    onEvent: function () {},
    HapticFeedback: { impactOccurred: function () {}, notificationOccurred: function () {}, selectionChanged: function () {} },
    BackButton: { show: showBack, hide: hideBack, onClick: function (fn) { backHandler = fn; }, offClick: function () { backHandler = null; } },
    openLink: openExternal,
    openTelegramLink: openExternal
  };

  // 2) Kirish kodi va tayyorlik
  var token = "";
  var resolveReady;
  var ready = new Promise(function (res) { resolveReady = res; });

  function store(v) {
    var p = plugins().Preferences;
    return p ? p.set({ key: KEY, value: v }) : Promise.resolve(window.localStorage.setItem(KEY, v));
  }
  function load() {
    var p = plugins().Preferences;
    return p ? p.get({ key: KEY }).then(function (r) { return r.value || ""; })
              : Promise.resolve(window.localStorage.getItem(KEY) || "");
  }
  function clearStored() { return store(""); }

  // 3) Kod so'rash oynasi
  function askCode() {
    var box = document.getElementById("ilova-kirish");
    if (box) { box.style.display = "flex"; return; }
    box = document.createElement("div");
    box.id = "ilova-kirish";
    box.setAttribute("style", "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:99999;padding:20px;font:16px -apple-system,sans-serif");
    box.innerHTML =
      '<div style="background:#fff;color:#15171c;border-radius:16px;padding:22px;width:100%;max-width:340px">' +
      '<div style="font-weight:600;font-size:18px;margin-bottom:8px">Kirish kodi</div>' +
      '<div style="font-size:14px;color:#666;margin-bottom:12px">Botda <b>/ilova</b> yozing va chiqqan kodni kiriting.</div>' +
      '<input id="ilova-kod" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:10px">' +
      '<div id="ilova-xato" style="color:#e02424;font-size:13px;min-height:18px;margin-top:6px"></div>' +
      '<button id="ilova-ok" style="width:100%;margin-top:6px;padding:12px;font-size:16px;border:0;border-radius:10px;background:#2f7bf6;color:#fff">Kirish</button>' +
      '</div>';
    document.body.appendChild(box);
    var input = document.getElementById("ilova-kod");
    var btn = document.getElementById("ilova-ok");
    var submit = function () {
      var v = (input.value || "").trim();
      if (!v) { document.getElementById("ilova-xato").textContent = "Kodni kiriting."; return; }
      token = v;
      store(v).then(function () {
        box.style.display = "none";
        input.value = "";
        resolveReady();
      });
    };
    btn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    input.focus();
  }

  function startup() {
    load().then(function (v) {
      token = v;
      if (token) { resolveReady(); }
      else { askCode(); }
    });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", startup); }
  else { startup(); }

  // 4) So'rovlarni serverga yo'naltirish
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (typeof url !== "string" || url.indexOf("/api/") !== 0) { return origFetch(input, init); }
    init = init || {};
    return ready.then(function () {
      var headers = new Headers(init.headers || {});
      headers.set("Authorization", "Bearer " + token);
      headers.delete("X-Init-Data");   // ilovada Telegram imzosi yo'q: server kodni (Bearer) tekshiradi
      return origFetch(API + url, Object.assign({}, init, { headers: headers, mode: "cors" }));
    }).then(function (r) {
      if (r.status === 401) {
        // Kod noto'g'ri yoki eskirgan: saqlangan kodni o'chirib, qayta so'raymiz
        token = "";
        ready = new Promise(function (res) { resolveReady = res; });
        clearStored().then(askCode);
      }
      return r;
    });
  };
})();
