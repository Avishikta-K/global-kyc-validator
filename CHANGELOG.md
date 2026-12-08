# Changelog

All notable changes to `global-kyc-validator` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-08

### Added
- Country-specific KYC document definitions for all **250 ISO 3166-1 countries and territories** (1,057 total rules: 807 country-specific + 250 universal passport rules).
- **33 official checksum algorithms** across 69 country-specific documents (including Spain DNI/NIE, Italy Codice Fiscale, Poland PESEL, Netherlands BSN, Belgium National Register Number, Finland HETU, Norway Fødselsnummer, Estonia/Lithuania Personal Code, Croatia OIB, Former-Yugoslavia JMBG, Portugal NIF, Romania CNP, Bulgaria EGN, Czech/Slovak Birth Number, Ireland PPS, Iceland Kennitala, Switzerland AHV, France NIR, China Resident ID, Hong Kong HKID, Taiwan National ID, Japan My Number, Singapore NRIC/FIN, Thailand National ID, Türkiye T.C. Kimlik No, Mexico CURP, Argentina CUIT/CUIL, Chile RUT/RUN, Ecuador Cédula, Uruguay Cédula, Brazil CPF, Luhn, Verhoeff, and ICAO MRZ).
- `example` (verified synthetic sample) and `issuer` metadata fields on `KycDocumentRule`.
- `normalizeKycValue()` and `findKycDocument()` exported helpers.
- Territory-to-parent document inheritance (`scripts/rules/inherit.ts`) and modular per-region rule sources (`scripts/rules/*.ts`).
- Automated verification suite (`npm run verify`, `npm test`) validating all 250 countries, Hermes/React Native regex safety, examples, and checksums.

### Fixed
- Aligned `package.json` `main`, `module`, `types`, and `exports` paths with `tsup` build output (`dist/index.js`, `dist/index.mjs`, `dist/index.d.ts`, `dist/index.d.mts`).

## [1.0.0]

### Added
- Initial release with 250 ISO countries, universal passport validation, and initial rules for `IN`, `AE`, `US`, `GB`, `BD`, `SG`, and `BR`.
