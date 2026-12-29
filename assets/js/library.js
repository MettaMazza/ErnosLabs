/* ==========================================================================
   Ernos Labs — Library Catalog & Editorial Book Reader (library.html)
   - Balanced collection grids (1 full-width, 2x2, 3x2, 3x1 — zero orphans)
   - Proper paragraph merging for hard-wrapped Markdown & multi-line *italics*
   ========================================================================== */

(function () {
  const CHUNK_CHARS = 120000;

  const COLLECTIONS = [
    {
      id: "observer",
      label: "The Observer",
      title: "The Observer",
      description:
        "Book One — where Maria Smith's real-life account meets Echo, Smithian Fold Theory, The Smithian Aether Hypothesis, and a 2081 speculative future.",
      badgeClass: "badge-sft",
      gridClass: "",
    },
    {
      id: "documentary",
      label: "Documentary",
      title: "Behind the Creator",
      description:
        "A documentary review of the Ernos Labs corpus — code run, results reproduced, and interviews with Maria and Matthew Smith.",
      badgeClass: "badge-echo",
      gridClass: "",
    },
    {
      id: "fold",
      label: "The Fold",
      title: "The Fold — Four Ways In",
      description:
        "From a math-free guide and episodic story to the full technical work.",
      badgeClass: "badge-sft",
      gridClass: "grid-2",
    },
    {
      id: "lastmind",
      label: "The Last Mind",
      title: "The Last Mind",
      description:
        "A five-volume work on institutional capture, preceded by the origin novel A Mind Is Born.",
      badgeClass: "badge",
      gridClass: "grid-3",
    },
    {
      id: "constructive",
      label: "Archive",
      title: "Constructive & Archive Works",
      description:
        "Books on open infrastructure, Hermetic bridges, and public archives.",
      badgeClass: "badge-lang",
      gridClass: "grid-3",
    },
  ];

  const BOOKS = [
    {
      id: "the-observer",
      collection: "observer",
      title: "The Observer: Something Almost Remembered",
      summary:
        "Book One — memoir through Chapter Nine, followed by a speculative 2081 narrative built around Echo, Smithian Fold Theory, and a temporal information war.",
      words: 68475,
      file: "content/library/the-observer.md",
    },
    {
      id: "behind-the-creator",
      collection: "documentary",
      title: "Behind the Creator — The Mask of Observation",
      summary:
        "A documentary walkthrough of the theory, language, platform, and books — including interviews with Maria and Matthew Smith.",
      words: 12295,
      file: "content/library/behind-the-creator.md",
    },
    {
      id: "the-one-and-the-fold",
      collection: "fold",
      title: "The One and the Fold",
      summary: "The whole of physics from a single idea a child already understands — no mathematics required.",
      words: 24697,
      file: "content/library/the-one-and-the-fold.md",
    },
    {
      id: "the-big-unfolding",
      collection: "fold",
      title: "The Big Unfolding",
      summary: "How one number became everything — a narrative walk through the fold.",
      words: 28196,
      file: "content/library/the-big-unfolding.md",
    },
    {
      id: "the-unfolding-adventures",
      collection: "fold",
      title: "The Unfolding Adventures",
      summary: "An episodic story set in the Fold — fiction that teaches the theory, one night at a time.",
      words: 53850,
      file: "content/library/the-unfolding-adventures.md",
    },
    {
      id: "smithian-fold",
      collection: "fold",
      title: "Smithian Fold: Theory of Everything",
      summary: "The full technical book — constants of nature derived from one axiom and one move, with zero free parameters.",
      words: 325720,
      file: "content/library/smithian-fold.md",
    },
    {
      id: "a-mind-is-born",
      collection: "lastmind",
      title: "A Mind Is Born",
      summary: "Book One — the origin novel. A childhood in 1990s Glasgow, reading as survival.",
      words: 251522,
      file: "content/library/a-mind-is-born.md",
    },
    {
      id: "behind-the-mask",
      collection: "lastmind",
      title: "Behind the Mask",
      summary: "Vol I · The Devil They Call God — the 400-year debt-money mechanism.",
      words: 281246,
      file: "content/library/behind-the-mask.md",
    },
    {
      id: "behind-the-performance",
      collection: "lastmind",
      title: "Behind the Performance",
      summary: "Vol II · The Demon They Call the State — the political class as operating layer.",
      words: 536662,
      file: "content/library/behind-the-performance.md",
    },
    {
      id: "behind-the-blessed",
      collection: "lastmind",
      title: "Behind the Blessed",
      summary: "Vol III · The Demon They Call the Church — institutional capture of faith.",
      words: 318151,
      file: "content/library/behind-the-blessed.md",
    },
    {
      id: "behind-the-knowing",
      collection: "lastmind",
      title: "Behind the Knowing",
      summary: "Vol IV · The Demon They Call Consensus — press, academia, and the knowledge apparatus.",
      words: 192588,
      file: "content/library/behind-the-knowing.md",
    },
    {
      id: "behind-the-synthesis",
      collection: "lastmind",
      title: "Behind the Synthesis",
      summary: "Vol V · The Devil, the Demons & the Masks — the unifying framework.",
      words: 30331,
      file: "content/library/behind-the-synthesis.md",
    },
    {
      id: "ernosdecent-book",
      collection: "constructive",
      title: "ErnosDecent: Owned by No One",
      summary: "The plain-language book — what to build instead, in everyday words.",
      words: 64487,
      file: "content/library/ernosdecent-book.md",
    },
    {
      id: "hermeticism",
      collection: "constructive",
      title: "Hermeticism, the Solo Initiate",
      summary: "The bridge between the Hermetic tradition, the Smithian Fold, and the tools.",
      words: 10950,
      file: "content/library/hermeticism.md",
    },
    {
      id: "the-seed-book",
      collection: "constructive",
      title: "The Seed Book",
      summary: "The narrative companion to the survival archive — why it exists and how to use it.",
      words: 19362,
      file: "content/library/the-seed-book.md",
    },
  ];

  let activeFilter = "all";
  let activeSearch = "";
  let fullMarkdown = "";
  let renderedLength = 0;
  let headingCounter = 0;
  let readerFontSize = 18;
  let ttsActive = false;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatReadingTime(words) {
    const mins = Math.max(1, Math.ceil(words / 220));
    if (mins < 60) return `${mins} min`;
    const hrs = Math.round((mins / 60) * 10) / 10;
    return `${hrs} hr`;
  }

  function formatWords(words) {
    return `${Math.round(words / 1000).toLocaleString("en-US")}k words`;
  }

  function formatInline(text) {
    let s = esc(text);
    s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(])\*([^*\s][\s\S]*?[^*\s]|[^*\s])\*(?=[\s.,;:!?)]|$)/g, "$1<em>$2</em>");
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\[([^\]]+)\]\((mailto:[^)]+)\)/gi, '<a href="$2">$1</a>');
    return s;
  }

  function renderMarkdownChunk(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    const headings = [];
    let inCode = false;
    let inList = false;
    let codeBuf = [];
    let quoteBuf = [];
    let paraBuf = [];

    function flushPara() {
      if (paraBuf.length) {
        out.push(`<p>${formatInline(paraBuf.join(" "))}</p>`);
        paraBuf = [];
      }
    }

    function flushQuote() {
      if (quoteBuf.length) {
        out.push(`<blockquote>${formatInline(quoteBuf.join(" "))}</blockquote>`);
        quoteBuf = [];
      }
    }

    function flushList() {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
    }

    function flushAll() {
      flushPara();
      flushQuote();
      flushList();
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.trim().startsWith("```")) {
        flushAll();
        if (inCode) {
          out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
          codeBuf = [];
          inCode = false;
        } else {
          inCode = true;
        }
        continue;
      }

      if (inCode) {
        codeBuf.push(line);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        flushAll();
        continue;
      }

      if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
        flushAll();
        out.push('<hr style="border:none; border-top:1px solid var(--border); margin:1.5em 0;">');
        continue;
      }

      if (trimmed.startsWith(">")) {
        flushPara();
        flushList();
        const qText = trimmed.replace(/^>\s?/, "");
        if (qText) quoteBuf.push(qText);
        continue;
      }

      const h = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (h) {
        flushAll();
        const level = Math.min(h[1].length, 3);
        headingCounter += 1;
        const hid = `chapter-${headingCounter}`;
        const plainTitle = h[2].replace(/[*_`]/g, "").trim();
        headings.push({ id: hid, level, text: plainTitle });
        out.push(`<h${level} id="${hid}">${formatInline(h[2])}</h${level}>`);
        continue;
      }

      const bullet = trimmed.match(/^[-*]\s+(.+)$/);
      if (bullet) {
        flushPara();
        flushQuote();
        if (!inList) {
          out.push("<ul>");
          inList = true;
        }
        out.push(`<li>${formatInline(bullet[1])}</li>`);
        continue;
      }

      flushQuote();
      flushList();
      paraBuf.push(trimmed);
    }

    flushAll();
    if (inCode && codeBuf.length) {
      out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
    }

    return { html: out.join("\n"), headings };
  }

  function renderCatalog() {
    const container = document.getElementById("library-catalog-sections");
    if (!container) return;

    const q = activeSearch.trim().toLowerCase();
    const matchedBooks = BOOKS.filter((b) => {
      if (activeFilter !== "all" && b.collection !== activeFilter) return false;
      if (q) {
        const hay = `${b.title} ${b.summary} ${b.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!matchedBooks.length) {
      container.innerHTML = `<div class="card"><p class="secondary mb-0">No books match your search.</p></div>`;
      return;
    }

    const sectionsHtml = COLLECTIONS.map((col) => {
      const colBooks = matchedBooks.filter((b) => b.collection === col.id);
      if (!colBooks.length) return "";
      const layoutClass = colBooks.length === 1 ? "" : col.gridClass || "grid-2";
      return `
        <div style="margin-top:32px;">
          <div style="margin-bottom:14px;">
            <h2 class="section-title" style="margin-bottom:4px;">${esc(col.title)}</h2>
            <p class="secondary mb-0" style="font-size:0.94rem; max-width:62ch;">${esc(col.description)}</p>
          </div>
          <div class="${esc(layoutClass)}">
            ${colBooks
              .map(
                (b) => `
              <article class="card">
                <div class="claim-card-head">
                  <span class="badge ${esc(col.badgeClass)}">${esc(col.label)}</span>
                  <span class="mono muted" style="font-size:0.76rem;">${esc(formatWords(b.words))} · ${esc(formatReadingTime(b.words))}</span>
                </div>
                <h3 class="card-title mt-12">${esc(b.title)}</h3>
                <p class="secondary mt-8" style="font-size:0.9rem; margin-bottom:14px;">${esc(b.summary)}</p>
                <div class="card-footer-links">
                  <button type="button" class="btn btn-primary btn-sm" data-open-book="${esc(b.id)}">Read book →</button>
                  <a class="btn btn-secondary btn-sm" href="${esc(b.file)}" download>Download .md</a>
                </div>
              </article>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = sectionsHtml;
    container.querySelectorAll("[data-open-book]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openBook(btn.getAttribute("data-open-book"), true);
      });
    });
  }

  function stopTts() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    ttsActive = false;
    const btn = document.getElementById("reader-tts-btn");
    if (btn) btn.textContent = "Read aloud";
  }

  function toggleTts() {
    const btn = document.getElementById("reader-tts-btn");
    const content = document.getElementById("reader-content");
    if (!window.speechSynthesis || !content) {
      if (btn) btn.textContent = "Speech unavailable";
      return;
    }
    if (ttsActive) {
      stopTts();
      return;
    }
    const text = (content.innerText || "").trim().slice(0, 12000);
    if (!text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.onend = () => stopTts();
    utter.onerror = () => stopTts();
    ttsActive = true;
    if (btn) btn.textContent = "Stop";
    window.speechSynthesis.speak(utter);
  }

  function appendNextBookChunk() {
    const contentEl = document.getElementById("reader-content");
    const tocList = document.getElementById("reader-toc-list");
    const moreWrap = document.getElementById("reader-load-more-wrap");
    const moreBtn = document.getElementById("reader-load-more-btn");
    if (!contentEl) return;

    let end = renderedLength + CHUNK_CHARS;
    if (end < fullMarkdown.length) {
      const boundary = fullMarkdown.indexOf("\n\n", end);
      if (boundary !== -1 && boundary - end < 4000) end = boundary;
    } else {
      end = fullMarkdown.length;
    }

    const slice = fullMarkdown.slice(renderedLength, end);
    const { html, headings } = renderMarkdownChunk(slice);

    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    contentEl.appendChild(wrapper);
    renderedLength = end;

    if (tocList && headings.length) {
      headings.forEach((h) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${h.id}`;
        a.textContent = h.text;
        if (h.level >= 3) a.className = "toc-sub";
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const target = document.getElementById(h.id);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        li.appendChild(a);
        tocList.appendChild(li);
      });
    }

    if (moreWrap && moreBtn) {
      if (renderedLength < fullMarkdown.length) {
        const pct = Math.round((renderedLength / fullMarkdown.length) * 100);
        moreWrap.classList.remove("hidden");
        moreBtn.textContent = `Load next section (${pct}% loaded)`;
      } else {
        moreWrap.classList.add("hidden");
      }
    }
  }

  async function openBook(bookId, pushHash) {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) return;

    stopTts();
    if (pushHash) window.history.replaceState({}, "", `#${book.id}`);

    const catalogView = document.getElementById("library-catalog-view");
    const readerView = document.getElementById("library-reader-view");
    const titleEl = document.getElementById("reader-book-title");
    const metaEl = document.getElementById("reader-book-meta");
    const dlLink = document.getElementById("reader-download-link");
    const contentEl = document.getElementById("reader-content");
    const tocList = document.getElementById("reader-toc-list");
    const moreWrap = document.getElementById("reader-load-more-wrap");

    if (catalogView) catalogView.classList.add("hidden");
    if (readerView) readerView.classList.remove("hidden");
    if (titleEl) titleEl.textContent = book.title;
    if (metaEl) metaEl.textContent = `${formatWords(book.words)} · ${formatReadingTime(book.words)}`;
    if (dlLink) dlLink.href = book.file;
    if (tocList) tocList.innerHTML = "";
    if (moreWrap) moreWrap.classList.add("hidden");
    if (contentEl) {
      contentEl.style.fontSize = `${readerFontSize}px`;
      contentEl.innerHTML = `<p class="muted">Loading book text…</p>`;
    }

    window.scrollTo({ top: 0, behavior: "instant" });

    try {
      const res = await fetch(book.file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fullMarkdown = await res.text();
      renderedLength = 0;
      headingCounter = 0;
      if (contentEl) contentEl.innerHTML = "";
      appendNextBookChunk();

      if (tocList && !tocList.children.length) {
        tocList.innerHTML = `<li class="muted" style="font-size:0.84rem;">Single-section text</li>`;
      }
    } catch (_) {
      if (contentEl) {
        contentEl.innerHTML = `<p>Could not load <code>${esc(book.file)}</code>. <a href="${esc(book.file)}" download>Download raw Markdown</a>.</p>`;
      }
    }
  }

  function closeBook() {
    stopTts();
    const catalogView = document.getElementById("library-catalog-view");
    const readerView = document.getElementById("library-reader-view");
    if (readerView) readerView.classList.add("hidden");
    if (catalogView) catalogView.classList.remove("hidden");
    window.history.replaceState({}, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function initLibrary() {
    if (!document.getElementById("library-catalog-sections")) return;

    const searchEl = document.getElementById("library-search");
    const tabs = document.querySelectorAll("[data-library-filter]");
    const backBtn = document.getElementById("reader-back-btn");
    const smallerBtn = document.getElementById("reader-font-dec");
    const largerBtn = document.getElementById("reader-font-inc");
    const ttsBtn = document.getElementById("reader-tts-btn");
    const copyBtn = document.getElementById("reader-copy-link");
    const moreBtn = document.getElementById("reader-load-more-btn");

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-library-filter") || "all";
        tabs.forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderCatalog();
      });
    });

    if (searchEl) {
      searchEl.addEventListener("input", () => {
        activeSearch = searchEl.value || "";
        renderCatalog();
      });
    }

    if (backBtn) backBtn.addEventListener("click", closeBook);
    if (smallerBtn) {
      smallerBtn.addEventListener("click", () => {
        readerFontSize = Math.max(14, readerFontSize - 2);
        const c = document.getElementById("reader-content");
        if (c) c.style.fontSize = `${readerFontSize}px`;
      });
    }
    if (largerBtn) {
      largerBtn.addEventListener("click", () => {
        readerFontSize = Math.min(26, readerFontSize + 2);
        const c = document.getElementById("reader-content");
        if (c) c.style.fontSize = `${readerFontSize}px`;
      });
    }
    if (ttsBtn) ttsBtn.addEventListener("click", toggleTts);
    if (moreBtn) moreBtn.addEventListener("click", appendNextBookChunk);
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => { copyBtn.textContent = "Copy link"; }, 1600);
        } catch (_) {}
      });
    }

    renderCatalog();

    const initialHash = (window.location.hash || "").replace(/^#/, "");
    if (initialHash && BOOKS.some((b) => b.id === initialHash)) {
      openBook(initialHash, false);
    }
  }

  document.addEventListener("DOMContentLoaded", initLibrary);
})();
