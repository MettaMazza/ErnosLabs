/* ==========================================================================
   Ernos Labs — SFT Branch Directory Renderer (sft.html)
   Hydrates #sft-branches-grid from assets/data/sft/branches.json
   ========================================================================== */

(function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function initBranches() {
    const grid = document.getElementById("sft-branches-grid");
    const summaryEl = document.getElementById("sft-branches-summary");
    if (!grid) return;

    try {
      const res = await fetch("assets/data/sft/branches.json");
      if (!res.ok) return;
      const data = await res.json();

      if (summaryEl && data.public_status_summary) {
        summaryEl.textContent = data.public_status_summary;
      }

      if (!Array.isArray(data.branches) || !data.branches.length) return;

      grid.innerHTML = data.branches
        .map((b) => {
          const count =
            typeof b.live_census_claims === "number"
              ? `${b.live_census_claims.toLocaleString("en-US")} claims`
              : "";
          const status = b.foundation_status || "Foundationally complete";
          return `
            <a class="branch-card" href="knowledge-tree.html?branch=${encodeURIComponent(b.branch_id)}">
              <div class="branch-card-top">
                <strong>${esc(b.branch_label)}</strong>
                <span class="branch-count">${esc(count)}</span>
              </div>
              <div class="branch-card-meta">${esc(status)} · Inspect claims →</div>
            </a>
          `;
        })
        .join("");
    } catch (_) {
      // Static HTML fallback cards remain visible
    }
  }

  document.addEventListener("DOMContentLoaded", initBranches);
})();
