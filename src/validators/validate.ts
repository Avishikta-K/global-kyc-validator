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

export function getCountryByCode(codeOrName: string): CountryKycProfile | undefined {
  const q = codeOrName.trim().toLowerCase();
  if (!q) return undefined;
  return COUNTRIES.find(
    (c) =>
      c.iso2.toLowerCase() === q ||
      c.iso3.toLowerCase() === q ||
      c.name.toLowerCase() === q ||
      String(c.id) === q
  );
}

export function getKycDocumentsForCountry(countryCode: string): KycDocumentRule[] {
  return getCountryByCode(countryCode)?.documents ?? [];
}

const LEGACY_NATIONAL_ID_NAME = "national identity card";

/**
 * Find a document rule by id or display name.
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
  const direct = country.documents.find(
    (d) => d.id.toLowerCase() === query || d.name.toLowerCase() === query
  );
  if (direct) return direct;
  if (query === `${country.iso2.toLowerCase()}_national_id` || query === LEGACY_NATIONAL_ID_NAME) {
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