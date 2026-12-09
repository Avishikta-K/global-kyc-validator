# global-kyc-validator

[![npm version](https://img.shields.io/npm/v/global-kyc-validator.svg?style=flat-square)](https://www.npmjs.com/package/global-kyc-validator)
[![CI](https://github.com/Avishikta-K/global-kyc-validator/actions/workflows/ci.yml/badge.svg)](https://github.com/Avishikta-K/global-kyc-validator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg?style=flat-square)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg?style=flat-square)](./package.json)

**Zero-dependency, offline KYC document validation library covering all 250 ISO 3166-1 countries and territories** with country-specific identity document rules, multi-country / dual codes, anchored regex patterns, **46 official checksum algorithms**, issuing authorities, and verified synthetic examples.

Built for **Node.js, TypeScript, Next.js, React, and React Native (Hermes-safe)**.

**[Live Documentation & Interactive 250-Country Playground →](https://avishikta-k.github.io/global-kyc-validator/)** &nbsp;|&nbsp; **[Browse Full 250-Country Table on GitHub (`COUNTRIES.md`) →](./COUNTRIES.md)** &nbsp;|&nbsp; **[AI / LLM Reference (`llms.txt`) →](https://avishikta-k.github.io/global-kyc-validator/llms.txt)**

---

## Highlights

- **Complete Global Coverage** — All **250 ISO 3166-1 countries & territories** (all 249 assigned ISO codes + `XK` Kosovo) with **1,060 document rules** (810 country-specific documents + universal passport for every country).
- **Multi-Calling Codes & Dual Country Codes** — Every profile includes `dialCode`, `dialCodes: string[]` (all calling codes for multi-code nations like Dominican Republic `+1809/+1829/+1849`, Puerto Rico `+1787/+1939`, Jamaica `+1876/+1658`, Saint Helena/Ascension `+290/+247`, Vatican City `+39/+379`, Palestine `+970/+972`, Kazakhstan `+7/+76/+77/+997`), and `altCodes` (`UK` → `GB`, `EL` → `GR`, `RKS` → `XK`, `FX` → `FR`, `IC`/`EA` → `ES`, `AC`/`TA` → `SH`).
- **46 Official Checksum Algorithms** — Real mathematical check-digit verification across **91 country-specific rules** (Aadhaar Verhoeff 12-digit & 16-digit VID, Luhn, Brazilian CPF & CNH, Spanish DNI/NIE, Italian Codice Fiscale, Polish PESEL/NIP/Dowód, German Steuer-ID, Dutch BSN, French NIR, Swiss AHV, Greek AFM, Hungarian Tax ID, Russian INN & SNILS, Ukrainian RNOKPP, Kazakhstan IIN, Australian TFN & Medicare, New Zealand IRD, China Resident ID, Japan My Number, Singapore NRIC/FIN, Turkish TCKN, Mexican CURP, Chilean RUT, and more).
- **100% Local & Privacy-First** — Zero runtime dependencies, zero API calls, zero PII ever leaves your device or server.
- **Cross-Platform Safe** — Dual **ESM + CJS** builds with full TypeScript `.d.ts` declarations. Every regex is verified to avoid lookbehinds and named capture groups for full **React Native / Hermes** compatibility.
- **Smart Input Normalization** — Automatically strips spaces and common separators (`-`, `.`, `/`, `(`, `)`) and uppercases input before validating.
- **Direct JSON Dataset Export** — Import `global-kyc-validator/data` directly for dropdowns, country pickers, or custom UI forms.

---

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [What's Inside](#whats-inside)
- [API Reference](#api-reference)
- [Framework Usage Examples](#framework-usage-examples)
- [Supported Checksum Algorithms](#supported-checksum-algorithms)
- [Data Schema](#data-schema)
- [Territory Inheritance & Backward Compatibility](#territory-inheritance--backward-compatibility)
- [Development & Verification](#development--verification)
- [Contributing](#contributing)
- [Security & Privacy](#security--privacy)
- [License](#license)

---

## Installation

Install with your preferred package manager:

```bash
# npm
npm install global-kyc-validator

# pnpm
pnpm add global-kyc-validator

# yarn
yarn add global-kyc-validator

# bun
bun add global-kyc-validator
```

---

## Quick Start

```ts
import {
  getAllCountries,
  getCountryByCode,
  getKycDocumentsForCountry,
  validateKycDocument,
} from "global-kyc-validator";

// 1. Lookup country metadata (supports ISO2, ISO3, numeric ID, or name)
const india = getCountryByCode("IN");
// { id: 356, iso2: "IN", iso3: "IND", name: "India", dialCode: "+91", flag: "🇮🇳", region: "Asia", documents: [...] }

// 2. Get all KYC documents accepted for a country
const docs = getKycDocumentsForCountry("IN");
// Passport, PAN Card, National Identity Card (UID), Voter ID (EPIC), Driving License

// 3. Validate a user's document number (formatting separators are normalized automatically)
const result = validateKycDocument("BR", "br_cpf", "529.982.247-25");
console.log(result);
// {
//   valid: true,
//   countryCode: "BR",
//   documentId: "br_cpf",
//   normalizedValue: "52998224725"
// }

// 4. Invalid checksum returns a clear error message
const bad = validateKycDocument("ES", "es_national_id", "12345678-A");
console.log(bad);
// {
//   valid: false,
//   countryCode: "ES",
//   documentId: "es_national_id",
//   normalizedValue: "12345678A",
//   error: "Invalid Documento Nacional de Identidad (DNI) / NIE checksum."
// }
```

---

## What's Inside

| Metric | Count |
| --- | --- |
| ISO 3166-1 Countries & Territories | **250** (249 ISO + `XK`) |
| Total KYC Document Rules | **1,060** |
| Country-Specific Document Rules | **810** |
| Universal Passport Rules | **250** |
| Checksum-Verified Country Rules | **91** |
| Built-in Checksum Algorithms | **46** |
| Countries with 2+ Calling Codes (`dialCodes`) | **18** |
| Countries with Dual Alpha Codes (`altCodes`) | **12** |
| Runtime Dependencies | **0** |

### Regional Coverage Breakdown

| Region | Countries / Territories | Source File |
| --- | --- | --- |
| Africa | 59 | [`scripts/rules/africa.ts`](./scripts/rules/africa.ts) |
| Americas | 56 | [`scripts/rules/americas.ts`](./scripts/rules/americas.ts) |
| Europe | 53 | [`scripts/rules/europe.ts`](./scripts/rules/europe.ts) |
| Asia | 50 | [`scripts/rules/asia.ts`](./scripts/rules/asia.ts) |
| Oceania & Antarctic | 32 | [`scripts/rules/oceania.ts`](./scripts/rules/oceania.ts) |

### Document Categories

Every rule is categorized into one of five standard KYC categories:

- `national_id` — National identity cards, citizen numbers, civil registry IDs, voter IDs
- `passport` — International passport (`icao_mrz`)
- `drivers_license` — National or state/provincial driving licences
- `tax_id` — Individual Taxpayer Identification Numbers (TIN, PAN, SSN, NIF, CPF, etc.)
- `residence_permit` — Foreign resident permits, alien registration cards, Iqama, NIE, etc.

---

## API Reference

### Country & Document Lookup

#### `getAllCountries(): CountryKycProfile[]`
Returns all 250 countries sorted alphabetically by common English name.

#### `getCountryByCode(codeOrName: string): CountryKycProfile | undefined`
Case-insensitive lookup by **ISO2** (`"IN"`), **ISO3** (`"IND"`), **dual/alternate code** (`"UK"`, `"EL"`, `"RKS"`), **ISO numeric ID** (`"356"`), **common or official country name** (`"India"`, `"Republic of India"`), or **international calling code** (`"+91"`, `"+1809"`).

#### `getCountriesByDialCode(dialCode: string): CountryKycProfile[]`
Returns all countries/territories sharing a calling code (e.g. `"+1"`, `"+7"`, `"+44"`, `"+972"`).

#### `getKycDocumentsForCountry(countryCode: string): KycDocumentRule[]`
Returns the array of configured `KycDocumentRule` entries for the given country (or `[]` if not found).

#### `findKycDocument(countryCode: string, documentIdOrName: string): KycDocumentRule | undefined`
Finds a specific document rule by `id` (e.g. `"in_pan"`) or display `name` (e.g. `"PAN Card"`). Also resolves legacy `<iso2>_national_id` and `"National Identity Card"` queries to the country's primary national ID.

### Validation & Normalization

#### `validateKycDocument(countryCode: string, documentIdOrName: string, rawValue: string): KycValidationResult`
Normalizes `rawValue`, checks length bounds (`minLength`–`maxLength`), tests the country's regex `pattern`, and executes the configured `checksum` algorithm.

Returns:
```ts
interface KycValidationResult {
  valid: boolean;
  countryCode: string;
  documentId: string;
  normalizedValue: string;
  error?: string;
}
```

#### `normalizeKycValue(rawValue: string): string`
Uppercases input and removes whitespace plus `-`, `.`, `/`, `(`, `)`.

#### `runChecksum(type: ChecksumType | undefined, value: string): boolean`
Runs any built-in checksum validator directly on a normalized string. Individual verifier functions (e.g. `verifyVerhoeff`, `verifyLuhn`, `verifyBrazilianCpf`, `verifySpainDni`, `verifyPolandPesel`, etc.) are also exported from the package root.

### Direct JSON Import

If you only need the raw dataset (for example, to populate a country selector or KYC form schema):

```ts
import kycRules from "global-kyc-validator/data";
```

---

## Framework Usage Examples

### CommonJS (Node.js)

```js
const { validateKycDocument } = require("global-kyc-validator");

const res = validateKycDocument("US", "us_ssn", "123-45-6789");
console.log(res.valid); // true
```

### React / Next.js Dynamic KYC Form

```tsx
import { useState } from "react";
import {
  getAllCountries,
  getKycDocumentsForCountry,
  validateKycDocument,
} from "global-kyc-validator";

export function KycField() {
  const countries = getAllCountries();
  const [country, setCountry] = useState("IN");
  const docs = getKycDocumentsForCountry(country);
  const [docId, setDocId] = useState(docs[0]?.id ?? "passport");
  const [value, setValue] = useState("");

  const activeDoc = docs.find((d) => d.id === docId) ?? docs[0];
  const validation = value ? validateKycDocument(country, activeDoc.id, value) : null;

  return (
    <div>
      <select
        value={country}
        onChange={(e) => {
          const next = e.target.value;
          setCountry(next);
          setDocId(getKycDocumentsForCountry(next)[0]?.id ?? "passport");
          setValue("");
        }}
      >
        {countries.map((c) => (
          <option key={c.iso2} value={c.iso2}>
            {c.flag} {c.name} ({c.dialCode})
          </option>
        ))}
      </select>

      <select value={activeDoc.id} onChange={(e) => setDocId(e.target.value)}>
        {docs.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>

      <input
        value={value}
        placeholder={activeDoc.placeholder}
        onChange={(e) => setValue(e.target.value)}
      />

      {activeDoc.requiresFrontAndBack && <p>Front and back document images required.</p>}
      {validation && !validation.valid && <p role="alert">{validation.error}</p>}
    </div>
  );
}
```

---

## Supported Checksum Algorithms

| Algorithm Key | Description / Countries |
| --- | --- |
| `verhoeff` | Verhoeff dihedral group check digit (India UID) |
| `luhn` | Luhn mod-10 (UAE Emirates ID, Canada SIN, Israel Teudat Zehut, Saudi National ID / Iqama, South Africa ID, Sweden Personnummer, Greece AMKA) |
| `mod11_cpf` | Brazil CPF two-digit mod-11 |
| `icao_mrz` | Universal passport number format |
| `ar_cuit` | Argentina CUIT / CUIL (mod-11) |
| `be_national_number` | Belgium National Register Number (mod-97, pre/post-2000) |
| `bg_egn` | Bulgaria EGN (weighted mod-11) |
| `ch_ahv` | Switzerland AHV / AVS (EAN-13, prefix `756`) |
| `cl_rut` | Chile RUT / RUN (mod-11 with `K`) |
| `cn_resident_id` | China Resident Identity Card (ISO 7064 MOD 11-2) |
| `cz_birth_number` | Czechia & Slovakia Birth Number / Rodné číslo (mod-11) |
| `ec_cedula` | Ecuador Cédula de Identidad (mod-10) |
| `ee_personal_code` | Estonia Isikukood & Lithuania Asmens kodas (two-stage mod-11) |
| `es_dni` | Spain DNI & NIE (mod-23 letter) |
| `fi_hetu` | Finland Henkilötunnus (mod-31) |
| `fr_nir` | France NIR / Sécurité Sociale (mod-97, Corsica `2A`/`2B`) |
| `hk_hkid` | Hong Kong Identity Card (mod-11 with `A`) |
| `hr_oib` | Croatia OIB (ISO 7064 MOD 11,10) |
| `ie_pps` | Ireland PPS Number (mod-23) |
| `is_kennitala` | Iceland Kennitala (mod-11) |
| `it_codice_fiscale` | Italy Codice Fiscale (including omocodia substitutions) |
| `jmbg` | Former-Yugoslavia JMBG / EMŠO (RS, BA, ME, MK, SI) |
| `jp_my_number` | Japan Individual Number / My Number (mod-11) |
| `mx_curp` | Mexico CURP (mod-10) |
| `nl_bsn` | Netherlands Burgerservicenummer / BSN (`11-proef`) |
| `no_fnr` | Norway Fødselsnummer / D-nummer (dual mod-11) |
| `pl_pesel` | Poland PESEL (weighted mod-10) |
| `pt_nif` | Portugal NIF (mod-11) |
| `ro_cnp` | Romania CNP (mod-11) |
| `sg_nric` | Singapore NRIC / FIN (`S`/`T`/`F`/`G` verified; `M` format-checked) |
| `th_national_id` | Thailand 13-digit National ID (mod-11) |
| `tr_tckn` | Türkiye T.C. Kimlik Numarası |
| `tw_national_id` | Taiwan National ID / New ARC |
| `uy_ci` | Uruguay Cédula de Identidad (mod-10) |

---

## Data Schema

```ts
export interface CountryKycProfile {
  id: number;                // ISO 3166-1 numeric code
  iso2: string;              // ISO 3166-1 alpha-2 (e.g. "US")
  iso3: string;              // ISO 3166-1 alpha-3 (e.g. "USA")
  name: string;              // Common English name
  dialCode: string;          // International calling code (e.g. "+1")
  flag: string;              // Regional indicator flag emoji
  region: string;            // "Africa" | "Americas" | "Asia" | "Europe" | "Oceania" | "Antarctic"
  documents: KycDocumentRule[];
}

export interface KycDocumentRule {
  id: string;                // Stable snake_case identifier (e.g. "in_pan")
  name: string;              // Official document name
  category: "national_id" | "passport" | "drivers_license" | "tax_id" | "residence_permit";
  pattern: string;           // Anchored uppercase regex matched against normalized value
  placeholder: string;       // Human-friendly formatted placeholder
  minLength: number;         // Minimum normalized character length
  maxLength: number;         // Maximum normalized character length
  checksum?: ChecksumType;   // Checksum algorithm key (default: "none")
  requiresFrontAndBack: boolean;
  example?: string;          // Synthetic, verified normalized sample value
  issuer?: string;           // Issuing government authority
}
```

---

## Territory Inheritance & Backward Compatibility

- **Territory Inheritance**: Dependent territories that use a parent country's identity documents (e.g. `PR`, `GU`, `VI` → `US`; `GP`, `MQ`, `RE`, `GF`, `NC`, `PF` → `FR`; `AX` → `FI`; `IM` → `GB`; `CX`, `CC`, `NF` → `AU`) automatically inherit the parent country's rules alongside any local territorial documents they issue.
- **Uninhabited Territories**: `AQ` (Antarctica) and `GS` (South Georgia) expose the universal passport rule.
- **v1.0.x Compatibility**: All v1.0.0 document IDs (`in_pan`, `in_national_uid`, `in_voter`, `in_dl`, `ae_emirates_id`, `us_ssn`, `us_dl`, `gb_nin`, `gb_dl`, `bd_nid`, `sg_nric`, `br_cpf`, `passport`) are preserved unchanged, and legacy `<iso2>_national_id` / `"National Identity Card"` lookups automatically resolve to each country's primary national ID.

---

## Development & Verification

```bash
# Install dev dependencies
npm install

# Run all 44 checksum unit tests + verify all 250 countries and 1,057 rules
npm test

# Verify a single region or subset of countries
npx tsx scripts/verify-rules.ts --region=Europe
npx tsx scripts/verify-rules.ts --only=IN,US,GB

# Regenerate src/data/kyc-rules.json and build ESM/CJS/DTS bundles
npm run build
```

---

## Contributing

Government identity formats change over time. Contributions to refine regexes, add checksums, or update issuing authorities are very welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## Security & Privacy

`global-kyc-validator` executes completely offline with zero telemetry. See [SECURITY.md](./SECURITY.md) for vulnerability reporting instructions.

## License

MIT © [Avishikta-K](https://github.com/Avishikta-K) — see [LICENSE](./LICENSE).

