# Contributing to `global-kyc-validator`

Thank you for helping keep global KYC document formats accurate and up to date! Government identity formats evolve frequently, and community pull requests are welcome.

## Repository Layout

```text
scripts/
  rules/
    africa.ts        # African ISO2 country rules
    americas.ts      # Americas ISO2 country rules
    asia.ts          # Asian ISO2 country rules
    europe.ts        # European ISO2 country rules
    oceania.ts       # Oceania & Antarctic ISO2 country rules
    inherit.ts       # Territory -> parent country inheritance & passport-only list
    index.ts         # Combines regional tables with duplicate protection
  build-dataset.ts   # Resolves all 250 ISO profiles
  generate-countries.ts # Validates and writes src/data/kyc-rules.json
  verify-rules.ts    # Schema, regex, Hermes-safety, and example verifier
  test-checksums.ts  # Unit tests for all 33 checksum algorithms
src/
  types.ts           # TypeScript interfaces & ChecksumType union
  validators/
    checksums.ts     # Pure, zero-dependency checksum implementations
    validate.ts      # Public lookup, normalization & validation API
  data/
    kyc-rules.json   # Generated dataset (do not hand-edit)
  index.ts           # Package entry point
```

## Updating or Adding a Country Rule

1. **Edit the regional source file** under `scripts/rules/<region>.ts` — never hand-edit `src/data/kyc-rules.json`.
2. **Follow rule conventions**:
   - `id`: `<iso2_lowercase>_<snake_case>` (keep existing IDs unchanged for backward compatibility).
   - `pattern`: anchored with `^...$`, uppercase-only, matched against the normalized value (whitespace and `- . / ( )` are stripped automatically).
   - **No lookbehind or named capture groups** (keeps regexes compatible with React Native / Hermes).
   - `example`: required synthetic, normalized sample value that matches `pattern`, fits `minLength`/`maxLength`, and passes `checksum`. Never use a real person's ID number.
   - `issuer`: official issuing authority name.
3. **Run verification and build**:
   ```bash
   npm test
   npm run build
   ```
4. **Open a Pull Request** describing the official format change and linking to government/issuing-authority documentation when available.

