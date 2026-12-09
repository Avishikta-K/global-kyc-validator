import {
  getAllCountries,
  getCountryByCode,
  validateKycDocument,
} from "./kyc-bundle.mjs?v=4";

const countries = getAllCountries();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ==================== Theme Toggle ==================== */
const themeBtn = document.getElementById("theme-toggle");
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("kyc-docs-theme", theme);
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
}
setTheme(localStorage.getItem("kyc-docs-theme") || "dark");
themeBtn.addEventListener("click", () => {
  setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

/* ==================== Install Switcher & Copy ==================== */
const INSTALL_CMDS = {
  npm: "npm install global-kyc-validator",
  pnpm: "pnpm add global-kyc-validator",
  yarn: "yarn add global-kyc-validator",
  bun: "bun add global-kyc-validator",
};
const installCodeEl = document.getElementById("install-code");
document.querySelectorAll(".pm-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".pm-tab").forEach((b) => b.classList.remove("active"));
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

/* ==================== Hero Live Preview Card ==================== */
const HERO_DEMOS = [
  { label: "🇮🇳 India Aadhaar", iso: "IN", doc: "in_aadhaar", raw: "2345 6789 0124" },
  { label: "🇧🇷 Brazil CPF", iso: "BR", doc: "br_cpf", raw: "529.982.247-25" },
  { label: "🇪🇸 Spain DNI", iso: "ES", doc: "es_national_id", raw: "12345678-Z" },
  { label: "🇺🇸 US SSN", iso: "US", doc: "us_ssn", raw: "123-45-6789" },
  { label: "🇵🇱 Poland PESEL", iso: "PL", doc: "pl_national_id", raw: "44051401359" },
];

const previewTabs = document.getElementById("hero-preview-tabs");
const previewCode = document.getElementById("hero-preview-code");
const previewOut = document.getElementById("hero-preview-out");

function renderHeroDemo(idx) {
  const demo = HERO_DEMOS[idx];
  previewTabs.querySelectorAll(".preview-tab").forEach((t, i) => t.classList.toggle("active", i === idx));
  previewCode.textContent =
`import { validateKycDocument } from "global-kyc-validator";

const result = validateKycDocument(
  "${demo.iso}",
  "${demo.doc}",
  "${demo.raw}"
);`;
  const res = validateKycDocument(demo.iso, demo.doc, demo.raw);
  previewOut.textContent = JSON.stringify(res, null, 2);
}

HERO_DEMOS.forEach((d, idx) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `preview-tab${idx === 0 ? " active" : ""}`;
  b.textContent = d.label;
  b.addEventListener("click", () => renderHeroDemo(idx));
  previewTabs.appendChild(b);
});
renderHeroDemo(0);

/* ==================== Live Stats ==================== */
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
document.getElementById("stat-checksums").textContent = String(checksumSet.size);
document.getElementById("stat-verified-sub").textContent = `${checksumRules} checksum-verified rules`;

/* ==================== Interactive KYC Playground ==================== */
const pgCountry = document.getElementById("pg-country");
const pgDoc = document.getElementById("pg-doc");
const pgInput = document.getElementById("pg-input");
const pgResult = document.getElementById("pg-result");
const pgRuleDetails = document.getElementById("pg-rule-details");
const pgChecksumPill = document.getElementById("pg-checksum-pill");

for (const c of countries) {
  const opt = document.createElement("option");
  opt.value = c.iso2;
  opt.textContent = `${c.flag} ${c.name} (${c.iso2}${c.dialCode ? ` · ${c.dialCode}` : ""})`;
  pgCountry.appendChild(opt);
}
pgCountry.value = "IN";

function getActiveRule() {
  const country = getCountryByCode(pgCountry.value);
  return country?.documents.find((d) => d.id === pgDoc.value) || country?.documents[0];
}

function populateDocs(preferredId) {
  const country = getCountryByCode(pgCountry.value);
  pgDoc.innerHTML = "";
  for (const d of country.documents) {
    const opt = document.createElement("option");
    opt.value = d.id;
    const cs = d.checksum && d.checksum !== "none" ? ` (${d.checksum})` : "";
    opt.textContent = `${d.name}${cs}`;
    pgDoc.appendChild(opt);
  }
  if (preferredId && country.documents.some((d) => d.id === preferredId)) {
    pgDoc.value = preferredId;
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
  const hasCs = rule.checksum && rule.checksum !== "none";
  pgChecksumPill.textContent = hasCs ? `checksum: ${rule.checksum}` : "regex only";
  pgChecksumPill.className = hasCs ? "tag tag-green" : "tag";

  pgRuleDetails.innerHTML = `
    <dt>Document ID</dt><dd><code>${rule.id}</code></dd>
    <dt>Category</dt><dd><span class="tag">${rule.category}</span></dd>
    <dt>Length</dt><dd>${rule.minLength === rule.maxLength ? rule.minLength : `${rule.minLength}–${rule.maxLength}`} characters</dd>
    <dt>Front &amp; Back</dt><dd>${rule.requiresFrontAndBack ? "Required (both sides)" : "Single side / Number only"}</dd>
    <dt>Regex Pattern</dt><dd><code>${escapeHtml(rule.pattern)}</code></dd>
    <dt>Placeholder</dt><dd><code>${escapeHtml(rule.placeholder)}</code></dd>
    ${rule.example ? `<dt>Valid Example</dt><dd><code>${escapeHtml(rule.example)}</code></dd>` : ""}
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
      <div class="result-meta">Runs 100% locally in your browser.</div>
    `;
    return;
  }
  const res = validateKycDocument(pgCountry.value, rule.id, raw);
  pgResult.className = `result-box ${res.valid ? "valid" : "invalid"}`;
  pgResult.innerHTML = `
    <div class="result-title">${res.valid ? "✓ Valid KYC Document" : "✕ Validation Failed"}</div>
    <div class="result-meta">
      ${res.error ? `${escapeHtml(res.error)}<br/>` : ""}
      normalizedValue: "${escapeHtml(res.normalizedValue)}" &middot; countryCode: "${res.countryCode}" &middot; documentId: "${res.documentId}"
    </div>
  `;
}

pgCountry.addEventListener("change", () => { pgInput.value = ""; populateDocs(); });
pgDoc.addEventListener("change", () => { pgInput.value = ""; updateRuleCard(); runPlayground(); });
pgInput.addEventListener("input", runPlayground);

document.getElementById("pg-fill-valid").addEventListener("click", () => {
  const rule = getActiveRule();
  pgInput.value = rule?.example || (rule?.id === "passport" ? "N1234567" : "");
  runPlayground();
});

document.getElementById("pg-fill-invalid").addEventListener("click", () => {
  const rule = getActiveRule();
  const ex = rule?.example || "N1234567";
  const last = ex.slice(-1);
  pgInput.value = ex.slice(0, -1) + (last === "9" ? "0" : /\d/.test(last) ? String((Number(last) + 1) % 10) : (last === "Z" ? "A" : "Z"));
  runPlayground();
});

populateDocs("in_national_uid");
pgInput.value = getActiveRule()?.example || "";
runPlayground();

/* ==================== 250-Country Explorer ==================== */
const searchInput = document.getElementById("explorer-search");
const regionTabs = document.getElementById("region-tabs");
const explorerCount = document.getElementById("explorer-count");
const countryGrid = document.getElementById("country-grid");
const loadMoreBtn = document.getElementById("load-more");

const REGIONS = ["All", "Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"];
let activeRegion = "All";
let visibleLimit = 24;

for (const r of REGIONS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `region-tab${r === "All" ? " active" : ""}`;
  b.textContent = r;
  b.addEventListener("click", () => {
    activeRegion = r;
    visibleLimit = 24;
    regionTabs.querySelectorAll(".region-tab").forEach((p) => p.classList.remove("active"));
    b.classList.add("active");
    renderExplorer();
  });
  regionTabs.appendChild(b);
}

function renderExplorer() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = countries.filter((c) => {
    if (activeRegion !== "All" && c.region !== activeRegion) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.officialName && c.officialName.toLowerCase().includes(q)) ||
      c.iso2.toLowerCase().includes(q) ||
      c.iso3.toLowerCase().includes(q) ||
      (c.altCodes && c.altCodes.some((a) => a.toLowerCase().includes(q))) ||
      c.dialCode.toLowerCase().includes(q) ||
      (c.dialCodes && c.dialCodes.some((dc) => dc.toLowerCase().includes(q))) ||
      c.documents.some(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q) ||
          (d.aliases && d.aliases.some((al) => al.toLowerCase().includes(q)))
      )
    );
  });

  explorerCount.textContent = `Showing ${Math.min(visibleLimit, filtered.length)} of ${filtered.length} countries (${countries.length} total)`;
  countryGrid.innerHTML = "";

  for (const c of filtered.slice(0, visibleLimit)) {
    const card = document.createElement("div");
    card.className = "country-card";
    const csCount = c.documents.filter((d) => d.checksum && d.checksum !== "none" && d.id !== "passport").length;

    card.innerHTML = `
      <div class="country-head" role="button" tabindex="0" aria-expanded="false">
        <div>
          <div class="country-name">
            <span style="font-size:1.25rem;">${c.flag}</span>
            <span>${escapeHtml(c.name)}</span>
          </div>
          <div class="country-sub">${c.iso2} &middot; ${c.iso3}${c.altCodes?.length ? ` (${c.altCodes.join("/")})` : ""} &middot; ${(c.dialCodes || [c.dialCode]).join(", ")} &middot; ${c.region}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
          ${csCount ? `<span class="tag tag-green">${csCount} checksum</span>` : ""}
          <span class="tag">${c.documents.length} docs</span>
        </div>
      </div>
      <div class="country-docs" hidden>
        ${c.documents.map((d) => `
          <div class="doc-item">
            <div class="doc-top">
              <span class="doc-name">${escapeHtml(d.name)}</span>
              <button type="button" class="btn btn-sm try-btn" data-iso="${c.iso2}" data-doc="${d.id}">Test</button>
            </div>
            <div class="doc-meta">
              <span>ID: <code>${d.id}</code></span>
              <span>Category: ${d.category}</span>
              ${d.checksum && d.checksum !== "none" ? `<span class="tag tag-green">${d.checksum}</span>` : ""}
            </div>
            <div class="doc-meta"><span>Regex: <code>${escapeHtml(d.pattern)}</code></span></div>
            ${d.issuer ? `<div class="doc-meta"><span>Issuer: ${escapeHtml(d.issuer)}</span></div>` : ""}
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

/* ==================== FAQ ==================== */
const FAQS = [
  {
    q: "Does global-kyc-validator send any identity numbers over the network?",
    a: "Never. The library has zero runtime dependencies and runs 100% locally offline in Node.js, Edge runtimes, browsers, and React Native.",
  },
  {
    q: "Does it work with React Native (Hermes) and Next.js?",
    a: "Yes. Every regex across all 1,057 rules is verified in CI to avoid lookbehinds and named capture groups for full Hermes compatibility, and the package ships dual ESM + CJS builds with TypeScript types.",
  },
  {
    q: "How are spaces, hyphens, and slashes in user input handled?",
    a: "validateKycDocument() automatically calls normalizeKycValue(), which uppercases input and removes spaces, hyphens, dots, slashes, and parentheses before checking length, regex, and checksum.",
  },
  {
    q: "Is v1.1.0 backward compatible with v1.0.x document IDs?",
    a: "Yes. All v1.0.x IDs (in_pan, in_national_uid, in_voter, in_dl, ae_emirates_id, us_ssn, us_dl, gb_nin, gb_dl, bd_nid, sg_nric, br_cpf, passport) remain unchanged, and legacy '<iso2>_national_id' or 'National Identity Card' lookups automatically resolve to each country's primary national ID.",
  },
];

const faqList = document.getElementById("faq-list");
FAQS.forEach((f) => {
  const item = document.createElement("div");
  item.className = "faq-item";
  item.innerHTML = `
    <button type="button" class="faq-q" aria-expanded="false">
      <span>${escapeHtml(f.q)}</span>
      <span class="chev" style="color:var(--sky);transition:transform 0.2s;">▾</span>
    </button>
    <div class="faq-a" hidden>${escapeHtml(f.a)}</div>
  `;
  const btn = item.querySelector(".faq-q");
  const ans = item.querySelector(".faq-a");
  const chev = item.querySelector(".chev");
  btn.addEventListener("click", () => {
    const open = ans.hidden;
    ans.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    chev.style.transform = open ? "rotate(180deg)" : "";
  });
  faqList.appendChild(item);
});
