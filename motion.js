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

  /* ---- Page transition: a dark cover made of horizontal stripes fills the screen
         like scanlines, then lifts away on the new page (same idea as elementis.co) ---- */
  const WIPE_KEY = "page-wipe";
  const SCAN_STRIPES = 30; // number of horizontal stripes in the cover
  const SCAN_TAIL = 8; // stripes that are only part filled at the moving edge
  const SCAN_MS = 640; // time for the cover to fill, and to lift away

  /* Build the CSS mask for the cover at progress p (0 = hidden, 1 = full cover). */
  function scanMask(p) {
    const parts = [];
    for (let i = 0; i < SCAN_STRIPES; i++) {
      const a = (i / SCAN_STRIPES) * 100;
      const b = ((i + 1) / SCAN_STRIPES) * 100;
      let f = (p * (SCAN_STRIPES + SCAN_TAIL) - i) / SCAN_TAIL;
      f = f < 0 ? 0 : f > 1 ? 1 : f;
      if (f <= 0) {
        parts.push("transparent " + a + "% " + b + "%");
      } else if (f >= 1) {
        parts.push("#000 " + a + "% " + b + "%");
      } else {
        const cut = a + (b - a) * f;
        parts.push("#000 " + a + "% " + cut + "%, transparent " + cut + "% " + b + "%");
      }
    }
    return "linear-gradient(0deg, " + parts.join(", ") + ")";
  }

  function runScan(el, from, to, onDone) {
    if (reduceMotion) {
      if (onDone) onDone();
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / SCAN_MS);
      el.style.setProperty("--mask-gradient", scanMask(from + (to - from) * t));
      if (t < 1) requestAnimationFrame(step);
      else if (onDone) onDone();
    };
    el.style.setProperty("--mask-gradient", scanMask(from));
    requestAnimationFrame(step);
  }

  function makeScanCover(full) {
    const el = document.createElement("div");
    el.className = "page-scan";
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--mask-gradient", scanMask(full ? 1 : 0));
    return el;
  }

  function injectPageTransition() {
    // If we came from a link click, lift the cover off the new page.
    let came = false;
    try {
      came = sessionStorage.getItem(WIPE_KEY) === "1";
      sessionStorage.removeItem(WIPE_KEY);
    } catch (err) {}
    document.querySelectorAll(".page-scan").forEach((el) => el.remove());
    const clear = () => {
      document.querySelectorAll(".page-scan").forEach((el) => el.remove());
      document.documentElement.classList.remove("page-arrive");
      document.documentElement.style.background = "";
    };
    if (reduceMotion || !came) {
      clear();
      return;
    }
    // The head script already painted a black cover (html.page-arrive). Swap it for
    // the striped cover at full, then lift it.
    const el = makeScanCover(true);
    document.body.appendChild(el);
    document.documentElement.classList.remove("page-arrive");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        runScan(el, 1, 0, clear);
      });
    });
  }

  function initPageTransition() {
    if (reduceMotion) return;
    let leaving = false;
    // If the browser restores this page from back/forward cache, drop any cover.
    window.addEventListener("pageshow", (ev) => {
      if (!ev.persisted) return;
      leaving = false;
      document.querySelectorAll(".page-scan").forEach((el) => el.remove());
      document.documentElement.classList.remove("page-arrive");
      document.documentElement.style.background = "";
    });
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
      const el = makeScanCover(false);
      document.body.appendChild(el);
      runScan(el, 0, 1, () => {
        location.href = url.href;
      });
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
