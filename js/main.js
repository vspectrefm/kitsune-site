/* I Accidentally Married a Kitsune · companion site
   Reads window.SITE_CONFIG (js/config.js), fills in art, and runs the effects.
   No network requests other than the site's own files. No tracking. */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var root = document.documentElement;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  /* ---------------- motion preference ---------------- */
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var stored = null;
  try { stored = localStorage.getItem("kitsune-motion"); } catch (e) {}
  function motionReduced() { return stored === "off" || (stored !== "on" && mq.matches); }
  function applyMotion() {
    root.classList.toggle("reduce-motion", motionReduced());
    var btn = $(".motion-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", motionReduced() ? "true" : "false");
      btn.textContent = motionReduced() ? "Motion reduced · turn on" : "Reduce motion";
    }
    document.dispatchEvent(new CustomEvent("motionchange"));
  }
  applyMotion();
  if (mq.addEventListener) mq.addEventListener("change", applyMotion);
  var mt = $(".motion-toggle");
  if (mt) mt.addEventListener("click", function () {
    stored = motionReduced() ? "on" : "off";
    try { localStorage.setItem("kitsune-motion", stored); } catch (e) {}
    applyMotion();
  });

  /* ---------------- helpers ---------------- */
  function hasSrc(a) { return a && typeof a.src === "string" && a.src.trim() !== ""; }
  function makeImg(a, opts) {
    opts = opts || {};
    var img = document.createElement("img");
    img.src = a.src;
    img.alt = (a.alt != null && a.alt !== "") ? a.alt : (opts.fallbackAlt || "");
    if (a.width > 0 && a.height > 0) { img.width = a.width; img.height = a.height; }
    img.decoding = "async";
    img.loading = opts.eager ? "eager" : "lazy";
    if (opts.eager) img.setAttribute("fetchpriority", "high");
    // If a file is missing, remove it quietly instead of showing a broken icon.
    img.addEventListener("error", function () {
      if (opts.onError) opts.onError(img); else img.remove();
    });
    return img;
  }
  function hideNeeds(name) {
    $$('[data-needs="' + name + '"]').forEach(function (el) { el.hidden = true; });
  }

  /* ---------------- OoC link ---------------- */
  var url = (C.oocUrl || "").trim();
  if (/^https?:\/\//i.test(url)) {
    root.classList.add("has-ooc");
    $$("[data-ooc]").forEach(function (a) { a.href = url; a.hidden = false; });
  }

  /* ---------------- hero poster ---------------- */
  var hero = C.hero || {};
  var heroSlot = $('[data-slot="hero"]');
  function noPoster() { root.classList.add("no-poster"); root.classList.remove("poster-lettered"); if (heroSlot) heroSlot.hidden = true; }
  if (heroSlot && hasSrc({ src: hero.poster })) {
    heroSlot.appendChild(makeImg(
      { src: hero.poster, width: hero.width, height: hero.height, alt: hero.alt },
      { eager: true, fallbackAlt: "Poster art of Kohaku for I Accidentally Married a Kitsune.", onError: function (img) { img.remove(); noPoster(); } }
    ));
    heroSlot.hidden = false;
    heroSlot.classList.add("has-img");
    if (hero.posterHasLettering !== false) root.classList.add("poster-lettered");
  } else {
    noPoster();
  }

  /* ---------------- prologue ---------------- */
  var pro = C.prologue || {};
  var panels = (pro.panels || []).filter(hasSrc);
  var comic = $('[data-slot="prologue"]');
  if (comic && panels.length) {
    comic.style.setProperty("--comic-gap", (Number(pro.gap) || 0) + "px");
    panels.forEach(function (p, i) {
      comic.appendChild(makeImg(p, { eager: false, fallbackAlt: "Prologue, part " + (i + 1) + " of " + panels.length + "." }));
    });
    var tl = $('[data-slot="transcript"]');
    var lines = pro.transcript || [];
    if (tl && lines.length) {
      lines.forEach(function (line) { var li = document.createElement("li"); li.textContent = line; tl.appendChild(li); });
    } else if (tl) { tl.closest("details").hidden = true; }
  } else {
    hideNeeds("prologue");
  }

  /* ---------------- cast art ---------------- */
  var cast = C.cast || {};
  $$('[data-slot="cast"]').forEach(function (fig) {
    var a = cast[fig.getAttribute("data-key")];
    var entry = fig.closest(".entry, .feature");
    if (hasSrc(a)) {
      fig.appendChild(makeImg(a, { onError: function (img) { img.remove(); fig.hidden = true; if (entry) entry.classList.add("no-art"); } }));
      fig.hidden = false;
    } else {
      fig.hidden = true;
      if (entry) entry.classList.add("no-art");
    }
  });

  /* ---------------- ornaments (optional generated art) ---------------- */
  var orn = C.ornaments || {};
  var ornClass = { streetBanner: "has-banner", duskScene: "has-dusk-scene", mapleSprig: "has-sprig", sumiSprite: "has-sumi-sprite" };
  $$('[data-slot="ornament"]').forEach(function (el) {
    var key = el.getAttribute("data-key");
    var a = orn[key];
    if (!hasSrc(a)) return; // keep the drawn fallback (or stay hidden)
    var fallback = Array.prototype.map.call(el.children, function (node) {
      return { node: node, hidden: node.getAttribute("hidden") };
    });
    var img = makeImg(a, {
      onError: function (im) {
        im.remove();
        fallback.forEach(function (f) {
          if (f.hidden === null) f.node.removeAttribute("hidden");
          else f.node.setAttribute("hidden", f.hidden);
        });
        if (!fallback.length) el.hidden = true;
        if (ornClass[key]) root.classList.remove(ornClass[key]);
      }
    });
    // SVG elements do not reflect the HTML .hidden property. Set the CSS-matched attribute.
    fallback.forEach(function (f) { f.node.setAttribute("hidden", ""); });
    el.appendChild(img);
    el.hidden = false;
    if (ornClass[key]) root.classList.add(ornClass[key]);
  });

  /* ---------------- alternate covers ---------------- */
  var covers = (C.covers || []).filter(hasSrc);
  var list = $('[data-slot="covers"]');
  var dlg = $(".lightbox");
  if (list && covers.length) {
    covers.forEach(function (c, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.className = "cover-btn";
      b.setAttribute("aria-label", "View alternate cover" + (c.character ? " featuring " + c.character : "") + " larger");
      b.appendChild(makeImg(c, { fallbackAlt: "Alternate cover" + (c.character ? " featuring " + c.character : "") + "." }));
      if (c.character) { var s = document.createElement("span"); s.textContent = c.character; s.setAttribute("aria-hidden", "true"); b.appendChild(s); }
      b.addEventListener("click", function () { openLightbox(i, b); });
      li.appendChild(b); list.appendChild(li);
    });
  } else {
    hideNeeds("covers");
  }

  var lbIndex = 0, lbReturn = null;
  function showCover(i) {
    lbIndex = (i + covers.length) % covers.length;
    var c = covers[lbIndex];
    var img = $(".lightbox__img", dlg);
    img.src = c.src;
    img.alt = c.alt || ("Alternate cover" + (c.character ? " featuring " + c.character : "") + ".");
    $(".lightbox__caption", dlg).textContent = (c.character ? c.character + " · " : "") + (lbIndex + 1) + " of " + covers.length;
  }
  function openLightbox(i, from) {
    if (!dlg || typeof dlg.showModal !== "function") { window.open(covers[i].src, "_blank", "noopener"); return; }
    lbReturn = from;
    var multi = covers.length > 1;
    $(".lightbox__prev", dlg).hidden = !multi; $(".lightbox__next", dlg).hidden = !multi;
    showCover(i);
    dlg.showModal();
    $(".lightbox__close", dlg).focus();
  }
  if (dlg) {
    $(".lightbox__prev", dlg).addEventListener("click", function () { showCover(lbIndex - 1); });
    $(".lightbox__next", dlg).addEventListener("click", function () { showCover(lbIndex + 1); });
    dlg.addEventListener("keydown", function (e) {
      if (covers.length < 2) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); showCover(lbIndex - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); showCover(lbIndex + 1); }
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (lbReturn) lbReturn.focus(); });
  }

  /* ---------------- reveal on scroll ---------------- */
  $$(".attempt").forEach(function (el, i) { var s = $(".seal--verdict", el); if (s) s.style.setProperty("--i", i); });
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- header state, progress bar, red thread, active nav ---------------- */
  var header = $(".site-header");
  var thread = $(".thread__path");
  var threadLen = 0;
  if (thread && thread.getTotalLength) {
    threadLen = thread.getTotalLength();
    thread.style.strokeDasharray = threadLen;
  }
  var navLinks = $$(".nav__links a");
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, y / max);
    if (header) { header.classList.toggle("is-scrolled", y > 8); header.style.setProperty("--progress", p.toFixed(4)); }
    if (thread && threadLen) thread.style.strokeDashoffset = motionReduced() ? 0 : (threadLen * (1 - Math.max(.04, p))).toFixed(1);
    var current = -1;
    sections.forEach(function (sec, i) { if (sec && !sec.hidden && sec.getBoundingClientRect().top < window.innerHeight * .4) current = i; });
    navLinks.forEach(function (a, i) { if (i === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  document.addEventListener("motionchange", onScroll);
  onScroll();

  /* ---------------- hero poster tilt (fine pointers only) ---------------- */
  var art = $(".hero__art");
  if (art && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    var heroEl = $(".hero");
    heroEl.addEventListener("pointermove", function (e) {
      if (motionReduced()) return;
      var r = art.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      art.style.setProperty("--ry", (dx * 6).toFixed(2) + "deg");
      art.style.setProperty("--rx", (-dy * 4).toFixed(2) + "deg");
    });
    heroEl.addEventListener("pointerleave", function () { art.style.setProperty("--ry", "0deg"); art.style.setProperty("--rx", "0deg"); });
  }

  /* ---------------- click-to-stamp seals ---------------- */
  var stampGlyphs = ["縁", "狐", "印", "済"];
  $$(".stamp-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var host = btn.closest(".hero__plate, .feature__body") || btn.parentElement;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      var hr = host.getBoundingClientRect();
      var m = document.createElement("span");
      m.className = "stamp-mark"; m.setAttribute("aria-hidden", "true");
      m.textContent = stampGlyphs[Math.floor(Math.random() * stampGlyphs.length)];
      m.style.left = (10 + Math.random() * (hr.width - 80)) + "px";
      m.style.top = (10 + Math.random() * (hr.height - 80)) + "px";
      m.style.setProperty("--r", (Math.random() * 30 - 15).toFixed(1) + "deg");
      host.appendChild(m);
      setTimeout(function () { m.remove(); }, motionReduced() ? 1500 : 4200);
    });
  });

  /* ---------------- Sumi peek ---------------- */
  var peek = $(".sumi-peek");
  var lines = (C.sumiLines || []).filter(Boolean);
  if (peek && lines.length) {
    var bubble = $(".sumi-peek__bubble", peek), li = 0, hideT;
    peek.addEventListener("click", function () {
      bubble.textContent = lines[li % lines.length]; li++;
      peek.classList.remove("is-poked"); void peek.offsetWidth; peek.classList.add("is-poked", "is-talking");
      clearTimeout(hideT);
      hideT = setTimeout(function () { peek.classList.remove("is-talking"); }, 4200);
    });
  } else if (peek) { peek.hidden = true; }

  /* ---------------- foxfire wisps in the dusk section ---------------- */
  var ff = $(".foxfire");
  if (ff) {
    for (var i = 0; i < 14; i++) {
      var w = document.createElement("span");
      w.className = "wisp";
      w.style.left = (Math.random() * 100).toFixed(1) + "%";
      w.style.setProperty("--s", (6 + Math.random() * 10).toFixed(0) + "px");
      w.style.setProperty("--d", (11 + Math.random() * 10).toFixed(1) + "s");
      w.style.setProperty("--delay", (-Math.random() * 18).toFixed(1) + "s");
      w.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
      ff.appendChild(w);
    }
  }

  /* ---------------- falling maple leaves in the hero ---------------- */
  var canvas = $(".hero__leaves");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var leaves = [], raf = 0, W = 0, H = 0, dpr = 1, visible = true;
    var colors = ["#d6512a", "#c8642e", "#e08a3c", "#b8432a"];
    var leafPath = new Path2D("M0 -10 L1.4 -5.6 L4.4 -7.6 L3.6 -3.6 L8 -4.4 L5.2 -1.2 L8.8 0.8 L4 1.6 L5.2 5.2 L1.2 3.2 L0.4 9.2 L-0.4 9.2 L-1.2 3.2 L-5.2 5.2 L-4 1.6 L-8.8 0.8 L-5.2 -1.2 L-8 -4.4 L-3.6 -3.6 L-4.4 -7.6 L-1.4 -5.6 Z");
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : -20,
        s: .7 + Math.random() * 1.1, vy: .25 + Math.random() * .45, vx: (Math.random() - .5) * .3,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * .02, ph: Math.random() * 6.28,
        c: colors[Math.floor(Math.random() * colors.length)], a: .25 + Math.random() * .35
      };
    }
    function init() {
      resize();
      var n = Math.round(Math.min(16, Math.max(7, W / 90)));
      leaves = []; for (var i = 0; i < n; i++) leaves.push(spawn(true));
    }
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < leaves.length; i++) {
        var L = leaves[i];
        L.ph += .012; L.y += L.vy; L.x += L.vx + Math.sin(L.ph) * .45; L.r += L.vr;
        if (L.y > H + 20 || L.x < -30 || L.x > W + 30) leaves[i] = spawn(false);
        ctx.save();
        ctx.translate(L.x, L.y); ctx.rotate(L.r);
        ctx.scale(L.s * Math.cos(L.ph * .8), L.s); // flutter
        ctx.globalAlpha = L.a; ctx.fillStyle = L.c; ctx.fill(leafPath);
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !motionReduced() && !document.hidden) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    init(); start();
    window.addEventListener("resize", function () { init(); });
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    document.addEventListener("motionchange", function () { if (motionReduced()) { stop(); ctx.clearRect(0, 0, W, H); } else start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
    }
  }
})();
