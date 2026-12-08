export type ChecksumType =
  | "none"
  | "verhoeff"
  | "luhn"
  | "mod11_cpf"
  | "icao_mrz"
  // Country-specific national ID / tax ID algorithms
  | "ar_cuit"
  | "be_national_number"
  | "bg_egn"
  | "ch_ahv"
  | "cl_rut"
  | "cn_resident_id"
  | "cz_birth_number"
  | "ec_cedula"
  | "ee_personal_code"
  | "es_dni"
  | "fi_hetu"
  | "fr_nir"
  | "hk_hkid"
  | "hr_oib"
  | "ie_pps"
  | "is_kennitala"
  | "it_codice_fiscale"
  | "jmbg"
  | "jp_my_number"
  | "mx_curp"
  | "nl_bsn"
  | "no_fnr"
  | "pl_pesel"
  | "pt_nif"
  | "ro_cnp"
  | "sg_nric"
  | "th_national_id"
  | "tr_tckn"
  | "tw_national_id"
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
}

export interface CountryKycProfile {
  id: number;
  iso2: string;
  iso3: string;
  name: string;
  dialCode: string;
  flag: string;
  region: string;
  documents: KycDocumentRule[];
}

export interface KycValidationResult {
  valid: boolean;
  countryCode: string;
  documentId: string;
  normalizedValue: string;
  error?: string;
}
