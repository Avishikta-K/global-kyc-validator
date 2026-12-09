export type ChecksumType =
  | "none"
  | "verhoeff"
  | "luhn"
  | "mod11_cpf"
  | "icao_mrz"
  // Country-specific national ID / tax ID / licence algorithms
  | "ar_cuit"
  | "au_medicare"
  | "au_tfn"
  | "be_national_number"
  | "bg_egn"
  | "br_cnh"
  | "ch_ahv"
  | "cl_rut"
  | "cn_resident_id"
  | "cz_birth_number"
  | "de_steuer_id"
  | "ec_cedula"
  | "ee_personal_code"
  | "es_dni"
  | "fi_hetu"
  | "fr_nir"
  | "gr_afm"
  | "hk_hkid"
  | "hr_oib"
  | "hu_tax_id"
  | "ie_pps"
  | "is_kennitala"
  | "it_codice_fiscale"
  | "jmbg"
  | "jp_my_number"
  | "kz_iin"
  | "mx_curp"
  | "nl_bsn"
  | "no_fnr"
  | "nz_ird"
  | "pl_dowod"
  | "pl_nip"
  | "pl_pesel"
  | "pt_nif"
  | "ro_cnp"
  | "ru_inn"
  | "ru_snils"
  | "sg_nric"
  | "th_national_id"
  | "tr_tckn"
  | "tw_national_id"
  | "ua_rnokpp"
  | "uy_ci";

export interface KycDocumentRule {
  id: string;
  name: string;
  category: "national_id" | "passport" | "drivers_license" | "tax_id" | "residence_permit";
  pattern: string;
  placeholder: string;
  minLength: number;
  maxLength: number;
  checksum?: ChecksumType;
  requiresFrontAndBack: boolean;
  /** A normalized sample value that passes `pattern` and `checksum` (synthetic, not a real person). */
  example?: string;
  /** Issuing authority or short note about the document. */
  issuer?: string;
  /** Alternate IDs or common names accepted by `findKycDocument` / `validateKycDocument` (e.g. `["in_aadhaar", "Aadhaar"]`). */
  aliases?: string[];
}

export interface CountryKycProfile {
  id: number;
  iso2: string;
  iso3: string;
  /** Alternate / dual country codes used in international standards (e.g. `["UK"]` for `GB`, `["EL"]` for `GR`). */
  altCodes?: string[];
  name: string;
  officialName: string;
  /** Primary international calling code (e.g. `"+1809"`, `"+91"`). */
  dialCode: string;
  /** All assigned international calling codes / area prefixes (for countries with 2+ codes such as `DO`, `PR`, `JM`, `SH`, `VA`, `PS`, `KZ`, `BQ`). */
  dialCodes: string[];
  flag: string;
  region: string;
  subregion?: string;
  documents: KycDocumentRule[];
}

export interface KycValidationResult {
  valid: boolean;
  countryCode: string;
  documentId: string;
  normalizedValue: string;
  error?: string;
}
