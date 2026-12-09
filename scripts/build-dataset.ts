import worldCountries from "world-countries";
import { allCountries as phoneCountries } from "country-telephone-data";
import type { CountryKycProfile, KycDocumentRule } from "../src/types.js";
import { COUNTRY_SPECIFIC_RULES, INHERITED_DOCUMENTS } from "./rules/index.js";

const dialCodeMap = new Map<string, string>();
for (const c of phoneCountries) {
  dialCodeMap.set(c.iso2.toUpperCase(), `+${c.dialCode}`);
}

/**
 * Countries & territories with multiple ITU / NANP calling codes or dedicated
 * territorial prefixes alongside a shared parent country code.
 */
const MULTI_DIAL_CODES: Record<string, string[]> = {
  AX: ["+358", "+35818"],
  BQ: ["+599", "+5997", "+5993", "+5994"],
  CC: ["+61", "+6189162"],
  CW: ["+599", "+5999"],
  CX: ["+61", "+6189164"],
  DO: ["+1809", "+1829", "+1849"],
  EH: ["+212", "+2125288", "+2125289"],
  GG: ["+44", "+441481"],
  IM: ["+44", "+441624"],
  JE: ["+44", "+441534"],
  JM: ["+1876", "+1658"],
  KZ: ["+7", "+76", "+77", "+997"],
  NF: ["+672", "+6723"],
  PR: ["+1787", "+1939"],
  PS: ["+970", "+972"],
  SH: ["+290", "+247"],
  SJ: ["+47", "+4779"],
  VA: ["+39", "+3906698", "+379"],
};

/**
 * Dual / alternate country codes recognized in international KYC, EU VIES,
 * ICAO, and ISO 3166-1 exceptionally-reserved / transitional standards.
 */
const ALT_COUNTRY_CODES: Record<string, string[]> = {
  CD: ["ZR", "ZAR"],       // ISO transitional codes (Zaire -> DR Congo)
  ES: ["IC", "EA"],        // ISO exceptionally reserved: Canary Islands (IC), Ceuta & Melilla (EA)
  FI: ["SF"],              // ISO transitional code for Finland
  FR: ["FX"],              // ISO exceptionally reserved: Metropolitan France
  GB: ["UK"],              // ISO exceptionally reserved & universal UK code
  GR: ["EL"],              // Official EU / VIES / Eurostat code for Greece
  IO: ["DG"],              // ISO exceptionally reserved: Diego Garcia
  MM: ["BU", "BUR"],       // ISO transitional codes for Myanmar
  RO: ["ROM"],             // Legacy ISO 3166-1 alpha-3 for Romania
  SH: ["AC", "TA"],        // ISO exceptionally reserved: Ascension Island (AC), Tristan da Cunha (TA)
  TL: ["TP", "TMP"],       // ISO transitional codes for Timor-Leste
  XK: ["RKS", "KV"],       // Republic of Kosovo codes (ICAO / EU / FIPS)
};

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
  example: "N1234567",
  issuer: "National Passport Issuing Authority (ICAO Doc 9303)",
};

const isoToFlag = (iso2: string) =>
  iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));

function resolveDialCodes(iso2: string, idd?: { root?: string; suffixes?: string[] }): {
  dialCode: string;
  dialCodes: string[];
} {
  const override = MULTI_DIAL_CODES[iso2];
  if (override && override.length > 0) {
    return { dialCode: override[0]!, dialCodes: override };
  }
  const fromPhoneLib = dialCodeMap.get(iso2);
  if (fromPhoneLib && fromPhoneLib !== "+1") {
    return { dialCode: fromPhoneLib, dialCodes: [fromPhoneLib] };
  }
  // For NANP (+1) territories where world-countries has a single 3-digit area code (e.g. +1242 Bahamas)
  if (idd?.root === "+1" && idd.suffixes && idd.suffixes.length === 1 && idd.suffixes[0]) {
    const nanp = `+1${idd.suffixes[0]}`;
    return { dialCode: nanp, dialCodes: [nanp] };
  }
  const fallback =
    fromPhoneLib ||
    (idd?.root ? `${idd.root}${idd.suffixes?.length === 1 ? idd.suffixes[0] : ""}` : "+672");
  return { dialCode: fallback, dialCodes: [fallback] };
}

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
      const { dialCode, dialCodes } = resolveDialCodes(iso2, c.idd);
      const altCodes = ALT_COUNTRY_CODES[iso2];
      const profile: CountryKycProfile = {
        id: Number(c.ccn3) || (iso2 === "XK" ? 983 : 0),
        iso2,
        iso3: c.cca3.toUpperCase(),
        ...(altCodes ? { altCodes } : {}),
        name: c.name.common,
        officialName: c.name.official || c.name.common,
        dialCode,
        dialCodes,
        flag: isoToFlag(iso2),
        region: c.region || "Other",
        ...(c.subregion ? { subregion: c.subregion } : {}),
        documents: resolveDocuments(iso2),
      };
      return profile;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
