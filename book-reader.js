/* iamjames e-book reader — reads EPUB files and PDF files in one clean overlay. */
(function () {
  "use strict";

  const SIZES = ["sm", "base", "lg", "xl", "2xl"];
  const FONTS = [
    { key: "serif", label: "Serif" },
    { key: "sans", label: "Sans" },
    { key: "mono", label: "Mono" }
  ];
  const THEMES = ["cream", "sepia", "charcoal", "dark"];
  const SETTINGS_KEY = "iamjames:reader:settings";
  const VOICE_KEY = "iamjames:reader:voice";
  const TTS_ENDPOINT = "api/tts";
  // Deepgram Aura-2 voices. Only Thalia and Arcas are allowed. GET api/tts can
  // replace this list when another service is set up.
  let TTS_VOICES = [
    { id: "aura-2-thalia-en", name: "Thalia (Female)" },
    { id: "aura-2-arcas-en", name: "Arcas (Male)" }
  ];
  let voiceCatalogLoaded = false;

  let overlay = null;
  let els = {};
  let state = {
    book: null,
    chapters: [],
    index: 0,
    meta: null,
    loading: false,
    error: null,
    fontSize: "lg",
    fontFamily: "serif",
    theme: "cream",
    pdf: false,
    pdfDoc: null,
    pdfTotal: 0,
    pdfCurrent: 1,
    voiceId: "aura-2-thalia-en"
  };

  // Read-aloud state. Audio comes from Fish Audio through the server; if that is
  // not set up (for example on GitHub Pages), the device voice reads instead.
  const speak = {
    active: false,
    loading: false,
    token: 0,
    chunks: [],
    paragraphs: [],
    cache: new Map(),
    urls: new Set(),
    player: null,
    audioUrl: null,
    browser: false
  };
  // Silent sound used to unlock one audio element during the click.
  const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

  let pdfObserver = null;
  let pdfRendered = new Set();
  let pdfJsPromise = null;
  let pdfScrollRaf = 0;
  let pdfBuildId = 0;

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      if (SIZES.includes(saved.fontSize)) state.fontSize = saved.fontSize;
      if (FONTS.some((f) => f.key === saved.fontFamily)) state.fontFamily = saved.fontFamily;
      if (THEMES.includes(saved.theme)) state.theme = saved.theme;
      const voice = localStorage.getItem(VOICE_KEY);
      if (voice && TTS_VOICES.some(function (v) { return v.id === voice; })) state.voiceId = voice;
    } catch (e) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ fontSize: state.fontSize, fontFamily: state.fontFamily, theme: state.theme })
      );
      localStorage.setItem(VOICE_KEY, state.voiceId);
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bookKey() {
    const b = state.book || {};
    return b.epubUrl || b.pdfUrl || b.id || "";
  }

  function resolveRelativePath(base, relative) {
    if (!base) return relative;
    if (relative.startsWith("/")) return relative.substring(1);
    const stack = base.split("/").filter(Boolean);
    relative.split("/").forEach(function (part) {
      if (part === "." || part === "") return;
      if (part === "..") stack.pop();
      else stack.push(part);
    });
    return stack.join("/");
  }

  async function parseEpub(arrayBuffer, fallbackTitle) {
    if (!window.JSZip) throw new Error("The EPUB parser script did not load.");
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const parser = new DOMParser();

    const containerFile = zip.file("META-INF/container.xml");
    if (!containerFile) throw new Error("Missing META-INF/container.xml in this EPUB.");
    const containerDoc = parser.parseFromString(await containerFile.async("text"), "application/xml");
    const rootfile = containerDoc.getElementsByTagName("rootfile")[0];
    const opfPath = rootfile && rootfile.getAttribute("full-path");
    if (!opfPath) throw new Error("No rootfile found in the EPUB container.");
    const opfFile = zip.file(opfPath);
    if (!opfFile) throw new Error("EPUB package file not found: " + opfPath);

    const opfDoc = parser.parseFromString(await opfFile.async("text"), "application/xml");
    function meta(tag) {
      const el = opfDoc.getElementsByTagName(tag)[0];
      return el && el.textContent ? el.textContent.trim() : "";
    }
    const title = meta("dc:title") || meta("title") || fallbackTitle || "Untitled";
    const author = meta("dc:creator") || meta("creator") || "James Brentlinger";
    let date = meta("dc:date") || meta("date") || "";
    if (/^\d{4}-\d{2}-\d{2}/.test(date)) date = date.slice(0, 4);

    const manifest = {};
    Array.from(opfDoc.getElementsByTagName("item")).forEach(function (el) {
      const id = el.getAttribute("id");
      const href = el.getAttribute("href");
      if (id && href) manifest[id] = { href: href, props: el.getAttribute("properties") || "" };
    });

    const baseDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
    const spinePaths = [];
    Array.from(opfDoc.getElementsByTagName("itemref")).forEach(function (el) {
      const idref = el.getAttribute("idref");
      const item = idref && manifest[idref];
      if (!item) return;
      if (item.props.split(/\s+/).includes("nav")) return;
      const clean = item.href.split("#")[0];
      const baseName = clean.split("/").pop() || "";
      if (/(cover|copyright|title[-_]?page|reedsy|^toc|^nav)/i.test(baseName)) return;
      const resolved = resolveRelativePath(baseDir, clean);
      if (!spinePaths.includes(resolved)) spinePaths.push(resolved);
    });
    if (!spinePaths.length) throw new Error("This EPUB has no reading order.");

    const chapters = [];
    let words = 0;
    for (const path of spinePaths) {
      const file = zip.file(path);
      if (!file) continue;
      const raw = await file.async("text");
      const oneChapterPerFile = /class="chapter-(number|title)"/.test(raw);
      const parts = oneChapterPerFile ? [raw] : raw.split(/(?=<h1[\s>])/i).filter(function (p) { return p.trim(); });
      parts.forEach(function (part) {
        const doc = parser.parseFromString(part, "text/html");
        let heading = "";
        const titleEl = doc.querySelector(".chapter-title");
        if (titleEl && titleEl.textContent) {
          heading = titleEl.textContent.replace(/\s+/g, " ").trim();
        } else {
          const h = doc.querySelector("h1") || doc.querySelector("h2") || doc.querySelector("h3");
          if (h && h.textContent) heading = h.textContent.replace(/\s+/g, " ").trim();
        }
        if (heading.length > 75) heading = heading.slice(0, 75) + "…";

        const paragraphs = [];
        doc.querySelectorAll("p, li, blockquote").forEach(function (node) {
          if (node.tagName === "BLOCKQUOTE" && node.querySelector("p")) return;
          const text = (node.textContent || "").replace(/\s+/g, " ").trim();
          if (!text || text === heading) return;
          paragraphs.push(text);
          words += text.split(/\s+/).length;
        });

        if (!heading && paragraphs.length < 5) return;
        if (paragraphs.length) {
          chapters.push({
            title: heading || "Section " + (chapters.length + 1),
            content: paragraphs
          });
        }
      });
    }
    if (!chapters.length) throw new Error("No readable chapters found in this EPUB.");
    return { title: title, author: author, date: date, words: words, chapters: chapters };
  }

  function loadPdfJs() {
    if (!pdfJsPromise) {
      pdfJsPromise = import("/vendor/pdfjs/pdf.min.mjs").then(function (lib) {
        lib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
        return lib;
      });
    }
    return pdfJsPromise;
  }

  function ensureDOM() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "br-overlay";
    overlay.id = "brOverlay";
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="br-modal" id="brModal" role="dialog" aria-modal="true" aria-label="E-book reader">' +
        '<aside class="br-side" id="brSide">' +
          '<div class="br-side-head">' +
            '<span class="br-kicker">Now Reading</span>' +
            '<button type="button" class="br-close br-close-mobile" id="brCloseMobile" aria-label="Close reader">✕</button>' +
          '</div>' +
          '<div class="br-book">' +
            '<div class="br-cover-wrap"><img id="brCover" alt="Book cover"></div>' +
            '<div class="br-book-text">' +
              '<h2 class="br-title" id="brTitle"></h2>' +
              '<p class="br-author" id="brAuthor"></p>' +
            '</div>' +
          '</div>' +
          '<div class="br-meta" id="brMeta"></div>' +
          '<label class="br-upload" for="brFile">' +
            '<input type="file" id="brFile" accept=".epub" hidden>' +
            '<span>Upload EPUB</span>' +
          '</label>' +
          '<div class="br-chapters-wrap" id="brChaptersWrap">' +
            '<div class="br-section-label" id="brListLabel">Chapters</div>' +
            '<div class="br-chapters" id="brChapters"></div>' +
          '</div>' +
          '<div class="br-controls" id="brControls">' +
            '<div class="br-section-label">Reading settings</div>' +
            '<div class="br-font-row" id="brFonts"></div>' +
            '<div class="br-size-row" id="brSizeRow">' +
              '<button type="button" id="brSizeDown" aria-label="Smaller text">A−</button>' +
              '<span id="brSizeLabel">LG</span>' +
              '<button type="button" id="brSizeUp" aria-label="Larger text">A+</button>' +
            '</div>' +
            '<div class="br-theme-row" id="brThemes"></div>' +
            '<div class="br-voice-row" id="brVoiceRow">' +
              '<label class="br-section-label" for="brVoice">Read aloud voice</label>' +
              '<select id="brVoice" class="br-voice" aria-label="Read aloud voice"></select>' +
            '</div>' +
          '</div>' +
        '</aside>' +
        '<section class="br-main">' +
          '<header class="br-head">' +
            '<span class="br-head-title" id="brChapterTitle"></span>' +
            '<span class="br-head-right">' +
              '<span id="brChapterCount"></span>' +
              '<button type="button" class="br-icon-btn" id="brFull" aria-label="Full screen" title="Full screen">⛶</button>' +
              '<button type="button" class="br-close" id="brClose" aria-label="Close reader">✕</button>' +
            '</span>' +
            '<div class="br-progress-track" aria-hidden="true"><span id="brProgressBar"></span></div>' +
          '</header>' +
          '<div class="br-body" id="brBody"></div>' +
          '<footer class="br-foot" id="brFoot">' +
            '<button type="button" id="brPrev">← Previous</button>' +
            '<span class="br-foot-mid">' +
              '<span id="brProgress"></span>' +
              '<button type="button" id="brSpeak" aria-pressed="false" title="Read this chapter aloud">▶ Read aloud</button>' +
            '</span>' +
            '<button type="button" id="brNext">Next →</button>' +
          '</footer>' +
        '</section>' +
      '</div>';
    document.body.appendChild(overlay);

    els = {
      modal: overlay.querySelector("#brModal"),
      side: overlay.querySelector("#brSide"),
      cover: overlay.querySelector("#brCover"),
      title: overlay.querySelector("#brTitle"),
      author: overlay.querySelector("#brAuthor"),
      meta: overlay.querySelector("#brMeta"),
      chaptersWrap: overlay.querySelector("#brChaptersWrap"),
      listLabel: overlay.querySelector("#brListLabel"),
      chapters: overlay.querySelector("#brChapters"),
      controls: overlay.querySelector("#brControls"),
      upload: overlay.querySelector(".br-upload"),
      fonts: overlay.querySelector("#brFonts"),
      sizeRow: overlay.querySelector("#brSizeRow"),
      sizeLabel: overlay.querySelector("#brSizeLabel"),
      themes: overlay.querySelector("#brThemes"),
      chapterTitle: overlay.querySelector("#brChapterTitle"),
      chapterCount: overlay.querySelector("#brChapterCount"),
      progressBar: overlay.querySelector("#brProgressBar"),
      body: overlay.querySelector("#brBody"),
      foot: overlay.querySelector("#brFoot"),
      progress: overlay.querySelector("#brProgress"),
      prev: overlay.querySelector("#brPrev"),
      next: overlay.querySelector("#brNext"),
      speak: overlay.querySelector("#brSpeak"),
      voice: overlay.querySelector("#brVoice"),
      voiceRow: overlay.querySelector("#brVoiceRow"),
      full: overlay.querySelector("#brFull"),
      file: overlay.querySelector("#brFile")
    };

    overlay.querySelector("#brClose").addEventListener("click", close);
    overlay.querySelector("#brCloseMobile").addEventListener("click", close);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!overlay.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        if (document.fullscreenElement) exitFullscreen();
        else close();
      } else if (e.key === "ArrowRight" && state.chapters.length) {
        goTo(state.index + 1);
      } else if (e.key === "ArrowLeft" && state.chapters.length) {
        goTo(state.index - 1);
      }
    });

    els.prev.addEventListener("click", function () { goTo(state.index - 1); });
    els.next.addEventListener("click", function () { goTo(state.index + 1); });
    els.full.addEventListener("click", toggleFullscreen);
    els.speak.addEventListener("click", function () {
      if (speak.active) stopSpeaking();
      else startSpeaking();
    });
    els.voice.addEventListener("change", function () {
      state.voiceId = els.voice.value;
      saveSettings();
      if (speak.active) {
        stopSpeaking();
        startSpeaking();
      }
    });
    overlay.querySelector("#brSizeDown").addEventListener("click", function () {
      const i = SIZES.indexOf(state.fontSize);
      if (i > 0) { state.fontSize = SIZES[i - 1]; saveSettings(); render(); }
    });
    overlay.querySelector("#brSizeUp").addEventListener("click", function () {
      const i = SIZES.indexOf(state.fontSize);
      if (i < SIZES.length - 1) { state.fontSize = SIZES[i + 1]; saveSettings(); render(); }
    });

    els.file.addEventListener("change", async function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      await openLocalFile(file);
      e.target.value = "";
    });

    loadVoiceCatalog();

    els.body.addEventListener("scroll", function () {
      if (!state.pdf || !state.pdfDoc) return;
      if (pdfScrollRaf) return;
      pdfScrollRaf = requestAnimationFrame(function () {
        pdfScrollRaf = 0;
        updatePdfCurrentFromScroll();
      });
    });
  }

  // Ask the server which voices it can use (Deepgram, or Fish Audio).
  function loadVoiceCatalog() {
    if (voiceCatalogLoaded) return;
    voiceCatalogLoaded = true;
    fetch(TTS_ENDPOINT, { headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (cfg) {
        if (!cfg || !Array.isArray(cfg.voices) || !cfg.voices.length) return;
        TTS_VOICES = cfg.voices;
        let saved = "";
        try { saved = localStorage.getItem(VOICE_KEY) || ""; } catch (e) {}
        state.voiceId = TTS_VOICES.some(function (v) { return v.id === saved; })
          ? saved
          : (cfg.defaultVoiceId || TTS_VOICES[0].id);
        if (els.voice) {
          els.voice.innerHTML = TTS_VOICES.map(function (v) {
            return '<option value="' + v.id + '">' + esc(v.name) + "</option>";
          }).join("");
          els.voice.value = state.voiceId;
        }
      })
      .catch(function () {});
  }

  function toggleFullscreen() {
    const el = els.modal;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }

  function exitFullscreen() {
    if (document.exitFullscreen) document.exitFullscreen();
  }

  function savePosition() {
    const key = bookKey();
    if (!key) return;
    let pos, pct;
    if (state.pdf) {
      if (!state.pdfTotal) return;
      pos = state.pdfCurrent;
      pct = Math.round((pos / state.pdfTotal) * 100);
    } else {
      if (!state.chapters.length) return;
      pos = state.index;
      pct = Math.round(((state.index + 1) / state.chapters.length) * 100);
    }
    try {
      localStorage.setItem("iamjames:reader:pos:" + key, String(pos));
      localStorage.setItem("iamjames:reader:pct:" + key, String(pct));
    } catch (e) {}
  }

  function goTo(index) {
    if (index < 0 || index >= state.chapters.length) return;
    if (speak.active) stopSpeaking();
    if (state.pdf) {
      state.index = index;
      savePosition();
      updateReaderChrome();
      scrollToPdfPage(index);
      return;
    }
    state.index = index;
    savePosition();
    render();
    if (els.body) els.body.scrollTop = 0;
  }

  function cleanupPdf() {
    if (pdfObserver) { pdfObserver.disconnect(); pdfObserver = null; }
    if (state.pdfDoc && state.pdfDoc.destroy) {
      try { state.pdfDoc.destroy(); } catch (e) {}
    }
    state.pdfDoc = null;
    state.pdfTotal = 0;
    state.pdfCurrent = 1;
    pdfRendered = new Set();
    pdfBuildId++;
  }

  function scrollToPdfPage(index) {
    const page = els.body.querySelector('.br-pdf-page[data-page="' + index + '"]');
    if (!page) return;
    const top = els.body.scrollTop + page.getBoundingClientRect().top - els.body.getBoundingClientRect().top - 20;
    els.body.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  async function renderPdfPage(doc, index, canvasHost, num) {
    if (pdfRendered.has(index)) return;
    pdfRendered.add(index);
    try {
      const page = await doc.getPage(num);
      const base = page.getViewport({ scale: 1 });
      const hostWidth = canvasHost.clientWidth || 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: (hostWidth / base.width) * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = "100%";
      canvas.style.height = "auto";
      canvas.style.display = "block";
      canvasHost.appendChild(canvas);
      const ctx = canvas.getContext("2d");
      await page.render({ canvasContext: ctx, viewport: viewport }).promise;
    } catch (err) {
      console.error("PDF page render error:", err);
      pdfRendered.delete(index);
    }
  }

  function buildPdfPages() {
    const doc = state.pdfDoc;
    if (!doc) return;
    const myBuild = ++pdfBuildId;
    const pagesHtml = state.chapters.map(function (_, i) {
      return '<div class="br-pdf-page" data-page="' + i + '" data-num="' + (i + 1) + '"><div class="br-pdf-loading">Page ' + (i + 1) + "</div></div>";
    }).join("");
    els.body.innerHTML = '<div class="br-pdf-pages" id="brPdfPages">' + pagesHtml + "</div>";

    // Set the aspect ratio of the first page so the shells have the right height.
    doc.getPage(1).then(function (first) {
      if (myBuild !== pdfBuildId) return;
      const vp = first.getViewport({ scale: 1 });
      const ratio = vp.width / vp.height;
      els.body.querySelectorAll(".br-pdf-page").forEach(function (el) {
        el.style.aspectRatio = String(ratio);
      });
      if (pdfObserver) pdfObserver.disconnect();
      pdfObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const i = Number(el.dataset.page);
            const host = el.querySelector(".br-pdf-loading") ? el : el;
            if (!el.querySelector("canvas")) {
              const loading = el.querySelector(".br-pdf-loading");
              if (loading) loading.remove();
              renderPdfPage(doc, i, el, i + 1);
            }
          });
        },
        { root: els.body, rootMargin: "900px 0px" }
      );
      els.body.querySelectorAll(".br-pdf-page").forEach(function (el) { pdfObserver.observe(el); });
    }).catch(function (err) {
      console.error("PDF first page error:", err);
    });
  }

  function updatePdfCurrentFromScroll() {
    if (!state.pdf || !state.pdfDoc) return;
    const pages = els.body.querySelectorAll(".br-pdf-page");
    if (!pages.length) return;
    const bodyRect = els.body.getBoundingClientRect();
    const mark = bodyRect.top + els.body.clientHeight * 0.35;
    let cur = 1;
    pages.forEach(function (p) {
      const r = p.getBoundingClientRect();
      if (r.top <= mark) cur = Number(p.dataset.page) + 1;
    });
    // If scrolled to the very bottom, show the last page.
    if (els.body.scrollTop + els.body.clientHeight >= els.body.scrollHeight - 4) cur = state.pdfTotal;
    if (cur !== state.pdfCurrent) {
      state.pdfCurrent = cur;
      state.index = cur - 1;
      savePosition();
      updateReaderChrome();
    }
  }

  function updateReaderChrome() {
    const total = state.pdf ? state.pdfTotal : state.chapters.length;
    const idx = state.pdf ? state.pdfCurrent - 1 : state.index;
    if (!total) return;
    const pct = state.pdf
      ? Math.round(((idx + 1) / total) * 100)
      : Math.round(((idx + 1) / total) * 100);
    const chapter = state.chapters[idx] || { title: "" };
    els.chapterTitle.textContent = state.pdf
      ? (state.meta && state.meta.title ? state.meta.title : chapter.title)
      : chapter.title;
    els.chapterCount.textContent = state.pdf
      ? "Page " + (idx + 1) + " of " + total
      : "Ch. " + (idx + 1) + " of " + total;
    els.progress.textContent = pct + "% read";
    els.progressBar.style.width = pct + "%";
    els.prev.disabled = idx <= 0;
    els.next.disabled = idx >= total - 1;
    els.chapters.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("is-active", Number(b.getAttribute("data-chapter")) === idx);
    });
    const active = els.chapters.querySelector("button.is-active");
    if (active && active.scrollIntoView) {
      try { active.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }
  }

  async function openPdf() {
    const buildStart = ++pdfBuildId;
    try {
      const pdfjs = await loadPdfJs();
      const doc = await pdfjs.getDocument({ url: state.book.pdfUrl }).promise;
      if (buildStart !== pdfBuildId) {
        try { doc.destroy(); } catch (e) {}
        return;
      }
      if (!overlay.classList.contains("is-open")) {
        try { doc.destroy(); } catch (e) {}
        return;
      }
      state.pdfDoc = doc;
      state.pdfTotal = doc.numPages;
      state.chapters = Array.from({ length: doc.numPages }, function (_, i) {
        return { title: "Page " + (i + 1), content: [] };
      });
      let saved = 1;
      try { saved = Number(localStorage.getItem("iamjames:reader:pos:" + bookKey())) || 1; } catch (e) {}
      state.pdfCurrent = Math.min(Math.max(saved, 1), doc.numPages);
      state.index = state.pdfCurrent - 1;
      state.loading = false;
      state.error = null;
      render();
      window.requestAnimationFrame(function () {
        scrollToPdfPage(state.index);
        updateReaderChrome();
      });
    } catch (err) {
      console.error("PDF load error:", err);
      state.loading = false;
      state.error = (err && err.message) || "Could not open this PDF.";
      render();
    }
  }

  function render() {
    if (!overlay) return;
    if (speak.active) stopSpeaking();
    const modal = els.modal;
    const isPdf = state.pdf;
    modal.setAttribute("data-theme", state.theme);
    modal.setAttribute("data-font", state.fontFamily);
    modal.setAttribute("data-size", state.fontSize);
    modal.classList.toggle("is-pdf", !!isPdf);

    const meta = state.meta || {};
    const book = state.book || {};
    els.title.textContent = meta.title || book.title || "";
    els.author.textContent = meta.author ? "By " + meta.author : "";
    if (book.coverUrl) {
      els.cover.src = book.coverUrl;
      els.cover.alt = (meta.title || book.title || "Book") + " cover";
    } else {
      els.cover.removeAttribute("src");
    }

    const metaBits = [];
    if (meta.date) metaBits.push(meta.date);
    if (meta.words) metaBits.push(meta.words.toLocaleString() + " words");
    metaBits.push(isPdf ? "PDF" : "EPUB");
    els.meta.innerHTML = metaBits.map(function (b) { return "<span>" + esc(b) + "</span>"; }).join("");

    // Fonts
    els.fonts.innerHTML = FONTS.map(function (f) {
      return '<button type="button" data-font-btn="' + f.key + '"' + (state.fontFamily === f.key ? ' class="is-active"' : "") + ">" + f.label + "</button>";
    }).join("");
    els.fonts.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.fontFamily = b.getAttribute("data-font-btn");
        saveSettings();
        render();
      });
    });

    // Themes
    els.themes.innerHTML = THEMES.map(function (t) {
      return '<button type="button" data-theme-btn="' + t + '" class="br-theme-dot br-theme-' + t + (state.theme === t ? " is-active" : "") + '" aria-label="' + t + ' theme" title="' + t + ' theme"></button>';
    }).join("");
    els.themes.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.theme = b.getAttribute("data-theme-btn");
        saveSettings();
        render();
      });
    });
    els.sizeLabel.textContent = state.fontSize.toUpperCase();

    els.listLabel.textContent = isPdf ? "Pages" : "Chapters";
    els.upload.hidden = isPdf;
    els.fonts.hidden = isPdf;
    els.sizeRow.hidden = isPdf;
    els.voiceRow.hidden = isPdf;
    els.speak.hidden = isPdf;
    els.chaptersWrap.hidden = false;
    els.controls.hidden = false;
    els.foot.hidden = false;
    els.voice.innerHTML = TTS_VOICES.map(function (v) {
      return '<option value="' + v.id + '">' + esc(v.name) + "</option>";
    }).join("");
    els.voice.value = state.voiceId;
    updateSpeakButton();

    if (state.loading) {
      els.chapters.innerHTML = "";
      els.chapterTitle.textContent = "Loading…";
      els.chapterCount.textContent = "";
      els.progress.textContent = "";
      els.progressBar.style.width = "0%";
      els.prev.disabled = true;
      els.next.disabled = true;
      els.body.innerHTML = '<div class="br-state"><div class="br-spinner"></div><h3>Opening book…</h3><p>' +
        (isPdf ? "Rendering the PDF pages." : "Reading the EPUB archive.") + "</p></div>";
      return;
    }

    if (state.error) {
      els.chapters.innerHTML = "";
      els.chapterTitle.textContent = "Could not open book";
      els.chapterCount.textContent = "";
      els.progress.textContent = "";
      els.progressBar.style.width = "0%";
      els.prev.disabled = true;
      els.next.disabled = true;
      els.body.innerHTML = '<div class="br-state"><h3>Could not open this book</h3><p>' + esc(state.error) + "</p></div>";
      return;
    }

    if (isPdf) {
      renderPdfSideList();
      els.body.innerHTML = "";
      buildPdfPages();
      updateReaderChrome();
      return;
    }

    els.chapters.innerHTML = state.chapters.map(function (ch, i) {
      return '<button type="button" data-chapter="' + i + '" class="' + (i === state.index ? "is-active" : "") + '"><span class="br-ch-num">' + String(i + 1).padStart(2, "0") + '</span><span class="br-ch-title">' + esc(ch.title) + "</span></button>";
    }).join("");
    els.chapters.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { goTo(Number(b.getAttribute("data-chapter"))); });
    });
    const activeCh = els.chapters.querySelector("button.is-active");
    if (activeCh && activeCh.scrollIntoView) {
      try { activeCh.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }

    const chapter = state.chapters[state.index] || { title: "Untitled", content: [] };
    const pct = Math.round(((state.index + 1) / state.chapters.length) * 100);
    els.chapterTitle.textContent = chapter.title;
    els.chapterCount.textContent = "Ch. " + (state.index + 1) + " of " + state.chapters.length;
    els.progress.textContent = pct + "% read";
    els.progressBar.style.width = pct + "%";
    els.prev.disabled = state.index <= 0;
    els.next.disabled = state.index >= state.chapters.length - 1;

    els.body.innerHTML =
      '<article class="br-article">' +
        '<p class="br-chapter-eyebrow">Chapter ' + (state.index + 1) + "</p>" +
        '<h3 class="br-chapter-heading">' + esc(chapter.title) + "</h3>" +
        chapter.content.map(function (p, i) { return '<p data-p="' + i + '">' + esc(p) + "</p>"; }).join("") +
      "</article>";
  }

  /* ---- Read aloud: Fish Audio with a device voice fallback ---- */
  function updateSpeakButton() {
    if (!els.speak) return;
    if (!speak.active) {
      els.speak.textContent = "▶ Read aloud";
      els.speak.title = "Read this chapter aloud";
    } else if (speak.loading) {
      els.speak.textContent = "◌ Loading…";
      els.speak.title = "The server is making the voice.";
    } else {
      els.speak.textContent = "■ Stop";
      els.speak.title = "Stop reading";
    }
    els.speak.classList.toggle("is-playing", speak.active);
    els.speak.setAttribute("aria-pressed", speak.active ? "true" : "false");
  }

  function clearHighlights() {
    if (!els.body) return;
    els.body.querySelectorAll("p.is-speaking").forEach(function (el) { el.classList.remove("is-speaking"); });
  }

  function highlightParagraph(index) {
    if (!els.body) return;
    const prev = els.body.querySelector("p.is-speaking");
    const el = els.body.querySelector('p[data-p="' + index + '"]');
    if (prev === el) return;
    if (prev) prev.classList.remove("is-speaking");
    if (!el) return;
    el.classList.add("is-speaking");
    if (el.scrollIntoView) {
      try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { el.scrollIntoView(); }
    }
  }

  function stopAudio() {
    if (speak.audioUrl) {
      speak.urls.delete(speak.audioUrl);
      try { URL.revokeObjectURL(speak.audioUrl); } catch (e) {}
      speak.audioUrl = null;
    }
    if (speak.player) {
      try {
        speak.player.onended = speak.player.ontimeupdate = speak.player.onerror = null;
        speak.player.pause();
        speak.player.removeAttribute("src");
        speak.player.load();
      } catch (e) {}
      speak.player = null;
    }
  }

  function stopSpeaking() {
    speak.token++;
    speak.active = false;
    speak.loading = false;
    speak.browser = false;
    stopAudio();
    speak.cache.clear();
    speak.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    speak.urls.clear();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    clearHighlights();
    updateSpeakButton();
  }

  // Split paragraphs into text chunks for the voice service. Deepgram needs
  // about 3 seconds per 100 characters from the server, so chunks stay small:
  // a short first chunk for a fast start, then 350-character chunks. The next
  // chunks are fetched while the current one plays.
  function buildSpeechChunks(paragraphs) {
    const FIRST_LIMIT = 180;
    const LIMIT = 350;
    const chunks = [];
    let cur = { text: "", paras: [] };
    function flush() {
      if (cur.text) { chunks.push(cur); cur = { text: "", paras: [] }; }
    }
    paragraphs.forEach(function (p, i) {
      const text = String(p || "").replace(/\s+/g, " ").trim();
      let rest = text;
      while (rest) {
        const limit = chunks.length === 0 ? FIRST_LIMIT : LIMIT;
        let piece = rest;
        if (piece.length > limit) {
          const cut = piece.slice(0, limit);
          const ends = [cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "), cut.lastIndexOf(", ")];
          const at = Math.max.apply(null, ends);
          if (at > limit * 0.5) piece = piece.slice(0, at + 1);
          else {
            const sp = cut.lastIndexOf(" ");
            piece = sp > 0 ? piece.slice(0, sp) : cut;
          }
        }
        rest = rest.slice(piece.length).trim();
        if (cur.text && cur.text.length + 1 + piece.length > limit) flush();
        const sep = cur.text ? 1 : 0;
        const start = cur.text.length + sep;
        cur.text = sep ? cur.text + " " + piece : piece;
        const end = start + piece.length;
        const last = cur.paras[cur.paras.length - 1];
        if (last && last.i === i && last.end + 1 === start) last.end = end;
        else cur.paras.push({ i: i, start: start, end: end });
      }
    });
    flush();
    return chunks;
  }

  async function requestSpeechOnce(text) {
    const res = await fetch(TTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text: text, voiceId: state.voiceId })
    });
    const type = (res.headers.get("content-type") || "").toLowerCase();
    if (!res.ok || type.indexOf("audio/") !== 0) {
      const err = new Error("The voice service is not available here.");
      err.status = res.status;
      throw err;
    }
    return res.blob();
  }

  // Try one more time when the server has a short problem (timeout, 5xx) before
  // giving up on the server voice.
  async function requestSpeech(text) {
    try {
      return await requestSpeechOnce(text);
    } catch (err) {
      const code = err && err.status;
      if (code && code < 500) throw err;
      return await requestSpeechOnce(text);
    }
  }

  function chunkUrl(token, index) {
    if (!speak.cache.has(index)) {
      const p = requestSpeech(speak.chunks[index].text).then(function (blob) {
        if (token !== speak.token) throw new Error("stopped");
        const url = URL.createObjectURL(blob);
        speak.urls.add(url);
        return url;
      });
      p.catch(function () {});
      speak.cache.set(index, p);
    }
    return speak.cache.get(index);
  }

  function prefetchChunk(token, index) {
    const check = function (i) {
      if (i < 0 || i >= speak.chunks.length || speak.cache.has(i)) return;
      chunkUrl(token, i).catch(function () {});
    };
    check(index);
    check(index + 1);
  }

  function startBrowserSpeech(token) {
    if (!("speechSynthesis" in window)) { stopSpeaking(); return; }
    speak.browser = true;
    speak.loading = false;
    if (speak.player) {
      try {
        speak.player.onended = speak.player.ontimeupdate = speak.player.onerror = null;
        speak.player.pause();
      } catch (e) {}
    }
    updateSpeakButton();
    if (els.speak) els.speak.title = "Fish Audio is not set up here, so the device voice is reading.";
    const paras = speak.paragraphs || [];
    let i = 0;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    const next = function () {
      if (token !== speak.token || !speak.active) return;
      if (i >= paras.length) { stopSpeaking(); return; }
      highlightParagraph(i);
      const u = new SpeechSynthesisUtterance(paras[i]);
      u.lang = "en-US";
      u.rate = 0.95;
      u.onend = function () { i++; next(); };
      u.onerror = function () { if (token === speak.token) stopSpeaking(); };
      try { window.speechSynthesis.speak(u); } catch (e) { stopSpeaking(); }
    };
    next();
  }

  async function playChunk(token, index) {
    if (token !== speak.token || !speak.active) return;
    const chunk = speak.chunks[index];
    if (!chunk) { stopSpeaking(); return; }
    prefetchChunk(token, index + 1);
    prefetchChunk(token, index + 2);
    if (chunk.paras[0]) highlightParagraph(chunk.paras[0].i);
    let url;
    try {
      url = await chunkUrl(token, index);
    } catch (err) {
      if (token !== speak.token || !speak.active) return;
      // Fish Audio is not set up or failed: use the device voice for this chapter.
      startBrowserSpeech(token);
      return;
    }
    if (token !== speak.token || !speak.active) return;
    const audio = speak.player;
    if (!audio) return;
    speak.audioUrl = url;
    audio.src = url;
    audio.ontimeupdate = function () {
      if (speak.player !== audio) return;
      const dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      if (!dur) return;
      const pos = (audio.currentTime / dur) * chunk.text.length;
      let para = chunk.paras[0];
      for (let k = 0; k < chunk.paras.length; k++) {
        if (pos >= chunk.paras[k].start) para = chunk.paras[k];
      }
      if (para) highlightParagraph(para.i);
    };
    audio.onended = function () {
      if (speak.player !== audio) return;
      if (speak.audioUrl === url) {
        speak.audioUrl = null;
        speak.urls.delete(url);
        try { URL.revokeObjectURL(url); } catch (e) {}
      }
      playChunk(token, index + 1);
    };
    audio.onerror = function () {
      if (speak.player !== audio || token !== speak.token) return;
      startBrowserSpeech(token);
    };
    try {
      await audio.play();
      if (token !== speak.token || !speak.active) return;
      if (speak.loading) {
        speak.loading = false;
        updateSpeakButton();
      }
    } catch (err) {
      if (speak.player !== audio || token !== speak.token) return;
      startBrowserSpeech(token);
    }
  }

  function startSpeaking() {
    if (state.pdf) return;
    const chapter = state.chapters[state.index];
    const paragraphs = (chapter && chapter.content) || [];
    if (!paragraphs.length) return;
    stopSpeaking();
    const token = ++speak.token;
    speak.active = true;
    speak.loading = true;
    speak.browser = false;
    speak.paragraphs = paragraphs;
    speak.chunks = buildSpeechChunks(paragraphs);
    speak.cache = new Map();
    // Make one audio element during the click so the browser lets it play later,
    // even when Fish Audio takes a while to answer.
    const player = new Audio();
    player.preload = "auto";
    speak.player = player;
    try {
      player.src = SILENT_WAV;
      const started = player.play();
      if (started && started.catch) started.catch(function () {});
    } catch (e) {}
    updateSpeakButton();
    playChunk(token, 0);
  }

  function renderPdfSideList() {
    els.chapters.innerHTML = state.chapters.map(function (ch, i) {
      return '<button type="button" data-chapter="' + i + '" class="' + (i === state.index ? "is-active" : "") + '"><span class="br-ch-num">' + String(i + 1).padStart(2, "0") + '</span><span class="br-ch-title">' + esc(ch.title) + "</span></button>";
    }).join("");
    els.chapters.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { goTo(Number(b.getAttribute("data-chapter"))); });
    });
  }

  async function openLocalFile(file) {
    ensureDOM();
    cleanupPdf();
    state.pdf = false;
    state.book = { title: file.name.replace(/\.epub$/i, ""), author: "", epubUrl: "", coverUrl: "", type: "epub" };
    state.chapters = [];
    state.index = 0;
    state.error = null;
    state.meta = { title: state.book.title, author: "", date: "", words: 0 };
    state.loading = true;
    render();
    try {
      const ab = await file.arrayBuffer();
      const parsed = await parseEpub(ab, state.book.title);
      state.meta = { title: parsed.title, author: parsed.author, date: parsed.date, words: parsed.words };
      state.chapters = parsed.chapters;
      state.index = 0;
    } catch (err) {
      console.error("EPUB load error:", err);
      state.error = (err && err.message) || "Could not read this file.";
    }
    state.loading = false;
    render();
  }

  async function open(book) {
    ensureDOM();
    cleanupPdf();
    loadSettings();
    state.book = book || {};
    const isPdf = state.book.type === "pdf" || (!!state.book.pdfUrl && !state.book.epubUrl);
    state.book.type = isPdf ? "pdf" : "epub";
    state.pdf = isPdf;
    state.chapters = [];
    state.index = 0;
    state.error = null;
    state.loading = true;
    state.meta = { title: state.book.title || "", author: state.book.author || "", date: state.book.year || "", words: 0 };

    overlay.hidden = false;
    requestAnimationFrame(function () { overlay.classList.add("is-open"); });
    document.documentElement.classList.add("br-locked");

    if (isPdf) {
      render();
      openPdf();
      return;
    }

    render();
    if (!state.book.epubUrl) {
      state.loading = false;
      state.error = "No EPUB file is linked to this book yet.";
      render();
      return;
    }

    try {
      const res = await fetch(state.book.epubUrl);
      if (!res.ok) throw new Error("Could not load the book file (HTTP " + res.status + ").");
      const buf = await res.arrayBuffer();
      const parsed = await parseEpub(buf, state.book.title);
      state.meta = { title: parsed.title, author: parsed.author, date: parsed.date, words: parsed.words };
      state.chapters = parsed.chapters;
      let saved = -1;
      try { saved = Number(localStorage.getItem("iamjames:reader:pos:" + bookKey())); } catch (e) {}
      state.index = saved >= 0 && saved < parsed.chapters.length ? saved : 0;
    } catch (err) {
      console.error("EPUB load error:", err);
      state.error = (err && err.message) || "Could not open this book.";
    }
    state.loading = false;
    render();
    if (!state.error) els.body.scrollTop = 0;
  }

  function close() {
    if (!overlay || !overlay.classList.contains("is-open")) return;
    if (document.fullscreenElement) exitFullscreen();
    if (speak.active) stopSpeaking();
    cleanupPdf();
    overlay.classList.remove("is-open");
    document.documentElement.classList.remove("br-locked");
    window.setTimeout(function () {
      if (!overlay.classList.contains("is-open")) {
        overlay.hidden = true;
        if (els.body) els.body.innerHTML = "";
        if (typeof window.onBookReaderClose === "function") window.onBookReaderClose();
      }
    }, 240);
  }

  window.BookReader = { open: open, close: close };
  window.getBookProgress = function (book) {
    const key = (book && (book.epubUrl || book.pdfUrl || book.id)) || "";
    if (!key) return 0;
    try { return Number(localStorage.getItem("iamjames:reader:pct:" + key)) || 0; } catch (e) { return 0; }
  };
})();
