/* ==========================================================================
   Ernos Labs — Publications & Built-in Markdown Reader (papers.html)
   Properly merges wrapped Markdown paragraphs & multi-line italics/bold.
   ========================================================================== */

(function () {
  const CHUNK_CHARS = 90000;
  let allPapers = [];
  let activeMarkdown = "";
  let renderedChars = 0;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatWords(n) {
    if (typeof n !== "number") return "";
    if (n >= 1000) return `${Math.round(n / 1000)}k words`;
    return `${n} words`;
  }

  function slugifyHeading(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[*_`]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function formatInline(text) {
    let s = esc(text);
    s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(])\*([^*\s][\s\S]*?[^*\s]|[^*\s])\*(?=[\s.,;:!?)]|$)/g, "$1<em>$2</em>");
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\[([^\]]+)\]\((mailto:[^)]+)\)/gi, '<a href="$2">$1</a>');
    s = s.replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, '<a href="$2" data-reader-anchor="$2">$1</a>');
    s = s.replace(
      /\[([^\]]+)\]\(([^)#\s][^)]*)\)/g,
      '<a href="https://github.com/MettaMazza/ernos-labs-sft-platform/blob/main/$2" target="_blank" rel="noopener">$1 ↗</a>'
    );
    return s;
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = [];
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
        out.push('<hr style="border:none; border-top:1px solid var(--border); margin:1.4em 0;">');
        continue;
      }

      if (trimmed.startsWith(">")) {
        flushPara();
        flushList();
        const qText = trimmed.replace(/^>\s?/, "");
        if (qText) quoteBuf.push(qText);
        continue;
      }

      const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (heading) {
        flushAll();
        const level = Math.min(heading[1].length, 3);
        const slug = slugifyHeading(heading[2]);
        out.push(`<h${level} id="${esc(slug)}">${formatInline(heading[2])}</h${level}>`);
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
    return out.join("\n");
  }

  function renderNextChunk() {
    const contentEl = document.getElementById("paper-reader-content");
    const moreWrap = document.getElementById("paper-reader-more");
    if (!contentEl) return;

    let end = renderedChars + CHUNK_CHARS;
    if (end < activeMarkdown.length) {
      const nl = activeMarkdown.indexOf("\n\n", end);
      if (nl !== -1 && nl - end < 4000) end = nl;
    } else {
      end = activeMarkdown.length;
    }

    const slice = activeMarkdown.slice(renderedChars, end);
    const chunkDiv = document.createElement("div");
    chunkDiv.innerHTML = renderMarkdown(slice);
    contentEl.appendChild(chunkDiv);
    renderedChars = end;

    if (moreWrap) {
      if (renderedChars < activeMarkdown.length) {
        const pct = Math.round((renderedChars / activeMarkdown.length) * 100);
        moreWrap.classList.remove("hidden");
        const btn = moreWrap.querySelector("button");
        if (btn) btn.textContent = `Load next section (${pct}% loaded)`;
      } else {
        moreWrap.classList.add("hidden");
      }
    }
  }

  async function openPaperReader(paper) {
    const backdrop = document.getElementById("paper-modal");
    const titleEl = document.getElementById("paper-modal-title");
    const metaEl = document.getElementById("paper-modal-meta");
    const contentEl = document.getElementById("paper-reader-content");
    const moreWrap = document.getElementById("paper-reader-more");
    const rawLink = document.getElementById("paper-raw-link");
    const doiLink = document.getElementById("paper-doi-link");
    if (!backdrop || !contentEl) return;

    if (titleEl) titleEl.textContent = paper.short_title || paper.title;
    if (metaEl) {
      metaEl.textContent = `${paper.branch_label} · v${paper.version} · ${formatWords(paper.word_count)} · DOI ${paper.doi}`;
    }
    if (rawLink) rawLink.href = paper.content_path;
    if (doiLink) doiLink.href = paper.doi_url;

    contentEl.innerHTML = `<p class="muted">Loading publication markdown…</p>`;
    if (moreWrap) moreWrap.classList.add("hidden");

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    try {
      const res = await fetch(paper.content_path);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      activeMarkdown = await res.text();
      renderedChars = 0;
      contentEl.innerHTML = "";
      renderNextChunk();
      const modalBody = backdrop.querySelector(".modal-body");
      if (modalBody) modalBody.scrollTop = 0;
    } catch (_) {
      contentEl.innerHTML = `
        <p>Could not load the local markdown file in this context.</p>
        <p><a href="${esc(paper.doi_url)}" target="_blank" rel="noopener">Open the permanent Zenodo publication (${esc(paper.doi)}) ↗</a></p>
      `;
    }
  }

  function closePaperReader() {
    const backdrop = document.getElementById("paper-modal");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderPapersList(papers) {
    const grid = document.getElementById("papers-grid");
    if (!grid) return;

    if (!papers.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1 / -1;"><p class="secondary mb-0">No papers match your search.</p></div>`;
      return;
    }

    grid.innerHTML = papers
      .map((p) => {
        return `
          <article class="card" id="${esc(p.branch)}">
            <div class="claim-card-head">
              <span class="badge badge-sft">${esc(p.branch_label)}</span>
              <span class="mono muted" style="font-size:0.76rem;">v${esc(p.version)} · ${esc(formatWords(p.word_count))}</span>
            </div>
            <h3 class="card-title mt-8">${esc(p.short_title)}</h3>
            <p class="secondary mt-8" style="font-size:0.9rem; margin-bottom:14px;">${esc(p.summary)}</p>
            <div class="card-footer-links">
              <button type="button" class="btn btn-primary btn-sm" data-read-branch="${esc(p.branch)}">Read</button>
              <a class="btn btn-secondary btn-sm" href="${esc(p.doi_url)}" target="_blank" rel="noopener">Zenodo DOI ↗</a>
              <a class="btn btn-secondary btn-sm" href="${esc(p.content_path)}" download>.md</a>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-read-branch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const branch = btn.getAttribute("data-read-branch");
        const found = allPapers.find((item) => item.branch === branch);
        if (found) openPaperReader(found);
      });
    });
  }

  async function initPapers() {
    const grid = document.getElementById("papers-grid");
    if (!grid) return;

    const searchInput = document.getElementById("paper-search");
    const archiveEl = document.getElementById("historical-archive-list");
    const archiveCountEl = document.getElementById("historical-archive-count");
    const closeBtn = document.getElementById("paper-modal-close");
    const backdrop = document.getElementById("paper-modal");
    const moreBtn = document.getElementById("paper-load-more-btn");

    if (closeBtn) closeBtn.addEventListener("click", closePaperReader);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closePaperReader();
      });
    }
    if (moreBtn) moreBtn.addEventListener("click", renderNextChunk);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePaperReader();
    });

    try {
      const res = await fetch("assets/data/sft/publications.json");
      if (res.ok) {
        const data = await res.json();
        allPapers = Array.isArray(data.publications) ? data.publications : [];
        allPapers.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
        renderPapersList(allPapers);

        if (searchInput) {
          searchInput.addEventListener("input", () => {
            const q = searchInput.value.trim().toLowerCase();
            const filtered = allPapers.filter((p) => {
              const hay = `${p.short_title} ${p.title} ${p.branch_label} ${p.summary} ${p.doi}`.toLowerCase();
              return !q || hay.includes(q);
            });
            renderPapersList(filtered);
          });
        }
      }
    } catch (_) {}

    if (archiveEl) {
      try {
        const res = await fetch("assets/data/sft/publication-archive.json");
        if (res.ok) {
          const data = await res.json();
          const works = Array.isArray(data.works) ? data.works : [];
          if (archiveCountEl) archiveCountEl.textContent = String(works.length);
          archiveEl.innerHTML = works
            .map((w) => {
              const succ =
                Array.isArray(w.successors) && w.successors.length
                  ? `Replaced by: ${w.successors.map((s) => s.label).join(", ")}`
                  : w.status || "Historical record";
              return `
                <div class="archive-item">
                  <div>
                    <strong style="color:var(--ink);">${esc(w.title)}</strong>
                    <span class="muted" style="margin-left:8px; font-size:0.82rem;">${esc(succ)}</span>
                  </div>
                  <a href="${esc(w.doi_url)}" target="_blank" rel="noopener">${esc(w.doi)} ↗</a>
                </div>
              `;
            })
            .join("");
        }
      } catch (_) {}
    }
  }

  document.addEventListener("DOMContentLoaded", initPapers);
})();
