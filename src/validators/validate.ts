import kycData from "../data/kyc-rules.json" with { type: "json" };
import type {
  CountryKycProfile,
  KycDocumentRule,
  KycValidationResult,
} from "../types.js";
import { runChecksum } from "./checksums.js";

const COUNTRIES = kycData as CountryKycProfile[];

export function getAllCountries(): CountryKycProfile[] {
  return COUNTRIES;
}

/**
 * Find a country by ISO2 ("IN"), ISO3 ("IND"), alternate country code ("UK", "EL", "RKS"),
 * numeric ISO 3166-1 code ("356" or "036"), common/official name ("India", "Republic of India"),
 * or unique international calling code ("+91").
 */
export function getCountryByCode(codeOrName: string): CountryKycProfile | undefined {
  const q = codeOrName.trim().toLowerCase();
  if (!q) return undefined;

  const numericQuery = /^[0-9]{1,3}$/.test(q) ? String(Number(q)) : null;

  // 1. Exact primary ISO2 / ISO3 / numeric ID / common name / official name match
  const primary = COUNTRIES.find(
    (c) =>
      c.iso2.toLowerCase() === q ||
      c.iso3.toLowerCase() === q ||
      (numericQuery !== null && String(c.id) === numericQuery) ||
      c.name.toLowerCase() === q ||
      c.officialName.toLowerCase() === q
  );
  if (primary) return primary;

  // 2. Alternate country code match (e.g. "UK" -> GB, "EL" -> GR, "RKS" -> XK)
  const byAlt = COUNTRIES.find((c) => c.altCodes?.some((a) => a.toLowerCase() === q));
  if (byAlt) return byAlt;

  // 3. International dial code match (primary dialCode first, then secondary dialCodes)
  if (q.startsWith("+")) {
    const cleanDial = q.replace(/[\s-]/g, "");
    return (
      COUNTRIES.find((c) => c.dialCode === cleanDial) ??
      COUNTRIES.find((c) => c.dialCodes.includes(cleanDial))
    );
  }

  return undefined;
}

/**
 * Return all countries/territories assigned a given international calling code
 * (useful for shared codes such as "+1", "+7", "+44", "+39", "+972").
 */
export function getCountriesByDialCode(dialCode: string): CountryKycProfile[] {
  const clean = dialCode.replace(/[\s-]/g, "");
  const normalized = clean.startsWith("+") ? clean : `+${clean}`;
  return COUNTRIES.filter(
    (c) => c.dialCode === normalized || c.dialCodes.includes(normalized)
  );
}

export function getKycDocumentsForCountry(countryCode: string): KycDocumentRule[] {
  return getCountryByCode(countryCode)?.documents ?? [];
}

const LEGACY_NATIONAL_ID_NAMES = new Set([
  "national identity card",
  "national id",
  "national_id",
]);

/**
 * Find a document rule by id, display name, or configured alias (e.g. "in_aadhaar", "Aadhaar Card").
 * Backward compatible with v1.0.x generic ids (`<iso2>_national_id` / "National Identity Card"),
 * which resolve to the country's primary national ID document.
 */
export function findKycDocument(
  countryCode: string,
  documentIdOrName: string
): KycDocumentRule | undefined {
  const country = getCountryByCode(countryCode);
  if (!country) return undefined;
  const query = documentIdOrName.trim().toLowerCase();
  if (!query) return undefined;

  const direct = country.documents.find(
    (d) =>
      d.id.toLowerCase() === query ||
      d.name.toLowerCase() === query ||
      d.aliases?.some((a) => a.toLowerCase() === query)
  );
  if (direct) return direct;

  if (
    query === `${country.iso2.toLowerCase()}_national_id` ||
    LEGACY_NATIONAL_ID_NAMES.has(query)
  ) {
    return country.documents.find((d) => d.category === "national_id");
  }
  return undefined;
}

/** Normalize user input: uppercase, strip whitespace and common separators (- . / ( )). */
export function normalizeKycValue(rawValue: string): string {
  return rawValue.replace(/[\s\-./()]/g, "").toUpperCase().trim();
}

export function validateKycDocument(
  countryCode: string,
  documentIdOrName: string,
  rawValue: string
): KycValidationResult {
  const normalized = normalizeKycValue(rawValue);
  const country = getCountryByCode(countryCode);

  if (!country) {
    return {
      valid: false,
      countryCode,
      documentId: documentIdOrName,
      normalizedValue: normalized,
      error: `Unsupported country: ${countryCode}`,
    };
  }

  const rule = findKycDocument(country.iso2, documentIdOrName);

  if (!rule) {
    return {
      valid: false,
      countryCode: country.iso2,
      documentId: documentIdOrName,
      normalizedValue: normalized,
      error: `Document "${documentIdOrName}" is not configured for ${country.name}.`,
    };
  }

  if (normalized.length < rule.minLength || normalized.length > rule.maxLength) {
    return {
      valid: false,
      countryCode: country.iso2,
      documentId: rule.id,
      normalizedValue: normalized,
      error: `${rule.name} must be between ${rule.minLength} and ${rule.maxLength} characters.`,
    };
  }

  const regex = new RegExp(rule.pattern);
  if (!regex.test(normalized)) {
    return {
      valid: false,
      countryCode: country.iso2,
      documentId: rule.id,
      normalizedValue: normalized,
      error: `Invalid ${rule.name} format for ${country.name}. Expected format: ${rule.placeholder}`,
    };
  }

  if (!runChecksum(rule.checksum, normalized)) {
    return {
      valid: false,
      countryCode: country.iso2,
      documentId: rule.id,
      normalizedValue: normalized,
      error: `Invalid ${rule.name} checksum.`,
    };
  }

  return {
    valid: true,
    countryCode: country.iso2,
    documentId: rule.id,
    normalizedValue: normalized,
  };
}
