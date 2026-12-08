/**
 * Self-test for checksum algorithms using published / well-known sample numbers.
 * Run: npx tsx scripts/test-checksums.ts
 */
import type { ChecksumType } from "../src/types.js";
import { runChecksum } from "../src/validators/checksums.js";

const VALID: Array<[ChecksumType, string]> = [
  ["verhoeff", "234123412346"],
  ["luhn", "79927398713"],
  ["mod11_cpf", "52998224725"],
  ["ar_cuit", "20123456786"],
  ["be_national_number", "85073003328"],
  ["bg_egn", "7523169263"],
  ["ch_ahv", "7569217076985"],
  ["cl_rut", "123456785"],
  ["cn_resident_id", "11010519491231002X"],
  ["cz_birth_number", "7103192745"],
  ["ec_cedula", "1710034065"],
  ["ee_personal_code", "37605030299"],
  ["es_dni", "12345678Z"],
  ["es_dni", "X1234567L"],
  ["fi_hetu", "131052308T"],
  ["fi_hetu", "131052A308T"],
  ["fr_nir", "255081416802538"],
  ["hk_hkid", "A1234563"],
  ["hr_oib", "69435151530"],
  ["ie_pps", "1234567T"],
  ["is_kennitala", "1201743399"],
  ["it_codice_fiscale", "RSSMRA85T10A562S"],
  ["jmbg", "0101006500006"],
  ["jp_my_number", "123456789018"],
  ["mx_curp", "BADD110313HCMLNS06"],
  ["nl_bsn", "111222333"],
  ["no_fnr", "15076500565"],
  ["pl_pesel", "44051401359"],
  ["pt_nif", "123456789"],
  ["ro_cnp", "1800101221144"],
  ["sg_nric", "S1234567D"],
  ["th_national_id", "1101700230708"],
  ["tr_tckn", "10000000146"],
  ["tw_national_id", "A123456789"],
  ["uy_ci", "12345672"],
];

const INVALID: Array<[ChecksumType, string]> = [
  ["es_dni", "12345678A"],
  ["nl_bsn", "111222334"],
  ["pl_pesel", "44051401358"],
  ["cn_resident_id", "110105194912310021"],
  ["tr_tckn", "10000000147"],
  ["sg_nric", "S1234567A"],
  ["it_codice_fiscale", "RSSMRA85T10A562T"],
  ["cl_rut", "123456789"],
  ["hr_oib", "69435151531"],
];

let failed = 0;
for (const [type, value] of VALID) {
  if (!runChecksum(type, value)) {
    failed++;
    console.error(`FAIL (should be valid)   ${type}: ${value}`);
  }
}
for (const [type, value] of INVALID) {
  if (runChecksum(type, value)) {
    failed++;
    console.error(`FAIL (should be invalid) ${type}: ${value}`);
  }
}
console.log(`${VALID.length + INVALID.length - failed}/${VALID.length + INVALID.length} checksum tests passed`);
process.exit(failed ? 1 : 0);
