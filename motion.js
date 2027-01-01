/* ============= MOTION, BLOBS & PAGE TRANSITIONS ============= */
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Inject shared moving-blob background ---- */
  function injectBlobBackground() {
    if (document.querySelector(".blob-bg")) return;
    const bg = document.createElement("div");
    bg.className = "blob-bg";
    bg.setAttribute("aria-hidden", "true");
    bg.innerHTML = `
      <div class="blob-field">
        <span class="blob b1"></span>
        <span class="blob b2"></span>
        <span class="blob b3"></span>
        <span class="blob b4"></span>
        <span class="blob b5"></span>
      </div>
      <span class="blob-pointer"></span>`;
    document.body.prepend(bg);
  }

  /* ---- Pointer-following blob ---- */
  function initPointerBlob() {
    const el = document.querySelector(".blob-pointer");
    if (!el || reduceMotion) return;
    if (window.matchMedia("(hover: none)").matches) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let active = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!active) {
          active = true;
          el.classList.add("is-on");
        }
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", () => el.classList.remove("is-on"));

    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---- Page transition: a quick TV static glitch on link clicks ---- */
  const WIPE_KEY = "page-wipe";
  const GLITCH_OUT_MS = 230; // static on the old page before it leaves
  const GLITCH_IN_MS = 220; // static on the new page before it clears

  // Small noise tiles (160px) that get tiled and stretched to fill the screen.
  // Drawing from small tiles keeps the animation cheap (smooth on low-end tablets).
  let glitchTiles = null;
  function getGlitchTiles() {
    if (glitchTiles) return glitchTiles;
    glitchTiles = [];
    const size = 160;
    for (let f = 0; f < 4; f++) {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      const img = ctx.createImageData(size, size);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        img.data[i] = v * 0.85; // slight cool green tint to match the site
        img.data[i + 1] = v;
        img.data[i + 2] = v * 0.9;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      glitchTiles.push(c);
    }
    return glitchTiles;
  }

  function makeGlitchOverlay() {
    const wrap = document.createElement("div");
    wrap.className = "page-glitch";
    wrap.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas");
    wrap.appendChild(cv);
    return wrap;
  }

  // Start drawing static frames. Returns a stop function.
  function startGlitch(wrap) {
    const canvas = wrap.querySelector("canvas");
    const tiles = getGlitchTiles();
    const w = (canvas.width = 360);
    const h = (canvas.height = Math.max(200, Math.round((360 * window.innerHeight) / Math.max(1, window.innerWidth))));
    const ctx = canvas.getContext("2d");
    let timer = 0;
    const frame = () => {
      ctx.imageSmoothingEnabled = false;
      // Fill the screen with one noise tile, tiled at a random offset.
      const tile = tiles[(Math.random() * tiles.length) | 0];
      const ox = (Math.random() * tile.width) | 0;
      const oy = (Math.random() * tile.height) | 0;
      for (let y = -oy; y < h; y += tile.height) {
        for (let x = -ox; x < w; x += tile.width) ctx.drawImage(tile, x, y);
      }
      // Tear a few horizontal bands sideways, like a weak TV signal.
      const bands = 2 + ((Math.random() * 3) | 0);
      for (let b = 0; b < bands; b++) {
        const by = (Math.random() * h) | 0;
        const bh = Math.min(4 + ((Math.random() * 18) | 0), h - by);
        if (bh < 1) continue;
        const dx = ((Math.random() - 0.5) * w * 0.25) | 0;
        const strip = ctx.getImageData(0, by, w, bh);
        ctx.putImageData(strip, dx, by);
      }
      // Now and then add a thin green roll bar, matching the site accent.
      if (Math.random() < 0.5) {
        ctx.fillStyle = "rgba(0, 255, 153, 0.2)";
        const gy = (Math.random() * h) | 0;
        ctx.fillRect(0, gy, w, 2 + ((Math.random() * 6) | 0));
      }
      timer = window.setTimeout(frame, 45);
    };
    frame();
    return () => window.clearTimeout(timer);
  }

  function injectPageTransition() {
    // If we came from a link click, show static on the new page, then clear it fast.
    let came = false;
    try {
      came = sessionStorage.getItem(WIPE_KEY) === "1";
      sessionStorage.removeItem(WIPE_KEY);
    } catch (err) {}
    document.querySelectorAll(".page-glitch, .page-transition").forEach((el) => el.remove());
    document.documentElement.classList.add("page-fade");
    if (reduceMotion || !came) return;
    const wrap = makeGlitchOverlay();
    document.body.appendChild(wrap);
    const stop = startGlitch(wrap);
    window.setTimeout(() => wrap.classList.add("is-out"), GLITCH_IN_MS);
    window.setTimeout(() => {
      stop();
      wrap.remove();
    }, GLITCH_IN_MS + 180);
  }

  function initPageTransition() {
    if (reduceMotion) return;
    let leaving = false;
    document.addEventListener("click", (e) => {
      if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest ? e.target.closest("a[href]") : null;
      if (!link || link.classList.contains("screenshot-item")) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      let url;
      try {
        url = new URL(link.href, location.href);
      } catch (err) {
        return;
      }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      leaving = true;
      try {
        sessionStorage.setItem(WIPE_KEY, "1");
      } catch (err) {}
      const wrap = makeGlitchOverlay();
      document.body.appendChild(wrap);
      const stop = startGlitch(wrap);
      window.setTimeout(() => {
        stop();
        location.href = url.href;
      }, GLITCH_OUT_MS);
    });
  }

  /* ---- Split hero name into moving letters ---- */
  function splitHero() {
    document.querySelectorAll("[data-split]").forEach((el) => {
      const text = el.textContent;
      let i = 0;
      el.textContent = "";
      for (const ch of text) {
        const span = document.createElement("span");
        span.className = "char";
        span.style.setProperty("--i", i);
        span.textContent = ch === " " ? "\u00a0" : ch;
        el.appendChild(span);
        i++;
      }
      if (reduceMotion) el.querySelectorAll(".char").forEach((c) => (c.style.opacity = 1));
    });
  }

  /* ---- Reveal on scroll ---- */
  function initReveal() {
    const els = document.querySelectorAll(".reveal:not(.is-visible)");
    els.forEach((el) => {
      const d = el.getAttribute("data-delay");
      if (d) el.style.setProperty("--delay", d);
    });
    if (!("IntersectionObserver" in window) || reduceMotion) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---- Count-up stats ---- */
  function initCounters() {
    const values = document.querySelectorAll(".stat-value");
    if (!values.length) return;
    const run = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || "";
      if (reduceMotion) {
        el.textContent = target + suffix;
        return;
      }
      const start = performance.now();
      const duration = 1300;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) {
      values.forEach(run);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    values.forEach((el) => io.observe(el));
  }

  /* ---- Role word flip ---- */
  function initFlipWords() {
    const wrap = document.getElementById("flipWords");
    if (!wrap || reduceMotion) return;
    const words = wrap.querySelectorAll(".flip-word");
    if (words.length < 2) return;
    let idx = 0;
    setInterval(() => {
      const current = words[idx];
      idx = (idx + 1) % words.length;
      const next = words[idx];
      current.classList.remove("is-active");
      current.classList.add("is-leaving");
      setTimeout(() => current.classList.remove("is-leaving"), 450);
      next.classList.remove("is-leaving");
      next.classList.add("is-active");
    }, 2400);
  }

  /* ---- Cursor glow on cards / rows ---- */
  function initCardGlow() {
    document.querySelectorAll(".card, .project-row").forEach((card) => {
      if (card.dataset.glow) return;
      card.dataset.glow = "1";
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---- Tabs ---- */
  function initTabs() {
    const wrap = document.querySelector(".exp-tabs[data-tabs]");
    if (!wrap) return;
    const indicator = wrap.querySelector(".exp-indicator");
    const tabs = wrap.querySelectorAll(".exp-tab");
    const panels = document.querySelectorAll(".exp-panel");
    if (!indicator) return;

    const move = (tab) => {
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.transform = `translateX(${tab.offsetLeft - tabs[0].offsetLeft}px)`;
    };
    const activate = (tab) => {
      const key = tab.dataset.exp;
      tabs.forEach((t) => {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      panels.forEach((panel) => {
        const on = panel.dataset.panel === key;
        panel.hidden = !on;
        if (on && !reduceMotion) {
          panel.classList.remove("is-entering");
          void panel.offsetWidth;
          panel.classList.add("is-entering");
        }
      });
      move(tab);
    };
    tabs.forEach((tab) => tab.addEventListener("click", () => activate(tab)));
    const active = wrap.querySelector(".exp-tab.is-active") || tabs[0];
    requestAnimationFrame(() => move(active));
    window.addEventListener("resize", () => move(wrap.querySelector(".exp-tab.is-active") || tabs[0]));
  }

  /* ---- Timeline fill ---- */
  function initTimeline() {
    const timeline = document.querySelector(".timeline");
    const fill = document.querySelector(".timeline-fill");
    if (!timeline || !fill) return;
    const items = timeline.querySelectorAll(".timeline-item");
    if (!("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("is-lit"));
      fill.style.height = "100%";
      return;
    }
    const itemObserver = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("is-lit")),
      { threshold: 0.4 }
    );
    items.forEach((i) => itemObserver.observe(i));

    let ticking = false;
    const update = () => {
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.82;
      const total = rect.height + start - vh * 0.35;
      const p = (start - rect.top) / total;
      fill.style.height = `${Math.max(0, Math.min(1, p)) * 100}%`;
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---- Skill bars ---- */
  function initSkillBars() {
    const fills = document.querySelectorAll(".skill-fill");
    fills.forEach((fill) => {
      const row = fill.closest(".skill-row");
      if (!row || row.dataset.bound) return;
      row.dataset.bound = "1";
      fill.style.setProperty("--w", `${fill.dataset.level}%`);
      if (reduceMotion || !("IntersectionObserver" in window)) {
        row.classList.add("is-visible");
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      io.observe(row);
    });
  }

  /* ---- Boot (callable again after dynamic content renders) ---- */
  function initMotion() {
    initReveal();
    initCardGlow();
    initSkillBars();
    initTabs();
    initTimeline();
    initCounters();
  }
  window.initMotion = initMotion;

  function boot() {
    injectBlobBackground();
    injectPageTransition();
    initPageTransition();
    initPointerBlob();
    splitHero();
    initFlipWords();
    initMotion();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // Re-run after app.js renders dynamic pages (DOMContentLoaded listeners run in order)
  document.addEventListener("DOMContentLoaded", () => setTimeout(initMotion, 0));
})();
