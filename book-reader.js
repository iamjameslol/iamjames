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
    pdfCurrent: 1
  };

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
    } catch (e) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ fontSize: state.fontSize, fontFamily: state.fontFamily, theme: state.theme })
      );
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
            '<span id="brProgress"></span>' +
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

    els.body.addEventListener("scroll", function () {
      if (!state.pdf || !state.pdfDoc) return;
      if (pdfScrollRaf) return;
      pdfScrollRaf = requestAnimationFrame(function () {
        pdfScrollRaf = 0;
        updatePdfCurrentFromScroll();
      });
    });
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
    els.chaptersWrap.hidden = false;
    els.controls.hidden = false;
    els.foot.hidden = false;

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
        chapter.content.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      "</article>";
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
