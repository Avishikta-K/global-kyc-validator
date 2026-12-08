import {
  getAllCountries,
  getCountryByCode,
  validateKycDocument,
} from "./kyc-bundle.mjs";

const countries = getAllCountries();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ==================== Theme Toggle ==================== */
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeTip = document.getElementById("theme-tip");
const mobileTheme = document.getElementById("mobile-theme");
const mobileThemeLabel = document.getElementById("mobile-theme-label");

const SUN_SVG = `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`;
const MOON_SVG = `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`;

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("kyc-docs-theme", theme);
  const isLight = theme === "light";
  themeIcon.innerHTML = isLight ? MOON_SVG : SUN_SVG;
  themeTip.textContent = isLight ? "Switch to Dark Mode" : "Switch to Light Mode";
  mobileThemeLabel.textContent = isLight ? "LIGHT" : "DARK";
}

applyTheme(localStorage.getItem("kyc-docs-theme") || "dark");
const toggleTheme = () =>
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");

themeToggle.addEventListener("click", toggleTheme);
mobileTheme.addEventListener("click", toggleTheme);

/* ==================== Sidebar Scroll-Spy & Mobile Drawer ==================== */
const drawer = document.getElementById("mobile-drawer");
const backdrop = document.getElementById("drawer-backdrop");
const openDrawer = () => { drawer.hidden = false; backdrop.hidden = false; };
const closeDrawer = () => { drawer.hidden = true; backdrop.hidden = true; };

document.getElementById("mobile-open").addEventListener("click", openDrawer);
document.getElementById("mobile-close").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);

function setActiveNav(id) {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.classList.toggle("active", el.dataset.nav === id);
  });
}

document.querySelectorAll("[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.nav;
    setActiveNav(id);
    closeDrawer();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  });
});

const sectionIds = ["hero", "deck", "playground", "explorer", "api", "checksums", "faqs"];
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveNav(entry.target.id);
    });
  },
  { rootMargin: "-25% 0px -45% 0px", threshold: 0.1 }
);
sectionIds.forEach((id) => {
  const el = document.getElementById(id);
  if (el) observer.observe(el);
});

/* ==================== Install Switcher & Copy ==================== */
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
    const label = btn.querySelector("span") || btn;
    const prev = label.textContent;
    label.textContent = "Copied!";
    setTimeout(() => { label.textContent = prev; }, 1400);
  });
});

/* ==================== Live Telemetry Counts ==================== */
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
document.getElementById("stat-checksums").textContent = String(checksumSet.size + 1);

/* ==================== Shuffling Architecture Deck ==================== */
const DECK_CARDS = [
  {
    tag: "LAYER 01",
    badge: "ISO 3166-1",
    title: "Complete Country Matrix",
    amount: String(countries.length),
    unit: "COUNTRIES",
    desc: "Every sovereign state and dependent territory mapped with ISO2, ISO3, numeric ID, dial code, flag, and region.",
    stat1Label: "Territories",
    stat1Val: "Auto-Inherited",
    stat2Label: "Sort Order",
    stat2Val: "A → Z Indexed",
  },
  {
    tag: "LAYER 02",
    badge: "Hermes Safe",
    title: "Country-Specific Rules",
    amount: totalRules.toLocaleString(),
    unit: "DOC RULES",
    desc: "National IDs, tax IDs, driver's licences, residence permits, and universal passports with anchored uppercase regexes.",
    stat1Label: "Lookbehinds",
    stat1Val: "0 (RN Safe)",
    stat2Label: "Examples",
    stat2Val: "100% Verified",
  },
  {
    tag: "LAYER 03",
    badge: "Mathematical",
    title: "Official Checksums",
    amount: String(checksumSet.size + 1),
    unit: "ALGORITHMS",
    desc: "Pure JS implementations of Verhoeff, Luhn, CPF, CURP, PESEL, DNI/NIE, Codice Fiscale, BSN, NIR, TCKN, NRIC, and more.",
    stat1Label: "Verified Docs",
    stat1Val: `${checksumRules} Rules`,
    stat2Label: "Unit Tests",
    stat2Val: "44/44 Passing",
  },
  {
    tag: "LAYER 04",
    badge: "Privacy First",
    title: "Zero-Network Runtime",
    amount: "0",
    unit: "DEPENDENCIES",
    desc: "Executes 100% locally in Node.js, Edge, Browser, or React Native. Sensitive identity numbers never leave your infrastructure.",
    stat1Label: "Formats",
    stat1Val: "ESM + CJS + DTS",
    stat2Label: "Telemetry",
    stat2Val: "None",
  },
];

let deckOrder = [0, 1, 2, 3];
let deckBusy = false;
const deckStage = document.getElementById("deck-stage");

function renderDeck() {
  deckStage.innerHTML = "";
  deckOrder.forEach((cardIdx, pos) => {
    const c = DECK_CARDS[cardIdx];
    const el = document.createElement("div");
    el.className = "deck-card";
    el.style.transform = `translate3d(0, ${-pos * 12}px, 0) scale(${1 - pos * 0.04})`;
    el.style.zIndex = String(100 - pos * 10);
    el.innerHTML = `
      <div class="deck-top">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
          <div class="deck-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div style="min-width:0;">
            <span class="deck-tag">${c.tag}</span>
            <h3 class="deck-title">${c.title}</h3>
          </div>
        </div>
        <span class="chip">${c.badge}</span>
      </div>
      <div>
        <div><span class="deck-amount">${c.amount}</span><span class="deck-unit">${c.unit}</span></div>
        <p class="deck-desc">${c.desc}</p>
      </div>
      <div class="deck-foot">
        <div><span>${c.stat1Label}</span><strong>${c.stat1Val}</strong></div>
        <div style="text-align:right;"><span>${c.stat2Label}</span><strong style="color:var(--sky-light);">${c.stat2Val}</strong></div>
      </div>
    `;
    el.addEventListener("click", shuffleDeck);
    deckStage.appendChild(el);
  });
}

function shuffleDeck() {
  if (deckBusy) return;
  deckBusy = true;
  const topCard = deckStage.querySelector(".deck-card");
  if (topCard) topCard.classList.add("dropping");
  setTimeout(() => {
    deckOrder = [...deckOrder.slice(1), deckOrder[0]];
    renderDeck();
    deckBusy = false;
  }, 260);
}

document.getElementById("shuffle-btn").addEventListener("click", shuffleDeck);
renderDeck();

/* ==================== Live KYC Validator Playground ==================== */
const pgCountry = document.getElementById("pg-country");
const pgDoc = document.getElementById("pg-doc");
const pgInput = document.getElementById("pg-input");
const pgResult = document.getElementById("pg-result");
const pgRuleDetails = document.getElementById("pg-rule-details");
const pgChecksumPill = document.getElementById("pg-checksum-pill");

for (const c of countries) {
  const opt = document.createElement("option");
  opt.value = c.iso2;
  opt.textContent = `${c.flag} ${c.name} (${c.iso2} · ${c.dialCode || "—"})`;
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
    const cs = d.checksum && d.checksum !== "none" ? ` [${d.checksum}]` : "";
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
  pgChecksumPill.textContent = hasCs ? `checksum: ${rule.checksum}` : "format only";
  pgChecksumPill.className = hasCs ? "chip chip-emerald" : "chip";

  pgRuleDetails.innerHTML = `
    <dt>Document ID</dt><dd>${rule.id}</dd>
    <dt>Category</dt><dd><span class="chip">${rule.category}</span></dd>
    <dt>Length</dt><dd>${rule.minLength === rule.maxLength ? rule.minLength : `${rule.minLength}–${rule.maxLength}`} chars</dd>
    <dt>Front &amp; Back</dt><dd>${rule.requiresFrontAndBack ? "Required (2 sides)" : "Single side / Number"}</dd>
    <dt>Regex</dt><dd>${escapeHtml(rule.pattern)}</dd>
    <dt>Placeholder</dt><dd>${escapeHtml(rule.placeholder)}</dd>
    ${rule.example ? `<dt>Example</dt><dd>${escapeHtml(rule.example)}</dd>` : ""}
    ${rule.issuer ? `<dt>Issuer</dt><dd>${escapeHtml(rule.issuer)}</dd>` : ""}
  `;
}

function runPlayground() {
  const raw = pgInput.value.trim();
  const rule = getActiveRule();
  if (!raw) {
    pgResult.className = "result-banner";
    pgResult.innerHTML = `
      <div class="result-status">Awaiting Document Input</div>
      <div class="result-sub">Type a value above or click "Fill Valid Example" to test locally.</div>
    `;
    return;
  }
  const res = validateKycDocument(pgCountry.value, rule.id, raw);
  pgResult.className = `result-banner ${res.valid ? "valid" : "invalid"}`;
  pgResult.innerHTML = `
    <div class="result-status">${res.valid ? "✓ Valid KYC Document" : "✕ Validation Failed"}</div>
    <div class="result-sub">
      ${res.error ? `${escapeHtml(res.error)}<br/>` : ""}
      normalized: <strong>${escapeHtml(res.normalizedValue || "(empty)")}</strong> &middot; iso2: ${res.countryCode} &middot; id: ${res.documentId}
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
  b.className = `region-pill${r === "All" ? " active" : ""}`;
  b.textContent = r;
  b.addEventListener("click", () => {
    activeRegion = r;
    visibleLimit = 24;
    regionPills.querySelectorAll(".region-pill").forEach((p) => p.classList.remove("active"));
    b.classList.add("active");
    renderExplorer();
  });
  regionPills.appendChild(b);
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

  for (const c of filtered.slice(0, visibleLimit)) {
    const card = document.createElement("div");
    card.className = "country-card";
    const csCount = c.documents.filter((d) => d.checksum && d.checksum !== "none" && d.id !== "passport").length;

    card.innerHTML = `
      <div class="country-head" role="button" tabindex="0" aria-expanded="false">
        <div>
          <div class="country-name">
            <span style="font-size:1.3rem;">${c.flag}</span>
            <span>${escapeHtml(c.name)}</span>
          </div>
          <div class="country-sub">${c.iso2} &middot; ${c.iso3} &middot; ${c.dialCode || "—"} &middot; ${c.region}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
          ${csCount ? `<span class="chip chip-emerald">${csCount} cs</span>` : ""}
          <span class="chip">${c.documents.length} docs</span>
        </div>
      </div>
      <div class="country-docs" hidden>
        ${c.documents.map((d) => `
          <div class="doc-row">
            <div class="doc-row-top">
              <span class="doc-row-name">${escapeHtml(d.name)}</span>
              <button type="button" class="btn-pill btn-pill-sm swoop try-btn" data-iso="${c.iso2}" data-doc="${d.id}"><span>Try</span></button>
            </div>
            <div class="doc-row-meta">
              <span>id: ${d.id}</span>
              <span>cat: ${d.category}</span>
              ${d.checksum && d.checksum !== "none" ? `<span class="chip chip-emerald">${d.checksum}</span>` : ""}
            </div>
            <div class="doc-row-meta"><span>regex: ${escapeHtml(d.pattern)}</span></div>
            ${d.issuer ? `<div class="doc-row-meta"><span>issuer: ${escapeHtml(d.issuer)}</span></div>` : ""}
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

/* ==================== Knowledge Base FAQs ==================== */
const FAQS = [
  {
    q: "Does global-kyc-validator send any identity numbers over the network?",
    a: "Never. The library has zero runtime dependencies and performs 100% local, offline validation — in Node.js, Edge runtimes, browsers, and React Native.",
  },
  {
    q: "Does it work with React Native / Hermes and Next.js?",
    a: "Yes. Every single regex across all 1,057 rules is automatically verified in CI to avoid lookbehinds and named capture groups for full Hermes compatibility, and the package ships dual ESM + CommonJS builds with TypeScript declarations.",
  },
  {
    q: "How are spaces, hyphens, and slashes in user input handled?",
    a: "validateKycDocument() automatically runs normalizeKycValue(), which uppercases input and strips spaces plus '-', '.', '/', '(', and ')' before length, regex, and checksum verification.",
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
      <span class="faq-chevron" style="color:var(--sky-light);transition:transform 0.2s;">▾</span>
    </button>
    <div class="faq-a" hidden>${escapeHtml(f.a)}</div>
  `;
  const btn = item.querySelector(".faq-q");
  const ans = item.querySelector(".faq-a");
  const chev = item.querySelector(".faq-chevron");
  btn.addEventListener("click", () => {
    const open = ans.hidden;
    ans.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    chev.style.transform = open ? "rotate(180deg)" : "";
  });
  faqList.appendChild(item);
});
