import worldCountries from "world-countries";
import { allCountries as phoneCountries } from "country-telephone-data";
import type { CountryKycProfile, KycDocumentRule } from "../src/types.js";
import { COUNTRY_SPECIFIC_RULES, INHERITED_DOCUMENTS } from "./rules/index.js";

const dialCodeMap = new Map<string, string>();
for (const c of phoneCountries) {
  dialCodeMap.set(c.iso2.toUpperCase(), `+${c.dialCode}`);
}

export const UNIVERSAL_PASSPORT: KycDocumentRule = {
  id: "passport",
  name: "Passport",
  category: "passport",
  pattern: "^[A-Z0-9]{6,9}$",
  placeholder: "e.g. N1234567",
  minLength: 6,
  maxLength: 9,
  checksum: "icao_mrz",
  requiresFrontAndBack: false,
};

const isoToFlag = (iso2: string) =>
  iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));

/** Own documents followed by inherited parent documents, deduplicated by id. */
export function resolveDocuments(iso2: string): KycDocumentRule[] {
  const own = COUNTRY_SPECIFIC_RULES[iso2] ?? [];
  const parent = INHERITED_DOCUMENTS[iso2];
  const inherited = parent ? (COUNTRY_SPECIFIC_RULES[parent] ?? []) : [];
  const seen = new Set<string>([UNIVERSAL_PASSPORT.id]);
  const out: KycDocumentRule[] = [UNIVERSAL_PASSPORT];
  for (const doc of [...own, ...inherited]) {
    if (seen.has(doc.id)) continue;
    seen.add(doc.id);
    out.push(doc);
  }
  return out;
}

export function buildDataset(): CountryKycProfile[] {
  return worldCountries
    .map((c) => {
      const iso2 = c.cca2.toUpperCase();
      return {
        id: Number(c.ccn3) || 0,
        iso2,
        iso3: c.cca3.toUpperCase(),
        name: c.name.common,
        dialCode: dialCodeMap.get(iso2) ?? "",
        flag: isoToFlag(iso2),
        region: c.region || "Other",
        documents: resolveDocuments(iso2),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

