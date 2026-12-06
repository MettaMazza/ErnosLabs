/* ==========================================================================
   Ernos Labs — Interactive SFT Knowledge Tree (knowledge-tree.html)
   Reads assets/data/sft/claims.json + manifest.json
   Preserves ?branch=<id> and ?claim=<claim_id> URL compatibility.
   ========================================================================== */

(function () {
  const PLATFORM_REPO = "https://github.com/MettaMazza/ernos-labs-sft-platform/blob/main/";
  const PAGE_SIZE = 48;

  let allClaims = [];
  let claimById = new Map();
  let dependentsById = new Map();
  let filteredClaims = [];
  let visibleCount = PAGE_SIZE;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function humanize(val) {
    if (!val) return "—";
    return String(val).replace(/_/g, " ");
  }

  function updateQueryParam(key, value) {
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    window.history.replaceState({}, "", url.toString());
  }

  function buildIndexes(claims) {
    claimById = new Map();
    dependentsById = new Map();
    claims.forEach((c) => {
      claimById.set(c.claim_id, c);
    });
    claims.forEach((c) => {
      if (Array.isArray(c.dependencies)) {
        c.dependencies.forEach((depId) => {
          if (!dependentsById.has(depId)) {
            dependentsById.set(depId, []);
          }
          dependentsById.get(depId).push(c.claim_id);
        });
      }
    });
  }

  function renderEvidenceCard(label, obj) {
    if (!obj || !obj.path) {
      return `
        <div class="evidence-item">
          <strong>${esc(label)}</strong>
          <span class="muted">Not listed in snapshot</span>
        </div>
      `;
    }
    const href = PLATFORM_REPO + obj.path;
    const sha = obj.sha256 ? String(obj.sha256).replace(/^sha256:/, "").slice(0, 16) + "…" : "";
    return `
      <div class="evidence-item">
        <strong>${esc(label)}</strong>
        <a href="${esc(href)}" target="_blank" rel="noopener">View on GitHub ↗</a>
        ${sha ? `<div class="evidence-sha">sha256: ${esc(sha)}</div>` : ""}
      </div>
    `;
  }

  function openClaimModal(claimId) {
    const claim = claimById.get(claimId);
    const backdrop = document.getElementById("claim-modal");
    const body = document.getElementById("claim-modal-body");
    const titleEl = document.getElementById("claim-modal-title");
    const idEl = document.getElementById("claim-modal-id");
    if (!claim || !backdrop || !body) return;

    updateQueryParam("claim", claim.claim_id);
    if (idEl) idEl.textContent = claim.claim_id;
    if (titleEl) titleEl.textContent = claim.title || claim.claim_id;

    const deps = Array.isArray(claim.dependencies) ? claim.dependencies : [];
    const downstream = dependentsById.get(claim.claim_id) || [];
    const prov = Array.isArray(claim.provenance_classes) ? claim.provenance_classes : [];
    const controls = Array.isArray(claim.required_controls) ? claim.required_controls : [];
    const excluded = Array.isArray(claim.excluded_inputs) ? claim.excluded_inputs : [];

    const depsHtml = deps.length
      ? `<div class="dep-list">${deps
          .map((d) =>
            claimById.has(d)
              ? `<button type="button" class="dep-chip" data-open-claim="${esc(d)}">${esc(d)}</button>`
              : `<span class="badge">${esc(d)}</span>`
          )
          .join("")}</div>`
      : `<p class="muted mb-0">No upstream dependencies (foundational root claim).</p>`;

    const downstreamPreview = downstream.slice(0, 18);
    const downstreamHtml = downstream.length
      ? `<div class="dep-list">${downstreamPreview
          .map((d) => `<button type="button" class="dep-chip" data-open-claim="${esc(d)}">${esc(d)}</button>`)
          .join("")}${
          downstream.length > downstreamPreview.length
            ? `<span class="badge">+${downstream.length - downstreamPreview.length} more</span>`
            : ""
        }</div>`
      : `<p class="muted mb-0">No downstream claims currently depend on this entry.</p>`;

    body.innerHTML = `
      <div class="claim-badges" style="margin-top:0; padding-top:0;">
        <span class="badge badge-sft">${esc(claim.branch_label || claim.branch)}</span>
        ${claim.closure_status ? `<span class="badge">${esc(humanize(claim.closure_status))}</span>` : ""}
        ${claim.external_status ? `<span class="badge badge-ok">${esc(humanize(claim.external_status))}</span>` : ""}
        ${prov.map((p) => `<span class="badge badge-echo">${esc(humanize(p))}</span>`).join("")}
      </div>

      <div class="detail-section">
        <h4>Claim Statement</h4>
        <p style="margin:0; font-size:1.02rem; color:var(--ink); line-height:1.68;">${esc(claim.statement)}</p>
      </div>

      <div class="detail-section">
        <h4>Depends On (${deps.length})</h4>
        ${depsHtml}
      </div>

      <div class="detail-section">
        <h4>Used By Downstream Claims (${downstream.length})</h4>
        ${downstreamHtml}
      </div>

      ${
        excluded.length || controls.length
          ? `<div class="detail-section">
              <div class="grid-2" style="gap:16px;">
                <div>
                  <h4>Excluded Inputs (${excluded.length})</h4>
                  ${
                    excluded.length
                      ? `<ul style="margin:0; padding-left:18px; color:var(--ink-secondary); font-size:0.88rem;">${excluded
                          .map((x) => `<li>${esc(x)}</li>`)
                          .join("")}</ul>`
                      : `<p class="muted mb-0">None listed.</p>`
                  }
                </div>
                <div>
                  <h4>Required Controls (${controls.length})</h4>
                  ${
                    controls.length
                      ? `<div class="dep-list">${controls
                          .map((x) => `<span class="badge">${esc(humanize(x))}</span>`)
                          .join("")}</div>`
                      : `<p class="muted mb-0">None listed.</p>`
                  }
                </div>
              </div>
            </div>`
          : ""
      }

      <div class="detail-section">
        <h4>Machine-Checkable Evidence Receipts</h4>
        <div class="evidence-grid">
          ${renderEvidenceCard("Registration", claim.registration)}
          ${renderEvidenceCard("Controls", claim.controls)}
          ${renderEvidenceCard("Certificate", claim.certificate)}
          ${renderEvidenceCard("Receipt", claim.receipt)}
        </div>
      </div>

      <div class="detail-section" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between;">
        <button type="button" class="btn btn-secondary btn-sm" id="copy-claim-link">Copy direct link to claim</button>
        <a class="btn btn-primary btn-sm" href="https://github.com/MettaMazza/ernos-labs-sft-platform" target="_blank" rel="noopener">Open SFT Platform on GitHub ↗</a>
      </div>
    `;

    body.querySelectorAll("[data-open-claim]").forEach((btn) => {
      btn.addEventListener("click", () => openClaimModal(btn.getAttribute("data-open-claim")));
    });

    const copyBtn = document.getElementById("copy-claim-link");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyBtn.textContent = "Link copied ✓";
          setTimeout(() => {
            copyBtn.textContent = "Copy direct link to claim";
          }, 1800);
        } catch (_) {
          copyBtn.textContent = "Copy from address bar";
        }
      });
    }

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    body.scrollTop = 0;
  }

  function closeClaimModal() {
    const backdrop = document.getElementById("claim-modal");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    updateQueryParam("claim", "");
  }

  function renderClaims() {
    const grid = document.getElementById("claims-grid");
    const status = document.getElementById("claims-count-status");
    const loadMoreBtn = document.getElementById("load-more-claims");
    if (!grid) return;

    const total = filteredClaims.length;
    const slice = filteredClaims.slice(0, visibleCount);

    if (status) {
      status.textContent = total
        ? `Showing ${slice.length.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} matching claims`
        : "No claims match your current search and filter.";
    }

    if (!slice.length) {
      grid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; text-align:center; padding:36px;">
          <p class="secondary mb-0">Try clearing the search query or selecting “All branches”.</p>
        </div>
      `;
    } else {
      grid.innerHTML = slice
        .map((c) => {
          const depsCount = Array.isArray(c.dependencies) ? c.dependencies.length : 0;
          const isReplicated = c.external_status === "independently_replicated";
          return `
            <button type="button" class="claim-card" data-claim-id="${esc(c.claim_id)}">
              <div class="claim-card-head">
                <span class="claim-id">${esc(c.claim_id)}</span>
                <span class="badge badge-sft">${esc(c.branch_label || c.branch)}</span>
              </div>
              <h3>${esc(c.title || c.claim_id)}</h3>
              <p class="claim-statement">${esc(c.statement)}</p>
              <div class="claim-badges">
                ${isReplicated ? `<span class="badge badge-ok">Independently replicated</span>` : ""}
                <span class="badge">${depsCount} dep${depsCount === 1 ? "" : "s"}</span>
                ${
                  c.closure_status
                    ? `<span class="badge">${esc(humanize(c.closure_status))}</span>`
                    : ""
                }
              </div>
            </button>
          `;
        })
        .join("");

      grid.querySelectorAll(".claim-card").forEach((card) => {
        card.addEventListener("click", () => {
          openClaimModal(card.getAttribute("data-claim-id"));
        });
      });
    }

    if (loadMoreBtn) {
      if (slice.length < total) {
        const remaining = total - slice.length;
        loadMoreBtn.classList.remove("hidden");
        loadMoreBtn.textContent = `Load ${Math.min(PAGE_SIZE, remaining)} more (${remaining.toLocaleString("en-US")} remaining)`;
      } else {
        loadMoreBtn.classList.add("hidden");
      }
    }
  }

  function applyFilters() {
    const searchEl = document.getElementById("claim-search");
    const branchEl = document.getElementById("claim-branch");
    const scopeEl = document.getElementById("claim-scope");

    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const branch = branchEl ? branchEl.value : "";
    const scope = scopeEl ? scopeEl.value : "all";

    updateQueryParam("branch", branch);

    filteredClaims = allClaims.filter((c) => {
      if (branch && c.branch !== branch) return false;
      if (scope === "replicated" && c.external_status !== "independently_replicated") return false;
      if (scope === "roots" && Array.isArray(c.dependencies) && c.dependencies.length > 0) return false;
      if (q) {
        const hay =
          `${c.claim_id || ""} ${c.title || ""} ${c.statement || ""} ${c.branch_label || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    visibleCount = PAGE_SIZE;
    renderClaims();
  }

  async function initKnowledgeTree() {
    const grid = document.getElementById("claims-grid");
    if (!grid) return;

    const searchEl = document.getElementById("claim-search");
    const branchEl = document.getElementById("claim-branch");
    const scopeEl = document.getElementById("claim-scope");
    const resetBtn = document.getElementById("reset-filters");
    const loadMoreBtn = document.getElementById("load-more-claims");
    const modalClose = document.getElementById("claim-modal-close");
    const modalBackdrop = document.getElementById("claim-modal");
    const status = document.getElementById("claims-count-status");

    if (modalClose) modalClose.addEventListener("click", closeClaimModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeClaimModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeClaimModal();
    });

    try {
      const res = await fetch("assets/data/sft/claims.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      allClaims = Array.isArray(data.claims) ? data.claims : [];
      buildIndexes(allClaims);

      if (branchEl && Array.isArray(data.claim_groups)) {
        const groups = [...data.claim_groups].sort((a, b) =>
          String(a.branch_label || "").localeCompare(String(b.branch_label || ""))
        );
        groups.forEach((g) => {
          const opt = document.createElement("option");
          opt.value = g.branch;
          opt.textContent = `${g.branch_label} (${g.live_census_claims})`;
          branchEl.appendChild(opt);
        });
      }

      const params = new URLSearchParams(window.location.search);
      const initialBranch = params.get("branch");
      const initialClaim = params.get("claim");
      if (initialBranch && branchEl) {
        branchEl.value = initialBranch;
      }

      let debounceTimer = null;
      if (searchEl) {
        searchEl.addEventListener("input", () => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(applyFilters, 140);
        });
      }
      if (branchEl) branchEl.addEventListener("change", applyFilters);
      if (scopeEl) scopeEl.addEventListener("change", applyFilters);
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (searchEl) searchEl.value = "";
          if (branchEl) branchEl.value = "";
          if (scopeEl) scopeEl.value = "all";
          applyFilters();
        });
      }
      if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", () => {
          visibleCount += PAGE_SIZE;
          renderClaims();
        });
      }

      applyFilters();

      if (initialClaim && claimById.has(initialClaim)) {
        openClaimModal(initialClaim);
      }
    } catch (err) {
      if (status) {
        status.textContent = "Unable to load claims.json in this browser context.";
      }
      grid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1;">
          <h3>Local dataset requires HTTP serving</h3>
          <p class="secondary mt-8">
            Browsers block fetching local JSON over <code>file://</code>. Serve this folder locally with
            <code>python3 -m http.server 8000</code> or publish it to GitHub Pages, or inspect the full dataset directly on
            <a href="https://github.com/MettaMazza/ernos-labs-sft-platform" target="_blank" rel="noopener">GitHub ↗</a>.
          </p>
        </div>
      `;
    }
  }

  document.addEventListener("DOMContentLoaded", initKnowledgeTree);
})();
