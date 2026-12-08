import {
  getAllCountries,
  getCountryByCode,
  validateKycDocument,
} from "./kyc-bundle.mjs";

const countries = getAllCountries();

/* -------------------------- Theme toggle -------------------------- */
const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("kyc-docs-theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
themeBtn.textContent = savedTheme === "dark" ? "☀️" : "🌙";
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("kyc-docs-theme", next);
  themeBtn.textContent = next === "dark" ? "☀️" : "🌙";
});

/* ----------------------- Install switcher ------------------------- */
const INSTALL_CMDS = {
  npm: "npm install global-kyc-validator",
  pnpm: "pnpm add global-kyc-validator",
  yarn: "yarn add global-kyc-validator",
  bun: "bun add global-kyc-validator",
};
const installCodeEl = document.getElementById("install-code");
document.querySelectorAll(".install-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".install-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    installCodeEl.textContent = INSTALL_CMDS[btn.dataset.pm];
  });
});

document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const target = document.getElementById(btn.dataset.copy);
    if (!target) return;
    await navigator.clipboard.writeText(target.textContent.trim());
    const prev = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = prev; }, 1400);
  });
});

/* ------------------------ Live stats ------------------------------ */
let totalRules = 0;
let checksumRules = 0;
const checksumSet = new Set();
for (const c of countries) {
  totalRules += c.documents.length;
  for (const d of c.documents) {
    if (d.checksum && d.checksum !== "none" && d.id !== "passport") {
      checksumRules++;
      checksumSet.add(d.checksum);
    }
  }
}
document.getElementById("stat-countries").textContent = String(countries.length);
document.getElementById("stat-rules").textContent = totalRules.toLocaleString();
document.getElementById("stat-checksums").textContent = `${checksumSet.size + 1}`;
document.getElementById("stat-verified").textContent = String(checksumRules);

/* --------------------- Live KYC Playground ------------------------ */
const pgCountry = document.getElementById("pg-country");
const pgDoc = document.getElementById("pg-doc");
const pgInput = document.getElementById("pg-input");
const pgResult = document.getElementById("pg-result");
const pgRuleDetails = document.getElementById("pg-rule-details");
const pgFillValid = document.getElementById("pg-fill-valid");
const pgFillInvalid = document.getElementById("pg-fill-invalid");

for (const c of countries) {
  const opt = document.createElement("option");
  opt.value = c.iso2;
  opt.textContent = `${c.flag} ${c.name} (${c.iso2} / ${c.dialCode || "—"})`;
  pgCountry.appendChild(opt);
}
pgCountry.value = "IN";

function getActiveRule() {
  const country = getCountryByCode(pgCountry.value);
  return country?.documents.find((d) => d.id === pgDoc.value) || country?.documents[0];
}

function populateDocs(preferredDocId) {
  const country = getCountryByCode(pgCountry.value);
  pgDoc.innerHTML = "";
  for (const d of country.documents) {
    const opt = document.createElement("option");
    opt.value = d.id;
    const cs = d.checksum && d.checksum !== "none" ? ` [${d.checksum}]` : "";
    opt.textContent = `${d.name}${cs}`;
    pgDoc.appendChild(opt);
  }
  if (preferredDocId && country.documents.some((d) => d.id === preferredDocId)) {
    pgDoc.value = preferredDocId;
  } else if (country.documents.length > 1) {
    pgDoc.value = country.documents[1].id;
  }
  updateRuleCard();
  runPlayground();
}

function updateRuleCard() {
  const rule = getActiveRule();
  if (!rule) return;
  pgInput.placeholder = rule.placeholder;
  pgRuleDetails.innerHTML = `
    <dt>Document ID</dt><dd>${rule.id}</dd>
    <dt>Category</dt><dd><span class="tag">${rule.category}</span></dd>
    <dt>Length</dt><dd>${rule.minLength === rule.maxLength ? rule.minLength : `${rule.minLength}–${rule.maxLength}`} chars</dd>
    <dt>Checksum</dt><dd>${rule.checksum && rule.checksum !== "none" ? `<span class="tag tag-green">${rule.checksum}</span>` : "none"}</dd>
    <dt>Front &amp; Back</dt><dd>${rule.requiresFrontAndBack ? "Required" : "Single side / Number only"}</dd>
    <dt>Pattern</dt><dd>${escapeHtml(rule.pattern)}</dd>
    <dt>Placeholder</dt><dd>${escapeHtml(rule.placeholder)}</dd>
    ${rule.example ? `<dt>Valid Example</dt><dd>${escapeHtml(rule.example)}</dd>` : ""}
    ${rule.issuer ? `<dt>Issuer</dt><dd>${escapeHtml(rule.issuer)}</dd>` : ""}
  `;
}

function runPlayground() {
  const raw = pgInput.value.trim();
  const rule = getActiveRule();
  if (!raw) {
    pgResult.className = "result-box";
    pgResult.innerHTML = `
      <div class="result-title">Enter a document number or click "Fill Valid Example"</div>
      <div class="result-meta">Validation runs 100% locally in your browser via dist/index.mjs.</div>
    `;
    return;
  }
  const res = validateKycDocument(pgCountry.value, rule.id, raw);
  pgResult.className = `result-box ${res.valid ? "valid" : "invalid"}`;
  pgResult.innerHTML = `
    <div class="result-title">${res.valid ? "✅ Valid KYC Document" : "❌ Validation Failed"}</div>
    <div class="result-meta">
      ${res.error ? `Error: ${escapeHtml(res.error)}<br/>` : ""}
      Normalized: ${escapeHtml(res.normalizedValue || "(empty)")} &middot; Country: ${res.countryCode} &middot; Rule: ${res.documentId}
    </div>
  `;
}

pgCountry.addEventListener("change", () => { pgInput.value = ""; populateDocs(); });
pgDoc.addEventListener("change", () => { pgInput.value = ""; updateRuleCard(); runPlayground(); });
pgInput.addEventListener("input", runPlayground);

pgFillValid.addEventListener("click", () => {
  const rule = getActiveRule();
  pgInput.value = rule?.example || (rule?.id === "passport" ? "N1234567" : "");
  runPlayground();
});

pgFillInvalid.addEventListener("click", () => {
  const rule = getActiveRule();
  const ex = rule?.example || "N1234567";
  const last = ex.slice(-1);
  const mutated = ex.slice(0, -1) + (last === "9" ? "0" : /\d/.test(last) ? String((Number(last) + 1) % 10) : (last === "Z" ? "A" : "Z"));
  pgInput.value = mutated;
  runPlayground();
});

populateDocs("in_national_uid");
pgInput.value = getActiveRule()?.example || "";
runPlayground();

/* --------------------- 250-Country Explorer ----------------------- */
const searchInput = document.getElementById("explorer-search");
const regionPills = document.getElementById("region-pills");
const explorerCount = document.getElementById("explorer-count");
const countryGrid = document.getElementById("country-grid");
const loadMoreBtn = document.getElementById("load-more");

const REGIONS = ["All", "Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"];
let activeRegion = "All";
let visibleLimit = 24;

for (const r of REGIONS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `pill${r === "All" ? " active" : ""}`;
  b.textContent = r;
  b.addEventListener("click", () => {
    activeRegion = r;
    visibleLimit = 24;
    regionPills.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    b.classList.add("active");
    renderExplorer();
  });
  regionPills.appendChild(b);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderExplorer() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = countries.filter((c) => {
    if (activeRegion !== "All" && c.region !== activeRegion) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.iso2.toLowerCase().includes(q) ||
      c.iso3.toLowerCase().includes(q) ||
      c.dialCode.toLowerCase().includes(q) ||
      c.documents.some((d) => d.name.toLowerCase().includes(q) || d.id.toLowerCase().includes(q))
    );
  });

  explorerCount.textContent = `Showing ${Math.min(visibleLimit, filtered.length)} of ${filtered.length} matching countries (${countries.length} total)`;
  countryGrid.innerHTML = "";

  const slice = filtered.slice(0, visibleLimit);
  for (const c of slice) {
    const card = document.createElement("div");
    card.className = "country-card";
    const checksumCount = c.documents.filter((d) => d.checksum && d.checksum !== "none" && d.id !== "passport").length;

    card.innerHTML = `
      <div class="country-head" role="button" tabindex="0" aria-expanded="false">
        <div>
          <div class="country-title">
            <span class="country-flag">${c.flag}</span>
            <span>${escapeHtml(c.name)}</span>
          </div>
          <div class="country-codes">${c.iso2} &middot; ${c.iso3} &middot; ${c.dialCode || "—"} &middot; ${c.region}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          ${checksumCount ? `<span class="tag tag-green">${checksumCount} checksum</span>` : ""}
          <span class="tag">${c.documents.length} docs</span>
        </div>
      </div>
      <div class="country-docs" hidden>
        ${c.documents.map((d) => `
          <div class="doc-item">
            <div class="doc-top">
              <span class="doc-name">${escapeHtml(d.name)}</span>
              <button type="button" class="btn btn-sm try-btn" data-iso="${c.iso2}" data-doc="${d.id}">Try</button>
            </div>
            <div class="doc-meta">
              <span>id: ${d.id}</span>
              <span>cat: ${d.category}</span>
              ${d.checksum && d.checksum !== "none" ? `<span class="tag tag-green">${d.checksum}</span>` : ""}
            </div>
            <div class="doc-meta">
              <span>regex: ${escapeHtml(d.pattern)}</span>
            </div>
            ${d.issuer ? `<div class="doc-meta"><span>issuer: ${escapeHtml(d.issuer)}</span></div>` : ""}
          </div>
        `).join("")}
      </div>
    `;

    const head = card.querySelector(".country-head");
    const body = card.querySelector(".country-docs");
    const toggle = () => {
      const open = body.hidden;
      body.hidden = !open;
      head.setAttribute("aria-expanded", String(open));
    };
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });

    card.querySelectorAll(".try-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        pgCountry.value = btn.dataset.iso;
        populateDocs(btn.dataset.doc);
        const rule = getActiveRule();
        pgInput.value = rule?.example || "N1234567";
        runPlayground();
        document.getElementById("playground").scrollIntoView({ behavior: "smooth" });
      });
    });

    countryGrid.appendChild(card);
  }

  loadMoreBtn.hidden = filtered.length <= visibleLimit;
}

searchInput.addEventListener("input", () => { visibleLimit = 24; renderExplorer(); });
loadMoreBtn.addEventListener("click", () => { visibleLimit += 36; renderExplorer(); });
renderExplorer();
