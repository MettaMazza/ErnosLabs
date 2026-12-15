/* ==========================================================================
   Ernos Labs — Shared Site Behavior
   - Light default theme + persisted Dark mode toggle
   - Accessible mobile menu drawer
   - Live SFT manifest hydration (optional per page)
   - Interactive Fold Orbit Explorer (on sft.html)
   - SFT Echo category filter (on echo.html)
   ========================================================================== */

(function () {
  const THEME_KEY = "ernos-theme";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      const label = btn.querySelector(".theme-label");
      if (label) label.textContent = isDark ? "Light" : "Dark";
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    // Light default as requested; switch only when user has explicitly chosen dark
    const initial = saved === "dark" ? "dark" : "light";
    applyTheme(initial);

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    });
  }

  function initMobileMenu() {
    const toggle = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  async function initManifestMetrics() {
    const targets = document.querySelectorAll("[data-manifest-field]");
    if (!targets.length) return;

    try {
      const res = await fetch("assets/data/sft/manifest.json");
      if (!res.ok) return;
      const data = await res.json();

      targets.forEach((el) => {
        const field = el.getAttribute("data-manifest-field");
        if (field === "claims" && typeof data.whole_model_claim_count === "number") {
          el.textContent = data.whole_model_claim_count.toLocaleString("en-US");
        } else if (field === "papers" && typeof data.publication_count === "number") {
          el.textContent = String(data.publication_count);
        } else if (field === "branches" && typeof data.publication_inventory_branch_count === "number") {
          el.textContent = String(data.publication_inventory_branch_count);
        } else if (field === "revision" && data.source_revision) {
          el.textContent = String(data.source_revision).slice(0, 12);
        } else if (field === "updated" && data.generated_at) {
          const d = new Date(data.generated_at);
          if (!Number.isNaN(d.getTime())) {
            el.textContent = d.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
          }
        }
      });
    } catch (_) {
      // Static fallback numbers remain intact in HTML
    }
  }

  /* Interactive Exact-Rational Fold Explorer (2x, cast out 1 if > 1) */
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function foldStep(num, den) {
    let n = num * 2;
    let castOut = false;
    if (n > den) {
      n = n - den;
      castOut = true;
    }
    const g = gcd(n, den);
    return { num: n / g, den: den / g, castOut };
  }

  function initFoldExplorer() {
    const root = document.getElementById("fold-explorer");
    if (!root) return;

    const track = document.getElementById("fold-orbit-track");
    const summary = document.getElementById("fold-orbit-summary");
    const presets = root.querySelectorAll("[data-fold-preset]");
    const form = document.getElementById("fold-custom-form");
    const input = document.getElementById("fold-custom-input");

    function renderOrbit(startNum, startDen) {
      const g = gcd(startNum, startDen);
      let num = startNum / g;
      let den = startDen / g;

      const visited = new Map();
      const steps = [{ num, den, castOut: false, step: 0 }];
      visited.set(`${num}/${den}`, 0);

      let cycleStart = -1;
      const MAX_STEPS = 24;

      for (let i = 1; i <= MAX_STEPS; i++) {
        const next = foldStep(num, den);
        num = next.num;
        den = next.den;
        const key = `${num}/${den}`;
        if (visited.has(key)) {
          cycleStart = visited.get(key);
          steps.push({ num, den, castOut: next.castOut, step: i, repeated: true });
          break;
        }
        visited.set(key, i);
        steps.push({ num, den, castOut: next.castOut, step: i });
      }

      track.innerHTML = "";
      track.hidden = false;
      steps.forEach((item, idx) => {
        if (idx > 0) {
          const arrow = document.createElement("span");
          arrow.className = "fold-arrow";
          arrow.textContent = "→";
          arrow.setAttribute("aria-hidden", "true");
          track.appendChild(arrow);
        }

        const node = document.createElement("div");
        node.className = "fold-node" + (item.castOut ? " cast-out" : "");
        const frac = document.createElement("span");
        frac.textContent = `${item.num}/${item.den}`;
        const sub = document.createElement("small");
        if (idx === 0) {
          sub.textContent = "start";
        } else if (item.repeated) {
          sub.textContent = "returns";
        } else {
          sub.textContent = item.castOut ? "2x − 1" : "2x";
        }
        node.appendChild(frac);
        node.appendChild(sub);
        track.appendChild(node);
      });

      const cycleLen = cycleStart >= 0 ? steps.length - 1 - cycleStart : null;
      const castCount = steps.slice(1).filter((s) => s.castOut).length;
      if (cycleLen !== null) {
        const isFixedOne = startNum === 1 && startDen === 1;
        summary.innerHTML = isFixedOne
          ? `<span><strong>1/1 (the One)</strong> folds to itself: 2(1) − 1 = 1.</span>`
          : `<span><strong>Closed orbit length:</strong> ${cycleLen} fold${cycleLen === 1 ? "" : "s"}</span>` +
            `<span><strong>Cast-outs (2x − 1):</strong> ${castCount}</span>` +
            `<span><strong>Domain:</strong> exact positive rationals in (0, 1] — zero floating-point rounding.</span>`;
      } else {
        summary.innerHTML =
          `<span>Showing first ${MAX_STEPS} exact folds of <strong>${startNum}/${startDen}</strong>.</span>` +
          `<span>Every state stays an exact fraction in (0, 1].</span>`;
      }
    }

    presets.forEach((btn) => {
      btn.addEventListener("click", () => {
        presets.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const [n, d] = btn.getAttribute("data-fold-preset").split("/").map(Number);
        if (input) input.value = `${n}/${d}`;
        renderOrbit(n, d);
      });
    });

    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = input.value.trim();
        const match = raw.match(/^(\d+)\s*\/\s*(\d+)$/);
        if (!match) {
          summary.textContent = "Enter a positive fraction like 1/7 or 3/11 with numerator <= denominator.";
          return;
        }
        const n = parseInt(match[1], 10);
        const d = parseInt(match[2], 10);
        if (n <= 0 || d <= 0 || n > d || d > 9999) {
          summary.textContent = "Choose a positive fraction in (0, 1], e.g. 1/3, 2/9, or 1/137 (denominator <= 9999).";
          return;
        }
        presets.forEach((b) => b.classList.remove("active"));
        renderOrbit(n, d);
      });
    }

  }

  /* SFT Echo Publication Category Tabs (on echo.html) */
  function initCategoryTabs() {
    const tabGroup = document.querySelector("[data-filter-tabs]");
    if (!tabGroup) return;
    const buttons = tabGroup.querySelectorAll("[data-filter]");
    const items = document.querySelectorAll("[data-category]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        items.forEach((item) => {
          const cats = (item.getAttribute("data-category") || "").split(/\s+/);
          const show = filter === "all" || cats.includes(filter);
          item.classList.toggle("hidden", !show);
        });
      });
    });
  }

  /* Code Tour Tabs & Copy Buttons (on ernos.html) */
  function initCodeTour() {
    const tabGroup = document.querySelector("[data-tour-tabs]");
    if (tabGroup) {
      const buttons = tabGroup.querySelectorAll("[data-tour-target]");
      const panels = document.querySelectorAll("[data-tour-panel]");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-tour-target");
          buttons.forEach((b) => {
            b.classList.toggle("active", b === btn);
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          });
          panels.forEach((p) => {
            p.classList.toggle("active", p.getAttribute("data-tour-panel") === target);
          });
        });
      });
    }

    document.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const panel = btn.closest(".code-panel");
        const code = panel ? panel.querySelector("pre code") : null;
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code.textContent || "");
          const prev = btn.textContent;
          btn.textContent = "Copied ✓";
          setTimeout(() => {
            btn.textContent = prev;
          }, 1600);
        } catch (_) {
          btn.textContent = "Select & copy";
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initManifestMetrics();
    initFoldExplorer();
    initCategoryTabs();
    initCodeTour();
  });
})();
