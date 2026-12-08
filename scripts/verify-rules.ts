import { pathToFileURL } from "node:url";
import type { ChecksumType, CountryKycProfile } from "../src/types.js";
import { runChecksum } from "../src/validators/checksums.js";
import { normalizeKycValue } from "../src/validators/validate.js";
import { buildDataset } from "./build-dataset.js";
import { COUNTRY_SPECIFIC_RULES, INHERITED_DOCUMENTS, PASSPORT_ONLY } from "./rules/index.js";

const CATEGORIES = new Set(["national_id", "passport", "drivers_license", "tax_id", "residence_permit"]);
const CHECKSUMS = new Set<ChecksumType>([
  "none", "verhoeff", "luhn", "mod11_cpf", "icao_mrz", "ar_cuit", "be_national_number", "bg_egn",
  "ch_ahv", "cl_rut", "cn_resident_id", "cz_birth_number", "ec_cedula", "ee_personal_code", "es_dni",
  "fi_hetu", "fr_nir", "hk_hkid", "hr_oib", "ie_pps", "is_kennitala", "it_codice_fiscale", "jmbg",
  "jp_my_number", "mx_curp", "nl_bsn", "no_fnr", "pl_pesel", "pt_nif", "ro_cnp", "sg_nric",
  "th_national_id", "tr_tckn", "tw_national_id", "uy_ci",
]);

export interface VerifyOptions {
  /** Restrict checks to these ISO2 codes. */
  only?: Set<string>;
}

export function verifyDataset(dataset: CountryKycProfile[], opts: VerifyOptions = {}): string[] {
  const problems: string[] = [];
  const allIso = new Set(dataset.map((c) => c.iso2));
  const inScope = (iso: string) => !opts.only || opts.only.has(iso);

  for (const iso of Object.keys(COUNTRY_SPECIFIC_RULES)) {
    if (!allIso.has(iso)) problems.push(`${iso}: rules defined for unknown ISO2 code`);
  }
  for (const [iso, parent] of Object.entries(INHERITED_DOCUMENTS)) {
    if (!allIso.has(iso)) problems.push(`${iso}: inheritance defined for unknown ISO2 code`);
    if (!COUNTRY_SPECIFIC_RULES[parent]) problems.push(`${iso}: inherits from ${parent}, which has no rules`);
  }

  for (const country of dataset) {
    const iso = country.iso2;
    if (!inScope(iso)) continue;

    const nonPassport = country.documents.filter((d) => d.id !== "passport");
    if (nonPassport.length === 0 && !PASSPORT_ONLY.includes(iso)) {
      problems.push(`${iso} (${country.name}): no country-specific documents`);
    }

    const ids = new Set<string>();
    for (const doc of country.documents) {
      const tag = `${iso}/${doc.id}`;
      if (ids.has(doc.id)) problems.push(`${tag}: duplicate document id`);
      ids.add(doc.id);
      if (doc.id === "passport") continue;

      if (!/^[a-z]{2}_[a-z0-9_]+$/.test(doc.id)) problems.push(`${tag}: id must be "<iso2>_<snake_case>"`);
      if (!doc.name.trim()) problems.push(`${tag}: empty name`);
      if (!doc.placeholder.trim()) problems.push(`${tag}: empty placeholder`);
      if (!CATEGORIES.has(doc.category)) problems.push(`${tag}: invalid category "${doc.category}"`);
      if (doc.checksum && !CHECKSUMS.has(doc.checksum)) problems.push(`${tag}: unknown checksum "${doc.checksum}"`);
      if (!(doc.minLength >= 1 && doc.minLength <= doc.maxLength)) {
        problems.push(`${tag}: invalid length range ${doc.minLength}-${doc.maxLength}`);
      }
      if (!doc.pattern.startsWith("^") || !doc.pattern.endsWith("$")) {
        problems.push(`${tag}: pattern must be anchored with ^ and $`);
      }
      if (/\(\?<[=!]/.test(doc.pattern) || /\(\?<[A-Za-z]/.test(doc.pattern)) {
        problems.push(`${tag}: lookbehind / named groups are not allowed (React Native / Hermes compatibility)`);
      }
      if (/[a-z]/.test(doc.pattern.replace(/\\[a-z]/g, "").replace(/\(\?[=!:]/g, ""))) {
        problems.push(`${tag}: pattern contains lowercase literals but input is normalized to uppercase`);
      }

      let regex: RegExp | undefined;
      try {
        regex = new RegExp(doc.pattern);
      } catch (e) {
        problems.push(`${tag}: invalid regex (${(e as Error).message})`);
      }

      if (!doc.example) {
        problems.push(`${tag}: missing example`);
        continue;
      }
      if (normalizeKycValue(doc.example) !== doc.example) {
        problems.push(`${tag}: example "${doc.example}" is not normalized (expected "${normalizeKycValue(doc.example)}")`);
      }
      const ex = normalizeKycValue(doc.example);
      if (ex.length < doc.minLength || ex.length > doc.maxLength) {
        problems.push(`${tag}: example length ${ex.length} outside ${doc.minLength}-${doc.maxLength}`);
      }
      if (regex && !regex.test(ex)) problems.push(`${tag}: example "${ex}" does not match pattern`);
      if (!runChecksum(doc.checksum, ex)) problems.push(`${tag}: example "${ex}" fails ${doc.checksum} checksum`);
    }
  }
  return problems;
}

/* ------------------------------- CLI entry ------------------------------- */
// Usage: tsx scripts/verify-rules.ts [--only=IN,US,...] [--region=Asia]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dataset = buildDataset();
  const onlyArg = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
  const regionArg = process.argv.find((a) => a.startsWith("--region="))?.slice(9);
  let only: Set<string> | undefined;
  if (onlyArg) only = new Set(onlyArg.split(",").map((s) => s.trim().toUpperCase()));
  if (regionArg) {
    only = new Set(dataset.filter((c) => c.region.toLowerCase() === regionArg.toLowerCase()).map((c) => c.iso2));
  }
  const problems = verifyDataset(dataset, only ? { only } : {});
  const scope = only ? [...only] : dataset.map((c) => c.iso2);
  const covered = scope.filter((iso) => {
    const c = dataset.find((d) => d.iso2 === iso);
    return c && (c.documents.length > 1 || PASSPORT_ONLY.includes(iso));
  });
  console.log(`Countries in scope: ${scope.length}, with country-specific documents: ${covered.length}`);
  if (problems.length) {
    console.error(`${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log("All checks passed.");
}

